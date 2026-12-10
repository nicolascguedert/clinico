/**
 * js/farmaco-index.js
 * Constrói, em memória, o grafo bidirecional DOENÇA <-> MEDICAMENTO a partir de todas as
 * fontes do projeto (REMUME, RENAME, CEAF, bulário, extras e os 4 guias). Não depende do DOM
 * (pode ser testado em Node).
 *
 * Conceitos:
 *  - Entidade ("ativo"): um registro por princípio ativo, identificado por uma chave
 *    (ex.: "enalapril"). Reúne todas as apresentações nas listas e os textos dos guias.
 *  - Condição: item do vocabulário (data/condicoes-vocab.js) + cartões do Guia Bidirecional.
 *  - Arestas: medicamento -> condições, cada uma com a(s) fonte(s) que a sustenta.
 */

import { REMUME_TUBARAO } from '../data/remume-tubarao.js';
import { RENAME_LIMPO } from '../data/rename-limpo.js';
import { REME_CEAF_SC } from '../data/reme-ceaf-sc.js';
import { BULARIO_COMPLETO } from '../data/bulario-completo.js';
import { normalizarMedicamento } from '../data/schema-ubs.js';
import { enriquecerBulario } from '../data/enriquecer-bulario.js';
import { GUIA_REMUME, CRITERIOS_INTEGRACAO_CEAF } from '../data/guia-remume.js';
import {
  CONDICOES_FLUXO1,
  FLUXO2_MEDICAMENTO_DIAGNOSTICO,
  MULTI_INDICACAO,
  MONITORAMENTO,
  ARMADILHAS_PRESCRICAO
} from '../data/farmacoterapia-bidirecional.js';
import { GUIA_RENAME, GUIA_CEAF, FITOTERAPICOS_RENAME } from '../data/guias-texto.js';
import { CONDICOES_VOCAB, AREAS_ORDEM } from '../data/condicoes-vocab.js';
import { CLASSES_FARMACOLOGICAS } from '../data/farmaco-classes.js';
import { COMPENDIO_DOENCAS, RESTRICOES_CLASSE_DOENCA } from '../data/doencas-compendio.js';
import { FARMACOS_EXTRAS } from '../data/farmacos-extras.js';

/* ------------------------------------------------------------------ */
/* normalização e chaves                                               */
/* ------------------------------------------------------------------ */

