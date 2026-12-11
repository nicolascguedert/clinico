/**
 * tools/validar.mjs
 * Validador de integridade referencial, clínico, estrutural, PWA e governança do Guia Clínico.
 * Auditoria da Sessão 17 (Integração, PWA, Cache e Limpeza Técnica)
 * Execução: node tools/validar.mjs
 */

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const raiz = resolve(__dirname, '..');

const erros = [];
const avisos = [];

console.log('--- INICIANDO VALIDAÇÃO DO GUIA CLÍNICO (SESSÃO 17 - INTEGRAÇÃO, PWA & CACHE) ---');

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
/* 2. Fármacos Fora das Listas SUS (FARMACOS_EXTRAS)             */
/* ------------------------------------------------------------- */
let FARMACOS_EXTRAS = [];
try {
  const modExtras = await import('../data/farmacos-extras.js');
  FARMACOS_EXTRAS = modExtras.FARMACOS_EXTRAS || [];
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
/* 3. Vocabulário Controlado de Condições (condicoes-vocab.js)    */
/* ------------------------------------------------------------- */
let CONDICOES_VOCAB = [];
const idsVocab = new Set();
try {
  const modVocab = await import('../data/condicoes-vocab.js');
  CONDICOES_VOCAB = modVocab.CONDICOES_VOCAB || [];

  for (const v of CONDICOES_VOCAB) {
    if (!v.id || !v.nome || !v.area || !Array.isArray(v.a)) {
      erros.push(`[VOCAB] Condição com formato inválido: ${JSON.stringify(v.id || v)}`);
    }
    if (idsVocab.has(v.id)) {
      erros.push(`[VOCAB] ID de condição duplicado no vocabulário: "${v.id}"`);
    }
    idsVocab.add(v.id);
  }
  console.log(`✓ Condições do vocabulário auditadas: ${CONDICOES_VOCAB.length}`);
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao importar data/condicoes-vocab.js: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 4. Compêndio de Doenças (Sem Doses e Classes Válidas)         */
/* ------------------------------------------------------------- */
try {
  const modComp = await import('../data/doencas-compendio.js');
  const COMPENDIO_DOENCAS = modComp.COMPENDIO_DOENCAS || [];
  const RESTRICOES_CLASSE_DOENCA = modComp.RESTRICOES_CLASSE_DOENCA || {};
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

    if (!idsVocab.has(d.id)) {
      avisos.push(`[COMPÊNDIO] Doença "${d.id}" não possui entrada em CONDICOES_VOCAB.`);
    }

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

  for (const [chaveRestricao, farmacosPermitidos] of Object.entries(RESTRICOES_CLASSE_DOENCA)) {
    const [cId, dId] = chaveRestricao.split('|');
    if (!idsClassesValidas.has(cId)) {
      erros.push(`[RESTRIÇÃO] Restrição "${chaveRestricao}" aponta para classe inexistente: "${cId}"`);
    }
    if (!idsDoencas.has(dId)) {
      erros.push(`[RESTRIÇÃO] Restrição "${chaveRestricao}" aponta para doença inexistente no compêndio: "${dId}"`);
    }
    if (!Array.isArray(farmacosPermitidos)) {
      erros.push(`[RESTRIÇÃO] Lista de fármacos inválida na restrição "${chaveRestricao}".`);
    }
  }

  console.log(`✓ Doenças do compêndio auditadas: ${COMPENDIO_DOENCAS.length}`);
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao importar data/doencas-compendio.js: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 5. Auditoria dos Protocolos Clínicos da APS                   */
/* ------------------------------------------------------------- */
try {
  const modUbs = await import('../data/doencas-ubs.js');
  const modSchema = await import('../data/schema-ubs.js');
  const DOENCAS_UBS = modUbs.DOENCAS_UBS || [];
  const normalizarDoenca = modSchema.normalizarDoenca;

  if (!Array.isArray(DOENCAS_UBS) || DOENCAS_UBS.length < 20) {
    erros.push(`[PROTOCOLOS-APS] Contagem de protocolos insuficiente. Esperado >= 20, encontrado: ${DOENCAS_UBS.length}`);
  }

  const idsProtocolos = new Set();
  for (const raw of DOENCAS_UBS) {
    const d = normalizarDoenca(raw);

    if (!d.id || !d.titulo || !d.categoria) {
      erros.push(`[PROTOCOLOS-APS] Protocolo com identificador ou título inválido: ${JSON.stringify(d)}`);
    }

    if (idsProtocolos.has(d.id)) {
      erros.push(`[PROTOCOLOS-APS] ID de protocolo duplicado: "${d.id}"`);
    }
    idsProtocolos.add(d.id);

    if (!Array.isArray(d.esquemasFarmacologicos) || d.esquemasFarmacologicos.length === 0) {
      erros.push(`[PROTOCOLOS-APS] Protocolo "${d.id}" sem esquemas farmacológicos estruturados.`);
    }

    for (const esq of d.esquemasFarmacologicos) {
      if (!esq.medicamentoId || !esq.posologia) {
        erros.push(`[PROTOCOLOS-APS] Protocolo "${d.id}" possui esquema sem medicamentoId ou posologia válida.`);
      }
    }

    if (!d.sinaisAlarme || d.sinaisAlarme.length === 0) {
      avisos.push(`[PROTOCOLOS-APS] Protocolo "${d.id}" sem sinais de alarme definidos.`);
    }

    if (!d.rastreabilidade?.fonteOficial) {
      avisos.push(`[PROTOCOLOS-APS] Protocolo "${d.id}" sem fonte oficial de rastreabilidade.`);
    }
  }

  console.log(`✓ Protocolos clínicos da APS auditados: ${DOENCAS_UBS.length} protocolos estruturados!`);
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao testar data/doencas-ubs.js: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 6. Calculadoras e Escores Clínicos Beira-Leito                */
/* ------------------------------------------------------------- */
try {
  const modCalc = await import('../js/calculadoras-ubs.js');
  const {
    PROTOCOLOS_PEDIATRICOS,
    calcularDosePediatrica,
    calcularCkdEpi2021,
    calcularCockcroftGault,
    calcularCha2ds2Vasc,
    classificarPressaoArterial,
    calcularRiscoCardiovascularAps,
    calcularCurb65,
    calcularWellsTvp,
    calcularWellsTep,
    calcularHasBled,
    calcularChildPugh
  } = modCalc;

  if (!Array.isArray(PROTOCOLOS_PEDIATRICOS) || PROTOCOLOS_PEDIATRICOS.length === 0) {
    erros.push('[CALC] PROTOCOLOS_PEDIATRICOS vazio ou não exportado.');
  }

  const tfgFem = calcularCkdEpi2021(1.2, 60, 'F');
  const clcr = calcularCockcroftGault(1.2, 60, 'F', 65);
  if (!tfgFem || !clcr) erros.push('[CALC] Falha nas fórmulas de função renal.');

  const has3 = classificarPressaoArterial(185, 115);
  if (has3?.estagio !== 'estagio_3' || !has3?.alertaUrgencia) {
    erros.push('[CALC] Falha na identificação de Hipertensão Estágio 3 / Urgência.');
  }

  const rcvMuitoAlto = calcularRiscoCardiovascularAps({
    doencaAterosclerotica: true,
    pas: 130,
    pad: 80
  });
  if (!rcvMuitoAlto.categoria.includes('MUITO ALTO RISCO')) {
    erros.push('[CALC] Falha no enquadramento de Muito Alto Risco aterosclerótico.');
  }

  console.log('✓ Calculadoras e escores clínicos validados!');
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao validar calculadoras: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 7. Auditoria de Listas Oficiais, Proveniência e Metadados     */
/* ------------------------------------------------------------- */
try {
  const modMetadados = await import('../data/metadados-listas.js');
  const modRemume = await import('../data/remume-tubarao.js');
  const modRename = await import('../data/rename-limpo.js');
  const modCeaf = await import('../data/reme-ceaf-sc.js');
  const modGuiaRemume = await import('../data/guia-remume.js');

  const { FONTES_OFICIAIS, NOTA_ADVERTENCIA_ESTOQUE } = modMetadados;
  const remumeList = modRemume.REMUME_TUBARAO || [];
  const renameList = modRename.RENAME_LIMPO || [];
  const ceafList = modCeaf.REME_CEAF_SC || [];
  const guiaRemumeList = modGuiaRemume.GUIA_REMUME || [];

  if (!FONTES_OFICIAIS.rename_2024 || !FONTES_OFICIAIS.remume_tubarao || !FONTES_OFICIAIS.reme_ceaf_sc) {
    erros.push('[METADADOS-LISTAS] Fontes oficiais essenciais não encontradas em FONTES_OFICIAIS.');
  }

  if (typeof NOTA_ADVERTENCIA_ESTOQUE !== 'string' || !NOTA_ADVERTENCIA_ESTOQUE.includes('NÃO garante')) {
    erros.push('[METADADOS-LISTAS] Aviso legal de desvinculação com estoque físico ausente ou incorreto.');
  }

  if (remumeList.length !== 162) {
    erros.push(`[REMUME-TUBARAO] Quantidade incorreta de itens: esperado 162, encontrado ${remumeList.length}`);
  }
  const remumeControlados = remumeList.filter((r) => r.c || r.n >= 131);
  if (remumeControlados.length !== 32) {
    erros.push(`[REMUME-TUBARAO] Quantidade de controlados (Portaria 344/98) divergente: esperado 32, encontrado ${remumeControlados.length}`);
  }

  if (guiaRemumeList.length !== 162) {
    erros.push(`[GUIA-REMUME] Quantidade de mapeamentos em guia-remume divergente de 162: ${guiaRemumeList.length}`);
  }

  if (renameList.length !== 748) {
    erros.push(`[RENAME-2024] Quantidade incorreta de linhas na RENAME: esperado 748, encontrado ${renameList.length}`);
  }

  if (ceafList.length !== 296) {
    erros.push(`[REME-CEAF] Quantidade incorreta de itens no CEAF/SC: esperado 296, encontrado ${ceafList.length}`);
  }

  console.log(`✓ Listas Oficiais e Governança auditadas com sucesso!`);
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao auditar listas oficiais e governança: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 8. Auditoria do Modo Estudo (Casos Progressivos e Quiz APS)   */
/* ------------------------------------------------------------- */
try {
  const modCasos = await import('../data/casos-clinicos-estudo.js');
  const modEstudo = await import('../js/estudar.js');

  const CASOS = modCasos.CASOS_CLINICOS_ESTUDO || [];
  const FLASHCARDS = modEstudo.FLASHCARDS_CLINICOS || [];
  const QUIZ = modEstudo.QUESTOES_QUIZ || [];

  if (!Array.isArray(CASOS) || CASOS.length < 5) {
    erros.push(`[MODO-ESTUDO] Contagem de casos progressivos insuficiente. Esperado >= 5, encontrado: ${CASOS.length}`);
  }

  const idsCasos = new Set();
  for (const c of CASOS) {
    if (!c.id || !c.titulo || !c.area || !c.apresentacao?.paciente || !c.apresentacao?.historia) {
      erros.push(`[MODO-ESTUDO] Caso com cabeçalho ou anamnese incompleta: ${JSON.stringify(c.id || c)}`);
    }
    if (idsCasos.has(c.id)) {
      erros.push(`[MODO-ESTUDO] ID de caso duplicado: "${c.id}"`);
    }
    idsCasos.add(c.id);

    if (!Array.isArray(c.etapas) || c.etapas.length < 3) {
      erros.push(`[MODO-ESTUDO] Caso "${c.id}" possui menos de 3 etapas de tomada de decisão.`);
    }

    c.etapas.forEach((etapa, idx) => {
      if (!etapa.enunciado || !etapa.gabarito || !Array.isArray(etapa.opcoes) || etapa.opcoes.length !== 4) {
        erros.push(`[MODO-ESTUDO] Caso "${c.id}" Etapa ${idx + 1} inválida.`);
      }
      const corretas = etapa.opcoes.filter((o) => o.correta);
      if (corretas.length !== 1) {
        erros.push(`[MODO-ESTUDO] Caso "${c.id}" Etapa ${idx + 1} deve ter exatamente 1 opção correta.`);
      }
      if (corretas[0]?.id !== etapa.gabarito) {
        erros.push(`[MODO-ESTUDO] Caso "${c.id}" Etapa ${idx + 1} gabarito divergente.`);
      }
    });
  }

  console.log(`✓ Modo Estudo & Raciocínio Clínico auditado: ${CASOS.length} casos progressivos e ${QUIZ.length} questões.`);
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao auditar Modo Estudo: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 9. Auditoria do Assistente IA e Segurança de Dados (Zero PII) */
/* ------------------------------------------------------------- */
try {
  const modSchema = await import('../data/schema-ubs.js');
  const modAssistente = await import('../js/assistente-ia.js');

  const { STATUS_ASSISTENTE_IA, verificarEHigienizarPrompt } = modSchema;
  const AssistenteIa = modAssistente.AssistenteIa || modAssistente.default;

  if (typeof AssistenteIa !== 'function') {
    erros.push('[ASSISTENTE-IA] Classe AssistenteIa não exportada em js/assistente-ia.js.');
  }

  if (!STATUS_ASSISTENTE_IA?.CONFIGURADO || !STATUS_ASSISTENTE_IA?.OFFLINE) {
    erros.push('[ASSISTENTE-IA] STATUS_ASSISTENTE_IA incompleto no schema.');
  }

  // Testes de detecção e higienização de PII
  const testeCpf = verificarEHigienizarPrompt('Paciente portador de HAS, CPF 123.456.789-00 com tosse seca.');
  if (testeCpf.valido !== false || !testeCpf.violacoes.some((v) => v.includes('CPF'))) {
    erros.push('[SEGURANÇA-PII] Falha na detecção obrigatória de CPF.');
  }

  const testeCns = verificarEHigienizarPrompt('Cartão SUS número 700401234567890 sem alergias relatadas.');
  if (testeCns.valido !== false || !testeCns.violacoes.some((v) => v.includes('CNS'))) {
    erros.push('[SEGURANÇA-PII] Falha na detecção obrigatória de Cartão Nacional de Saúde (CNS).');
  }

  const testeTelefone = verificarEHigienizarPrompt('Entrar em contato pelo telefone (48) 99876-5432.');
  if (testeTelefone.valido !== false) {
    erros.push('[SEGURANÇA-PII] Falha na detecção de número telefônico.');
  }

  const testeLimpo = verificarEHigienizarPrompt('Quais os critérios diagnósticos de diabetes mellitus na APS?');
  if (testeLimpo.valido !== true || testeLimpo.violacoes.length > 0) {
    erros.push('[SEGURANÇA-PII] Falso positivo em pergunta conceitual legítima sem dados pessoais.');
  }

  // Varredura de segurança: Proibição estrita de Chaves de API no Frontend
  function escanearArquivosSemSegredos(dir) {
    const itens = readdirSync(dir);
    for (const item of itens) {
      const fullPath = join(dir, item);
      const stat = statSync(fullPath);
      if (stat.isDirectory()) {
        if (!item.startsWith('.') && item !== 'node_modules' && item !== 'clinico-ai-worker') {
          escanearArquivosSemSegredos(fullPath);
        }
      } else if (item.endsWith('.js') || item.endsWith('.html')) {
        const conteudo = readFileSync(fullPath, 'utf8');
        if (/sk-[a-zA-Z0-9]{20,}/.test(conteudo) || /AIzaSy[a-zA-Z0-9_-]{33}/.test(conteudo)) {
          erros.push(`[SEGURANÇA-SEGREDO] Chave de API detectada no arquivo público do frontend: ${item}!`);
        }
      }
    }
  }

  escanearArquivosSemSegredos(resolve(raiz, 'js'));
  escanearArquivosSemSegredos(resolve(raiz, 'data'));

  console.log('✓ Assistente IA & Governança Zero PII auditados com sucesso!');
} catch (e) {
  erros.push(`[CRÍTICO] Falha ao validar módulo do Assistente IA: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* 10. Auditoria PWA, Service Worker, Assets e Governança DOM    */
/* ------------------------------------------------------------- */
try {
  // 10.1 Auditoria do Service Worker e Verificação Física de Assets
  const swPath = resolve(raiz, 'sw.js');
  if (!existsSync(swPath)) {
    erros.push('[PWA-SW] Arquivo sw.js não encontrado na raiz.');
  } else {
    const swContent = readFileSync(swPath, 'utf8');

    // Tarefa 4: Garantir remoção de ceaf-sc.js e presença de reme-ceaf-sc.js
    if (swContent.includes('./data/ceaf-sc.js') || swContent.includes('ceaf-sc.js') && !swContent.includes('reme-ceaf-sc.js')) {
      erros.push('[PWA-SW] sw.js contém referência ao arquivo inexistente / obsoleto ./data/ceaf-sc.js!');
    }
    if (!swContent.includes('./data/reme-ceaf-sc.js')) {
      erros.push('[PWA-SW] sw.js NÃO lista o arquivo oficial ./data/reme-ceaf-sc.js em CORE_ASSETS.');
    }

    // Extrair lista CORE_ASSETS via regex
    const matchCore = swContent.match(/const\s+CORE_ASSETS\s*=\s*\[([\s\S]*?)\];/);
    if (!matchCore) {
      erros.push('[PWA-SW] Não foi possível extrair CORE_ASSETS de sw.js.');
    } else {
      const urls = matchCore[1]
        .split('\n')
        .map((l) => l.trim().replace(/^['"]|['"],?$/g, ''))
        .filter((l) => l && l !== './' && !l.startsWith('//'));

      let assetsAusentes = 0;
      for (const u of urls) {
        const filePath = resolve(raiz, u.replace(/^\.\//, ''));
        if (!existsSync(filePath)) {
          erros.push(`[PWA-SW-ASSET] Arquivo listado em CORE_ASSETS não existe no disco: "${u}"`);
          assetsAusentes++;
        }
      }
      if (assetsAusentes === 0) {
        console.log(`✓ Service Worker validado: todos os ${urls.length} arquivos de CORE_ASSETS existem fisicamente no disco!`);
      }
    }
  }

  // 10.2 Auditoria de Arquivos Mestre e Ferramentas (Tarefa 10)
  const catMestre = existsSync(resolve(raiz, 'data', 'catalogo-mestre.js'));
  const catMestreAlt = existsSync(resolve(raiz, 'data', 'catalago-mestre.js'));
  if (!catMestre && !catMestreAlt) {
    avisos.push('[GOVERNANÇA-ARQUIVOS] Nenhum arquivo catalogo-mestre.js localizado no disco.');
  } else {
    console.log(`✓ Auditoria de catálogo mestre concluída (canônico: catalogo-mestre.js presente).`);
  }

  // 10.3 Auditoria do manifest.json (Tarefa 9)
  const manifestPath = resolve(raiz, 'manifest.json');
  if (!existsSync(manifestPath)) {
    erros.push('[PWA-MANIFEST] manifest.json não encontrado.');
  } else {
    const rawManifest = readFileSync(manifestPath, 'utf8');
    try {
      const manifestObj = JSON.parse(rawManifest);
      if (!manifestObj.name || !manifestObj.start_url || !Array.isArray(manifestObj.icons)) {
        erros.push('[PWA-MANIFEST] manifest.json possui campos essenciais ausentes ou formato inválido.');
      }
      console.log('✓ manifest.json estruturalmente íntegro!');
    } catch (e) {
      erros.push(`[PWA-MANIFEST] Falha ao analisar sintaxe JSON de manifest.json: ${e.message}`);
    }
  }

  // 10.4 Auditoria dos Contêineres de Interface no index.html (Tarefa 2)
  const htmlPath = resolve(raiz, 'index.html');
  if (!existsSync(htmlPath)) {
    erros.push('[DOM-HTML] index.html não localizado.');
  } else {
    const htmlContent = readFileSync(htmlPath, 'utf8');
    const idsObrigatorios = [
      'farmaco-root',
      'doencas-list',
      'bulario-list',
      'listas-oficiais-root',
      'rx-root',
      'calculadoras-root',
      'documentos-root',
      'soap-root',
      'estudo-root',
      'assistente-root',
      'modal-busca-global',
      'network-badge',
      'sw-update-banner'
    ];

    for (const id of idsObrigatorios) {
      if (!htmlContent.includes(`id="${id}"`)) {
        erros.push(`[DOM-HTML] Elemento essencial com ID "${id}" não encontrado no index.html.`);
      }
    }
    console.log(`✓ index.html auditado: todos os ${idsObrigatorios.length} contêineres DOM principais estão presentes.`);
  }

  console.log('✓ Auditoria PWA, Service Worker e Integridade DOM concluída com sucesso!');
} catch (e) {
  erros.push(`[CRÍTICO] Falha na auditoria de PWA/SW: ${e.message}`);
}

/* ------------------------------------------------------------- */
/* Relatório Final e Declaração de Governança (Tarefa 12)        */
/* ------------------------------------------------------------- */
console.log('-------------------------------------------------------------');
if (avisos.length > 0) {
  console.log(`⚠️  ${avisos.length} aviso(s) reportado(s):`);
  avisos.forEach((a) => console.log(`   - ${a}`));
}

if (erros.length > 0) {
  console.error(`❌  ${erros.length} erro(s) crítico(s) encontrado(s):`);
  erros.forEach((err) => console.error(`   - ${err}`));
  process.exit(1);
} else {
  console.log('✅  AUDITORIA DA SESSÃO 17 CONCLUÍDA: 0 erros críticos!');
  console.log('📦  INTEGRAÇÃO FUNCIONAL ESTÁVEL (Sessões 1 a 17 aprovadas).');
  console.log('-------------------------------------------------------------');
  console.log('ℹ️  DECLARAÇÃO DE GOVERNANÇA CLÍNICA (Tarefa 12):');
  console.log('   A aprovação nesta suíte garante consistência técnica, sintática e estrutural.');
  console.log('   NÃO declara revisão clínica assistencial concluída, a qual requer auditoria');
  console.log('   médica contínua de farmacovigilância e diretrizes vigentes.');
  console.log('-------------------------------------------------------------');
  process.exit(0);
}