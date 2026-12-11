/**
 * data/enriquecer-bulario.js
 * Deriva dados oficiais para badges e unifica monografias com o catálogo central.
 * Sessão 3: Alinhamento de contratos de rastreabilidade e integridade de fichas básicas.
 */

import { STATUS_COMPLETUDE } from './schema-ubs.js';

const PALAVRAS_IGNORADAS = new Set([
  'de', 'do', 'da', 'dos', 'das', 'e',
  'cloridrato', 'maleato', 'besilato', 'tartarato', 'succinato', 'sodico', 'sodica',
  'dissodica', 'potassico', 'potassica', 'calcica', 'acetato', 'fosfato', 'sulfato',
  'nitrato', 'dipropionato', 'valerato', 'fumarato', 'monoidratada', 'monoidratado',
  'trometamol', 'sodio'
]);

const ALIAS = new Map([
  ['benzilpenicilina', 'penicilina']
]);

function semAcento(texto = '') {
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function tokensDoNome(nome = '') {
  return semAcento(nome)
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[^a-z0-9\s+]/g, ' ')
    .split(/\s+/)
    .filter((t) => t && !PALAVRAS_IGNORADAS.has(t) && !/^\d/.test(t))
    .map((t) => ALIAS.get(t) || t);
}

function numerosDoTexto(texto = '') {
  const bruto = String(texto).match(/\d{1,3}(?:\.\d{3})+|\d+(?:,\d+)?/g) || [];
  return bruto.map((n) => (/^\d{1,3}(?:\.\d{3})+$/.test(n) ? n.replace(/\./g, '') : n.replace(',', '.')));
}

function primeiroNumero(texto = '') {
  return numerosDoTexto(texto)[0] ?? null;
}

const GRUPOS_CATEGORIA = [
  [/antibiot|antisseptic|antiprotozo|anti-helmint|antiparasit|antimicrob|antifung|antiviral|antimicot|antirretrov|escabicida/, 'Antimicrobianos e Antiparasitários'],
  [/anti-hipertens|diuretic|betabloq|antiarritm|antiagreg|anticoag|hipolipem|estatina|vasodilatador|inotropic|nitrato|bloqueador de canais de calcio|alfa-bloq|simpaticolitic|glicosideo/, 'Cardiovascular'],
  [/antidiabet|insulina|tireoid|hormonio tireoid|osteoporose|bifosfonato|antitireoid|vitamina d/, 'Endócrino e Metabólico'],
  [/broncodil|corticoide inalat|antileucotrien|mucolit|expectorant|antitussig|anti-histam|antialergic/, 'Respiratório'],
  [/analgesic|antiinflam|anti-inflam|aine|relaxante|corticoide sistem|corticoide|opioide|antigot|hiperuricem/, 'Analgesia e Anti-inflamatórios'],
  [/bomba de protons|antiacid|antiemet|laxativ|procinet|antiflatul|antiespasm|antidiarreic|hepatoprotet|inibidor da h2/, 'Gastrointestinal'],
  [/antidepress|anticonvuls|antipsic|ansiolit|benzodiaz|hipnotic|antiparkin|antimaniac|estabilizador de humor|anticolinergic central|neuroleptic|barbituric|antiepilep|sedativ/, 'Saúde Mental e Neurologia'],
  [/antianemic|suplemento|vitamina|mineral|eletrolit|reidratacao/, 'Vitaminas e Suplementos'],
  [/hormon|contracep|estrogen|progest|androgen|antiandrogen|uterotonic|ocitoc|prostaglandina/, 'Saúde da Mulher e Hormônios'],
  [/oftalm|hipotensor ocular|otologic|colirio|glaucoma/, 'Oftalmológicos e Otológicos'],
  [/dermato|topic|queratolit|emoliente|cicatrizante|antipruriginos|fotoprotet/, 'Dermatológicos']
];