export function norm(texto = '') {
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

/** Fitoterápicos da RENAME: "Garra-do-Diabo" -> fito-garra-do-diabo (também em linhas da RENAME). */
const APELIDOS_DINAMICOS = new Map(
  FITOTERAPICOS_RENAME.map((f) => [norm(f.nome).replace(/\s+/g, '-'), `fito-${norm(f.nome).replace(/[^a-z]+/g, '-')}`])
);

const STOP = new Set(
  (
    'de da do das dos e em com sem por para uso ' +
    // sais e radicais que variam de nome entre as fontes
    'cloridrato maleato besilato tartarato succinato sodico sodica sodio dissodica potassico potassica potassio ' +
    'calcico calcica calcio magnesico magnesio acetato fosfato sulfato nitrato brometo bromidrato mesilato valerato ' +
    'dipropionato propionato furoato fumarato hemifumarato citrato trometamol monoidratado monoidratada monoidratato ' +
    'anidro acido dicloridrato digliconato tribasico monobasico dibasico bissulfato embonato pamoato difosfato isetionato ' +
    'dinitrato mononitrato olamina propanodiol hidratada hidratado dihidratado xinafoato metilsulfato lactato ' +
    // formas e apresentações
    'comprimido comprimidos capsula capsulas solucao suspensao injetavel injetaveis oral orais xarope gotas gota ' +
    'creme pomada gel colirio aerossol inalatorio inalante inalacao nasal oftalmico oftalmica topico vaginal retal ' +
    'otologico injecao infusao pastilha adesivo transdermico sistema dispositivo ampola frasco seringa preenchida ' +
    'liberacao prolongada retardada controlada mastigavel revestido revestida efervescente pediatrico pediatrica ' +
    'adulto infantil unidade unidades indisponivel dose doses pronto lotion locao xampu emulsao granulado sache ' +
    'humana humano'
  ).split(' ')
);

/** Exceções: nomes compostos cuja identidade não é a primeira palavra. [regex sobre texto normalizado, chave] */
const EXCECOES = [
  [/cloreto de sodio/, 'cloreto-de-sodio'],
  [/cloreto de potassio/, 'cloreto-de-potassio'],
  [/bicarbonato de sodio/, 'bicarbonato-de-sodio'],
  [/carbonato de calcio/, 'carbonato-de-calcio'],
  [/carbonato de litio/, 'carbonato-de-litio'],
  [/hidroxido de aluminio/, 'hidroxido-de-aluminio'],
  [/sulfato ferroso|ferroso/, 'sulfato-ferroso'],
  [/sulfato de magnesio/, 'sulfato-de-magnesio'],
  [/insulina.*\bnph\b|\bnph\b/, 'insulina-nph'],
  [/insulina.*regular/, 'insulina-regular'],
  [/insulina.*glargina|\bglargina\b/, 'insulina-glargina'],
  [/valproico|valproato/, 'acido-valproico'],
  [/acetilsalicilico|\baas\b/, 'acido-acetilsalicilico'],
  [/acido folico/, 'acido-folico'],
  [/acido folinico/, 'acido-folinico'],
  [/benzilpenicilina|penicilina g|penicilina benzatina|penicilina/, 'penicilina'],
  [/sulfametoxazol|cotrimoxazol|co-trimoxazol/, 'sulfametoxazol-trimetoprima'],
  [/levodopa/, 'levodopa-benserazida'],
  [/epinefrina|adrenalina/, 'epinefrina'],
  [/agua destilada|agua para injet/, 'agua-para-injetaveis'],
  [/alcool etilico/, 'alcool-etilico'],
  [/vitamina a\b|retinol/, 'retinol-colecalciferol'],
  [/complexo b/, 'complexo-b'],
  [/metil-?\s*prednisolona|metilprednisolona/, 'metilprednisolona'],
  [/dexclorfeni-?\s*ramina/, 'dexclorfeniramina'],
  [/insulina.*analoga/, 'insulina-analoga'],
  [/tribasico/, 'fosfato-de-calcio-colecalciferol'],
  [/fosfato de potassio|monobasico/, 'fosfato-de-potassio'],
  [/sacarato/, 'sacarato-de-oxido-ferrico'],
  [/sais para reidratacao|sais de reidratacao/, 'sais-de-reidratacao-oral'],
  [/oleo mineral/, 'oleo-mineral'],
  [/mikania|guaco/, 'fito-guaco']
];

/** Linhas malformadas da RENAME (texto quebrado na origem): não geram entidade. */
const IGNORAR_PRIMEIRO = new Set(['equivalente', 'classificacao', 'sexuais', 'microgramas', 'miligramas', 'solucao-injetavel']);

/** Apelidos de palavra isolada -> chave */
const APELIDOS = new Map([
  ['aas', 'acido-acetilsalicilico'],
  ['acetaminofeno', 'paracetamol'],
  ['metamizol', 'dipirona'],
  ['cotrimoxazol', 'sulfametoxazol-trimetoprima'],
  ['trimetoprima', 'sulfametoxazol-trimetoprima'],
  ['valproato', 'acido-valproico'],
  ['epinefrina', 'epinefrina'],
  ['adrenalina', 'epinefrina'],
  ['benzilpenicilina', 'penicilina'],
  ['benserazida', 'levodopa-benserazida'],
  ['levodopa', 'levodopa-benserazida']
]);

/**
 * Palavras candidatas a nome de fármaco.
 * Em NOMES de apresentação, o que está entre parênteses é descartado ("Ácido Acetilsalicílico (AAS)");
 * em TEXTO corrido, os parênteses são mantidos, pois muitas vezes listam os fármacos.
 */
export function tokens(texto = '', { manterParenteses = false } = {}) {
  const base = norm(texto);
  return (manterParenteses ? base : base.replace(/\([^)]*\)/g, ' '))
    .match(/[a-z][a-z-]{3,}/g)
    ?.map((t) => t.replace(/-+$/, ''))
    .filter((t) => t.length >= 4) || [];
}

