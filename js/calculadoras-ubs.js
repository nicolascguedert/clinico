/**
 * js/calculadoras-ubs.js
 * Calculadoras Clínicas Beira-Leito & Integração com Prescritor e-SUS (v2.6.0 - Fase 6)
 */

function escapeHtml(texto = '') {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function calcularCkdEpi2021(creatinina, idade, sexo = 'F') {
  const cr = Number(creatinina);
  const id = Number(idade);
  if (!Number.isFinite(cr) || cr <= 0 || !Number.isFinite(id) || id < 18) {
    return null;
  }

  const isFem = sexo === 'F';
  const kappa = isFem ? 0.7 : 0.9;
  const alpha = isFem ? -0.241 : -0.302;
  const multSexo = isFem ? 1.012 : 1.0;

  const ratio = cr / kappa;
  const tfg =
    142 *
    Math.pow(Math.min(ratio, 1), alpha) *
    Math.pow(Math.max(ratio, 1), -1.2) *
    Math.pow(0.9938, id) *
    multSexo;

  const valor = Math.round(tfg * 10) / 10;

  let estagio = 'G1';
  let descricao = 'Função renal normal ou elevada (>= 90 mL/min/1,73m²)';
  let severidade = 'ok';
  let condutas = [
    'Sem necessidade de ajuste renal para antimicrobianos ou hipoglicemiantes habituais.',
    'Manter rastreamento anual de albuminúria (RAC) se hipertenso ou diabético.'
  ];

  if (valor < 15) {
    estagio = 'G5';
    descricao = 'Falência renal (< 15 mL/min/1,73m²) — Encaminhar urgente à Nefrologia';
    severidade = 'danger';
    condutas = [
      'CONTRAINDICADOS: Metformina, Nitrofurantoína, AINEs, Espironolactona e Alendronato.',
      'Ajustar antibióticos renais (ex.: Amoxicilina 250–500 mg 24/24h; Ciprofloxacino 250–500 mg 12/12h).',
      'Encaminhar para avaliação nefrológica e preparo de terapia renal substitutiva.'
    ];
  } else if (valor < 30) {
    estagio = 'G4';
    descricao = 'Redução grave da TFG (15–29 mL/min/1,73m²) — Acompanhamento conjunto Nefrologia';
    severidade = 'danger';
    condutas = [
      'CONTRAINDICADOS: Metformina, Nitrofurantoína, AINEs e Espironolactona (risco de hipercalemia/acidose lática).',
      'Amoxicilina: ajustar para 250–500 mg de 12/12h; Atenolol: reduzir 50% (máx. 25–50 mg/dia).',
      'Monitorar K+, creatinina, bicarbonato, Hb e encaminhar à Nefrologia (SISREG).'
    ];
  } else if (valor < 45) {
    estagio = 'G3b';
    descricao = 'Redução moderada a grave da TFG (30–44 mL/min/1,73m²)';
    severidade = 'warn';
    condutas = [
      'Metformina: reduzir dose máxima para 1.000 mg/dia e monitorar TFG a cada 3–6 meses.',
      'Evitar AINEs sistêmicos; preferir paracetamol ou dipirona.',
      'Priorizar IECA ou BRA se albuminúria presente, dosando K+ e Cr em 14 dias.'
    ];
  } else if (valor < 60) {
    estagio = 'G3a';
    descricao = 'Redução discreta a moderada da TFG (45–59 mL/min/1,73m²)';
    severidade = 'warn';
    condutas = [
      'Metformina permitida até 2.000 mg/dia com monitoramento semestral da função renal.',
      'Evitar AINEs crônicos; estratificar risco cardiovascular como ALTO risco.'
    ];
  } else if (valor < 90) {
    estagio = 'G2';
    descricao = 'Redução discreta da TFG (60–89 mL/min/1,73m²)';
    severidade = 'ok';
    condutas = [
      'Considerar DRC apenas se houver marcador de dano renal (albuminúria >= 30 mg/g ou alteração estrutural).'
    ];
  }

  return {
    tfg: valor,
    estagio,
    descricao,
    severidade,
    condutas,
    flagClCrMenor30: valor < 30,
    flagIdoso: id >= 65
  };
}

export function calcularCockcroftGault(creatinina, idade, sexo = 'F', pesoKg = null) {
  const cr = Number(creatinina);
  const id = Number(idade);
  const peso = Number(pesoKg);
  if (!Number.isFinite(cr) || cr <= 0 || !Number.isFinite(id) || id < 18 || !Number.isFinite(peso) || peso <= 0) {
    return null;
  }
  let clcr = ((140 - id) * peso) / (72 * cr);
  if (sexo === 'F') clcr *= 0.85;
  return Math.round(clcr * 10) / 10;
}

export const PROTOCOLOS_PEDIATRICOS_UBS = [
  {
    id: 'amoxicilina-padrao',
    medicamentoId: 'amoxicilina-susp',
    nome: 'Amoxicilina 250 mg/5 mL',
    ativo: 'amoxicilina',
    concentracao: '250 mg/5 mL (50 mg/mL)',
    forma: 'Suspensão oral',
    via: 'Oral',
    doseMgKgDia: 50,
    tomadasDia: 3,
    intervaloTexto: 'de 8 em 8 horas',
    maxMgDia: 1500,
    duracaoPadrao: '7 dias',
    quantidadePadrao: '01 a 02 frascos (150 mL)',
    orientacao: 'Agitar bem antes de usar. Conservar em geladeira após reconstituição e descartar sobras após 14 dias.',
    remumeN: 15
  },
  {
    id: 'amoxicilina-dobrada',
    medicamentoId: 'amoxicilina-susp',
    nome: 'Amoxicilina 250 mg/5 mL (Dose Dobrada — OMA/PAC)',
    ativo: 'amoxicilina',
    concentracao: '250 mg/5 mL (50 mg/mL)',
    forma: 'Suspensão oral',
    via: 'Oral',
    doseMgKgDia: 90,
    tomadasDia: 2,
    intervaloTexto: 'de 12 em 12 horas',
    maxMgDia: 3000,
    duracaoPadrao: '7 a 10 dias',
    quantidadePadrao: '02 frascos (150 mL)',
    orientacao: 'Esquema de alta dose para Otite Média Aguda ou Pneumonia Comunitária. Agitar antes de administrar.',
    remumeN: 15
  },
  {
    id: 'amox-clav',
    medicamentoId: 'amoxicilina-clavulanato-susp',
    nome: 'Amoxicilina + Clavulanato 250 + 62,5 mg/5 mL',
    ativo: 'amoxicilina + clavulanato',
    concentracao: '250 + 62,5 mg/5 mL',
    forma: 'Suspensão oral',
    via: 'Oral',
    doseMgKgDia: 45,
    tomadasDia: 2,
    intervaloTexto: 'de 12 em 12 horas',
    maxMgDia: 1750,
    duracaoPadrao: '7 a 10 dias',
    quantidadePadrao: '01 a 02 frascos',
    orientacao: 'Administrar no início das refeições para reduzir intolerância gastrointestinal e diarreia.',
    remumeN: 14
  },
  {
    id: 'azitromicina-ped',
    medicamentoId: 'azitromicina-susp',
    nome: 'Azitromicina 200 mg/5 mL (40 mg/mL)',
    ativo: 'azitromicina',
    concentracao: '200 mg/5 mL',
    forma: 'Suspensão oral',
    via: 'Oral',
    doseMgKgDia: 10,
    tomadasDia: 1,
    intervaloTexto: '1 vez ao dia',
    maxMgDia: 500,
    duracaoPadrao: '3 a 5 dias',
    quantidadePadrao: '01 frasco',
    orientacao: 'Administrar 1 vez ao dia, sempre no mesmo horário, por 3 a 5 dias conforme foco infeccioso.',
    remumeN: 21
  },
  {
    id: 'cefalexina-ped',
    medicamentoId: 'cefalexina-susp',
    nome: 'Cefalexina 250 mg/5 mL (50 mg/mL)',
    ativo: 'cefalexina',
    concentracao: '250 mg/5 mL',
    forma: 'Suspensão oral',
    via: 'Oral',
    doseMgKgDia: 50,
    tomadasDia: 4,
    intervaloTexto: 'de 6 em 6 horas',
    maxMgDia: 2000,
    duracaoPadrao: '7 dias',
    quantidadePadrao: '01 a 02 frascos',
    orientacao: 'Agitar antes de cada tomada e manter refrigerado após reconstituição.',
    remumeN: 30
  },
  {
    id: 'smx-tmp-ped',
    medicamentoId: 'sulfametoxazol-trimetoprima-susp',
    nome: 'Sulfametoxazol + Trimetoprima 200 + 40 mg/5 mL',
    ativo: 'sulfametoxazol + trimetoprima',
    concentracao: '200 + 40 mg/5 mL',
    forma: 'Suspensão oral',
    via: 'Oral',
    doseMgKgDia: 40,
    tomadasDia: 2,
    intervaloTexto: 'de 12 em 12 horas',
    maxMgDia: 1600,
    duracaoPadrao: '5 a 7 dias',
    quantidadePadrao: '01 frasco (100 mL)',
    orientacao: 'Cálculo baseado em 40 mg/kg/dia de sulfametoxazol (8 mg/kg/dia de trimetoprima). Manter boa hidratação.',
    remumeN: 123
  },
  {
    id: 'dipirona-gotas',
    medicamentoId: 'dipirona-gotas',
    nome: 'Dipirona Sódica 500 mg/mL (Gotas)',
    ativo: 'dipirona',
    concentracao: '500 mg/mL (25 mg/gota)',
    forma: 'Solução oral (gotas)',
    via: 'Oral',
    isGotas: true,
    doseMgKgDose: 15,
    mgPorGota: 25,
    maxGotasDose: 40,
    intervaloTexto: 'até de 6 em 6 horas se dor ou febre >= 37,8 °C',
    duracaoPadrao: 'Se necessário (até 3 dias)',
    quantidadePadrao: '01 frasco (10 mL)',
    orientacao: 'Não exceder 4 tomadas em 24 horas. Procurar reavaliação se persistência de febre > 48–72h.',
    remumeN: 44
  },
  {
    id: 'paracetamol-gotas',
    medicamentoId: 'paracetamol-gotas',
    nome: 'Paracetamol 200 mg/mL (Gotas)',
    ativo: 'paracetamol',
    concentracao: '200 mg/mL (10 mg/gota)',
    forma: 'Solução oral (gotas)',
    via: 'Oral',
    isGotas: true,
    doseMgKgDose: 12.5,
    mgPorGota: 10,
    maxGotasDose: 75,
    intervaloTexto: 'de 6 em 6 horas se dor ou febre (máx. 5 doses/dia)',
    duracaoPadrao: 'Se necessário',
    quantidadePadrao: '01 frasco (15 mL)',
    orientacao: 'Atenção ao risco de hepatotoxicidade: respeitar intervalo mínimo de 4–6h e não associar outros produtos com paracetamol.',
    remumeN: 108
  },
  {
    id: 'ibuprofeno-gotas',
    medicamentoId: 'ibuprofeno-gotas',
    nome: 'Ibuprofeno 50 mg/mL (Gotas)',
    ativo: 'ibuprofeno',
    concentracao: '50 mg/mL (5 mg/gota)',
    forma: 'Suspensão oral (gotas)',
    via: 'Oral',
    isGotas: true,
    doseMgKgDose: 7.5,
    mgPorGota: 5,
    maxGotasDose: 80,
    intervaloTexto: 'de 8 em 8 horas se dor ou febre',
    duracaoPadrao: 'Até 3 dias',
    quantidadePadrao: '01 frasco (30 mL)',
    orientacao: 'Evitar em lactentes < 6 meses, suspeita de dengue/arbovirose ou desidratação.',
    remumeN: 59
  },
  {
    id: 'prednisolona-sol',
    medicamentoId: 'prednisolona-sol',
    nome: 'Prednisolona 3 mg/mL (Solução Oral)',
    ativo: 'prednisolona',
    concentracao: '3 mg/mL',
    forma: 'Solução oral',
    via: 'Oral',
    doseMgKgDia: 1.5,
    tomadasDia: 1,
    intervaloTexto: '1 vez ao dia (pela manhã)',
    maxMgDia: 60,
    duracaoPadrao: '3 a 5 dias',
    quantidadePadrao: '01 frasco (60 mL)',
    orientacao: 'Administrar preferencialmente pela manhã após alimentação. Cursos <= 5 dias não exigem desmame.',
    remumeN: 113
  }
];

export function calcularDosePediatrica(pesoKg, protocoloId) {
  const peso = Number(pesoKg);
  const proto = PROTOCOLOS_PEDIATRICOS_UBS.find((p) => p.id === protocoloId);
  if (!proto || !Number.isFinite(peso) || peso <= 0 || peso > 120) {
    return null;
  }

  if (proto.isGotas) {
    const mgTeorico = peso * proto.doseMgKgDose;
    const gotasBruto = Math.round(mgTeorico / proto.mgPorGota);
    const limitadoTeto = gotasBruto > proto.maxGotasDose;
    const gotasFinal = Math.min(gotasBruto, proto.maxGotasDose);
    const mgFinal = Math.round(gotasFinal * proto.mgPorGota);
    const posologiaFormatada = `Dar ${gotasFinal} gota(s) (${mgFinal} mg) por via oral, ${proto.intervaloTexto}.`;

    return {
      proto,
      peso,
      gotasDose: gotasFinal,
      mgDose: mgFinal,
      limitadoTeto,
      posologiaFormatada
    };
  }

  const mgDiaBruto = peso * proto.doseMgKgDia;
  const limitadoTeto = mgDiaBruto > proto.maxMgDia;
  const mgDiaFinal = Math.min(mgDiaBruto, proto.maxMgDia);
  const mgDose = Math.round((mgDiaFinal / proto.tomadasDia) * 10) / 10;

  let mgPorMl = 50;
  const match5ml = proto.concentracao.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*5\s*mL/i);
  const match1ml = proto.concentracao.match(/(\d+(?:[.,]\d+)?)\s*mg\s*\/\s*mL/i);
  if (match5ml) {
    mgPorMl = parseFloat(match5ml[1].replace(',', '.')) / 5;
  } else if (match1ml) {
    mgPorMl = parseFloat(match1ml[1].replace(',', '.'));
  }

  const mlBruto = mgDose / mgPorMl;
  const mlDose = Math.max(0.5, Math.round(mlBruto * 2) / 2);
  const posologiaFormatada = `Dar ${mlDose.toString().replace('.', ',')} mL (${Math.round(mlDose * mgPorMl)} mg) por via oral, ${proto.intervaloTexto}, por ${proto.duracaoPadrao}.`;

  return {
    proto,
    peso,
    mlDose,
    mgDose: Math.round(mlDose * mgPorMl),
    mgDia: Math.round(mlDose * mgPorMl * proto.tomadasDia),
    limitadoTeto,
    posologiaFormatada
  };
}