export function categoriaDaClasse(classe = '') {
  const ref = semAcento(classe);
  for (const [regex, nome] of GRUPOS_CATEGORIA) {
    if (regex.test(ref)) return nome;
  }
  return 'Outros';
}

function encontrarItensRemume(med, remume) {
  const tokens = tokensDoNome(med.nome);
  if (!tokens.length) return { iguais: [], mesmoAtivo: [] };
  const numeroMed = primeiroNumero(med.concentracao);
  const medEhCombinacao = semAcento(med.nome).includes('+');

  const mesmoAtivo = remume.filter((item) => {
    const desc = semAcento(item.d || '');
    if (!medEhCombinacao && desc.includes('+')) return false;
    return tokens.every((t) => desc.includes(t));
  });

  const iguais = numeroMed
    ? mesmoAtivo.filter((item) => numerosDoTexto(item.d).includes(numeroMed))
    : [];

  return { iguais, mesmoAtivo };
}

export function enriquecerBulario(bulario = [], remume = []) {
  return bulario.map((med) => {
    const { iguais, mesmoAtivo } = encontrarItensRemume(med, remume);
    const categoria = med.categoria || categoriaDaClasse(med.classe);
    const antimicrobiano = categoria === 'Antimicrobianos e Antiparasitários';
    const enriquecido = { ...med, categoria, antimicrobiano };

    if (iguais.length) {
      const principal = iguais[0];
      enriquecido.remumeN = principal.n;
      enriquecido.remumeNumeros = iguais.map((i) => i.n);
      enriquecido.farmaciaPopular = iguais.some((i) => i.fp === true);
      enriquecido.portaria344 = iguais.some((i) => i.c === true);
    } else if (mesmoAtivo.length) {
      enriquecido.remumeOutraApresentacao = mesmoAtivo.map((i) => `#${i.n} ${i.d}`);
    }
    return enriquecido;
  });
}

