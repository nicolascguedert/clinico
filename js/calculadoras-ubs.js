/**
 * js/calculadoras-ubs.js
 * Calculadoras Clínicas Beira-Leito & Integração com Prescritor e-SUS (v3.0.0 - Sessão 5)
 * Escores implementados:
 * 1. CKD-EPI 2021 & Cockcroft-Gault (Função Renal)
 * 2. Calculadora de Dose Pediátrica por Peso
 * 3. CURB-65 (Gravidade de PAC)
 * 4. CHA₂DS₂-VASc (Risco Tromboembólico na FA)
 * 5. HAS-BLED (Risco Hemorrágico na FA)
 * 6. Estratificação de Risco Cardiovascular APS (SBC / HEARTS)
 * 7. Escore de Wells (Trombose Venosa Profunda - TVP)
 * 8. Escore de Wells (Tromboembolismo Pulmonar - TEP)
 * 9. Escore de Child-Pugh (Cirrose Hepática)
 */

function escapeHtml(texto = '') {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

/* ======================================================================
   1. FUNÇÃO RENAL (CKD-EPI 2021 & COCKCROFT-GAULT)
   ====================================================================== */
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

/* ======================================================================
   2. PEDIATRIA (DOSES POR PESO)
   ====================================================================== */
export const PROTOCOLOS_PEDIATRICOS = [
  {
    id: 'amoxicilina-padrao', medicamentoId: 'amoxicilina-susp', grupo: 'Antimicrobianos',
    nome: 'Amoxicilina 250 mg/5 mL', ativo: 'amoxicilina', concentracao: '250 mg/5 mL (50 mg/mL)', forma: 'Suspensão oral', via: 'Oral',
    mgPorMl: 50, tipo: 'dia', doseMgKgDia: 50, tomadasDia: 3, maxMgDia: 1500,
    intervaloTexto: 'de 8 em 8 horas', duracaoPadrao: '7 dias', quantidadePadrao: '01 a 02 frascos (150 mL)',
    indicacao: 'Faringoamigdalite estreptocócica, OMA leve, sinusite, pneumonia comunitária leve.',
    orientacao: 'Agitar bem antes de usar. Conservar em geladeira após reconstituição e descartar sobras após 14 dias. Em OMA grave ou risco de pneumococo resistente, considerar esquema de dose dobrada (90 mg/kg/dia).', remumeN: 15
  },
  {
    id: 'amoxicilina-dobrada', medicamentoId: 'amoxicilina-susp', grupo: 'Antimicrobianos',
    nome: 'Amoxicilina 250 mg/5 mL (Dose Dobrada — OMA/PAC)', ativo: 'amoxicilina', concentracao: '250 mg/5 mL (50 mg/mL)', forma: 'Suspensão oral', via: 'Oral',
    mgPorMl: 50, tipo: 'dia', doseMgKgDia: 90, tomadasDia: 2, maxMgDia: 3000,
    intervaloTexto: 'de 12 em 12 horas', duracaoPadrao: '7 a 10 dias', quantidadePadrao: '02 frascos (150 mL)',
    indicacao: 'Otite média aguda e pneumonia comunitária (alta dose, cobertura de pneumococo de sensibilidade reduzida).',
    orientacao: 'Esquema de alta dose (80–90 mg/kg/dia) preconizado pela SBP para OMA e PAC comunitária. Agitar bem antes de cada administração.', remumeN: 15
  },
  {
    id: 'amox-clav', medicamentoId: 'amoxicilina-clavulanato-susp', grupo: 'Antimicrobianos',
    nome: 'Amoxicilina + Clavulanato 250 + 62,5 mg/5 mL (dose pela amoxicilina)', ativo: 'amoxicilina + clavulanato', concentracao: '250 + 62,5 mg/5 mL', forma: 'Suspensão oral', via: 'Oral',
    mgPorMl: 50, tipo: 'dia', doseMgKgDia: 45, tomadasDia: 2, maxMgDia: 1750,
    intervaloTexto: 'de 12 em 12 horas', duracaoPadrao: '7 a 10 dias', quantidadePadrao: '01 a 02 frascos',
    indicacao: 'Sinusite/OMA após falha de amoxicilina isolada, mordeduras, infecção de partes moles com anaeróbios.',
    orientacao: 'A dose em mg/kg refere-se estritamente à base de AMOXICILINA (relação 4:1). Administrar imediatamente antes das refeições para diminuir náuseas e diarreia.', remumeN: 14
  },
  {
    id: 'azitromicina-ped', medicamentoId: 'azitromicina-susp', grupo: 'Antimicrobianos',
    nome: 'Azitromicina 200 mg/5 mL (40 mg/mL)', ativo: 'azitromicina', concentracao: '200 mg/5 mL', forma: 'Suspensão oral', via: 'Oral',
    mgPorMl: 40, tipo: 'dia', doseMgKgDia: 10, tomadasDia: 1, maxMgDia: 500,
    intervaloTexto: '1 vez ao dia', duracaoPadrao: '3 a 5 dias', quantidadePadrao: '01 frasco',
    indicacao: 'Alternativa em alergia a beta-lactâmico; coqueluche; pneumonia atípica (Mycoplasma/Chlamydia).',
    orientacao: 'Tomar 1 vez ao dia (máx. 500 mg/dia = 12,5 mL). Administrar 1h antes ou 2h após refeição para melhor absorção.', remumeN: 21
  },
  {
    id: 'claritromicina-ped', medicamentoId: 'claritromicina-susp', grupo: 'Antimicrobianos',
    nome: 'Claritromicina 250 mg/5 mL (50 mg/mL)', ativo: 'claritromicina', concentracao: '250 mg/5 mL', forma: 'Suspensão oral', via: 'Oral',
    mgPorMl: 50, tipo: 'dia', doseMgKgDia: 15, tomadasDia: 2, maxMgDia: 1000,
    intervaloTexto: 'de 12 em 12 horas', duracaoPadrao: '7 a 10 dias', quantidadePadrao: '01 frasco',
    indicacao: 'Coqueluche, pneumonia atípica, faringoamigdalite em alérgicos a penicilina.',
    orientacao: 'Dose máxima de 500 mg/dose (1.000 mg/dia). Inibe CYP3A4 com múltiplas interações; atenção ao risco de prolongamento do intervalo QT.'
  },
  {
    id: 'cefalexina-ped', medicamentoId: 'cefalexina-susp', grupo: 'Antimicrobianos',
    nome: 'Cefalexina 250 mg/5 mL (50 mg/mL)', ativo: 'cefalexina', concentracao: '250 mg/5 mL', forma: 'Suspensão oral', via: 'Oral',
    mgPorMl: 50, tipo: 'dia', doseMgKgDia: 50, tomadasDia: 4, maxMgDia: 2000,
    intervaloTexto: 'de 6 em 6 horas', duracaoPadrao: '7 dias', quantidadePadrao: '01 a 02 frascos',
    indicacao: 'Impetigo, celulite, furunculose, ITU baixa não complicada.',
    orientacao: 'Faixa usual de 25 a 50 mg/kg/dia dividida de 6/6h. Agitar bem antes de cada tomada e manter sob refrigeração.', remumeN: 30
  },
  {
    id: 'cefadroxila-ped', medicamentoId: 'cefadroxila-susp', grupo: 'Antimicrobianos',
    nome: 'Cefadroxila 250 mg/5 mL (50 mg/mL)', ativo: 'cefadroxila', concentracao: '250 mg/5 mL', forma: 'Suspensão oral', via: 'Oral',
    mgPorMl: 50, tipo: 'dia', doseMgKgDia: 30, tomadasDia: 2, maxMgDia: 2000,
    intervaloTexto: 'de 12 em 12 horas', duracaoPadrao: '7 a 10 dias', quantidadePadrao: '01 frasco',
    indicacao: 'Infecção de pele e partes moles, faringoamigdalite estreptocócica, ITU não complicada.',
    orientacao: 'Cefalosporina de 1ª geração com comodidade posológica de 12/12h. Ajustar posologia se disfunção renal.'
  },
  {
    id: 'smx-tmp-ped', medicamentoId: 'sulfametoxazol-trimetoprima-susp', grupo: 'Antimicrobianos',
    nome: 'Sulfametoxazol + Trimetoprima 200 + 40 mg/5 mL (dose pelo sulfametoxazol)', ativo: 'sulfametoxazol + trimetoprima', concentracao: '200 + 40 mg/5 mL', forma: 'Suspensão oral', via: 'Oral',
    mgPorMl: 40, tipo: 'dia', doseMgKgDia: 40, tomadasDia: 2, maxMgDia: 1600,
    intervaloTexto: 'de 12 em 12 horas', duracaoPadrao: '5 a 7 dias', quantidadePadrao: '01 frasco (100 mL)',
    indicacao: 'ITU não complicada, infecção por MRSA comunitário, diarreia bacteriana suscetível.',
    orientacao: 'Dose baseada em 40 mg/kg/dia de sulfametoxazol (8 mg/kg/dia de trimetoprima). Contraindicado em menores de 6 semanas a 2 meses pelo risco de kernicterus. Assegurar hidratação copiosa.', remumeN: 123
  },
  {
    id: 'aciclovir-ped', medicamentoId: 'aciclovir-susp', grupo: 'Antimicrobianos',
    nome: 'Aciclovir 200 mg/5 mL (40 mg/mL) — varicela', ativo: 'aciclovir', concentracao: '200 mg/5 mL', forma: 'Suspensão oral', via: 'Oral',
    mgPorMl: 40, tipo: 'dose', doseMgKgDose: 20, maxMgDose: 800, dosesDia: 4,
    intervaloTexto: '4 vezes ao dia (de 6 em 6 horas)', duracaoPadrao: '5 dias', quantidadePadrao: '01 frasco (100 mL)',
    indicacao: 'Varicela em crianças com risco de complicações (doença cutânea crônica, corticoterapia); gengivoestomatite herpética.',
    orientacao: 'Iniciar preferencialmente nas primeiras 24–48h do exantema. Máximo de 800 mg por dose. Manter boa hidratação para evitar cristalúria.'
  },
  {
    id: 'oseltamivir-ped', medicamentoId: 'oseltamivir-susp', grupo: 'Antimicrobianos',
    nome: 'Oseltamivir 6 mg/mL (suspensão) — influenza', ativo: 'oseltamivir', concentracao: '6 mg/mL', forma: 'Suspensão oral', via: 'Oral',
    tipo: 'faixas', pesoMinKg: 8,
    faixas: [
      { ateKg: 15, dose: '30 mg (5 mL)' },
      { ateKg: 23, dose: '45 mg (7,5 mL)' },
      { ateKg: 40, dose: '60 mg (10 mL)' },
      { ateKg: Infinity, dose: '75 mg (12,5 mL)' }
    ],
    intervaloTexto: 'de 12 em 12 horas', duracaoPadrao: '5 dias', quantidadePadrao: '01 frasco',
    indicacao: 'Tratamento de Síndrome Gripal com risco ou Síndrome Respiratória Aguda Grave (SRAG) por Influenza conforme protocolo MS.',
    orientacao: 'Iniciar o mais precocemente possível (idealmente nas primeiras 48h). Em lactentes < 1 ano utilizar dose por kg (3 mg/kg/dose 12/12h).'
  },
  {
    id: 'penicilina-benzatina-ped', medicamentoId: 'penicilina-benzatina', grupo: 'Antimicrobianos',
    nome: 'Penicilina G Benzatina IM (faringoamigdalite / febre reumática)', ativo: 'penicilina', concentracao: '600.000 ou 1.200.000 UI', forma: 'Pó para suspensão injetável', via: 'Intramuscular',
    tipo: 'faixas', pesoMinKg: 5,
    faixas: [
      { ateKg: 27, dose: '600.000 UI IM' },
      { ateKg: Infinity, dose: '1.200.000 UI IM' }
    ],
    intervaloTexto: 'em dose única', duracaoPadrao: 'dose única', quantidadePadrao: '01 frasco-ampola',
    indicacao: 'Faringotonsilite estreptocócica aguda (dose única); profilaxia secundária de febre reumática (a cada 21 dias).',
    orientacao: 'Aplicação exclusiva intramuscular profunda (glútea), nunca intravenosa. Certificar ausência de alergia a beta-lactâmicos.'
  },
  {
    id: 'albendazol-ped', medicamentoId: 'albendazol-susp', grupo: 'Antiparasitários',
    nome: 'Albendazol 40 mg/mL (suspensão 400 mg/10 mL)', ativo: 'albendazol', concentracao: '40 mg/mL', forma: 'Suspensão oral', via: 'Oral',
    tipo: 'faixas', pesoMinKg: 8,
    faixas: [{ ateKg: Infinity, dose: '400 mg (10 mL)' }],
    intervaloTexto: 'em dose única', duracaoPadrao: 'dose única', quantidadePadrao: '01 frasco (10 mL)',
    indicacao: 'Ascaridíase, ancilostomíase, tricuríase, enterobíase (repetir em 14 dias). Giardíase: tomar 400 mg/dia por 5 dias.',
    orientacao: 'Dose fixa para crianças a partir de 2 anos (400 mg). Entre 1 e 2 anos preconiza-se 200 mg (5 mL). Contraindicado em menores de 1 ano.', remumeN: 8
  },
  {
    id: 'ivermectina-ped', medicamentoId: 'ivermectina-6mg', grupo: 'Antiparasitários',
    nome: 'Ivermectina 6 mg (comprimido) — estrongiloidíase, escabiose', ativo: 'ivermectina', concentracao: '6 mg', forma: 'Comprimido', via: 'Oral',
    tipo: 'faixas', pesoMinKg: 15,
    faixas: [
      { ateKg: 24, dose: '3 mg (½ comprimido)' },
      { ateKg: 35, dose: '6 mg (1 comprimido)' },
      { ateKg: 50, dose: '9 mg (1½ comprimido)' },
      { ateKg: 65, dose: '12 mg (2 comprimidos)' },
      { ateKg: 79, dose: '15 mg (2½ comprimidos)' },
      { ateKg: Infinity, dose: '200 mcg/kg (calcular individualmente)' }
    ],
    intervaloTexto: 'em dose única, em jejum', duracaoPadrao: 'dose única (escabiose: repetir em 7–14 dias)', quantidadePadrao: '01 a 02 comprimidos',
    indicacao: 'Estrongiloidíase, escabiose, pediculose resistente. Equivale a 200 mcg/kg.',
    orientacao: 'Contraindicado em crianças com menos de 15 kg ou menores de 5 anos de idade. Para escabiose em < 15 kg ou lactentes, usar Permetrina loção tópica.'
  },
  {
    id: 'dipirona-gotas', medicamentoId: 'dipirona-gotas', grupo: 'Analgésicos e Antitérmicos',
    nome: 'Dipirona Sódica 500 mg/mL (Gotas)', ativo: 'dipirona', concentracao: '500 mg/mL', forma: 'Solução oral (gotas)', via: 'Oral',
    isGotas: true, gotasPorMl: 20, mgPorMl: 500, tipo: 'dose', doseMgKgDose: 15, maxMgDose: 1000, dosesDia: 4,
    intervaloTexto: 'até de 6 em 6 horas se dor ou febre >= 37,8 °C', duracaoPadrao: 'Se necessário (até 3 dias)', quantidadePadrao: '01 frasco (10 mL)',
    indicacao: 'Tratamento de dor e controle térmico.',
    orientacao: '1 gota a cada 2 kg por tomada (10–15 mg/kg/dose; máx. 40 gotas ou 1.000 mg por dose). Contraindicada em menores de 3 meses ou peso inferior a 5 kg.', remumeN: 44
  },
  {
    id: 'paracetamol-gotas', medicamentoId: 'paracetamol-gotas', grupo: 'Analgésicos e Antitérmicos',
    nome: 'Paracetamol 200 mg/mL (Gotas)', ativo: 'paracetamol', concentracao: '200 mg/mL', forma: 'Solução oral (gotas)', via: 'Oral',
    isGotas: true, gotasPorMl: 20, mgPorMl: 200, tipo: 'dose', doseMgKgDose: 12.5, maxMgDose: 750, dosesDia: 5,
    intervaloTexto: 'de 6 em 6 horas se dor ou febre (máx. 5 doses/dia)', duracaoPadrao: 'Se necessário', quantidadePadrao: '01 frasco (15 mL)',
    indicacao: 'Dor e febre. Analgésico e antitérmico preferido em suspeita de dengue ou arboviroses.',
    orientacao: 'Posologia prática: 1 gota por kg de peso por tomada (10–15 mg/kg/dose; máx. 35–40 gotas). Respeitar intervalo mínimo de 4–6 horas para prevenir hepatotoxicidade.', remumeN: 108
  },
  {
    id: 'ibuprofeno-gotas', medicamentoId: 'ibuprofeno-gotas', grupo: 'Analgésicos e Antitérmicos',
    nome: 'Ibuprofeno 50 mg/mL (Gotas)', ativo: 'ibuprofeno', concentracao: '50 mg/mL', forma: 'Suspensão oral (gotas)', via: 'Oral',
    isGotas: true, gotasPorMl: 20, mgPorMl: 50, tipo: 'dose', doseMgKgDose: 7.5, maxMgDose: 400, dosesDia: 3,
    intervaloTexto: 'de 8 em 8 horas se dor ou febre', duracaoPadrao: 'Até 3 dias', quantidadePadrao: '01 frasco (30 mL)',
    indicacao: 'Dor e febre com componente inflamatório associado.',
    orientacao: 'Frasco 50 mg/mL (1 gota = 2,5 mg): a dose usual de 5 a 10 mg/kg corresponde a 2 a 4 gotas/kg/dose (aqui calculada a 3 gotas/kg = 7,5 mg/kg; teto de 200 mg em < 30 kg e 400 mg em maiores). Contraindicado em menores de 6 meses e na suspeita de dengue.', remumeN: 59
  },
  {
    id: 'prednisolona-sol', medicamentoId: 'prednisolona-sol', grupo: 'Respiratório e Alergia',
    nome: 'Prednisolona 3 mg/mL (Solução Oral)', ativo: 'prednisolona', concentracao: '3 mg/mL', forma: 'Solução oral', via: 'Oral',
    mgPorMl: 3, tipo: 'dia', doseMgKgDia: 1.5, tomadasDia: 1, maxMgDia: 60,
    intervaloTexto: '1 vez ao dia (pela manhã)', duracaoPadrao: '3 a 5 dias', quantidadePadrao: '01 frasco (60 mL)',
    indicacao: 'Crise de asma/broncoespasmo (1–2 mg/kg/dia), crupe moderado, reações alérgicas graves.',
    orientacao: 'Administrar preferencialmente pela manhã em dose única com alimento. Cursos curtos de até 5 dias não exigem redução gradual.', remumeN: 113
  },
  {
    id: 'dexametasona-crupe', medicamentoId: 'dexametasona-ampola', grupo: 'Respiratório e Alergia',
    nome: 'Dexametasona 4 mg/mL (ampola) — crupe viral', ativo: 'dexametasona', concentracao: '4 mg/mL (ampola de 2,5 mL)', forma: 'Solução injetável (uso oral, IM ou IV)', via: 'Oral / IM / IV',
    mgPorMl: 4, tipo: 'dose', doseMgKgDose: 0.15, maxMgDose: 10, dosesDia: 1,
    intervaloTexto: 'em dose única', duracaoPadrao: 'dose única', quantidadePadrao: '01 frasco',
    indicacao: 'Crupe (laringotraqueíte viral) leve a moderado. Casos moderados/graves: associar nebulização com adrenalina.',
    orientacao: 'Dose padrão de 0,15 mg/kg em tomada única oral ou parenteral (máx. 10 mg). A solução injetável é bem tolerada por via oral e evita grandes volumes.'
  },
  {
    id: 'dexametasona-asma', medicamentoId: 'dexametasona-ampola', grupo: 'Respiratório e Alergia',
    nome: 'Dexametasona 4 mg/mL (ampola) — exacerbação de asma', ativo: 'dexametasona', concentracao: '4 mg/mL (ampola de 2,5 mL)', forma: 'Solução injetável (uso oral, IM ou IV)', via: 'Oral / IM / IV',
    mgPorMl: 4, tipo: 'dose', doseMgKgDose: 0.6, maxMgDose: 16, dosesDia: 1,
    intervaloTexto: 'em 1 a 2 doses (24 h de intervalo)', duracaoPadrao: '1 a 2 dias', quantidadePadrao: '01 frasco',
    indicacao: 'Exacerbação aguda de asma (alternativa à prednisolona oral diária por 3 a 5 dias).',
    orientacao: 'Administrar 0,6 mg/kg (máx. 16 mg). Sempre associar beta-2 agonista inalatório por espaçador. Reavaliar o paciente em 24h.'
  },
  {
    id: 'loratadina-ped', medicamentoId: 'loratadina-xarope', grupo: 'Respiratório e Alergia',
    nome: 'Loratadina 1 mg/mL (xarope)', ativo: 'loratadina', concentracao: '1 mg/mL', forma: 'Xarope', via: 'Oral',
    tipo: 'faixas', pesoMinKg: 10,
    faixas: [
      { ateKg: 30, dose: '5 mg (5 mL)' },
      { ateKg: Infinity, dose: '10 mg (10 mL)' }
    ],
    intervaloTexto: '1 vez ao dia', duracaoPadrao: 'conforme sintomas', quantidadePadrao: '01 frasco (100 mL)',
    indicacao: 'Rinite alérgica persistente e urticária aguda/crônica.',
    orientacao: 'Indicada exclusivamente a partir de 2 anos de idade (contraindicada em < 2 anos). Anti-histamínico de 2ª geração de baixa sedação.'
  },
  {
    id: 'ondansetrona-ped', medicamentoId: 'ondansetrona-sol', grupo: 'Gastrointestinal',
    nome: 'Ondansetrona 4 mg/5 mL (0,8 mg/mL)', ativo: 'ondansetrona', concentracao: '4 mg/5 mL', forma: 'Solução oral', via: 'Oral',
    mgPorMl: 0.8, tipo: 'dose', doseMgKgDose: 0.15, maxMgDose: 8, dosesDia: 3,
    intervaloTexto: 'dose única ou a cada 8 horas se necessário', duracaoPadrao: '1 dia', quantidadePadrao: '01 frasco',
    indicacao: 'Vômitos incoercíveis na gastroenterite aguda pediátrica para possibilitar a terapia de reidratação oral (TRO).',
    orientacao: 'Dose de 0,15 mg/kg/dose (máx. 4 mg em < 12 anos e 8 mg em maiores). Contraindicada em < 6 meses. Não substitui os sais de reidratação.'
  },
  {
    id: 'ferro-profilaxia', medicamentoId: 'sulfato-ferroso-gotas', grupo: 'Suplementos',
    nome: 'Sulfato Ferroso 25 mg Fe/mL (gotas) — profilaxia', ativo: 'sulfato ferroso', concentracao: '25 mg de Fe elementar/mL', forma: 'Solução oral (gotas)', via: 'Oral',
    isGotas: true, gotasPorMl: 20, mgPorMl: 25, tipo: 'dia', doseMgKgDia: 1, tomadasDia: 1, maxMgDia: 30,
    intervaloTexto: '1 vez ao dia, longe das refeições lácteas', duracaoPadrao: 'conforme programa (6 a 24 meses)', quantidadePadrao: '01 frasco',
    indicacao: 'Profilaxia de anemia ferropriva na infância (SBP/MS: 1 mg/kg/dia de ferro elementar).',
    orientacao: 'A dosagem refere-se ao FERRO ELEMENTAR (1 gota ≈ 1,25 mg Fe). Administrar com água ou suco cítrico longe do leite materno/fórmula.'
  },
  {
    id: 'ferro-tratamento', medicamentoId: 'sulfato-ferroso-gotas', grupo: 'Suplementos',
    nome: 'Sulfato Ferroso 25 mg Fe/mL (gotas) — tratamento', ativo: 'sulfato ferroso', concentracao: '25 mg de Fe elementar/mL', forma: 'Solução oral (gotas)', via: 'Oral',
    isGotas: true, gotasPorMl: 20, mgPorMl: 25, tipo: 'dia', doseMgKgDia: 3, tomadasDia: 1, maxMgDia: 60,
    intervaloTexto: '1 vez ao dia (ou dividido em 2 tomadas), longe das refeições lácteas', duracaoPadrao: '3 meses (manter após normalizar a Hb)', quantidadePadrao: '01 a 02 frascos',
    indicacao: 'Tratamento da anemia ferropriva (3 a 5 mg/kg/dia de ferro elementar; cálculo fixado em 3 mg/kg/dia).',
    orientacao: 'Dose referente a FERRO ELEMENTAR. Manter terapêutica por 3 meses após correção da anemia para reconstituição dos estoques de ferritina.'
  }
];

export const PROTOCOLOS_PEDIATRICOS_UBS = PROTOCOLOS_PEDIATRICOS;

const fmtNum = (n) => String(n).replace('.', ',');

export function calcularDosePediatrica(pesoKg, protocoloId) {
  const peso = Number(pesoKg);
  const proto = PROTOCOLOS_PEDIATRICOS.find((p) => p.id === protocoloId);
  if (!proto || !Number.isFinite(peso) || peso <= 0 || peso > 120) return null;

  if (proto.pesoMinKg && peso < proto.pesoMinKg) {
    return { proto, peso, foraDaFaixa: true, aviso: `Abaixo do peso mínimo para esta apresentação (${proto.pesoMinKg} kg). Consulte o protocolo/bula.` };
  }

  if (proto.tipo === 'faixas') {
    const faixa = proto.faixas.find((f) => peso <= f.ateKg) || proto.faixas[proto.faixas.length - 1];
    return {
      proto,
      peso,
      tipoSaida: 'texto',
      doseLabel: faixa.dose,
      doseDetalhe: '',
      limitadoTeto: false,
      posologiaFormatada: `Administrar ${faixa.dose} por via ${String(proto.via).toLowerCase()}, ${proto.intervaloTexto}${proto.duracaoPadrao && !/dose [uú]nica/i.test(proto.duracaoPadrao) ? `, por ${proto.duracaoPadrao}` : ''}.`
    };
  }

  let mgDose;
  let limitadoTeto = false;
  let tomadas = proto.tomadasDia || proto.dosesDia || 1;
  if (proto.tipo === 'dose') {
    mgDose = peso * proto.doseMgKgDose;
    if (proto.maxMgDose && mgDose > proto.maxMgDose) {
      mgDose = proto.maxMgDose;
      limitadoTeto = true;
    }
  } else {
    let mgDia = peso * proto.doseMgKgDia;
    if (proto.maxMgDia && mgDia > proto.maxMgDia) {
      mgDia = proto.maxMgDia;
      limitadoTeto = true;
    }
    mgDose = mgDia / tomadas;
  }

  const mlBruto = mgDose / proto.mgPorMl;

  if (proto.isGotas) {
    const gotasPorMl = proto.gotasPorMl || 20;
    const mgPorGota = proto.mgPorMl / gotasPorMl;
    const gotas = Math.max(1, Math.round(mgDose / mgPorGota));
    const mgReal = Math.round(gotas * mgPorGota * 10) / 10;
    const mlReal = Math.round((gotas / gotasPorMl) * 100) / 100;
    return {
      proto,
      peso,
      tipoSaida: 'gotas',
      gotasDose: gotas,
      mgDose: mgReal,
      mlDose: mlReal,
      mgKgDiaEntregue: Math.round(((mgReal * tomadas) / peso) * 10) / 10,
      doseLabel: `${gotas} gotas`,
      doseDetalhe: `${fmtNum(mgReal)} mg ≈ ${fmtNum(mlReal)} mL (1 mL ≈ ${gotasPorMl} gotas — confirme na bula do frasco)`,
      limitadoTeto,
      posologiaFormatada: `Dar ${gotas} gotas (${fmtNum(mgReal)} mg) por via oral, ${proto.intervaloTexto}${proto.duracaoPadrao && !/dose [uú]nica/i.test(proto.duracaoPadrao) ? `, por ${proto.duracaoPadrao}` : ''}.`
    };
  }

  const passo = mlBruto < 1 ? 0.1 : 0.5;
  const mlDose = Math.max(passo, Math.round(mlBruto / passo) * passo);
  const mlTxt = fmtNum(Math.round(mlDose * 10) / 10);
  const mgReal = Math.round(mlDose * proto.mgPorMl * 100) / 100;
  return {
    proto,
    peso,
    tipoSaida: 'ml',
    mlDose: Math.round(mlDose * 10) / 10,
    mgDose: mgReal,
    mgDia: Math.round(mgReal * tomadas * 10) / 10,
    mgKgDiaEntregue: Math.round(((mgReal * tomadas) / peso) * 10) / 10,
    doseLabel: `${mlTxt} mL`,
    doseDetalhe: `${fmtNum(mgReal)} mg por tomada${proto.tipo === 'dia' ? ` • ${fmtNum(Math.round(((mgReal * tomadas) / peso) * 10) / 10)} mg/kg/dia` : ''}`,
    limitadoTeto,
    posologiaFormatada: `Dar ${mlTxt} mL (${fmtNum(mgReal)} mg) por via oral, ${proto.intervaloTexto}${proto.duracaoPadrao && !/dose [uú]nica/i.test(proto.duracaoPadrao) ? `, por ${proto.duracaoPadrao}` : ''}.`
  };
}

/* ======================================================================
   3. CURB-65 (ESTRATIFICAÇÃO DE RISCO EM PAC)
   ====================================================================== */
export function calcularCurb65(fatores = {}) {
  let pontos = 0;
  if (fatores.c) pontos += 1;
  if (fatores.u) pontos += 1;
  if (fatores.r) pontos += 1;
  if (fatores.b) pontos += 1;
  if (fatores.idade65) pontos += 1;

  let estratificacao = '';
  let severidade = 'ok';
  let mortalidade = '';
  let localTratamento = '';
  let condutas = [];

  if (pontos <= 1) {
    estratificacao = 'BAIXO RISCO';
    severidade = 'ok';
    mortalidade = pontos === 0 ? '0,6%' : '2,7%';
    localTratamento = 'Ambulatorial (Tratamento Domiciliar / UBS)';
    condutas = [
      'Tratamento ambulatorial seguro: iniciar antimicrobiano oral de 1ª linha (Amoxicilina 500 mg 8/8h por 5 a 7 dias; ou Azitromicina 500 mg/dia por 3–5 dias em caso de alergia a beta-lactâmicos).',
      'Orientar repouso, hidratação oral copiosa e controle térmico com dipirona ou paracetamol.',
      'Orientar sinais de alerta (piora da falta de ar, cianose, confusão mental ou febre persistente após 48–72h).',
      'Reavaliação clínica obrigatória na UBS em 48 a 72 horas.'
    ];
  } else if (pontos === 2) {
    estratificacao = 'RISCO INTERMEDIÁRIO';
    severidade = 'warn';
    mortalidade = '6,8% a 9,2%';
    localTratamento = 'Considerar Internação Hospitalar Breve ou Observação Supervisionada (UPA)';
    condutas = [
      'Avaliar internação em enfermaria ou observação supervisionada em UPA (especialmente se SpO2 < 92%, comorbidades descompensadas ou vulnerabilidade social).',
      'Opção terapêutica: Betalactâmico (Amoxicilina+Clavulanato) associado a Macrolídeo (Azitromicina/Claritromicina).',
      'Se optar por tratamento domiciliar, assegurar cuidador presente, boa tolerância à via oral e reavaliação médica em 24h.'
    ];
  } else {
    estratificacao = pontos >= 4 ? 'ALTO RISCO (MUITO GRAVE)' : 'ALTO RISCO';
    severidade = 'danger';
    mortalidade = pontos === 3 ? '14,0%' : '27,8% a 30%';
    localTratamento = pontos >= 4 ? 'INTERNAÇÃO HOSPITALAR URGENTE — Avaliar Leito de UTI' : 'INTERNAÇÃO HOSPITALAR URGENTE (Enfermaria / Suporte)';
    condutas = [
      'Encaminhamento IMEDIATO à Emergência Hospitalar / Acionar SAMU 192.',
      'Oxigenoterapia suplementar se SpO2 < 92% (alvo 92–96%; em DPOC com retenção de CO2 alvo 88–92%).',
      'Acesso venoso calibroso, hidratação volêmica cautelosa e coleta de hemoculturas.',
      'Iniciar 1ª dose de antibiótico venoso ainda na unidade se houver atraso previsto no transporte hospitalar (> 1 hora).'
    ];
  }

  return {
    pontos,
    estratificacao,
    severidade,
    mortalidade,
    localTratamento,
    condutas,
    podeTratarUbs: pontos <= 1
  };
}

/* ======================================================================
   4. CHA₂DS₂-VASc (FIBRILAÇÃO ATRIAL NÃO VALVAR)
   ====================================================================== */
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
    '0,2%', '0,6%', '2,2%', '3,2%', '4,8%', '7,2%', '9,7%', '11,2%', '10,8%', '12,2%'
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

/* ======================================================================
   5. HAS-BLED (RISCO HEMORRÁGICO EM FIBRILAÇÃO ATRIAL)
   ====================================================================== */
export function calcularHasBled(fatores = {}) {
  let pontos = 0;
  if (fatores.h) pontos += 1;
  if (fatores.aRenal) pontos += 1;
  if (fatores.aHepatico) pontos += 1;
  if (fatores.s) pontos += 1;
  if (fatores.b) pontos += 1;
  if (fatores.l) pontos += 1;
  if (fatores.e) pontos += 1;
  if (fatores.dDrogas) pontos += 1;
  if (fatores.dAlcool) pontos += 1;

  const tabelaTaxaHemorragia = [
    '1,1%', '1,0%', '1,9%', '3,7%', '8,7%', '12,5%', '13,0%', '15,0%', '18,0%', '19,5%'
  ];
  const taxaHemorragiaAno = tabelaTaxaHemorragia[Math.min(pontos, 9)];

  let estrato = '';
  let severidade = 'ok';
  let recomendacao = '';
  let condutas = [];

  if (pontos >= 3) {
    estrato = 'ALTO RISCO DE SANGRAMENTO (HAS-BLED >= 3)';
    severidade = 'danger';
    recomendacao =
      'Alto risco de sangramento maior. IMPORTANTE: HAS-BLED elevado NÃO contraindica a anticoagulação se o CHA₂DS₂-VASc indicar benefício clínico favorável. Deve-se atuar ativamente nos fatores modificáveis!';
    condutas = [
      'Controle pressórico rigoroso (meta PAS < 130–140 mmHg sustentada).',
      'Descontinuar AINEs e antiagregantes plaquetários desnecessários (evitar dupla/tripla terapia antitrombótica prolongada).',
      'Cessação ou redução drástica do consumo etílico abusivo.',
      'Se em uso de Varfarina com INR lábil: migrar para DOAC (Apixabana/Rivaroxabana via CEAF) ou realizar controle quinzenal de INR visando TTR > 65–70%.',
      'Encurtar o intervalo de retorno e monitoramento laboratorial (hemograma, função renal e hepática a cada 1 a 3 meses).'
    ];
  } else {
    estrato = pontos === 2 ? 'RISCO MODERADO DE SANGRAMENTO' : 'BAIXO RISCO DE SANGRAMENTO';
    severidade = 'ok';
    recomendacao =
      'Risco hemorrágico baixo a moderado. Manter plano de anticoagulação oral conforme indicação do CHA₂DS₂-VASc com monitoramento de rotina.';
    condutas = [
      'Manter monitoramento anual de função renal e hepática.',
      'Orientar o paciente sobre sinais de sangramento maior (fezes escuras como piche, hematúria, hematomas espontâneos extensos).',
      'Alertar contra o uso inadvertido de anti-inflamatórios (AINEs) por automedicação.'
    ];
  }

  return {
    pontos,
    taxaHemorragiaAno,
    estrato,
    severidade,
    recomendacao,
    condutas
  };
}

/* ======================================================================
   6. RISCO CARDIOVASCULAR APS (SBC / HEARTS-OMS)
   ====================================================================== */
export function calcularRiscoCardiovascularAps(dados = {}) {
  const idade = Number(dados.idade);
  const pas = Number(dados.pas);
  const ct = Number(dados.colesterolTotal);
  const hdl = Number(dados.hdl);
  const isFem = dados.sexo === 'F';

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

/* ======================================================================
   7. ESCORE DE WELLS PARA TVP (TROMBOSE VENOSA PROFUNDA)
   ====================================================================== */
export function calcularWellsTvp(fatores = {}) {
  let pontos = 0;
  if (fatores.cancer) pontos += 1;
  if (fatores.paralisia) pontos += 1;
  if (fatores.acamado) pontos += 1;
  if (fatores.dorTrajeto) pontos += 1;
  if (fatores.edemaMembro) pontos += 1;
  if (fatores.edemaPanturrilha) pontos += 1;
  if (fatores.cacifo) pontos += 1;
  if (fatores.veiasColaterais) pontos += 1;
  if (fatores.tvpPrevia) pontos += 1;
  if (fatores.diagAlternativo) pontos -= 2;

  const provavel = pontos >= 2;
  const severidade = provavel ? 'danger' : (pontos >= 1 ? 'warn' : 'ok');
  const estratoDicotomico = provavel ? 'TVP PROVÁVEL' : 'TVP IMPROVÁVEL';

  let estratoTris;
  let probEstimada;
  if (pontos >= 3) {
    estratoTris = 'Alta Probabilidade';
    probEstimada = '~75%';
  } else if (pontos >= 1) {
    estratoTris = 'Probabilidade Moderada';
    probEstimada = '~17%';
  } else {
    estratoTris = 'Baixa Probabilidade';
    probEstimada = '~3%';
  }

  let condutas = [];
  if (provavel) {
    condutas = [
      'Encaminhar para Ultrassonografia Doppler Venoso de Membros Inferiores em caráter de urgência.',
      'Não realizar massagens nem deambulação vigorosa no membro afetado.',
      'Se o tempo estimado para o exame for superior a 4–6 horas e o risco hemorrágico for baixo, considerar dose inicial de anticoagulante parenteral (ex.: Enoxaparina 1 mg/kg SC 12/12h).',
      'Não é necessário solicitar D-dímero quando a probabilidade pré-teste já for alta.'
    ];
  } else {
    condutas = [
      'Solicitar dosagem de D-dímero de alta sensibilidade como teste de exclusão inicial.',
      'D-dímero normal (< 500 ng/mL ou valor ajustado por idade [idade x 10 em > 50 anos]): TVP DESCARTADA com segurança (VPN > 99%).',
      'D-dímero elevado: realizar Ultrassom Doppler venoso para confirmação diagnóstica.',
      'Investigar diagnósticos alternativos na APS: celulite/erisipela, cisto de Baker roto, insuficiência venosa crônica ou rotura muscular (síndrome da pedrada).'
    ];
  }

  return {
    pontos,
    provavel,
    estratoDicotomico,
    estratoTris,
    probEstimada,
    severidade,
    condutas
  };
}

/* ======================================================================
   8. ESCORE DE WELLS PARA TEP (TROMBOEMBOLISMO PULMONAR)
   ====================================================================== */
export function calcularWellsTep(fatores = {}) {
  let pontos = 0;
  if (fatores.sintomasTvp) pontos += 3.0;
  if (fatores.diagAltMenosProvavel) pontos += 3.0;
  if (fatores.fcMaior100) pontos += 1.5;
  if (fatores.imobilizacaoCirurgia) pontos += 1.5;
  if (fatores.tepTvpPrevio) pontos += 1.5;
  if (fatores.hemoptise) pontos += 1.0;
  if (fatores.cancer) pontos += 1.0;

  pontos = Math.round(pontos * 10) / 10;
  const provavel = pontos > 4.0;
  const severidade = provavel ? 'danger' : (pontos >= 2.0 ? 'warn' : 'ok');
  const estratoDicotomico = provavel ? 'TEP PROVÁVEL' : 'TEP IMPROVÁVEL';

  let estratoTris;
  let probEstimada;
  if (pontos > 6.0) {
    estratoTris = 'Alta Probabilidade Clínica';
    probEstimada = '> 65%';
  } else if (pontos >= 2.0) {
    estratoTris = 'Probabilidade Clínica Intermediária';
    probEstimada = '~30%';
  } else {
    estratoTris = 'Baixa Probabilidade Clínica';
    probEstimada = '< 10%';
  }

  let condutas = [];
  if (provavel) {
    condutas = [
      'Encaminhamento IMEDIATO para Serviço de Emergência Hospitalar (Angiotomografia de Tórax protocolada para TEP).',
      'Monitorização contínua de sinais vitais: oximetria de pulso contínua, PA e FC na unidade.',
      'Oxigenoterapia sob máscara ou cateter se SpO2 < 92%. Acesso venoso periférico calibroso.',
      'ATENÇÃO: Em caso de instabilidade hemodinâmica (PAS < 90 mmHg, choque obstrutivo), acionar SAMU com suporte avançado (UTI móvel).',
      'Não atrasar o transporte nem solicitar D-dímero em casos com TEP provável.'
    ];
  } else {
    condutas = [
      'Solicitar D-dímero de alta sensibilidade para triagem e exclusão diagnóstica.',
      'D-dímero negativo (< 500 ng/mL ou valor ajustado pela idade): TEP descartado sem necessidade de angiotomografia.',
      'D-dímero positivo: encaminhar para Angiotomografia pulmonar.',
      'Se o paciente tiver 0 pontos de Wells e preencher todos os critérios PERC (idade < 50, FC < 100, SpO2 >= 95%, sem edema unilateral, sem hemoptise, sem hormonioterapia, sem cirurgia recente, sem TVP/TEP prévio), o TEP pode ser descartado clinicamente.'
    ];
  }

  return {
    pontos,
    provavel,
    estratoDicotomico,
    estratoTris,
    probEstimada,
    severidade,
    condutas
  };
}

/* ======================================================================
   9. ESCORE DE CHILD-PUGH (CIRROSE HEPÁTICA)
   ====================================================================== */
export function calcularChildPugh(dados = {}) {
  const enc = Number(dados.encefalopatia) || 1;
  const asc = Number(dados.ascite) || 1;
  const bil = Number(dados.bilirrubina) || 1;
  const alb = Number(dados.albumina) || 1;
  const inr = Number(dados.inr) || 1;

  const pontos = enc + asc + bil + alb + inr;

  let classe = 'A';
  let descricao = '';
  let severidade = 'ok';
  let sobrevida1Ano = '';
  let sobrevida2Anos = '';
  let mortalidadeCirurgica = '';
  let condutas = [];

  if (pontos <= 6) {
    classe = 'A';
    descricao = 'Child-Pugh A — Doença Hepática Bem Compensada';
    severidade = 'ok';
    sobrevida1Ano = '100%';
    sobrevida2Anos = '85%';
    mortalidadeCirurgica = '~10%';
    condutas = [
      'Ajuste farmacológico: a maioria dos medicamentos de uso habitual pode ser utilizada com acompanhamento.',
      'Evitar AINEs mesmo em cirrose compensada (risco de descompensação com ascite, hemorragia digestiva e lesão renal). Preferir dipirona ou paracetamol (máx. 2 g/dia).',
      'Rastreamento periódico de Carcinoma Hepatocelular (CHC): Ultrassom de abdome total + Alfa-fetoproteína a cada 6 meses.',
      'Endoscopia Digestiva Alta (EDA) para rastreio de varizes de esôfago conforme protocolo.'
    ];
  } else if (pontos <= 9) {
    classe = 'B';
    descricao = 'Child-Pugh B — Comprometimento Funcional Significativo';
    severidade = 'warn';
    sobrevida1Ano = '80%';
    sobrevida2Anos = '60%';
    mortalidadeCirurgica = '~30%';
    condutas = [
      'Ajuste posológico obrigatório: reduzir a dose de fármacos com metabolização hepática em 25% a 50% ou aumentar intervalos.',
      'CONTRAINDICADOS: AINEs (absoluto), sedativos/benzodiazepínicos potentes (precipitam encefalopatia) e opioides em doses plenas.',
      'Manejo de ascite: restrição de sódio dietético (2 g/dia) associada a Espironolactona 100 mg + Furosemida 40 mg (relação 100:40).',
      'Encaminhar para acompanhamento conjunto com Hepatologia / Gastroenterologia via SISREG.'
    ];
  } else {
    classe = 'C';
    descricao = 'Child-Pugh C — Doença Hepática Descompensada Grave';
    severidade = 'danger';
    sobrevida1Ano = '45%';
    sobrevida2Anos = '35%';
    mortalidadeCirurgica = '75% a 80% (cirurgias eletivas formalmente contraindicadas)';
    condutas = [
      'Contraindicação da grande maioria de fármacos depurados pelo fígado. Risco extremo de toxicidade e encefalopatia.',
      'Uso de Lactulose via oral para manutenção de 2 a 3 evacuações pastosas/dia na encefalopatia.',
      'Profilaxia de Peritonite Bacteriana Espontânea (PBE) com antimicrobiano (Ciprofloxacino ou Sulfametoxazol+Trimetoprima) se indicado.',
      'Encaminhamento PRIORITÁRIO para centro especializado de avaliação de Transplante Hepático.'
    ];
  }

  return {
    pontos,
    classe,
    descricao,
    severidade,
    sobrevida1Ano,
    sobrevida2Anos,
    mortalidadeCirurgica,
    condutas
  };
}

/* ======================================================================
   CLASSE PRINCIPAL CALCULADORAS UBS (INTEGRAÇÃO E RENDERIZAÇÃO)
   ====================================================================== */
export class CalculadorasUbs {
  constructor(container, options = {}) {
    this.container = container;
    this.prescritor = options.prescritor || null;
    this.onNavigateTab = typeof options.onNavigateTab === 'function' ? options.onNavigateTab : null;

    this.subAbaAtiva = 'renal';

    this.state = {
      renal: { creatinina: '', idade: '', sexo: '', peso: '' },
      ped: { peso: '', protocoloId: 'amoxicilina-padrao' },
      curb: { c: false, u: false, r: false, b: false, idade65: false },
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
      hasbled: {
        h: false,
        aRenal: false,
        aHepatico: false,
        s: false,
        b: false,
        l: false,
        e: false,
        dDrogas: false,
        dAlcool: false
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
      },
      wellsTvp: {
        cancer: false,
        paralisia: false,
        acamado: false,
        dorTrajeto: false,
        edemaMembro: false,
        edemaPanturrilha: false,
        cacifo: false,
        veiasColaterais: false,
        tvpPrevia: false,
        diagAlternativo: false
      },
      wellsTep: {
        sintomasTvp: false,
        diagAltMenosProvavel: false,
        fcMaior100: false,
        imobilizacaoCirurgia: false,
        tepTvpPrevio: false,
        hemoptise: false,
        cancer: false
      },
      childPugh: {
        encefalopatia: 1,
        ascite: 1,
        bilirrubina: 1,
        albumina: 1,
        inr: 1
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

  ativarSubAba(subAbaId) {
    this.subAbaAtiva = subAbaId;
    this.render();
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
          <p class="calc-card-sub">Estadiamento KDIGO e detecção automática de ajuste renal/geriátrico para o simulador de prescrição.</p>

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
                  Sincronizar Perfil (${res.flagClCrMenor30 ? 'DRC < 30' : 'Sem DRC grave'}${res.flagIdoso ? ' + Idoso >= 65a' : ''}) na prescrição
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
    const grupos = [...new Set(PROTOCOLOS_PEDIATRICOS.map((p) => p.grupo))];

    let resultado;
    if (!res) {
      resultado = '<p class="calc-card-sub">Informe um peso pediátrico válido entre 2 kg e 120 kg.</p>';
    } else if (res.foraDaFaixa) {
      resultado = `<div class="calc-teto-alert">⚠ ${escapeHtml(res.aviso)}</div>`;
    } else {
      resultado = `
        <div class="calc-kpi-row">
          <div class="calc-kpi">
            <span class="calc-kpi__label">Dose por tomada</span>
            <strong class="calc-kpi__val">${escapeHtml(res.doseLabel)}</strong>
            ${res.doseDetalhe ? `<small class="calc-kpi__sub">${escapeHtml(res.doseDetalhe)}</small>` : ''}
            ${res.proto.remumeN ? `<span class="ubs-badge ubs-badge--remume">REMUME #${res.proto.remumeN}</span>` : ''}
          </div>
          ${res.limitadoTeto ? '<div class="calc-teto-alert">⚠ Dose limitada ao teto máximo (dose/dia do adulto).</div>' : ''}
        </div>

        <div class="calc-rx-box">
          <strong>Posologia sugerida para a prescrição:</strong>
          <p>${escapeHtml(res.posologiaFormatada)}</p>
          ${res.proto.indicacao ? `<small><strong>Indicação:</strong> ${escapeHtml(res.proto.indicacao)}</small><br />` : ''}
          <small><strong>Orientação:</strong> ${escapeHtml(res.proto.orientacao)}</small>
        </div>

        <div class="calc-actions-bar">
          <button type="button" class="btn btn--primary btn--sm" data-calc-add-ped>
            + Enviar para o simulador de prescrição
          </button>
        </div>`;
    }

    return `
      <div class="calc-grid">
        <div class="card calc-form-card">
          <h3 class="calc-card-title">Calculadora de Dose Pediátrica por Peso</h3>
          <p class="calc-card-sub">mg/kg → mL, gotas ou comprimidos, com teto de dose e aviso de peso mínimo. ${PROTOCOLOS_PEDIATRICOS.length} apresentações da APS.</p>

          <div class="calc-fields-row">
            <label class="rx-field">
              <span>Peso da criança (kg)</span>
              <input type="number" step="0.1" min="2" max="120" class="input" data-calc-model="ped.peso" value="${escapeHtml(peso)}" />
            </label>
            <label class="rx-field" style="grid-column: span 2;">
              <span>Medicamento / apresentação</span>
              <select class="input" data-calc-model="ped.protocoloId">
                ${grupos
                  .map(
                    (g) => `<optgroup label="${escapeHtml(g)}">${PROTOCOLOS_PEDIATRICOS.filter((p) => p.grupo === g)
                      .map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === protocoloId ? 'selected' : ''}>${escapeHtml(p.nome)}</option>`)
                      .join('')}</optgroup>`
                  )
                  .join('')}
              </select>
            </label>
          </div>
        </div>

        <div class="card calc-result-card calc-result-card--ok">
          ${resultado}
        </div>
      </div>
    `;
  }

  #renderAbaCurb65() {
    const f = this.state.curb;
    const res = calcularCurb65(f);

    const itens = [
      { key: 'c', label: 'C — Confusão Mental aguda (desorientação em tempo/espaço ou teste cognitivo alterado) (+1)' },
      { key: 'u', label: 'U — Ureia sérica > 50 mg/dL (ou BUN > 19 mg/dL) (+1)' },
      { key: 'r', label: 'R — Frequência Respiratória >= 30 irpm (taquipneia marcante) (+1)' },
      { key: 'b', label: 'B — Pressão Arterial: PAS < 90 mmHg ou PAD <= 60 mmHg (+1)' },
      { key: 'idade65', label: '65 — Idade >= 65 anos (+1)' }
    ];

    return `
      <div class="calc-grid">
        <div class="card calc-form-card">
          <h3 class="calc-card-title">Escore CURB-65 (Pneumonia Adquirida na Comunidade)</h3>
          <p class="calc-card-sub">Estratificação de mortalidade em 30 dias e decisão de local de tratamento (ambulatorial vs. enfermaria vs. UTI).</p>

          <div class="calc-check-list">
            ${itens
              .map(
                (it) => `
              <label class="calc-check-item">
                <input type="checkbox" data-calc-curb="${escapeHtml(it.key)}" ${f[it.key] ? 'checked' : ''} />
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
              <span class="calc-kpi__label">Pontuação CURB-65</span>
              <strong class="calc-kpi__val">${res.pontos} <small>ponto(s)</small></strong>
              <span class="ubs-badge ubs-badge--${res.severidade}">${escapeHtml(res.estratificacao)}</span>
            </div>
            <div class="calc-kpi">
              <span class="calc-kpi__label">Mortalidade Estimada</span>
              <strong class="calc-kpi__val">${escapeHtml(res.mortalidade)}</strong>
              <span class="calc-kpi__hint">Risco em 30 dias</span>
            </div>
          </div>

          <p class="calc-result-desc"><strong>Local de Tratamento Recomendado:</strong> ${escapeHtml(res.localTratamento)}</p>

          <ul class="calc-conduta-list">
            ${res.condutas.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
          </ul>

          ${
            res.podeTratarUbs
              ? `
            <div class="calc-actions-bar">
              <button type="button" class="btn btn--primary btn--sm" data-calc-add-amoxi>
                + Prescrever Amoxicilina 500 mg (Tratamento Domiciliar)
              </button>
            </div>
          `
              : ''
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
                + Prescrever Varfarina 5 mg no simulador
              </button>
            </div>
          `
              : ''
          }
        </div>
      </div>
    `;
  }

  #renderAbaHasBled() {
    const f = this.state.hasbled;
    const res = calcularHasBled(f);

    const itens = [
      { key: 'h', label: 'H — Hipertensão Descontrolada (PAS > 160 mmHg sustentada) (+1)' },
      { key: 'aRenal', label: 'A — Disfunção Renal Crônica (diálise, transplante ou Cr >= 2,26 mg/dL) (+1)' },
      { key: 'aHepatico', label: 'A — Doença Hepática Crônica grave (cirrose, bilirrubina > 2x ou transaminases > 3x) (+1)' },
      { key: 's', label: 'S — Histórico prévio de Acidente Vascular Cerebral (AVC) (+1)' },
      { key: 'b', label: 'B — Histórico ou predisposição a Sangramento Maior (ex.: úlcera péptica hemorrágica recente) (+1)' },
      { key: 'l', label: 'L — INR Lábil em uso de varfarina (tempo em faixa terapêutica TTR < 60%) (+1)' },
      { key: 'e', label: 'E — Idade > 65 anos (+1)' },
      { key: 'dDrogas', label: 'D — Uso concomitante de Antiagregantes (AAS, clopidogrel) ou AINEs (+1)' },
      { key: 'dAlcool', label: 'D — Consumo abusivo de Álcool (>= 8 doses/semana) (+1)' }
    ];

    return `
      <div class="calc-grid">
        <div class="card calc-form-card">
          <h3 class="calc-card-title">Escore HAS-BLED (Risco Hemorrágico em FA)</h3>
          <p class="calc-card-sub">Avaliação do risco de sangramento maior em anticoagulação oral e correção de fatores modificáveis.</p>

          <div class="calc-check-list">
            ${itens
              .map(
                (it) => `
              <label class="calc-check-item">
                <input type="checkbox" data-calc-hasbled="${escapeHtml(it.key)}" ${f[it.key] ? 'checked' : ''} />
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
              <span class="calc-kpi__label">Pontuação HAS-BLED</span>
              <strong class="calc-kpi__val">${res.pontos} <small>ponto(s)</small></strong>
              <span class="ubs-badge ubs-badge--${res.severidade}">${escapeHtml(res.estrato)}</span>
            </div>
            <div class="calc-kpi">
              <span class="calc-kpi__label">Taxa de Sangramento Maior</span>
              <strong class="calc-kpi__val">${escapeHtml(res.taxaHemorragiaAno)} <small>/ ano</small></strong>
            </div>
          </div>

          <p class="calc-result-desc">${escapeHtml(res.recomendacao)}</p>

          <ul class="calc-conduta-list">
            ${res.condutas.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
          </ul>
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
            res.severidade !== 'ok' && res.severidade !== 'info'
              ? `
            <div class="calc-actions-bar">
              <button type="button" class="btn btn--primary btn--sm" data-calc-add-estatina>
                + Prescrever Sinvastatina 20 mg no simulador
              </button>
            </div>
          `
              : ''
          }
        </div>
      </div>
    `;
  }

  #renderAbaWellsTvp() {
    const f = this.state.wellsTvp;
    const res = calcularWellsTvp(f);

    const itens = [
      { key: 'cancer', label: 'Câncer ativo (tratamento em curso, nos últimos 6 meses ou cuidados paliativos) (+1)' },
      { key: 'paralisia', label: 'Paralisia, paresia ou imobilização gessada recente de membro inferior (+1)' },
      { key: 'acamado', label: 'Acamado recentemente >= 3 dias ou cirurgia de grande porte nas últimas 12 semanas (+1)' },
      { key: 'dorTrajeto', label: 'Dor localizada à palpação profunda ao longo do trajeto do sistema venoso profundo (+1)' },
      { key: 'edemaMembro', label: 'Edema de todo o membro inferior afetado (+1)' },
      { key: 'edemaPanturrilha', label: 'Assimetria de panturrilha >= 3 cm (medida 10 cm abaixo da tuberosidade tibial) (+1)' },
      { key: 'cacifo', label: 'Edema depressível (com cacifo) mais acentuado na perna sintomática (+1)' },
      { key: 'veiasColaterais', label: 'Veias superficiais colaterais visíveis (não varicosas) (+1)' },
      { key: 'tvpPrevia', label: 'Histórico prévio de Trombose Venosa Profunda comprovada (+1)' },
      { key: 'diagAlternativo', label: 'Diagnóstico alternativo pelo menos tão provável quanto TVP (ex.: celulite, rotura de cisto de Baker) (-2)' }
    ];

    return `
      <div class="calc-grid">
        <div class="card calc-form-card">
          <h3 class="calc-card-title">Escore de Wells para Trombose Venosa Profunda (TVP)</h3>
          <p class="calc-card-sub">Estratificação pré-teste para decisão de dosagem de D-dímero vs. Ultrassonografia Doppler venosa de urgência.</p>

          <div class="calc-check-list">
            ${itens
              .map(
                (it) => `
              <label class="calc-check-item">
                <input type="checkbox" data-calc-tvp="${escapeHtml(it.key)}" ${f[it.key] ? 'checked' : ''} />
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
              <span class="ubs-badge ubs-badge--${res.severidade}">${escapeHtml(res.estratoDicotomico)}</span>
            </div>
            <div class="calc-kpi">
              <span class="calc-kpi__label">Probabilidade Clínica</span>
              <strong class="calc-kpi__val">${escapeHtml(res.probEstimada)}</strong>
              <span class="calc-kpi__hint">${escapeHtml(res.estratoTris)}</span>
            </div>
          </div>

          <p class="calc-result-desc"><strong>Conduta Diagnóstica Recomendada:</strong></p>
          <ul class="calc-conduta-list">
            ${res.condutas.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  #renderAbaWellsTep() {
    const f = this.state.wellsTep;
    const res = calcularWellsTep(f);

    const itens = [
      { key: 'sintomasTvp', label: 'Sinais ou sintomas clínicos de TVP (edema assimétrico, dor à palpação) (+3.0)' },
      { key: 'diagAltMenosProvavel', label: 'Diagnóstico alternativo menos provável do que TEP (+3.0)' },
      { key: 'fcMaior100', label: 'Frequência Cardíaca > 100 bpm (taquicardia) (+1.5)' },
      { key: 'imobilizacaoCirurgia', label: 'Imobilização >= 3 dias ou cirurgia nas últimas 4 semanas (+1.5)' },
      { key: 'tepTvpPrevio', label: 'Histórico prévio de TEP ou TVP documentado (+1.5)' },
      { key: 'hemoptise', label: 'Presença de Hemoptise (+1.0)' },
      { key: 'cancer', label: 'Câncer ativo (tratamento em curso, nos últimos 6 meses ou paliativo) (+1.0)' }
    ];

    return `
      <div class="calc-grid">
        <div class="card calc-form-card">
          <h3 class="calc-card-title">Escore de Wells para Tromboembolismo Pulmonar (TEP)</h3>
          <p class="calc-card-sub">Estratificação clínica de risco para decisão de D-dímero vs. Angiotomografia Pulmonar de Emergência.</p>

          <div class="calc-check-list">
            ${itens
              .map(
                (it) => `
              <label class="calc-check-item">
                <input type="checkbox" data-calc-tep="${escapeHtml(it.key)}" ${f[it.key] ? 'checked' : ''} />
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
              <span class="ubs-badge ubs-badge--${res.severidade}">${escapeHtml(res.estratoDicotomico)}</span>
            </div>
            <div class="calc-kpi">
              <span class="calc-kpi__label">Probabilidade Clínica</span>
              <strong class="calc-kpi__val">${escapeHtml(res.probEstimada)}</strong>
              <span class="calc-kpi__hint">${escapeHtml(res.estratoTris)}</span>
            </div>
          </div>

          <p class="calc-result-desc"><strong>Diretriz de Conduta:</strong></p>
          <ul class="calc-conduta-list">
            ${res.condutas.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  #renderAbaChildPugh() {
    const d = this.state.childPugh;
    const res = calcularChildPugh(d);

    return `
      <div class="calc-grid">
        <div class="card calc-form-card">
          <h3 class="calc-card-title">Escore de Child-Pugh (Cirrose Hepática)</h3>
          <p class="calc-card-sub">Classificação prognóstica de gravidade da cirrose e diretrizes de ajuste posológico de fármacos na APS.</p>

          <div class="calc-fields-row" style="grid-template-columns: 1fr;">
            <div class="calc-radio-group">
              <span class="calc-radio-label">1. Encefalopatia Hepática:</span>
              <label class="calc-radio-option">
                <input type="radio" name="cp-enc" data-calc-child="encefalopatia" value="1" ${d.encefalopatia == 1 ? 'checked' : ''} />
                <span>Ausente (1 ponto)</span>
              </label>
              <label class="calc-radio-option">
                <input type="radio" name="cp-enc" data-calc-child="encefalopatia" value="2" ${d.encefalopatia == 2 ? 'checked' : ''} />
                <span>Grau 1 ou 2: confusão leve, inversão ciclo sono-vigília, asterixis leve (2 pontos)</span>
              </label>
              <label class="calc-radio-option">
                <input type="radio" name="cp-enc" data-calc-child="encefalopatia" value="3" ${d.encefalopatia == 3 ? 'checked' : ''} />
                <span>Grau 3 ou 4: sonolência acentuada, torpor ou coma (3 pontos)</span>
              </label>
            </div>

            <div class="calc-radio-group">
              <span class="calc-radio-label">2. Ascite:</span>
              <label class="calc-radio-option">
                <input type="radio" name="cp-asc" data-calc-child="ascite" value="1" ${d.ascite == 1 ? 'checked' : ''} />
                <span>Ausente (1 ponto)</span>
              </label>
              <label class="calc-radio-option">
                <input type="radio" name="cp-asc" data-calc-child="ascite" value="2" ${d.ascite == 2 ? 'checked' : ''} />
                <span>Leve a moderada: responsiva a diuréticos (2 pontos)</span>
              </label>
              <label class="calc-radio-option">
                <input type="radio" name="cp-asc" data-calc-child="ascite" value="3" ${d.ascite == 3 ? 'checked' : ''} />
                <span>Grave, tensa ou refratária a diuréticos (3 pontos)</span>
              </label>
            </div>

            <div class="calc-radio-group">
              <span class="calc-radio-label">3. Bilirrubina Total (mg/dL):</span>
              <label class="calc-radio-option">
                <input type="radio" name="cp-bil" data-calc-child="bilirrubina" value="1" ${d.bilirrubina == 1 ? 'checked' : ''} />
                <span>< 2,0 mg/dL (1 ponto)</span>
              </label>
              <label class="calc-radio-option">
                <input type="radio" name="cp-bil" data-calc-child="bilirrubina" value="2" ${d.bilirrubina == 2 ? 'checked' : ''} />
                <span>2,0 a 3,0 mg/dL (2 pontos)</span>
              </label>
              <label class="calc-radio-option">
                <input type="radio" name="cp-bil" data-calc-child="bilirrubina" value="3" ${d.bilirrubina == 3 ? 'checked' : ''} />
                <span>> 3,0 mg/dL (3 pontos)</span>
              </label>
            </div>

            <div class="calc-radio-group">
              <span class="calc-radio-label">4. Albumina Sérica (g/dL):</span>
              <label class="calc-radio-option">
                <input type="radio" name="cp-alb" data-calc-child="albumina" value="1" ${d.albumina == 1 ? 'checked' : ''} />
                <span>> 3,5 g/dL (1 ponto)</span>
              </label>
              <label class="calc-radio-option">
                <input type="radio" name="cp-alb" data-calc-child="albumina" value="2" ${d.albumina == 2 ? 'checked' : ''} />
                <span>2,8 a 3,5 g/dL (2 pontos)</span>
              </label>
              <label class="calc-radio-option">
                <input type="radio" name="cp-alb" data-calc-child="albumina" value="3" ${d.albumina == 3 ? 'checked' : ''} />
                <span>< 2,8 g/dL (3 pontos)</span>
              </label>
            </div>

            <div class="calc-radio-group">
              <span class="calc-radio-label">5. Tempo de Protrombina (INR):</span>
              <label class="calc-radio-option">
                <input type="radio" name="cp-inr" data-calc-child="inr" value="1" ${d.inr == 1 ? 'checked' : ''} />
                <span>INR < 1,70 (TP prolongado < 4 segundos) (1 ponto)</span>
              </label>
              <label class="calc-radio-option">
                <input type="radio" name="cp-inr" data-calc-child="inr" value="2" ${d.inr == 2 ? 'checked' : ''} />
                <span>INR 1,70 a 2,30 (TP prolongado 4 a 6 segundos) (2 pontos)</span>
              </label>
              <label class="calc-radio-option">
                <input type="radio" name="cp-inr" data-calc-child="inr" value="3" ${d.inr == 3 ? 'checked' : ''} />
                <span>INR > 2,30 (TP prolongado > 6 segundos) (3 pontos)</span>
              </label>
            </div>
          </div>
        </div>

        <div class="card calc-result-card calc-result-card--${res.severidade}">
          <div class="calc-kpi-row">
            <div class="calc-kpi">
              <span class="calc-kpi__label">Pontuação Total</span>
              <strong class="calc-kpi__val">${res.pontos} <small>pontos</small></strong>
              <span class="ubs-badge ubs-badge--${res.severidade}">Classe ${res.classe}</span>
            </div>
            <div class="calc-kpi">
              <span class="calc-kpi__label">Sobrevida Estimada (1 ano / 2 anos)</span>
              <strong class="calc-kpi__val">${escapeHtml(res.sobrevida1Ano)} <small>/ ${escapeHtml(res.sobrevida2Anos)}</small></strong>
              <span class="calc-kpi__hint">Mortalidade cirúrgica: ${escapeHtml(res.mortalidadeCirurgica)}</span>
            </div>
          </div>

          <p class="calc-result-desc"><strong>${escapeHtml(res.descricao)}</strong></p>

          <p class="calc-result-desc"><strong>Manejo Clínico e Ajuste de Fármacos na APS:</strong></p>
          <ul class="calc-conduta-list">
            ${res.condutas.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
          </ul>
        </div>
      </div>
    `;
  }

  render() {
    if (!this.container) return;

    const abas = [
      { id: 'renal', label: 'TFG Renal (CKD-EPI)' },
      { id: 'pediatria', label: 'Dose Pediátrica' },
      { id: 'curb65', label: 'CURB-65 (PAC)' },
      { id: 'cha2', label: 'CHA₂DS₂-VASc (FA)' },
      { id: 'hasbled', label: 'HAS-BLED (Sangramento)' },
      { id: 'rcv', label: 'Risco Cardiovascular' },
      { id: 'wellsTvp', label: 'Wells TVP (Trombose)' },
      { id: 'wellsTep', label: 'Wells TEP (Embolia)' },
      { id: 'childPugh', label: 'Child-Pugh (Cirrose)' }
    ];

    let conteudoSubAba = '';
    if (this.subAbaAtiva === 'renal') conteudoSubAba = this.#renderAbaRenal();
    else if (this.subAbaAtiva === 'pediatria') conteudoSubAba = this.#renderAbaPediatria();
    else if (this.subAbaAtiva === 'curb65') conteudoSubAba = this.#renderAbaCurb65();
    else if (this.subAbaAtiva === 'cha2') conteudoSubAba = this.#renderAbaCha2();
    else if (this.subAbaAtiva === 'hasbled') conteudoSubAba = this.#renderAbaHasBled();
    else if (this.subAbaAtiva === 'rcv') conteudoSubAba = this.#renderAbaRcv();
    else if (this.subAbaAtiva === 'wellsTvp') conteudoSubAba = this.#renderAbaWellsTvp();
    else if (this.subAbaAtiva === 'wellsTep') conteudoSubAba = this.#renderAbaWellsTep();
    else if (this.subAbaAtiva === 'childPugh') conteudoSubAba = this.#renderAbaChildPugh();
    else conteudoSubAba = this.#renderAbaRenal();

    this.container.innerHTML = `
      <div class="calc-shell">
        <div class="card calc-nav-card">
          <div class="calc-nav-head">
            <div>
              <h2 class="rx-title">Calculadoras clínicas beira-leito</h2>
              <p class="rx-sub">9 ferramentas de estratificação de risco e apoio à decisão conectadas diretamente ao simulador de prescrição.</p>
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
        if (!res || res.foraDaFaixa) return;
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
          fonte: `Calculadora pediátrica (peso: ${res.peso} kg)`
        });
        return;
      }

      const addAmoxiBtn = e.target.closest('[data-calc-add-amoxi]');
      if (addAmoxiBtn) {
        this.#enviarItemAoPrescritor({
          id: 'amoxicilina-500',
          nome: 'Amoxicilina',
          ativo: 'amoxicilina',
          concentracao: '500 mg',
          forma: 'Cápsula',
          via: 'Oral',
          posologia: 'Tomar 01 cápsula (500 mg) por via oral, de 8 em 8 horas, por 7 dias.',
          quantidade: '21 cápsulas',
          duracao: '7 dias',
          orientacoes: 'Completar rigorosamente os 7 dias de tratamento mesmo após alívio dos sintomas. Retornar se febre > 48h.',
          remumeN: 15,
          fonte: 'Calculadora CURB-65 (Tratamento Ambulatorial de PAC)'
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
          fonte: 'Calculadora CHA2DS2-VASc'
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
          fonte: 'Calculadora de risco cardiovascular'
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

      const curbKey = e.target.dataset?.calcCurb;
      if (curbKey) {
        this.state.curb[curbKey] = Boolean(e.target.checked);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaCurb65();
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

      const hasbledKey = e.target.dataset?.calcHasbled;
      if (hasbledKey) {
        this.state.hasbled[hasbledKey] = Boolean(e.target.checked);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaHasBled();
        return;
      }

      const tvpKey = e.target.dataset?.calcTvp;
      if (tvpKey) {
        this.state.wellsTvp[tvpKey] = Boolean(e.target.checked);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaWellsTvp();
        return;
      }

      const tepKey = e.target.dataset?.calcTep;
      if (tepKey) {
        this.state.wellsTep[tepKey] = Boolean(e.target.checked);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaWellsTep();
        return;
      }

      const childKey = e.target.dataset?.calcChild;
      if (childKey) {
        this.state.childPugh[childKey] = Number(e.target.value);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaChildPugh();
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