export function calcularCha2ds2Vasc(fatores = {}) {
  let pontos = 0;
  if (fatores.ic) pontos += 1;
  if (fatores.has) pontos += 1;
  if (fatores.idade75) pontos += 2;
  else if (fatores.idade65a74) pontos += 1;
  if (fatores.dm) pontos += 1;
  if (fatores.avcAit) pontos += 2;
  if (fatores.vascular) pontos += 1;
  if (fatores.sexoFeminino) pontos += 1;

  const tabelaRiscoAnual = [
    '0,2%',
    '0,6%',
    '2,2%',
    '3,2%',
    '4,8%',
    '7,2%',
    '9,7%',
    '11,2%',
    '10,8%',
    '12,2%'
  ];
  const riscoAvcAno = tabelaRiscoAnual[Math.min(pontos, 9)];

  const isFem = Boolean(fatores.sexoFeminino);
  let recomendacao = '';
  let severidade = 'ok';

  if ((!isFem && pontos >= 2) || (isFem && pontos >= 3)) {
    severidade = 'danger';
    recomendacao =
      'ANTICOAGULAÇÃO ORAL INDICADA (Classe I): Preferir DOAC (apixabana/rivaroxabana via CEAF/protocolo) ou Varfarina (REMUME, meta INR 2,0–3,0). Evitar antiagregação isolada como substituta.';
  } else if ((!isFem && pontos === 1) || (isFem && pontos === 2)) {
    severidade = 'warn';
    recomendacao =
      'CONSIDERAR ANTICOAGULAÇÃO ORAL (Classe IIa): Avaliar risco hemorrágico (HAS-BLED) e preferência do paciente para iniciar anticoagulante oral.';
  } else {
    severidade = 'ok';
    recomendacao =
      'BAIXO RISCO TROMBOEMBÓLICO: Não há indicação de terapia antitrombótica (nem anticoagulante, nem AAS). Reavaliar fatores de risco anualmente.';
  }

  return {
    pontos,
    riscoAvcAno,
    recomendacao,
    severidade
  };
}

