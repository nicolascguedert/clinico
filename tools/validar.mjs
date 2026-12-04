#!/usr/bin/env node
/**
 * tools/validar.mjs
 * Auditor de Integridade Referencial & Schema v2.4.1 (Fase 4)
 */

import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

async function main() {
  const erros = [];
  const avisos = [];

  const bularioMod = await import(pathToFileURL(path.join(ROOT_DIR, 'data/bulario-ubs.js')).href);
  const doencasMod = await import(pathToFileURL(path.join(ROOT_DIR, 'data/doencas-ubs.js')).href);
  const remumeMod = await import(pathToFileURL(path.join(ROOT_DIR, 'data/remume-tubarao.js')).href);

  const bulario = bularioMod.BULARIO_UBS || [];
  const doencas = doencasMod.DOENCAS_UBS || [];
  const remume =
    remumeMod.REMUME_TUBARAO ||
    remumeMod.default ||
    Object.values(remumeMod).find(Array.isArray) ||
    [];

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

    if (med.remumeN !== null && !remumeNumerosValidos.has(med.remumeN)) {
      avisos.push(`Medicamento "${med.id}" aponta para remumeN=${med.remumeN}, inexistente na REMUME.`);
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