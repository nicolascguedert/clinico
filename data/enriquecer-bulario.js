/**
 * data/enriquecer-bulario.js
 * Deriva, a partir dos dados oficiais já presentes no projeto, os campos que o app
 * usa para badges e filtros do Bulário:
 *   - categoria        (agrupamento da classe terapêutica, para o filtro)
 *   - remumeN          (nº do item na REMUME Tubarão, quando a apresentação confere)
 *   - farmaciaPopular  (flag "fp" do item da REMUME)
 *   - portaria344      (flag "c" do item da REMUME)
 *   - antimicrobiano   (true quando a classe é de antimicrobiano/antiparasitário)
 *
 * Regras de segurança:
 *   - O casamento exige o MESMO princípio ativo E a MESMA concentração.
 *     Se a concentração diferir, o vínculo NÃO é feito (e fica registrado em
 *     `remumeOutraApresentacao` para revisão humana).
 *   - Nada é inventado: sem correspondência, os campos ficam como estavam.
 */

const PALAVRAS_IGNORADAS = new Set([
  'de', 'do', 'da', 'dos', 'das', 'e',
  // sais / formas que variam entre bulário e REMUME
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
    .replace(/\([^)]*\)/g, ' ') // remove "(AAS)", "(MR)" etc.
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
    if (!medEhCombinacao && desc.includes('+')) return false; // não confundir com associações
    return tokens.every((t) => desc.includes(t));
  });

  const iguais = numeroMed
    ? mesmoAtivo.filter((item) => numerosDoTexto(item.d).includes(numeroMed))
    : [];

  return { iguais, mesmoAtivo };
}

/**
 * @param {Array<Object>} bulario  medicamentos já normalizados (normalizarMedicamento)
 * @param {Array<Object>} remume   REMUME_TUBARAO
 * @returns {Array<Object>} novos objetos, sem mutar a entrada
 */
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
      // Mesmo ativo na REMUME, mas em outra concentração: não vincula, só sinaliza.
      enriquecido.remumeOutraApresentacao = mesmoAtivo.map((i) => `#${i.n} ${i.d}`);
    }
    return enriquecido;
  });
}