export function calcularRiscoCardiovascularAps(dados = {}) {
  const idade = Number(dados.idade);
  const pas = Number(dados.pas);
  const ct = Number(dados.colesterolTotal);
  const hdl = Number(dados.hdl);
  const isFem = dados.sexo === 'F';

  // Prevenção secundária, DM e DRC classificam o risco sem precisar dos números;
  // nos demais casos, sem dados completos NÃO se conclui "baixo risco".
  const classificaSemNumeros =
    dados.doencaAterosclerotica || dados.drcTfgMenor60 || dados.diabetes;
  const dadosCompletos =
    (dados.sexo === 'M' || dados.sexo === 'F') &&
    idade > 0 && pas > 0 && ct > 0 && hdl > 0;

  if (!classificaSemNumeros && !dadosCompletos) {
    return {
      categoria: 'DADOS INCOMPLETOS',
      severidade: 'info',
      metaLdl: '—',
      metaPa: '—',
      conduta:
        'Informe sexo, idade, PAS, colesterol total e HDL-c do paciente (ou marque doença aterosclerótica, diabetes ou DRC) para estratificar o risco.'
    };
  }

  if (dados.doencaAterosclerotica) {
    return {
      categoria: 'MUITO ALTO RISCO',
      severidade: 'danger',
      metaLdl: '< 50 mg/dL (e redução >= 50% do basal)',
      metaPa: '< 130 x 80 mmHg (se tolerado)',
      conduta:
        'Prevenção secundária obrigatória: Estatina de alta potência (Atorvastatina 40–80 mg ou Sinvastatina 40 mg se única disponível na REMUME) + AAS 100 mg/dia + IECA/BRA.'
    };
  }

  if (dados.drcTfgMenor60 || dados.diabetes) {
    return {
      categoria: 'ALTO RISCO',
      severidade: 'danger',
      metaLdl: '< 70 mg/dL (ou < 50 mg/dL se DM + lesão de órgão-alvo)',
      metaPa: '< 130 x 80 mmHg',
      conduta:
        'Indicação formal de Estatina (Sinvastatina 20–40 mg/dia à noite ou Atorvastatina) + controle glicêmico/pressórico rigoroso com IECA ou BRA.'
    };
  }

  let score = 0;
  if (idade >= 70) score += 6;
  else if (idade >= 60) score += 4;
  else if (idade >= 50) score += 2;
  else if (idade >= 40) score += 1;

  if (!isFem) score += 2;
  if (dados.tabagismo) score += 3;

  if (pas >= 160) score += 3;
  else if (pas >= 140) score += 2;
  else if (pas >= 130) score += 1;

  if (ct >= 240) score += 2;
  else if (ct >= 200) score += 1;

  if (hdl < 40) score += 2;
  else if (hdl >= 60) score -= 1;

  if (score >= 9) {
    return {
      categoria: 'ALTO RISCO (> 20% em 10 anos)',
      severidade: 'danger',
      metaLdl: '< 70 mg/dL',
      metaPa: '< 130 x 80 mmHg',
      conduta:
        'Iniciar Estatina (Sinvastatina 20–40 mg/dia) associada a medidas não farmacológicas intensivas e controle pressórico.'
    };
  }

  if (score >= 5) {
    return {
      categoria: 'RISCO INTERMEDIÁRIO (10% a 20% em 10 anos)',
      severidade: 'warn',
      metaLdl: '< 100 mg/dL',
      metaPa: '< 140 x 90 mmHg (ou < 130 x 80 mmHg se HAS)',
      conduta:
        'Considerar Estatina em dose moderada (Sinvastatina 20 mg/dia) se LDL >= 100–130 mg/dL ou presença de fatores agravantes (história familiar precoce, obesidade abdominal, HbA1c alterada).'
    };
  }

  return {
    categoria: 'BAIXO RISCO (< 10% em 10 anos)',
    severidade: 'ok',
    metaLdl: '< 130 mg/dL',
    metaPa: '< 140 x 90 mmHg',
    conduta:
      'Priorizar mudança de estilo de vida (atividade física >= 150 min/sem, dieta cardioprotetora, cessação do tabagismo) e reavaliar em 1 a 2 anos.'
  };
}