/** Chave de identidade de um NOME de medicamento (apresentação de uma lista). */
export function chaveDoNome(nome = '') {
  const n = norm(nome);
  for (const [re, chave] of EXCECOES) if (re.test(n)) return chave;
  for (const t of tokens(nome)) {
    if (STOP.has(t)) continue;
    if (IGNORAR_PRIMEIRO.has(t)) return null;
    return APELIDOS_DINAMICOS.get(t) || APELIDOS.get(t) || t;
  }
  return null;
}

/* ------------------------------------------------------------------ */
/* construção                                                          */
/* ------------------------------------------------------------------ */

const CAPS_PEQUENAS = new Set(['de', 'da', 'do', 'das', 'dos', 'e']);

function nomeBonito(bruto = '') {
  let t = String(bruto).replace(/\([^)]*\)/g, ' ').split(/[0-9]|\s[-–]\s/)[0];
  t = t.split(',')[0];
  const partes = t.trim().split(/\s+/).filter(Boolean);
  // remove sais iniciais ("Maleato de Enalapril" -> "Enalapril")
  while (partes.length > 1 && (STOP.has(norm(partes[0])) || CAPS_PEQUENAS.has(norm(partes[0])))) partes.shift();
  while (partes.length > 1 && STOP.has(norm(partes[partes.length - 1]))) partes.pop();
  return partes
    .map((p, i) => (i > 0 && CAPS_PEQUENAS.has(p.toLowerCase()) ? p.toLowerCase() : p.charAt(0).toUpperCase() + p.slice(1).toLowerCase()))
    .join(' ');
}

const NOMES_ESPECIAIS = {
  'acido-acetilsalicilico': 'Ácido Acetilsalicílico (AAS)',
  'acido-valproico': 'Ácido Valproico / Valproato',
  'acido-folico': 'Ácido Fólico',
  'acido-folinico': 'Ácido Folínico',
  'insulina-nph': 'Insulina Humana NPH',
  'insulina-regular': 'Insulina Humana Regular',
  'insulina-glargina': 'Insulina Glargina',
  'sulfametoxazol-trimetoprima': 'Sulfametoxazol + Trimetoprima',
  'levodopa-benserazida': 'Levodopa + Benserazida',
  'sulfato-ferroso': 'Sulfato Ferroso',
  'cloreto-de-sodio': 'Cloreto de Sódio',
  'cloreto-de-potassio': 'Cloreto de Potássio',
  'bicarbonato-de-sodio': 'Bicarbonato de Sódio',
  'carbonato-de-calcio': 'Carbonato de Cálcio',
  'carbonato-de-litio': 'Carbonato de Lítio',
  'hidroxido-de-aluminio': 'Hidróxido de Alumínio',
  'sulfato-de-magnesio': 'Sulfato de Magnésio',
  'penicilina': 'Penicilina (Benzilpenicilina)',
  'epinefrina': 'Epinefrina (Adrenalina)',
  'agua-para-injetaveis': 'Água para Injetáveis',
  'alcool-etilico': 'Álcool Etílico',
  'retinol-colecalciferol': 'Vitamina A + Vitamina D',
  'complexo-b': 'Complexo B',
  'metilprednisolona': 'Metilprednisolona',
  'insulina-analoga': 'Insulina Análoga (rápida/longa)',
  'fosfato-de-calcio-colecalciferol': 'Fosfato de Cálcio Tribásico + Colecalciferol',
  'fosfato-de-potassio': 'Fosfato de Potássio',
  'sacarato-de-oxido-ferrico': 'Sacarato de Óxido Férrico',
  'sais-de-reidratacao-oral': 'Sais para Reidratação Oral',
  'oleo-mineral': 'Óleo Mineral',
  'isossorbida': 'Isossorbida (dinitrato / mononitrato)',
  'zinco': 'Zinco'
};

