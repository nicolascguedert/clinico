/**
 * js/documentos-ubs.js
 * Módulo de Documentos Clínicos, Encaminhamentos SISREG, Solicitações de Exames APS, Atestados e LME (v3.0.0 - Sessão 11)
 * Otimizado para colagem limpa no prontuário eletrônico e-SUS PEC.
 * Em estrita conformidade com Res. CFM nº 1.658/2002, 1.851/2008 e Portaria GM/MS nº 1.554/2013.
 */

import { validarCamposDocumento } from '../data/schema-ubs.js';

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
    fonteOficial: 'Protocolos de Encaminhamento da Atenção Básica para a Atenção Especializada: Cardiologia Adulto (Ministério da Saúde / TelessaúdeRS)',
    ano: 2020,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      'ECG de 12 repouso recente com laudo (obrigatório)',
      'Creatinina sérica + TFG calculada, K+, Na+, Glicemia de jejum, Perfil lipídico e Hemograma',
      'Radiografia de tórax PA/perfil (se suspeita de IC ou cardiomegalia)',
      'Ecocardiograma transtorácico (se já realizado)'
    ],
    criteriosRegulacao:
      'HAS resistente (>= 3 anti-hipertensivos em dose plena incluindo tiazídico com adesão confirmada), suspeita de angina/DAC estável, IC sintomática (NYHA II–IV) ou arritmia complexa/FA para controle de ritmo.',
    textoModelo: `ENCAMINHAMENTO PARA CARDIOLOGIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [HAS resistente / Suspeita de DAC estável / Insuficiência Cardíaca / Fibrilação Atrial]
Quadro Clínico & Exame Físico: Paciente de [IDADE] anos, sexo [M/F]. Refere [SINTOMAS, CLASSE FUNCIONAL NYHA, CARACTERÍSTICAS DA DOR TORÁCICA, DISPNEIA]. Exame físico: PA [___x___] mmHg, FC [___] bpm, ritmo [regular/irregular], ausculta pulmonar [limpa/estertores], ausculta cardíaca [BRNF/sopros], edema de MMII [ausente/presente]. (Não presumir dados normais não aferidos).
Terapêutica em Uso (fármacos, doses e tempo): [Ex.: Losartana 50 mg 12/12h, Hidroclorotiazida 25 mg/dia, Anlodipino 10 mg/dia há > 6 meses com adesão confirmada].
Exames Complementares Anexos:
- ECG (data __/__/____): [ritmo, FC, sobrecarga ventricular, alterações do segmento ST/onda T].
- Laboratório (data __/__/____): Cr [___] mg/dL (TFG [___] mL/min/1,73m²), K+ [___] mEq/L, LDL [___] mg/dL, HbA1c [___]%, RAC urinária [___] mg/g.
- Rx Tórax / Ecocardiograma (se houver): [descrever achados objetivos].
Justificativa para Atenção Especializada: [Descrever refratariedade terapêutica na APS, necessidade de estratificação isquêmica invasiva/não invasiva ou ajuste especializado].`
  },
  {
    id: 'sisreg-nefro',
    especialidade: 'Nefrologia Adulto (SISREG)',
    prioridade: 'Alta Prioridade se TFG < 30 mL/min/1,73m² ou queda rápida > 5 mL/min/ano',
    cid10: 'N18.3 / N18.4 / N18.5',
    ciap2: 'U99',
    fonteOficial: 'Diretrizes Clínicas para o Cuidado ao Paciente com Doença Renal Crônica (Ministério da Saúde)',
    ano: 2021,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      '2 dosagens de Creatinina sérica com intervalo >= 3 meses (calculando TFG CKD-EPI)',
      'Relação Albumina/Creatinina urinária (RAC) em amostra isolada',
      'EAS (Urina tipo I) com sedimentoscopia (pesquisa de hematúria dismórfica/cilindros)',
      'Potássio, Sódio, Cálcio, Fósforo, Hemograma, Ácido Úrico e Glicemia/HbA1c',
      'Ultrassonografia de rins e vias urinárias com laudo'
    ],
    criteriosRegulacao:
      'TFG < 30 mL/min/1,73m² (estágios G4–G5), albuminúria grave (RAC >= 300 mg/g) persistente apesar de IECA/BRA, hematúria glomerular ou perda acelerada de função renal (> 5 mL/min/ano).',
    textoModelo: `ENCAMINHAMENTO PARA NEFROLOGIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: Doença Renal Crônica Estágio [G3b / G4 / G5] — Etiologia provável: [Nefropatia Diabética / Nefroesclerose Hipertensiva / Glomerulopatia / A esclarecer].
Histórico Clínico: Paciente de [IDADE] anos, acompanhado por [HAS / DM há ___ anos]. Nega uso de AINEs ou nefrotóxicos recentes. PA atual: [___x___] mmHg.
Evolução Laboratorial & Exames Anexos:
- Creatinina anterior (__/__/____): [___] mg/dL → Creatinina atual (__/__/____): [___] mg/dL (TFG CKD-EPI 2021: [___] mL/min/1,73m²).
- RAC urinária (__/__/____): [___] mg/g | EAS: [proteinúria, hematúria dismórfica, cilindros].
- Eletrólitos e Metabólico: K+ [___] mEq/L, P [___], Ca [___], Hb [___] g/dL.
- USG de Rins e Vias Urinárias (__/__/____): [dimensões renais, espessura e diferenciação córtico-medular, ausência de hidronefrose].
Medicações em Uso (já ajustadas para função renal): [Listar fármacos e doses].
Objetivo do Encaminhamento: [Co-manejo de DRC estágio avançado, controle de anemia/DMO-DRC ou planejamento de terapia renal substitutiva].`
  },
  {
    id: 'sisreg-endocrino',
    especialidade: 'Endocrinologia Adulto (SISREG)',
    prioridade: 'Prioritário se DM1, DM2 descompensado em insulinoterapia plena ou nódulo tireoidiano suspeito',
    cid10: 'E10 / E11 / E04.1 / E05',
    ciap2: 'T89 / T90 / T85 / T86',
    fonteOficial: 'Protocolos de Encaminhamento da Atenção Básica para a Atenção Especializada: Endocrinologia (Ministério da Saúde)',
    ano: 2020,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      'HbA1c recente (< 3 meses), Glicemia de jejum, Creatinina + TFG + RAC urinária',
      'Perfil lipídico completo e avaliação de pés/fundo de olho (para DM)',
      'TSH, T4 Livre e USG de tireoide com classificação TI-RADS (para nódulos/tireoidopatias)'
    ],
    criteriosRegulacao:
      'DM tipo 1, DM tipo 2 com HbA1c > 9,0% apesar de insulinoterapia otimizada (basal + prandial ou NPH 2–3x/dia + Regular) e adesão confirmada, hipotireoidismo refratário a > 2,0 mcg/kg/dia de levotiroxina, hipertireoidismo ou nódulo tireoidiano >= 1 cm (TI-RADS 4/5).',
    textoModelo: `ENCAMINHAMENTO PARA ENDOCRINOLOGIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [DM2 de difícil controle em insulinoterapia plena / DM tipo 1 / Hipertireoidismo / Nódulo Tireoidiano TI-RADS 4-5].
Quadro Clínico: Paciente de [IDADE] anos, peso [___] kg, IMC [___] kg/m². Tempo de diagnóstico: [___] anos. Adesão alimentar e medicamentosa confirmada. Registro de hipoglicemias: [negar ou detalhar frequência e horários].
Esquema Terapêutico Atual (doses e tempo): [Ex.: Metformina 850 mg 3x/dia, Insulina NPH ___ UI manhã + ___ UI noite, Insulina Regular ___ UI antes das refeições].
Exames Complementares Anexos:
- HbA1c (__/__/____): [___]% | Glicemia jejum: [___] mg/dL | Perfil glicêmico capilar recente.
- Função Renal e RCV: Cr [___] mg/dL (TFG [___] mL/min), RAC urinária [___] mg/g, LDL [___] mg/dL.
- Tireoide (se aplicável): TSH [___] mUI/L, T4L [___] ng/dL, USG Tireoide com laudo e TI-RADS.
Justificativa: [Refratariedade ao esquema pleno da APS / necessidade de análogos de insulina ou indicação de PAAF tireoidiana].`
  },
  {
    id: 'sisreg-pneumo',
    especialidade: 'Pneumologia Adulto (SISREG)',
    prioridade: 'Prioridade Amarela se asma grave descompensada / DPOC exacerbador / nódulo pulmonar',
    cid10: 'J45.5 / J44.1 / R91',
    ciap2: 'R96 / R95 / R84',
    fonteOficial: 'Protocolos de Encaminhamento da Atenção Básica para a Atenção Especializada: Pneumologia (Ministério da Saúde)',
    ano: 2021,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      'Espirometria com prova broncodilatadora recente com laudo',
      'Radiografia de tórax PA e perfil recente',
      'Hemograma completo e Oximetria de pulso em ar ambiente'
    ],
    criteriosRegulacao:
      'Asma não controlada apesar de corticoide inalatório em dose alta + LABA (Step 4/5) com técnica checada, DPOC com exacerbações frequentes (>= 2/ano ou 1 internação) para indicação de LAMA (CEAF), nódulo pulmonar a esclarecer ou hemoptise.',
    textoModelo: `ENCAMINHAMENTO PARA PNEUMOLOGIA ADULTO (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [Asma grave não controlada Step 4-5 / DPOC com exacerbações frequentes / Nódulo pulmonar a esclarecer / Bronquiectasias].
Quadro Clínico & Exame Físico: Paciente de [IDADE] anos, tabagismo [___ maços-ano / não fumante]. Apresenta dispneia mMRC grau [0–4], tosse crônica e sibilos. Exame físico: SpO2 [___]% em ar ambiente, FR [___] irpm, ausculta pulmonar: [descrever ruídos adventícios]. Técnica inalatória conferida na UBS [correta / com espaçador].
Tratamento Realizado na APS: [Ex.: Beclometasona 250 mcg 2 jatos 12/12h + Formoterol 12 mcg 12/12h há ___ meses, ciclos prévios de corticoide oral].
Exames Complementares Anexos:
- Espirometria (__/__/____): VEF1 pré [___] L ([___]%), pós-BD [___] L ([___]%), CVF [___] L, VEF1/CVF [___].
- Radiografia ou TC de Tórax (__/__/____): [descrever infiltrado, enfisema, bronquiectasias ou nódulo].
Objetivo / Justificativa: [Otimização com tripla terapia inalatória LAMA via CEAF, investigação de imunobiológicos ou propedêutica de nódulo].`
  },
  {
    id: 'sisreg-orto',
    especialidade: 'Ortopedia e Traumatologia (SISREG)',
    prioridade: 'Eletivo (encaminhar urgente apenas se déficit neurológico agudo / síndrome da cauda equina)',
    cid10: 'M54.5 / M17 / M75.1',
    ciap2: 'L03 / L90 / L92',
    fonteOficial: 'Protocolos de Encaminhamento da Atenção Básica para Ortopedia (Ministério da Saúde)',
    ano: 2020,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      'Radiografia simples da articulação ou coluna acometida em 2 incidências (AP + Perfil) com laudo',
      'Registro detalhado de tratamento conservador prévio na APS por no mínimo 6 a 12 semanas (fisioterapia/eMulti, analgesia, orientações)'
    ],
    criteriosRegulacao:
      'Lombalgia/ciatalgia refratária a >= 6–12 semanas de tratamento conservador com déficit motor ou irradiação radicular compatível, gonartrose/coxartrose avançada (Kellgren-Lawrence III–IV) com limitação funcional severa ou rotura completa do manguito rotador.',
    textoModelo: `ENCAMINHAMENTO PARA ORTOPEDIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [Lombociatalgia crônica refratária / Gonartrose avançada / Coxartrose / Lesão completa de manguito rotador].
História Clínica & Exame Físico: Paciente de [IDADE] anos, ocupação [___]. Dor em [LOCALIZAÇÃO] há [___] meses/anos, intensidade [___/10], com limitação para [deambulação, sono, atividades laborais]. Exame físico: [Manobras especiais: Lasègue +/-, força muscular grau ___/5, reflexos, amplitude articular]. Ausência de sinais de alerta de urgência (sem anestesia em sela ou déficit esfincteriano).
Tratamento Conservador Realizado na APS: Realizou analgesia com [medicamentos e doses], fisioterapia na rede por [___] semanas e orientações posturais/perda de peso, mantendo dor e limitação refratárias.
Exames de Imagem Anexos:
- Radiografia de [REGIÃO] (__/__/____): [descrever osteófitos, redução de espaço articular, espondilolistese].
- RNM / TC (se disponível): [descrever hérnia discal, rotura tendínea].
Objetivo: [Avaliação ortopédica para indicação cirúrgica, infiltração articular ou conduta de alta complexidade].`
  },
  {
    id: 'sisreg-neuro',
    especialidade: 'Neurologia Adulto (SISREG)',
    prioridade: 'Prioritário se epilepsia não controlada, parkinsonismo inicial ou declínio cognitivo atípico',
    cid10: 'G40 / G43 / G20 / G30',
    ciap2: 'N88 / N89 / N87 / P70',
    fonteOficial: 'Protocolos de Encaminhamento: Neurologia (Ministério da Saúde / TelessaúdeRS)',
    ano: 2021,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      'Para Cefaleia: diário de crises e registro de falha a >= 2 profiláticos em dose adequada por 8–12 semanas cada',
      'Para Demência: MEEM/MoCA + rastreio laboratorial de causas reversíveis (TSH, B12, VDRL, HIV, função renal/hepática)',
      'TC de crânio com laudo (se disponível na rede municipal)'
    ],
    criteriosRegulacao:
      'Epilepsia refratária a monoterapia em dose plena, migrânea crônica refratária a profilaxia de 1ª linha na APS, suspeita de parkinsonismo ou demência pré-senil / de rápida progressão.',
    textoModelo: `ENCAMINHAMENTO PARA NEUROLOGIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [Epilepsia refratária a monoterapia / Migrânea crônica refratária / Doença de Parkinson provável / Declínio cognitivo a esclarecer].
Quadro Clínico & Exame Neurológico: Paciente de [IDADE] anos, apresenta [semiologia das crises, padrão de tremor de repouso/rigidez ou perda de memória funcional] com evolução de [___] meses/anos. Exame: lúcido, orientado, pares cranianos [normais/alterados], força [___/5], marcha [normal/em passos curtos], escore MEEM [___/30, se aplicável].
Tratamento Prévio na APS: [Ex.: Carbamazepina 400 mg 12/12h por 6 meses com nível sérico terapêutico / Propranolol 80 mg + Amitriptilina 50 mg por > 3 meses sem redução de crises].
Exames Complementares Anexos:
- Laboratório (exclusão de causas reversíveis): TSH [___], Vit B12 [___], VDRL [___], Creatinina [___].
- Neuroimagem / EEG (se houver): [descrever laudo e datas].
Justificativa: [Otimização farmacológica de 2ª linha, ajuste especializado ou investigação diagnóstica diferencial].`
  },
  {
    id: 'sisreg-gastro',
    especialidade: 'Gastroenterologia e Hepatologia Adulto (SISREG)',
    prioridade: 'Prioridade Alta se suspeita de DII, cirrose descompensada ou esteatose com fibrose avançada',
    cid10: 'K50 / K51 / K74 / K76.0',
    ciap2: 'D94 / D97',
    fonteOficial: 'Protocolos de Encaminhamento da Atenção Básica para Gastroenterologia (Ministério da Saúde)',
    ano: 2021,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      'Hemograma, TGO, TGP, Gama-GT, Fosfatase Alcalina, Bilirrubinas, Albumina e Coagulograma',
      'Sorologias para Hepatites B e C (HBsAg, Anti-HBc, Anti-HCV)',
      'Ultrassonografia de abdome total com laudo',
      'Endoscopia Digestiva Alta e/ou Colonoscopia (se já realizadas)'
    ],
    criteriosRegulacao:
      'Suspeita de Doença Inflamatória Intestinal (diarreia crônica com sangue/muco e perda ponderal), esteatose hepática com escore FIB-4 > 1,30 (ou > 2,0 em idosos) indicando fibrose, cirrose hepática ou alteração inexplicada de transaminases > 3x LSN persistente por > 6 meses.',
    textoModelo: `ENCAMINHAMENTO PARA GASTROENTEROLOGIA / HEPATOLOGIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [Esteatose hepática com risco de fibrose avançada (FIB-4 elevado) / Suspeita de Doença Inflamatória Intestinal / Cirrose hepática / Hepatopatia a esclarecer].
Quadro Clínico: Paciente de [IDADE] anos, histórico de [DM2, obesidade, etilismo, queixas digestivas]. Refere [diarreia crônica, astenia, dor abdominal, presença de estigmas periféricos de hepatopatia].
Exames Complementares Anexos:
- Laboratório: TGO [___] U/L, TGP [___] U/L, GGT [___], FA [___], Plaquetas [___]/mm³, Albumina [___] g/dL, RNI [___].
- Escore de Fibrose FIB-4 calculado: [___] (ponto de corte: > 1,30 sugere fibrose).
- Sorologias virais: HBsAg [negativo], Anti-HCV [negativo].
- USG de Abdome Total (__/__/____): [ecotextura hepática, sinais de hipertensão portal, baço].
- EDA / Colonoscopia (se houver): [descrever laudo].
Objetivo / Justificativa: [Estratificação não invasiva de fibrose (Elastografia hepática), rastreamento de varizes de esôfago ou biópsia especializada].`
  },
  {
    id: 'sisreg-urologia',
    especialidade: 'Urologia Adulto (SISREG)',
    prioridade: 'Prioridade Alta se hematúria macroscópica sem infecção, PSA elevado confirmado ou litiase obstrutiva',
    cid10: 'N40 / R31 / N20',
    ciap2: 'Y73 / U06 / U95',
    fonteOficial: 'Protocolos de Encaminhamento: Urologia Adulto (Ministério da Saúde / TelessaúdeRS)',
    ano: 2020,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      'PSA total e livre (2 dosagens com intervalo >= 4–6 semanas em caso de elevação, sem infecção urinária/prostatite)',
      'EAS e Urocultura com antibiograma',
      'Creatinina sérica',
      'Ultrassonografia de rins, vias urinárias e próstata com medida do resíduo pós-miccional'
    ],
    criteriosRegulacao:
      'HPB sintomática refratária a tratamento clínico com alfa-bloqueador + inibidor da 5-alfa-redutase por >= 6 meses, episódios de retenção urinária aguda, PSA total elevado e confirmado (> 4,0 ng/mL ou toque retal suspeito), hematúria macroscópica persistente sem ITU ou nefrolitíase sintomática de repetição/obstrutiva.',
    textoModelo: `ENCAMINHAMENTO PARA UROLOGIA ADULTO (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [Hiperplasia Prostática Benigna sintomática refratária / PSA elevado a esclarecer / Hematúria macroscópica / Nefrolitíase recorrente].
História Clínica & Exame: Homem de [IDADE] anos. Sintomas obstrutivos e irritativos (IPSS escore ___/35): jato fraco, hesitação, noctúria [___x/noite]. Toque retal: próstata [aumentada, consistência fibroelástica/endurecida, nodulações +/-].
Tratamento Realizado na APS: Uso de [Doxazosina 2 a 4 mg/dia associada ou não a Finasterida 5 mg/dia] por [___] meses sem melhora clínica sustentada.
Exames Complementares Anexos:
- PSA Total (__/__/____): [___] ng/dL | PSA Livre/Total: [___]% (2ª dosagem confirmatória: ___ ng/dL).
- Creatinina: [___] mg/dL | EAS: [ausência de leucocitúria / hematúria ___]. Urocultura: [negativa].
- USG Vias Urinárias e Próstata (__/__/____): Volume prostático [___] cm³, resíduo pós-miccional [___] mL, ausência/presença de hidronefrose.
Objetivo: [Avaliação cirúrgica desobstrutiva, biópsia prostática guiada por USG ou intervenção urológica].`
  },
  {
    id: 'sisreg-reumato',
    especialidade: 'Reumatologia Adulto (SISREG)',
    prioridade: 'Prioridade Alta se suspeita de Artrite Reumatoide inicial (janela de oportunidade) ou lúpus ativo',
    cid10: 'M05 / M06 / M32 / M45',
    ciap2: 'L88 / L99',
    fonteOficial: 'Protocolos de Encaminhamento: Reumatologia (Ministério da Saúde)',
    ano: 2021,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      'Hemograma, VHS e Proteína C-Reativa (PCR)',
      'Fator Reumatoide (FR) e Anticorpo Anti-CCP (se disponível)',
      'FAN (Fator Antinúcleo) em células HEp-2 com padrão e título (se suspeita de colagenose)',
      'Radiografia das articulações acometidas (mãos, punhos, pés ou bacia)'
    ],
    criteriosRegulacao:
      'Poliartrite simétrica de pequenas articulações com rigidez matinal > 30–60 min durando >= 6 semanas (janela de oportunidade terapêutica para AR), FAN reagente em título clinicamente significativo (> 1:160) com sintomas sistêmicos de LES, suspeita de espondiloartrite ou gota tofácea crônica refratária.',
    textoModelo: `ENCAMINHAMENTO PARA REUMATOLOGIA ADULTO (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [Suspeita de Artrite Reumatoide inicial / Lúpus Eritematoso Sistêmico / Espondiloartrite axial / Gota tofácea refratária].
História Clínica & Exame Articular: Paciente de [IDADE] anos, sexo [M/F]. Apresenta artralgia/artrite em [mãos, punhos, joelhos, tornozelos] há [___] semanas, com rigidez matinal de [___] minutos. Exame físico: [número de articulações edemaciadas/dolorosas, sinovite palpável, presença de nódulos ou tofos].
Exames Complementares Anexos:
- Provas de atividade inflamatória: VHS [___] mm/1ªh, PCR [___] mg/L.
- Autoanticorpos: Fator Reumatoide [___] UI/mL, Anti-CCP [___], FAN [título ___ e padrão ___].
- Hemograma: Hb [___] g/dL, Leucócitos [___], Plaquetas [___]. Creatinina: [___], EAS: [___].
- Radiografias (__/__/____): [descrever osteopenia periarticular, erosões ósseas ou sacroileíte].
Conduta Prévia na APS: Realizou analgesia com [dipirona / paracetamol / AINE curto prazo]. DMARDs ainda não iniciados.
Objetivo: [Confirmação diagnóstica precoce e início de DMARD sintético/biológico via CEAF].`
  },
  {
    id: 'sisreg-psiquiatria',
    especialidade: 'Psiquiatria / Saúde Mental Especializada (SISREG / CAPS)',
    prioridade: 'Encaminhar imediatamente ao CAPS/Emergência se ideação suicida ativa com plano, psicose aguda ou mania',
    cid10: 'F32.2 / F31 / F20 / F41.1',
    ciap2: 'P76 / P73 / P72 / P74',
    fonteOficial: 'Protocolos de Encaminhamento da Atenção Básica para Saúde Mental (Ministério da Saúde)',
    ano: 2020,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      'Registro detalhado de falha terapêutica a pelo menos 2 antidepressivos de classes distintas em doses terapêuticas plenas por 6–8 semanas cada (para depressão/ansiedade)',
      'TSH, Hemograma, Glicemia, Função Hepática e Renal (exclusão de causas orgânicas)'
    ],
    criteriosRegulacao:
      'Transtorno afetivo bipolar, esquizofrenia / transtornos psicóticos crônicos, depressão grave refratária a >= 2 ensaios adequados na APS com psicoterapia, ou comorbidade psiquiátrica complexa.',
    textoModelo: `ENCAMINHAMENTO PARA PSIQUIATRIA / SAÚDE MENTAL (SISREG)
Motivo / Hipótese Diagnóstica: [Episódio depressivo grave refratário / Suspeita de Transtorno Afetivo Bipolar / Transtorno psicótico crônico / TAG refratário].
Histórico Psiquiátrico & Exame do Estado Mental: Paciente de [IDADE] anos, acompanhado pela eSF/eMulti. Relata [humor deprimido, anedonia, labilidade, alterações graves de sono e funcionalidade]. Avaliação de risco: [Nega ideação suicida estruturada atual / Sem heteroagressividade].
Tratamentos Farmacológicos Já Testados na APS (doses plenas e tempo):
1. [Ex.: Fluoxetina até 40–60 mg/dia por 8 semanas — resposta nula ou intolerância].
2. [Ex.: Sertralina até 150 mg/dia ou Amitriptilina 75 mg/dia por 8 semanas — resposta insuficiente].
Medicação Atual: [listar fármacos e doses].
Exames Gerais (exclusão metabólica): TSH [___] mUI/L, Hemograma [normal], Cr [normal], TGO/TGP [normais].
Objetivo: [Manejo farmacológico especializado com potencial associação de moduladores, antipsicóticos atípicos ou seguimento especializado].`
  },
  {
    id: 'sisreg-gineco-go',
    especialidade: 'Ginecologia / Pré-Natal de Alto Risco (SISREG)',
    prioridade: 'Urgente se suspeita de neoplasia (BI-RADS 4/5, sangramento pós-menopausa) ou PNAR descompensado',
    cid10: 'N92 / N87 / D25 / O24.4 / O14',
    ciap2: 'X06 / X86 / W84',
    fonteOficial: 'Manual de Gestação de Alto Risco (Ministério da Saúde) & Protocolos de Ginecologia (FEBRASGO)',
    ano: 2022,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      'Para SUA/Miomatose: Beta-hCG negativo, Hemograma, Ferritina, TSH e USG Transvaginal recente com laudo',
      'Para Lesão de Colo: Citopatológico alterado (HSIL, AGC, ASC-H) — encaminhar com laudo anexo para Colposcopia',
      'Para PNAR: Cartão da gestante completo, tipagem/Coombs, sorologias, glicemia/TOTG e USG obstétrica'
    ],
    criteriosRegulacao:
      'Sangramento uterino anormal refratário ao tratamento clínico hormonal na APS, miomatose sintomática com anemia grave ou compressão, lesão precursora de colo (colposcopia), BI-RADS >= 4 ou gestação de alto risco (DMG descompensado, HAS crônica grave, pré-eclâmpsia, gemelaridade).',
    textoModelo: `ENCAMINHAMENTO PARA GINECOLOGIA / PRÉ-NATAL DE ALTO RISCO (SISREG)
Motivo / Hipótese Diagnóstica: [Sangramento Uterino Anormal refratário a tratamento hormonal / Miomatose sintomática / Colposcopia por Preventivo alterado / Pré-Natal de Alto Risco por ___].
História Obstétrica e Ginecológica: Paciente de [IDADE] anos, G[__] P[__] A[__], DUM [__/__/____] (IG: [___] semanas, se gestante). Queixa: [volume menstrual, anemia secundária, dor pélvica ou comorbidade obstétrica].
Exame Físico / Especular: PA [___x___] mmHg. Especular: [colo uterino, ectopia, sangramento ativo, conteúdo vaginal]. Toque bimanual: [volume uterino aumentado, dor anexial].
Exames Complementares Anexos:
- USG Transvaginal / Obstétrica (__/__/____): [volume uterino, espessura endometrial, miomas, placenta, ILA].
- Laboratório: Hb [___] g/dL, Ferritina [___], Beta-hCG [negativo], Citopatológico: [laudo].
Conduta Já Realizada na APS: [Ex.: Progestágeno / ACO combinado / Ácido tranexâmico por ___ meses sem controle].
Justificativa: [Avaliação cirúrgica/histeroscópica, biópsia dirigida por colposcopia ou seguimento compartilhado PNAR].`
  },
  {
    id: 'sisreg-pediatria',
    especialidade: 'Pediatria Especializada (SISREG)',
    prioridade: 'Prioridade Amarela se atraso do DNPM, falha de crescimento inexplicada ou sopro cardíaco',
    cid10: 'R62.0 / R62.8 / R01.0',
    ciap2: 'A97 / A98 / K38',
    fonteOficial: 'Protocolos de Encaminhamento: Pediatria (Ministério da Saúde / SBP)',
    ano: 2021,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      'Registro das curvas de crescimento da OMS (Peso/Idade, Estatura/Idade e Perímetro Cefálico na Caderneta da Criança)',
      'Registro do desenvolvimento neuropsicomotor com marcos ausentes/atrasados',
      'Hemograma completo, Urina tipo I e Urocultura (se falha de ganho ponderal)'
    ],
    criteriosRegulacao:
      'Atraso global ou regressão de marcos do DNPM (encaminhamento para neuropediatria/reabilitação), falha de crescimento pondero-estatural refratária a intervenções na APS, suspeita de cardiopatia congênita (sopro patológico, cianose, desmaios) ou convulsão afebril.',
    textoModelo: `ENCAMINHAMENTO PARA PEDIATRIA ESPECIALIZADA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [Atraso do desenvolvimento neuropsicomotor / Falha de crescimento pondero-estatural / Investigação de sopro cardíaco / Convulsão afebril].
Dados da Criança: Paciente de [IDADE: meses/anos], peso [___] kg (Z-escore: ___), estatura [___] cm (Z-escore: ___), PC [___] cm. Nascido de [termo/pré-termo], PN [___] g. Caderneta de vacinação [em dia / atrasada].
História Clínica & Marcos do Desenvolvimento: [Descrever marcos ausentes para a idade: sustentação cefálica, sentar sem apoio, contato visual, fala; ou curva de peso descendente].
Exames Complementares Anexos:
- Triagem Neonatal: Teste do pezinho [normal/alterado], reflexo vermelho [presente], teste do coraçãozinho [normal].
- Laboratório: Hb [___] g/dL, Leucócitos [___], EAS [normal], Urocultura [negativa], TSH neonatal [normal].
Conduta Prévia na APS: Suplementação com vitamina D e ferro profilático em curso; orientações dietéticas fornecidas.
Objetivo: [Avaliação por neuropediatra / cardiopediatra / geneticista e inclusão em programa de estimulação precoce].`
  },
  {
    id: 'sisreg-dermato',
    especialidade: 'Dermatologia (SISREG)',
    prioridade: 'Prioridade Alta se lesão pigmentada assimétrica / suspeita de CBC, CEC ou Melanoma',
    cid10: 'C44 / D04 / L40 / L20',
    ciap2: 'S77 / S91 / S87',
    fonteOficial: 'Protocolos de Encaminhamento: Dermatologia (Ministério da Saúde)',
    ano: 2021,
    camposObrigatorios: ['motivo', 'quadroClinico', 'terapeuticaEmUso', 'examesAnexos', 'justificativa'],
    camposOpcionais: ['observacoes'],
    examesObrigatorios: [
      'Descrição minuciosa da lesão (localização anatômica, dimensões em mm, bordas, cores, evolução e sangramento)',
      'Registro fotográfico macroscópico anexado ao prontuário e/ou sistema de regulação'
    ],
    criteriosRegulacao:
      'Lesões suspeitas de malignidade cutânea (critérios ABCDE de melanoma, pápula perolada telangiectásica com ulceração central sugestiva de CBC, úlcera queratótica que não cicatriza), psoríase moderada a grave (> 10% de superfície corporal ou falha tópica) ou dermatoses crônicas refratárias.',
    textoModelo: `ENCAMINHAMENTO PARA DERMATOLOGIA (REGULAÇÃO SISREG)
Motivo / Hipótese Diagnóstica: [Suspeita de Carcinoma Basocelular / Suspeita de Melanoma Cutâneo / Psoríase moderada-grave refratária / Dermatose crônica a esclarecer].
Descrição Dermatológica Objetiva: Paciente de [IDADE] anos, fototipo [I–VI], exposição solar [intensa/moderada]. Apresenta lesão em [REGIÃO ANATÔMICA ESPECÍFICA], medindo [___ x ___] mm, caracterizada por [pápula perolada com telangiectasias / placa eritematodescamativa espessa / mácula assimétrica com bordas irregulares e múltiplos tons de marrom/preto], tempo de evolução de [___] meses e crescimento progressivo.
Tratamento Realizado na APS: [Ex.: Corticoide tópico de alta potência por 4 semanas sem remissão / Lesão pigmentada mantida intacta sem biópsia prévia]. Fotografia anexada ao prontuário.
Objetivo / Justificativa: [Dermatoscopia especializada de alta resolução, biópsia excisional diagnóstica ou terapia sistêmica].`
  }
];

