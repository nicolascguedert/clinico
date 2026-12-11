/**
 * js/evolucao-soap.js
 * Módulo de Evolução Clínica SOAP, Sinais Vitais & Integrador de Consulta e-SUS PEC (v3.11.0 - Sessão 23)
 * Otimizado para colagem limpa no prontuário eletrônico e-SUS PEC (zero Markdown quebrado).
 * Em conformidade estrita com as regras de integridade clínica, rastreabilidade e autonomia médica.
 */

function escapeHtml(texto = '') {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function copiarTexto(texto) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(texto).catch(() => {});
  }
  const ta = document.createElement('textarea');
  ta.value = texto;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch {}
  document.body.removeChild(ta);
  return Promise.resolve();
}

function formatarDataHoje() {
  const agora = new Date();
  const dd = String(agora.getDate()).padStart(2, '0');
  const mm = String(agora.getMonth() + 1).padStart(2, '0');
  const yyyy = agora.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

function formatarHoraAgora() {
  const agora = new Date();
  const hh = String(agora.getHours()).padStart(2, '0');
  const min = String(agora.getMinutes()).padStart(2, '0');
  return `${hh}:${min}`;
}

export const MODELOS_SOAP_APS = [
  {
    id: 'soap-has',
    titulo: 'Hipertensão Arterial Sistêmica (HAS) — Rotina / Seguimento',
    categoria: 'Condições Crônicas',
    ciap2: 'K86',
    cid10: 'I10',
    alertas: 'Rastrear sinais de lesão de órgão-alvo (dor torácica, dispneia, déficit focal, edema), checar adesão terapêutica e aferir PA em ambos os braços na 1ª consulta.',
    s: `Paciente comparece para acompanhamento de Hipertensão Arterial Sistêmica.
Adesão medicamentosa: [Boa adesão / Uso irregular — relatar motivo].
Alimentação: [Orientada hipossódica / Relata excesso de sódio]. Atividade física: [Sedentário(a) / Caminhadas regulares].
Sintomas referidos: Nega queixas anginosas, dispneia aos esforços, ortopneia, cefaleia súbita ou alterações visuais.`,
    o: `Exame Físico:
Estado geral: Bom estado geral, lúcido(a) e orientado(a), corado(a), hidratado(a), acianótico(a), anictérico(a), eupneico(a).
ACV: Ritmo cardíaco regular em 2 tempos, bulhas normofonéticas, sem sopros.
AR: Murmúrio vesicular presente bilateralmente, sem ruídos adventícios.
MMII: Pulsos periféricos presentes e simétricos, sem edema, panturrilhas livres e indolores.`,
    a: `Hipertensão Arterial Sistêmica (CIAP-2: K86 | CID-10: I10) — [Controlada / Não controlada em titulação].
Estratificação de Risco Cardiovascular: [Baixo / Intermediário / Alto Risco].`,
    p: `1. Conduta terapêutica e plano farmacológico atualizado.
2. Reforçadas medidas não farmacológicas: padrão DASH, redução de sódio (< 2 g/dia), controle de peso e atividade física aeróbica >= 150 min/semana.
3. Exames de rotina anual solicitados/conferidos (Creatinina + TFG, K+, Glicemia, Perfil lipídico, EAS, RAC e ECG).
4. Orientados sinais de alarme para procura imediata de urgência (dor torácica em aperto, déficit focal, dispneia aguda ou PA >= 180x120 mmHg sintomática).
5. Retorno ambulatorial agendado em [30 / 90 / 180] dias com controle pressórico domiciliar.`
  },
  {
    id: 'soap-dm2',
    titulo: 'Diabetes Mellitus Tipo 2 (DM2) — Rotina / Controle Metabólico',
    categoria: 'Condições Crônicas',
    ciap2: 'T90',
    cid10: 'E11',
    alertas: 'Avaliar sensibilidade protetora plantar (monofilamento 10g) e pulsos distais anualmente; investigar episódios de hipoglicemia.',
    s: `Paciente em seguimento de Diabetes Mellitus Tipo 2.
Adesão ao tratamento: [Regular / Irregular]. Nega episódios de hipoglicemia (sudorese fria, tremores, taquicardia) ou descompensação hiperglicêmica (poliúria, polidipsia, perda ponderal acentuada).
Perfil glicêmico capilar domiciliar: Jejum [___] mg/dL; Pós-prandial [___] mg/dL.
Nega parestesias em queimação em extremidades ou lesões tróficas nos pés.`,
    o: `Exame Físico:
Estado geral: Bom estado geral, corado(a), hidratado(a), eupneico(a).
ACV: RCR 2T, BNF, sem sopros. AR: MV presente sem ruídos adventícios.
Exame dos Pés: Inspeção: pele íntegra, sem calosidades fissuradas ou úlceras. Pulsos pediosos e tibiais posteriores palpáveis e simétricos. Sensibilidade tátil preservada ao monofilamento 10g.`,
    a: `Diabetes Mellitus Tipo 2 (CIAP-2: T90 | CID-10: E11) — [Em meta clínica (HbA1c < 7,0%) / Fora da meta terapêutica].`,
    p: `1. Esquema antidiabético conferido e mantido/ajustado conforme prescrição.
2. Orientações nutricionais (redução de açúcares simples, aumento de fibras) e incentivo à atividade física orientada.
3. Orientações preventivas para autocuidado diário com os pés (inspeção diária, calçados adequados, não andar descalço).
4. Solicitados exames de controle metabólico (HbA1c, Cr/TFG, perfil lipídico, RAC urinária) e agendada fundoscopia anual.
5. Retorno em [30 / 90] dias.`
  },
  {
    id: 'soap-prenatal',
    titulo: 'Pré-Natal de Risco Habitual — Consulta de Seguimento',
    categoria: 'Saúde da Mulher & Materno-Infantil',
    ciap2: 'W78',
    cid10: 'Z34',
    alertas: 'Checar tipagem/Coombs, sorologias trimestrais (HIV, Sífilis, Hep B/C, Toxo), vacinação (dTpa a partir de 20 sem, Influenza, Hepatite B) e sinais de pré-eclâmpsia.',
    s: `Gestante comparece para acompanhamento de pré-natal de risco habitual.
G[__] P[__] A[__] • DUM: [__/__/____] • Idade Gestacional: [___] semanas e [___] dias (calculada por [DUM / USG 1º trimestre]).
Movimentação fetal: Referida ativa e presente.
Queixas atuais: Nega sangramento genital, perda fluida de líquido amniótico, contrações uterinas dolorosas, febre, cefaleia súbita, escotomas visuais cintilantes ou epigastralgia em barra.`,
    o: `Exame Físico:
Bom estado geral, corada, hidratada, eupneica, afebril.
Abdome gravídico: Altura Uterina (AU) = [___] cm. Situação longitudinal, apresentação cefálica, dorso fetal à [esquerda/direita].
Batimentos Cardiofetais (BCF): [___] bpm, rítmicos. Tônus uterino normal, ausência de contrações durante a palpação.
MMII: Sem edema patológico (cacifo negativo), panturrilhas livres e sem sinais de trombose.`,
    a: `Gestação de Risco Habitual com [___] semanas (CIAP-2: W78 | CID-10: Z34).
Crescimento uterino e vitalidade fetal clínica preservados.`,
    p: `1. Mantida suplementação profilática (Sulfato Ferroso 40 mg de ferro elementar/dia + Ácido Fólico) e alimentação fracionada.
2. Revisão das sorologias no Cartão da Gestante e solicitação da rotina do [1º / 2º / 3º] trimestre.
3. Conferida situação vacinal (dTpa a partir da 20ª semana, Influenza, Hepatite B).
4. Orientados sinais de alarme obstétrico para procura imediata de emergência (sangramento, perda de líquido, dor abdominal persistente, ausência de movimentos fetais, PA >= 140x90 mmHg, cefaleia/visão turva).
5. Agendada próxima consulta pré-natal em [4 semanas / 2 semanas].`
  },
  {
    id: 'soap-puericultura',
    titulo: 'Puericultura / Saúde da Criança — Acompanhamento do Crescimento',
    categoria: 'Saúde da Mulher & Materno-Infantil',
    ciap2: 'A98',
    cid10: 'Z00.1',
    alertas: 'Avaliar curvas OMS (Peso/Idade, Estatura/Idade, IMC/Idade, PC), marcos do desenvolvimento neuropsicomotor, caderneta vacinal e profilaxia de ferro/vitamina D.',
    s: `Criança acompanhada por [mãe/pai/responsável] para consulta programada de puericultura.
Idade: [___] meses/anos.
Alimentação: [Aleitamento materno exclusivo / Introdução de alimentos in natura adequada para a idade].
Hábito intestinal e diurese fisiológicos. Sono adequado e repousante.
Responsáveis negam febre, tosse, vômitos, diarreia ou intercorrências agudas recentes.`,
    o: `Exame Físico:
Criança em bom estado geral, ativa, reativa ao ambiente, corada, hidratada, acianótica, afebril.
Antropometria (Curvas de Crescimento OMS): Peso: [___] kg (Z-escore: ___), Estatura: [___] cm (Z-escore: ___), Perímetro Cefálico: [___] cm (Z-escore: ___).
Oroscopia e Otoscopia: Condutos auditivos e orofaringe sem sinais flogísticos.
ACV: Ritmo regular em 2 tempos, sem sopros. AR: Murmúrio vesicular presente bilateralmente, sem ruídos adventícios.
Abdome: Flácido, indolor, sem massas ou visceromegalias.
Desenvolvimento Neuropsicomotor (DNPM): Marcos motores, de linguagem e sociais compatíveis com a faixa etária.`,
    a: `Criança em acompanhamento na APS, com crescimento pondero-estatural adequado e desenvolvimento neuropsicomotor compatível (CIAP-2: A98 | CID-10: Z00.1).`,
    p: `1. Registro dos índices de crescimento e marcos do DNPM na Caderneta da Criança.
2. Calendário vacinal conferido [em dia / encaminhada para sala de vacinas para atualização].
3. Prescrição de suplementação profilática de Vitamina D e Ferro elementar conforme preconizado pela SBP/MS.
4. Orientações sobre prevenção de acidentes infantis domésticos, estímulo ao brincar e limitação de telas eletrônicas.
5. Retorno agendado conforme calendário de acompanhamento infantil da UBS.`
  },
  {
    id: 'soap-saude-mental',
    titulo: 'Saúde Mental — Transtorno Ansioso / Depressivo na APS',
    categoria: 'Saúde Mental',
    ciap2: 'P74 / P76',
    cid10: 'F41.1 / F32',
    alertas: 'Avaliar ativamente ideação/planejamento suicida e risco de auto/heteroagressão em toda consulta; descartar causas orgânicas (hipotireoidismo, anemia, uso de substâncias).',
    s: `Paciente atendido(a) para seguimento/avaliação de saúde mental na UBS.
Relata [sintomas de ansiedade, angústia, labilidade de humor, insônia inicial/terminal, fadiga, anedonia] há [___] semanas.
Adesão medicamentosa [se aplicável]: [Uso regular dos fármacos prescritos / Não iniciou / Efeitos colaterais referidos].
Avaliação de Risco Clínico: Nega ideação suicida estruturada, planos ou intenção de autoagressão. Rede de suporte social/familiar identificada e acolhedora.`,
    o: `Exame do Estado Mental:
Vigil, orientado(a) no tempo e no espaço, apresentação pessoal asseada e adequada, postura colaborativa durante a entrevista.
Discurso com fluxo e volume preservados, pensamento estruturado com conteúdo lógico, sem ideias delirantes.
Ausência de alterações de sensopercepção (nega alucinações auditivas ou visuais).
Humor [ansioso / hipotímico / eutímico], afeto modulado. Juízo crítico e insight preservados.`,
    a: `[Transtorno de Ansiedade Generalizada (CIAP-2: P74 | CID-10: F41.1) / Episódio Depressivo (CIAP-2: P76 | CID-10: F32)] em acompanhamento ambulatorial na APS, sem critérios de urgência no momento.`,
    p: `1. Ajuste/manutenção do plano farmacoterapêutico conforme prescrição médica anexa.
2. Reforçadas medidas não farmacológicas: higiene do sono, rotina de exposição solar, prática regular de atividade física e redução de estimulantes/álcool.
3. Encaminhamento/compartilhamento de cuidado com a equipe multiprofissional da APS (eMulti / Psicologia / grupos terapêuticos).
4. Orientações explícitas de suporte em situações de agravamento agudo (CAPS, UPA 24h ou Telefone 188 - CVV).
5. Retorno ambulatorial agendado em [15 / 30] dias.`
  },
  {
    id: 'soap-ivas',
    titulo: 'Infecção de Vias Aéreas Superiores (IVAS) / Síndrome Gripal',
    categoria: 'Demanda Aguda / Respiratório',
    ciap2: 'R74 / R80',
    cid10: 'J06.9',
    alertas: 'Antibióticos NÃO são indicados para IVAS viral. Checar sinais de alarme para SRAG (SpO2 < 95%, taquipneia FR > 24 irpm, tiragem, hipotensão, prostração extrema).',
    s: `Paciente relata início agudo há [___] dias de coriza hialina, congestão nasal, odinofagia, tosse seca e febre baixa/sensação febril.
Nega dispneia em repouso ou ao esforço leve, dor pleurítica torácica ventilatório-dependente ou queda do estado geral.
Nega comorbidades descompensadas conhecidas ou imunossupressão.`,
    o: `Exame Físico:
Bom estado geral, lúcido(a), corado(a), hidratado(a), eupneico(a) em ar ambiente, sem tiragem intercostal.
Oroscopia: Mucosa de orofaringe discretamente hiperemiada, amígdalas sem placas purulentas, úvula centrada.
Otoscopia: Membranas timpânicas translúcidas, íntegras, sem abaulamentos.
AR: Murmúrio vesicular universalmente audível, simétrico, sem estertores, sibilos ou roncos.
Cervical: Ausência de linfonodos aumentados endurecidos ou dolorosos.`,
    a: `Infecção de Vias Aéreas Superiores de etiologia viral presumida (CIAP-2: R74 | CID-10: J06.9), sem sinais de complicação bacteriana ou desconforto respiratório.`,
    p: `1. Prescrita terapêutica sintomática (analgésico/antitérmico simples e lavagem nasal vigorosa com soro fisiológico 0,9%). Antimicrobianos não indicados.
2. Orientada ingestão hídrica abundante, repouso e isolamento respiratório relativo enquanto sintomático.
3. Explicada história natural autolimitada do quadro viral (melhora esperada em 5 a 7 dias).
4. Orientados sinais de alarme para reavaliação imediata: persistência de febre > 72h, dispneia, dor torácica ou prostração acentuada.`
  },
  {
    id: 'soap-itu',
    titulo: 'Infecção do Trato Urinário (Cistite Aguda Não Complicada)',
    categoria: 'Demanda Aguda / Geniturinário',
    ciap2: 'U71',
    cid10: 'N39.0',
    alertas: 'Descartar pielonefrite (febre, calafrios, dor lombar/Giordano positivo, náuseas/vômitos) e gestação antes de escolher o antimicrobiano.',
    s: `Mulher não gestante relata início há [___] dias de disúria em queimação, polaciúria, sensação de esvaziamento incompleto e dor suprapúbica.
Nega febre, calafrios, dor lombar ou em flancos, náuseas, vômitos ou corrimento vaginal.
Nega história de cistite recorrente recente ou internações prévias.`,
    o: `Exame Físico:
Bom estado geral, lúcida, corada, hidratada, afebril e eupneica.
Abdome: Plano, flácido, ruídos hidroaéreos presentes, leve desconforto à palpação profunda em hipogástrio, sem descompressão dolorosa (Blumberg negativo).
Manobra de Giordano (Punho-percussão lombar): Negativa bilateralmente.`,
    a: `Cistite Aguda Não Complicada (CIAP-2: U71 | CID-10: N39.0).`,
    p: `1. Antibioticoterapia empírica de 1ª linha indicada conforme diretrizes da APS (Fosfomicina 3 g dose única OU Nitrofurantoína 100 mg 6/6h por 5 dias) + analgesia se dor.
2. Orientação para ingestão hídrica generosa e micção pós-coito.
3. Orientados sinais de alerta de complicação (febre, calafrios, dor lombar ou vômitos) para reavaliação médica precoce.`
  },
  {
    id: 'soap-lombalgia',
    titulo: 'Lombalgia Aguda Inespecífica (Mecânica)',
    categoria: 'Demanda Aguda / Osteomuscular',
    ciap2: 'L03',
    cid10: 'M54.5',
    alertas: 'Exames de imagem NÃO são indicados nas primeiras 4–6 semanas na ausência de bandeiras vermelhas (cauda equina, trauma grave, febre, história de câncer, déficit motor progressivo).',
    s: `Paciente relata dor em região lombar baixa de caráter mecânico há [___] dias, iniciada após [sobrecarga física / movimento brusco / postura inadequada].
Dor aliviada ao repouso e agravada por flexão e permanência em pé prolongada.
Nega irradiação para membros inferiores abaixo do joelho, parestesias, anestesia em sela ou retenção/incontinência esfincteriana.
Nega febre, perda ponderal inexplicada ou histórico pessoal de neoplasia.`,
    o: `Exame Físico:
Bom estado geral, deambulação autônoma sem claudicação marcante.
Inspeção da coluna lombar: Alinhamento preservado, ausência de sinais inflamatórios locais cutâneos.
Palpação: Tensão e contratura muscular dolorosa paravertebral lombar, sem dor focal sobre apófises espinhosas.
Exame Neurológico dos MMII: Força muscular preservada (grau 5/5) em flexores do quadril, quadríceps, tibial anterior e gastrocnêmio. Reflexos patelar e aquileu presentes e simétricos. Teste de Lasègue negativo bilateralmente.`,
    a: `Lombalgia Mecânica Aguda Inespecífica (CIAP-2: L03 | CID-10: M54.5), sem bandeiras vermelhas ou sinais de radiculopatia compressiva.`,
    p: `1. Analgesia escalonada por curto período (Dipirona ou Paracetamol ± AINE por até 3 a 5 dias se sem contraindicações renais/cardiovasculares).
2. Orientado manter mobilização habitual tolerada; contraindicado repouso absoluto contínuo no leito. Aplicação de compressas mornas locais por 20 minutos.
3. Explicado caráter autolimitado da condição mecânica (melhora em 2 a 4 semanas), dispensando exames radiológicos no momento.
4. Orientados sinais de alarme (fraqueza muscular em membros inferiores, perda de sensibilidade perineal ou incontinência urinária/fecal) para procura de emergência.`
  }
];

export class EvolucaoSoap {
  constructor(container, opcoes = {}) {
    this.container = container;
    this.prescritor = opcoes.prescritor || null;
    this.onToast = typeof opcoes.onToast === 'function' ? opcoes.onToast : () => {};

    const inicial = MODELOS_SOAP_APS[0];
    this.state = {
      modeloId: inicial.id,
      dataAtendimento: formatarDataHoje(),
      horaAtendimento: formatarHoraAgora(),
      incluirHora: true,
      tipoAtendimento: 'Consulta Agendada / Programada',
      vitals: {
        pa: '',
        fc: '',
        fr: '',
        spo2: '',
        tax: '',
        peso: '',
        altura: '',
        hgt: ''
      },
      s: inicial.s,
      o: inicial.o,
      a: inicial.a,
      p: inicial.p,
      textoEditadoCustom: null
    };

    if (this.container) {
      this.#bindEventos();
      this.render();
    }
  }

  setPrescritor(prescritorInstancia) {
    this.prescritor = prescritorInstancia;
  }

  /**
   * Atualiza o contador de itens no botão de importação sem re-renderizar o formulário inteiro.
   */
  atualizarContadorPrescricao() {
    if (!this.container) return;
    const btn = this.container.querySelector('[data-soap-import-rx]');
    if (!btn) return;
    const total = this.#contarItensPrescritor();
    btn.textContent = total > 0
      ? `+ Importar Prescrição (${total})`
      : '+ Importar Prescrição para o Plano';
  }

  #contarItensPrescritor() {
    if (!this.prescritor) return 0;
    if (typeof this.prescritor.getTotalItens === 'function') {
      return this.prescritor.getTotalItens();
    }
    if (Array.isArray(this.prescritor.itens)) {
      return this.prescritor.itens.length;
    }
    return 0;
  }

  /**
   * Insere de forma idempotente o resultado auditado de uma calculadora clínica na evolução SOAP.
   * @param {Object} payload - { chave, titulo, linhaResumo, destino = 'o', condutaSugerida = '' }
   */
  inserirResultadoCalculadora(payload = {}) {
    const titulo = String(payload.titulo || 'Escore Clínico').trim();
    const linhaResumo = String(payload.linhaResumo || '').trim();
    if (!linhaResumo) return false;

    const destino = ['o', 'a', 'p'].includes(payload.destino) ? payload.destino : 'o';
    const prefixo = `[${titulo}]`;
    const novaLinha = `${prefixo} ${linhaResumo}`;

    const linhasAtuais = this.state[destino].split('\n');
    const idxExistente = linhasAtuais.findIndex((l) => l.trim().startsWith(prefixo));

    if (idxExistente >= 0) {
      linhasAtuais[idxExistente] = novaLinha;
      this.state[destino] = linhasAtuais.join('\n');
    } else {
      const base = this.state[destino].trim();
      this.state[destino] = base ? `${base}\n${novaLinha}` : novaLinha;
    }

    if (payload.condutaSugerida) {
      const condutaTexto = String(payload.condutaSugerida).trim();
      const prefixoConduta = `[Conduta ${titulo}]`;
      const linhasP = this.state.p.split('\n');
      const idxP = linhasP.findIndex((l) => l.trim().startsWith(prefixoConduta));
      if (idxP >= 0) {
        linhasP[idxP] = `${prefixoConduta} ${condutaTexto}`;
        this.state.p = linhasP.join('\n');
      } else {
        const baseP = this.state.p.trim();
        this.state.p = baseP ? `${baseP}\n${prefixoConduta} ${condutaTexto}` : `${prefixoConduta} ${condutaTexto}`;
      }
    }

    this.state.textoEditadoCustom = null;
    this.render();
    return true;
  }

  /**
   * Registra de forma idempotente no Plano (P) a emissão de encaminhamento SISREG,
   * pedido de exames complementares, atestado médico ou LME.
   * @param {Object} payload - { chave, tipo, titulo, resumoPlano }
   */
  inserirDocumentoClinico(payload = {}) {
    const chave = String(payload.chave || payload.titulo || 'doc').trim();
    const tipo = String(payload.tipo || 'Documento Clínico').trim();
    const titulo = String(payload.titulo || '').trim();
    const resumoPlano = String(payload.resumoPlano || '').trim();
    if (!resumoPlano) return false;

    const prefixo = `[${tipo}${titulo ? ` • ${titulo}` : ''}]`;
    const novaLinha = `${prefixo} ${resumoPlano}`;

    const linhasP = this.state.p.split('\n');
    const idxExistente = linhasP.findIndex(
      (l) => l.trim().startsWith(prefixo) || (chave && l.includes(`(${chave})`))
    );

    if (idxExistente >= 0) {
      linhasP[idxExistente] = novaLinha;
      this.state.p = linhasP.join('\n');
    } else {
      const baseP = this.state.p.trim();
      this.state.p = baseP ? `${baseP}\n${novaLinha}` : novaLinha;
    }

    this.state.textoEditadoCustom = null;
    this.render();
    return true;
  }

  #sanitizarValorVital(valor = '') {
    return String(valor)
      .replace(/(?:mmhg|bpm|irpm|%|°c|c|mg\/dl|kg|m|cm)/gi, '')
      .trim();
  }

  #calcularImc() {
    const pesoLimpo = this.#sanitizarValorVital(this.state.vitals.peso).replace(',', '.');
    const peso = parseFloat(pesoLimpo);

    const altLimpo = this.#sanitizarValorVital(this.state.vitals.altura).replace(',', '.');
    let alt = parseFloat(altLimpo);

    if (!peso || !alt || peso <= 0 || alt <= 0) return null;

    if (alt > 3) alt = alt / 100;

    if (alt < 0.3 || alt > 2.5 || peso < 0.5 || peso > 350) return null;

    const imc = peso / (alt * alt);
    if (!Number.isFinite(imc) || imc < 5 || imc > 120) return null;

    let classif = 'Eutrofia';
    if (imc < 18.5) classif = 'Baixo peso';
    else if (imc < 25) classif = 'Eutrofia';
    else if (imc < 30) classif = 'Sobrepeso';
    else if (imc < 35) classif = 'Obesidade Grau I';
    else if (imc < 40) classif = 'Obesidade Grau II';
    else classif = 'Obesidade Grau III';

    return {
      valor: imc.toFixed(1),
      classif,
      alturaM: alt.toFixed(2),
      pesoKg: peso.toFixed(1)
    };
  }

  #formatarLinhaSinaisVitais() {
    const v = this.state.vitals;
    const partes = [];

    const pa = this.#sanitizarValorVital(v.pa);
    if (pa) partes.push(`PA: ${pa} mmHg`);

    const fc = this.#sanitizarValorVital(v.fc);
    if (fc) partes.push(`FC: ${fc} bpm`);

    const fr = this.#sanitizarValorVital(v.fr);
    if (fr) partes.push(`FR: ${fr} irpm`);

    const spo2 = this.#sanitizarValorVital(v.spo2);
    if (spo2) partes.push(`SpO2: ${spo2}%`);

    const tax = this.#sanitizarValorVital(v.tax);
    if (tax) partes.push(`Tax: ${tax} °C`);

    const hgt = this.#sanitizarValorVital(v.hgt);
    if (hgt) partes.push(`HGT: ${hgt} mg/dL`);

    const imcObj = this.#calcularImc();
    const peso = this.#sanitizarValorVital(v.peso);
    if (peso) partes.push(`Peso: ${peso} kg`);

    if (imcObj) {
      partes.push(`Alt: ${imcObj.alturaM} m`);
      partes.push(`IMC: ${imcObj.valor} kg/m² (${imcObj.classif})`);
    } else {
      const alt = this.#sanitizarValorVital(v.altura);
      if (alt) partes.push(`Alt: ${alt} m`);
    }

    if (!partes.length) return '';
    return `Sinais Vitais / Antropometria: ${partes.join(' | ')}`;
  }

  #auditarConsistenciaClinica() {
    const avisos = [];
    const v = this.state.vitals;

    if (!this.state.s.trim()) avisos.push('Campo Subjetivo (S) vazio: registre o relato ou queixa do paciente.');
    if (!this.state.a.trim()) avisos.push('Campo Avaliação (A) vazio: registre a impressão diagnóstica ou problema ativo.');
    if (!this.state.p.trim()) avisos.push('Campo Plano (P) vazio: registre a conduta ou seguimento acordado.');

    const textoGeral = `${this.state.s} ${this.state.o} ${this.state.a} ${this.state.p}`;
    if (textoGeral.includes('[___]') || textoGeral.includes('[__/ __/____]') || textoGeral.includes('[__/__/____]')) {
      avisos.push('Existem marcadores de preenchimento pendente do template [___] no texto.');
    }

    const pa = this.#sanitizarValorVital(v.pa);
    if (pa && (pa.includes('x') || pa.includes('/'))) {
      const [pasStr, padStr] = pa.split(/[x/]/).map((s) => s.trim());
      const pas = parseInt(pasStr, 10);
      const pad = parseInt(padStr, 10);
      if (Number.isFinite(pas) && Number.isFinite(pad)) {
        if (pas <= pad) {
          avisos.push(`Inconsistência pressórica: Pressão Sistólica (${pas}) menor ou igual à Diastólica (${pad}).`);
        }
        if (pas >= 180 || pad >= 120) {
          avisos.push(`Alerta de Urgência Pressórica: PA ${pas}x${pad} mmHg atinge níveis de crise hipertensiva.`);
        }
      }
    }

    const fc = parseInt(this.#sanitizarValorVital(v.fc), 10);
    if (Number.isFinite(fc) && (fc < 40 || fc > 160)) {
      avisos.push(`Frequência Cardíaca extrema (${fc} bpm): verificar bradiarritmia ou taquiarritmia.`);
    }

    const spo2 = parseInt(this.#sanitizarValorVital(v.spo2), 10);
    if (Number.isFinite(spo2) && spo2 < 92) {
      avisos.push(`Hipoxemia documentada (SpO2 ${spo2}%): avaliar gravidade e suporte de oxigenioterapia.`);
    }

    const tax = parseFloat(this.#sanitizarValorVital(v.tax).replace(',', '.'));
    if (Number.isFinite(tax) && (tax >= 37.8 || tax < 35.0)) {
      avisos.push(`Temperatura corporal de alerta (${tax} °C): verificar febre ou hipotermia.`);
    }

    return avisos;
  }

  #gerarTextoSoapCompleto() {
    const modelo = MODELOS_SOAP_APS.find((m) => m.id === this.state.modeloId) || MODELOS_SOAP_APS[0];
    const linhaVitals = this.#formatarLinhaSinaisVitais();
    const blocoO = linhaVitals ? `${linhaVitals}\n${this.state.o.trim()}` : this.state.o.trim();

    const dataTexto = this.state.dataAtendimento || formatarDataHoje();
    const horaTexto = this.state.incluirHora && this.state.horaAtendimento ? ` às ${this.state.horaAtendimento}h` : '';

    return `EVOLUÇÃO CLÍNICA — ATENÇÃO PRIMÁRIA À SAÚDE (e-SUS PEC)
Data/Hora: ${dataTexto}${horaTexto} • Modalidade: ${this.state.tipoAtendimento}
Motivo / Linha de Cuidado: ${modelo.titulo}

S (SUBJETIVO):
${this.state.s.trim() || '[Relato subjetivo não informado]'}

O (OBJETIVO):
${blocoO || '[Exame físico não registrado]'}

A (AVALIAÇÃO):
${this.state.a.trim() || '[Hipótese diagnóstica pendente de registro]'}

P (PLANO):
${this.state.p.trim() || '[Plano terapêutico não registrado]'}`;
  }

  #importarPrescricaoAtual() {
    if (!this.prescritor) {
      this.onToast('Prescritor e-SUS não disponível no momento.');
      return;
    }

    const itens =
      typeof this.prescritor.getItensFormatadosParaEvolucao === 'function'
        ? this.prescritor.getItensFormatadosParaEvolucao()
        : Array.isArray(this.prescritor.itens)
        ? this.prescritor.itens
        : typeof this.prescritor.getItens === 'function'
        ? this.prescritor.getItens()
        : [];

    if (!itens.length) {
      this.onToast('Nenhum medicamento ativo no Prescritor e-SUS para importar.');
      return;
    }

    let pendentes = 0;
    const linhasMeds = itens
      .map((item, idx) => {
        const med = item.med || item;
        const nome = med.nome || item.nome || 'Medicamento';
        const conc = item.concentracao || med.concentracao ? ` ${item.concentracao || med.concentracao}` : '';
        const forma = item.forma || med.forma ? ` (${item.forma || med.forma})` : '';
        const via = item.via ? ` [Via ${item.via}]` : '';
        const temPoso = Boolean(item.posologia?.trim());
        if (!temPoso) pendentes += 1;
        const poso = temPoso ? `: ${item.posologia.trim()}` : ': [Posologia pendente de definição]';
        const qtd = item.quantidade?.trim() ? ` — Quantidade: ${item.quantidade.trim()}` : '';
        const dur = item.duracao?.trim() ? ` — Duração: ${item.duracao.trim()}` : '';

        return `  ${idx + 1}) ${nome}${conc}${forma}${via}${poso}${qtd}${dur}`;
      })
      .join('\n');

    const blocoNovo = `\n--- Prescrição Emitida no Atendimento (e-SUS PEC) ---\n${linhasMeds}\n-----------------------------------------------------`;
    const regexBloco = /\n--- Prescrição Emitida no Atendimento \(e-SUS PEC\) ---[\s\S]*?-----------------------------------------------------/;

    if (regexBloco.test(this.state.p)) {
      this.state.p = this.state.p.replace(regexBloco, blocoNovo);
    } else {
      this.state.p = `${this.state.p.trim()}${blocoNovo}`;
    }

    this.state.textoEditadoCustom = null;
    this.render();
    if (pendentes > 0) {
      this.onToast(`${itens.length} item(ns) importado(s) — atenção: ${pendentes} sem posologia definida.`);
    } else {
      this.onToast(`${itens.length} medicamento(s) importado(s) para o Plano (P)!`);
    }
  }

  #removerPrescricaoDoPlano() {
    const regexBloco = /\n*--- Prescrição Emitida no Atendimento \(e-SUS PEC\) ---[\s\S]*?-----------------------------------------------------/;
    if (regexBloco.test(this.state.p)) {
      this.state.p = this.state.p.replace(regexBloco, '').trim();
      this.state.textoEditadoCustom = null;
      this.render();
      this.onToast('Bloco de prescrição removido do Plano.');
    } else {
      this.onToast('Nenhum bloco de prescrição importada encontrado no Plano.');
    }
  }

  render() {
    if (!this.container) return;

    const modelo = MODELOS_SOAP_APS.find((m) => m.id === this.state.modeloId) || MODELOS_SOAP_APS[0];
    const imcObj = this.#calcularImc();
    const avisosAuditoria = this.#auditarConsistenciaClinica();
    const totalItensRx = this.#contarItensPrescritor();

    const textoConsolidado = this.state.textoEditadoCustom ?? this.#gerarTextoSoapCompleto();
    const isModoManual = this.state.textoEditadoCustom !== null;

    const bannerAuditoriaHtml = avisosAuditoria.length
      ? `
<div class="soap-audit-banner" role="alert">
  <strong>⚠️ Avisos de Integridade e Sinais de Alerta:</strong>
  <ul>
    ${avisosAuditoria.map((a) => `<li>${escapeHtml(a)}</li>`).join('')}
  </ul>
</div>`
      : '';

    this.container.innerHTML = `
<div class="soap-shell">
  <div class="card calc-nav-card">
    <div class="calc-nav-head">
      <div>
        <h2 class="rx-title">Evolução Clínica SOAP & Integrador e-SUS PEC</h2>
        <p class="rx-sub">Registro estruturado S/O/A/P com auditoria de sinais vitais, cálculo fisiológico do IMC e integração com Prescritor, Calculadoras e Documentos Clínicos.</p>
      </div>
      <div class="soap-header-actions">
        <button type="button" class="btn btn--sm btn--primary" data-soap-import-rx title="Importar os medicamentos ativos no Prescritor e-SUS para o Plano">
          ${totalItensRx > 0 ? `+ Importar Prescrição (${totalItensRx})` : '+ Importar Prescrição para o Plano'}
        </button>
        <button type="button" class="btn btn--sm btn--outline" data-soap-remove-rx title="Remover bloco de prescrição importada do Plano">
          Remover Prescrição
        </button>
        <button type="button" class="btn btn--sm btn--outline" data-soap-reset title="Restaurar o modelo padrão original">
          Restaurar Modelo
        </button>
        <button type="button" class="btn btn--sm btn--accent" data-soap-copy>
          Copiar Evolução SOAP
        </button>
      </div>
    </div>

    <div class="soap-top-controls">
      <label class="rx-field">
        <span>Modelo Clínico / Linha de Cuidado APS</span>
        <select class="input" data-soap-modelo>
          ${MODELOS_SOAP_APS.map(
            (m) =>
              `<option value="${escapeHtml(m.id)}" ${m.id === modelo.id ? 'selected' : ''}>[${escapeHtml(m.categoria)}] ${escapeHtml(m.titulo)}</option>`
          ).join('')}
        </select>
      </label>

      <label class="rx-field">
        <span>Modalidade de Atendimento</span>
        <select class="input" data-soap-modalidade>
          ${[
            'Consulta Agendada / Programada',
            'Demanda Espontânea / Acolhimento',
            'Consulta de Pré-Natal',
            'Consulta de Puericultura',
            'Visita Domiciliar / APS'
          ]
            .map(
              (mod) =>
                `<option value="${escapeHtml(mod)}" ${mod === this.state.tipoAtendimento ? 'selected' : ''}>${escapeHtml(mod)}</option>`
            )
            .join('')}
        </select>
      </label>

      <label class="rx-field">
        <span>Data</span>
        <input type="text" class="input" data-soap-data value="${escapeHtml(this.state.dataAtendimento)}" />
      </label>

      <div class="rx-field">
        <div class="soap-hora-label-row">
          <span>Hora</span>
          <button type="button" class="btn btn--ghost soap-mini-btn" data-soap-set-hora-agora>Agora</button>
        </div>
        <div class="soap-hora-input-row">
          <input type="text" class="input" data-soap-hora value="${escapeHtml(this.state.horaAtendimento)}" placeholder="HH:mm" aria-label="Hora do atendimento" />
          <label class="soap-inline-check">
            <input type="checkbox" data-soap-toggle-hora ${this.state.incluirHora ? 'checked' : ''} />
            Incluir
          </label>
        </div>
      </div>
    </div>

    <div class="doc-req-box">
      <strong>Ponto de Segurança Clínica (${escapeHtml(modelo.ciap2)} • ${escapeHtml(modelo.cid10)}):</strong> ${escapeHtml(modelo.alertas)}
    </div>

    ${bannerAuditoriaHtml}
  </div>

  <!-- BARRA DE SINAIS VITAIS & ANTROPOMETRIA -->
  <div class="card soap-section-card">
    <div class="doc-editor-head">
      <strong>Sinais Vitais & Antropometria (integrados ao campo Objetivo sem dados fictícios)</strong>
      ${
        imcObj
          ? `<span data-soap-imc-badge class="ubs-badge ubs-badge--remume">IMC: ${escapeHtml(imcObj.valor)} kg/m² • ${escapeHtml(imcObj.classif)}</span>`
          : `<span data-soap-imc-badge class="helper-text">Preencha Peso e Altura para cálculo do IMC</span>`
      }
    </div>
    <div class="soap-vitals-grid">
      <label class="rx-field">
        <span>PA (mmHg)</span>
        <input type="text" class="input" data-soap-vital="pa" placeholder="120x80" value="${escapeHtml(this.state.vitals.pa)}" />
      </label>
      <label class="rx-field">
        <span>FC (bpm)</span>
        <input type="text" class="input" data-soap-vital="fc" placeholder="76" value="${escapeHtml(this.state.vitals.fc)}" />
      </label>
      <label class="rx-field">
        <span>FR (irpm)</span>
        <input type="text" class="input" data-soap-vital="fr" placeholder="16" value="${escapeHtml(this.state.vitals.fr)}" />
      </label>
      <label class="rx-field">
        <span>SpO2 (%)</span>
        <input type="text" class="input" data-soap-vital="spo2" placeholder="98" value="${escapeHtml(this.state.vitals.spo2)}" />
      </label>
      <label class="rx-field">
        <span>Tax (°C)</span>
        <input type="text" class="input" data-soap-vital="tax" placeholder="36.5" value="${escapeHtml(this.state.vitals.tax)}" />
      </label>
      <label class="rx-field">
        <span>Peso (kg)</span>
        <input type="text" class="input" data-soap-vital="peso" placeholder="72.5" value="${escapeHtml(this.state.vitals.peso)}" />
      </label>
      <label class="rx-field">
        <span>Altura (m ou cm)</span>
        <input type="text" class="input" data-soap-vital="altura" placeholder="1.70 ou 170" value="${escapeHtml(this.state.vitals.altura)}" />
      </label>
      <label class="rx-field">
        <span>HGT (mg/dL)</span>
        <input type="text" class="input" data-soap-vital="hgt" placeholder="98" value="${escapeHtml(this.state.vitals.hgt)}" />
      </label>
    </div>
  </div>

  <!-- EDITOR SOAP + PRÉ-VISUALIZAÇÃO e-SUS PEC -->
  <div class="doc-grid soap-editor-grid">
    <div class="card doc-side-card soap-form-stack">
      <div>
        <h3 class="calc-card-title">Estrutura Modular SOAP</h3>
        <p class="calc-card-sub">Preencha cada bloco com fidelidade. Fatos subjetivos e objetivos nunca são misturados.</p>
      </div>

      <label class="rx-field">
        <span><strong>S</strong> — Subjetivo (Queixas, evolução, adesão e hábitos referidos)</span>
        <textarea class="input soap-textarea" rows="4" data-soap-sec="s">${escapeHtml(this.state.s)}</textarea>
      </label>

      <label class="rx-field">
        <span><strong>O</strong> — Objetivo (Exame físico direcionado e achados objetivos observados)</span>
        <textarea class="input soap-textarea" rows="4" data-soap-sec="o">${escapeHtml(this.state.o)}</textarea>
      </label>

      <label class="rx-field">
        <span><strong>A</strong> — Avaliação (Diagnóstico, CIAP-2 / CID-10 e estratificação clínica)</span>
        <textarea class="input soap-textarea" rows="2" data-soap-sec="a">${escapeHtml(this.state.a)}</textarea>
      </label>

      <label class="rx-field">
        <span><strong>P</strong> — Plano (Prescrição farmacológica, exames, orientações e retorno)</span>
        <textarea class="input soap-textarea" rows="5" data-soap-sec="p">${escapeHtml(this.state.p)}</textarea>
      </label>
    </div>

    <div class="card doc-editor-card soap-preview-stack">
      <div class="doc-editor-head">
        <div class="soap-preview-title-group">
          <strong>Prontuário Consolidado (e-SUS PEC)</strong>
          <span class="ubs-badge ubs-badge--code" data-soap-char-count>${textoConsolidado.length} caracteres</span>
        </div>
        <div class="soap-header-actions">
          <button type="button" class="btn btn--sm btn--outline" data-soap-clear-vitals>Limpar Sinais Vitais</button>
          <button type="button" class="btn btn--sm btn--primary" data-soap-copy>Copiar Texto Final</button>
        </div>
      </div>

      <div id="soap-custom-banner" class="soap-custom-banner ${isModoManual ? '' : 'hidden'}">
        <span>✏️ Edição manual livre ativa no quadro abaixo.</span>
        <button type="button" class="btn btn--sm btn--outline" data-soap-sync-from-fields>↻ Sincronizar com campos S/O/A/P</button>
      </div>

      <p class="calc-card-sub soap-preview-hint">
        Edite o texto final diretamente abaixo se desejar ajustes finos antes da colagem no prontuário eletrônico.
      </p>
      <textarea id="soap-preview-final" class="input rx-preview-textarea" rows="22">${escapeHtml(textoConsolidado)}</textarea>
    </div>
  </div>
</div>
`;
  }

  #atualizarPreview() {
    const prev = this.container.querySelector('#soap-preview-final');
    const charBadge = this.container.querySelector('[data-soap-char-count]');
    if (prev && this.state.textoEditadoCustom === null) {
      const novoTexto = this.#gerarTextoSoapCompleto();
      prev.value = novoTexto;
      if (charBadge) charBadge.textContent = `${novoTexto.length} caracteres`;
    }
  }

  #bindEventos() {
    if (this.container.dataset.soapBound === '1') return;
    this.container.dataset.soapBound = '1';

    this.container.addEventListener('click', (e) => {
      if (e.target.closest('[data-soap-import-rx]')) {
        this.#importarPrescricaoAtual();
        return;
      }

      if (e.target.closest('[data-soap-remove-rx]')) {
        this.#removerPrescricaoDoPlano();
        return;
      }

      if (e.target.closest('[data-soap-sync-from-fields]')) {
        this.state.textoEditadoCustom = null;
        this.render();
        this.onToast('Prontuário sincronizado com os blocos S/O/A/P.');
        return;
      }

      if (e.target.closest('[data-soap-set-hora-agora]')) {
        this.state.horaAtendimento = formatarHoraAgora();
        this.state.incluirHora = true;
        this.state.textoEditadoCustom = null;
        this.render();
        return;
      }

      if (e.target.closest('[data-soap-reset]')) {
        const modelo = MODELOS_SOAP_APS.find((m) => m.id === this.state.modeloId) || MODELOS_SOAP_APS[0];
        this.state.s = modelo.s;
        this.state.o = modelo.o;
        this.state.a = modelo.a;
        this.state.p = modelo.p;
        this.state.textoEditadoCustom = null;
        this.render();
        this.onToast('Modelo SOAP restaurado.');
        return;
      }

      if (e.target.closest('[data-soap-clear-vitals]')) {
        this.state.vitals = { pa: '', fc: '', fr: '', spo2: '', tax: '', peso: '', altura: '', hgt: '' };
        this.state.textoEditadoCustom = null;
        this.render();
        this.onToast('Sinais vitais limpos.');
        return;
      }

      const copyBtn = e.target.closest('[data-soap-copy]');
      if (copyBtn) {
        const prevEl = this.container.querySelector('#soap-preview-final');
        const texto = prevEl ? prevEl.value : this.#gerarTextoSoapCompleto();
        const orig = copyBtn.textContent.trim();
        copiarTexto(texto).then(() => {
          copyBtn.textContent = '✓ Copiado!';
          this.onToast('Evolução SOAP copiada para o e-SUS PEC!');
          setTimeout(() => {
            copyBtn.textContent = orig;
          }, 1800);
        });
      }
    });

    this.container.addEventListener('change', (e) => {
      if (e.target.matches('[data-soap-modelo]')) {
        this.state.modeloId = e.target.value;
        const modelo = MODELOS_SOAP_APS.find((m) => m.id === this.state.modeloId) || MODELOS_SOAP_APS[0];
        this.state.s = modelo.s;
        this.state.o = modelo.o;
        this.state.a = modelo.a;
        this.state.p = modelo.p;
        this.state.textoEditadoCustom = null;
        this.render();
        return;
      }

      if (e.target.matches('[data-soap-modalidade]')) {
        this.state.tipoAtendimento = e.target.value;
        this.state.textoEditadoCustom = null;
        this.#atualizarPreview();
        return;
      }

      if (e.target.matches('[data-soap-toggle-hora]')) {
        this.state.incluirHora = Boolean(e.target.checked);
        this.state.textoEditadoCustom = null;
        this.#atualizarPreview();
      }
    });

    this.container.addEventListener('input', (e) => {
      if (e.target.id === 'soap-preview-final') {
        this.state.textoEditadoCustom = e.target.value;
        const banner = this.container.querySelector('#soap-custom-banner');
        if (banner) banner.classList.remove('hidden');
        const charBadge = this.container.querySelector('[data-soap-char-count]');
        if (charBadge) charBadge.textContent = `${e.target.value.length} caracteres`;
        return;
      }

      if (e.target.matches('[data-soap-data]')) {
        this.state.dataAtendimento = e.target.value;
        this.state.textoEditadoCustom = null;
        this.#atualizarPreview();
        return;
      }

      if (e.target.matches('[data-soap-hora]')) {
        this.state.horaAtendimento = e.target.value;
        this.state.textoEditadoCustom = null;
        this.#atualizarPreview();
        return;
      }

      const vitalKey = e.target.dataset?.soapVital;
      if (vitalKey && vitalKey in this.state.vitals) {
        this.state.vitals[vitalKey] = e.target.value;
        this.state.textoEditadoCustom = null;
        this.#atualizarPreview();

        if (vitalKey === 'peso' || vitalKey === 'altura') {
          const imcObj = this.#calcularImc();
          const badge = this.container.querySelector('[data-soap-imc-badge]');
          if (badge) {
            if (imcObj) {
              badge.className = 'ubs-badge ubs-badge--remume';
              badge.textContent = `IMC: ${imcObj.valor} kg/m² • ${imcObj.classif}`;
            } else {
              badge.className = 'helper-text';
              badge.textContent = 'Preencha Peso e Altura para cálculo do IMC';
            }
          }
        }
        return;
      }

      const secKey = e.target.dataset?.soapSec;
      if (secKey && ['s', 'o', 'a', 'p'].includes(secKey)) {
        this.state[secKey] = e.target.value;
        this.state.textoEditadoCustom = null;
        const banner = this.container.querySelector('#soap-custom-banner');
        if (banner) banner.classList.add('hidden');
        this.#atualizarPreview();
      }
    });
  }
}

export default EvolucaoSoap;