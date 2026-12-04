#!/usr/bin/env node
/**
 * tools/gerar-catalogo-mestre.mjs
 * Gerador e auditor do Catálogo-Mestre Unificado SUS (Fase 2 - v2.4).
 *
 * Lê as 4 fontes oficiais do projeto:
 *   1. data/remume-tubarao.js  (REMUME_TUBARAO)
 *   2. data/rename-2024.js     (RENAME_2024)
 *   3. data/reme-ceaf-sc.js    (REME_CEAF_SC, com fallback para data/ceaf-sc.js)
 *   4. data/bulario-ubs.js     (BULARIO_UBS)
 *
 * Gera o snapshot estático pré-indexado em data/catalogo-mestre.js e exibe
 * o relatório completo de cobertura cruzada e lacunas para a Fase 4.
 *
 * Uso:
 *   node tools/gerar-catalogo-mestre.mjs
 *   node tools/gerar-catalogo-mestre.mjs --json
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { construirCatalogoMestre } from '../data/catalogo-mestre.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function extrairArrayExportado(mod, nomesPreferidos = []) {
  for (const nome of nomesPreferidos) {
    if (Array.isArray(mod?.[nome])) return mod[nome];
  }
  if (Array.isArray(mod?.default)) return mod.default;
  const primeiroArray = Object.values(mod || {}).find(Array.isArray);
  return primeiroArray || [];
}

async function importarModuloOpcional(caminhosRelativos) {
  for (const rel of caminhosRelativos) {
    const abs = path.join(ROOT_DIR, rel);
    if (fs.existsSync(abs)) {
      const mod = await import(pathToFileURL(abs).href);
      return { mod, caminho: rel };
    }
  }
  throw new Error(`Nenhum dos arquivos esperados foi encontrado: ${caminhosRelativos.join(', ')}`);
}

async function main() {
  const modoJson = process.argv.includes('--json');

  const remumeRes = await importarModuloOpcional(['data/remume-tubarao.js']);
  const renameRes = await importarModuloOpcional(['data/rename-2024.js']);
  const ceafRes = await importarModuloOpcional(['data/reme-ceaf-sc.js', 'data/ceaf-sc.js']);
  const bularioRes = await importarModuloOpcional(['data/bulario-ubs.js']);

  const remume = extrairArrayExportado(remumeRes.mod, ['REMUME_TUBARAO']);
  const rename = extrairArrayExportado(renameRes.mod, ['RENAME_2024']);
  const ceaf = extrairArrayExportado(ceafRes.mod, ['REME_CEAF_SC', 'CEAF_SC']);
  const bulario = extrairArrayExportado(bularioRes.mod, ['BULARIO_UBS']);

  const { catalogo, meta } = construirCatalogoMestre({
    remume,
    rename,
    ceaf,
    bulario
  });

  meta.modo = 'estatico';
  meta.fontes = {
    remume: remumeRes.caminho,
    rename: renameRes.caminho,
    ceaf: ceafRes.caminho,
    bulario: bularioRes.caminho
  };

  const catalogoPath = path.join(ROOT_DIR, 'data/catalogo-mestre.js');
  const originalSource = fs.readFileSync(catalogoPath, 'utf8');

  // Backup de segurança antes de reescrever o snapshot estático
  fs.writeFileSync(`${catalogoPath}.bak`, originalSource, 'utf8');

  const atualizadoSource = originalSource
    .replace(
      /const CATALOGO_MESTRE_DATA = \[[\s\S]*?\];/,
      `const CATALOGO_MESTRE_DATA = ${JSON.stringify(catalogo, null, 2)};`
    )
    .replace(
      /const CATALOGO_MESTRE_META_RAW = (?:null|\{[\s\S]*?\});/,
      `const CATALOGO_MESTRE_META_RAW = ${JSON.stringify(meta, null, 2)};`
    );

  if (atualizadoSource === originalSource) {
    throw new Error('Não foi possível localizar os marcadores CATALOGO_MESTRE_DATA em data/catalogo-mestre.js.');
  }

  fs.writeFileSync(catalogoPath, atualizadoSource, 'utf8');

  // Diagnóstico de lacunas entre REMUME Tubarão e Bulário Clínico
  const remumeSemBulario = catalogo.filter(
    (item) => item.disponibilidade.ubsMunicipal && !item.disponibilidade.noBularioClinico
  );
  const bularioSemListaOficial = catalogo.filter(
    (item) =>
      item.disponibilidade.noBularioClinico &&
      !item.disponibilidade.ubsMunicipal &&
      !item.disponibilidade.rename2024 &&
      !item.disponibilidade.ceafAltoCusto
  );
  const totalCidsUnicos = new Set(catalogo.flatMap((i) => i.cidsRelacionados)).size;
  const totalPcdtsUnicos = new Set(catalogo.flatMap((i) => i.pcdtsRelacionados)).size;

  if (modoJson) {
    console.log(
      JSON.stringify(
        {
          meta,
          totalCidsUnicos,
          totalPcdtsUnicos,
          remumeSemBularioCount: remumeSemBulario.length,
          remumeSemBularioAmostra: remumeSemBulario.slice(0, 20).map((i) => ({
            ativo: i.ativo,
            remumeN: i.remume.map((r) => r.n)
          })),
          bularioSemListaOficial: bularioSemListaOficial.map((i) => i.ativo)
        },
        null,
        2
      )
    );
    return;
  }

  console.log('==================================================================');
  console.log(' CATÁLOGO-MESTRE UNIFICADO SUS (FASE 2 - v2.4) GERADO COM SUCESSO');
  console.log('==================================================================');
  console.log(`• Princípios ativos unificados : ${meta.totais.ativosUnificados}`);
  console.log(`• REMUME Tubarão/SC           : ${meta.totais.naRemumeTubarao} ativos (${meta.totais.apresentacoesRemume} apresentações)`);
  console.log(`• RENAME 2024                 : ${meta.totais.naRename2024} ativos (${meta.totais.apresentacoesRename} apresentações)`);
  console.log(`• REME / CEAF-SC              : ${meta.totais.noCeafSc} ativos (${meta.totais.apresentacoesCeaf} itens | ${totalCidsUnicos} CIDs | ${totalPcdtsUnicos} PCDTs)`);
  console.log(`• Bulário Clínico UBS         : ${meta.totais.noBularioClinico} ativos (${meta.totais.apresentacoesBulario} apresentações)`);
  console.log(`• Farmácia Popular            : ${meta.totais.farmaciaPopular} ativos`);
  console.log(`• Portaria 344/98             : ${meta.totais.portaria344} ativos`);
  console.log('------------------------------------------------------------------');
  console.log(`• Ativos REMUME ainda sem ficha no Bulário (Fase 4): ${remumeSemBulario.length}`);
  if (remumeSemBulario.length > 0) {
    const amostra = remumeSemBulario
      .slice(0, 12)
      .map((i) => `${i.nomeExibicao} (#${i.remume.map((r) => r.n).join(',')})`)
      .join(' | ');
    console.log(`  Amostra: ${amostra}${remumeSemBulario.length > 12 ? ' ...' : ''}`);
  }
  if (bularioSemListaOficial.length > 0) {
    console.log(
      `• Itens do Bulário fora das listas oficiais: ${bularioSemListaOficial.map((i) => i.nomeExibicao).join(', ')}`
    );
  }
  console.log('• Snapshot gravado em data/catalogo-mestre.js (backup em .bak).');
  console.log('• Próximo passo: node tools/validar.mjs\n');
}

main().catch((err) => {
  console.error('[ERRO AO GERAR CATÁLOGO-MESTRE]:', err);
  process.exit(1);
});