let _cache = null;

export function obterIndice() {
  if (_cache) return _cache;
  _cache = construir();
  return _cache;
}

function construir() {
  /* ---------- entidades ---------- */
  const entidades = new Map();
  const obter = (chave, tipo = 'medicamento') => {
    if (!entidades.has(chave)) {
      entidades.set(chave, {
        chave,
        nome: NOMES_ESPECIAIS[chave] || '',
        tipo,
        remume: [],
        rename: [],
        ceaf: [],
        bulario: [],
        mapeamento: [],
        fluxo2: [],
        multi: [],
        monitoramento: [],
        matrizRename: [],
        ceafGuia: [],
        fitoterapico: null,
        fora_das_listas: false,
        observacaoExtra: '',
        // arestas para condições: Map(condicaoId -> Set(fontes))
        condicoes: new Map(),
        condicoesFluxo1: new Set(),
        classes: [],
        papeis: [],
        _nomesBrutos: []
      });
    }
    return entidades.get(chave);
  };

  for (const r of REMUME_TUBARAO) {
    const k = chaveDoNome(r.d);
    if (!k) continue;
    const e = obter(k);
    e.remume.push(r);
    e._nomesBrutos.push(r.d);
  }

  for (const r of RENAME_LIMPO) {
    const k = chaveDoNome(r.d || '');
    if (!k || k.length < 5) continue;
    const e = obter(k);
    e.rename.push(r);
    e._nomesBrutos.push(r.d);
  }

  for (const r of REME_CEAF_SC) {
    const k = chaveDoNome(r.d || '');
    if (!k || k.length < 5) continue;
    const e = obter(k);
    e.ceaf.push(r);
    e._nomesBrutos.push(r.d);
  }

  const bulario = enriquecerBulario(BULARIO_COMPLETO.map(normalizarMedicamento), REMUME_TUBARAO);
  for (const m of bulario) {
    const k = chaveDoNome(m.nome);
    if (!k) continue;
    const e = obter(k);
    e.bulario.push(m);
    e._nomesBrutos.unshift(m.nome);
  }

  for (const f of FITOTERAPICOS_RENAME) {
    const k = `fito-${norm(f.nome).replace(/[^a-z]+/g, '-')}`;
    const e = obter(k, 'fitoterapico');
    e.tipo = 'fitoterapico';
    e.nome = `${f.nome} (fitoterápico)`;
    e.fitoterapico = f;
  }

  // Fármacos fora das listas SUS (hospitalares e especialidades)
  for (const extra of FARMACOS_EXTRAS) {
    const e = obter(extra.chave);
    e.fora_das_listas = true;
    if (!e.nome) e.nome = extra.nome;
    e.observacaoExtra = extra.observacao || '';
    e.classeId = extra.classeId;
  }

  const chavesConhecidas = new Set(entidades.keys());

  // nome de exibição
  for (const e of entidades.values()) {
    if (!e.nome) {
      const base = e._nomesBrutos.find((n) => chaveDoNome(n) === e.chave) || e._nomesBrutos[0] || e.chave;
      const bonito = nomeBonito(base);
      e.nome = bonito.length >= 4 ? bonito : e.chave.charAt(0).toUpperCase() + e.chave.slice(1);
    }
    delete e._nomesBrutos;
  }

  /** Chaves de medicamentos mencionados em um texto livre. */
  const chavesNoTexto = (texto = '') => {
    const n = norm(texto);
    const achadas = new Set();
    for (const [re, chave] of EXCECOES) if (re.test(n) && chavesConhecidas.has(chave)) achadas.add(chave);
    for (const t of tokens(texto, { manterParenteses: true })) {
      if (STOP.has(t)) continue;
      const c = APELIDOS_DINAMICOS.get(t) || APELIDOS.get(t) || t;
      if (chavesConhecidas.has(c)) achadas.add(c);
    }
    return [...achadas];
  };

  /* ---------- vocabulário de condições ---------- */
  const vocab = new Map();
  for (const c of CONDICOES_VOCAB) {
    vocab.set(c.id, {
      id: c.id,
      nome: c.nome,
      area: c.area,
      regex: c.a.map((p) => new RegExp(p)),
      cartoes: [], // cartões do Fluxo 1
      medicamentos: new Map() // chave -> Set(fontes)
    });
  }

  // compêndio de doenças: anexa a ficha de estudo e cria condições novas
  for (const doenca of COMPENDIO_DOENCAS) {
    if (!vocab.has(doenca.id)) {
      vocab.set(doenca.id, { id: doenca.id, nome: doenca.nome, area: doenca.area, regex: [], cartoes: [], medicamentos: new Map() });
    }
    vocab.get(doenca.id).comp = doenca;
  }

  const etiquetar = (texto = '') => {
    const n = norm(texto);
    const ids = [];
    for (const c of vocab.values()) if (c.regex.some((re) => re.test(n))) ids.push(c.id);
    return ids;
  };

  const ligar = (chave, condId, fonte) => {
    const e = entidades.get(chave);
    const c = vocab.get(condId);
    if (!e || !c) return;
    if (!e.condicoes.has(condId)) e.condicoes.set(condId, new Set());
    e.condicoes.get(condId).add(fonte);
    if (!c.medicamentos.has(chave)) c.medicamentos.set(chave, new Set());
    c.medicamentos.get(chave).add(fonte);
  };

  /* ---------- Fluxo 1: cartões do guia ---------- */
  const cartoes = [];
  for (const cartao of CONDICOES_FLUXO1) {
    const textoTitulo = `${cartao.titulo}`;
    const idsTitulo = etiquetar(textoTitulo);
    const idsUsados = new Set();
    let blocosParaTag = cartao.blocos.length ? cartao.blocos : [{ titulo: '', itens: [] }];

    for (const bloco of blocosParaTag) {
      const textoBloco = [bloco.titulo, ...bloco.itens.map((i) => `${i.rotulo}`)].join(' ');
      const idsBloco = etiquetar(bloco.titulo);
      const alvo = cartao.grupo === 'CBAF' && idsBloco.length ? idsBloco : idsTitulo;
      const meds = new Set();
      for (const i of bloco.itens) for (const k of chavesNoTexto(`${i.rotulo} ${i.texto}`)) meds.add(k);
      if (cartao.grupo === 'EMERGENCIA') {
        for (const k of chavesNoTexto(bloco.itens.map((i) => i.texto).join(' '))) meds.add(k);
      }
      void textoBloco;
      for (const id of alvo) {
        idsUsados.add(id);
        for (const k of meds) ligar(k, id, 'fluxo1');
      }
    }

    // tudo que o cartão cita (inclusive encaminhamentos) fica ligado ao cartão
    const todoTexto = [
      ...cartao.blocos.flatMap((b) => b.itens.map((i) => `${i.rotulo} ${i.texto}`)),
      cartao.encaminharEspecialista,
      cartao.encaminharEmergencia
    ].join(' ');
    const chavesDoCartao = chavesNoTexto(todoTexto);
    for (const k of chavesDoCartao) entidades.get(k)?.condicoesFluxo1.add(cartao.id);

    const info = { ...cartao, vocabIds: [...idsUsados], medicamentos: chavesDoCartao };
    cartoes.push(info);

    if (!idsUsados.size) {
      // condição sem equivalente no vocabulário: cria uma entrada própria
      const idProprio = cartao.id;
      vocab.set(idProprio, {
        id: idProprio,
        nome: cartao.titulo,
        area: cartao.grupo === 'EMERGENCIA' ? 'Emergências (encaminhar)' : 'Outras',
        regex: [],
        cartoes: [],
        medicamentos: new Map()
      });
      info.vocabIds = [idProprio];
      for (const k of chavesDoCartao) ligar(k, idProprio, 'fluxo1');
    }
    for (const id of info.vocabIds) vocab.get(id).cartoes.push(info);
  }

  /* ---------- Fluxo 2: medicamento -> diagnósticos ---------- */
  for (const linha of FLUXO2_MEDICAMENTO_DIAGNOSTICO) {
    const chaves = new Set();
    for (const nome of linha.medicamentos) for (const k of chavesNoTexto(nome)) chaves.add(k);
    for (const k of chaves) {
      const e = entidades.get(k);
      e.fluxo2.push({ rotulo: linha.medicamentosRotulo, classe: linha.classe, diagnosticos: linha.diagnosticos });
      for (const d of linha.diagnosticos) for (const id of etiquetar(d)) ligar(k, id, 'fluxo2');
    }
  }

  /* ---------- Matriz de múltiplas indicações ---------- */
  for (const m of MULTI_INDICACAO) {
    for (const k of chavesNoTexto(m.nome)) {
      const e = entidades.get(k);
      e.multi.push({ nome: m.nome, classe: m.classe, doencas: m.doencas });
      for (const d of m.doencas) for (const id of etiquetar(d)) ligar(k, id, 'multi');
    }
  }

  /* ---------- Mapeamento dos 162 ---------- */
  for (const item of GUIA_REMUME) {
    const k = chaveDoNome(item.nome);
    const e = k && entidades.get(k);
    if (!e) continue;
    e.mapeamento.push(item);
    for (const id of etiquetar(`${item.indicacoes} ${item.multiplas}`)) ligar(k, id, 'remume162');
  }

  /* ---------- Monitorização ---------- */
  for (const mon of MONITORAMENTO) {
    for (const k of chavesNoTexto(mon.alvo)) entidades.get(k)?.monitoramento.push(mon);
  }

  // alvos por classe ("IECA / BRA") não citam o princípio ativo: associa por classe
  const porClasse = [
    [/ieca|bra\b/, ['enalapril', 'captopril', 'losartana']],
    [/estatina/, ['sinvastatina', 'atorvastatina', 'pravastatina']]
  ];
  for (const mon of MONITORAMENTO) {
    for (const [re, chaves] of porClasse) {
      if (re.test(norm(mon.alvo))) {
        for (const k of chaves) {
          const e = entidades.get(k);
          if (e && !e.monitoramento.includes(mon)) e.monitoramento.push(mon);
        }
      }
    }
  }

  /* ---------- Matriz da RENAME (seção 6) ---------- */
  const secMatriz = GUIA_RENAME.secoes.find((s) => /MATRIZ/i.test(s.titulo));
  const tabelaMatriz = secMatriz?.blocos.find((b) => b.t === 'tabela');
  for (const linha of tabelaMatriz?.linhas || []) {
    const [med, doenca, fluxo] = linha;
    const ids = etiquetar(doenca);
    for (const k of chavesNoTexto(med)) {
      const e = entidades.get(k);
      e.matrizRename.push({ medicamento: med, doenca, fluxo });
      for (const id of ids) ligar(k, id, 'rename');
    }
  }

  /* ---------- Guia CEAF (PCDT / CIDs) ---------- */
  for (const sec of GUIA_CEAF.secoes) {
    for (const bloco of sec.blocos) {
      if (bloco.t !== 'ul') continue;
      for (const item of bloco.itens) {
        const chavesCab = chavesNoTexto(item.x.replace(/\*\*/g, ''));
        const primeiroNome = chaveDoNome(item.x.replace(/\*+/g, ''));
        if (item.filhos.length && primeiroNome && chavesCab.includes(primeiroNome)) {
          // "Abatacepte (...)" + filhos "PCDT / CIDs: ..."
          const e = entidades.get(primeiroNome);
          e?.ceafGuia.push({ secao: sec.titulo, titulo: item.x, linhas: item.filhos.map((f) => f.x) });
          for (const f of item.filhos) for (const id of etiquetar(f.x)) ligar(primeiroNome, id, 'ceaf');
        } else if (item.filhos.length) {
          // "Condição (CIDs):" + filhos que são medicamentos
          const ids = etiquetar(item.x);
          for (const f of item.filhos) {
            for (const k of chavesNoTexto(f.x.replace(/\*+/g, ''))) {
              entidades.get(k)?.ceafGuia.push({ secao: sec.titulo, titulo: item.x, linhas: [f.x] });
              for (const id of ids) ligar(k, id, 'ceaf');
            }
          }
        } else {
          for (const k of chavesNoTexto(item.x.replace(/\*+/g, ''))) {
            entidades.get(k)?.ceafGuia.push({ secao: sec.titulo, titulo: '', linhas: [item.x] });
          }
        }
      }
    }
  }

  /* ---------- Fitoterápicos ---------- */
  for (const e of entidades.values()) {
    if (e.tipo !== 'fitoterapico') continue;
    const ids = etiquetar(`${e.fitoterapico.indicacao} ${e.fitoterapico.nome}`);
    for (const id of ids) ligar(e.chave, id, 'rename');
  }

  // Garra-do-diabo e salgueiro também aparecem no Fluxo 1 (dor osteomuscular)
  for (const cartao of cartoes) {
    const n = norm(cartao.blocos.flatMap((b) => b.itens.map((i) => i.texto)).join(' '));
    for (const e of entidades.values()) {
      if (e.tipo !== 'fitoterapico') continue;
      const primeiro = norm(e.fitoterapico.cientifico).split(' ')[0];
      if (primeiro && n.includes(primeiro)) {
        for (const id of cartao.vocabIds) ligar(e.chave, id, 'fluxo1');
        e.condicoesFluxo1.add(cartao.id);
      }
    }
  }

  /* ---------- classes farmacológicas e papel em cada doença ---------- */
  const classes = new Map(CLASSES_FARMACOLOGICAS.map((cl) => [cl.id, { ...cl, farmacos: [...cl.farmacos], doencas: [] }]));

  // Registra fármacos extras nas suas classes correspondentes
  for (const extra of FARMACOS_EXTRAS) {
    if (extra.classeId && classes.has(extra.classeId)) {
      const cl = classes.get(extra.classeId);
      if (!cl.farmacos.includes(extra.chave)) {
        cl.farmacos.push(extra.chave);
      }
    }
  }

  for (const cl of classes.values()) {
    for (const k of cl.farmacos) entidades.get(k)?.classes.push(cl.id);
  }

  for (const doenca of COMPENDIO_DOENCAS) {
    for (const [classeId, papel] of doenca.tto) {
      const cl = classes.get(classeId);
      if (!cl) continue;
      const restricao = RESTRICOES_CLASSE_DOENCA[`${classeId}|${doenca.id}`];
      const chaves = restricao ?? cl.farmacos;
      cl.doencas.push({ doencaId: doenca.id, papel, farmacos: chaves });
      for (const k of chaves) {
        const e = entidades.get(k);
        if (!e) continue;
        ligar(k, doenca.id, 'classe');
        e.papeis.push({ doencaId: doenca.id, classeId, papel });
      }
    }
  }

  /* ---------- interface de consulta ---------- */
  const condicoes = [...vocab.values()].filter((c) => c.medicamentos.size || c.cartoes.length || c.comp);

  const buscarEntidades = (consulta = '', { somenteLista = '' } = {}) => {
    const q = norm(consulta).trim();
    const lista = [...entidades.values()].filter((e) => {
      if (somenteLista === 'remume' && !e.remume.length) return false;
      if (somenteLista === 'bulario' && !e.bulario.length) return false;
      if (somenteLista === 'ceaf' && !e.ceaf.length) return false;
      if (somenteLista === 'rename' && !e.rename.length) return false;
      if (somenteLista === 'fito' && e.tipo !== 'fitoterapico') return false;
      if (somenteLista === 'extras' && !e.fora_das_listas) return false;
      return true;
    });

    if (!q) return lista.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));

    const termos = q.split(/\s+/);
    const pontuar = (e) => {
      const nome = norm(e.nome);
      let s = 0;
      if (nome === q) s += 100;
      if (nome.startsWith(q)) s += 60;
      if (termos.every((t) => nome.includes(t))) s += 40;
      const corpus = norm(
        [
          e.fluxo2.map((f) => `${f.classe} ${f.diagnosticos.join(' ')}`).join(' '),
          e.mapeamento.map((m) => `${m.indicacoes} ${m.fluxoInverso}`).join(' '),
          e.bulario.map((m) => `${m.classe} ${(m.indicacoes || []).join?.(' ') || ''}`).join(' '),
          e.rename.map((r) => `${r.d} ${r.g}`).join(' '),
          e.fitoterapico ? `${e.fitoterapico.cientifico} ${e.fitoterapico.indicacao}` : '',
          e.observacaoExtra || '',
          e.classes.map((id) => classes.get(id)?.nome || '').join(' ')
        ].join(' ')
      );
      if (termos.every((t) => corpus.includes(t))) s += 15;
      // fármacos cuja CLASSE bate com a busca vêm primeiro (ex.: "IECA" -> enalapril, captopril)
      if (e.classes.some((id) => termos.every((t) => norm(classes.get(id)?.nome || '').includes(t)))) s += 30;
      for (const id of e.condicoes.keys()) {
        if (termos.every((t) => norm(vocab.get(id)?.nome || '').includes(t))) s += 10;
      }
      return s;
    };

    return lista
      .map((e) => [e, pontuar(e)])
      .filter(([, s]) => s > 0)
      .sort((a, b) => b[1] - a[1] || a[0].nome.localeCompare(b[0].nome, 'pt-BR'))
      .map(([e]) => e);
  };

  /** Dado um conjunto de chaves ("sacola"), retorna condições ordenadas por quantos remédios explicam. */
  const diagnosticosDaSacola = (chaves = []) => {
    const mapa = new Map();
    for (const k of chaves) {
      const e = entidades.get(k);
      if (!e) continue;
      for (const [condId, fontes] of e.condicoes) {
        if (!mapa.has(condId)) mapa.set(condId, { condicao: vocab.get(condId), remedios: new Map() });
        mapa.get(condId).remedios.set(k, [...fontes]);
      }
    }
    return [...mapa.values()].sort(
      (a, b) => b.remedios.size - a.remedios.size || a.condicao.nome.localeCompare(b.condicao.nome, 'pt-BR')
    );
  };

  return {
    entidades,
    vocab,
    condicoes,
    cartoes,
    chavesNoTexto,
    etiquetar,
    buscarEntidades,
    diagnosticosDaSacola,
    bulario,
    classes,
    areasOrdem: AREAS_ORDEM,
    criterios: CRITERIOS_INTEGRACAO_CEAF,
    armadilhas: ARMADILHAS_PRESCRICAO,
    guiaRename: GUIA_RENAME,
    guiaCeaf: GUIA_CEAF,
    farmacosExtras: FARMACOS_EXTRAS
  };
}