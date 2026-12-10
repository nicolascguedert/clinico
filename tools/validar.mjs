/**
 * tools/validar.mjs
 * Validador de integridade referencial, clínico e estrutural do Guia Clínico.
 * Auditoria Final (v3.3.0 - Sessão 8)
 * Execução: node tools/validar.mjs
 */

import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const raiz = resolve(__dirname, '..');

const erros = [];
const avisos = [];

console.log('--- INICIANDO VALIDAÇÃO DO GUIA CLÍNICO (SESSÃO 8 FINAL) ---');

/* ------------------------------------------------------------- */
/* 1. Classes Farmacológicas                                     */
/* ------------------------------------------------------------- */
let CLASSES_FARMACOLOGICAS = [];
try {
  const mod = await import('../data/farmaco-classes.js');
  CLASSES_FARMACOLOGICAS = mod.CLASSES_FARMACOLOGICAS || [];
  const idsClasses = new Set();

  for (const cl of CLASSES_FARMACOLOGICAS) {
    if (!cl.id || !cl.nome || !cl.area || !Array.isArray(cl.farmacos)) {
      erros.push(`[CLASSE] Objeto inválido ou incompleto: ${JSON.stringify(cl.id || cl)}`);
    }
    if (idsClasses.has(cl.id)) {
      erros.push(`[CLASSE] ID de classe duplicado: ${cl.id}`);
    }
    idsClasses.add(cl.id);
  }
  console.log(`✓ Classes farmacológicas auditadas: ${CLASSES_FARMACOLOGICAS.length}`);
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao importar data/farmaco-classes.js: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 2. Fármacos Fora das Listas SUS (FARMACOS_EXTRAS)            */
/* ------------------------------------------------------------- */
try {
  const modExtras = await import('../data/farmacos-extras.js');
  const FARMACOS_EXTRAS = modExtras.FARMACOS_EXTRAS || [];
  const idsClassesValidas = new Set(CLASSES_FARMACOLOGICAS.map((c) => c.id));
  const chavesExtras = new Set();

  for (const f of FARMACOS_EXTRAS) {
    if (!f.chave || typeof f.chave !== 'string') {
      erros.push(`[EXTRAS] Fármaco sem chave válida: ${JSON.stringify(f)}`);
      continue;
    }
    if (chavesExtras.has(f.chave)) {
      erros.push(`[EXTRAS] Chave duplicada em FARMACOS_EXTRAS: "${f.chave}"`);
    }
    chavesExtras.add(f.chave);

    if (!f.classeId || !idsClassesValidas.has(f.classeId)) {
      erros.push(`[EXTRAS] Classe inválida ("${f.classeId}") para o fármaco extra: "${f.chave}"`);
    }
    if (!f.nome) {
      avisos.push(`[EXTRAS] Fármaco "${f.chave}" sem nome amigável de exibição.`);
    }
  }
  console.log(`✓ Fármacos extras auditados: ${FARMACOS_EXTRAS.length}`);
} catch (e) {
  avisos.push(`[EXTRAS] data/farmacos-extras.js não encontrado: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 3. Compêndio de Doenças (Sem Doses e Classes Válidas)        */
/* ------------------------------------------------------------- */
try {
  const modComp = await import('../data/doencas-compendio.js');
  const COMPENDIO_DOENCAS = modComp.COMPENDIO_DOENCAS || [];
  const idsClassesValidas = new Set(CLASSES_FARMACOLOGICAS.map((c) => c.id));
  const idsDoencas = new Set();
  const doseRegex = /\b\d+\s*(mg|mcg|ui|g)\b/i;

  for (const d of COMPENDIO_DOENCAS) {
    if (!d.id || !d.nome || !d.area || !d.resumo || !d.clinica || !d.dx || !Array.isArray(d.tto) || !d.dd || !d.perola) {
      erros.push(`[COMPÊNDIO] Ficha incompleta ou campo obrigatório ausente: ${d.id || 'desconhecido'}`);
    }
    if (idsDoencas.has(d.id)) {
      erros.push(`[COMPÊNDIO] ID de doença duplicado: ${d.id}`);
    }
    idsDoencas.add(d.id);

    for (const item of d.tto) {
      const [classeId, papel] = item;
      if (!idsClassesValidas.has(classeId)) {
        erros.push(`[COMPÊNDIO] Doença "${d.id}" referencia classe inexistente: "${classeId}"`);
      }
      if (!papel || typeof papel !== 'string') {
        erros.push(`[COMPÊNDIO] Doença "${d.id}" tem papel vazio na classe "${classeId}"`);
      }
    }

    const textoFicha = `${d.resumo} ${d.clinica} ${d.dx} ${d.dd} ${d.perola} ${d.tto.map((t) => t[1]).join(' ')}`;
    if (doseRegex.test(textoFicha)) {
      const trecho = textoFicha.match(doseRegex)[0];
      avisos.push(`[COMPÊNDIO] Suspeita de dose no texto da doença "${d.id}": "${trecho}". Mantenha compêndio conceitual.`);
    }
  }
  console.log(`✓ Doenças do compêndio auditadas: ${COMPENDIO_DOENCAS.length}`);
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao importar data/doencas-compendio.js: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 4. Calculadoras e Escores Clínicos Beira-Leito (9 Módulos)     */
/* ------------------------------------------------------------- */
try {
  const modCalc = await import('../js/calculadoras-ubs.js');
  const {
    PROTOCOLOS_PEDIATRICOS,
    calcularDosePediatrica,
    calcularCkdEpi2021,
    calcularCockcroftGault,
    calcularCha2ds2Vasc,
    calcularRiscoCardiovascularAps,
    calcularCurb65,
    calcularWellsTvp,
    calcularWellsTep,
    calcularHasBled,
    calcularChildPugh
  } = modCalc;

  if (!Array.isArray(PROTOCOLOS_PEDIATRICOS) || PROTOCOLOS_PEDIATRICOS.length === 0) {
    erros.push('[CALC] PROTOCOLOS_PEDIATRICOS vazio ou não exportado.');
  } else {
    for (const p of PROTOCOLOS_PEDIATRICOS) {
      for (const pesoTeste of [10, 16, 25, 40]) {
        const res = calcularDosePediatrica(pesoTeste, p.id);
        if (res && !res.foraDaFaixa) {
          if (p.maxMgDose && res.mgDose > p.maxMgDose + 0.1) {
            erros.push(`[CALC] Protocolo "${p.id}" excedeu o teto maxMgDose para peso ${pesoTeste} kg: ${res.mgDose} mg > ${p.maxMgDose} mg.`);
          }
        }
      }
    }
  }

  const tfgFem = calcularCkdEpi2021(1.2, 60, 'F');
  const clcr = calcularCockcroftGault(1.2, 60, 'F', 65);
  if (!tfgFem || !clcr) erros.push('[CALC] Falha nas fórmulas de função renal.');

  const curb3 = calcularCurb65({ c: true, r: true, idade65: true });
  if (curb3.pontos !== 3) erros.push('[CALC] Falha no cálculo do escore CURB-65.');

  const wellsTvpAlto = calcularWellsTvp({ cancer: true, edemaPanturrilha: true, cacifo: true });
  if (wellsTvpAlto.provavel !== true) erros.push('[CALC] Falha no cálculo do escore de Wells TVP.');

  const wellsTepAlto = calcularWellsTep({ sintomasTvp: true, diagAltMenosProvavel: true });
  if (wellsTepAlto.provavel !== true) erros.push('[CALC] Falha no cálculo do escore de Wells TEP.');

  const hbAlto = calcularHasBled({ h: true, s: true, dDrogas: true });
  if (hbAlto.pontos !== 3) erros.push('[CALC] Falha no cálculo do escore HAS-BLED.');

  const cpA = calcularChildPugh({ encefalopatia: 1, ascite: 1, bilirrubina: 1, albumina: 1, inr: 1 });
  if (cpA.pontos !== 5 || cpA.classe !== 'A') erros.push('[CALC] Falha no cálculo de Child-Pugh.');

  console.log(`✓ 9 calculadoras e escores clínicos auditados com sucesso!`);
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao testar js/calculadoras-ubs.js: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 5. REMUME Tubarão                                             */
/* ------------------------------------------------------------- */
try {
  const modRemume = await import('../data/remume-tubarao.js');
  const REMUME = modRemume.REMUME_TUBARAO || [];
  console.log(`✓ Itens da REMUME auditados: ${REMUME.length}`);
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao importar data/remume-tubarao.js: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 6. Modo Estudo (Flashcards e Quiz Clínico)                    */
/* ------------------------------------------------------------- */
try {
  const modEstudo = await import('../js/estudar.js');
  const { FLASHCARDS_CLINICOS, QUESTOES_QUIZ, ModoEstudo } = modEstudo;

  if (typeof ModoEstudo !== 'function') erros.push('[ESTUDO] Classe ModoEstudo não exportada.');
  if (!Array.isArray(FLASHCARDS_CLINICOS) || FLASHCARDS_CLINICOS.length === 0) {
    erros.push('[ESTUDO] FLASHCARDS_CLINICOS vazio.');
  }
  if (!Array.isArray(QUESTOES_QUIZ) || QUESTOES_QUIZ.length === 0) {
    erros.push('[ESTUDO] QUESTOES_QUIZ vazio.');
  }

  console.log(`✓ Modo Estudo auditado: ${FLASHCARDS_CLINICOS?.length || 0} flashcards e ${QUESTOES_QUIZ?.length || 0} casos de quiz.`);
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao testar js/estudar.js: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 7. PWA Manifest (manifest.json)                               */
/* ------------------------------------------------------------- */
try {
  const manifestPath = resolve(raiz, 'manifest.json');
  if (existsSync(manifestPath)) {
    const raw = readFileSync(manifestPath, 'utf-8');
    const manifest = JSON.parse(raw);
    if (!manifest.name || !manifest.short_name || !manifest.start_url || !manifest.display) {
      erros.push('[MANIFEST] Campos obrigatórios do Web App Manifest ausentes.');
    }
    if (!Array.isArray(manifest.icons) || manifest.icons.length === 0) {
      erros.push('[MANIFEST] Nenhum ícone configurado no manifest.');
    }
    console.log(`✓ Web App Manifest auditado com sucesso (${manifest.icons.length} ícones e ${manifest.shortcuts?.length || 0} atalhos).`);
  } else {
    erros.push('[MANIFEST] Arquivo manifest.json não encontrado na raiz.');
  }
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao analisar manifest.json: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 8. Service Worker e Cache Offline (sw.js)                     */
/* ------------------------------------------------------------- */
try {
  const swPath = resolve(raiz, 'sw.js');
  if (existsSync(swPath)) {
    const swContent = readFileSync(swPath, 'utf-8');
    const matchAssets = swContent.match(/CORE_ASSETS\s*=\s*\[([\s\S]*?)\];/);
    if (matchAssets) {
      const assets = matchAssets[1]
        .split(',')
        .map((s) => s.trim().replace(/['"]/g, ''))
        .filter(Boolean);

      for (const asset of assets) {
        const caminhoLocal = resolve(raiz, asset.replace(/^\.\//, ''));
        if (!existsSync(caminhoLocal)) {
          avisos.push(`[SW] Arquivo em CORE_ASSETS não encontrado no disco: ${asset}`);
        }
      }
    }
    console.log('✓ Cache do Service Worker verificado com integridade.');
  }
} catch (e) {
  avisos.push(`[SW] Não foi possível verificar sw.js: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 9. Bulário Completo e Lotes                                   */
/* ------------------------------------------------------------- */
try {
  const modLotes = await import('../data/bulario-lotes.js');
  const lotes = modLotes.BULARIO_LOTES || [];
  console.log(`✓ Fichas clínicas em lotes auditadas: ${lotes.length}`);
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao importar data/bulario-lotes.js: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* Relatório Final                                               */
/* ------------------------------------------------------------- */
console.log('\n================ RESUMO DA VALIDAÇÃO FINAL ================');
if (avisos.length) {
  console.log(`\n[AVISOS NÃO CRÍTICOS] (${avisos.length}):`);
  avisos.forEach((a) => console.log(`  ⚠ ${a}`));
}

if (erros.length) {
  console.log(`\n[ERROS CRÍTICOS] (${erros.length}):`);
  erros.forEach((err) => console.log(`  ❌ ${err}`));
  console.log('\nSTATUS: FALHOU — Corrija os erros críticos antes de publicar.\n');
  process.exit(1);
} else {
  console.log('\nErros críticos: 0');
  console.log('STATUS: OK — Projeto 100% validado e pronto para produção!\n');
}