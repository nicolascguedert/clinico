#!/usr/bin/env node
/**
 * tools/modularizar-bulario-fase4.mjs
 * Modulariza data/bulario-ubs.js por classe terapêutica em data/bulario/*.js (Fase 4),
 * integra data/bulario/remume-complementar.js sem duplicidades, vincula números REMUME
 * e reescreve data/bulario-ubs.js como integrador central leve.
 *
 * Uso:
 *   node tools/modularizar-bulario-fase4.mjs
 *   node tools/modularizar-bulario-fase4.mjs --completar-remume
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { normalizarAtivo, normalizarMedicamento } from '../data/schema-ubs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const MODULOS_CONFIG = [
  { slug: 'cardiovascular', exportName: 'BULARIO_CARDIOVASCULAR', titulo: 'Cardiovascular e Antitrombóticos' },
  { slug: 'antimicrobianos', exportName: 'BULARIO_ANTIMICROBIANOS', titulo: 'Antimicrobianos e Antiparasitários' },
  { slug: 'endocrino-metabolico', exportName: 'BULARIO_ENDOCRINO', titulo: 'Endócrino, Metabólico e Osteometabólico' },
  { slug: 'saude-mental-neuro', exportName: 'BULARIO_SAUDE_MENTAL', titulo: 'Saúde Mental e Neurologia (Portaria 344/98)' },
  { slug: 'respiratorio-alergia', exportName: 'BULARIO_RESPIRATORIO', titulo: 'Respiratório e Alergia' },
  { slug: 'analgesia-inflamacao', exportName: 'BULARIO_ANALGESIA', titulo: 'Analgesia, Antipiréticos e Anti-inflamatórios' },
  { slug: 'gastro-suporte', exportName: 'BULARIO_GASTRO', titulo: 'Gastrointestinal, Hidratação e Suporte' },
  { slug: 'gineco-obstetricia-topicos', exportName: 'BULARIO_GINECO_TOPICOS', titulo: 'Ginecologia, Obstetrícia e Tópicos' }
];

function classificarModulo(med) {
  const ref = `${med.categoria || ''} ${med.nome || ''} ${med.indicacoes || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (
    ref.includes('cardio') ||
    ref.includes('hipertens') ||
    ref.includes('insuficiencia cardiaca') ||
    ref.includes('anticoag') ||
    ref.includes('antiagreg') ||
    ref.includes('arritm')
  ) {
    return 'cardiovascular';
  }
  if (
    ref.includes('antimicrob') ||
    ref.includes('antibiot') ||
    ref.includes('antiparasit') ||
    ref.includes('antifung') ||
    ref.includes('antiviral')
  ) {
    return 'antimicrobianos';
  }
  if (
    ref.includes('endocrin') ||
    ref.includes('diabet') ||
    ref.includes('dislipid') ||
    ref.includes('tireoid') ||
    ref.includes('osteopor') ||
    ref.includes('gota') ||
    ref.includes('metabol')
  ) {
    return 'endocrino-metabolico';
  }
  if (
    ref.includes('psicotrop') ||
    ref.includes('saude mental') ||
    ref.includes('neurolog') ||
    ref.includes('ansiolit') ||
    ref.includes('antidepress') ||
    ref.includes('anticonvuls') ||
    ref.includes('antipsicot') ||
    med.portaria344
  ) {
    return 'saude-mental-neuro';
  }
  if (ref.includes('respirat') || ref.includes('asma') || ref.includes('dpoc') || ref.includes('alerg')) {
    return 'respiratorio-alergia';
  }
  if (ref.includes('analges') || ref.includes('anti-inflam') || ref.includes('antiinflam') || ref.includes('cortico')) {
    return 'analgesia-inflamacao';
  }
  if (ref.includes('gineco') || ref.includes('obstetr') || ref.includes('pre-natal') || ref.includes('topic')) {
    return 'gineco-obstetricia-topicos';
  }
  return 'gastro-suporte';
}

function extrairNumeros(texto = '') {
  return (String(texto).toLowerCase().match(/\d+[.,]?\d*/g) || []).map((n) => n.replace(',', '.'));
}

