/**
 * js/evolucao-soap.js
 * Módulo de Evolução Clínica SOAP, Sinais Vitais & Integrador de Consulta e-SUS PEC (v2.8.0 - Fase 8)
 * Otimizado para colagem limpa no prontuário eletrônico e-SUS PEC (zero Markdown quebrado).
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

export const MODELOS_SOAP_APS = [
  {
    id: 'soap-has',
    titulo: 'Hipertensão Arterial Sistêmica (HAS) — Rotina / Seguimento',
    categoria: 'Condições Crônicas',
    ciap2: 'K86',
    cid10: 'I10',
    alertas: 'Rastrear sinais de lesão de órgão-alvo (dor torácica, dispneia, déficit focal, edema), checar adesão terapêutica e aferir PA em ambos os braços na 1ª consulta.',
    s: `Paciente comparece para consulta programada de acompanhamento de Hipertensão Arterial Sistêmica.
Refere [boa adesão / uso irregular] às medicações anti-hipertensivas.
Alimentação: [orientada hipossódica / relata excesso de sódio e ultraprocessados]. Atividade física: [sedentário(a) / realiza caminhadas ___x/semana].
Nega cefaleia occipital intensa, alterações visuais, dor torácica, dispneia aos esforços, ortopneia ou edema de MMII.`,
    o: `Bom estado geral, lúcido(a) e orientado(a), corado(a), hidratado(a), acianótico(a), anictérico(a), eupneico(a) em ar ambiente.
ACV: Ritmo cardíaco regular em 2 tempos, bulhas normofonéticas, sem sopros audíveis.
AR: Murmúrio vesicular presente bilateralmente, sem ruídos adventícios.
MMII: Pulsos pediosos presentes e simétricos, sem edema, panturrilhas livres.`,
    a: `Hipertensão Arterial Sistêmica (CIAP-2: K86 | CID-10: I10) — [Controlada / Não controlada em ajuste terapêutico].
Risco Cardiovascular Global: [Baixo / Moderado / Alto].`,
    p: `1. Mantido/ajustado esquema anti-hipertensivo conforme prescrição anexa.
2. Reforçadas medidas não farmacológicas: dieta DASH / redução de sódio (< 2 g/dia), controle ponderal, cessação de tabagismo/etilismo e atividade física aeróbica >= 150 min/semana.
3. Solicitados exames anuais de rastreio de lesão de órgão-alvo (Cr, TFG, K+, glicemia, perfil lipídico, EAS, RAC urinária e ECG) [se aplicável].
4. Orientados sinais de alarme para procura imediata de urgência (dor precordial, dispneia súbita, déficit neurológico, PA >= 180x120 mmHg sintomática).
5. Retorno programado em [30 / 90 / 180] dias com MRPA / controle pressórico.`
  },
  {
    id: 'soap-dm2',
    titulo: 'Diabetes Mellitus Tipo 2 (DM2) — Rotina / Controle Metabólico',
    categoria: 'Condições Crônicas',
    ciap2: 'T90',
    cid10: 'E11',
    alertas: 'Avaliar sensibilidade protetora plantar (monofilamento 10g) e pulsos distais anualmente; investigar episódios de hipoglicemia.',
    s: `Paciente comparece para seguimento de Diabetes Mellitus Tipo 2.
Adesão medicamentosa: [regular / irregular]. Nega episódios de hipoglicemia (tremores, sudorese fria, confusão) ou sintomas de hiperglicemia acentuada (poliúria, polidipsia, perda ponderal inexplicada).
Monitorização glicêmica capilar domiciliar: jejum entre [___ e ___] mg/dL; pós-prandial entre [___ e ___] mg/dL.
Nega parestesias em botas/luvas, úlceras plantares ou baixa acuidade visual aguda.`,
    o: `Bom estado geral, corado(a), hidratado(a), eupneico(a).
ACV: RCR em 2T, BNF, sem sopros.
AR: MV presente bilateralmente, sem RA.
Exame dos Pés: Pele íntegra, sem fissuras, calosidades patológicas ou lesões ulceradas; ausência de micose interdigital; pulsos pediosos e tibiais posteriores presentes e simétricos; sensibilidade protetora preservada ao monofilamento 10g.`,
    a: `Diabetes Mellitus Tipo 2 (CIAP-2: T90 | CID-10: E11) — [Em meta glicêmica (HbA1c < 7,0%) / Acima da meta glicêmica].`,
    p: `1. Prescrição farmacológica atualizada e entregue com orientação detalhada de horários e técnica de aplicação [se insulinoterapia].
2. Orientação nutricional (fracionamento de refeições, redução de carboidratos simples) e prática regular de exercícios físicos.
3. Orientados cuidados diários com os pés (inspeção, secagem interdigital, calçados fechados e confortáveis).
4. Solicitados HbA1c, glicemia jejum, Cr/TFG, perfil lipídico, RAC urinária e encaminhamento para fundoscopia anual [se pendente].
5. Retorno em [30 / 90] dias com resultado de exames.`
  },
  {
    id: 'soap-prenatal',
    titulo: 'Pré-Natal de Risco Habitual — Consulta de Seguimento',
    categoria: 'Saúde da Mulher & Materno-Infantil',
    ciap2: 'W78',
    cid10: 'Z34',
    alertas: 'Checar tipagem/Coombs, sorologias trimestrais (HIV, Sífilis, Hep B/C, Toxo), vacinação (dTpa a partir de 20 sem, Influenza, Hepatite B) e sinais de pré-eclâmpsia.',
    s: `Gestante comparece para consulta de pré-natal.
G[__] P[__] A[__] • DUM: [__/__/____] • Idade Gestacional: [___] semanas e [___] dias (calculada por [DUM / USG 1º tri]).
Refere movimentação fetal presente e ativa [se >= 20 sem].
Nega sangramento vaginal, perda de líquido amniótico, contrações uterinas rítmicas dolorosas, disúria, febre, cefaleia intensa, escotomas cintilantes ou epigastralgia.`,
    o: `Bom estado geral, corada, hidratada, anictérica, eupneica.
Abdome gravídico: Altura uterina (AU) = [___] cm; situação [longitudinal], apresentação [cefálica], dorso à [esquerda/direita].
Batimentos Cardiofetais (BCF): [___] bpm, rítmicos. Dinâmica uterina ausente.
MMII: Sem edema patológico (cacifo negativo), panturrilhas livres.`,
    a: `Gestação de Risco Habitual — [___] semanas (CIAP-2: W78 | CID-10: Z34).
Vitalidade fetal clínica preservada. Cartão da gestante atualizado.`,
    p: `1. Mantida suplementação de Sulfato Ferroso (40 mg Fe elementar/dia) + Ácido Fólico [1º tri] / orientações nutricionais.
2. Revisadas sorologias e exames laboratoriais no Cartão da Gestante; solicitada rotina de [1º / 2º / 3º] trimestre conforme protocolo MS.
3. Checada situação vacinal (dTpa a partir da 20ª semana, Influenza, Hepatite B, COVID-19).
4. Orientados sinais de alerta obstétricos para busca imediata de maternidade/urgência (perda de líquido, sangramento, redução de movimentos fetais, PA >= 140x90 mmHg, cefaleia/escotomas).
5. Agendado retorno pré-natal em [4 semanas / 2 semanas / semanal].`
  },
  {
    id: 'soap-puericultura',
    titulo: 'Puericultura / Saúde da Criança — Acompanhamento Crescimento',
    categoria: 'Saúde da Mulher & Materno-Infantil',
    ciap2: 'A98',
    cid10: 'Z00.1',
    alertas: 'Avaliar curvas OMS (Peso/Idade, Estatura/Idade, IMC/Idade, PC), marcos do desenvolvimento neuropsicomotor, caderneta vacinal e profilaxia de ferro/vitamina D.',
    s: `Criança trazida pela mãe/responsável para consulta programada de puericultura.
Idade: [___] meses/anos.
Alimentação: [Aleitamento materno exclusivo / Aleitamento misto / Introdução alimentar adequada com frutas, legumes, proteínas e sem açúcar/ultraprocessados].
Eliminações fisiológicas (diurese e evacuações) presentes e sem alterações. Sono preservado.
Responsável nega febre, tosse, vômitos, diarreia ou intercorrências agudas.`,
    o: `Ativa, reativa, bom estado geral, corada, hidratada, eupneica, afebril.
Antropometria (Curvas OMS): Peso [___] kg (Z-escore [___]), Estatura [___] cm (Z-escore [___]), PC [___] cm (Z-escore [___]).
Otoscopia e Oroscopia: sem sinais flogísticos.
ACV: RCR em 2T, BNF, sem sopros. AR: MV presente bilateralmente, sem RA.
Abdome: Plano/globoso flácido, indolor, sem visceromegalias.
DNPM: Marcos motores, de linguagem e interação social compatíveis com a faixa etária.`,
    a: `Criança eutrófica, com crescimento e desenvolvimento neuropsicomotor adequados para a idade (CIAP-2: A98 | CID-10: Z00.1).`,
    p: `1. Atualizados gráficos de crescimento e marcos na Caderneta de Saúde da Criança.
2. Conferido calendário vacinal do PNI [em dia / encaminhada à sala de vacina para doses pendentes].
3. Mantida/prescrita suplementação profilática de Vitamina D (400 UI/dia) e Sulfato Ferroso conforme faixa etária/protocolo SBP/MS.
4. Orientações sobre prevenção de acidentes domésticos, higiene bucal e estímulo ao neurodesenvolvimento (redução de telas).
5. Retorno agendado conforme calendário de puericultura.`
  },
  {
    id: 'soap-saude-mental',
    titulo: 'Saúde Mental — Transtorno Ansioso / Episódio Depressivo na APS',
    categoria: 'Saúde Mental',
    ciap2: 'P74 / P76',
    cid10: 'F41.1 / F32',
    alertas: 'Avaliar ativamente ideação/planejamento suicida e risco de auto/heteroagressão em toda consulta; descartar causas orgânicas (hipotireoidismo, anemia, uso de substâncias).',
    s: `Paciente comparece para avaliação/seguimento em saúde mental na APS.
Relata [humor deprimido, anedonia, preocupação excessiva, inquietação, fadiga, dificuldade de concentração] há cerca de [___] semanas/meses, com prejuízo [leve/moderado] nas atividades cotidianas.
Padrão de sono: [insônia inicial/manutenção / sono preservado]. Apetite: [preservado / reduzido / aumentado].
Adesão ao tratamento medicamentoso [se em uso]: [boa adesão, sem efeitos adversos limitantes].
Rastreio de risco: Nega ideação suicida ativa, planejamento ou intenção de autoagressão. Rede de apoio familiar/social [presente].`,
    o: `Vigil, consciente, orientado(a) globalmente (tempo, espaço e pessoa).
Apresentação cuidada, postura colaborativa, contato visual preservado.
Fala em ritmo e volume normais. Pensamento lógico e coerente, sem delírios ou alterações sensoperceptivas (nega alucinações).
Humor [eutímico / hipotímico / ansioso], afeto congruente. Crítica e juízo de realidade preservados.`,
    a: `[Transtorno de Ansiedade Generalizada (CIAP-2: P74 | CID-10: F41.1) / Episódio Depressivo (CIAP-2: P76 | CID-10: F32)] em acompanhamento longitudinal na APS, sem critérios de urgência psiquiátrica no momento.`,
    p: `1. Iniciado/mantido tratamento farmacológico conforme prescrição anexa, com orientação sobre latência terapêutica (2–4 semanas) e possíveis efeitos iniciais transitórios.
2. Orientadas medidas de higiene do sono, rotina estruturada, atividade física regular e redução de cafeína/álcool.
3. Compartilhamento do cuidado com equipe multiprofissional (eMulti / Psicologia) e grupos terapêuticos da UBS.
4. Orientado acesso imediato à UBS, UPA 24h, CAPS ou CVV (188) em caso de agravamento agudo ou surgimento de ideação suicida.
5. Reavaliação clínica agendada em [15 / 30] dias.`
  },
  {
    id: 'soap-ivas',
    titulo: 'Infecção de Vias Aéreas Superiores (IVAS) / Síndrome Gripal',
    categoria: 'Demanda Aguda / Respiratório',
    ciap2: 'R74 / R80',
    cid10: 'J06.9',
    alertas: 'Antibióticos NÃO são indicados para IVAS viral. Checar sinais de alarme para SRAG (SpO2 < 95%, taquipneia FR > 24 irpm, tiragem, hipotensão, prostração extrema).',
    s: `Paciente procura atendimento por quadro agudo de [coriza hialina, obstrução nasal, espirros, odinofagia leve, tosse seca/produtiva e febre baixa] com início há [___] dias.
Nega dispneia em repouso ou aos pequenos esforços, dor torácica ventilatório-dependente, hemoptise ou prostração intensa.
Nega comorbidades descompensadas ou imunossupressão.`,
    o: `Bom estado geral, lúcido(a), corado(a), hidratado(a), eupneico(a) em ar ambiente, sem esforço respiratório.
Oroscopia: Hiperemia leve de pilares amigdalianos, sem exsudato purulento, sem petéquias no palato.
Otoscopia: Membranas timpânicas íntegras, translúcidas, sem abaulamento.
AR: Murmúrio vesicular presente bilateralmente, simétrico, sem sibilos, roncos ou estertores.
Ausência de linfonodomegalia cervical dolorosa exuberante.`,
    a: `Infecção Aguda das Vias Aéreas Superiores de etiologia presumivelmente viral (CIAP-2: R74 | CID-10: J06.9), sem sinais de gravidade ou complicação bacteriana secundária.`,
    p: `1. Prescritos sintomáticos (analgésico/antitérmico e lavagem nasal abundante com SF 0,9%). Evitada prescrição desnecessária de antimicrobianos.
2. Orientada hidratação oral vigorosa, repouso relativo e etiqueta respiratória (uso de máscara em ambientes fechados enquanto sintomático).
3. Explicada história natural autolimitada (melhora esperada em 5–7 dias; tosse residual pode persistir até 2–3 semanas).
4. Orientados sinais de alerta para retorno imediato (febre persistente > 72h ou retorno após melhora, dispneia, dor facial intensa, queda do estado geral).`
  },
  {
    id: 'soap-itu',
    titulo: 'Infecção do Trato Urinário (Cistite Aguda Não Complicada)',
    categoria: 'Demanda Aguda / Geniturinário',
    ciap2: 'U71',
    cid10: 'N39.0',
    alertas: 'Descartar pielonefrite (febre, calafrios, dor lombar/Giordano positivo, náuseas/vômitos) e gestação antes de escolher o antimicrobiano.',
    s: `Paciente do sexo feminino, não gestante (DUM: [__/__/____]), procura atendimento por disúria, polaciúria, urgência miccional e desconforto suprapúbico com início há [___] dias.
Nega febre, calafrios, dor lombar/em flancos, náuseas, vômitos ou corrimento vaginal associado.
Nega episódios recorrentes recentes ou alergia medicamentosa conhecida.`,
    o: `Bom estado geral, corada, hidratada, afebril, eupneica.
Abdome: Plano, flácido, ruídos hidroaéreos presentes, leve dor à palpação profunda em hipogástrio, sem sinais de irritação peritoneal (Blumberg negativo).
Punho-percussão lombar (Sinal de Giordano): Negativa bilateralmente.`,
    a: `Cistite Aguda Não Complicada (CIAP-2: U71 | CID-10: N39.0).`,
    p: `1. Prescrita antibioticoterapia empírica de 1ª linha conforme protocolo APS (Fosfomicina 3 g dose única OU Nitrofurantoína 100 mg 6/6h por 5 dias) + analgésico se necessário.
2. Orientada ingestão hídrica adequada e não postergar micções.
3. Orientados sinais de alerta para reavaliação imediata (surgimento de febre, dor lombar, vômitos ou ausência de melhora após 48–72h de tratamento).`
  },
  {
    id: 'soap-lombalgia',
    titulo: 'Lombalgia Aguda Inespecífica (Mecânica)',
    categoria: 'Demanda Aguda / Osteomuscular',
    ciap2: 'L03',
    cid10: 'M54.5',
    alertas: 'Exames de imagem NÃO são indicados nas primeiras 4–6 semanas na ausência de bandeiras vermelhas (cauda equina, trauma grave, febre, história de câncer, déficit motor progressivo).',
    s: `Paciente relata dor em região lombar baixa há [___] dias, de início após [esforço físico / postura mantida / insidioso], que piora com movimentação/flexão e melhora ao repouso relativo.
Nega irradiação abaixo do joelho, parestesias em membros inferiores, fraqueza muscular, alterações esfincterianas (retenção ou incontinência urinária/fecal) ou anestesia em sela.
Nega febre, perda ponderal inexplicada, trauma de alta energia ou história prévia de neoplasia.`,
    o: `Bom estado geral, deambulando sem claudicação significativa.
Inspeção da coluna lombar: Sem desvios estruturais agudos ou lesões cutâneas.
Palpação: Contratura e dor à palpação de musculatura paravertebral lombar bilateral, sem dor pontual intensa sobre processos espinhosos.
Exame Neurológico MMII: Força muscular preservada (grau 5/5 em L4, L5 e S1), reflexos patelar e aquileu simétricos, sensibilidade tátil preservada, Teste de Lasègue negativo bilateralmente.`,
    a: `Lombalgia Aguda Mecânica Inespecífica (CIAP-2: L03 | CID-10: M54.5), sem bandeiras vermelhas ou sinais de radiculopatia compressiva.`,
    p: `1. Prescrita analgesia escalonada por curto período (Dipirona/Paracetamol ± AINE por 3–5 dias se ausência de contraindicações renais/gástricas).
2. Orientado manter atividades leves toleradas, evitando repouso absoluto prolongado no leito; aplicação de calor local 20 min 2–3x/dia.
3. Explicado caráter benigno e autolimitado (melhora esperada em 2–4 semanas), sem necessidade de radiografia ou RNM neste momento.
4. Orientados sinais de alarme para retorno imediato (perda de força nos pés/pernas, dormência perineal ou alteração urinária/intestinal).`
  }
];

function formatarDataHoje() {
  const agora = new Date();
  const dd = String(agora.getDate()).padStart(2, '0');
  const mm = String(agora.getMonth() + 1).padStart(2, '0');
  const yyyy = agora.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export class EvolucaoSoap {
  constructor(container, opcoes = {}) {
    this.container = container;
    this.prescritor = opcoes.prescritor || null;
    this.onToast = typeof opcoes.onToast === 'function' ? opcoes.onToast : () => {};

    const inicial = MODELOS_SOAP_APS[0];
    this.state = {
      modeloId: inicial.id,
      dataAtendimento: formatarDataHoje(),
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
      p: inicial.p
    };

    if (this.container) {
      this.#bindEventos();
      this.render();
    }
  }

  #calcularImc() {
    const peso = parseFloat(String(this.state.vitals.peso).replace(',', '.'));
    let alt = parseFloat(String(this.state.vitals.altura).replace(',', '.'));
    if (!peso || !alt || peso <= 0 || alt <= 0) return null;
    if (alt > 3) alt = alt / 100;
    const imc = peso / (alt * alt);
    if (!Number.isFinite(imc) || imc < 5 || imc > 120) return null;

    let classif = 'Eutrofia';
    if (imc < 18.5) classif = 'Baixo peso';
    else if (imc < 25) classif = 'Eutrofia';
    else if (imc < 30) classif = 'Sobrepeso';
    else if (imc < 35) classif = 'Obesidade Grau I';
    else if (imc < 40) classif = 'Obesidade Grau II';
    else classif = 'Obesidade Grau III';

    return { valor: imc.toFixed(1), classif, alturaM: alt.toFixed(2) };
  }

  #formatarLinhaSinaisVitais() {
    const v = this.state.vitals;
    const partes = [];
    if (v.pa.trim()) partes.push(`PA: ${v.pa.trim()} mmHg`);
    if (v.fc.trim()) partes.push(`FC: ${v.fc.trim()} bpm`);
    if (v.fr.trim()) partes.push(`FR: ${v.fr.trim()} irpm`);
    if (v.spo2.trim()) partes.push(`SpO2: ${v.spo2.trim()}%`);
    if (v.tax.trim()) partes.push(`Tax: ${v.tax.trim()} °C`);
    if (v.hgt.trim()) partes.push(`HGT: ${v.hgt.trim()} mg/dL`);

    const imcObj = this.#calcularImc();
    if (v.peso.trim()) partes.push(`Peso: ${v.peso.trim()} kg`);
    if (imcObj) {
      partes.push(`Alt: ${imcObj.alturaM} m`);
      partes.push(`IMC: ${imcObj.valor} kg/m² (${imcObj.classif})`);
    } else if (v.altura.trim()) {
      partes.push(`Alt: ${v.altura.trim()}`);
    }

    if (!partes.length) return '';
    return `Sinais Vitais / Antropometria: ${partes.join(' | ')}`;
  }

  #gerarTextoSoapCompleto() {
    const modelo = MODELOS_SOAP_APS.find((m) => m.id === this.state.modeloId) || MODELOS_SOAP_APS[0];
    const linhaVitals = this.#formatarLinhaSinaisVitais();
    const blocoO = linhaVitals ? `${linhaVitals}\n${this.state.o.trim()}` : this.state.o.trim();

    return `EVOLUÇÃO CLÍNICA — ATENÇÃO PRIMÁRIA À SAÚDE (e-SUS PEC)
Data: ${this.state.dataAtendimento || formatarDataHoje()} • Modalidade: ${this.state.tipoAtendimento}
Motivo / Linha de Cuidado: ${modelo.titulo}

S (SUBJETIVO):
${this.state.s.trim()}

O (OBJETIVO):
${blocoO}

A (AVALIAÇÃO):
${this.state.a.trim()}

P (PLANO):
${this.state.p.trim()}`;
  }

  #importarPrescricaoAtual() {
    if (!this.prescritor) {
      this.onToast('Prescritor não disponível no momento.');
      return;
    }

    const itens = Array.isArray(this.prescritor.itens)
      ? this.prescritor.itens
      : typeof this.prescritor.getItens === 'function'
        ? this.prescritor.getItens()
        : [];

    if (!itens.length) {
      this.onToast('Nenhum medicamento ativo no Prescritor e-SUS para importar.');
      return;
    }

    const linhasMeds = itens
      .map((item, idx) => {
        const med = item.med || item;
        const nome = med.nome || 'Medicamento';
        const conc = med.concentracao ? ` ${med.concentracao}` : '';
        const forma = med.forma ? ` (${med.forma})` : '';
        const poso = item.posologia || med.posologiaAdulto || '';
        const dur = item.duracao ? ` — ${item.duracao}` : '';
        return `   ${idx + 1}) ${nome}${conc}${forma}: ${poso}${dur}`;
      })
      .join('\n');

    const blocoImportado = `\nPrescrição Emitida no Atendimento:\n${linhasMeds}`;
    if (!this.state.p.includes('Prescrição Emitida no Atendimento:')) {
      this.state.p = `${this.state.p.trim()}\n${blocoImportado}`;
    } else {
      this.state.p = this.state.p.replace(
        /\nPrescrição Emitida no Atendimento:[\s\S]*$/,
        blocoImportado
      );
    }

    this.render();
    this.onToast(`${itens.length} medicamento(s) importado(s) para o Plano (P)!`);
  }

  render() {
    if (!this.container) return;

    const modelo = MODELOS_SOAP_APS.find((m) => m.id === this.state.modeloId) || MODELOS_SOAP_APS[0];
    const imcObj = this.#calcularImc();
    const textoConsolidado = this.#gerarTextoSoapCompleto();

    this.container.innerHTML = `
      <div class="soap-shell">
        <div class="card calc-nav-card">
          <div class="calc-nav-head">
            <div>
              <h2 class="rx-title">Evolução Clínica SOAP & Integrador e-SUS PEC</h2>
              <p class="rx-sub">Estruture Subjetivo, Objetivo, Avaliação e Plano com sinais vitais automáticos e importação da prescrição.</p>
            </div>
            <div style="display:flex; gap:0.45rem; flex-wrap:wrap;">
              <button type="button" class="btn btn--sm btn--outline" data-soap-import-rx>
                + Importar Prescrição e-SUS para o Plano
              </button>
              <button type="button" class="btn btn--sm btn--outline" data-soap-reset>
                Restaurar Modelo
              </button>
              <button type="button" class="btn btn--sm btn--primary" data-soap-copy>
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
          </div>

          <div class="doc-req-box" style="margin-top:0.65rem;">
            <strong>Ponto de Segurança Clínica (${escapeHtml(modelo.ciap2)} • ${escapeHtml(modelo.cid10)}):</strong>
            ${escapeHtml(modelo.alertas)}
          </div>
        </div>

        <!-- BARRA DE SINAIS VITAIS & ANTROPOMETRIA -->
        <div class="card" style="margin-top:0.85rem;">
          <div class="doc-editor-head">
            <strong>Sinais Vitais & Antropometria (injetados automaticamente no Objetivo)</strong>
            ${
              imcObj
                ? `<span class="ubs-badge ubs-badge--remume">IMC: ${escapeHtml(imcObj.valor)} kg/m² • ${escapeHtml(imcObj.classif)}</span>`
                : `<span class="helper-text">Preencha Peso e Altura para cálculo automático do IMC</span>`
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
              <input type="text" class="input" data-soap-vital="tax" placeholder="36,5" value="${escapeHtml(this.state.vitals.tax)}" />
            </label>
            <label class="rx-field">
              <span>Peso (kg)</span>
              <input type="text" class="input" data-soap-vital="peso" placeholder="72.5" value="${escapeHtml(this.state.vitals.peso)}" />
            </label>
            <label class="rx-field">
              <span>Altura (m ou cm)</span>
              <input type="text" class="input" data-soap-vital="altura" placeholder="1.70" value="${escapeHtml(this.state.vitals.altura)}" />
            </label>
            <label class="rx-field">
              <span>HGT (mg/dL)</span>
              <input type="text" class="input" data-soap-vital="hgt" placeholder="98" value="${escapeHtml(this.state.vitals.hgt)}" />
            </label>
          </div>
        </div>

        <!-- EDITOR SOAP + PRÉ-VISUALIZAÇÃO e-SUS PEC -->
        <div class="doc-grid">
          <div class="card doc-side-card">
            <h3 class="calc-card-title">Blocos Clínicos SOAP</h3>
            <p class="calc-card-sub">Edite cada seção abaixo; o texto consolidado ao lado atualiza em tempo real.</p>

            <label class="rx-field" style="margin-top:0.5rem;">
              <span><strong>S</strong> — Subjetivo (Queixa, HDA, Adesão, Hábitos)</span>
              <textarea class="input" rows="4" data-soap-sec="s">${escapeHtml(this.state.s)}</textarea>
            </label>

            <label class="rx-field" style="margin-top:0.55rem;">
              <span><strong>O</strong> — Objetivo (Exame Físico Direcionado)</span>
              <textarea class="input" rows="4" data-soap-sec="o">${escapeHtml(this.state.o)}</textarea>
            </label>

            <label class="rx-field" style="margin-top:0.55rem;">
              <span><strong>A</strong> — Avaliação (Hipóteses, CIAP-2 / CID-10)</span>
              <textarea class="input" rows="2" data-soap-sec="a">${escapeHtml(this.state.a)}</textarea>
            </label>

            <label class="rx-field" style="margin-top:0.55rem;">
              <span><strong>P</strong> — Plano (Conduta, Prescrição, Exames, Retorno)</span>
              <textarea class="input" rows="5" data-soap-sec="p">${escapeHtml(this.state.p)}</textarea>
            </label>
          </div>

          <div class="card doc-editor-card">
            <div class="doc-editor-head">
              <strong>Prontuário Consolidado (Pronto para Colar no e-SUS PEC)</strong>
              <div style="display:flex; gap:0.4rem;">
                <button type="button" class="btn btn--sm btn--outline" data-soap-clear-vitals>Limpar Sinais Vitais</button>
                <button type="button" class="btn btn--sm btn--primary" data-soap-copy>Copiar Tudo</button>
              </div>
            </div>
            <textarea id="soap-preview-final" class="input rx-preview-textarea" rows="22" readonly>${escapeHtml(textoConsolidado)}</textarea>
          </div>
        </div>
      </div>
    `;
  }

  #atualizarPreview() {
    const prev = this.container.querySelector('#soap-preview-final');
    if (prev) {
      prev.value = this.#gerarTextoSoapCompleto();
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

      if (e.target.closest('[data-soap-reset]')) {
        const modelo = MODELOS_SOAP_APS.find((m) => m.id === this.state.modeloId) || MODELOS_SOAP_APS[0];
        this.state.s = modelo.s;
        this.state.o = modelo.o;
        this.state.a = modelo.a;
        this.state.p = modelo.p;
        this.render();
        this.onToast('Modelo SOAP restaurado.');
        return;
      }

      if (e.target.closest('[data-soap-clear-vitals]')) {
        this.state.vitals = { pa: '', fc: '', fr: '', spo2: '', tax: '', peso: '', altura: '', hgt: '' };
        this.render();
        return;
      }

      const copyBtn = e.target.closest('[data-soap-copy]');
      if (copyBtn) {
        const texto = this.#gerarTextoSoapCompleto();
        const orig = copyBtn.textContent.trim();
        copiarTexto(texto).then(() => {
          copyBtn.textContent = '✓ Copiado!';
          this.onToast('Evolução SOAP copiada para a área de transferência!');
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
        this.render();
        return;
      }

      if (e.target.matches('[data-soap-modalidade]')) {
        this.state.tipoAtendimento = e.target.value;
        this.#atualizarPreview();
      }
    });

    this.container.addEventListener('input', (e) => {
      if (e.target.matches('[data-soap-data]')) {
        this.state.dataAtendimento = e.target.value;
        this.#atualizarPreview();
        return;
      }

      const vitalKey = e.target.dataset?.soapVital;
      if (vitalKey && vitalKey in this.state.vitals) {
        this.state.vitals[vitalKey] = e.target.value;
        this.#atualizarPreview();
        if (vitalKey === 'peso' || vitalKey === 'altura') {
          const imcObj = this.#calcularImc();
          const badge = this.container.querySelector('.soap-shell .ubs-badge--remume, .soap-shell .helper-text');
          if (badge) {
            if (imcObj) {
              badge.className = 'ubs-badge ubs-badge--remume';
              badge.textContent = `IMC: ${imcObj.valor} kg/m² • ${imcObj.classif}`;
            } else {
              badge.className = 'helper-text';
              badge.textContent = 'Preencha Peso e Altura para cálculo automático do IMC';
            }
          }
        }
        return;
      }

      const secKey = e.target.dataset?.soapSec;
      if (secKey && ['s', 'o', 'a', 'p'].includes(secKey)) {
        this.state[secKey] = e.target.value;
        this.#atualizarPreview();
      }
    });
  }
}

export default EvolucaoSoap;