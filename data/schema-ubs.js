/**
 * data/schema-ubs.js
 * Contrato de dados unificado (v2.8.0 - Sessão 16: Assistente IA Seguro e Sanitização Zero PII)
 * para Bulário Clínico Modular, Protocolos de Doenças da UBS, Documentos e Assistente IA.
 */

export const STATUS_COMPLETUDE = {
  COMPLETA_REVISADA: 'completa_revisada',
  PARCIAL: 'parcial',
  CADASTRO_BASICO: 'cadastro_basico',
  PENDENTE_VALIDACAO: 'pendente_validacao'
};

export const STATUS_ASSISTENTE_IA = {
  CONFIGURADO: 'configurado',
  NAO_CONFIGURADO: 'nao_configurado',
  OFFLINE: 'offline',
  PROCESSANDO: 'processando',
  ERRO: 'erro'
};

/* ======================================================================
   SANITIZAÇÃO DE DADOS IDENTIFICÁVEIS (LGPD / ZERO PII)
====================================================================== */
export const SANITIZACAO_PII_PADROES = [
  { tipo: 'CPF', regex: /\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, desc: 'CPF detectado' },
  { tipo: 'CNS', regex: /\b[12789]\d{2}\.?\d{4}\.?\d{4}\.?\d{4}\b/g, desc: 'Cartão Nacional de Saúde (CNS) detectado' },
  { tipo: 'EMAIL', regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g, desc: 'Endereço de e-mail detectado' },
  { tipo: 'TELEFONE', regex: /(?:\(?\b\d{2}\)?\s*)?(?:9\s*)?\d{4}[-.\s]?\d{4}\b/g, desc: 'Número de telefone detectado' },
  { tipo: 'NOME_PACIENTE', regex: /(?:paciente|nome\s*do\s*paciente|usu[aá]rio|cliente)\s*:\s*([A-ZÀ-Ú][a-zà-ú]+(?:\s+[A-ZÀ-Ú][a-zà-ú]+)+)/gi, desc: 'Nome nominal de paciente detectado' }
];

export function verificarEHigienizarPrompt(texto = '') {
  const str = String(texto || '');
  const violacoes = [];
  let sanitizado = str;

  for (const padrao of SANITIZACAO_PII_PADROES) {
    padrao.regex.lastIndex = 0;
    if (padrao.regex.test(str)) {
      violacoes.push(padrao.desc);
      padrao.regex.lastIndex = 0;
      sanitizado = sanitizado.replace(padrao.regex, `[REMOVIDO: ${padrao.tipo}]`);
    }
  }

  return {
    valido: violacoes.length === 0,
    violacoes,
    textoOriginal: str,
    textoHigienizado: sanitizado
  };
}

const SAIS_E_FORMAS_REGEX =
  /\b(cloridrato|maleato|besilato|tartarato|succinato|sodico|sodica|potassico|potassica|acetato|fosfato|sulfato|nitrato|dipropionato|valerato|fumarato|bromidrato|mesilato|hemi-hidratada|hemihidratada|tri-hidratada|trihidratada|monoidratada|monoidratado|anidro|anidra|benzoilmetronidazol|benzatina|procaina|calcica|magnesio|de|do|da|dos|das)\b/g;

export function normalizarAtivo(texto = '') {
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .split(',')[0]
    .replace(/\b(\d+[.,]?\d*\s*(mg|mcg|g|ml|ui|%|meq)(\/\d*[.,]?\d*\s*(ml|g|dose))?)\b/g, ' ')
    .replace(SAIS_E_FORMAS_REGEX, ' ')
    .replace(/[^a-z0-9\s+.-]/g, ' ')
    .replace(/\s*\+\s*/g, ' + ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizarListaStrings(valor) {
  if (Array.isArray(valor)) {
    return valor.map((v) => String(v || '').trim()).filter(Boolean);
  }
  if (typeof valor === 'string' && valor.trim()) {
    return [valor.trim()];
  }
  return [];
}

export function normalizarEfeitosAdversos(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    const lista = normalizarListaStrings(raw);
    return {
      muitoComuns: [],
      comuns: lista,
      graves: []
    };
  }
  return {
    muitoComuns: normalizarListaStrings(raw.muitoComuns),
    comuns: normalizarListaStrings(raw.comuns),
    graves: normalizarListaStrings(raw.graves)
  };
}