function encontrarRemumeMatch(med, remumeList) {
  const medAtivo = normalizarAtivo(med.ativo || med.nome);
  const numsMed = extrairNumeros(med.concentracao);

  for (const item of remumeList) {
    const desc = item.d || item.nome || '';
    const itemAtivo = normalizarAtivo(desc);
    const mesmoAtivo =
      itemAtivo === medAtivo ||
      itemAtivo.startsWith(`${medAtivo} `) ||
      medAtivo.startsWith(`${itemAtivo} `);
    if (!mesmoAtivo) continue;

    const numsItem = extrairNumeros(desc);
    if (numsMed.length > 0 && numsMed.every((n) => numsItem.includes(n))) {
      return item;
    }
  }

  for (const item of remumeList) {
    const desc = item.d || item.nome || '';
    const itemAtivo = normalizarAtivo(desc);
    if (
      itemAtivo === medAtivo ||
      itemAtivo.startsWith(`${medAtivo} `) ||
      medAtivo.startsWith(`${itemAtivo} `)
    ) {
      return item;
    }
  }

  return null;
}

function slugify(texto = '') {
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

async function main() {
  const completarRemume = process.argv.includes('--completar-remume');

  const bularioPath = path.join(ROOT_DIR, 'data/bulario-ubs.js');
  const remumePath = path.join(ROOT_DIR, 'data/remume-tubarao.js');
  const bularioDir = path.join(ROOT_DIR, 'data/bulario');
  const complementarPath = path.join(bularioDir, 'remume-complementar.js');

  fs.mkdirSync(bularioDir, { recursive: true });

  const bularioMod = await import(pathToFileURL(bularioPath).href);
  const remumeMod = await import(pathToFileURL(remumePath).href);
  const remumeList =
    remumeMod.REMUME_TUBARAO ||
    remumeMod.default ||
    Object.values(remumeMod).find(Array.isArray) ||
    [];

  let complementares = [];
  if (fs.existsSync(complementarPath)) {
    const compMod = await import(pathToFileURL(complementarPath).href);
    complementares = compMod.BULARIO_REMUME_COMPLEMENTAR || [];
  }

  const mapaUnico = new Map();
  const chavesAtivoConc = new Set();

  for (const raw of [...(bularioMod.BULARIO_UBS || []), ...complementares]) {
    const med = normalizarMedicamento(raw);
    if (!med.id || mapaUnico.has(med.id)) continue;

    const chaveAC = `${med.ativo}::${normalizarAtivo(med.concentracao)}`;
    if (chavesAtivoConc.has(chaveAC)) continue;

    const remumeMatch = encontrarRemumeMatch(med, remumeList);
    if (remumeMatch && !med.remumeN) {
      med.remumeN = Number(remumeMatch.n);
    }
    if (med.remumeN && med.remumeN >= 131) {
      med.portaria344 = true;
    }

    med.moduloClasse = classificarModulo(med);
    mapaUnico.set(med.id, med);
    chavesAtivoConc.add(chaveAC);
  }

  let rascunhosGerados = 0;
  if (completarRemume) {
    const ativosJaCobertos = new Set([...mapaUnico.values()].map((m) => m.ativo));
    for (const item of remumeList) {
      const desc = String(item.d || '').trim();
      const ativo = normalizarAtivo(desc);
      if (!ativo || ativosJaCobertos.has(ativo)) continue;

      const n = Number(item.n) || null;
      const p344 = (n !== null && n >= 131) || String(item.c || '').toLowerCase() === 'sim';
      const fp = String(item.fp || '').toLowerCase() === 'sim';
      const id = `remume-${n || slugify(ativo)}-${slugify(ativo).slice(0, 28)}`;

      const medRascunho = normalizarMedicamento({
        id,
        nome: desc.split(',')[0].trim(),
        ativo,
        concentracao: desc.split(',').slice(1).join(',').trim() || 'Apresentação REMUME',
        forma: 'Conforme REMUME',
        via: 'Oral / Conforme apresentação',
        categoria: p344 ? 'Saúde Mental e Neurologia' : 'REMUME Padronizado',
        lista: `REMUME Tubarão #${n || 'S/N'}`,
        remumeN: n,
        portaria344: p344,
        farmaciaPopular: fp,
        status: 'rascunho',
        posologiaAdulto: 'Consultar bula/protocolo clínico antes de finalizar prescrição.',
        contraindicacoes: ['Verificar hipersensibilidade e restrições clínicas do paciente.'],
        orientacoesPaciente: ['Seguir rigorosamente a prescrição médica da UBS.']
      });
      medRascunho.moduloClasse = classificarModulo(medRascunho);

      mapaUnico.set(id, medRascunho);
      ativosJaCobertos.add(ativo);
      rascunhosGerados += 1;
    }
  }

  const todosMeds = [...mapaUnico.values()].sort((a, b) =>
    a.nome.localeCompare(b.nome, 'pt-BR')
  );

  const porAtivo = new Map();
  for (const med of todosMeds) {
    if (!porAtivo.has(med.ativo)) porAtivo.set(med.ativo, []);
    porAtivo.get(med.ativo).push({
      medicamentoId: med.id,
      concentracao: med.concentracao,
      forma: med.forma,
      remumeN: med.remumeN
    });
  }
  for (const med of todosMeds) {
    med.formulacoes = porAtivo.get(med.ativo) || [];
  }

  for (const cfg of MODULOS_CONFIG) {
    const itensModulo = todosMeds.filter((m) => m.moduloClasse === cfg.slug);
    const modPath = path.join(bularioDir, `${cfg.slug}.js`);
    const modCode = `/**
 * data/bulario/${cfg.slug}.js
 * Módulo de Classe Terapêutica: ${cfg.titulo}
 * Gerado automaticamente por tools/modularizar-bulario-fase4.mjs (v2.4.1)
 */

export const ${cfg.exportName} = ${JSON.stringify(itensModulo, null, 2)};
`;
    fs.writeFileSync(modPath, modCode, 'utf8');
  }

  fs.copyFileSync(bularioPath, `${bularioPath}.fase3.bak`);

  const importsCode = MODULOS_CONFIG.map(
    (c) => `import { ${c.exportName} } from './bulario/${c.slug}.js';`
  ).join('\n');

  const spreadCode = MODULOS_CONFIG.map((c) => `  ...${c.exportName}`).join(',\n');

  const integradorCode = `/**
 * data/bulario-ubs.js
 * Integrador Central Modular do Bulário Clínico UBS (Schema v2.4.1 - Fase 4)
 * Reúne os módulos terapêuticos de data/bulario/*.js e normaliza todas as fichas.
 */

import { normalizarMedicamento } from './schema-ubs.js';
${importsCode}

const BULARIO_MODULAR_RAW = [
${spreadCode}
];

export const BULARIO_UBS = BULARIO_MODULAR_RAW.map(normalizarMedicamento);
`;

  fs.writeFileSync(bularioPath, integradorCode, 'utf8');

  console.log('==================================================================');
  console.log(' MODULARIZAÇÃO DO BULÁRIO (FASE 4 - v2.4.1) CONCLUÍDA');
  console.log('==================================================================');
  for (const cfg of MODULOS_CONFIG) {
    const qtd = todosMeds.filter((m) => m.moduloClasse === cfg.slug).length;
    console.log(`• data/bulario/${cfg.slug.padEnd(28)} : ${qtd} apresentação(ões)`);
  }
  console.log('------------------------------------------------------------------');
  console.log(`• Total unificado no BULARIO_UBS : ${todosMeds.length} apresentações`);
  if (rascunhosGerados > 0) {
    console.log(`• Fichas rascunho REMUME geradas : ${rascunhosGerados}`);
  }
  console.log('• Próximos passos:');
  console.log('  1. node tools/gerar-catalogo-mestre.mjs');
  console.log('  2. node tools/validar.mjs\n');
}

main().catch((err) => {
  console.error('[ERRO NA MODULARIZAÇÃO FASE 4]:', err);
  process.exit(1);
});