export const PERFIS_EXAMES_APS = [
  {
    id: 'ex-has-dm',
    titulo: 'Rotina Anual Hipertensão & Diabetes (RCV + Rastreio Renal)',
    indicacao: 'Acompanhamento de HAS, DM2, Dislipidemia e estratificação de risco cardiovascular na APS.',
    fonteOficial: 'Linha de Cuidado do Adulto com Hipertensão e Diabetes (Ministério da Saúde)',
    camposObrigatorios: ['indicacaoClinica'],
    camposOpcionais: ['observacoes'],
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
    justificativa:
      'Acompanhamento longitudinal de condição crônica na APS (HAS/DM), rastreamento de lesão de órgão-alvo (nefropatia/hipertrofia ventricular) e estratificação de risco cardiovascular.'
  },
  {
    id: 'ex-prenatal-1tri',
    titulo: 'Pré-Natal — Rotina de 1º Trimestre (Abertura de Pré-Natal)',
    indicacao: 'Primeira consulta de pré-natal na UBS (Rede Cegonha / Ministério da Saúde / SES-SC).',
    fonteOficial: 'Cadernos de Atenção Básica nº 32: Pré-Natal de Baixo Risco (Ministério da Saúde)',
    camposObrigatorios: ['indicacaoClinica'],
    camposOpcionais: ['observacoes'],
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
    justificativa:
      'Protocolo nacional de abertura de pré-natal na Atenção Primária à Saúde para rastreamento infeccioso, metabólico e hematológico materno-fetal.'
  },
  {
    id: 'ex-prenatal-2-3tri',
    titulo: 'Pré-Natal — Rotina de 2º e 3º Trimestres (24–28 sem e >= 32 sem)',
    indicacao: 'Rastreamento de Diabetes Gestacional (24–28 sem) e repetição sorológica no 3º trimestre.',
    fonteOficial: 'Manual de Atenção ao Pré-Natal (Ministério da Saúde / FEBRASGO)',
    camposObrigatorios: ['indicacaoClinica'],
    camposOpcionais: ['observacoes'],
    exames: [
      'TOTG 75g (Glicemia jejum, 1ª hora e 2ª hora — entre 24 e 28 semanas se jejum inicial < 92 mg/dL)',
      'Hemograma completo (repetição no 3º trimestre)',
      'VDRL (repetir no 3º trimestre e no parto)',
      'Sorologia Anti-HIV (repetir no 3º trimestre)',
      'HBsAg (repetir no 3º trimestre se não imune)',
      'Toxoplasmose IgG e IgM (repetir trimestralmente se gestante suscetível)',
      'Exame Qualitativo de Urina (EAS) e Urocultura com antibiograma',
      'Coombs Indireto (repetir a cada 4 semanas a partir de 24 sem se Rh negativo)'
    ],
    justificativa:
      'Seguimento pré-natal de 2º/3º trimestre conforme Caderno de Atenção Básica nº 32 (Ministério da Saúde).'
  },
  {
    id: 'ex-anemia',
    titulo: 'Investigação de Anemia & Fadiga na APS',
    indicacao: 'Queda de hemoglobina, palidez cutâneo-mucosa, astenia, perda ponderal ou hipermenorreia.',
    fonteOficial: 'Diagnóstico e Conduta nas Anemias Carenciais (Ministério da Saúde / ABHH)',
    camposObrigatorios: ['indicacaoClinica'],
    camposOpcionais: ['observacoes'],
    exames: [
      'Hemograma completo com índices hematimétricos (VCM, HCM, RDW) e contagem de reticulócitos',
      'Ferritina sérica',
      'Ferro sérico e Capacidade Total de Ligação do Ferro (TIBC / Saturação de Transferrina)',
      'Dosagem de Vitamina B12 sérica',
      'Dosagem de Ácido Fólico sérico',
      'TSH (Hormônio Tireoestimulante)',
      'Creatinina sérica e Bilirrubinas totais e frações',
      'Pesquisa de sangue oculto nas fezes (3 amostras — se suspeita de perda gastrointestinal oculta)'
    ],
    justificativa:
      'Diagnóstico diferencial de síndrome anêmica (ferropriva, megaloblástica, doença crônica ou tireoidiana) na Atenção Primária.'
  },
  {
    id: 'ex-suspeita-dengue',
    titulo: 'Monitoramento Laboratorial de Dengue (Grupo B)',
    indicacao: 'Paciente com febre aguda e suspeita de dengue do Grupo B (comorbidades, extremos de idade ou prova do laço positiva).',
    fonteOficial: 'Dengue: Diagnóstico e Manejo Clínico — Adulto e Criança (Ministério da Saúde 2024)',
    camposObrigatorios: ['indicacaoClinica'],
    camposOpcionais: ['observacoes'],
    exames: [
      'Hemograma completo com contagem de plaquetas e Hematócrito basal (vigilância de hemoconcentração)',
      'Pesquisa de Antígeno NS1 (se até o 5º dia de febre) ou Sorologia IgM Dengue (a partir do 6º dia)',
      'Transaminases (TGO/AST e TGP/ALT)',
      'Creatinina sérica e Exame Qualitativo de Urina (EAS)'
    ],
    justificativa:
      'Avaliação de hemoconcentração e plaquetopenia em paciente classificado como Dengue Grupo B na Atenção Primária conforme protocolo nacional vigente.'
  },
  {
    id: 'ex-tireoide-metabolico',
    titulo: 'Investigação de Tireoidopatias e Perfil Metabólico',
    indicacao: 'Suspeita de hipotireoidismo, hipertireoidismo, bócio ou rastreamento metabólico amplo.',
    fonteOficial: 'Diretrizes Clínicas da Sociedade Brasileira de Endocrinologia e Metabologia (SBEM)',
    camposObrigatorios: ['indicacaoClinica'],
    camposOpcionais: ['observacoes'],
    exames: [
      'TSH (Hormônio Tireoestimulante) ultrassensível',
      'T4 Livre (Tiroxina Livre)',
      'Anticorpo Anti-Tireoperoxidase (Anti-TPO — se TSH alterado para confirmar Hashimoto)',
      'Glicemia de jejum e Hemoglobina Glicada (HbA1c)',
      'Perfil lipídico completo (Colesterol total, HDL, LDL e Triglicerídeos)',
      'Creatinina sérica e TGO/TGP'
    ],
    justificativa:
      'Avaliação funcional tireoidiana e metabólica na Atenção Primária para diagnóstico de disfunções hormonais e dislipidemia.'
  },
  {
    id: 'ex-dermatoses-reumaticas',
    titulo: 'Investigação Inicial de Artralgia / Doença Reumática na APS',
    indicacao: 'Poliartralgia, edema articular inflamatório, rigidez matinal prolongada ou suspeita de colagenose.',
    fonteOficial: 'Manual de Reumatologia na Atenção Primária (Sociedade Brasileira de Reumatologia)',
    camposObrigatorios: ['indicacaoClinica'],
    camposOpcionais: ['observacoes'],
    exames: [
      'Hemograma completo',
      'Velocidade de Hemossedimentação (VHS)',
      'Proteína C-Reativa (PCR) quantitativa',
      'Fator Reumatoide (FR) quantitativo',
      'FAN (Fator Antinúcleo) em células HEp-2',
      'Ácido Úrico sérico',
      'Creatinina sérica e EAS (pesquisa de proteinúria/hematúria)',
      'Radiografia simples das articulações sintomáticas (AP + oblíqua)'
    ],
    justificativa:
      'Investigação diagnóstica inicial e exclusão de causas inflamatórias autoimunes de artralgia/artrite antes de eventual regulação especializada.'
  },
  {
    id: 'ex-ist-checkup',
    titulo: 'Rastreamento de Infecções Sexualmente Transmissíveis (ISTs)',
    indicacao: 'Rastreio oportuno, exposição sexual desprotegida, início de contracepção ou PrEP.',
    fonteOficial: 'PCDT Atenção Integral às Pessoas com IST (Ministério da Saúde 2022)',
    camposObrigatorios: ['indicacaoClinica'],
    camposOpcionais: ['observacoes'],
    exames: [
      'VDRL quantitativo / Teste treponêmico (Sífilis)',
      'Sorologia Anti-HIV 1 e 2 (ou Teste Rápido)',
      'Sorologia para Hepatite B: HBsAg, Anti-HBs e Anti-HBc Total',
      'Sorologia para Hepatite C: Anti-HCV',
      'Creatinina sérica e EAS (se avaliação para profilaxia pré-exposição — PrEP)'
    ],
    justificativa:
      'Rastreamento sorológico e diagnóstico oportuno de infecções sexualmente transmissíveis conforme PCDT-IST do Ministério da Saúde.'
  },
  {
    id: 'ex-dor-abdominal',
    titulo: 'Investigação de Dor Abdominal / Dispepsia / Hepatobiliar',
    indicacao: 'Dor em hipocôndrio direito, epigastralgia com sinais de alerta ou elevação de transaminases.',
    fonteOficial: 'Cadernos de Atenção Básica: Doenças Gastrointestinais (Ministério da Saúde)',
    camposObrigatorios: ['indicacaoClinica'],
    camposOpcionais: ['observacoes'],
    exames: [
      'Hemograma completo',
      'TGO (AST), TGP (ALT), Gama-GT (GGT) e Fosfatase Alcalina',
      'Bilirrubinas totais e frações',
      'Amilase e Lipase séricas',
      'Exame Qualitativo de Urina (EAS)',
      'Ultrassonografia de Abdome Total com laudo'
    ],
    justificativa:
      'Investigação clínica e ultrassonográfica de dor abdominal, colelitíase, esteatose hepática ou dispepsia na APS.'
  },
  {
    id: 'ex-idoso-cognitivo',
    titulo: 'Avaliação Geriátrica Global & Rastreio de Declínio Cognitivo',
    indicacao: 'Idoso com queixa de perda de memória, quedas recorrentes ou revisão de polifarmácia.',
    fonteOficial: 'Linha de Cuidado da Pessoa Idosa (Ministério da Saúde / SBGG)',
    camposObrigatorios: ['indicacaoClinica'],
    camposOpcionais: ['observacoes'],
    exames: [
      'Hemograma completo',
      'Glicemia de jejum e HbA1c',
      'Creatinina sérica (com cálculo de TFG CKD-EPI), Sódio e Potássio séricos',
      'Cálcio total e Vitamina D (25-OH-Vitamina D — se osteoporose ou histórico de quedas)',
      'TSH e T4 Livre',
      'Dosagem de Vitamina B12 sérica',
      'VDRL',
      'TGO, TGP e Albumina sérica'
    ],
    justificativa:
      'Avaliação multidimensional da pessoa idosa e exclusão criteriosa de causas metabólicas e carenciais reversíveis de declínio cognitivo na APS.'
  }
];