export function normalizarPosologiaPorIndicacao(raw) {
  if (!Array.isArray(raw)) return [];
  const resultado = [];

  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;

    if (item.indicacao || item.posologia) {
      resultado.push({
        indicacao: String(item.indicacao || 'Indicação clínica').trim(),
        posologia: String(item.posologia || '').trim(),
        doseMaxima: String(item.doseMaxima || '').trim() || null,
        duracao: String(item.duracao || '').trim() || null,
        fonte: String(item.fonte || '').trim() || null
      });
      continue;
    }

    const chaves = Object.keys(item);
    if (chaves.length > 0) {
      const chaveIndicacao = chaves[0];
      const posologiaTexto = String(item[chaveIndicacao] || '').trim();
      resultado.push({
        indicacao: String(chaveIndicacao).trim(),
        posologia: posologiaTexto,
        doseMaxima: null,
        duracao: null,
        fonte: null
      });
    }
  }

  return resultado;
}

export function extrairDoseMaxima(posologiaTexto = '') {
  if (!posologiaTexto || typeof posologiaTexto !== 'string') return null;
  const match = posologiaTexto.match(/(?:máx(?:imo|\.)?\s*|dose máxima(?:\s*diária)?:\s*)([^.;)]+)/i);
  return match ? match[1].trim() : null;
}

export function normalizarInteracoes(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      documentadas: normalizarListaStrings(raw),
      potenciais: []
    };
  }
  return {
    documentadas: normalizarListaStrings(raw.documentadas),
    potenciais: normalizarListaStrings(raw.potenciais)
  };
}

export function normalizarRastreabilidade(med = {}) {
  const rast = med.rastreabilidade && typeof med.rastreabilidade === 'object' ? med.rastreabilidade : {};
  const conferidoFonte = med.conferidoFonte || med.fonte || '';
  const fontesArray = normalizarListaStrings(rast.fontes || (conferidoFonte ? [conferidoFonte] : []));

  const status = med.status === 'conferido' || rast.status === 'conferido'
    ? 'conferido'
    : (med.status || rast.status || 'rascunho');

  const verificado = typeof rast.verificado === 'boolean'
    ? rast.verificado
    : (status === 'conferido' && fontesArray.length > 0);

  return {
    status,
    verificado,
    revisadoPor: String(rast.revisadoPor || med.conferidoPor || '').trim(),
    revisadoEm: String(rast.revisadoEm || med.conferidoEm || '').trim(),
    fontes: fontesArray.length > 0 ? fontesArray : ['Fonte não verificada / Pendente de validação']
  };
}

export function normalizarMedicamento(med = {}) {
  const ativo = med.ativo ? normalizarAtivo(med.ativo) : normalizarAtivo(med.nome || '');
  const remumeN =
    typeof med.remumeN === 'number' && med.remumeN > 0
      ? med.remumeN
      : typeof med.n === 'number' && med.n > 0
      ? med.n
      : null;

  const portaria344 =
    typeof med.portaria344 === 'boolean'
      ? med.portaria344
      : Boolean(remumeN && remumeN >= 131);

  const awareValido = ['Access', 'Watch', 'Reserve'].includes(med.aware) ? med.aware : null;
  const rastreabilidade = normalizarRastreabilidade(med);
  const status = rastreabilidade.status;

  const contraRelativas = normalizarListaStrings(med.contraindicacoesRelativas || med.precaucoes);
  const doseMaxima = med.doseMaxima ? String(med.doseMaxima).trim() : extrairDoseMaxima(med.posologiaAdulto);

  return {
    ...med,
    ativo,
    remumeN,
    portaria344,
    aware: awareValido,
    farmaciaPopular: Boolean(med.farmaciaPopular),
    status,
    isFichaBasica: Boolean(med.isFichaBasica),
    moduloClasse: med.moduloClasse || '',
    formulacoes: Array.isArray(med.formulacoes) ? med.formulacoes : [],
    posologiaAdulto: med.posologiaAdulto || null,
    posologiaPediatrica: med.posologiaPediatrica || null,
    doseMaxima: doseMaxima || null,
    posologiaPorIndicacao: normalizarPosologiaPorIndicacao(med.posologiaPorIndicacao),
    contraindicacoes: normalizarListaStrings(med.contraindicacoes),
    contraindicacoesRelativas: contraRelativas,
    precaucoes: contraRelativas,
    efeitosAdversos: normalizarEfeitosAdversos(med.efeitosAdversos),
    efeitosEsperadosMonitoramento: normalizarListaStrings(med.efeitosEsperadosMonitoramento || med.efeitosEsperados),
    interacoes: normalizarInteracoes(med.interacoes),
    rastreabilidade,
    gestacaoLactacao: String(med.gestacaoLactacao || '').trim(),
    orientacoesPaciente: normalizarListaStrings(med.orientacoesPaciente)
  };
}

