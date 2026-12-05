#!/usr/bin/env node
/**
 * tools/validar.mjs
 * Auditor de Integridade Referencial & Schema v2.4.1 (Fase 4)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

async function main() {
  const erros = [];
  const avisos = [];

  const bularioMod = await import(pathToFileURL(path.join(ROOT_DIR, 'data/bulario-completo.js')).href);
  const doencasMod = await import(pathToFileURL(path.join(ROOT_DIR, 'data/doencas-ubs.js')).href);
  const remumeMod = await import(pathToFileURL(path.join(ROOT_DIR, 'data/remume-tubarao.js')).href);

  const schemaMod = await import(pathToFileURL(path.join(ROOT_DIR, 'data/schema-ubs.js')).href);
  const enrMod = await import(pathToFileURL(path.join(ROOT_DIR, 'data/enriquecer-bulario.js')).href);
  const bularioBruto = bularioMod.BULARIO_COMPLETO || [];
  const doencas = doencasMod.DOENCAS_UBS || [];
  const remume =
    remumeMod.REMUME_TUBARAO ||
    remumeMod.default ||
    Object.values(remumeMod).find(Array.isArray) ||
    [];

  const bulario = enrMod.enriquecerBulario(bularioBruto.map(schemaMod.normalizarMedicamento), remume);
  const remumeNumerosValidos = new Set(remume.map((r) => Number(r.n)).filter(Boolean));

  const idsVistos = new Set();
  const idsReferenciadosEmDoencas = new Set();
  let totalConferidos = 0;
  let totalRascunhos = 0;

  for (const med of bulario) {
    if (!med.id) {
      erros.push(`Medicamento sem ID encontrado: ${JSON.stringify(med).slice(0, 80)}`);
      continue;
    }
    if (idsVistos.has(med.id)) {
      erros.push(`ID duplicado no bulário: "${med.id}"`);
    }
    idsVistos.add(med.id);

    if (!med.nome || !med.concentracao || !med.posologiaAdulto) {
      erros.push(`Ficha incompleta em "${med.id}" (nome, concentracao ou posologiaAdulto ausente).`);
    }

    if (med.remumeN != null && !remumeNumerosValidos.has(med.remumeN)) {
      avisos.push(`Medicamento "${med.id}" aponta para remumeN=${med.remumeN}, inexistente na REMUME.`);
    }

    if (med.remumeOutraApresentacao) {
      avisos.push(`\"${med.id}\" (${med.concentracao}): a REMUME tem o mesmo ativo em outra concentração → ${med.remumeOutraApresentacao.join(' ; ')}. Conferir qual está correto.`);
    }

    if (med.status === 'rascunho') totalRascunhos += 1;
    else totalConferidos += 1;
  }

  const doencasIds = new Set();
  for (const d of doencas) {
    if (!d.id) {
      erros.push(`Protocolo de doença sem ID: ${d.titulo || 'sem título'}`);
      continue;
    }
    if (doencasIds.has(d.id)) {
      erros.push(`ID duplicado em DOENCAS_UBS: "${d.id}"`);
    }
    doencasIds.add(d.id);

    for (const esq of d.esquemasFarmacologicos || []) {
      if (!esq.medicamentoId) {
        erros.push(`Doença "${d.id}" possui esquema sem medicamentoId.`);
      } else if (!idsVistos.has(esq.medicamentoId)) {
        erros.push(`Referência quebrada em "${d.id}": medicamentoId "${esq.medicamentoId}" não existe no bulário.`);
      } else {
        idsReferenciadosEmDoencas.add(esq.medicamentoId);
      }

      for (const altId of esq.alternativaIds || []) {
        if (!idsVistos.has(altId)) {
          erros.push(`Referência quebrada em "${d.id}" (alternativaIds): "${altId}" não existe no bulário.`);
        } else {
          idsReferenciadosEmDoencas.add(altId);
        }
      }
    }

    for (const av of d.medicamentosAvulsos || []) {
      if (!idsVistos.has(av.medicamentoId)) {
        erros.push(`Referência quebrada em "${d.id}" (medicamentosAvulsos): "${av.medicamentoId}" não existe no bulário.`);
      } else {
        idsReferenciadosEmDoencas.add(av.medicamentoId);
      }
    }
  }


  // ---------------------------------------------------------------
  // Checagens estruturais (evitam "o site abre mas nada funciona")
  // ---------------------------------------------------------------
  const arquivosJs = [];
  (function varrer(dir) {
    for (const nome of fs.readdirSync(dir)) {
      if (nome === 'node_modules' || nome.startsWith('.')) continue;
      const cheio = path.join(dir, nome);
      if (fs.statSync(cheio).isDirectory()) varrer(cheio);
      else if (/\.(m?js)$/.test(nome)) arquivosJs.push(cheio);
    }
  })(ROOT_DIR);

  // 1) todo import/export-from relativo precisa apontar para um arquivo existente
  const regexImport = /(?:import|export)\s+(?:[^'"`;]*?\s+from\s+)?['"](\.{1,2}\/[^'"]+)['"]/g;
  const arquivosDoNavegador = arquivosJs.filter((arq) => {
    const rel = path.relative(ROOT_DIR, arq).split(path.sep)[0];
    return rel === 'js' || rel === 'data';
  });
  for (const arq of arquivosDoNavegador) {
    const codigo = fs.readFileSync(arq, 'utf8');
    for (const m of codigo.matchAll(regexImport)) {
      const alvo = path.resolve(path.dirname(arq), m[1]);
      if (!fs.existsSync(alvo)) {
        erros.push(`Import quebrado em ${path.relative(ROOT_DIR, arq)}: "${m[1]}" não existe (confira maiúsculas/minúsculas e erros de digitação no nome).`);
      }
    }
  }

  // 2) todo arquivo do CORE_ASSETS do service worker precisa existir (senão o offline não instala)
  const swPath = path.join(ROOT_DIR, 'sw.js');
  if (fs.existsSync(swPath)) {
    const sw = fs.readFileSync(swPath, 'utf8');
    const bloco = sw.match(/CORE_ASSETS\s*=\s*\[([\s\S]*?)\]/);
    for (const m of (bloco ? bloco[1] : '').matchAll(/'([^']+)'/g)) {
      const rel = m[1] === './' ? 'index.html' : m[1].replace(/^\.\//, '');
      if (!fs.existsSync(path.join(ROOT_DIR, rel))) {
        erros.push(`sw.js: CORE_ASSETS lista "${m[1]}", mas o arquivo não existe — o modo offline não vai instalar.`);
      }
    }
  }

  // 3) todo id de bulário usado nas regras de interação precisa existir
  try {
    const interMod = await import(pathToFileURL(path.join(ROOT_DIR, 'js/interacoes-stabilis.js')).href);
    const regras = interMod.INTERACOES_CLINICAS || interMod.INTERACOES || [];
    for (const r of regras) {
      for (const ref of r.par || []) {
        if (!idsVistos.has(ref)) {
          avisos.push(`Interação "${r.titulo || r.par}": "${ref}" não é um id do bulário (a regra pode não disparar).`);
        }
      }
    }
  } catch {
    /* interações podem estar organizadas de outro jeito; não bloqueia */
  }


  // 4) números REMUME escritos à mão no código (ex.: calculadoras) precisam bater com o item real
  const porNumero = new Map(remume.map((r) => [Number(r.n), String(r.d || '')]));
  const semAcentoV = (t) => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  for (const arq of arquivosDoNavegador) {
    const codigo = fs.readFileSync(arq, 'utf8');
    for (const m of codigo.matchAll(/nome:\s*'([^']+)'[\s\S]{0,900}?remumeN:\s*(\d+)/g)) {
      const desc = porNumero.get(Number(m[2]));
      const primeira = semAcentoV(m[1]).split(/[\s(]+/).find((w) => w.length > 3);
      if (!desc) {
        erros.push(`${path.relative(ROOT_DIR, arq)}: "${m[1]}" usa remumeN=${m[2]}, que não existe na REMUME.`);
      } else if (primeira && !semAcentoV(desc).includes(primeira)) {
        erros.push(`${path.relative(ROOT_DIR, arq)}: "${m[1]}" usa remumeN=${m[2]}, mas o item #${m[2]} da REMUME é "${desc}".`);
      }
    }
  }

  // ---------------------------------------------------------------
  // Farmacoterapia bidirecional e guias (dados v2.9)
  // ---------------------------------------------------------------
  try {
    const idxMod = await import(pathToFileURL(path.join(ROOT_DIR, 'js/farmaco-index.js')).href);
    const g162 = await import(pathToFileURL(path.join(ROOT_DIR, 'data/guia-remume.js')).href);
    const bi = await import(pathToFileURL(path.join(ROOT_DIR, 'data/farmacoterapia-bidirecional.js')).href);
    const vocabMod = await import(pathToFileURL(path.join(ROOT_DIR, 'data/condicoes-vocab.js')).href);
    const guias = await import(pathToFileURL(path.join(ROOT_DIR, 'data/guias-texto.js')).href);

    // a) mapeamento dos 162 precisa coincidir com a REMUME (mesmo nº e mesmo princípio ativo)
    const porN = new Map(remume.map((r) => [Number(r.n), r]));
    if (g162.GUIA_REMUME.length !== remume.length) {
      erros.push(`data/guia-remume.js tem ${g162.GUIA_REMUME.length} itens, mas a REMUME tem ${remume.length}.`);
    }
    for (const item of g162.GUIA_REMUME) {
      const r = porN.get(item.n);
      if (!r) erros.push(`guia-remume: item #${item.n} "${item.nome}" não existe na REMUME.`);
      else if (idxMod.chaveDoNome(item.nome) !== idxMod.chaveDoNome(r.d)) {
        erros.push(`guia-remume: item #${item.n} é "${item.nome}", mas na REMUME o #${item.n} é "${r.d}".`);
      }
    }

    // b) vocabulário de condições
    const idsVocab = new Set();
    for (const c of vocabMod.CONDICOES_VOCAB) {
      if (idsVocab.has(c.id)) erros.push(`condicoes-vocab: id repetido "${c.id}".`);
      idsVocab.add(c.id);
      for (const padrao of c.a) {
        try { new RegExp(padrao); } catch { erros.push(`condicoes-vocab: expressão inválida em "${c.id}": ${padrao}`); }
      }
      if (!vocabMod.AREAS_ORDEM.includes(c.area)) avisos.push(`condicoes-vocab: área "${c.area}" de "${c.id}" não está em AREAS_ORDEM.`);
    }

    // c) cobertura do grafo
    const I = idxMod.obterIndice();
    for (const linha of bi.FLUXO2_MEDICAMENTO_DIAGNOSTICO) {
      const achou = linha.medicamentos.some((n) => I.chavesNoTexto(n).length);
      if (!achou) avisos.push(`Fluxo 2: a linha "${linha.medicamentosRotulo}" não casou com nenhum medicamento conhecido.`);
    }
    for (const c of I.cartoes) {
      if (!c.medicamentos.length && c.grupo !== 'EMERGENCIA') avisos.push(`Guia: o cartão "${c.titulo}" não citou nenhum medicamento reconhecível.`);
    }
    for (const g of [guias.GUIA_RENAME, guias.GUIA_CEAF]) {
      if (!g.secoes.length) erros.push(`guias-texto: o guia "${g.id}" ficou sem seções.`);
    }
    if (guias.FITOTERAPICOS_RENAME.length !== 12) avisos.push(`Esperados 12 fitoterápicos da RENAME; encontrados ${guias.FITOTERAPICOS_RENAME.length}.`);
    console.log(`• Grafo bidirecional       : ${I.entidades.size} ativos | ${I.condicoes.length} condições | ${I.cartoes.length} cartões`);
  } catch (e) {
    erros.push(`Falha ao validar a Farmacoterapia bidirecional: ${e.message}`);
  }

  try {
    const conf = await import(pathToFileURL(path.join(ROOT_DIR, 'data/conferidos.js')).href);
    for (const id of Object.keys(conf.CONFERIDOS || {})) {
      if (!idsVistos.has(id)) erros.push(`conferidos.js: o id "${id}" não existe no bulário.`);
      else if (!conf.CONFERIDOS[id]?.por) avisos.push(`conferidos.js: "${id}" está sem o campo "por" (quem conferiu).`);
    }
  } catch (e) {
    erros.push(`Falha ao ler data/conferidos.js: ${e.message}`);
  }

  // todo módulo alcançável a partir de js/app.js precisa estar em CORE_ASSETS (senão o offline quebra)
  try {
    const swTexto = fs.readFileSync(path.join(ROOT_DIR, 'sw.js'), 'utf8');
    const core = new Set(
      [...(swTexto.match(/CORE_ASSETS\s*=\s*\[([\s\S]*?)\]/)?.[1] || '').matchAll(/'([^']+)'/g)].map((m) =>
        path.resolve(ROOT_DIR, m[1] === './' ? 'index.html' : m[1])
      )
    );
    const visitados = new Set();
    const pilha = [path.join(ROOT_DIR, 'js/app.js')];
    while (pilha.length) {
      const arq = pilha.pop();
      if (visitados.has(arq) || !fs.existsSync(arq)) continue;
      visitados.add(arq);
      const codigo = fs.readFileSync(arq, 'utf8');
      for (const m of codigo.matchAll(/(?:import|export)\s+(?:[^'"`;]*?\s+from\s+)?['"](\.{1,2}\/[^'"]+)['"]/g)) {
        pilha.push(path.resolve(path.dirname(arq), m[1]));
      }
    }
    for (const arq of visitados) {
      if (!core.has(arq)) erros.push(`Offline: ${path.relative(ROOT_DIR, arq)} é importado pelo app, mas não está em CORE_ASSETS do sw.js.`);
    }
  } catch (e) {
    avisos.push(`Não foi possível verificar o cache offline: ${e.message}`);
  }

  const orfaos = bulario.filter((m) => !idsReferenciadosEmDoencas.has(m.id));
  if (orfaos.length > 0) {
    avisos.push(
      `${orfaos.length} apresentação(ões) do bulário ainda não vinculadas diretamente a um protocolo de doença.`
    );
  }

  console.log('==================================================================');
  console.log(' AUDITORIA DO GUIA CLÍNICO UBS (SCHEMA v2.4.1 - FASE 4)');
  console.log('==================================================================');
  console.log(`• Apresentações no Bulário : ${bulario.length} (${totalConferidos} conferidas | ${totalRascunhos} rascunhos)`);
  console.log(`• Protocolos de Doenças    : ${doencas.length}`);
  console.log(`• Itens REMUME Tubarão     : ${remume.length}`);
  console.log(`• Erros críticos           : ${erros.length}`);
  console.log(`• Avisos informativos      : ${avisos.length}`);
  console.log('------------------------------------------------------------------');

  for (const av of avisos) {
    console.log(`[AVISO] ${av}`);
  }

  if (erros.length > 0) {
    for (const err of erros) {
      console.error(`[ERRO]  ${err}`);
    }
    process.exit(1);
  }

  console.log('STATUS: OK — Integridade referencial 100% validada.\n');
}

main().catch((err) => {
  console.error('[FALHA NO VALIDADOR]:', err);
  process.exit(1);
});