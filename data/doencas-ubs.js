/**
 * data/doencas-ubs.js
 * Protocolos Clínicos da Atenção Primária à Saúde (APS / UBS) — Versão 2.2 (Sessão 15)
 * Harmonização completa entre protocolos de conduta na APS e critérios de encaminhamento SISREG.
 */

import { PROTOCOLOS_EXPANSAO_APS } from './protocolos-expansao.js';

export const DOENCAS_BASE_UBS = [
  {
    id: 'has',
    titulo: '1. Hipertensão Arterial Sistêmica (HAS)',
    categoria: 'Cardiovascular / Crônicas',
    ciap2: ['K86', 'K87'],
    cid10: ['I10'],
    criteriosDiagnosticos: [
      'PA maior ou igual a 140x90 mmHg em pelo menos 2 consultas distintas (ou MRPA maior ou igual a 130x80 mmHg / MAPA vigília maior ou igual a 135x85 mmHg).',
      'Estágio 1: 140–159/90–99; Estágio 2: 160–179/100–109; Estágio 3: maior ou igual a 180/110 mmHg.'
    ],
    examesIniciais: 'Glicemia de jejum, HbA1c, perfil lipídico, creatinina sérica + TFG estimada, potássio, ácido úrico, EAS (urina tipo 1), relação albuminúria/creatininúria e ECG de 12 derivações.',
    condutaNaoFarmacologica: [
      'Redução de sódio (menor que 2 g/dia de sódio ou 5 g de sal de cozinha) e padrão alimentar DASH.',
      'Atividade física aeróbica: 150 min/semana moderada + exercícios resistidos 2–3x/semana.',
      'Controle de peso (meta IMC menor que 25 kg/m²), cessação do tabagismo e moderação alcoólica.'
    ],
    esquemasFarmacologicos: [
      { linha: '1ª Linha (Monoterapia Estágio 1 baixo risco)', medicamentoId: 'losartana-50', esquema: '50 mg 1–2x/dia (ou Enalapril 10–20 mg 12/12h)', duracao: 'Uso contínuo' },
      { linha: '1ª Linha (Alternativa / Idosos / Negros)', medicamentoId: 'anlodipino-5', esquema: '5 a 10 mg 1x/dia ou Hidroclorotiazida 12,5–25 mg/dia', duracao: 'Uso contínuo' },
      { linha: 'Terapia Combinada (Estágios 2 e 3 / Alto Risco)', medicamentoId: 'hidroclorotiazida-25', esquema: 'Associar IECA/BRA + Diurético Tiazídico ou BCC', duracao: 'Uso contínuo' },
      { linha: '4º Fármaco (HAS Resistente)', medicamentoId: 'espironolactona-25', esquema: '25 a 50 mg 1x/dia (monitorar K+ e creatinina)', duracao: 'Uso contínuo' }
    ],
    sinaisAlarme: [
      'PA maior ou igual a 180x120 mmHg com lesão aguda de órgão-alvo (dor torácica, dispneia, déficit neurológico focal, papiledema, oligúria) — encaminhar imediatamente para emergência.'
    ],
    criteriosEncaminhamento: [
      'HAS resistente: não controle com >= 3 anti-hipertensivos em doses plenas (sendo 1 diurético) com adesão confirmada.',
      'Suspeita de hipertensão secundária (início antes dos 30 anos ou após os 55 anos sem história familiar, hipocalemia espontânea, sopro abdominal).',
      'Lesão de órgão-alvo avançada rapidamente progressiva (queda de TFG, hipertrofia ventricular com disfunção).'
    ],
    rastreabilidade: {
      fonteOficial: 'Diretrizes Brasileiras de Hipertensão Arterial (SBC/SBH/SBN)',
      ano: 2020
    },
    seguimento: 'Retorno em 30 dias durante titulação; a cada 3–6 meses após atingir meta (menor que 130x80 mmHg em alto risco ou menor que 140x90 mmHg geral).'
  },
  {
    id: 'dm2',
    titulo: '2. Diabetes Mellitus Tipo 2 (DM2)',
    categoria: 'Endócrino / Crônicas',
    ciap2: ['T90'],
    cid10: ['E11'],
    criteriosDiagnosticos: [
      'Dois exames alterados: Glicemia de jejum maior ou igual a 126 mg/dL, HbA1c maior ou igual a 6,5% ou TOTG 2h maior ou igual a 200 mg/dL; OU glicemia aleatória maior ou igual a 200 mg/dL com sintomas clássicos (poliúria, polidipsia, perda ponderal).'
    ],
    examesIniciais: 'HbA1c (a cada 3 meses se fora da meta; 6 meses se estável), glicemia de jejum, creatinina + TFG, albuminúria em amostra isolada, perfil lipídico, fundo de olho anual e exame clínico dos pés.',
    condutaNaoFarmacologica: [
      'Educação alimentar estruturada (redução de carboidratos simples e ultraprocessados, aumento de fibras).',
      'Perda ponderal de 5% a 10% do peso corporal se sobrepeso/obesidade.',
      '150 min/semana de exercício físico + avaliação diária dos pés pelo paciente.'
    ],
    esquemasFarmacologicos: [
      { linha: '1ª Linha Universal', medicamentoId: 'metformina-850', esquema: 'Iniciar 500–850 mg após jantar; titular até 850 mg 2–3x/dia', duracao: 'Uso contínuo' },
      { linha: '2ª Linha Oral (SUS)', medicamentoId: 'gliclazida-30', esquema: '30 a 120 mg 1x/dia no café da manhã se HbA1c acima da meta após 3 meses', duracao: 'Uso contínuo' },
      { linha: 'Insulinização Basal (HbA1c maior que 9% sintomático ou falha oral)', medicamentoId: 'insulina-nph', esquema: 'Iniciar 10 UI SC às 22h e titular 2 UI a cada 3 dias pela glicemia de jejum', duracao: 'Uso contínuo' },
      { linha: 'Insulinização Prandial', medicamentoId: 'insulina-regular', esquema: '4 UI SC 30 min antes da maior refeição se jejum controlada mas HbA1c elevada', duracao: 'Uso contínuo' }
    ],
    sinaisAlarme: [
      'Glicemia maior que 250–300 mg/dL com náuseas, vômitos, dor abdominal, hálito cetônico ou rebaixamento de consciência (cetoacidose / estado hiperosmolar); pé diabético infectado ou isquêmico.'
    ],
    criteriosEncaminhamento: [
      'DM tipo 1 ou suspeita de LADA/MODY.',
      'DM tipo 2 com HbA1c > 9,0% persistente apesar de insulinoterapia otimizada plena com adesão comprovada.',
      'Hipoglicemias graves de repetição ou hipoglicemias assintomáticas frequentes.',
      'Retinopatia diabética proliferativa ou nefropatia em estágio avançado (TFG < 30 mL/min).'
    ],
    rastreabilidade: {
      fonteOficial: 'Diretrizes da Sociedade Brasileira de Diabetes (SBD) / PCDT DM2 Ministério da Saúde',
      ano: 2023
    },
    seguimento: 'Meta geral de HbA1c menor que 7,0% (7,5%–8,0% em idosos frágeis). Consulta médica/enfermagem trimestral.'
  },
  {
    id: 'dislipidemia',
    titulo: '3. Dislipidemia e Risco Cardiovascular',
    categoria: 'Cardiovascular / Crônicas',
    ciap2: ['T93'],
    cid10: ['E78'],
    criteriosDiagnosticos: [
      'Estratificação pelo Escore de Risco Global (ERG): Muito Alto Risco (doença aterosclerótica manifesta — IAM, AVC, DAOP; meta LDL menor que 50 mg/dL); Alto Risco (DM, DRC TFG menor que 60, ERG maior que 20% H / 10% M; meta LDL menor que 70 mg/dL); Risco Intermediário (meta LDL menor que 100 mg/dL).'
    ],
    examesIniciais: 'Colesterol total, HDL-c, LDL-c (calculado ou direto), triglicerídeos, glicemia, TSH, creatinina e TGO/TGP basais.',
    condutaNaoFarmacologica: [
      'Substituir gorduras saturadas e trans por ácidos graxos mono e poli-insaturados (azeite, castanhas, peixes).',
      'Reduzir açúcares simples e álcool (especialmente se triglicerídeos maior que 150 mg/dL).',
      'Exercício aeróbico regular e cessação do tabagismo.'
    ],
    esquemasFarmacologicos: [
      { linha: '1ª Linha (Risco Intermediário / Alto)', medicamentoId: 'sinvastatina-20', esquema: '20 a 40 mg VO 1x/dia à noite', duracao: 'Uso contínuo' },
      { linha: 'Prevenção Secundária / Muito Alto Risco (CEAF)', medicamentoId: 'atorvastatina-20', esquema: '40 a 80 mg VO 1x/dia (solicitar via LME/CEAF)', duracao: 'Uso contínuo' },
      { linha: 'Prevenção Secundária Aterosclerótica', medicamentoId: 'aas-100', esquema: '100 mg VO 1x/dia após o almoço (somente prevenção secundária)', duracao: 'Uso contínuo' }
    ],
    sinaisAlarme: [
      'Triglicerídeos maior que 500 mg/dL (risco de pancreatite aguda — iniciar fibrato e dieta hipolipídica rigorosa); mialgia grave com CPK maior que 10x LSN.'
    ],
    criteriosEncaminhamento: [
      'Suspeita de hipercolesterolemia familiar (LDL > 190 mg/dL ou xantomas tendíneos/arco corneano antes dos 45 anos).',
      'Hipertrigliceridemia grave refratária (> 1.000 mg/dL) com risco de pancreatite.',
      'Intolerância grave comprovada a múltiplas estatinas em paciente de alto/muito alto risco cardiovascular.'
    ],
    rastreabilidade: {
      fonteOficial: 'Atualização da Diretriz Brasileira de Dislipidemias e Prevenção da Aterosclerose (SBC)',
      ano: 2017
    },
    seguimento: 'Repetir perfil lipídico e TGO/TGP 6–12 semanas após início ou ajuste de estatina; depois a cada 6–12 meses.'
  },
  {
    id: 'asma-dpoc',
    titulo: '4. Asma e DPOC na APS',
    categoria: 'Respiratório / Crônicas',
    ciap2: ['R96', 'R95'],
    cid10: ['J45', 'J44'],
    criteriosDiagnosticos: [
      'Asma: sintomas respiratórios variáveis (sibilância, dispneia, aperto torácico, tosse noturna) + limitação variável ao fluxo aéreo.',
      'DPOC: dispneia progressiva, tosse crônica e exposição tabágica/biomassa maior que 10–20 anos-maço + espirometria pós-BD VEF1/CVF menor que 0,70.'
    ],
    examesIniciais: 'Espirometria com prova broncodilatadora, radiografia de tórax (diagnóstico diferencial), oximetria de pulso e hemograma.',
    condutaNaoFarmacologica: [
      'Cessação imediata do tabagismo (abordagem cognitivo-comportamental + farmacoterapia na UBS).',
      'Checar técnica inalatória e uso de espaçador em TODA consulta; controle ambiental de ácaros e mofo.',
      'Vacinação anual contra Influenza, COVID-19 e esquema Pneumocócico.'
    ],
    esquemasFarmacologicos: [
      { linha: 'Manutenção Asma Persistente (Step 2–3)', medicamentoId: 'beclometasona-250', esquema: '250 mcg (1 jato) inalatório 12/12h contínuo', duracao: 'Uso contínuo' },
      { linha: 'Alívio / Crise Aguda', medicamentoId: 'salbutamol-100', esquema: '2 a 4 jatos com espaçador a cada 20 min na 1ªh; depois 4/4h–6/6h se necessário', duracao: 'Demanda / Crise' },
      { linha: 'Exacerbação Moderada (Ciclo Curto)', medicamentoId: 'prednisona-20', esquema: '40 mg (2 cp) VO 1x/dia pela manhã por 5 dias', duracao: '5 dias' }
    ],
    sinaisAlarme: [
      'SpO2 menor que 92% em ar ambiente, incapacidade de falar frases completas, uso intenso de musculatura acessória, silêncio auscultatório ou cianose — estabilizar com O2 + SABA + corticoide e transferir.'
    ],
    criteriosEncaminhamento: [
      'Asma grave não controlada apesar de doses médias/altas de CI + LABA (Step 4/5) com técnica correta e adesão.',
      'DPOC com exacerbações frequentes (>= 2 ao ano ou 1 internação) ou VEF1 < 50% para solicitação de LAMA via CEAF.',
      'Dúvida diagnóstica persistente ou suspeita de bronquiectasias / déficit de alfa-1-antitripsina.'
    ],
    rastreabilidade: {
      fonteOficial: 'Global Initiative for Asthma (GINA) / GOLD / Protocolos Clínicos MS',
      ano: 2023
    },
    seguimento: 'Reavaliar em 48–72h após exacerbação; controle ambulatorial trimestral com checagem de técnica inalatória.'
  },
  {
    id: 'gastrite-drge',
    titulo: '5. Gastrite, Dispepsia e DRGE',
    categoria: 'Gastrointestinal',
    ciap2: ['D84', 'D87'],
    cid10: ['K21', 'K29'],
    criteriosDiagnosticos: [
      'DRGE: pirose e/ou regurgitação ácida típica maior ou igual a 2x/semana sem sinais de alarme.',
      'Dispepsia funcional/gastrite: dor ou queimação epigástrica, plenitude pós-prandial ou saciedade precoce.'
    ],
    examesIniciais: 'Teste terapêutico empírico com IBP por 4–8 semanas em menores de 40–45 anos sem sinais de alarme. Solicitar Endoscopia Digestiva Alta (EDA) se idade maior que 40–45 anos com sintomas novos, sinais de alarme ou falha terapêutica.',
    condutaNaoFarmacologica: [
      'Elevar cabeceira da cama em 15 cm e evitar deitar nas 2–3 horas após as refeições.',
      'Fracionar refeições; evitar café em excesso, álcool, cigarro, frituras, chocolate e refrigerantes.',
      'Suspender AINEs e rever medicamentos gastrolesivos.'
    ],
    esquemasFarmacologicos: [
      { linha: '1ª Linha (Teste Terapêutico)', medicamentoId: 'omeprazol-20', esquema: '20 mg VO em jejum 30 min antes do café da manhã por 4 a 8 semanas', duracao: '4 a 8 semanas' },
      { linha: 'Alívio Sintomático Pontual', medicamentoId: 'hidroxido-aluminio', esquema: '10 mL VO 1h após refeições e ao deitar, se pirose', duracao: 'Sintomático' },
      { linha: 'Náuseas Associadas (Curto Prazo)', medicamentoId: 'metoclopramida-10', esquema: '10 mg VO até 8/8h por no máximo 5 dias', duracao: 'Até 5 dias' }
    ],
    sinaisAlarme: [
      'Disfagia progressiva, odinofagia, perda ponderal inexplicada maior que 5%, anemia ferropriva, vômitos persistentes, hematêmese ou melena — solicitar EDA prioritária.'
    ],
    criteriosEncaminhamento: [
      'Achados endoscópicos de esôfago de Barrett com displasia ou úlcera gástrica suspeita de malignidade.',
      'DRGE refratária com esofagite erosiva grave (Los Angeles C ou D) confirmada em EDA.',
      'Disfagia orofaríngea ou esofágica progressiva após exclusão de estenose benigna.'
    ],
    rastreabilidade: {
      fonteOficial: 'Diretrizes da Federação Brasileira de Gastroenterologia (FBG)',
      ano: 2021
    },
    seguimento: 'Reavaliar em 4–8 semanas para desmame do IBP (evitar uso contínuo sem indicação formal como esofagite erosiva grave ou esôfago de Barrett).'
  },
  {
    id: 'itu',
    titulo: '6. Infecção do Trato Urinário (ITU)',
    categoria: 'Infecciosas / Urologia',
    ciap2: ['U71', 'U70'],
    cid10: ['N39.0', 'N10'],
    criteriosDiagnosticos: [
      'Cistite não complicada: disúria, polaciúria, urgência miccional e dor suprapúbica em mulher não gestante, sem febre ou dor lombar (diagnóstico clínico; dispensa urocultura).',
      'Pielonefrite: febre maior que 38°C, calafrios, dor lombar e sinal de Giordano positivo (solicitar urocultura + antibiograma).'
    ],
    examesIniciais: 'Cistite simples: diagnóstico clínico. Gestantes, homens, ITU recorrente ou pielonefrite: solicitar EAS e Urocultura com antibiograma antes de iniciar antibiótico.',
    condutaNaoFarmacologica: [
      'Hidratação oral vigorosa (2 a 2,5 L/dia) e não reter urina por períodos prolongados.',
      'Micção pós-coito em mulheres com cistite de repetição.'
    ],
    esquemasFarmacologicos: [
      { linha: '1ª Linha Cistite (Dose Única)', medicamentoId: 'fosfomicina-3g', esquema: '3 g (1 envelope) VO dose única à noite antes de dormir', duracao: 'Dose única' },
      { linha: '1ª Linha Cistite (5 dias)', medicamentoId: 'nitrofurantoina-100', esquema: '100 mg VO de 6/6h por 5 dias (não usar na pielonefrite)', duracao: '5 dias' },
      { linha: 'Cistite na Gestação', medicamentoId: 'cefalexina-500', esquema: '500 mg VO de 6/6h por 7 dias (ou Fosfomicina 3 g dose única)', duracao: '7 dias' },
      { linha: 'Pielonefrite Ambulatorial Leve', medicamentoId: 'ciprofloxacino-500', esquema: '500 mg VO de 12/12h por 7 dias (considerar 1ª dose de Ceftriaxona 1 g IM)', duracao: '7 dias' },
      { linha: 'Analgesia / Antitérmico', medicamentoId: 'dipirona-500', esquema: '500–1.000 mg VO de 6/6h se dor ou febre', duracao: 'Sintomático' }
    ],
    sinaisAlarme: [
      'Gestante com pielonefrite, sinais de sepse (hipotensão, taquicardia, confusão mental), vômitos incoercíveis, obstrução urinária ou imunossupressão grave — encaminhar para internação hospitalar.'
    ],
    criteriosEncaminhamento: [
      'ITU recorrente em homem ou criança após primeiro episódio documentado.',
      'Mulher com cistite de repetição (>= 3 episódios/ano) associada a resíduo pós-miccional elevado ou prolapso genital.',
      'Litíase urinária associada a infecção ou suspeita de cálculo coraliforme.'
    ],
    rastreabilidade: {
      fonteOficial: 'Manual de Infecção Urinária na Atenção Básica (Ministério da Saúde / SBU)',
      ano: 2022
    },
    seguimento: 'Reavaliar em 48–72h se pielonefrite ambulatorial; repetir urocultura 1–2 semanas após tratamento em gestantes.'
  },
  {
    id: 'ist',
    titulo: '7. Infecções Sexualmente Transmissíveis (ISTs)',
    categoria: 'Infecciosas / Saúde Sexual',
    ciap2: ['X70', 'Y70', 'X72'],
    cid10: ['A53', 'A54', 'A56'],
    criteriosDiagnosticos: [
      'Abordagem sindrômica e etiológica conforme PCDT-IST/MS: Corrimento uretral/cervical (tratar empiricamente gonococo + clamídia); Úlcera genital (investigar sífilis e herpes); Sífilis (teste rápido reagente + VDRL quantitativo para seguimento).'
    ],
    examesIniciais: 'Testes rápidos na UBS (Sífilis, HIV, Hepatite B e Hepatite C) + VDRL sérico quantitativo se TR sífilis positivo.',
    condutaNaoFarmacologica: [
      'Convocar e tratar parcerias sexuais (tratamento expedito quando aplicável).',
      'Abstinência sexual até conclusão do tratamento e desaparecimento dos sintomas (mínimo 7 dias após dose única).',
      'Oferta de preservativos, testagem combinada e avaliação para PrEP/PEP se indicado.'
    ],
    esquemasFarmacologicos: [
      { linha: 'Sífilis Recente (Primária, Secundária, Latente menor que 1 ano)', medicamentoId: 'penicilina-benzatina', esquema: '2,4 milhões UI IM (1,2 milhão UI em cada glúteo) dose única', duracao: 'Dose única' },
      { linha: 'Gonorreia (Uretrite / Cervicite)', medicamentoId: 'ceftriaxona-500', esquema: '500 mg IM dose única (sempre associar cobertura para clamídia)', duracao: 'Dose única' },
      { linha: 'Clamídia (Associada na Uretrite/Cervicite)', medicamentoId: 'azitromicina-500', esquema: '1.000 mg (2 cp de 500 mg) VO dose única (ou Doxiciclina 100 mg 12/12h 7d)', duracao: 'Dose única' },
      { linha: 'Tricomoníase / Vaginose Bacteriana', medicamentoId: 'metronidazol-250', esquema: '500 mg (2 cp) VO de 12/12h por 7 dias (abstinência alcoólica)', duracao: '7 dias' }
    ],
    sinaisAlarme: [
      'Dor pélvica intensa com febre e dor à mobilização do colo (Doença Inflamatória Pélvica grave), neurossífilis (alterações visuais/auditivas/neurológicas) ou gestante com alergia à penicilina.'
    ],
    criteriosEncaminhamento: [
      'Gestante com sífilis e história confirmada de anafilaxia à penicilina (para dessensibilização hospitalar).',
      'Suspeita de neurossífilis ou sífilis ocular/auditiva.',
      'Falha terapêutica documentada em sífilis após tratamento adequado e afastada reinfecção.'
    ],
    rastreabilidade: {
      fonteOficial: 'PCDT Atenção Integral às Pessoas com Infecções Sexualmente Transmissíveis (Ministério da Saúde)',
      ano: 2022
    },
    seguimento: 'Sífilis: VDRL trimestral na população geral e MENSAL em gestantes (sucesso = queda de 2 diluições em 6–12 meses).'
  },
  {
    id: 'hipotireoidismo',
    titulo: '8. Hipotireoidismo Primário',
    categoria: 'Endócrino',
    ciap2: ['T86'],
    cid10: ['E03.9'],
    criteriosDiagnosticos: [
      'Hipotireoidismo franco: TSH elevado (geralmente maior que 10 mUI/L) + T4 livre baixo.',
      'Hipotireoidismo subclínico: TSH elevado com T4 livre normal (tratar se TSH maior ou igual a 10 mUI/L, gestante/tentante, sintomas claros ou anti-TPO positivo com risco CV).'
    ],
    examesIniciais: 'TSH e T4 livre; solicitar Anti-TPO para confirmação etiológica (tireoidite de Hashimoto) se diagnóstico inicial.',
    condutaNaoFarmacologica: [
      'Orientar adesão rigorosa ao jejum e intervalo de suplementos/IBPs para evitar má absorção.',
      'Evitar suplementação excessiva de iodo sem indicação.'
    ],
    esquemasFarmacologicos: [
      { linha: '1ª Linha Adulto Jovem Sem Cardiopatia', medicamentoId: 'levotiroxina-50', esquema: '1,6 mcg/kg/dia VO 1x/dia em jejum (ex.: 75 a 100 mcg/dia)', duracao: 'Uso contínuo' },
      { linha: 'Idosos (maior que 65 anos) ou Coronariopatas', medicamentoId: 'levotiroxina-50', esquema: 'Iniciar 12,5 a 25 mcg/dia e aumentar 12,5–25 mcg a cada 6–8 semanas', duracao: 'Uso contínuo' }
    ],
    sinaisAlarme: [
      'Coma mixedematoso (hipotermia, bradicardia grave, hiponatremia, rebaixamento do nível de consciência) — emergência médica.'
    ],
    criteriosEncaminhamento: [
      'Hipotireoidismo refratário a doses elevadas de levotiroxina (> 2,0 mcg/kg/dia) com boa adesão confirmada.',
      'Nódulo tireoidiano palpável ou incidental com características ultrassonográficas de suspeita (TI-RADS 4 ou 5) >= 1 cm.',
      'Hipertireoidismo clínico com supressão de TSH para investigação etiológica e cintilografia.'
    ],
    rastreabilidade: {
      fonteOficial: 'Consenso Brasileiro para o Diagnóstico e Tratamento do Hipotireoidismo (SBEM)',
      ano: 2021
    },
    seguimento: 'Dosar TSH 6 a 8 semanas após cada mudança de dose; após eutireoidismo (meta TSH 0,5–4,0 mUI/L; gestação 1º tri menor que 2,5 mUI/L), repetir a cada 6–12 meses.'
  },
  {
    id: 'parasitoses',
    titulo: '9. Parasitoses Intestinais',
    categoria: 'Infecciosas / Gastrointestinal',
    ciap2: ['D96'],
    cid10: ['B82.9'],
    criteriosDiagnosticos: [
      'Dor abdominal inespecífica, diarreia intermitente, prurido anal noturno (Enterobius), eosinofilia periférica ou identificação em exame parasitológico de fezes (EPF em 3 amostras).'
    ],
    examesIniciais: 'EPF (3 amostras em dias alternados) e hemograma completo (avaliar eosinofilia e anemia ferropriva associada a ancilostomídeos).',
    condutaNaoFarmacologica: [
      'Lavagem das mãos antes das refeições e após uso do sanitário; higiene de frutas e verduras com hipoclorito.',
      'Uso de calçados (prevenção de ancilostomíase/estrongiloidíase) e tratamento dos contactantes domiciliares na enterobíase.'
    ],
    esquemasFarmacologicos: [
      { linha: 'Helmintos Gerais (Ascaris, Ancylostoma, Enterobius)', medicamentoId: 'albendazol-400', esquema: '400 mg VO dose única (repetir em 14 dias na oxiuríase)', duracao: 'Dose única / 14d' },
      { linha: 'Giardíase', medicamentoId: 'metronidazol-250', esquema: '250 mg VO de 8/8h por 5 dias (ou Albendazol 400 mg/dia por 5 dias)', duracao: '5 dias' },
      { linha: 'Estrongiloidíase / Escabiose Associada', medicamentoId: 'ivermectina-6', esquema: '200 mcg/kg VO dose única (repetir em 7–14 dias se necessário)', duracao: 'Dose única' },
      { linha: 'Anemia Ferropriva Associada', medicamentoId: 'sulfato-ferroso-40', esquema: '40 mg Fe elementar 2x/dia longe das refeições por 3 meses', duracao: '90 dias' }
    ],
    sinaisAlarme: [
      'Suboclusão intestinal por bolo de Ascaris (vômitos biliosos, parada de eliminação de gases/fezes, massa abdominal) ou hiperinfecção por Strongyloides em imunossuprimidos/uso de corticoide.'
    ],
    criteriosEncaminhamento: [
      'Parasitose refratária a múltiplos ciclos adequados de tratamento comprovado.',
      'Suspeita de esquistossomose com hipertensão portal / esplenomegalia.',
      'Neurocisticercose sintomática (crises convulsivas).'
    ],
    rastreabilidade: {
      fonteOficial: 'Guia de Vigilância em Saúde (Ministério da Saúde)',
      ano: 2022
    },
    seguimento: 'EPF de controle 2 a 3 semanas após término do tratamento se persistência de sintomas.'
  },
  {
    id: 'lombalgia-osteoartrite',
    titulo: '10. Lombalgia Mecânica e Osteoartrite',
    categoria: 'Musculoesquelético / Dor',
    ciap2: ['L03', 'L90'],
    cid10: ['M54.5', 'M17'],
    criteriosDiagnosticos: [
      'Lombalgia mecânica inespecífica: dor lombar agravada ao movimento e aliviada ao repouso, sem bandeiras vermelhas neurológicas ou sistêmicas (dispensa exame de imagem nas primeiras 4–6 semanas).',
      'Osteoartrite: dor articular mecânica, rigidez matinal menor que 30 min e crepitação em joelhos/quadris/mãos.'
    ],
    examesIniciais: 'Não solicitar Rx ou RM na lombalgia aguda sem sinais de alarme. Na osteoartrite típica, radiografia com carga apenas se dúvida diagnóstica ou planejamento cirúrgico.',
    condutaNaoFarmacologica: [
      'Manter atividades habituais toleradas; EVITAR repouso absoluto no leito (retarda recuperação).',
      'Aplicação de calor local na contratura muscular, fortalecimento de core/quadríceps e perda ponderal na osteoartrite de joelho.',
      'Encaminhar para fisioterapia / grupo de coluna da eMulti na UBS.'
    ],
    esquemasFarmacologicos: [
      { linha: '1ª Linha Analgésica', medicamentoId: 'dipirona-500', esquema: '500–1.000 mg VO de 6/6h ou Paracetamol 500–750 mg de 6/6h se dor', duracao: 'Sintomático' },
      { linha: '2ª Linha (Curto Prazo — Sem Contraindicação Renal/GI/CV)', medicamentoId: 'ibuprofeno-600', esquema: '600 mg VO de 8/8h após refeições por 3 a 5 dias', duracao: '3 a 5 dias' },
      { linha: 'Contratura Muscular Aguda', medicamentoId: 'ciclobenzaprina-5', esquema: '5 a 10 mg VO à noite por até 7 dias (evitar em idosos frágeis)', duracao: 'Até 7 dias' }
    ],
    sinaisAlarme: [
      'BANDEIRAS VERMELHAS: síndrome da cauda equina (anestesia em sela, retenção ou incontinência urinária/fecal), déficit motor progressivo em MMII, febre, história de neoplasia, trauma grave ou perda ponderal inexplicada.'
    ],
    criteriosEncaminhamento: [
      'Lombociatalgia com déficit motor focal (grau <= 4/5) ou refratária a >= 6 a 12 semanas de reabilitação/conservador na APS.',
      'Gonartrose ou coxartrose avançada (Kellgren-Lawrence grau 3 ou 4) com limitação funcional severa refratária para avaliação de artroplastia.',
      'Suspeita de rotura completa do manguito rotador ou instabilidade articular incapacitante.'
    ],
    rastreabilidade: {
      fonteOficial: 'Protocolo Clínico de Dor Crônica / Linhas de Cuidado da Atenção Básica (Ministério da Saúde)',
      ano: 2021
    },
    seguimento: 'Reavaliar em 2–4 semanas; investigar imagem/laboratório se dor persistir além de 6 semanas.'
  },
  {
    id: 'fibrilacao-atrial',
    titulo: '11. Fibrilação Atrial (FA) e Anticoagulação',
    categoria: 'Cardiovascular / Arritmias',
    ciap2: ['K78'],
    cid10: ['I48'],
    criteriosDiagnosticos: [
      'ECG de 12 derivações com intervalos R-R irregularmente irregulares e ausência de ondas P distintas.',
      'Calcular CHA2DS2-VASc (anticoagular se maior ou igual a 2 em homens ou maior ou igual a 3 em mulheres; considerar se 1 H / 2 M) e HAS-BLED (corrigir fatores modificáveis de sangramento).'
    ],
    examesIniciais: 'ECG 12 derivações, ecocardiograma transtorácico (avaliar valvopatia mitral e FEVE), creatinina + TFG, hemograma, coagulograma (RNI/TTPa), TGO/TGP e TSH.',
    condutaNaoFarmacologica: [
      'Controle rigoroso da PA, cessação de álcool e tabagismo, tratamento de apneia obstrutiva do sono e obesidade.',
      'Educação sobre sinais de sangramento e adesão estrita ao anticoagulante.'
    ],
    esquemasFarmacologicos: [
      { linha: 'Anticoagulação (FA Não Valvar — 1ª Escolha se disponível)', medicamentoId: 'rivaroxabana-20', esquema: '20 mg VO 1x/dia com jantar (15 mg se TFG 15–49 mL/min)', duracao: 'Uso contínuo' },
      { linha: 'Anticoagulação (FA Valvar ou DRC Avançada)', medicamentoId: 'varfarina-5', esquema: '5 mg/dia VO, titular conforme RNI (meta 2,0–3,0)', duracao: 'Uso contínuo' },
      { linha: 'Controle de Frequência Cardíaca (Meta FC repouso menor que 110 bpm)', medicamentoId: 'atenolol-50', esquema: '25 a 100 mg/dia VO (ou Carvedilol se ICFEr associada)', duracao: 'Uso contínuo' }
    ],
    sinaisAlarme: [
      'FA com instabilidade hemodinâmica (hipotensão, angina, edema agudo de pulmão, síncope), FC maior que 150 bpm sintomática ou sinais de AVC agudo / sangramento maior.'
    ],
    criteriosEncaminhamento: [
      'FA com dificuldade de controle de frequência cardíaca apesar de doses plenas de betabloqueador na APS.',
      'Indicação de estratégia de controle de ritmo (cardioversão elétrica/farmacológica ou ablação).',
      'FA associada a valvopatia grave (estenose mitral ou prótese mecânica).'
    ],
    rastreabilidade: {
      fonteOficial: 'Diretriz Brasileira de Fibrilação Atrial (SBC)',
      ano: 2020
    },
    seguimento: 'Varfarina: RNI semanal até estabilizar, depois mensal. DOAC: função renal e hemograma a cada 6–12 meses.'
  },
  {
    id: 'saude-mental',
    titulo: '12. Transtornos Depressivos e Ansiosos na APS',
    categoria: 'Saúde Mental',
    ciap2: ['P76', 'P74'],
    cid10: ['F32', 'F41.1'],
    criteriosDiagnosticos: [
      'Episódio Depressivo: humor deprimido e/ou anedonia por pelo menos 2 semanas associados a alterações de sono, apetite, energia, concentração, culpa ou ideação suicida (rastrear com PHQ-9).',
      'TAG: preocupação excessiva e difícil de controlar na maioria dos dias por pelo menos 6 meses (rastrear com GAD-7).'
    ],
    examesIniciais: 'TSH, hemograma, vitamina B12 e glicemia para excluir causas orgânicas (hipotireoidismo, anemia).',
    condutaNaoFarmacologica: [
      'Acolhimento longitudinal, escuta qualificada, psicoterapia breve / grupos operativos da eMulti e CAPS quando indicado.',
      'Higiene do sono, atividade física aeróbica regular e ativação comportamental.'
    ],
    esquemasFarmacologicos: [
      { linha: '1ª Linha (Depressão e Ansiedade)', medicamentoId: 'fluoxetina-20', esquema: '20 mg VO 1x/dia pela manhã (reavaliar resposta em 4–6 semanas)', duracao: 'Mínimo 6–12 meses após remissão' },
      { linha: '1ª Linha (Preferencial em Idosos / Lactantes / Polifarmácia)', medicamentoId: 'sertralina-50', esquema: 'Iniciar 25–50 mg VO pela manhã; titular até 100–150 mg/dia', duracao: 'Mínimo 6–12 meses após remissão' },
      { linha: 'Alternativa (Dor Crônica / Migrânea Associada)', medicamentoId: 'amitriptilina-25', esquema: '25 a 75 mg VO à noite (evitar em idosos frágeis e risco suicida)', duracao: 'Uso contínuo' }
    ],
    sinaisAlarme: [
      'Ideação suicida estruturada com plano/meios, sintomas psicóticos, mania aguda ou agitação psicomotora grave — acionar RAPS/CAPS ou emergência psiquiátrica imediatamente.'
    ],
    criteriosEncaminhamento: [
      'Depressão grave refratária a pelo menos 2 ensaios farmacológicos de classes distintas em dose plena por 6 a 8 semanas cada.',
      'Suspeita de Transtorno Afetivo Bipolar ou Esquizofrenia / Transtornos Psicóticos.',
      'Risco de suicídio moderado a alto com necessidade de suporte intensivo na RAPS/CAPS.'
    ],
    rastreabilidade: {
      fonteOficial: 'Manual de Cuidados em Saúde Mental na Atenção Básica (Ministério da Saúde / ABP)',
      ano: 2021
    },
    seguimento: 'Retorno precoce em 14 dias após início de ISRS (avaliar tolerância e risco de suicídio), depois mensal até estabilização.'
  }
];

export const DOENCAS_UBS = [
  ...DOENCAS_BASE_UBS,
  ...PROTOCOLOS_EXPANSAO_APS
];

export function getDoencaById(id) {
  return DOENCAS_UBS.find((d) => d.id === id) || null;
}