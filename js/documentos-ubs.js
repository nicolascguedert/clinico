/**
 * js/documentos-ubs.js
 * Módulo de Documentos Clínicos, Encaminhamentos SISREG, Solicitações de Exames APS e Atestados (v2.7.0 - Fase 7)
 * Otimizado para colagem limpa no prontuário eletrônico e-SUS PEC.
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

export const MODELOS_SISREG_UBS = [
  {
    id: 'sisreg-cardio',
    especialidade: 'Cardiologia Adulto (SISREG)',
    prioridade: 'Prioridade Vermelha/Amarela conforme sinais de alarme',
    cid10: 'I10 / I25 / I50 / I48',
    ciap2: 'K86 / K74 / K77 / K78',
    examesObrigatorios: [
      'ECG de 12 repouso recente (obrigatório)',
      'Creatinina, K+, Na+, Glicemia jejum, Perfil lipídico, Hemograma, TSH',
      'Radiografia de tórax PA/perfil (se suspeita de IC ou cardiomegalia)',
      'Ecocardiograma transtorácico (se já realizado)'
    ],
    criteriosRegulacao:
      'HAS refratária (>= 3 anti-hipertensivos em dose plena incluindo tiazídico), suspeita de angina/DAC estável, IC sintomática (NYHA II–IV) ou arritmia complexa/FA para controle de ritmo.',
    textoModelo: `ENCAMINHAMENTO PARA CARDIOLOGIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [HAS resistente / Investigação de dor torácica estável / Insuficiência Cardíaca / Fibrilação Atrial]
Quadro Clínico & Exame Físico: Paciente de [IDADE] anos, acompanhado na UBS por [COMORBIDADES]. Refere [SINTOMAS, CLASSE FUNCIONAL NYHA, DOR TORÁCICA TÍPICA/ATÍPICA, DISPNEIA PAROXÍSTICA NOTURNA]. Exame físico: PA [___x___] mmHg, FC [___] bpm, ritmo [regular/irregular], ausculta pulmonar [limpa/estertores], ausculta cardíaca [BRNF/sopros], edema MMII [ausente/presente].
Terapêutica em Uso (doses): [Ex.: Losartana 50 mg 12/12h, Hidroclorotiazida 25 mg/dia, Anlodipino 10 mg/dia, Sinvastatina 20 mg/dia, AAS 100 mg/dia].
Exames Complementares Anexos:
- ECG (data __/__/__): [ritmo, FC, sobrecargas, alterações de repolarização].
- Laboratório (data __/__/__): Cr [___] mg/dL (TFG [___] mL/min), K+ [___], LDL [___], HbA1c [___]%.
- Rx Tórax / Eco (se houver): [descrever].
Justificativa para Atenção Especializada: [Descrever refratariedade terapêutica na APS, necessidade de estratificação isquêmica ou ajuste especializado].`
  },
  {
    id: 'sisreg-nefro',
    especialidade: 'Nefrologia Adulto (SISREG)',
    prioridade: 'Alta Prioridade se TFG < 30 mL/min/1,73m² ou queda rápida > 5 mL/min/ano',
    cid10: 'N18.3 / N18.4 / N18.5',
    ciap2: 'U99',
    examesObrigatorios: [
      '2 dosagens de Creatinina sérica com intervalo >= 3 meses (calculando TFG CKD-EPI)',
      'Relação Albumina/Creatinina urinária (RAC) em amostra isolada',
      'EAS (Urina tipo I) com sedimentoscopia (pesquisa de hematúria dismórfica/cilindros)',
      'Potássio, Sódio, Cálcio, Fósforo, Hemograma, Ácido Úrico e Glicemia/HbA1c',
      'Ultrassonografia de rins e vias urinárias'
    ],
    criteriosRegulacao:
      'TFG < 30 mL/min/1,73m² (estágios G4–G5), albuminúria grave (RAC >= 300 mg/g) persistente apesar de IECA/BRA, hematúria glomerular ou perda acelerada de função renal.',
    textoModelo: `ENCAMINHAMENTO PARA NEFROLOGIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: Doença Renal Crônica Estágio [G3b / G4 / G5] — [Etiologia provável: Nefropatia Diabética / Nefroesclerose Hipertensiva / A esclarecer].
Histórico Clínico: Paciente de [IDADE] anos, portador de [HAS / DM2 há ___ anos]. Nega uso atual de AINEs nefrotóxicos. PA atual: [___x___] mmHg.
Evolução Laboratorial & Exames Anexos:
- Creatinina anterior (__/__/__): [___] mg/dL → Creatinina atual (__/__/__): [___] mg/dL (TFG CKD-EPI 2021: [___] mL/min/1,73m²).
- Relação Albumina/Creatinina urinária (RAC): [___] mg/g | EAS: [hematúria / proteinúria / cilindros].
- Eletrólitos e Metabólico: K+ [___] mEq/L, Na+ [___], Ca [___], P [___], Hb [___] g/dL, HbA1c [___]%.
- USG Rins e Vias Urinárias (__/__/__): [dimensões renais, diferenciação córtico-medular, ausência de hidronefrose].
Medicações em Uso (já ajustadas para função renal): [Listar fármacos e doses].
Objetivo do Encaminhamento: [Co-manejo de DRC estágio G4/G5, controle de distúrbio mineral-ósseo/anemia renal ou investigação de albuminúria nefrótica].`
  },
  {
    id: 'sisreg-endocrino',
    especialidade: 'Endocrinologia Adulto (SISREG)',
    prioridade: 'Prioritário se DM1, DM2 descompensado em insulinoterapia plena ou nódulo tireoidiano suspeito',
    cid10: 'E10 / E11 / E04.1 / E05',
    ciap2: 'T89 / T90 / T85 / T86',
    examesObrigatorios: [
      'HbA1c recente (< 3 meses), Glicemia de jejum, Creatinina + TFG + RAC urinária',
      'Perfil lipídico completo e fundo de olho/avaliação pés (para DM)',
      'TSH, T4 Livre e USG de tireoide com classificação TI-RADS (para tireoidopatias)'
    ],
    criteriosRegulacao:
      'DM tipo 1, DM tipo 2 com HbA1c > 9,0% apesar de insulinoterapia otimizada (basal + bolus ou NPH 2–3x/dia + Regular) e adesão confirmada, hipotireoidismo refratário a > 2,0 mcg/kg/dia de levotiroxina, hipertireoidismo ou nódulo tireoidiano >= 1 cm (TI-RADS 4/5).',
    textoModelo: `ENCAMINHAMENTO PARA ENDOCRINOLOGIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [Diabetes Mellitus Tipo 2 de difícil controle em insulinoterapia / Diabetes Mellitus Tipo 1 / Hipertireoidismo / Nódulo Tireoidiano].
Quadro Clínico: Paciente de [IDADE] anos, peso [___] kg, IMC [___] kg/m². Tempo de diagnóstico: [___] anos. Adesão alimentar e medicamentosa [adequada/orientada pela eSF]. Episódios de hipoglicemia: [negar/descrever horários].
Esquema Terapêutico Atual: [Ex.: Metformina 850 mg 2x/dia, Gliclazida MR 60 mg/dia, Insulina NPH ___ UI manhã + ___ UI antes de dormir, Insulina Regular ___ UI antes das refeições].
Exames Complementares Anexos:
- HbA1c (__/__/__): [___]% | Glicemia jejum: [___] mg/dL | Perfil glicêmico capilar: [jejum ___, pós-prandial ___].
- Função Renal e RCV: Cr [___] mg/dL (TFG [___]), RAC [___] mg/g, LDL [___] mg/dL.
- Tireoide (se aplicável): TSH [___] mUI/L, T4L [___], USG Tireoide [descrever nódulo e TI-RADS].
Justificativa: [Refratariedade ao esquema pleno da APS / necessidade de ajuste fino de insulinoterapia ou PAAF tireoidiana].`
  },
  {
    id: 'sisreg-orto',
    especialidade: 'Ortopedia e Traumatologia (SISREG)',
    prioridade: 'Eletivo (encaminhar urgente apenas se déficit neurológico agudo / síndrome da cauda equina)',
    cid10: 'M54.5 / M17 / M75.1',
    ciap2: 'L03 / L90 / L92',
    examesObrigatorios: [
      'Radiografia simples da articulação ou coluna acometida em 2 incidências (AP + Perfil) com laudo',
      'Registro de tratamento conservador prévio na APS por no mínimo 6 a 12 semanas (analgesia, fisioterapia/eMulti, perda ponderal)'
    ],
    criteriosRegulacao:
      'Lombalgia/ciatalgia refratária a >= 6 semanas de tratamento conservador com déficit motor/irradiação radicular, gonartrose/coxartrose avançada (Kellgren-Lawrence III–IV) com limitação funcional grave ou suspeita de rotura completa do manguito rotador.',
    textoModelo: `ENCAMINHAMENTO PARA ORTOPEDIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [Lombociatalgia crônica refratária / Gonartrose avançada / Síndrome do impacto / Lesão de manguito rotador].
História Clínica & Exame Físico: Paciente de [IDADE] anos, profissão [___], relata dor em [REGIÃO] há [___] meses, intensidade [___/10], com limitação para [deambulação/atividades laborais]. Exame físico: [Lasègue +/-, força muscular grau ___/5, reflexos, amplitude de movimento, testes especiais]. Sem sinais de alerta agudos (sem déficit esfincteriano ou anestesia em sela).
Tratamento Conservador Realizado na APS: Realizou analgesia escalonada com [medicamentos], orientações posturais e fisioterapia/reabilitação na rede municipal por [___] semanas, mantendo limitação funcional significativa.
Exames de Imagem Anexos:
- Radiografia de [REGIÃO] (__/__/__): [descrever redução de espaço articular, osteófitos, espondilolistese, etc.].
- TC / RNM (se disponível): [descrever].
Objetivo: [Avaliação ortopédica especializada / conduta cirúrgica ou infiltração].`
  },
  {
    id: 'sisreg-neuro',
    especialidade: 'Neurologia Adulto (SISREG)',
    prioridade: 'Prioritário se epilepsia não controlada, parkinsonismo inicial ou cefaleia com sinais de alerta subagudos',
    cid10: 'G40 / G43 / G20 / G30',
    ciap2: 'N88 / N89 / N87 / P70',
    examesObrigatorios: [
      'Para Cefaleia: diário de crises e registro de falha a >= 2 profiláticos em dose adequada por 8–12 semanas (ex.: propranolol, amitriptilina)',
      'Para Demência: rastreio cognitivo (MEEM/MoCA) + exclusão de causas reversíveis (TSH, Vitamina B12, VDRL, HIV, Hemograma, Função Renal/Hepática, Eletrólitos)',
      'TC de crânio (se já realizada na rede)'
    ],
    criteriosRegulacao:
      'Epilepsia refratária a monoterapia em dose plena, migrânea crônica refratária a profilaxia de 1ª linha na APS, suspeita de síndrome parkinsoniana ou demência pré-senil/atípica.',
    textoModelo: `ENCAMINHAMENTO PARA NEUROLOGIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [Epilepsia em ajuste terapêutico / Migrânea crônica refratária / Síndrome parkinsoniana / Declínio cognitivo a esclarecer].
Quadro Clínico & Exame Neurológico: Paciente de [IDADE] anos, apresenta [descrever semiologia das crises, frequência mensal de cefaleia, tremores/bradicinesia ou perda funcional cognitiva] há [___] meses/anos. Exame neurológico: vigil, orientado, pares cranianos [normais], força [5/5], marcha [normal/alterada], MEEM [___/30 pontos, se aplicável].
Tratamento Prévio na APS: [Ex.: Amitriptilina 50 mg/dia por 3 meses + Propranolol 80 mg/dia sem redução >= 50% das crises / Carbamazepina ___ mg/dia].
Exames Complementares Anexos:
- Laboratório (exclusão metabólica): TSH [___], Vit B12 [___], VDRL [NR], Hemograma/Cr/Na+/Ca [normais].
- Neuroimagem / EEG (se houver): [descrever].
Justificativa: [Otimização terapêutica especializada / investigação etiológica].`
  },
  {
    id: 'sisreg-psiquiatria',
    especialidade: 'Psiquiatria / Saúde Mental Especializada (SISREG / CAPS)',
    prioridade: 'Encaminhar imediatamente ao CAPS se ideação suicida ativa, psicose aguda ou abstinência grave',
    cid10: 'F32.2 / F31 / F20 / F41.1',
    ciap2: 'P76 / P73 / P72 / P74',
    examesObrigatorios: [
      'Registro de falha terapêutica a pelo menos 2 antidepressivos de classes distintas em dose terapêutica plena por 6–8 semanas cada (para depressão/ansiedade)',
      'TSH, Hemograma, Glicemia, Função Hepática e Renal (antes de estabilizadores de humor/antipsicóticos)'
    ],
    criteriosRegulacao:
      'Transtorno afetivo bipolar, esquizofrenia/transtornos psicóticos, depressão grave refratária a >= 2 ensaios adequados na APS ou comorbidade psiquiátrica complexa.',
    textoModelo: `ENCAMINHAMENTO PARA PSIQUIATRIA / SAÚDE MENTAL (SISREG)
Motivo / Hipótese Diagnóstica: [Episódio depressivo grave refratário / Suspeita de Transtorno Afetivo Bipolar / Transtorno psicótico / TAG refratário].
Histórico Psiquiátrico & Estado Mental: Paciente de [IDADE] anos, acompanhado pela eSF/eMulti. Relata [sintomas principais, impacto funcional, padrão de sono, história de episódios de mania/hipomania]. Avaliação de risco: [Nega ideação suicida atual / Sem heteroagressividade].
Tratamentos Farmacológicos Já Testados na APS:
1. [Ex.: Fluoxetina até 40–60 mg/dia por ___ semanas — resposta parcial/ausente].
2. [Ex.: Sertralina até 150 mg/dia ou Amitriptilina ___ mg/dia por ___ semanas — resposta insuficiente].
Medicação Atual: [listar].
Exames Gerais: TSH [___], Hemograma/Cr/TGO/TGP [normais].
Objetivo: [Avaliação diagnóstica diferencial e manejo farmacológico especializado].`
  },
  {
    id: 'sisreg-gineco-go',
    especialidade: 'Ginecologia / Pré-Natal de Alto Risco (SISREG)',
    prioridade: 'Urgente se suspeita de neoplasia (BI-RADS 4/5, sangramento pós-menopausa) ou PNAR descompensado',
    cid10: 'N92 / N87 / D25 / O24.4 / O14',
    ciap2: 'X06 / X86 / W84',
    examesObrigatorios: [
      'Para SUA/Miomatose: Beta-hCG negativo, Hemograma, Ferritina, TSH e USG Transvaginal recente',
      'Para Lesão de Colo: Citopatológico oncótico (Preventivo) alterado (HSIL, AGC, ASC-H) — encaminhar para Colposcopia',
      'Para PNAR: Cartão da gestante completo, tipagem sanguínea/Coombs, sorologias (HIV, Sífilis, Hep B/C, Toxo), glicemia/TOTG e USG obstétrica'
    ],
    criteriosRegulacao:
      'Sangramento uterino anormal refratário ao tratamento clínico na APS, miomatose sintomática com anemia/compressão, NIC II/III (colposcopia), BI-RADS >= 4 ou gestação de alto risco (DMG sem controle dietético, HAS crônica/pré-eclâmpsia, gemelaridade, isoimunização Rh).',
    textoModelo: `ENCAMINHAMENTO PARA GINECOLOGIA / PRÉ-NATAL DE ALTO RISCO (SISREG)
Motivo / Hipótese Diagnóstica: [Sangramento Uterino Anormal refratário / Colposcopia por Citologia Alterada / Pré-Natal de Alto Risco por ___].
História Obstétrica e Ginecológica: Paciente de [IDADE] anos, G[__] P[__] A[__], DUM [__/__/__] (IG: [___] semanas, se gestante). Queixa atual: [descrever duração, volume de sangramento, dor pélvica ou fator de risco gestacional].
Exame Físico / Especular: PA [___x___] mmHg, AU [___] cm, BCF [___] bpm (se gestante). Especular: [colo epitelizado/lesão visível, conteúdo vaginal].
Exames Anexos:
- USG Transvaginal / Obstétrica (__/__/__): [volume uterino, espessura endometrial, miomas, ILA, peso fetal estimado].
- Laboratório / Citopatológico: Hb [___] g/dL, Ferritina [___], Beta-hCG [negativo], Preventivo [resultado].
Conduta Já Realizada na APS: [Ex.: Ácido tranexâmico, AINE, anticoncepcional combinado/progestagênio, sulfato ferroso / dieta para DMG].
Justificativa: [Avaliação cirúrgica/histeroscópica, colposcopia ou seguimento conjunto PNAR].`
  },
  {
    id: 'sisreg-dermato',
    especialidade: 'Dermatologia (SISREG)',
    prioridade: 'Prioridade Alta se lesão pigmentada assimétrica / suspeita de CBC, CEC ou Melanoma',
    cid10: 'C44 / D04 / L40 / L20',
    ciap2: 'S77 / S91 / S87',
    examesObrigatorios: [
      'Descrição detalhada da lesão (localização anatômica, tamanho em mm/cm, bordas, coloração, tempo de evolução, sangramento/ulceração)',
      'Registro fotográfico macroscópico anexado ao sistema de regulação (quando disponível no município)'
    ],
    criteriosRegulacao:
      'Lesões suspeitas de malignidade cutânea (regra ABCDE, pápula perolada telangiectásica, úlcera que não cicatriza), psoríase moderada a grave (> 10% SC ou falha a corticoterapia tópica) ou dermatoses crônicas refratárias.',
    textoModelo: `ENCAMINHAMENTO PARA DERMATOLOGIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [Suspeita de Carcinoma Basocelular / Lesão melanocítica atípica / Psoríase em placas refratária / Dermatose crônica a esclarecer].
Descrição Dermatológica da Lesão: Paciente de [IDADE] anos, fototipo [I–VI], história de exposição solar crônica [sim/não]. Apresenta lesão localizada em [REGIÃO ANATÔMICA], medindo aproximadamente [___ x ___] mm, caracterizada por [pápula eritematosa/perolada, placa descamativa, mácula hipercrômica assimétrica, bordas irregulares, crosta hemática], com tempo de evolução de [___] meses e crescimento progressivo.
Tratamento Prévio na APS: [Ex.: Corticoide tópico de média/alta potência, emolientes, antifúngico tópico — sem resolução].
Objetivo: [Dermatoscopia, biópsia incisional/excisional ou terapia sistêmica especializada].`
  }
];

export const PERFIS_EXAMES_APS = [
  {
    id: 'ex-has-dm',
    titulo: 'Rotina Anual Hipertensão & Diabetes (RCV + Rastreio Renal)',
    indicacao: 'Acompanhamento de HAS, DM2, Dislipidemia e estratificação de risco cardiovascular na APS.',
    exames: [
      'Hemograma completo',
      'Glicemia de jejum',
      'Hemoglobina Glicada (HbA1c)',
      'Creatinina sérica (com cálculo de TFG estimada)',
      'Potássio sérico e Sódio sérico',
      'Colesterol Total, HDL-colesterol, LDL-colesterol e Triglicerídeos',
      'Ácido Úrico sérico',
      'Exame Qualitativo de Urina (EAS / Urina Tipo I)',
      'Relação Albumina/Creatinina urinária (RAC em amostra isolada)',
      'Eletrocardiograma (ECG) de repouso em 12 derivações'
    ],
    justificativa: 'Acompanhamento longitudinal de condição crônica na APS (HAS/DM), rastreamento de lesão de órgão-alvo (nefropatia/hipertrofia ventricular) e estratificação de risco cardiovascular.'
  },
  {
    id: 'ex-prenatal-1tri',
    titulo: 'Pré-Natal — Rotina de 1º Trimestre (Abertura de Pré-Natal)',
    indicacao: 'Primeira consulta de pré-natal na UBS (Rede Cegonha / Ministério da Saúde).',
    exames: [
      'Tipagem sanguínea (ABO) e Fator Rh',
      'Pesquisa de anticorpos irregulares (Coombs Indireto — obrigatório se Rh negativo)',
      'Hemograma completo',
      'Glicemia de jejum',
      'Teste Rápido e/ou VDRL (Sífilis)',
      'Teste Rápido e/ou Sorologia Anti-HIV 1 e 2',
      'Sorologia para Hepatite B (HBsAg) e Hepatite C (Anti-HCV)',
      'Sorologia para Toxoplasmose (IgG e IgM)',
      'Exame Qualitativo de Urina (EAS / Urina Tipo I)',
      'Urocultura com antibiograma (rastreio de bacteriúria assintomática)',
      'Ultrassonografia Obstétrica (datação da idade gestacional)'
    ],
    justificativa: 'Protocolo nacional de abertura de pré-natal na Atenção Primária à Saúde para rastreamento infeccioso, metabólico e hematológico materno-fetal.'
  },
  {
    id: 'ex-prenatal-2-3tri',
    titulo: 'Pré-Natal — Rotina de 2º e 3º Trimestres (24–28 sem e >= 32 sem)',
    indicacao: 'Rastreamento de Diabetes Mellitus Gestacional (24–28 sem) e repetição sorológica (3º trimestre).',
    exames: [
      'TOTG 75g (Glicemia jejum, 1ª hora e 2ª hora — realizar entre 24 e 28 semanas se jejum inicial < 92 mg/dL)',
      'Hemograma completo (3º trimestre)',
      'VDRL (repetir no 3º trimestre e no parto)',
      'Sorologia Anti-HIV (repetir no 3º trimestre)',
      'HBsAg (repetir no 3º trimestre se não imune)',
      'Toxoplasmose IgG e IgM (repetir trimestralmente se gestante suscetível)',
      'Exame Qualitativo de Urina (EAS) e Urocultura com antibiograma',
      'Coombs Indireto (repetir a cada 4 semanas a partir de 24 sem se Rh negativo)'
    ],
    justificativa: 'Seguimento pré-natal de 2º/3º trimestre conforme Caderno de Atenção Básica nº 32 (Ministério da Saúde).'
  },
  {
    id: 'ex-anemia',
    titulo: 'Investigação de Anemia & Fadiga na APS',
    indicacao: 'Queda de hemoglobina, palidez, astenia, perda ponderal ou hipermenorreia.',
    exames: [
      'Hemograma completo com índices hematimétricos (VCM, HCM, RDW) e contagem de reticulócitos',
      'Ferritina sérica',
      'Ferro sérico e Capacidade Total de Ligação do Ferro (TIBC / Saturação de Transferrina)',
      'Dosagem de Vitamina B12 (Cobalamina)',
      'Dosagem de Ácido Fólico sérico',
      'TSH (Hormônio Tireoestimulante)',
      'Creatinina sérica e Bilirrubinas totais e frações',
      'Pesquisa de sangue oculto nas fezes (3 amostras — se anemia ferropriva em > 50 anos ou homem adulto)'
    ],
    justificativa: 'Diagnóstico diferencial de síndrome anêmica (ferropriva, megaloblástica, doença crônica ou hipotireoidismo) na Atenção Primária.'
  },
  {
    id: 'ex-ist-checkup',
    titulo: 'Rastreamento de Infecções Sexualmente Transmissíveis (ISTs)',
    indicacao: 'Rastreio oportuno, exposição sexual desprotegida ou início de PrEP/contracepção.',
    exames: [
      'VDRL / Teste treponêmico (Sífilis)',
      'Sorologia Anti-HIV 1 e 2',
      'Sorologia para Hepatite B: HBsAg, Anti-HBs e Anti-HBc Total',
      'Sorologia para Hepatite C: Anti-HCV',
      'Creatinina sérica e EAS (se avaliação para PrEP)'
    ],
    justificativa: 'Rastreamento sorológico de infecções sexualmente transmissíveis conforme PCDT IST do Ministério da Saúde.'
  },
  {
    id: 'ex-dor-abdominal',
    titulo: 'Investigação de Dor Abdominal / Dispepsia / Hepatobiliar',
    indicacao: 'Dor em hipocôndrio direito, epigastralgia com sinais de alerta ou alteração de transaminases.',
    exames: [
      'Hemograma completo',
      'TGO (AST), TGP (ALT), Gama-GT (GGT) e Fosfatase Alcalina',
      'Bilirrubinas totais e frações',
      'Amilase e Lipase séricas',
      'Exame Qualitativo de Urina (EAS)',
      'Ultrassonografia de Abdome Total'
    ],
    justificativa: 'Investigação clínica e ultrassonográfica de dor abdominal, colelitíase, esteatose hepática ou dispepsia na APS.'
  },
  {
    id: 'ex-idoso-cognitivo',
    titulo: 'Avaliação Geriátrica Global & Rastreio de Declínio Cognitivo',
    indicacao: 'Idoso com queixa de memória, quedas ou revisão anual de polifarmácia.',
    exames: [
      'Hemograma completo',
      'Glicemia de jejum e HbA1c',
      'Creatinina sérica (TFG CKD-EPI), Sódio e Potássio',
      'Cálcio total e Vitamina D (25-OH-Vitamina D — se osteoporose/quedas)',
      'TSH e T4 Livre',
      'Vitamina B12 sérica',
      'VDRL',
      'TGO, TGP e Albumina sérica'
    ],
    justificativa: 'Avaliação multidimensional da pessoa idosa e exclusão de causas metabólicas/carenciais reversíveis de declínio cognitivo.'
  }
];

export const MODELOS_ATESTADOS_UBS = [
  {
    id: 'atestado-comparecimento',
    titulo: 'Declaração de Comparecimento à Consulta (Paciente)',
    categoria: 'Declaração',
    campos: ['nomePaciente', 'cpfPaciente', 'turno', 'data', 'ubsNome'],
    gerar: (d) => `DECLARAÇÃO DE COMPARECIMENTO

Declaro para os devidos fins que o(a) Sr.(a) ${d.nomePaciente || '[NOME COMPLETO DO PACIENTE]'}, inscrito(a) no CPF sob o nº ${d.cpfPaciente || '[___.___.___-__]'}, compareceu a esta Unidade Básica de Saúde (${d.ubsNome || 'UBS / Secretaria Municipal de Saúde'}) na data de ${d.data || '[__/__/____]'}, no período ${d.turno || 'matutino/vespertino'}, para atendimento médico ambulatorial.

Local e data: ${d.cidade || 'Tubarão/SC'}, ${d.data || '[__/__/____]'}.

____________________________________________________
Carimbo e Assinatura do(a) Médico(a) — CRM/SC`
  },
  {
    id: 'atestado-acompanhante',
    titulo: 'Declaração de Acompanhante (Menor / Idoso / Dependente)',
    categoria: 'Declaração',
    campos: ['nomeAcompanhante', 'cpfAcompanhante', 'nomePaciente', 'turno', 'data', 'ubsNome'],
    gerar: (d) => `DECLARAÇÃO DE ACOMPANHAMENTO MÉDICO

Declaro para os devidos fins que o(a) Sr.(a) ${d.nomeAcompanhante || '[NOME DO(A) ACOMPANHANTE]'}, inscrito(a) no CPF sob o nº ${d.cpfAcompanhante || '[___.___.___-__]'}, esteve presente nesta Unidade Básica de Saúde (${d.ubsNome || 'UBS / Secretaria Municipal de Saúde'}) na data de ${d.data || '[__/__/____]'}, no período ${d.turno || 'matutino/vespertino'}, acompanhando o(a) paciente ${d.nomePaciente || '[NOME DO(A) PACIENTE]'} durante consulta e procedimentos médicos.

Local e data: ${d.cidade || 'Tubarão/SC'}, ${d.data || '[__/__/____]'}.

____________________________________________________
Carimbo e Assinatura do(a) Médico(a) — CRM/SC`
  },
  {
    id: 'atestado-afastamento',
    titulo: 'Atestado Médico de Afastamento Laboral / Escolar (CFM)',
    categoria: 'Atestado Médico',
    campos: ['nomePaciente', 'cpfPaciente', 'diasAfastamento', 'cidOpcional', 'data', 'ubsNome'],
    gerar: (d) => `ATESTADO MÉDICO

Atesto para os devidos fins que o(a) Sr.(a) ${d.nomePaciente || '[NOME COMPLETO DO PACIENTE]'}, inscrito(a) no CPF sob o nº ${d.cpfPaciente || '[___.___.___-__]'}, foi atendido(a) nesta Unidade Básica de Saúde (${d.ubsNome || 'UBS / Secretaria Municipal de Saúde'}) na data de ${d.data || '[__/__/____]'}, necessitando de afastamento de suas atividades laborais/escolares por ${d.diasAfastamento || '[01 (um)]'} dia(s), a contar desta data, para repouso e recuperação clínica.${d.cidOpcional ? `\n\nCID-10: ${d.cidOpcional} (informado mediante autorização expressa do(a) paciente — Res. CFM nº 1.658/2002).` : '\n\n(CID-10 omitido conforme sigilo médico — Res. CFM nº 1.658/2002, salvo solicitação expressa do paciente).'}

Local e data: ${d.cidade || 'Tubarão/SC'}, ${d.data || '[__/__/____]'}.

____________________________________________________
Carimbo e Assinatura do(a) Médico(a) — CRM/SC`
  },
  {
    id: 'atestado-aptidao-fisica',
    titulo: 'Atestado de Aptidão para Atividade Física Recreativa / Escolar',
    categoria: 'Atestado Médico',
    campos: ['nomePaciente', 'cpfPaciente', 'data', 'ubsNome'],
    gerar: (d) => `ATESTADO DE APTIDÃO FÍSICA

Atesto para os devidos fins que o(a) Sr.(a) ${d.nomePaciente || '[NOME COMPLETO DO PACIENTE]'}, inscrito(a) no CPF sob o nº ${d.cpfPaciente || '[___.___.___-__]'}, foi submetido(a) a anamnese clínica e exame físico cardiovascular e osteomuscular nesta data, não apresentando, no momento do exame, contraindicações clínicas evidentes à prática de atividades físicas recreativas, escolares ou de condicionamento físico regular em nível não competitivo.

Local e data: ${d.cidade || 'Tubarão/SC'}, ${d.data || '[__/__/____]'}.

____________________________________________________
Carimbo e Assinatura do(a) Médico(a) — CRM/SC`
  },
  {
    id: 'encaminhamento-upa',
    titulo: 'Ficha de Referência / Encaminhamento Urgente (UPA 24h / Hospital)',
    categoria: 'Urgência / Emergência',
    campos: ['nomePaciente', 'idadePaciente', 'sinaisVitais', 'hipoteseUrgencia', 'condutaInicial', 'data', 'ubsNome'],
    gerar: (d) => `ENCAMINHAMENTO DE URGÊNCIA — APS PARA UPA 24H / PRONTO-SOCORRO

Unidade de Origem: ${d.ubsNome || 'UBS'} • Data/Hora: ${d.data || '[__/__/____]'} às [__:__]h
Paciente: ${d.nomePaciente || '[NOME DO PACIENTE]'} • Idade: ${d.idadePaciente || '[___]'} anos
Hipótese Diagnóstica / Síndrome Clínica: ${d.hipoteseUrgencia || '[Ex.: Dor torácica aguda a esclarecer / Crise hipertensiva com LOA / Sepse de foco urinário]'}

Sinais Vitais na Acolhida:
${d.sinaisVitais || 'PA: ___x___ mmHg | FC: ___ bpm | FR: ___ irpm | SpO2: ___% em ar ambiente | Tax: ___ °C | HGT: ___ mg/dL'}

História Clínica & Exame Físico Direcionado:
[Descrever início dos sintomas, sinais de alarme identificados e achados positivos ao exame físico].

Condutas / Medicações Realizadas na UBS Antes da Transferência:
${d.condutaInicial || '[Ex.: Acesso venoso periférico, AAS 200 mg VO mastigado às __:__h, ECG realizado anexo].'}

____________________________________________________
Carimbo e Assinatura do(a) Médico(a) — CRM/SC`
  }
];

function formatarDataHoje() {
  const agora = new Date();
  const dd = String(agora.getDate()).padStart(2, '0');
  const mm = String(agora.getMonth() + 1).padStart(2, '0');
  const yyyy = agora.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export class DocumentosUbs {
  constructor(container) {
    this.container = container;
    this.subAbaAtiva = 'sisreg';

    this.state = {
      sisregId: MODELOS_SISREG_UBS[0].id,
      sisregTextoEditado: MODELOS_SISREG_UBS[0].textoModelo,
      examePerfilId: PERFIS_EXAMES_APS[0].id,
      examesSelecionados: new Set(PERFIS_EXAMES_APS[0].exames),
      exameJustificativa: PERFIS_EXAMES_APS[0].justificativa,
      atestadoId: MODELOS_ATESTADOS_UBS[0].id,
      dadosDoc: {
        ubsNome: 'UBS Fábio Silva • Tubarão/SC',
        cidade: 'Tubarão/SC',
        data: formatarDataHoje(),
        nomePaciente: '',
        cpfPaciente: '',
        idadePaciente: '',
        nomeAcompanhante: '',
        cpfAcompanhante: '',
        turno: 'matutino (07h30 às 11h30)',
        diasAfastamento: '01 (um)',
        cidOpcional: '',
        sinaisVitais: 'PA: ___x___ mmHg | FC: ___ bpm | FR: ___ irpm | SpO2: ___% | Tax: ___ °C | HGT: ___ mg/dL',
        hipoteseUrgencia: '',
        condutaInicial: ''
      }
    };

    if (this.container) {
      this.#bindEventos();
      this.render();
    }
  }

  #gerarTextoPedidoExames() {
    const perfil = PERFIS_EXAMES_APS.find((p) => p.id === this.state.examePerfilId);
    const lista = [...this.state.examesSelecionados];
    if (!lista.length) return 'Selecione ao menos um exame na lista ao lado.';

    const itensNumerados = lista.map((ex, i) => `${i + 1}. ${ex}`).join('\n');
    return `SOLICITAÇÃO DE EXAMES COMPLEMENTARES (SUS / APS)
Perfil Clínico: ${perfil ? perfil.titulo : 'Avaliação Clínica APS'}

Exames Solicitados:
${itensNumerados}

Indicação Clínica / Justificativa (e-SUS PEC):
${this.state.exameJustificativa}`;
  }

  #renderAbaSisreg() {
    const modelo =
      MODELOS_SISREG_UBS.find((m) => m.id === this.state.sisregId) || MODELOS_SISREG_UBS[0];

    return `
      <div class="doc-grid">
        <div class="card doc-side-card">
          <h3 class="calc-card-title">Especialidade & Protocolo de Regulação (SISREG)</h3>
          <p class="calc-card-sub">Selecione a especialidade para verificar os exames pré-requisito e editar a justificativa.</p>

          <label class="rx-field">
            <span>Especialidade de Destino</span>
            <select class="input" data-doc-sisreg-select>
              ${MODELOS_SISREG_UBS.map(
                (m) => `<option value="${escapeHtml(m.id)}" ${m.id === modelo.id ? 'selected' : ''}>${escapeHtml(m.especialidade)}</option>`
              ).join('')}
            </select>
          </label>

          <div class="doc-meta-box">
            <div><strong>CIAP-2 / CID-10 sugeridos:</strong> ${escapeHtml(modelo.ciap2)} • ${escapeHtml(modelo.cid10)}</div>
            <div><strong>Classificação de Risco:</strong> ${escapeHtml(modelo.prioridade)}</div>
          </div>

          <div class="doc-req-box">
            <strong>Checklist de Exames Obrigatórios antes de encaminhar:</strong>
            <ul>
              ${modelo.examesObrigatorios.map((ex) => `<li>${escapeHtml(ex)}</li>`).join('')}
            </ul>
            <small><strong>Critério de Regulação:</strong> ${escapeHtml(modelo.criteriosRegulacao)}</small>
          </div>
        </div>

        <div class="card doc-editor-card">
          <div class="doc-editor-head">
            <strong>Texto Estruturado para Colagem no SISREG / e-SUS</strong>
            <div style="display:flex; gap:0.4rem;">
              <button type="button" class="btn btn--sm btn--outline" data-doc-reset-sisreg>Restaurar Modelo</button>
              <button type="button" class="btn btn--sm btn--primary" data-doc-copy="sisreg">Copiar Texto SISREG</button>
            </div>
          </div>
          <textarea id="doc-sisreg-textarea" class="input rx-preview-textarea" rows="15">${escapeHtml(this.state.sisregTextoEditado)}</textarea>
        </div>
      </div>
    `;
  }

  #renderAbaExames() {
    const perfil =
      PERFIS_EXAMES_APS.find((p) => p.id === this.state.examePerfilId) || PERFIS_EXAMES_APS[0];

    return `
      <div class="doc-grid">
        <div class="card doc-side-card">
          <h3 class="calc-card-title">Perfis de Exames Laboratoriais & Imagem (APS)</h3>
          <p class="calc-card-sub">Marque ou desmarque itens conforme necessidade individual do paciente.</p>

          <label class="rx-field">
            <span>Protocolo / Rotina Clínica</span>
            <select class="input" data-doc-exame-perfil>
              ${PERFIS_EXAMES_APS.map(
                (p) => `<option value="${escapeHtml(p.id)}" ${p.id === perfil.id ? 'selected' : ''}>${escapeHtml(p.titulo)}</option>`
              ).join('')}
            </select>
          </label>

          <p class="calc-card-sub" style="margin-top:0.5rem;">${escapeHtml(perfil.indicacao)}</p>

          <div class="calc-check-list">
            ${perfil.exames
              .map(
                (ex) => `
                  <label class="calc-check-item">
                    <input
                      type="checkbox"
                      data-doc-exame-item="${escapeHtml(ex)}"
                      ${this.state.examesSelecionados.has(ex) ? 'checked' : ''}
                    />
                    <span>${escapeHtml(ex)}</span>
                  </label>
                `
              )
              .join('')}
          </div>

          <label class="rx-field" style="margin-top:0.65rem;">
            <span>Justificativa Clínica</span>
            <input type="text" class="input" data-doc-exame-just value="${escapeHtml(this.state.exameJustificativa)}" />
          </label>
        </div>

        <div class="card doc-editor-card">
          <div class="doc-editor-head">
            <strong>Pedido Formatado para e-SUS PEC</strong>
            <button type="button" class="btn btn--sm btn--primary" data-doc-copy="exames">Copiar Pedido de Exames</button>
          </div>
          <textarea id="doc-exames-preview" class="input rx-preview-textarea" rows="15" readonly>${escapeHtml(this.#gerarTextoPedidoExames())}</textarea>
        </div>
      </div>
    `;
  }

  #renderAbaAtestados() {
    const modelo =
      MODELOS_ATESTADOS_UBS.find((m) => m.id === this.state.atestadoId) || MODELOS_ATESTADOS_UBS[0];
    const d = this.state.dadosDoc;
    const textoGerado = modelo.gerar(d);

    const camposSet = new Set(modelo.campos);

    return `
      <div class="doc-grid">
        <div class="card doc-side-card">
          <h3 class="calc-card-title">Atestados, Declarações & Referência Urgente</h3>
          <p class="calc-card-sub">Preencha os campos rápidos para gerar o documento pronto para impressão ou prontuário.</p>

          <label class="rx-field">
            <span>Tipo de Documento</span>
            <select class="input" data-doc-atestado-select>
              ${MODELOS_ATESTADOS_UBS.map(
                (m) => `<option value="${escapeHtml(m.id)}" ${m.id === modelo.id ? 'selected' : ''}>${escapeHtml(m.titulo)}</option>`
              ).join('')}
            </select>
          </label>

          <div class="calc-fields-row" style="margin-top:0.6rem;">
            <label class="rx-field">
              <span>Unidade (UBS)</span>
              <input type="text" class="input" data-doc-field="ubsNome" value="${escapeHtml(d.ubsNome)}" />
            </label>
            <label class="rx-field">
              <span>Data</span>
              <input type="text" class="input" data-doc-field="data" value="${escapeHtml(d.data)}" />
            </label>
            ${
              camposSet.has('nomePaciente')
                ? `<label class="rx-field">
                    <span>Nome do(a) Paciente</span>
                    <input type="text" class="input" data-doc-field="nomePaciente" placeholder="Nome completo" value="${escapeHtml(d.nomePaciente)}" />
                  </label>`
                : ''
            }
            ${
              camposSet.has('cpfPaciente')
                ? `<label class="rx-field">
                    <span>CPF do(a) Paciente</span>
                    <input type="text" class="input" data-doc-field="cpfPaciente" placeholder="000.000.000-00" value="${escapeHtml(d.cpfPaciente)}" />
                  </label>`
                : ''
            }
            ${
              camposSet.has('idadePaciente')
                ? `<label class="rx-field">
                    <span>Idade (anos)</span>
                    <input type="text" class="input" data-doc-field="idadePaciente" placeholder="Ex.: 54" value="${escapeHtml(d.idadePaciente)}" />
                  </label>`
                : ''
            }
            ${
              camposSet.has('nomeAcompanhante')
                ? `<label class="rx-field">
                    <span>Nome do(a) Acompanhante</span>
                    <input type="text" class="input" data-doc-field="nomeAcompanhante" placeholder="Nome completo" value="${escapeHtml(d.nomeAcompanhante)}" />
                  </label>`
                : ''
            }
            ${
              camposSet.has('cpfAcompanhante')
                ? `<label class="rx-field">
                    <span>CPF do(a) Acompanhante</span>
                    <input type="text" class="input" data-doc-field="cpfAcompanhante" placeholder="000.000.000-00" value="${escapeHtml(d.cpfAcompanhante)}" />
                  </label>`
                : ''
            }
            ${
              camposSet.has('turno')
                ? `<label class="rx-field">
                    <span>Período / Horário</span>
                    <input type="text" class="input" data-doc-field="turno" value="${escapeHtml(d.turno)}" />
                  </label>`
                : ''
            }
            ${
              camposSet.has('diasAfastamento')
                ? `<label class="rx-field">
                    <span>Dias de Afastamento</span>
                    <input type="text" class="input" data-doc-field="diasAfastamento" value="${escapeHtml(d.diasAfastamento)}" />
                  </label>`
                : ''
            }
            ${
              camposSet.has('cidOpcional')
                ? `<label class="rx-field">
                    <span>CID-10 (apenas se autorizado)</span>
                    <input type="text" class="input" data-doc-field="cidOpcional" placeholder="Deixar vazio por padrão" value="${escapeHtml(d.cidOpcional)}" />
                  </label>`
                : ''
            }
            ${
              camposSet.has('hipoteseUrgencia')
                ? `<label class="rx-field" style="grid-column: 1 / -1;">
                    <span>Hipótese Diagnóstica (Urgência)</span>
                    <input type="text" class="input" data-doc-field="hipoteseUrgencia" value="${escapeHtml(d.hipoteseUrgencia)}" />
                  </label>`
                : ''
            }
            ${
              camposSet.has('sinaisVitais')
                ? `<label class="rx-field" style="grid-column: 1 / -1;">
                    <span>Sinais Vitais</span>
                    <input type="text" class="input" data-doc-field="sinaisVitais" value="${escapeHtml(d.sinaisVitais)}" />
                  </label>`
                : ''
            }
            ${
              camposSet.has('condutaInicial')
                ? `<label class="rx-field" style="grid-column: 1 / -1;">
                    <span>Condutas Realizadas na UBS</span>
                    <input type="text" class="input" data-doc-field="condutaInicial" value="${escapeHtml(d.condutaInicial)}" />
                  </label>`
                : ''
            }
          </div>
        </div>

        <div class="card doc-editor-card">
          <div class="doc-editor-head">
            <strong>Documento Pronto para Impressão / e-SUS</strong>
            <button type="button" class="btn btn--sm btn--primary" data-doc-copy="atestado">Copiar Documento</button>
          </div>
          <textarea id="doc-atestado-preview" class="input rx-preview-textarea" rows="15" readonly>${escapeHtml(textoGerado)}</textarea>
        </div>
      </div>
    `;
  }

  render() {
    if (!this.container) return;

    const abas = [
      { id: 'sisreg', label: 'Encaminhamentos SISREG' },
      { id: 'exames', label: 'Pedidos de Exames APS' },
      { id: 'atestados', label: 'Atestados & Urgência' }
    ];

    let conteudo = '';
    if (this.subAbaAtiva === 'sisreg') conteudo = this.#renderAbaSisreg();
    else if (this.subAbaAtiva === 'exames') conteudo = this.#renderAbaExames();
    else conteudo = this.#renderAbaAtestados();

    this.container.innerHTML = `
      <div class="doc-shell">
        <div class="card calc-nav-card">
          <div class="calc-nav-head">
            <div>
              <h2 class="rx-title">Documentos Clínicos, Regulação SISREG & Exames APS</h2>
              <p class="rx-sub">Modelos clínicos estruturados com critérios de regulação e textos prontos para o e-SUS PEC.</p>
            </div>
            <div class="calc-subtabs" role="tablist">
              ${abas
                .map(
                  (a) => `
                    <button
                      type="button"
                      role="tab"
                      class="btn btn--sm ${this.subAbaAtiva === a.id ? 'btn--primary' : 'btn--outline'}"
                      data-doc-subtab="${a.id}"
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

        <div id="doc-body-wrap">${conteudo}</div>
      </div>
    `;
  }

  #bindEventos() {
    if (this.container.dataset.docBound === '1') return;
    this.container.dataset.docBound = '1';

    this.container.addEventListener('click', (e) => {
      const subBtn = e.target.closest('[data-doc-subtab]');
      if (subBtn) {
        this.subAbaAtiva = subBtn.dataset.docSubtab;
        this.render();
        return;
      }

      const resetBtn = e.target.closest('[data-doc-reset-sisreg]');
      if (resetBtn) {
        const modelo = MODELOS_SISREG_UBS.find((m) => m.id === this.state.sisregId);
        if (modelo) {
          this.state.sisregTextoEditado = modelo.textoModelo;
          const wrap = this.container.querySelector('#doc-body-wrap');
          if (wrap) wrap.innerHTML = this.#renderAbaSisreg();
        }
        return;
      }

      const copyBtn = e.target.closest('[data-doc-copy]');
      if (copyBtn) {
        const alvo = copyBtn.dataset.docCopy;
        let texto = '';
        if (alvo === 'sisreg') {
          texto = this.container.querySelector('#doc-sisreg-textarea')?.value || this.state.sisregTextoEditado;
        } else if (alvo === 'exames') {
          texto = this.#gerarTextoPedidoExames();
        } else if (alvo === 'atestado') {
          const modelo = MODELOS_ATESTADOS_UBS.find((m) => m.id === this.state.atestadoId);
          texto = modelo ? modelo.gerar(this.state.dadosDoc) : '';
        }
        if (!texto) return;
        const orig = copyBtn.textContent.trim();
        copiarTexto(texto).then(() => {
          copyBtn.textContent = '✓ Copiado!';
          setTimeout(() => {
            copyBtn.textContent = orig;
          }, 1800);
        });
      }
    });

    this.container.addEventListener('change', (e) => {
      if (e.target.matches('[data-doc-sisreg-select]')) {
        this.state.sisregId = e.target.value;
        const modelo = MODELOS_SISREG_UBS.find((m) => m.id === this.state.sisregId);
        this.state.sisregTextoEditado = modelo ? modelo.textoModelo : '';
        const wrap = this.container.querySelector('#doc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaSisreg();
        return;
      }

      if (e.target.matches('[data-doc-exame-perfil]')) {
        this.state.examePerfilId = e.target.value;
        const perfil = PERFIS_EXAMES_APS.find((p) => p.id === this.state.examePerfilId);
        this.state.examesSelecionados = new Set(perfil ? perfil.exames : []);
        this.state.exameJustificativa = perfil ? perfil.justificativa : '';
        const wrap = this.container.querySelector('#doc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaExames();
        return;
      }

      const exItem = e.target.dataset?.docExameItem;
      if (exItem) {
        if (e.target.checked) this.state.examesSelecionados.add(exItem);
        else this.state.examesSelecionados.delete(exItem);
        const prev = this.container.querySelector('#doc-exames-preview');
        if (prev) prev.value = this.#gerarTextoPedidoExames();
        return;
      }

      if (e.target.matches('[data-doc-atestado-select]')) {
        this.state.atestadoId = e.target.value;
        const wrap = this.container.querySelector('#doc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaAtestados();
      }
    });

    this.container.addEventListener('input', (e) => {
      if (e.target.id === 'doc-sisreg-textarea') {
        this.state.sisregTextoEditado = e.target.value;
        return;
      }

      if (e.target.matches('[data-doc-exame-just]')) {
        this.state.exameJustificativa = e.target.value;
        const prev = this.container.querySelector('#doc-exames-preview');
        if (prev) prev.value = this.#gerarTextoPedidoExames();
        return;
      }

      const field = e.target.dataset?.docField;
      if (field && field in this.state.dadosDoc) {
        this.state.dadosDoc[field] = e.target.value;
        const modelo = MODELOS_ATESTADOS_UBS.find((m) => m.id === this.state.atestadoId);
        const prev = this.container.querySelector('#doc-atestado-preview');
        if (modelo && prev) {
          prev.value = modelo.gerar(this.state.dadosDoc);
        }
      }
    });
  }
}

export default DocumentosUbs;