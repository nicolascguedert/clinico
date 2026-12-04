/**
 * data/schema-ubs.js
 * Contrato de dados unificado (v2.4.1 - Fase 4) para Bulário Clínico Modular
 * e Protocolos de Doenças da UBS Tubarão/SC.
 */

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

function normalizarListaStrings(valor) {
  if (Array.isArray(valor)) {
    return valor.map((v) => String(v || '').trim()).filter(Boolean);
  }
  if (typeof valor === 'string' && valor.trim()) {
    return [valor.trim()];
  }
  return [];
}

function normalizarEfeitosAdversos(raw) {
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

function normalizarPosologiaPorIndicacao(raw) {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter((item) => item && (item.indicacao || item.posologia))
    .map((item) => ({
      indicacao: String(item.indicacao || 'Indicação geral').trim(),
      posologia: String(item.posologia || '').trim(),
      duracao: String(item.duracao || '').trim()
    }));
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

  return {
    ...med,
    ativo,
    remumeN,
    portaria344,
    aware: awareValido,
    farmaciaPopular: Boolean(med.farmaciaPopular),
    // Seguro por padrão: só vira 'conferido' quando alguém marcar explicitamente no dado.
    status: med.status === 'conferido' ? 'conferido' : 'rascunho',
    moduloClasse: med.moduloClasse || '',
    formulacoes: Array.isArray(med.formulacoes) ? med.formulacoes : [],
    posologiaPorIndicacao: normalizarPosologiaPorIndicacao(med.posologiaPorIndicacao),
    contraindicacoes: normalizarListaStrings(med.contraindicacoes),
    contraindicacoesRelativas: normalizarListaStrings(med.contraindicacoesRelativas),
    efeitosAdversos: normalizarEfeitosAdversos(med.efeitosAdversos),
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
    alternativaIds: Array.isArray(esq.alternativaIds) ? esq.alternativaIds : []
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

  return {
    ...doenca,
    ciap2: normalizarListaStrings(doenca.ciap2),
    cid10: normalizarListaStrings(doenca.cid10),
    criteriosDiagnosticos: normalizarListaStrings(doenca.criteriosDiagnosticos),
    examesIniciais: normalizarListaStrings(doenca.examesIniciais),
    condutaNaoFarmacologica: normalizarListaStrings(doenca.condutaNaoFarmacologica),
    esquemasFarmacologicos: esquemasNormalizados,
    medicamentosAvulsos: avulsosNormalizados,
    sinaisAlarme: normalizarListaStrings(doenca.sinaisAlarme),
    seguimento: doenca.seguimento || ''
  };
}