/**
 * data/catalogo-mestre.js
 * Catálogo-Mestre Unificado SUS (Schema v2.4 - Fase 2)
 * Cruza determinísticamente:
 *   1. REMUME Tubarão/SC (data/remume-tubarao.js)
 *   2. RENAME 2024 (data/rename-2024.js)
 *   3. REME / CEAF-SC (data/reme-ceaf-sc.js)
 *   4. Bulário Clínico UBS (data/bulario-ubs.js)
 *
 * Pode ser usado imediatamente em modo dinâmico ou pré-compilado via:
 *   node tools/gerar-catalogo-mestre.mjs
 */

import { normalizarAtivo, normalizarMedicamento } from './schema-ubs.js';
import { REMUME_TUBARAO } from './remume-tubarao.js';
import { RENAME_2024 } from './rename-2024.js';
import { REME_CEAF_SC } from './reme-ceaf-sc.js';
import { BULARIO_COMPLETO } from './bulario-completo.js';

/**
 * Snapshot pré-compilado preenchido por tools/gerar-catalogo-mestre.mjs.
 * Quando vazio, o catálogo é construído automaticamente em memória a partir
 * dos 4 módulos importados acima.
 */
const CATALOGO_MESTRE_DATA = [];

const CATALOGO_MESTRE_META_RAW = null;

const ALIASES_ATIVOS = new Map([
  ['aas', 'acido acetilsalicilico'],
  ['acido acetilsalicilico', 'acido acetilsalicilico'],
  ['penicilina g benzatina', 'benzilpenicilina benzatina'],
  ['benzilpenicilina benzatina', 'benzilpenicilina benzatina'],
  ['valproato', 'acido valproico'],
  ['acido valproico', 'acido valproico'],
  ['vitamina d3', 'colecalciferol'],
  ['colecalciferol', 'colecalciferol'],
  ['vitamina b1', 'tiamina'],
  ['tiamina', 'tiamina'],
  ['vitamina b6', 'piridoxina'],
  ['piridoxina', 'piridoxina'],
  ['sais reidratacao oral', 'sais para reidratacao oral'],
  ['sais para reidratacao oral', 'sais para reidratacao oral'],
  ['hidroxido aluminio + hidroxido magnesio', 'hidroxido de aluminio + hidroxido de magnesio']
]);