export class CalculadorasUbs {
  constructor(container, options = {}) {
    this.container = container;
    this.prescritor = options.prescritor || null;
    this.onNavigateTab = typeof options.onNavigateTab === 'function' ? options.onNavigateTab : null;

    this.subAbaAtiva = 'renal';

    // Estado inicial VAZIO de propósito: nenhuma calculadora deve exibir resultado
    // de "paciente de exemplo". O profissional preenche os dados do paciente real.
    this.state = {
      renal: { creatinina: '', idade: '', sexo: '', peso: '' },
      ped: { peso: '', protocoloId: 'amoxicilina-padrao' },
      cha2: {
        ic: false,
        has: false,
        idade75: false,
        idade65a74: false,
        dm: false,
        avcAit: false,
        vascular: false,
        sexoFeminino: false
      },
      rcv: {
        sexo: '',
        idade: '',
        pas: '',
        colesterolTotal: '',
        hdl: '',
        tabagismo: false,
        diabetes: false,
        drcTfgMenor60: false,
        doencaAterosclerotica: false
      }
    };

    if (this.container) {
      this.#bindEventos();
      this.render();
    }
  }

  setPrescritor(prescritor) {
    this.prescritor = prescritor;
  }

  #sincronizarPerfilNoPrescritor(flags = {}) {
    if (!this.prescritor) return false;
    if (typeof this.prescritor.aplicarPerfilClinico === 'function') {
      this.prescritor.aplicarPerfilClinico(flags);
      return true;
    }
    if (this.prescritor.contexto) {
      Object.assign(this.prescritor.contexto, flags);
      if (typeof this.prescritor.render === 'function') {
        this.prescritor.render();
      }
      return true;
    }
    return false;
  }

  #enviarItemAoPrescritor(itemPayload) {
    if (!this.prescritor || typeof this.prescritor.adicionarMedicamento !== 'function') {
      return false;
    }
    this.prescritor.adicionarMedicamento(itemPayload);
    if (this.onNavigateTab) {
      this.onNavigateTab('prescritor');
    }
    return true;
  }

  #renderAbaRenal() {
    const { creatinina, idade, sexo, peso } = this.state.renal;
    const sexoValido = sexo === 'F' || sexo === 'M';
    const res = sexoValido ? calcularCkdEpi2021(creatinina, idade, sexo) : null;
    const clcr = sexoValido ? calcularCockcroftGault(creatinina, idade, sexo, peso) : null;

    return `
      <div class="calc-grid">
        <div class="card calc-form-card">
          <h3 class="calc-card-title">TFG Estimada — CKD-EPI 2021 (Sem Raça) & Cockcroft-Gault</h3>
          <p class="calc-card-sub">Estadiamento KDIGO e detecção automática de ajuste renal/geriátrico para o Prescritor e-SUS.</p>

          <div class="calc-fields-row">
            <label class="rx-field">
              <span>Creatinina Sérica (mg/dL)</span>
              <input type="number" step="0.01" min="0.1" max="25" class="input" data-calc-model="renal.creatinina" value="${escapeHtml(creatinina)}" />
            </label>
            <label class="rx-field">
              <span>Idade (anos, >= 18)</span>
              <input type="number" step="1" min="18" max="120" class="input" data-calc-model="renal.idade" value="${escapeHtml(idade)}" />
            </label>
            <label class="rx-field">
              <span>Sexo Biológico</span>
              <select class="input" data-calc-model="renal.sexo">
                <option value="" ${!sexo ? 'selected' : ''}>Selecione…</option>
                <option value="F" ${sexo === 'F' ? 'selected' : ''}>Feminino</option>
                <option value="M" ${sexo === 'M' ? 'selected' : ''}>Masculino</option>
              </select>
            </label>
            <label class="rx-field">
              <span>Peso (kg — p/ Cockcroft-Gault)</span>
              <input type="number" step="0.5" min="20" max="250" class="input" data-calc-model="renal.peso" value="${escapeHtml(peso)}" />
            </label>
          </div>
        </div>

        <div class="card calc-result-card calc-result-card--${res ? res.severidade : 'ok'}">
          ${
            res
              ? `
                <div class="calc-kpi-row">
                  <div class="calc-kpi">
                    <span class="calc-kpi__label">TFG CKD-EPI 2021</span>
                    <strong class="calc-kpi__val">${res.tfg.toString().replace('.', ',')} <small>mL/min/1,73m²</small></strong>
                    <span class="ubs-badge ubs-badge--remume">Estágio KDIGO ${res.estagio}</span>
                  </div>
                  ${
                    clcr !== null
                      ? `
                        <div class="calc-kpi">
                          <span class="calc-kpi__label">ClCr (Cockcroft-Gault)</span>
                          <strong class="calc-kpi__val">${clcr.toString().replace('.', ',')} <small>mL/min</small></strong>
                          <span class="calc-kpi__hint">Referência clássica de bula</span>
                        </div>
                      `
                      : ''
                  }
                </div>

                <p class="calc-result-desc"><strong>${escapeHtml(res.descricao)}</strong></p>
                <ul class="calc-conduta-list">
                  ${res.condutas.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
                </ul>

                <div class="calc-actions-bar">
                  <button
                    type="button"
                    class="btn btn--primary btn--sm"
                    data-calc-sync-renal
                    data-flag-renal="${res.flagClCrMenor30 ? '1' : '0'}"
                    data-flag-idoso="${res.flagIdoso ? '1' : '0'}"
                  >
                    Sincronizar Perfil (${res.flagClCrMenor30 ? 'DRC < 30' : 'Sem DRC grave'}${res.flagIdoso ? ' + Idoso >= 65a' : ''}) no Prescritor e-SUS
                  </button>
                </div>
              `
              : '<p class="calc-card-sub">Informe creatinina (> 0), idade (>= 18 anos) e sexo biológico.</p>'
          }
        </div>
      </div>
    `;
  }

  #renderAbaPediatria() {
    const { peso, protocoloId } = this.state.ped;
    const res = calcularDosePediatrica(peso, protocoloId);

    return `
      <div class="calc-grid">
        <div class="card calc-form-card">
          <h3 class="calc-card-title">Calculadora de Dose Pediátrica por Peso (REMUME / SUS)</h3>
          <p class="calc-card-sub">Conversão automática mg/kg → mL ou gotas com trava de dose teto do adulto.</p>

          <div class="calc-fields-row">
            <label class="rx-field">
              <span>Peso da Criança (kg)</span>
              <input type="number" step="0.1" min="2" max="120" class="input" data-calc-model="ped.peso" value="${escapeHtml(peso)}" />
            </label>
            <label class="rx-field" style="grid-column: span 2;">
              <span>Apresentação Padronizada (REMUME / RENAME)</span>
              <select class="input" data-calc-model="ped.protocoloId">
                ${PROTOCOLOS_PEDIATRICOS_UBS.map(
                  (p) => `<option value="${escapeHtml(p.id)}" ${p.id === protocoloId ? 'selected' : ''}>${escapeHtml(p.nome)}</option>`
                ).join('')}
              </select>
            </label>
          </div>
        </div>

        <div class="card calc-result-card calc-result-card--ok">
          ${
            res
              ? `
                <div class="calc-kpi-row">
                  <div class="calc-kpi">
                    <span class="calc-kpi__label">Dose por Tomada</span>
                    <strong class="calc-kpi__val">
                      ${
                        res.proto.isGotas
                          ? `${res.gotasDose} gotas <small>(${res.mgDose} mg)</small>`
                          : `${res.mlDose.toString().replace('.', ',')} mL <small>(${res.mgDose} mg)</small>`
                      }
                    </strong>
                    <span class="ubs-badge ubs-badge--remume">REMUME #${res.proto.remumeN}</span>
                  </div>
                  ${
                    res.limitadoTeto
                      ? `<div class="calc-teto-alert">⚠ Dose limitada ao teto máximo diário do adulto!</div>`
                      : ''
                  }
                </div>

                <div class="calc-rx-box">
                  <strong>Posologia sugerida para receita:</strong>
                  <p>${escapeHtml(res.posologiaFormatada)}</p>
                  <small>Orientação: ${escapeHtml(res.proto.orientacao)}</small>
                </div>

                <div class="calc-actions-bar">
                  <button type="button" class="btn btn--primary btn--sm" data-calc-add-ped>
                    + Enviar Prescrição Pediátrica p/ e-SUS
                  </button>
                </div>
              `
              : '<p class="calc-card-sub">Informe um peso pediátrico válido entre 2 kg e 120 kg.</p>'
          }
        </div>
      </div>
    `;
  }

  #renderAbaCha2() {
    const f = this.state.cha2;
    const res = calcularCha2ds2Vasc(f);

    const itens = [
      { key: 'ic', label: 'C — Insuficiência Cardíaca / Disfunção Sistólica VE (+1)' },
      { key: 'has', label: 'H — Hipertensão Arterial Sistêmica (+1)' },
      { key: 'idade75', label: 'A₂ — Idade >= 75 anos (+2)' },
      { key: 'dm', label: 'D — Diabetes Mellitus (+1)' },
      { key: 'avcAit', label: 'S₂ — AVC, AIT ou Tromboembolismo Prévio (+2)' },
      { key: 'vascular', label: 'V — Doença Vascular (IAM prévio, DAOP, placa aórtica) (+1)' },
      { key: 'idade65a74', label: 'A — Idade entre 65 e 74 anos (+1)' },
      { key: 'sexoFeminino', label: 'Sc — Sexo Feminino (+1 modificador)' }
    ];

    return `
      <div class="calc-grid">
        <div class="card calc-form-card">
          <h3 class="calc-card-title">Escore CHA₂DS₂-VASc (Fibrilação Atrial Não Valvar)</h3>
          <p class="calc-card-sub">Estratificação do risco anual de AVC isquêmico e indicação de anticoagulação oral na APS.</p>

          <div class="calc-check-list">
            ${itens
              .map(
                (it) => `
                  <label class="calc-check-item">
                    <input type="checkbox" data-calc-cha2="${escapeHtml(it.key)}" ${f[it.key] ? 'checked' : ''} />
                    <span>${escapeHtml(it.label)}</span>
                  </label>
                `
              )
              .join('')}
          </div>
        </div>

        <div class="card calc-result-card calc-result-card--${res.severidade}">
          <div class="calc-kpi-row">
            <div class="calc-kpi">
              <span class="calc-kpi__label">Pontuação Total</span>
              <strong class="calc-kpi__val">${res.pontos} <small>ponto(s)</small></strong>
            </div>
            <div class="calc-kpi">
              <span class="calc-kpi__label">Risco Estimado de AVC / Ano</span>
              <strong class="calc-kpi__val">${escapeHtml(res.riscoAvcAno)}</strong>
            </div>
          </div>

          <p class="calc-result-desc">${escapeHtml(res.recomendacao)}</p>

          ${
            res.severidade === 'danger'
              ? `
                <div class="calc-actions-bar">
                  <button type="button" class="btn btn--primary btn--sm" data-calc-add-varfarina>
                    + Prescrever Varfarina 5 mg (REMUME) no e-SUS
                  </button>
                </div>
              `
              : ''
          }
        </div>
      </div>
    `;
  }

  #renderAbaRcv() {
    const d = this.state.rcv;
    const res = calcularRiscoCardiovascularAps(d);

    return `
      <div class="calc-grid">
        <div class="card calc-form-card">
          <h3 class="calc-card-title">Estratificação de Risco Cardiovascular (SBC / HEARTS-OMS)</h3>
          <p class="calc-card-sub">Definição de meta de LDL-c e necessidade de estatina na Atenção Primária.</p>

          <div class="calc-fields-row">
            <label class="rx-field">
              <span>Sexo</span>
              <select class="input" data-calc-model="rcv.sexo">
                <option value="" ${!d.sexo ? 'selected' : ''}>Selecione…</option>
                <option value="M" ${d.sexo === 'M' ? 'selected' : ''}>Masculino</option>
                <option value="F" ${d.sexo === 'F' ? 'selected' : ''}>Feminino</option>
              </select>
            </label>
            <label class="rx-field">
              <span>Idade (anos)</span>
              <input type="number" min="20" max="110" class="input" data-calc-model="rcv.idade" value="${escapeHtml(d.idade)}" />
            </label>
            <label class="rx-field">
              <span>PAS (mmHg)</span>
              <input type="number" min="70" max="260" class="input" data-calc-model="rcv.pas" value="${escapeHtml(d.pas)}" />
            </label>
            <label class="rx-field">
              <span>Colesterol Total (mg/dL)</span>
              <input type="number" min="80" max="500" class="input" data-calc-model="rcv.colesterolTotal" value="${escapeHtml(d.colesterolTotal)}" />
            </label>
            <label class="rx-field">
              <span>HDL-c (mg/dL)</span>
              <input type="number" min="15" max="150" class="input" data-calc-model="rcv.hdl" value="${escapeHtml(d.hdl)}" />
            </label>
          </div>

          <div class="calc-check-list" style="margin-top: 0.65rem;">
            <label class="calc-check-item">
              <input type="checkbox" data-calc-rcv-flag="doencaAterosclerotica" ${d.doencaAterosclerotica ? 'checked' : ''} />
              <span>Doença Aterosclerótica Manifesta (IAM, Angina, AVC/AIT, DAOP, Revascularização)</span>
            </label>
            <label class="calc-check-item">
              <input type="checkbox" data-calc-rcv-flag="diabetes" ${d.diabetes ? 'checked' : ''} />
              <span>Diabetes Mellitus (Tipo 1 ou Tipo 2)</span>
            </label>
            <label class="calc-check-item">
              <input type="checkbox" data-calc-rcv-flag="drcTfgMenor60" ${d.drcTfgMenor60 ? 'checked' : ''} />
              <span>Doença Renal Crônica (TFG < 60 mL/min/1,73m²)</span>
            </label>
            <label class="calc-check-item">
              <input type="checkbox" data-calc-rcv-flag="tabagismo" ${d.tabagismo ? 'checked' : ''} />
              <span>Tabagismo Atual</span>
            </label>
          </div>
        </div>

        <div class="card calc-result-card calc-result-card--${res.severidade}">
          <div class="calc-kpi-row">
            <div class="calc-kpi">
              <span class="calc-kpi__label">Estrato de Risco</span>
              <strong class="calc-kpi__val">${escapeHtml(res.categoria)}</strong>
            </div>
            <div class="calc-kpi">
              <span class="calc-kpi__label">Meta de LDL-c</span>
              <strong class="calc-kpi__val">${escapeHtml(res.metaLdl)}</strong>
            </div>
          </div>

          <p class="calc-result-desc"><strong>Meta Pressórica:</strong> ${escapeHtml(res.metaPa)}</p>
          <p class="calc-result-desc">${escapeHtml(res.conduta)}</p>

          ${
            res.severidade !== 'ok'
              ? `
                <div class="calc-actions-bar">
                  <button type="button" class="btn btn--primary btn--sm" data-calc-add-estatina>
                    + Prescrever Sinvastatina 20 mg (REMUME) no e-SUS
                  </button>
                </div>
              `
              : ''
          }
        </div>
      </div>
    `;
  }

  render() {
    if (!this.container) return;

    const abas = [
      { id: 'renal', label: 'TFG Renal (CKD-EPI 2021)' },
      { id: 'pediatria', label: 'Dose Pediátrica (Peso)' },
      { id: 'cha2', label: 'CHA₂DS₂-VASc (FA)' },
      { id: 'rcv', label: 'Risco Cardiovascular' }
    ];

    let conteudoSubAba = '';
    if (this.subAbaAtiva === 'renal') conteudoSubAba = this.#renderAbaRenal();
    else if (this.subAbaAtiva === 'pediatria') conteudoSubAba = this.#renderAbaPediatria();
    else if (this.subAbaAtiva === 'cha2') conteudoSubAba = this.#renderAbaCha2();
    else conteudoSubAba = this.#renderAbaRcv();

    this.container.innerHTML = `
      <div class="calc-shell">
        <div class="card calc-nav-card">
          <div class="calc-nav-head">
            <div>
              <h2 class="rx-title">Calculadoras Clínicas Beira-Leito (APS / UBS)</h2>
              <p class="rx-sub">Ferramentas de apoio rápido conectadas diretamente ao Prescritor e-SUS PEC.</p>
            </div>
            <div class="calc-subtabs" role="tablist">
              ${abas
                .map(
                  (a) => `
                    <button
                      type="button"
                      role="tab"
                      class="btn btn--sm ${this.subAbaAtiva === a.id ? 'btn--primary' : 'btn--outline'}"
                      data-calc-subtab="${a.id}"
                      aria-selected="${this.subAbaAtiva === a.id}"
                    >
                      ${escapeHtml(a.label)}
                    </button>
                  `
                )
                .join('')}
            </div>
          </div>
        </div>

        <div id="calc-body-wrap">${conteudoSubAba}</div>
      </div>
    `;
  }

  #bindEventos() {
    if (this.container.dataset.calcBound === '1') return;
    this.container.dataset.calcBound = '1';

    this.container.addEventListener('click', (e) => {
      const subBtn = e.target.closest('[data-calc-subtab]');
      if (subBtn) {
        this.subAbaAtiva = subBtn.dataset.calcSubtab;
        this.render();
        return;
      }

      const syncRenalBtn = e.target.closest('[data-calc-sync-renal]');
      if (syncRenalBtn) {
        const clCrMenor30 = syncRenalBtn.dataset.flagRenal === '1';
        const idoso = syncRenalBtn.dataset.flagIdoso === '1';
        const ok = this.#sincronizarPerfilNoPrescritor({ clCrMenor30, idoso });
        const orig = syncRenalBtn.textContent.trim();
        syncRenalBtn.textContent = ok
          ? '✓ Perfil Sincronizado no Prescritor!'
          : 'Prescritor não inicializado';
        setTimeout(() => {
          syncRenalBtn.textContent = orig;
        }, 1800);
        return;
      }

      const addPedBtn = e.target.closest('[data-calc-add-ped]');
      if (addPedBtn) {
        const res = calcularDosePediatrica(this.state.ped.peso, this.state.ped.protocoloId);
        if (!res) return;
        this.#enviarItemAoPrescritor({
          id: res.proto.medicamentoId,
          nome: res.proto.nome.split(' (')[0],
          ativo: res.proto.ativo,
          concentracao: res.proto.concentracao,
          forma: res.proto.forma,
          via: res.proto.via,
          posologia: res.posologiaFormatada,
          quantidade: res.proto.quantidadePadrao,
          duracao: res.proto.duracaoPadrao,
          orientacoes: res.proto.orientacao,
          remumeN: res.proto.remumeN,
          fonte: `REMUME Tubarão (Peso: ${res.peso} kg)`
        });
        return;
      }

      const addVarfBtn = e.target.closest('[data-calc-add-varfarina]');
      if (addVarfBtn) {
        this.#enviarItemAoPrescritor({
          id: 'varfarina',
          nome: 'Varfarina Sódica',
          ativo: 'varfarina',
          concentracao: '5 mg',
          forma: 'Comprimido',
          via: 'Oral',
          posologia: 'Tomar 01 comprimido (5 mg) por via oral, 1 vez ao dia, no mesmo horário (ajustar conforme RNI/INR, meta 2,0 a 3,0).',
          quantidade: '30 comprimidos',
          duracao: 'Uso contínuo',
          orientacoes: 'Dosar RNI em 3 a 5 dias após início. Manter ingestão estável de vegetais verde-escuros e evitar AINEs/automedicação.',
          remumeN: 129,
          fonte: 'REMUME Tubarão (CHA2DS2-VASc)'
        });
        return;
      }

      const addEstatBtn = e.target.closest('[data-calc-add-estatina]');
      if (addEstatBtn) {
        this.#enviarItemAoPrescritor({
          id: 'sinvastatina',
          nome: 'Sinvastatina',
          ativo: 'sinvastatina',
          concentracao: '20 mg',
          forma: 'Comprimido',
          via: 'Oral',
          posologia: 'Tomar 01 comprimido (20 mg) por via oral, 1 vez ao dia, à noite.',
          quantidade: '30 comprimidos',
          duracao: 'Uso contínuo',
          orientacoes: 'Tomar preferencialmente à noite. Comunicar dor muscular intensa ou fraqueza inexplicada.',
          remumeN: 120,
          fonte: 'REMUME Tubarão (Estratificação RCV)'
        });
      }
    });

    const handleFormUpdate = (e) => {
      const model = e.target.dataset?.calcModel;
      if (model) {
        const [sec, key] = model.split('.');
        if (this.state[sec] && key in this.state[sec]) {
          this.state[sec][key] = e.target.value;
          const wrap = this.container.querySelector('#calc-body-wrap');
          if (wrap) {
            if (this.subAbaAtiva === 'renal') wrap.innerHTML = this.#renderAbaRenal();
            else if (this.subAbaAtiva === 'pediatria') wrap.innerHTML = this.#renderAbaPediatria();
            else if (this.subAbaAtiva === 'rcv') wrap.innerHTML = this.#renderAbaRcv();
          }
        }
        return;
      }

      const cha2Key = e.target.dataset?.calcCha2;
      if (cha2Key) {
        this.state.cha2[cha2Key] = Boolean(e.target.checked);
        if (cha2Key === 'idade75' && this.state.cha2.idade75) {
          this.state.cha2.idade65a74 = false;
        } else if (cha2Key === 'idade65a74' && this.state.cha2.idade65a74) {
          this.state.cha2.idade75 = false;
        }
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaCha2();
        return;
      }

      const rcvFlag = e.target.dataset?.calcRcvFlag;
      if (rcvFlag) {
        this.state.rcv[rcvFlag] = Boolean(e.target.checked);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaRcv();
      }
    };

    this.container.addEventListener('change', handleFormUpdate);
    this.container.addEventListener('input', (e) => {
      if (e.target.tagName === 'INPUT' && e.target.type === 'number') {
        handleFormUpdate(e);
      }
    });
  }
}

export default CalculadorasUbs;