export const MODELOS_ATESTADOS_UBS = [
  {
    id: 'atestado-comparecimento',
    titulo: 'Declaração de Comparecimento à Consulta (Paciente)',
    categoria: 'Declaração',
    campos: ['nomePaciente', 'cpfPaciente', 'turno', 'data', 'ubsNome'],
    camposObrigatorios: ['nomePaciente', 'cpfPaciente', 'data', 'turno'],
    camposOpcionais: ['ubsNome', 'cidade'],
    gerar: (d) => `DECLARAÇÃO DE COMPARECIMENTO
Declaro para os devidos fins que o(a) Sr.(a) ${d.nomePaciente || '[NOME DO PACIENTE NÃO INFORMADO]'}, inscrito(a) no CPF sob o nº ${d.cpfPaciente || '[CPF NÃO INFORMADO]'}, compareceu a esta Unidade de Saúde (${d.ubsNome || 'Unidade Básica de Saúde'}) na data de ${d.data || '[DATA NÃO INFORMADA]'}, no período ${d.turno || '[PERÍODO NÃO INFORMADO]'}, para atendimento médico ambulatorial.
Esta declaração comprova a presença na unidade, não atestando incapacidade laboral ou doença.

Local e data: ${d.cidade || 'Tubarão/SC'}, ${d.data || '[DATA]'}.
____________________________________________________
Assinatura e Carimbo do(a) Médico(a) — CRM/UF`
  },
  {
    id: 'atestado-acompanhante',
    titulo: 'Declaração de Acompanhante (Menor / Idoso / Dependente)',
    categoria: 'Declaração',
    campos: ['nomeAcompanhante', 'cpfAcompanhante', 'nomePaciente', 'turno', 'data', 'ubsNome'],
    camposObrigatorios: ['nomeAcompanhante', 'cpfAcompanhante', 'nomePaciente', 'data', 'turno'],
    camposOpcionais: ['ubsNome', 'cidade'],
    gerar: (d) => `DECLARAÇÃO DE ACOMPANHAMENTO MÉDICO
Declaro para os devidos fins que o(a) Sr.(a) ${d.nomeAcompanhante || '[NOME DO(A) ACOMPANHANTE NÃO INFORMADO]'}, inscrito(a) no CPF sob o nº ${d.cpfAcompanhante || '[CPF NÃO INFORMADO]'}, esteve presente nesta Unidade de Saúde (${d.ubsNome || 'Unidade Básica de Saúde'}) na data de ${d.data || '[DATA NÃO INFORMADA]'}, no período ${d.turno || '[PERÍODO NÃO INFORMADO]'}, acompanhando o(a) paciente ${d.nomePaciente || '[NOME DO PACIENTE NÃO INFORMADO]'} durante consulta e procedimentos médicos.

Local e data: ${d.cidade || 'Tubarão/SC'}, ${d.data || '[DATA]'}.
____________________________________________________
Assinatura e Carimbo do(a) Médico(a) — CRM/UF`
  },
  {
    id: 'atestado-afastamento',
    titulo: 'Atestado Médico de Afastamento Laboral / Escolar (CFM)',
    categoria: 'Atestado Médico',
    campos: ['nomePaciente', 'cpfPaciente', 'diasAfastamento', 'cidOpcional', 'data', 'ubsNome'],
    camposObrigatorios: ['nomePaciente', 'cpfPaciente', 'diasAfastamento', 'data'],
    camposOpcionais: ['cidOpcional', 'ubsNome', 'cidade'],
    gerar: (d) => `ATESTADO MÉDICO
Atesto para os devidos fins que o(a) Sr.(a) ${d.nomePaciente || '[NOME DO PACIENTE NÃO INFORMADO]'}, inscrito(a) no CPF sob o nº ${d.cpfPaciente || '[CPF NÃO INFORMADO]'}, foi atendido(a) nesta Unidade de Saúde (${d.ubsNome || 'Unidade Básica de Saúde'}) na data de ${d.data || '[DATA NÃO INFORMADA]'}, necessitando de afastamento de suas atividades laborais/escolares por ${d.diasAfastamento || '[PERÍODO NÃO INFORMADO]'} dia(s), a contar desta data, para repouso e recuperação clínica.${
      d.cidOpcional
        ? `\n\nDiagnóstico codificado (CID-10): ${d.cidOpcional} (informado mediante autorização expressa do(a) paciente, em conformidade com a Resolução CFM nº 1.658/2002 e 1.851/2008).`
        : '\n\n(Diagnóstico codificado / CID-10 omitido para preservação do sigilo médico, em conformidade com o art. 3º da Resolução CFM nº 1.658/2002, salvo autorização ou solicitação expressa do paciente).'
    }

Local e data: ${d.cidade || 'Tubarão/SC'}, ${d.data || '[DATA]'}.
____________________________________________________
Assinatura e Carimbo do(a) Médico(a) — CRM/UF`
  },
  {
    id: 'atestado-aptidao-fisica',
    titulo: 'Atestado de Aptidão para Atividade Física Recreativa / Escolar',
    categoria: 'Atestado Médico',
    campos: ['nomePaciente', 'cpfPaciente', 'data', 'ubsNome'],
    camposObrigatorios: ['nomePaciente', 'cpfPaciente', 'data'],
    camposOpcionais: ['ubsNome', 'cidade'],
    gerar: (d) => `ATESTADO DE APTIDÃO FÍSICA
Atesto para os devidos fins que o(a) Sr.(a) ${d.nomePaciente || '[NOME DO PACIENTE NÃO INFORMADO]'}, inscrito(a) no CPF sob o nº ${d.cpfPaciente || '[CPF NÃO INFORMADO]'}, foi submetido(a) a anamnese clínica e exame físico cardiovascular e osteomuscular nesta data, não apresentando, no momento do exame clínico, contraindicações médicas evidentes à prática de atividades físicas recreativas, escolares ou de condicionamento físico regular em nível não competitivo.
Este atestado reflete o estado clínico no momento da avaliação presencial e não substitui avaliação cardiológica de alto rendimento.

Local e data: ${d.cidade || 'Tubarão/SC'}, ${d.data || '[DATA]'}.
____________________________________________________
Assinatura e Carimbo do(a) Médico(a) — CRM/UF`
  },
  {
    id: 'relatorio-medico-pcd-inss',
    titulo: 'Relatório Médico Circunstanciado (Perícia INSS / Avaliação PCD / Laudo)',
    categoria: 'Relatório / Laudo Clínico',
    campos: [
      'nomePaciente',
      'cpfPaciente',
      'idadePaciente',
      'diagnosticoPrincipal',
      'cid10',
      'historicoDoenca',
      'tratamentosRealizados',
      'limitacaoFuncional',
      'prognostico',
      'data',
      'ubsNome'
    ],
    camposObrigatorios: ['nomePaciente', 'cpfPaciente', 'diagnosticoPrincipal', 'cid10', 'limitacaoFuncional', 'data'],
    camposOpcionais: ['idadePaciente', 'historicoDoenca', 'tratamentosRealizados', 'prognostico', 'ubsNome', 'cidade'],
    gerar: (d) => `RELATÓRIO MÉDICO CIRCUNSTANCIADO
Finalidade: Avaliação Pericial Previdenciária (INSS) / Documentação de Condição de Saúde e Funcionalidade (PCD / Benefício)
Unidade Emissora: ${d.ubsNome || 'Unidade de Saúde'} • Data: ${d.data || '[DATA NÃO INFORMADA]'}

IDENTIFICAÇÃO DO PACIENTE:
Nome: ${d.nomePaciente || '[NOME DO PACIENTE NÃO INFORMADO]'}
CPF: ${d.cpfPaciente || '[CPF NÃO INFORMADO]'} • Idade: ${d.idadePaciente ? `${d.idadePaciente} anos` : '[Não informada]'}

DIAGNÓSTICO MÉDICO & CODIFICAÇÃO (CID-10):
- Hipótese Diagnóstica / Doença Principal: ${d.diagnosticoPrincipal || '[Diagnóstico não informado]'}
- CID-10: ${d.cid10 || '[CID-10 não informado]'} (autorizado expressamente pelo paciente para esta finalidade).

HISTÓRICO CLÍNICO E EVOLUÇÃO:
${d.historicoDoenca || '[Histórico clínico detalhado não preenchido].'}

TRATAMENTOS FARMACOLÓGICOS E TERAPÊUTICOS REALIZADOS NO SUS:
${d.tratamentosRealizados || '[Terapias e tratamentos realizados não informados].'}

DESCRIÇÃO DAS LIMITAÇÕES FUNCIONAIS E IMPACTO EM ATIVIDADES:
${d.limitacaoFuncional || '[Descrição detalhada de limitações funcionais pendente de registro].'}

PROGNÓSTICO CLÍNICO & OBSERVAÇÕES:
${d.prognostico || 'Quadro clínico sob acompanhamento ambulatorial contínuo na Atenção Primária à Saúde.'}

Local e data: ${d.cidade || 'Tubarão/SC'}, ${d.data || '[DATA]'}.
____________________________________________________
Assinatura e Carimbo do(a) Médico(a) — CRM/UF`
  },
  {
    id: 'laudo-lme-ceaf',
    titulo: 'Laudo de Solicitação de Medicamentos Especializados (LME / CEAF — Alto Custo)',
    categoria: 'Acesso a Medicamentos (LME / CEAF)',
    campos: [
      'nomePaciente',
      'cpfPaciente',
      'cnsPaciente',
      'medicamentoSolicitado',
      'posologiaSolicitada',
      'cid10',
      'historicoTratamentoPrevioSUS',
      'examesComprobatorios',
      'justificativaClinica',
      'data',
      'ubsNome'
    ],
    camposObrigatorios: [
      'nomePaciente',
      'cpfPaciente',
      'medicamentoSolicitado',
      'posologiaSolicitada',
      'cid10',
      'justificativaClinica',
      'data'
    ],
    camposOpcionais: ['cnsPaciente', 'historicoTratamentoPrevioSUS', 'examesComprobatorios', 'ubsNome', 'cidade'],
    gerar: (d) => `LAUDO PARA SOLICITAÇÃO, AVALIAÇÃO E AUTORIZAÇÃO DE MEDICAMENTOS (LME / CEAF)
Componente Especializado da Assistência Farmacêutica (SES/SC — Ministério da Saúde / Portaria nº 1.554/2013)
Unidade Solicitante: ${d.ubsNome || 'Unidade Básica de Saúde'} • Data da Solicitação: ${d.data || '[DATA NÃO INFORMADA]'}

1. DADOS DO PACIENTE:
Nome: ${d.nomePaciente || '[NOME DO PACIENTE NÃO INFORMADO]'}
CPF: ${d.cpfPaciente || '[CPF NÃO INFORMADO]'} • Cartão Nacional de Saúde (CNS): ${d.cnsPaciente || '[CNS pendente de conferência]'}

2. MEDICAMENTO DO COMPONENTE ESPECIALIZADO SOLICITADO:
Fármaco / Apresentação: ${d.medicamentoSolicitado || '[Fármaco não informado]'}
Posologia Diária / Instruções: ${d.posologiaSolicitada || '[Posologia não informada]'}
Tempo Provável de Tratamento: Contínuo conforme PCDT vigente.

3. DADOS CLÍNICOS E DIAGNÓSTICO:
Diagnóstico Principal: [Conforme PCDT do Ministério da Saúde para a patologia]
Código CID-10: ${d.cid10 || '[CID-10 não informado]'}

4. TRATAMENTOS PRÉVIOS REALIZADOS NA ATENÇÃO BÁSICA (RENAME/REMUME):
${d.historicoTratamentoPrevioSUS || 'Paciente realizou ensaios prévios com fármacos do Componente Básico sem resposta terapêutica satisfatória ou com contraindicação clínica formal conforme critérios do PCDT.'}

5. EXAMES COMPROBATÓRIOS REALIZADOS CONFORME PCDT:
${d.examesComprobatorios || '[Listar laudos de exames laboratoriais/imagem exigidos no protocolo clínico oficial].'}

6. JUSTIFICATIVA CLÍNICA DA PRESCRIÇÃO:
${d.justificativaClinica || '[Descrever a refratariedade clínica, critérios de inclusão no PCDT e necessidade do medicamento especializado].'}

Declaro que as informações acima são a expressão da verdade clínica observada em consulta médica presencial.
Local e data: ${d.cidade || 'Tubarão/SC'}, ${d.data || '[DATA]'}.
____________________________________________________
Assinatura e Carimbo do(a) Médico(a) Solicitante — CRM/UF`
  },
  {
    id: 'encaminhamento-upa',
    titulo: 'Ficha de Referência / Encaminhamento Urgente (UPA 24h / Hospital)',
    categoria: 'Urgência / Emergência',
    campos: [
      'nomePaciente',
      'idadePaciente',
      'sinaisVitais',
      'hipoteseUrgencia',
      'condutaInicial',
      'data',
      'ubsNome'
    ],
    camposObrigatorios: ['nomePaciente', 'idadePaciente', 'hipoteseUrgencia', 'data'],
    camposOpcionais: ['sinaisVitais', 'condutaInicial', 'ubsNome'],
    gerar: (d) => `ENCAMINHAMENTO DE URGÊNCIA — APS PARA UPA 24H / PRONTO-SOCORRO
Unidade de Origem: ${d.ubsNome || 'Unidade de Saúde'} • Data/Hora: ${d.data || '[DATA NÃO INFORMADA]'} às [__:__]h
Paciente: ${d.nomePaciente || '[NOME DO PACIENTE NÃO INFORMADO]'} • Idade: ${d.idadePaciente ? `${d.idadePaciente} anos` : '[Não informada]'}
Hipótese Diagnóstica / Síndrome Clínica Aguda: ${d.hipoteseUrgencia || '[Hipótese de urgência não informada pelo médico solicitante]'}

Sinais Vitais na Acolhida da UBS:
${d.sinaisVitais ? d.sinaisVitais : '[Sinais vitais não registrados no momento da emissão — realizar triagem imediata na acolhida hospitalar]'}

História Clínica Resumida & Motivo da Transferência:
[Início agudo dos sintomas, fatores agravantes e justificativa para suporte hospitalar com monitorização].

Condutas / Medicações Realizadas na UBS Antes da Transferência:
${d.condutaInicial ? d.condutaInicial : '[Nenhuma intervenção ou medicação administrada na UBS antes da transferência imediata].'}

____________________________________________________
Assinatura e Carimbo do(a) Médico(a) — CRM/UF`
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
        sinaisVitais: '',
        hipoteseUrgencia: '',
        condutaInicial: '',
        diagnosticoPrincipal: '',
        cid10: '',
        historicoDoenca: '',
        tratamentosRealizados: '',
        limitacaoFuncional: '',
        prognostico: '',
        cnsPaciente: '',
        medicamentoSolicitado: '',
        posologiaSolicitada: '',
        historicoTratamentoPrevioSUS: '',
        examesComprobatorios: '',
        justificativaClinica: ''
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
Unidade Solicitante: ${this.state.dadosDoc.ubsNome || 'Unidade Básica de Saúde'} • Data: ${this.state.dadosDoc.data || formatarDataHoje()}

Exames Solicitados:
${itensNumerados}

Indicação Clínica / Justificativa (e-SUS PEC):
${this.state.exameJustificativa || '[Descrever a hipótese diagnóstica ou justificativa clínica obrigatória no e-SUS PEC]'}`;
  }

  #renderAbaSisreg() {
    const modelo =
      MODELOS_SISREG_UBS.find((m) => m.id === this.state.sisregId) || MODELOS_SISREG_UBS[0];

    return `
<div class="doc-grid">
  <div class="card doc-side-card">
    <h3 class="calc-card-title">Especialidade & Protocolo de Regulação (SISREG)</h3>
    <p class="calc-card-sub">Critérios oficiais de regulação para autorização ambulatorial no SUS.</p>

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
      ${modelo.fonteOficial ? `<div style="font-size:0.77rem; color:var(--text-muted); margin-top:0.3rem;"><strong>Fonte Oficial:</strong> ${escapeHtml(modelo.fonteOficial)} (${modelo.ano || ''})</div>` : ''}
    </div>

    <div class="doc-req-box">
      <strong>Checklist de Exames Obrigatórios antes de regular:</strong>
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
    <p class="calc-card-sub">Marque ou desmarque itens conforme a avaliação individual do paciente.</p>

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
      <span>Justificativa Clínica (e-SUS PEC)</span>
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

    const validacao = validarCamposDocumento(modelo, d);
    const avisoValidacaoHtml = !validacao.valido
      ? `<div class="doc-alerta-validacao" style="margin-bottom:0.6rem; padding:0.45rem 0.65rem; background:rgba(234,179,8,0.12); border-left:3px solid #eab308; font-size:0.8rem; color:var(--text-color);">
           <strong>⚠️ Campos essenciais pendentes de preenchimento:</strong> ${escapeHtml(validacao.camposAusentes.join(', '))}.
         </div>`
      : '';

    return `
<div class="doc-grid">
  <div class="card doc-side-card">
    <h3 class="calc-card-title">Atestados, Relatórios & Formulários SUS</h3>
    <p class="calc-card-sub">Preencha os dados objetivos do atendimento para emissão do documento.</p>

    <label class="rx-field">
      <span>Tipo de Documento</span>
      <select class="input" data-doc-atestado-select>
        ${MODELOS_ATESTADOS_UBS.map(
          (m) => `<option value="${escapeHtml(m.id)}" ${m.id === modelo.id ? 'selected' : ''}>[${escapeHtml(m.categoria)}] ${escapeHtml(m.titulo)}</option>`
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
               <span>Nome do(a) Paciente *</span>
               <input type="text" class="input" data-doc-field="nomePaciente" placeholder="Nome completo" value="${escapeHtml(d.nomePaciente)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('cpfPaciente')
          ? `<label class="rx-field">
               <span>CPF do(a) Paciente *</span>
               <input type="text" class="input" data-doc-field="cpfPaciente" placeholder="000.000.000-00" value="${escapeHtml(d.cpfPaciente)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('cnsPaciente')
          ? `<label class="rx-field">
               <span>Cartão Nacional de Saúde (CNS)</span>
               <input type="text" class="input" data-doc-field="cnsPaciente" placeholder="000 0000 0000 0000" value="${escapeHtml(d.cnsPaciente)}" />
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
               <span>Nome do(a) Acompanhante *</span>
               <input type="text" class="input" data-doc-field="nomeAcompanhante" placeholder="Nome completo" value="${escapeHtml(d.nomeAcompanhante)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('cpfAcompanhante')
          ? `<label class="rx-field">
               <span>CPF do(a) Acompanhante *</span>
               <input type="text" class="input" data-doc-field="cpfAcompanhante" placeholder="000.000.000-00" value="${escapeHtml(d.cpfAcompanhante)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('turno')
          ? `<label class="rx-field">
               <span>Período / Horário *</span>
               <input type="text" class="input" data-doc-field="turno" value="${escapeHtml(d.turno)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('diasAfastamento')
          ? `<label class="rx-field">
               <span>Dias de Afastamento *</span>
               <input type="text" class="input" data-doc-field="diasAfastamento" value="${escapeHtml(d.diasAfastamento)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('cidOpcional')
          ? `<label class="rx-field">
               <span>CID-10 (apenas se autorizado pelo paciente)</span>
               <input type="text" class="input" data-doc-field="cidOpcional" placeholder="Omitir por padrão (Res. CFM 1.658)" value="${escapeHtml(d.cidOpcional)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('diagnosticoPrincipal')
          ? `<label class="rx-field" style="grid-column: 1 / -1;">
               <span>Diagnóstico Principal / Patologia *</span>
               <input type="text" class="input" data-doc-field="diagnosticoPrincipal" placeholder="Ex.: Diabetes Mellitus com Complicações Renais" value="${escapeHtml(d.diagnosticoPrincipal)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('cid10')
          ? `<label class="rx-field">
               <span>Código CID-10 *</span>
               <input type="text" class="input" data-doc-field="cid10" placeholder="Ex.: E11.2 / N18.4" value="${escapeHtml(d.cid10)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('medicamentoSolicitado')
          ? `<label class="rx-field" style="grid-column: 1 / -1;">
               <span>Medicamento Solicitado (LME) *</span>
               <input type="text" class="input" data-doc-field="medicamentoSolicitado" placeholder="Ex.: Atorvastatina 40 mg / Dapagliflozina 10 mg" value="${escapeHtml(d.medicamentoSolicitado)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('posologiaSolicitada')
          ? `<label class="rx-field" style="grid-column: 1 / -1;">
               <span>Posologia e Quantidade Mensal *</span>
               <input type="text" class="input" data-doc-field="posologiaSolicitada" placeholder="Ex.: 1 comprimido VO ao dia à noite (30 comprimidos/mês)" value="${escapeHtml(d.posologiaSolicitada)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('limitacaoFuncional')
          ? `<label class="rx-field" style="grid-column: 1 / -1;">
               <span>Limitações Funcionais e Biopsicossociais *</span>
               <textarea class="input" rows="3" data-doc-field="limitacaoFuncional" placeholder="Descrever impactos nas atividades diárias e laborais">${escapeHtml(d.limitacaoFuncional)}</textarea>
             </label>`
          : ''
      }
      ${
        camposSet.has('justificativaClinica')
          ? `<label class="rx-field" style="grid-column: 1 / -1;">
               <span>Justificativa da Prescrição Especializada *</span>
               <textarea class="input" rows="3" data-doc-field="justificativaClinica" placeholder="Refratariedade aos itens da REMUME e enquadramento no PCDT">${escapeHtml(d.justificativaClinica)}</textarea>
             </label>`
          : ''
      }
      ${
        camposSet.has('hipoteseUrgencia')
          ? `<label class="rx-field" style="grid-column: 1 / -1;">
               <span>Hipótese Diagnóstica (Urgência) *</span>
               <input type="text" class="input" data-doc-field="hipoteseUrgencia" value="${escapeHtml(d.hipoteseUrgencia)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('sinaisVitais')
          ? `<label class="rx-field" style="grid-column: 1 / -1;">
               <span>Sinais Vitais na Acolhida (Nunca inventar dados)</span>
               <input type="text" class="input" data-doc-field="sinaisVitais" placeholder="Ex.: PA: 160x100 mmHg | FC: 96 bpm | SpO2: 95%" value="${escapeHtml(d.sinaisVitais)}" />
             </label>`
          : ''
      }
      ${
        camposSet.has('condutaInicial')
          ? `<label class="rx-field" style="grid-column: 1 / -1;">
               <span>Condutas Realizadas na UBS Antes da Transferência</span>
               <input type="text" class="input" data-doc-field="condutaInicial" placeholder="Ex.: Acesso venoso, O2 por cateter nasal a 2 L/min" value="${escapeHtml(d.condutaInicial)}" />
             </label>`
          : ''
      }
    </div>
  </div>

  <div class="card doc-editor-card">
    <div class="doc-editor-head">
      <strong>Documento Formatado para Impressão / e-SUS</strong>
      <button type="button" class="btn btn--sm btn--primary" data-doc-copy="atestado">Copiar Documento</button>
    </div>
    ${avisoValidacaoHtml}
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
      { id: 'atestados', label: 'Atestados & Documentos SUS' }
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
        <p class="rx-sub">Modelos clínicos estruturados com critérios oficiais de regulação e textos prontos para o e-SUS PEC.</p>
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