function slugify(texto = '') {
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isFlagAtiva(val) {
  if (typeof val === 'boolean') return val;
  if (typeof val === 'number') return val > 0;
  const norm = String(val || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();
  return ['sim', 's', 'true', '1', 'fp', 'controlado', '344', 'b1', 'b2', 'c1', 'a1', 'a2'].includes(norm);
}

function normalizarListaCids(rawCids) {
  if (!rawCids) return [];
  const arr = Array.isArray(rawCids)
    ? rawCids
    : String(rawCids).split(/[,;|/]+/);
  return [
    ...new Set(
      arr
        .map((c) => String(c || '').trim().toUpperCase())
        .filter(Boolean)
    )
  ];
}

/**
 * Resolve uma chave canônica de princípio ativo para cruzamento entre fontes,
 * lidando com associações (+ ou /), sais e sinônimos DCB.
 */
export function resolverChaveAtivo(texto = '') {
  const pre = String(texto)
    .replace(/\s+\/\s+/g, ' + ')
    .replace(/([a-zA-ZÀ-ÿ])\/([a-zA-ZÀ-ÿ])/g, '$1 + $2');

  let base = normalizarAtivo(pre);
  if (!base) return '';

  if (ALIASES_ATIVOS.has(base)) {
    base = ALIASES_ATIVOS.get(base);
  }

  if (base.includes(' + ')) {
    const partes = base
      .split(' + ')
      .map((p) => {
        const limpo = p.trim();
        return ALIASES_ATIVOS.get(limpo) || limpo;
      })
      .filter(Boolean);
    return partes.join(' + ');
  }

  return base;
}

function formatarNomeExibicao(texto = '') {
  const limpo = String(texto || '')
    .split(',')[0]
    .replace(/\b(\d+[.,]?\d*\s*(mg|mcg|g|ml|ui|%|meq)(\/\d*[.,]?\d*\s*(ml|g|dose))?)\b/gi, '')
    .replace(/\b(comprimido|capsula|solucao|suspensao|xarope|injetavel|creme|pomada|gel|colirio|frasco|ampola|envelope|spray|aerossol)s?\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();

  if (!limpo) return '';
  return limpo.charAt(0).toUpperCase() + limpo.slice(1);
}

function criarEntradaVazia(chaveAtivo, nomeInicial) {
  return {
    id: `cat-${slugify(chaveAtivo)}`,
    ativo: chaveAtivo,
    nomeExibicao: formatarNomeExibicao(nomeInicial) || chaveAtivo,
    atc: {
      codigo: '',
      grupo: ''
    },
    aware: null,
    portaria344: false,
    farmaciaPopular: false,
    disponibilidade: {
      ubsMunicipal: false,
      rename2024: false,
      ceafAltoCusto: false,
      noBularioClinico: false
    },
    componentesSus: [],
    remume: [],
    rename: [],
    ceaf: [],
    bulario: [],
    cidsRelacionados: [],
    pcdtsRelacionados: [],
    buscaIndexada: ''
  };
}

/**
 * Constrói o Catálogo-Mestre Unificado cruzando REMUME Tubarão, RENAME 2024,
 * REME/CEAF-SC e Bulário Clínico UBS.
 */
export function construirCatalogoMestre({
  remume = REMUME_TUBARAO,
  rename = RENAME_2024,
  ceaf = REME_CEAF_SC,
  bulario = BULARIO_COMPLETO
} = {}) {
  const mapa = new Map();

  const obterOuCriar = (chave, nomeSugerido) => {
    if (!mapa.has(chave)) {
      mapa.set(chave, criarEntradaVazia(chave, nomeSugerido));
    }
    const entry = mapa.get(chave);
    if ((!entry.nomeExibicao || entry.nomeExibicao === chave) && nomeSugerido) {
      entry.nomeExibicao = formatarNomeExibicao(nomeSugerido) || entry.nomeExibicao;
    }
    return entry;
  };

  // 1. Indexar REMUME Tubarão/SC
  for (const item of Array.isArray(remume) ? remume : []) {
    const desc = item?.d || item?.descricao || item?.nome || '';
    const chave = resolverChaveAtivo(desc);
    if (!chave) continue;

    const entry = obterOuCriar(chave, desc);
    const n = Number(item.n) || null;
    const fp = isFlagAtiva(item.fp);
    const p344 = isFlagAtiva(item.c) || (n !== null && n >= 131);

    entry.disponibilidade.ubsMunicipal = true;
    if (fp) entry.farmaciaPopular = true;
    if (p344) entry.portaria344 = true;

    entry.remume.push({
      n,
      descricao: desc.trim(),
      status: String(item.s || 'Padronizado').trim(),
      farmaciaPopular: fp,
      portaria344: p344
    });
  }

  // 2. Indexar RENAME 2024
  for (const item of Array.isArray(rename) ? rename : []) {
    const dcb = item?.d || item?.dcb || '';
    const chave = resolverChaveAtivo(dcb);
    if (!chave) continue;

    const entry = obterOuCriar(chave, dcb);
    const componente = String(item.c || '').trim();
    const atcCodigo = String(item.a || '').trim().toUpperCase();
    const atcGrupo = String(item.g || '').trim();

    entry.disponibilidade.rename2024 = true;
    if (componente && !entry.componentesSus.includes(componente)) {
      entry.componentesSus.push(componente);
    }
    if (!entry.atc.codigo && atcCodigo) {
      entry.atc.codigo = atcCodigo;
    }
    if (!entry.atc.grupo && atcGrupo) {
      entry.atc.grupo = atcGrupo;
    }

    entry.rename.push({
      dcb: dcb.trim(),
      apresentacao: String(item.f || '').trim(),
      componente,
      atc: atcCodigo,
      grupoAtc: atcGrupo
    });
  }

  // 3. Indexar REME / CEAF-SC (Alto Custo / Componente Especializado)
  for (const item of Array.isArray(ceaf) ? ceaf : []) {
    const desc = item?.d || item?.descricao || '';
    const chave = resolverChaveAtivo(desc);
    if (!chave) continue;

    const entry = obterOuCriar(chave, desc);
    const cids = normalizarListaCids(item.c);
    const pcdt = String(item.p || '').trim();

    entry.disponibilidade.ceafAltoCusto = true;
    if (!entry.componentesSus.includes('Especializado')) {
      entry.componentesSus.push('Especializado');
    }

    for (const cid of cids) {
      if (!entry.cidsRelacionados.includes(cid)) {
        entry.cidsRelacionados.push(cid);
      }
    }
    if (pcdt && !entry.pcdtsRelacionados.includes(pcdt)) {
      entry.pcdtsRelacionados.push(pcdt);
    }

    entry.ceaf.push({
      id: String(item.id || '').trim(),
      descricao: desc.trim(),
      cids,
      pcdt,
      status: String(item.s || 'Disponível via CEAF/SC').trim()
    });
  }

  // 4. Indexar Bulário Clínico UBS (v2.4)
  for (const rawMed of Array.isArray(bulario) ? bulario : []) {
    const med = normalizarMedicamento(rawMed);
    const chave = resolverChaveAtivo(med.ativo || med.nome);
    if (!chave) continue;

    const entry = obterOuCriar(chave, med.nome);
    entry.disponibilidade.noBularioClinico = true;
    if (med.nome) {
      entry.nomeExibicao = med.nome;
    }
    if (med.aware && !entry.aware) {
      entry.aware = med.aware;
    }
    if (med.portaria344) {
      entry.portaria344 = true;
    }
    if (med.farmaciaPopular) {
      entry.farmaciaPopular = true;
    }

    entry.bulario.push({
      medicamentoId: med.id,
      nome: med.nome,
      concentracao: med.concentracao,
      forma: med.forma,
      categoria: med.categoria || '',
      remumeN: med.remumeN,
      status: med.status
    });
  }

  // 5. Finalizar ordenação e índice de busca textual por item
  const lista = [...mapa.values()]
    .map((entry) => {
      entry.cidsRelacionados.sort();
      entry.remume.sort((a, b) => (a.n || 9999) - (b.n || 9999));

      const tokensBusca = [
        entry.ativo,
        entry.nomeExibicao,
        entry.atc.codigo,
        entry.atc.grupo,
        entry.aware || '',
        entry.portaria344 ? 'portaria 344 controlado' : '',
        entry.farmaciaPopular ? 'farmacia popular' : '',
        ...entry.componentesSus,
        ...entry.cidsRelacionados,
        ...entry.pcdtsRelacionados,
        ...entry.remume.map((r) => `${r.n ? `remume ${r.n}` : ''} ${r.descricao}`),
        ...entry.rename.map((r) => `${r.dcb} ${r.apresentacao}`),
        ...entry.ceaf.map((c) => `${c.id} ${c.descricao}`),
        ...entry.bulario.map((b) => `${b.nome} ${b.concentracao} ${b.categoria}`)
      ]
        .join(' ')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      entry.buscaIndexada = tokensBusca;
      return entry;
    })
    .sort((a, b) => a.nomeExibicao.localeCompare(b.nomeExibicao, 'pt-BR'));

  const meta = {
    versao: '2.4.0',
    geradoEm: new Date().toISOString(),
    modo: 'dinamico',
    totais: {
      ativosUnificados: lista.length,
      naRemumeTubarao: lista.filter((i) => i.disponibilidade.ubsMunicipal).length,
      naRename2024: lista.filter((i) => i.disponibilidade.rename2024).length,
      noCeafSc: lista.filter((i) => i.disponibilidade.ceafAltoCusto).length,
      noBularioClinico: lista.filter((i) => i.disponibilidade.noBularioClinico).length,
      farmaciaPopular: lista.filter((i) => i.farmaciaPopular).length,
      portaria344: lista.filter((i) => i.portaria344).length,
      apresentacoesRemume: (remume || []).length,
      apresentacoesRename: (rename || []).length,
      apresentacoesCeaf: (ceaf || []).length,
      apresentacoesBulario: (bulario || []).length
    }
  };

  return { catalogo: lista, meta };
}

const inicial =
  Array.isArray(CATALOGO_MESTRE_DATA) && CATALOGO_MESTRE_DATA.length > 0
    ? {
        catalogo: CATALOGO_MESTRE_DATA,
        meta: CATALOGO_MESTRE_META_RAW || { versao: '2.4.0', modo: 'estatico' }
      }
    : construirCatalogoMestre();

export const CATALOGO_MESTRE = inicial.catalogo;
export const CATALOGO_MESTRE_META = inicial.meta;
export const CATALOGO_POR_ATIVO = new Map(CATALOGO_MESTRE.map((item) => [item.ativo, item]));
export const CATALOGO_POR_ID = new Map(CATALOGO_MESTRE.map((item) => [item.id, item]));

/**
 * Consulta rápida no Catálogo-Mestre para a aba Listas Oficiais SUS e Motor Clínico.
 */
export function buscarNoCatalogoMestre(termo = '', filtros = {}) {
  const {
    fonte = 'todos', // 'todos' | 'remume' | 'rename' | 'ceaf' | 'bulario' | 'fp' | '344'
    componente = '',
    cid = ''
  } = filtros;

  const termoNorm = String(termo || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  const cidNorm = String(cid || '').trim().toUpperCase();
  const compNorm = String(componente || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

  return CATALOGO_MESTRE.filter((item) => {
    if (fonte === 'remume' && !item.disponibilidade.ubsMunicipal) return false;
    if (fonte === 'rename' && !item.disponibilidade.rename2024) return false;
    if (fonte === 'ceaf' && !item.disponibilidade.ceafAltoCusto) return false;
    if (fonte === 'bulario' && !item.disponibilidade.noBularioClinico) return false;
    if (fonte === 'fp' && !item.farmaciaPopular) return false;
    if (fonte === '344' && !item.portaria344) return false;

    if (compNorm) {
      const temComp = item.componentesSus.some((c) =>
        c
          .toLowerCase()
          .normalize('NFD')
          .replace(/[\u0300-\u036f]/g, '')
          .includes(compNorm)
      );
      if (!temComp) return false;
    }

    if (cidNorm) {
      const temCid = item.cidsRelacionados.some((c) => c.startsWith(cidNorm));
      if (!temCid) return false;
    }

    if (!termoNorm) return true;
    return termoNorm.split(' ').every((tok) => item.buscaIndexada.includes(tok));
  });
}