export function unificarBularioComIndice(bularioEnriquecido = [], indice) {
  if (!indice || !indice.entidades) return bularioEnriquecido;

  const chavesNoBulario = new Set();
  const catalogoUnificado = [];

  // 1. Manter todas as fichas completas/revisadas existentes sem perda de campos
  for (const med of bularioEnriquecido) {
    const entidade = typeof indice.obterEntidade === 'function' ? indice.obterEntidade(med.nome) : null;
    const k = entidade ? entidade.chave : null;
    if (k) chavesNoBulario.add(k);

    const apresentacoes = typeof indice.obterApresentacoes === 'function' && k
      ? indice.obterApresentacoes(k)
      : [];

    const statusCompletude = med.status === 'conferido' && Array.isArray(med.posologiaPorIndicacao) && med.posologiaPorIndicacao.length > 0
      ? STATUS_COMPLETUDE.COMPLETA_REVISADA
      : (entidade?.completude?.status || STATUS_COMPLETUDE.PARCIAL);

    const fontes = med.rastreabilidade?.fontes || entidade?.completude?.fontes || ['Bulário UBS'];

    catalogoUnificado.push({
      ...med,
      chave: k || med.id,
      isFichaBasica: false,
      completude: {
        status: statusCompletude,
        temBulario: true,
        temPosologia: Boolean(med.posologiaAdulto || (med.posologiaPorIndicacao && med.posologiaPorIndicacao.length > 0)),
        temContraindicacoes: Boolean(med.contraindicacoes && med.contraindicacoes.length > 0),
        fontes
      },
      proveniencia: entidade?.proveniencia || {
        remume: Boolean(med.remumeN),
        rename: false,
        ceaf: false,
        bulario: true,
        extras: false
      },
      listasOficiais: fontes,
      apresentacoes: apresentacoes.length > 0 ? apresentacoes : [{ descricao: `${med.nome} ${med.concentracao || ''} (${med.forma || ''})`.trim(), origens: ['Bulário UBS'], remumeN: med.remumeN || null }]
    });
  }

  // 2. Fichas básicas para entidades oficiais sem monografia (regra de ouro: não inventar dados)
  for (const entidade of indice.entidades.values()) {
    if (chavesNoBulario.has(entidade.chave)) continue;

    const apresentacoes = typeof indice.obterApresentacoes === 'function'
      ? indice.obterApresentacoes(entidade.chave)
      : [];

    let nomeClasse = '';
    if (entidade.classes && entidade.classes.length > 0 && indice.classes) {
      const cl = indice.classes.get(entidade.classes[0]);
      if (cl?.nome) nomeClasse = cl.nome;
    }
    if (!nomeClasse && entidade.observacaoExtra) {
      nomeClasse = entidade.observacaoExtra;
    }

    const categoria = categoriaDaClasse(nomeClasse);
    const antimicrobiano = categoria === 'Antimicrobianos e Antiparasitários';

    const remumeNums = (entidade.remume || []).map((r) => r.n).filter(Boolean);
    const remumeN = remumeNums[0] || null;
    const fontesOficiais = entidade.completude?.fontes || [];

    const condicoesNomes = [];
    if (entidade.condicoes && indice.vocab) {
      for (const condId of entidade.condicoes.keys()) {
        const c = indice.vocab.get(condId);
        if (c?.nome) condicoesNomes.push(c.nome);
      }
    }

    const fichaBasica = {
      id: `basico-${entidade.chave}`,
      chave: entidade.chave,
      ativo: entidade.nome,
      nome: entidade.nome,
      tipo: entidade.tipo || 'medicamento',
      isFichaBasica: true,
      status: STATUS_COMPLETUDE.CADASTRO_BASICO,
      completude: entidade.completude || {
        status: STATUS_COMPLETUDE.CADASTRO_BASICO,
        temBulario: false,
        temPosologia: false,
        temContraindicacoes: false,
        fontes: fontesOficiais
      },
      proveniencia: entidade.proveniencia || {
        remume: (entidade.remume || []).length > 0,
        rename: (entidade.rename || []).length > 0,
        ceaf: (entidade.ceaf || []).length > 0,
        bulario: false,
        extras: Boolean(entidade.fora_das_listas)
      },
      categoria: categoria,
      classe: nomeClasse,
      moduloClasse: entidade.classes?.[0] || '',
      antimicrobiano: antimicrobiano,
      remumeN: remumeN,
      remumeNumeros: remumeNums,
      farmaciaPopular: (entidade.remume || []).some((r) => r.fp === true),
      portaria344: (entidade.remume || []).some((r) => r.c === true),
      apresentacoes: apresentacoes,
      formulacoes: apresentacoes.map((a) => a.descricao),
      listasOficiais: fontesOficiais,
      lista: fontesOficiais.join(' • ') || 'Lista Oficial SUS',
      forma: apresentacoes.length === 1 ? apresentacoes[0].descricao : 'Apresentação oficial',
      via: 'Conforme lista oficial',
      concentracao: apresentacoes.length === 1 ? apresentacoes[0].descricao : '',
      posologiaAdulto: null,
      posologiaPediatrica: null,
      doseMaxima: null,
      ajusteRenal: null,
      contraindicacoes: [],
      contraindicacoesRelativas: [],
      precaucoes: [],
      efeitosAdversos: { muitoComuns: [], comuns: [], graves: [] },
      efeitosEsperadosMonitoramento: [],
      interacoes: { documentadas: [], potenciais: [] },
      rastreabilidade: {
        status: STATUS_COMPLETUDE.CADASTRO_BASICO,
        verificado: false,
        revisadoPor: '',
        revisadoEm: '',
        fontes: fontesOficiais
      },
      orientacoesPaciente: [],
      gestacaoLactacao: '',
      posologiaPorIndicacao: [],
      condicoesNomes: condicoesNomes,
      fitoterapico: entidade.fitoterapico || null
    };

    catalogoUnificado.push(fichaBasica);
  }

  return catalogoUnificado.sort((a, b) => (a.nome || '').localeCompare(b.nome || '', 'pt-BR'));
}