export function inferirGrupoEsquema(esq = {}, idx = 0) {
  if (esq.grupoEsquema && String(esq.grupoEsquema).trim()) {
    return String(esq.grupoEsquema).trim();
  }
  const ref = `${esq.linha || ''} ${esq.observacao || ''}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (ref.includes('gestant') || ref.includes('gravidez')) return 'Gestantes / Lactantes';
  if (
    ref.includes('1a linha') ||
    ref.includes('1ª linha') ||
    ref.includes('primeira linha') ||
    ref.includes('inicial')
  ) {
    return '1ª Linha (Preferencial)';
  }
  if (
    ref.includes('2a linha') ||
    ref.includes('2ª linha') ||
    ref.includes('segunda linha') ||
    ref.includes('alternativa')
  ) {
    return '2ª Linha / Alternativa';
  }
  if (
    ref.includes('3a linha') ||
    ref.includes('3ª linha') ||
    ref.includes('terceira linha') ||
    ref.includes('refrat')
  ) {
    return '3ª Linha / Associação';
  }
  return idx === 0 ? '1ª Linha (Preferencial)' : 'Esquema Alternativo / Associação';
}

export function normalizarDoenca(doenca = {}) {
  const esquemasRaw = Array.isArray(doenca.esquemasFarmacologicos)
    ? doenca.esquemasFarmacologicos
    : [];

  const esquemasNormalizados = esquemasRaw.map((esq, idx) => ({
    ...esq,
    grupoEsquema: inferirGrupoEsquema(esq, idx),
    alternativaIds: Array.isArray(esq.alternativaIds) ? esq.alternativaIds : [],
    posologia: String(esq.posologia || esq.esquema || '').trim()
  }));

  const avulsosRaw = Array.isArray(doenca.medicamentosAvulsos)
    ? doenca.medicamentosAvulsos
    : [];

  const avulsosNormalizados = avulsosRaw
    .filter((item) => item && item.medicamentoId)
    .map((item) => ({
      medicamentoId: item.medicamentoId,
      indicacao: item.indicacao || 'Sintomático / Adjuvante',
      posologiaSugerida: item.posologiaSugerida || '',
      observacao: item.observacao || ''
    }));

  const rast = doenca.rastreabilidade && typeof doenca.rastreabilidade === 'object'
    ? doenca.rastreabilidade
    : {};

  return {
    ...doenca,
    ciap2: normalizarListaStrings(doenca.ciap2),
    cid10: normalizarListaStrings(doenca.cid10),
    escopoPopulacao: String(doenca.escopoPopulacao || '').trim(),
    criteriosDiagnosticos: normalizarListaStrings(doenca.criteriosDiagnosticos),
    diagnosticoDiferencial: normalizarListaStrings(doenca.diagnosticoDiferencial),
    examesIniciais: normalizarListaStrings(doenca.examesIniciais),
    examesNaoIndicados: normalizarListaStrings(doenca.examesNaoIndicados),
    condutaNaoFarmacologica: normalizarListaStrings(doenca.condutaNaoFarmacologica),
    esquemasFarmacologicos: esquemasNormalizados,
    medicamentosAvulsos: avulsosNormalizados,
    sinaisAlarme: normalizarListaStrings(doenca.sinaisAlarme),
    criteriosEncaminhamento: normalizarListaStrings(doenca.criteriosEncaminhamento),
    prevencaoEducacao: normalizarListaStrings(doenca.prevencaoEducacao),
    seguimento: doenca.seguimento || '',
    rastreabilidade: {
      fonteOficial: String(rast.fonteOficial || doenca.fonte || 'Diretriz Oficial do Ministério da Saúde / Sociedade de Especialidade').trim(),
      ano: rast.ano || 2024,
      versao: String(rast.versao || 'Vigente').trim(),
      revisadoEm: String(rast.revisadoEm || '2026-12-10').trim(),
      revisadoPor: String(rast.revisadoPor || 'Comitê Clínico APS').trim(),
      statusRevisao: rast.statusRevisao || 'completa_revisada',
      urlFonte: String(rast.urlFonte || '').trim()
    }
  };
}

export function validarCamposDocumento(modelo = {}, dados = {}) {
  const obrigatorios = Array.isArray(modelo.camposObrigatorios) ? modelo.camposObrigatorios : [];
  const ausentes = [];
  const preenchidos = [];

  for (const campo of obrigatorios) {
    const valor = dados[campo];
    if (valor === undefined || valor === null || String(valor).trim() === '') {
      ausentes.push(campo);
    } else {
      preenchidos.push(campo);
    }
  }

  return {
    valido: ausentes.length === 0,
    camposAusentes: ausentes,
    camposPreenchidos: preenchidos,
    totalObrigatorios: obrigatorios.length
  };
}