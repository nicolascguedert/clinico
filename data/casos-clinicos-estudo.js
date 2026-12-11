/**
 * data/casos-clinicos-estudo.js
 * Banco de Casos Clínicos Progressivos e Raciocínio Ativo da APS (v1.0.0 - Sessão 15)
 * Cenários clínicos ambulatoriais estruturados em etapas sequenciais de tomada de decisão.
 */

export const CASOS_CLINICOS_ESTUDO = [
  {
    id: 'caso-has-alto-risco',
    titulo: 'Manejo da Hipertensão Arterial Estágio 2 de Alto Risco Cardiovascular',
    area: 'Cardiovascular',
    condicaoId: 'has',
    apresentacao: {
      paciente: 'Homem, 56 anos, motorista rodoviário, tabagista ativo (30 anos-maço).',
      historia: 'Comparece à consulta na UBS para renovação de receita que pegava em farmácia comercial. Queixa-se de cefaleia occipital esporádica e cansaço aos médios esforços. Não realiza acompanhamento médico regular há mais de 3 anos.',
      exameFisico: 'Lúcido e orientado, sem déficits neurológicos. PA = 168 x 102 mmHg (confirmada no membro contralateral após 5 min de repouso: 166 x 100 mmHg). FC = 78 bpm. IMC = 31,4 kg/m² (Circunferência abdominal = 104 cm). Ausculta cardíaca em 2T com B4 presente, sem sopros. Pulsos periféricos simétricos e palpáveis.',
      examesBasais: 'Glicemia de jejum = 118 mg/dL; HbA1c = 6,2%; Colesterol total = 242 mg/dL; LDL-c = 162 mg/dL; HDL-c = 38 mg/dL; Triglicerídeos = 210 mg/dL; Creatinina sérica = 1,1 mg/dL (TFG estimada CKD-EPI = 78 mL/min/1,73m²); Potássio = 4,4 mEq/L; Urina tipo 1 sem proteinúria macroscópica; ECG: Sobrecarga Ventricular Esquerda por índice de Sokolow-Lyon.'
    },
    etapas: [
      {
        etapa: 1,
        tituloEtapa: 'Classificação Pressórica e Estratificação de Risco',
        enunciado: 'Diante das medidas de PA confirmadas em consulta (168x102 mmHg) e dos exames complementares iniciais, qual é o enquadramento diagnóstico e a estratificação de risco cardiovascular deste paciente segundo as Diretrizes Brasileiras de Hipertensão?',
        opcoes: [
          {
            id: 'A',
            texto: 'Hipertensão Arterial Estágio 1 de Risco Intermediário; orientar apenas mudanças no estilo de vida por 3 meses antes de qualquer fármaco.',
            correta: false,
            feedback: 'Incorreto. A PA maior ou igual a 160/100 mmHg define Hipertensão Estágio 2. Além disso, a presença de hipertrofia ventricular esquerda (lesão de órgão-alvo) e múltiplos fatores de risco enquadram o paciente em alto risco cardiovascular, exigindo terapia farmacológica imediata.'
          },
          {
            id: 'B',
            texto: 'Hipertensão Arterial Estágio 2 de Alto Risco Cardiovascular (devido à PA ≥ 160/100 mmHg associada a lesão de órgão-alvo com sobrecarga ventricular esquerda e síndrome metabólica).',
            correta: true,
            feedback: 'Correto! PA sistólica entre 160–179 mmHg e/ou diastólica entre 100–109 mmHg define Estágio 2. A presença de sobrecarga ventricular esquerda ao ECG já estabelece dano subclínico em órgão-alvo, conferindo Alto Risco Cardiovascular imediato.'
          },
          {
            id: 'C',
            texto: 'Urgência Hipertensiva assintomática; encaminhar imediatamente de ambulância para a Unidade de Pronto Atendimento (UPA) para infusão venosa de nitroprussiato.',
            correta: false,
            feedback: 'Incorreto. Valores em torno de 168x102 mmHg sem lesão aguda em órgão-alvo em evolução (ausência de edema agudo de pulmão, dor torácica aguda ou déficit focal) configuram hipertensão crônica descompensada ambulatorial, não urgência/emergência hipertensiva.'
          },
          {
            id: 'D',
            texto: 'Hipertensão Sistólica Isolada; prescrever apenas diurético de alça (Furosemida) em monoterapia.',
            correta: false,
            feedback: 'Incorreto. O paciente apresenta elevação sistólica E diastólica (PAD = 102 mmHg). Além disso, furosemida não é droga de primeira linha na hipertensão essencial sem sobrecarga volêmica franca ou insuficiência renal avançada.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'No paciente hipertenso estágio 2 ou de alto risco cardiovascular, o início com terapia combinada de dois fármacos em baixas doses é mais eficaz e tem menos efeitos colaterais do que a monoterapia em dose máxima.'
      },
      {
        etapa: 2,
        tituloEtapa: 'Estratégia Farmacológica Inicial na UBS',
        enunciado: 'Qual é a conduta medicamentosa inicial mais adequada para este paciente no âmbito da Atenção Primária, considerando a disponibilidade na REMUME/RENAME?',
        opcoes: [
          {
            id: 'A',
            texto: 'Monoterapia com Propranolol 40 mg de 12/12h associada a restrição hídrica rigorosa.',
            correta: false,
            feedback: 'Incorreto. Betabloqueadores sem propriedades vasodilatadoras (como o propranolol) não são anti-hipertensivos de primeira linha para redução primária de risco cardiovascular na ausência de angina, insuficiência cardíaca ou pós-infarto.'
          },
          {
            id: 'B',
            texto: 'Terapia combinada de primeira linha: associar um bloqueador do sistema renina (ex.: Losartana 50 mg/dia ou Enalapril 10 mg 12/12h) a um Bloqueador dos Canais de Cálcio (ex.: Anlodipino 5 mg/dia) ou Diurético Tiazídico (ex.: Hidroclorotiazida 25 mg/dia), somada a Sinvastatina 20–40 mg/dia.',
            correta: true,
            feedback: 'Correto! Estágio 2 com alto risco cardiovascular exige terapia combinada precoce (IECA/BRA + BCC ou Tiazídico). O paciente também possui indicação de estatina pelo escore de risco cardiovascular elevado (dislipidemia e sobrecarga ventricular).'
          },
          {
            id: 'C',
            texto: 'Iniciar Losartana 50 mg/dia em monoterapia e associar Enalapril 20 mg/dia à noite para duplo bloqueio do sistema renina.',
            correta: false,
            feedback: 'Incorreto. O duplo bloqueio do SRAA (associar IECA a BRA) é FORMALMENTE CONTRAINDICADO pelo risco aumentado de hipercalemia grave, hipotensão e insuficiência renal aguda, sem benefício cardiovascular comprovado.'
          },
          {
            id: 'D',
            texto: 'Prescrever Captopril 25 mg sublingual a cada 6 horas para normalização pressórica nas primeiras 24 horas.',
            correta: false,
            feedback: 'Incorreto. Captopril sublingual para baixar pressão assintomática é conduta obsoleta e deletéria, podendo precipitar hipoperfusão cerebral e coronariana aguda em hipertensos crônicos.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'A meta pressórica para pacientes com alto risco cardiovascular na APS é inferior a 130x80 mmHg, desde que bem tolerada, sem causar hipotensão postural sintomática em idosos.'
      },
      {
        etapa: 3,
        tituloEtapa: 'Seguimento Longitudinal e Sinais de Alarme',
        enunciado: 'Após o início da terapia combinada e orientações nutricionais (dieta padrão DASH e redução do consumo de sódio para < 2g/dia), qual o cronograma de retorno e os sinais de alerta que exigem atendimento imediato?',
        opcoes: [
          {
            id: 'A',
            texto: 'Alta da UBS e agendamento de consulta de rotina em 1 ano, pois os medicamentos têm efeito contínuo.',
            correta: false,
            feedback: 'Incorreto. No ajuste posológico inicial ou troca de esquema anti-hipertensivo, a reavaliação clínica deve ocorrer em 30 a 60 dias.'
          },
          {
            id: 'B',
            texto: 'Retorno em 30 dias para checagem da PA, adesão, tolerância e controle laboratorial de potássio/creatinina; orientar procura de emergência se PA ≥ 180x120 mmHg acompanhada de dor precordial, dispneia súbita, déficit motor/focal ou alteração visual aguda.',
            correta: true,
            feedback: 'Correto! O intervalo de 30 dias permite avaliar o efeito terapêutico pleno e a função renal/eletrólitos com IECA/BRA. Sinais de lesão aguda em órgãos-alvo (encefalopatia, edema pulmonar, SCA, AVC) configuram emergência hipertensiva e demandam pronto-socorro imediato.'
          },
          {
            id: 'C',
            texto: 'Retorno semanal na UBS para injeções intramusculares de furosemida até a PA atingir 110x70 mmHg.',
            correta: false,
            feedback: 'Incorreto. Injeções de furosemida não têm indicação no acompanhamento crônico e provocam instabilidade hemodinâmica e hipocalemia grave.'
          },
          {
            id: 'D',
            texto: 'Encaminhar de imediato para hemodiálise profilática e cirurgia de revascularização miocárdica de urgência.',
            correta: false,
            feedback: 'Incorreto. A TFG está preservada (78 mL/min) e o paciente não apresenta angina instável ou sintomas coronarianos agudos.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'Lembre-se: em hipertensos de alto risco, pequenas reduções de 5 a 10 mmHg na pressão arterial reduzem em mais de 20% os eventos coronarianos e em até 40% a ocorrência de AVC ao longo de 5 anos.'
      }
    ]
  },
  {
    id: 'caso-dm2-drc-tfg',
    titulo: 'Diabetes Mellitus Descompensado e Declínio Renal: Segurança Farmacológica',
    area: 'Endócrino e Metabólico',
    condicaoId: 'dm2',
    apresentacao: {
      paciente: 'Mulher, 64 anos, doméstica aposentada, portadora de DM2 há 14 anos e HAS há 10 anos.',
      historia: 'Vem à consulta na UBS trazida pelo filho devido a astenia progressiva, redução de apetite e náuseas matinais há 3 semanas. Relatou episódio de tontura e suor frio há 2 dias. Usa em domicílio: Metformina 850 mg no almoço e no jantar (1.700 mg/dia), Glibenclamida 5 mg 1x/dia pela manhã e Enalapril 20 mg/dia.',
      exameFisico: 'PA = 138 x 84 mmHg, FC = 72 bpm, peso = 68 kg. Pele discretamente ressecada, sem edemas em membros inferiores. Exame monofilamento de 10g com sensibilidade protetora ausente nos háluxes bilateralmente. Pulsos pediosos presentes.',
      examesBasais: 'HbA1c = 9,4%; Glicemia de jejum = 224 mg/dL; Creatinina sérica confirmada em duas coletas = 2,2 mg/dL; TFG calculada pelo CKD-EPI = 24 mL/min/1,73m² (DRC estágio G4); Potássio = 4,9 mEq/L; Albuminúria em amostra isolada = 340 mg/g de creatinina.'
    },
    etapas: [
      {
        etapa: 1,
        tituloEtapa: 'Identificação de Riscos Iminentes e Contraindicações Absolutas',
        enunciado: 'Diante do valor de TFG confirmada em 24 mL/min/1,73m² e dos fármacos atualmente em uso pela paciente, qual decisão farmacológica deve ser adotada com máxima prioridade de segurança?',
        opcoes: [
          {
            id: 'A',
            texto: 'Manter a Metformina e a Glibenclamida, pois a glicemia está elevada (224 mg/dL) e o controle glicêmico é urgente.',
            correta: false,
            feedback: 'Incorreto. Manter a Metformina com TFG < 30 mL/min coloca a paciente sob risco iminente de Acidose Lática associada à Metformina (MALA), quadro com letalidade de até 50%. A Glibenclamida acumula metabólitos ativos na insuficiência renal, gerando hipoglicemias prolongadas e fatais.'
          },
          {
            id: 'B',
            texto: 'Suspender imediatamente a Metformina (contraindicação absoluta com TFG < 30 mL/min pelo risco de acidose lática) e suspender a Glibenclamida (risco crítico de hipoglicemia grave por acúmulo de metabólitos ativos).',
            correta: true,
            feedback: 'Correto! Diretrizes nacionais e internacionais são unânimes: TFG < 30 mL/min contraindica absolutamente a metformina e as sulfonilureias clássicas de longa duração como a glibenclamida.'
          },
          {
            id: 'C',
            texto: 'Dobrar a dose de Glibenclamida para 10 mg/dia para forçar a secreção pancreática de insulina residual.',
            correta: false,
            feedback: 'Incorreto. Aumentar a dose de sulfonilureia em paciente com falência renal avançada precipitará hipoglicemia severa, refratária e potencial dano neurológico irreversível.'
          },
          {
            id: 'D',
            texto: 'Suspender apenas o Enalapril e manter os antidiabéticos orais sem qualquer ajuste posológico.',
            correta: false,
            feedback: 'Incorreto. O IECA (Enalapril) tem ação nefroprotetora e antiproteinúrica em nefropatia diabética; com potássio de 4,9 mEq/L não há hipercalemia aguda que justifique sua suspensão imediata, ao passo que a metformina e glibenclamida oferecem risco de vida iminente.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'Regra de Ouro da APS: TFG < 30 mL/min significa suspensão mandatória de Metformina, Glibenclamida e AINEs sistêmicos!'
      },
      {
        etapa: 2,
        tituloEtapa: 'Estratégia Terapêutica Segura na APS',
        enunciado: 'Com a suspensão dos hipoglicemiantes orais e uma HbA1c de 9,4% sintomática em DRC avançada, qual é a conduta terapêutica padronizada e segura no SUS?',
        opcoes: [
          {
            id: 'A',
            texto: 'Prescrever dieta hipocalórica estrita por 6 meses sem nenhuma medicação para poupar os rins.',
            correta: false,
            feedback: 'Incorreto. Com HbA1c de 9,4% e sintomas clínicos de descompensação, a privação de medicação manterá o estado catabólico e a glicotoxicidade renal progressiva.'
          },
          {
            id: 'B',
            texto: 'Iniciar insulinização basal com Insulina NPH em dose conservadora (ex.: 0,1 a 0,2 UI/kg/dia ou 10 UI ao deitar), monitorando glicemias capilares e titulando a cada 3 a 5 dias, com orientação estrita sobre prevenção e manejo de hipoglicemia.',
            correta: true,
            feedback: 'Correto! A insulina não possui restrição estrita de taxa de filtração glomerular, sendo o fármaco de escolha para transição segura em DRC avançada. Em DRC avançada, o clearence da própria insulina diminui, exigindo doses iniciais mais baixas e vigilância atenta.'
          },
          {
            id: 'C',
            texto: 'Prescrever anti-inflamatório não esteroidal (AINE) para reduzir a inflamação glomerular e baixar a HbA1c.',
            correta: false,
            feedback: 'Incorreto. AINEs reduzem a perfusão glomerular por inibição de prostaglandinas vasodilatadoras e são contraindicados na DRC, sob pena de precipitar uremia anúrica.'
          },
          {
            id: 'D',
            texto: 'Solicitar transferência imediata em leito de UTI para início de diálise peritoneal no mesmo dia.',
            correta: false,
            feedback: 'Incorreto. A paciente está lúcida, sem congestão pulmonar refratária, sem hipercalemia severa e sem uremia sintomática grave (como pericardite ou encefalopatia). A abordagem ambulatorial na APS é perfeitamente viável.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'No idoso e no renal crônico, a meta de HbA1c é mais tolerante (em torno de 7,5% a 8,0%), priorizando a segurança contra hipoglicemias assintomáticas ou noturnas graves.'
      },
      {
        etapa: 3,
        tituloEtapa: 'Prevenção de Complicações e Critérios de Regulação',
        enunciado: 'Além da insulinização e do exame clínico minucioso dos pés já realizado, quais condutas preventivas e de encaminhamento regulado estão indicadas segundo o protocolo da APS?',
        opcoes: [
          {
            id: 'A',
            texto: 'Solicitar amputação profilática do antepé devido à perda de sensibilidade protetora.',
            correta: false,
            feedback: 'Incorreto. A perda de sensibilidade protetora exige educação sobre calçados adequados, hidratação, exame diário dos pés pelo paciente/família e corte reto de unhas, não cirurgia mutiladora.'
          },
          {
            id: 'B',
            texto: 'Encaminhamento via SISREG para Nefrologia (DRC estágio G4 com TFG < 30 mL/min) e Oftalmologia (fundo de olho anual para estadiamento de retinopatia diabética), mantendo acompanhamento compartilhado na UBS com checagem trimestral de função renal.',
            correta: true,
            feedback: 'Correto! Pacientes com TFG < 30 mL/min têm indicação formal de matriciamento e acompanhamento com nefrologista para planejamento de terapia renal substitutiva e controle de distúrbio mineral-ósseo e anemia, sem abandonar o vínculo com a APS.'
          },
          {
            id: 'C',
            texto: 'Suspender a dosagem de creatinina e urina tipo 1 para evitar ansiedade na paciente.',
            correta: false,
            feedback: 'Incorreto. O monitoramento trimestral de TFG, eletrólitos e albuminúria é fundamental para guiar doses e detectar descompensações agudas.'
          },
          {
            id: 'D',
            texto: 'Orientar o paciente a realizar caminhadas descalço em terreno irregular para recuperar a sensibilidade plantar.',
            correta: false,
            feedback: 'Incorreto. Andar descalço em neuropatia sensitiva periférica é a causa mais comum de perfurações acidentais e úlceras plantares infectadas com risco de osteomielite.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'O exame diário dos pés pelo paciente ou cuidador é a medida preventiva mais custo-efetiva para prevenir úlceras e amputações em diabéticos de longa data.'
      }
    ]
  },
  {
    id: 'caso-asma-exacerbacao',
    titulo: 'Crise de Asma na UBS e Manejo Preventivo Longitudinal',
    area: 'Respiratório e Alergia',
    condicaoId: 'asma',
    apresentacao: {
      paciente: 'Mulher, 24 anos, estudante universitária, com história de asma desde a infância.',
      historia: 'Acolhida na sala de medicação da UBS com dispneia progressiva, tosse seca e aperto no peito iniciados há 18 horas após infecção viral das vias aéreas superiores. Refere que usou 2 jatos de bombinha de salbutamol em casa sem alívio sustentado. Relata uso irregular de beclometasona, tendo abandonado o corticoide inalatório há 3 meses porque "já estava bem".',
      exameFisico: 'Consciente, fala frases curtas com pausas para respirar. FR = 26 irpm, FC = 104 bpm, PA = 120 x 75 mmHg. SpO2 = 94% em ar ambiente. Ausculta respiratória: sibilos expiratórios e inspiratórios difusos bilaterais, com tempo expiratório prolongado. Sem tiragem de fúrcula ou cianose.'
    },
    etapas: [
      {
        etapa: 1,
        tituloEtapa: 'Manejo Imediato da Exacerbação Aguda na UBS',
        enunciado: 'Diante de uma crise asmática de gravidade leve a moderada na sala de observação da UBS, qual é a conduta farmacológica imediata preconizada?',
        opcoes: [
          {
            id: 'A',
            texto: 'Nebulização contínua com água destilada pura e sedação com Diazepam 10 mg para reduzir a ansiedade da paciente.',
            correta: false,
            feedback: 'Incorreto. Benzodiazepínicos e sedativos são formalmente contraindicados na exacerbação de asma pelo alto risco de depressão respiratória e parada cardiorrespiratória!'
          },
          {
            id: 'B',
            texto: 'Salbutamol spray aerossol 100 mcg (4 a 8 jatos com espaçador valvulado a cada 20 minutos na primeira hora) associado precocemente a Corticoide Oral (Prednisona 40 a 50 mg VO ou Prednisolona 1–2 mg/kg).',
            correta: true,
            feedback: 'Correto! O uso de beta-2 agonista de curta duração com espaçador na primeira hora tem eficácia idêntica ou superior à nebulização, com menor dispersão de aerossóis. O corticoide sistêmico oral precoce acelera a resolução da crise e previne recaídas nas primeiras 48h.'
          },
          {
            id: 'C',
            texto: 'Iniciar antibioticoterapia com Amoxicilina 500 mg VO de 8/8h e prescrever xarope de guaco.',
            correta: false,
            feedback: 'Incorreto. A grande maioria das exacerbações asmáticas é desencadeada por vírus respiratórios ou alérgenos; antibióticos não têm indicação de rotina sem sinais claros de infecção bacteriana (como febre alta sustentada e consolidação radiológica).'
          },
          {
            id: 'D',
            texto: 'Indicar intubação orotraqueal imediata e transferência sem realizar nenhuma medicação inalatória.',
            correta: false,
            feedback: 'Incorreto. A paciente está lúcida, sem exaustão respiratória, com SpO2 de 94% e apta a responder ao tratamento broncodilatador padrão de primeira linha na própria UBS.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'O corticoide oral leva de 4 a 6 horas para produzir efeito genômico pleno anti-inflamatório. Portanto, administre-o logo na primeira hora do atendimento na UBS!'
      },
      {
        etapa: 2,
        tituloEtapa: 'Critérios de Alta da Crise e Prescrição de Desospitalização',
        enunciado: 'Após 1 hora de tratamento com 3 ciclos de salbutamol e corticoide oral, a paciente refere melhora expressiva da dispneia. Ao exame: FR = 18 irpm, FC = 82 bpm, SpO2 = 98% em ar ambiente, fala frases completas sem esforço e murmúrio vesicular bem distribuído com sibilos residuais esparsos. Qual a conduta de alta segura?',
        opcoes: [
          {
            id: 'A',
            texto: 'Liberar a paciente apenas com a receita de salbutamol de alívio, sem necessidade de corticoterapia ou manutenção.',
            correta: false,
            feedback: 'Incorreto. Apenas broncodilatador sem corticoide pós-crise acarreta taxa de recidiva ambulatorial superior a 30% nos primeiros 7 dias.'
          },
          {
            id: 'B',
            texto: 'Prescrever Prednisona oral 40 mg 1x/dia pela manhã por 5 dias (sem necessidade de desmame gradual) e orientar retorno imediato se piora respiratória.',
            correta: true,
            feedback: 'Correto! Cursos curtos de corticoide oral (5 dias em adultos) são suficientes para consolidar a recuperação inflamatória e dispensam o desmame escalonado, pois não causam supressão sustentada do eixo hipotálamo-hipófise-adrenal.'
          },
          {
            id: 'C',
            texto: 'Prescrever Prednisona por 60 dias com redução de 1 mg por semana para evitar rebote asmático.',
            correta: false,
            feedback: 'Incorreto. Corticoterapia oral prolongada desnecessária induz síndrome de Cushing exógena, osteopenia, hipertensão, catarata e imunossupressão.'
          },
          {
            id: 'D',
            texto: 'Encaminhar para internação em UTI por tempo indeterminado.',
            correta: false,
            feedback: 'Incorreto. A paciente preenche critérios formais de estabilidade clínica, saturação normal e resolução do broncoespasmo, sendo candidata a alta com segurança.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'Cursos curtos de corticoide oral (até 5 a 7 dias) NÃO requerem desmame. O mito do desmame obrigatório atrasa a alta e sobrecarrega o paciente com posologias confusas.'
      },
      {
        etapa: 3,
        tituloEtapa: 'Plano de Ação Preventivo e Controle Longitudinal na APS',
        enunciado: 'Para evitar novas crises e tratar a causa de base da asma brônquica persistente que levou ao abandono, qual conduta de manutenção deve ser instituída na consulta de retorno?',
        opcoes: [
          {
            id: 'A',
            texto: 'Reforçar o uso de Beclometasona spray 250 mcg inalatória contínua (1 jato 12/12h com checagem da técnica e uso de espaçador), prescrever Salbutamol estritamente para alívio de sintomas e checar vacinação contra Influenza e Pneumococo.',
            correta: true,
            feedback: 'Correto! A asma é uma doença inflamatória crônica das vias aéreas. O corticoide inalatório de uso contínuo diário é a pedra angular da sobrevida e do controle dos sintomas. Toda consulta de asma na UBS deve incluir a demonstração prática da técnica inalatória e bochecho com água pós-dose.'
          },
          {
            id: 'B',
            texto: 'Orientar uso de Salbutamol 8 jatos a cada 2 horas preventivamente todos os dias, dispensando o corticoide.',
            correta: false,
            feedback: 'Incorreto. O uso isolado e frequente de SABA aumenta o risco de óbito por asma devido à tolerância aos receptores beta-2 e à falta de controle da inflamação brônquica subjacente.'
          },
          {
            id: 'C',
            texto: 'Indicar repouso absoluto em leito e proibir qualquer atividade física para o resto da vida.',
            correta: false,
            feedback: 'Incorreto. O paciente com asma controlada deve ser encorajado a praticar atividade física regular para ganho de capacidade respiratória e qualidade de vida.'
          },
          {
            id: 'D',
            texto: 'Recomendar suspensão do aleitamento materno e de alimentos ricos em glúten.',
            correta: false,
            feedback: 'Incorreto. Não há correlação entre restrição de glúten e controle de asma atópica brônquica na ausência de doença celíaca documentada.'
          }
        ],
        gabarito: 'A',
        perolaPratica: 'Mais de 70% dos asmáticos descompensados na UBS têm erro de técnica inalatória (não usam espaçador, não agitam o frasco ou não fazem pausa expiratória). Cheque a técnica em TODA consulta!'
      }
    ]
  },
  {
    id: 'caso-fa-anticoagulacao',
    titulo: 'Fibrilação Atrial no Idoso: Risco Isquêmico vs. Hemorrágico',
    area: 'Cardiovascular',
    condicaoId: 'fa-arritmia',
    apresentacao: {
      paciente: 'Homem, 73 anos, aposentado, em acompanhamento de HAS e dislipidemia na UBS.',
      historia: 'Comparece à consulta com a esposa trazendo eletrocardiograma realizado por queixa de palpitações irregulares esporádicas e fadiga há 2 meses. Nega síncopes ou dores precordiais. Teve histórico de Acidente Isquêmico Transitório (AIT) motor há 4 anos com recuperação completa. Usa Losartana 50 mg/dia e Atorvastatina 20 mg/dia.',
      exameFisico: 'PA = 132 x 82 mmHg, FC = 98 bpm (pulso irregular com déficit de pulso entre ausculta e radial). Ausculta cardíaca com ritmo irregularmente irregular, sem sopros. ECG de 12 derivações: Ausência de ondas P, presença de ondas f desorganizadas e intervalos R-R irregularmente irregulares com FC média de 102 bpm. Creatinina = 1,0 mg/dL (TFG = 72 mL/min). Enzimas hepáticas e coagulograma normais.'
    },
    etapas: [
      {
        etapa: 1,
        tituloEtapa: 'Cálculo de Risco Embólico e Hemorrágico na APS',
        enunciado: 'Calculando os escores CHA₂DS₂-VASc e HAS-BLED para este paciente (Homem, 73 anos [Idade 65–74 = +1], com HAS controlada [+1], histórico prévio de AIT/AVC [+2] e HAS-BLED = 3 por idade > 65 anos, histórico de AVC e HAS prévia), qual é a interpretação clínica correta sobre a anticoagulação oral?',
        opcoes: [
          {
            id: 'A',
            texto: 'O escore HAS-BLED de 3 contraindica formalmente a anticoagulação oral pelo risco excessivo de hemorragia fatal.',
            correta: false,
            feedback: 'Incorreto. O HAS-BLED elevado (≥ 3) NUNCA é motivo para contraindicar a anticoagulação quando há indicação tromboembólica pelo CHA₂DS₂-VASc! Ele serve para sinalizar maior vigilância e atuar agressivamente nos fatores modificáveis de sangramento.'
          },
          {
            id: 'B',
            texto: 'CHA₂DS₂-VASc = 4 pontos confere indicação formal e mandatória de Anticoagulação Oral para prevenção de AVC isquêmico; o escore HAS-BLED identifica a necessidade de monitoramento estrito e correção de fatores de risco hemorrágico modificáveis.',
            correta: true,
            feedback: 'Correto! Em homens com CHA₂DS₂-VASc ≥ 2, o benefício da anticoagulação na prevenção de AVC isquêmico supera em larga escala o risco de sangramento maior. O escore HAS-BLED orienta a atuar em pressão não controlada, suspender AINEs e álcool e programar revisões mais frequentes.'
          },
          {
            id: 'C',
            texto: 'Prescrever apenas Ácido Acetilsalicílico (AAS 100 mg/dia), pois antiagregantes plaquetários têm a mesma eficácia de anticoagulantes para FA sem risco de sangramento.',
            correta: false,
            feedback: 'Incorreto. Antiagregantes plaquetários isolados NÃO previnem adequadamente o AVC cardioembólico na fibrilação atrial e acarretam risco de sangramento gastrintestinal semelhante ao dos anticoagulantes orais modernos.'
          },
          {
            id: 'D',
            texto: 'Liberar sem anticoagulação e orientar consumo diário de vitamina K para estabilizar o ritmo cardíaco.',
            correta: false,
            feedback: 'Incorreto. Vitamina K estimula os fatores de coagulação e a ausência de anticoagulação deixa o paciente com altíssimo risco anual de AVC cardioembólico incapacitante.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'HAS-BLED alto não é barreira para anticoagular: é uma intimação clínica para você rever remédios gastrolesivos, controlar a PA e orientar o paciente contra quedas e traumas!'
      },
      {
        etapa: 2,
        tituloEtapa: 'Escolha do Fármaco Anticoagulante e Controle de Frequência',
        enunciado: 'Considerando que se trata de uma Fibrilação Atrial Não Valvar (sem estenose mitral moderada/grave e sem prótese valvar mecânica), qual estratégia terapêutica é preconizada?',
        opcoes: [
          {
            id: 'A',
            texto: 'Se disponível na rede, preferir Anticoagulante Oral Direto (DOAC — ex.: Rivaroxabana 20 mg/dia com refeição, ou Apixabana); como alternativa SUS tradicional, utilizar Varfarina 5 mg/dia com monitorização de RNI (alvo 2,0 a 3,0); para controle de frequência, associar betabloqueador (Atenolol ou Metoprolol) com meta de FC de repouso < 110 bpm.',
            correta: true,
            feedback: 'Correto! Em FA não valvar, os DOACs são preferenciais por menor risco de hemorragia intracraniana e comodidade posológica. Se a opção for a Varfarina, a monitoração laboratorial com RNI mensal entre 2,0 e 3,0 é indispensável. O controle de frequência cardíaca é a conduta inicial padrão na APS.'
          },
          {
            id: 'B',
            texto: 'Prescrever Varfarina 20 mg ao dia sem solicitar exame de sangue para evitar sobrecarga no laboratório da UBS.',
            correta: false,
            feedback: 'Incorreto. A varfarina possui estreita faixa terapêutica e farmacocinética variável; administrá-la sem controle de RNI resulta em coagulopatia grave e hemorragias fatais.'
          },
          {
            id: 'C',
            texto: 'Cardioversão elétrica imediata na maca da UBS sem sedação e sem anticoagulação prévia de 3 semanas.',
            correta: false,
            feedback: 'Incorreto. Tentar restaurar o ritmo sinusal em FA com mais de 48 horas de evolução sem anticoagulação prévia adequada pode ejetar um trombo do apêndice atrial esquerdo, deflagrando um AVC isquêmico agudo.'
          },
          {
            id: 'D',
            texto: 'Prescrever Amiodarona 600 mg/dia como monoterapia sem nenhum anticoagulante oral.',
            correta: false,
            feedback: 'Incorreto. Antiarrítmicos de controle de ritmo não dispensam a necessidade mandatória de anticoagulação em pacientes com CHA₂DS₂-VASc elevado.'
          }
        ],
        gabarito: 'A',
        perolaPratica: 'Se o paciente usa Varfarina, o tempo na faixa terapêutica (TTR) deve ser superior a 65–70%. Alimentos com vitamina K (folhas verde-escuras) não devem ser proibidos, mas sim consumidos com consistência diária estável.'
      },
      {
        etapa: 3,
        tituloEtapa: 'Sinais de Alarme e Critérios de Encaminhamento ao Cardiologista',
        enunciado: 'Quais sinais clínicos e critérios de regulação técnica exigem encaminhamento de urgência ou agendamento via SISREG com o especialista focal?',
        opcoes: [
          {
            id: 'A',
            texto: 'Encaminhar de emergência se instabilidade hemodinâmica (síncope, dor precordial em aperto, hipotensão ou edema agudo de pulmão); encaminhar via SISREG à cardiologia se FA com controle refratário da frequência cardíaca com doses máximas de betabloqueador ou suspeita de valvopatia mitral.',
            correta: true,
            feedback: 'Correto! Instabilidade hemodinâmica aguda requer suporte e cardioversão sincronizada imediata em ambiente de urgência/hospitalar. Dificuldade de controle de sintomas ou suspeita de estenose mitral grave demanda avaliação especializada do cardiologista.'
          },
          {
            id: 'B',
            texto: 'Encaminhar para cirurgia de transplante cardíaco de emergência se o paciente apresentar pulso radial irregular.',
            correta: false,
            feedback: 'Incorreto. O pulso irregular é a manifestação física habitual da própria fibrilação atrial e não define indicação de transplante.'
          },
          {
            id: 'C',
            texto: 'Proibir o paciente de usar escova de dentes e orientá-lo a permanecer acamado.',
            correta: false,
            feedback: 'Incorreto. Higiene oral suave deve ser mantida; o isolamento e o descondicionamento físico aceleram a fragilidade no idoso.'
          },
          {
            id: 'D',
            texto: 'Solicitar ecocardiograma transesofágico na UBS toda semana para verificação do trombo atrial.',
            correta: false,
            feedback: 'Incorreto. O ecocardiograma transesofágico é procedimento invasivo de nível secundário/terciário, não disponível nem indicado na rotina semanal da UBS.'
          }
        ],
        gabarito: 'A',
        perolaPratica: 'Aferir o pulso radial em toda consulta de rotina no idoso é um método de rastreio clínico simples e gratuito que permite diagnosticar fibrilações atriais assintomáticas antes do primeiro AVC!'
      }
    ]
  },
  {
    id: 'caso-itu-gestacao',
    titulo: 'Infecção Urinária e Bacteriúria Assintomática na Gestante',
    area: 'Saúde da Mulher e Urologia',
    condicaoId: 'itu',
    apresentacao: {
      paciente: 'Mulher, 22 anos, primigesta com 14 semanas de idade gestacional confirmada por ecografia precoce.',
      historia: 'Comparece à consulta de pré-natal de rotina na UBS totalmente assintomática. Nega disúria, polaciúria, febre, dor lombar ou perdas vaginais. Traz o resultado dos exames de triagem do 1º trimestre solicitados na consulta de abertura.',
      exameFisico: 'Bom estado geral, corada, hidratada. PA = 110 x 70 mmHg, FC = 74 bpm. Altura uterina compatível com a idade gestacional. Abdome gravídico, flácido, indolor à palpação profunda. Manobra de punho-percussão lombar (Sinal de Giordano) negativa bilateralmente.',
      examesBasais: 'Urocultura de jato médio: isolamento de Escherichia coli > 100.000 UFC/mL, sensível a Ampicilina, Cefalexina, Nitrofurantoína, Fosfomicina e Ciprofloxacino; resistente a Sulfametoxazol-Trimetoprima. EAS: leucocitúria moderada (18 leucócitos por campo), sem proteinúria ou hematúria macroscópica.'
    },
    etapas: [
      {
        etapa: 1,
        tituloEtapa: 'Reconhecimento da Bacteriúria Assintomática na Gravidez',
        enunciado: 'Diante do isolamento de E. coli > 100.000 UFC/mL em gestante sem queixas urinárias, qual é o diagnóstico e a conduta recomendada pelo Ministério da Saúde e Febrasgo?',
        opcoes: [
          {
            id: 'A',
            texto: 'Não tratar, pois a paciente está assintomática e o uso de antibióticos na gestação deve ser evitado pelo risco de malformações teratogênicas.',
            correta: false,
            feedback: 'Incorreto. Na gestação, a bacteriúria assintomática DEVE SEMPRE ser tratada! A dilatação fisiológica dos ureteres e o relaxamento do músculo liso pela progesterona predispõem à ascensão bacteriana, elevando o risco de pielonefrite aguda em até 30% a 40% das gestantes não tratadas, além de aumentar o risco de trabalho de parto prematuro e amniorrexe prematura.'
          },
          {
            id: 'B',
            texto: 'Diagnóstico de Bacteriúria Assintomática na Gestação; o tratamento antimicrobiano pleno é obrigatório para prevenir pielonefrite materna, parto pré-termo e baixo peso ao nascer.',
            correta: true,
            feedback: 'Correto! A gestação é uma das poucas indicações universais formais para o tratamento de bacteriúria assintomática com antibiótico pleno.'
          },
          {
            id: 'C',
            texto: 'Solicitar nova urocultura em 3 meses e aguardar o surgimento de febre alta para iniciar o tratamento.',
            correta: false,
            feedback: 'Incorreto. Postergar o tratamento até a manifestação de febre significa expor a gestante ao risco de sepse urinária materna e perda fetal.'
          },
          {
            id: 'D',
            texto: 'Prescrever chá de quebra-pedra e repouso absoluto no leito até o parto.',
            correta: false,
            feedback: 'Incorreto. Chás de plantas medicinais têm segurança não estabelecida na gravidez e não erradicam a colonização bacteriana uroepitelial.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'Triagem com urocultura no 1º trimestre (e repetida no 3º trimestre) é mandatória em todo pré-natal no SUS: detectar e tratar bacteriúria assintomática previne até 80% das pielonefrites na gravidez!'
      },
      {
        etapa: 2,
        tituloEtapa: 'Seleção do Antimicrobiano Seguro no Pré-Natal',
        enunciado: 'Considerando a segurança fetal e o antibiograma disponível, qual é o esquema antimicrobiano oral de primeira linha recomendado na Atenção Primária?',
        opcoes: [
          {
            id: 'A',
            texto: 'Ciprofloxacino 500 mg VO 12/12h por 7 dias, por ser um bactericida de amplo espectro com excelente penetração.',
            correta: false,
            feedback: 'Incorreto. As fluoroquinolonas (Ciprofloxacino, Levofloxacino) são CONTRAINDICADAS na gestação devido ao risco comprovado de artropatia e lesões na cartilagem de crescimento fetal.'
          },
          {
            id: 'B',
            texto: 'Cefalexina 500 mg VO de 6/6h por 7 dias (ou Fosfomicina trometamol 3 g VO em dose única à noite antes de dormir).',
            correta: true,
            feedback: 'Correto! A Cefalexina (cefalosporina de 1ª geração) e a Fosfomicina possuem excelente perfil de eficácia e segurança comprovada em todos os trimestres gestacionais (Categoria B de risco na gravidez).'
          },
          {
            id: 'C',
            texto: 'Sulfametoxazol + Trimetoprima 800/160 mg VO 12/12h por 14 dias associado a Doxiciclina.',
            correta: false,
            feedback: 'Incorreto. SMX-TMP é antagonista do folato (risco de malformações no tubo neural no 1º trimestre e kernicterus próximo ao parto) e a bactéria isolada no caso já apresentava resistência in vitro. Tetraciclinas mancham o esmalte dentário fetal.'
          },
          {
            id: 'D',
            texto: 'Gentamicina 5 mg/kg IM dose única em aplicação intramuscular diária por 21 dias.',
            correta: false,
            feedback: 'Incorreto. Aminoglicosídeos apresentam nefrotoxicidade e ototoxicidade fetal em uso prolongado e não são drogas orais de primeira escolha para infecções urinárias não complicadas.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'Na gestação: Cefalexina e Fosfomicina são amigas do feto. Evite quinolonas em qualquer fase, e evite sulfas no 1º trimestre e no termo.'
      },
      {
        etapa: 3,
        tituloEtapa: 'Seguimento de Cura e Sinais de Gravidade',
        enunciado: 'Qual a conduta para confirmação de cura microbiológica e quais sintomas exigem encaminhamento hospitalar imediato da gestante?',
        opcoes: [
          {
            id: 'A',
            texto: 'Não solicitar novos exames se a paciente continuar assintomática até o final do puerpério.',
            correta: false,
            feedback: 'Incorreto. Na gestante tratada para infecção urinária, a urocultura de controle de cura é mandatória após o término do tratamento, devido ao risco elevado de persistência ou recorrência bacteriana.'
          },
          {
            id: 'B',
            texto: 'Realizar Urocultura de controle de cura 1 a 2 semanas após o término do antibiótico; orientar procura de emergência obstétrica imediata se surgir febre ≥ 38°C, calafrios, dor lombar (Sinal de Giordano positivo) ou vômitos incoercíveis (suspeita de Pielonefrite).',
            correta: true,
            feedback: 'Correto! A urocultura de controle em 7 a 14 dias documenta a erradicação bacteriana. Toda gestante com suspeita de pielonefrite deve ser internada para antibioticoterapia parenteral pelo risco de sepse e sofrimento fetal agudo.'
          },
          {
            id: 'C',
            texto: 'Prescrever repouso em câmara hiperbárica e suspender a ingesta de água.',
            correta: false,
            feedback: 'Incorreto. A hidratação oral vigorosa é medida de suporte fundamental para lavagem mecânica do trato urinário.'
          },
          {
            id: 'D',
            texto: 'Encaminhar para cesariana de urgência com 14 semanas de idade gestacional.',
            correta: false,
            feedback: 'Incorreto. A infecção urinária em idade gestacional tão precoce não é indicação de interrupção da gravidez; o tratamento antimicrobiano adequado preserva a integridade gestacional.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'Pielonefrite na gestante é SEMPRE evento de internação hospitalar. Nunca tente tratar pielonefrite em gestante com comprimidos orais no domicílio!'
      }
    ]
  },
  {
    id: 'caso-cauda-equina',
    titulo: 'Lombociatalgia Aguda e Reconhecimento da Síndrome da Cauda Equina',
    area: 'Dor e Osteomuscular',
    condicaoId: 'osteoartrite-lombalgia',
    apresentacao: {
      paciente: 'Homem, 43 anos, pedreiro, sem histórico de neoplasias.',
      historia: 'Comparece à consulta na UBS amparado pelo irmão com queixa de dor lombar intensa irradiada para a face posterior de ambas as coxas e pernas iniciada há 4 dias após carregar sacos de cimento. Refere que a dor é insuportável (EVA 9/10). Na noite anterior, percebeu que a cueca estava molhada de urina sem que tivesse sentido vontade de urinar, e ao tentar esvaziar a bexiga hoje de manhã, sentiu dificuldade para expelir a urina. Queixa-se também de perda da sensibilidade na região genital e anal ao se limpar.',
      exameFisico: 'PA = 135 x 85 mmHg, FC = 84 bpm. Marcha escarvante bilateral com grande dificuldade de deambulação. Manobra de Lasègue (elevação da perna estendida) positiva bilateralmente a 35°. Reflexos aquileus abolidos bilateralmente. Sensibilidade tátil e dolorosa francamente diminuída na região perineal, perianal e face interna das coxas (distribuição em sela nos dermátomos S3 a S5). Tônus do esfíncter anal diminuído ao toque retal. Bexiga palpável (globo vesical).'
    },
    etapas: [
      {
        etapa: 1,
        tituloEtapa: 'Identificação das "Bandeiras Vermelhas" (Red Flags)',
        enunciado: 'Diante da combinação de lombociatalgia aguda bilateral, anestesia em sela, retenção urinária com incontinência por transbordamento e perda de tônus esfincteriano, qual é o diagnóstico sindrômico prioritário?',
        opcoes: [
          {
            id: 'A',
            texto: 'Lombalgia mecânica comum; liberar para repouso no leito por 30 dias associado a anti-inflamatório oral.',
            correta: false,
            feedback: 'Incorreto. A presença de anestesia em sela e disfunção esfincteriana autonômica afasta a lombalgia mecânica simples. Trata-se de uma emergência neurocirúrgica com risco iminente de paralisia definitiva.'
          },
          {
            id: 'B',
            texto: 'Síndrome da Cauda Equina por volumosa herniação discal centro-lombar com compressão das raízes lombossacrais.',
            correta: true,
            feedback: 'Correto! A tríade de anestesia em sela, disfunção esfincteriana (retenção/incontinência urinária ou fecal) e déficit neurológico motor/sensitivo em membros inferiores caracteriza a Síndrome da Cauda Equina clássica.'
          },
          {
            id: 'C',
            texto: 'Cólica renal por litíase ureteral associada a contratura miofascial do quadrado lombar.',
            correta: false,
            feedback: 'Incorreto. A nefrolitíase não causa perda de reflexos periféricos, anestesia em sela perineal nem retenção urinária com perda de tônus esfincteriano retal.'
          },
          {
            id: 'D',
            texto: 'Infecção por escabiose na região perianal simulando dormência.',
            correta: false,
            feedback: 'Incorreto. A escabiose manifesta-se por prurido noturno e pápulas, não por déficit neurológico motor radicular e incontinência.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'Pergunte SEMPRE a todo paciente com dor lombar: "Você está sentindo o papel higiênico ao se limpar no banheiro?" e "Está conseguindo segurar a urina normalmente?". Essa pergunta rápida salva a continência do paciente para o resto da vida!'
      },
      {
        etapa: 2,
        tituloEtapa: 'Conduta Imediata e Tempo de Resgate Cirúrgico',
        enunciado: 'Qual é a conduta imediata mandatória a ser adotada pela equipe da UBS diante da confirmação da Síndrome da Cauda Equina?',
        opcoes: [
          {
            id: 'A',
            texto: 'Prescrever Ibuprofeno 600 mg 8/8h e encaminhar o paciente via SISREG ambulatorial para consulta em ortopedia com agendamento previsto em 60 dias.',
            correta: false,
            feedback: 'Incorreto. A descompressão cirúrgica na Síndrome da Cauda Equina tem janela de ouro de até 24 a 48 horas após o início dos sintomas esfincterianos para evitar sequelas irreversíveis. Esperar 60 dias condenará o paciente à bexiga neurogênica e paraplegia permanente.'
          },
          {
            id: 'B',
            texto: 'Encaminhamento com urgência imediata (SAMU ou transporte sanitário com relatório detalhado) para o serviço de emergência hospitalar de referência com retaguarda de Neurocirurgia/Ortopedia de Coluna para realização de Ressonância Magnética e descompressão cirúrgica precoce.',
            correta: true,
            feedback: 'Correto! A descompressão cirúrgica de urgência nas primeiras 24 a 48 horas é a única conduta capaz de restaurar a função motora e o controle esfincteriano.'
          },
          {
            id: 'C',
            texto: 'Realizar tração e manipulação quiroprática vigorosa na coluna do paciente na maca da UBS.',
            correta: false,
            feedback: 'Incorreto. Manobras de torção ou quiropraxia na vigência de hérnia discal aguda compressiva podem provocar a extrusão maciça do fragmento discal, agravando o dano neural de forma irreversível!'
          },
          {
            id: 'D',
            texto: 'Solicitar raio-X de coluna lombar e liberar para esperar o resultado em casa.',
            correta: false,
            feedback: 'Incorreto. A radiografia simples não avalia partes moles nem o cone medular/raízes nervosas e atrasa a intervenção cirúrgica de emergência.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'Na Síndrome da Cauda Equina, "Tempo é Raiz Nervosa". O atraso na cirurgia após 48 horas do início dos sintomas esfincterianos reduz drasticamente a chance de recuperação da continência urinária e da função erétil.'
      },
      {
        etapa: 3,
        tituloEtapa: 'Manejo de Suporte na UBS antes da Transferência',
        enunciado: 'Enquanto a ambulância de transporte com vaga regulada está a caminho da UBS, quais medidas de alívio e segurança devem ser instituídas?',
        opcoes: [
          {
            id: 'A',
            texto: 'Sondagem vesical de alívio ou demora em condições assépticas para descompressão da bexiga em retenção urinária aguda (globo vesical), analgesia potente com dipirona ou opioide, manter em jejum para eventual procedimento cirúrgico e confecção de relatório de transferência circunstanciado.',
            correta: true,
            feedback: 'Correto! O alívio do globo vesical doloroso previne insuficiência renal pós-renal e lesão de detrusor. O jejum pré-operatório agiliza o tempo de entrada no centro cirúrgico logo após a ressonância magnética hospitalar.'
          },
          {
            id: 'B',
            texto: 'Forçar o paciente a beber 3 litros de água gelada para estimular a micção espontânea.',
            correta: false,
            feedback: 'Incorreto. Administrar grande volume hídrico a um paciente em retenção urinária aguda aumentará perigosamente a pressão intravesical e o risco de ruptura de bexiga ou refluxo vesicoureteral.'
          },
          {
            id: 'C',
            texto: 'Orientar o paciente a realizar flexões de tronco e abdominais intensos na sala de espera.',
            correta: false,
            feedback: 'Incorreto. Exercícios de sobrecarga de tronco pioram a herniação discal mecânica.'
          },
          {
            id: 'D',
            texto: 'Aplicar compressas com gelo seco no períneo e suspender analgésicos.',
            correta: false,
            feedback: 'Incorreto. A analgesia é um direito do paciente e a compressa com gelo seco pode causar queimaduras teciduais na pele anestesiada.'
          }
        ],
        gabarito: 'A',
        perolaPratica: 'Em qualquer suspeita de cauda equina, palpe e percuta o abdome inferior: o globo vesical costuma ser evidente e a sondagem de alívio proporciona conforto imediato.'
      }
    ]
  },
  {
    id: 'caso-depressao-puerperal',
    titulo: 'Depressão Pós-Parto: Segurança Farmacológica na Lactação',
    area: 'Saúde Mental',
    condicaoId: 'depressao',
    apresentacao: {
      paciente: 'Mulher, 27 anos, primípara, no 45º dia de puerpério de parto normal hospitalar sem intercorrências.',
      historia: 'Acolhida na consulta de puerpério pela enfermeira e pelo médico da equipe de Saúde da Família. Apresenta fácies deprimida, choro fácil durante a entrevista, sensação profunda de incapacidade maternal ("não consigo ser a mãe que meu filho merece"), anedonia severa e insônia terminal persistente que não coincide com as mamadas do bebê. Os sintomas iniciaram na terceira semana pós-parto e têm piorado progressivamente. Não há histórico prévio de euforia ou sintomas psicóticos. O bebê está em aleitamento materno exclusivo com ganho de 32 g/dia de peso.',
      exameFisico: 'Exame clínico geral e ginecológico normais. Escala de Depressão Pós-Parto de Edimburgo (EPDS) pontua 17 (ponto de corte de rastreio ≥ 12 para depressão maior provável). Nega ideação suicida ativa ou pensamentos de prejudicar o bebê.'
    },
    etapas: [
      {
        etapa: 1,
        tituloEtapa: 'Diferenciação Clínica: "Baby Blues" vs. Depressão Pós-Parto',
        enunciado: 'Como diferenciar clinicamente o "Maternity Blues" (disforia puerperal fisiológica) do Transtorno Depressivo Pós-Parto estabelecido?',
        opcoes: [
          {
            id: 'A',
            texto: 'O baby blues é sempre psicótico e exige internação psiquiátrica em leito de custódia judicial.',
            correta: false,
            feedback: 'Incorreto. O baby blues é uma condição benigna, autolimitada e jamais apresenta sintomas psicóticos.'
          },
          {
            id: 'B',
            texto: 'O baby blues é autolimitado, surge nos primeiros dias pós-parto e remite espontaneamente em até 10 a 14 dias com suporte familiar; sintomas depressivos intensos que persistem após a segunda semana e causam prejuízo funcional e sofrimento psíquico definem Depressão Pós-Parto.',
            correta: true,
            feedback: 'Correto! Até 80% das puérperas vivenciam o blues puerperal (labilidade emocional transitória devida à queda hormonal abrupta de estrogênio e progesterona). Sintomas que persistem além de 2 semanas ou pontuação na EPDS ≥ 12 caracterizam depressão clínica que exige tratamento estruturado.'
          },
          {
            id: 'C',
            texto: 'Não existe diferença médica entre as duas entidades; toda puérpera que chora deve receber terapia eletroconvulsiva imediata.',
            correta: false,
            feedback: 'Incorreto. A disforia fisiológica requer apenas acolhimento, escuta e apoio de rede de suporte, reservando-se tratamentos complexos para depressões clínicas graves.'
          },
          {
            id: 'D',
            texto: 'A depressão pós-parto é diagnosticada apenas se houver convulsões associadas.',
            correta: false,
            feedback: 'Incorreto. Convulsões pós-parto são sinais de eclampsia tardia ou doença neurológica, não de depressão unipolar.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'O baby blues desaparece em até 14 dias. Sintomas além de duas semanas de puerpério são sinal claro de depressão clínica e exigem plano de cuidados ativo!'
      },
      {
        etapa: 2,
        tituloEtapa: 'Escolha do Antidepressivo e Manutenção do Aleitamento Materno',
        enunciado: 'Diante do diagnóstico de Depressão Pós-Parto moderada e do desejo da mãe de manter a amamentação exclusiva, qual é o antidepressivo de primeira escolha farmacológica na APS e a conduta em relação ao aleitamento?',
        opcoes: [
          {
            id: 'A',
            texto: 'Prescrever Sertralina 50 mg/dia VO pela manhã e MANTER o aleitamento materno exclusivo, com apoio psicossocial da equipe eMulti/UBS.',
            correta: true,
            feedback: 'Correto! A Sertralina é o antidepressivo de escolha no puerpério e na lactação. Devido à sua alta ligação a proteínas plasmáticas (98%) e baixa taxa de transferência para o leite materno, os níveis plasmáticos no lactente são indetectáveis na imensa maioria dos casos. Não se deve suspender o aleitamento, pois a amamentação protege o vínculo mãe-bebê e a saúde do lactente.'
          },
          {
            id: 'B',
            texto: 'Prescrever Fluoxetina 60 mg/dia e suspender imediatamente o aleitamento materno, introduzindo fórmula láctea.',
            correta: false,
            feedback: 'Incorreto. A fluoxetina possui meia-vida longa e seu metabólito ativo (norfluoxetina) pode se acumular no lactente, gerando irritabilidade e cólicas. Suspender o aleitamento sem necessidade priva a criança dos benefícios imunológicos maternos e pode agravar a culpa materna.'
          },
          {
            id: 'C',
            texto: 'Prescrever apenas sedativos benzodiazepínicos (Diazepam 20 mg/dia) e orientar que o leite não sofrerá interferência.',
            correta: false,
            feedback: 'Incorreto. Benzodiazepínicos passam ativamente para o leite materno, provocando hipotonia ("floppy infant syndrome"), letargia e sucção ineficaz no recém-nascido, sem tratar a causa da depressão.'
          },
          {
            id: 'D',
            texto: 'Iniciar Haloperidol em alta dose associado a Carbonato de Lítio sem monitoração sérica.',
            correta: false,
            feedback: 'Incorreto. A paciente não apresenta psicose puerperal e o lítio exige monitoração sérica rigorosa por passar para o leite com risco de toxicidade renal e tireoidiana infantil.'
          }
        ],
        gabarito: 'A',
        perolaPratica: 'Sertralina é a primeira escolha na amamentação. A maioria dos binômios tem níveis indetectáveis de sertralina no sangue do bebê!'
      },
      {
        etapa: 3,
        tituloEtapa: 'Monitoramento de Efeitos Adversos, Viragem e Suporte',
        enunciado: 'Quais orientações devem ser fornecidas à paciente e à família nos primeiros 14 dias de tratamento com o inibidor seletivo da recaptação de serotonina (ISRS)?',
        opcoes: [
          {
            id: 'A',
            texto: 'Explicar que a melhora do humor e do afeto leva de 2 a 4 semanas para se consolidar plenamente; avisar que pode haver leve náusea e ansiedade transitória nos primeiros 7–10 dias; agendar retorno precoce em 14 dias para reavaliação de tolerabilidade e vigilância de risco suicida.',
            correta: true,
            feedback: 'Correto! A latência terapêutica dos ISRSs exige educação prévia do paciente para evitar o abandono precoce do tratamento. O retorno em 14 dias é padrão ouro na APS para checar adesão, orientar a rede de apoio familiar sobre a divisão das tarefas do bebê e garantir segurança psíquica.'
          },
          {
            id: 'B',
            texto: 'Informar que o remédio faz efeito em 15 minutos e que se não houver alegria imediata a dose deve ser quadruplicada no dia seguinte.',
            correta: false,
            feedback: 'Incorreto. Os antidepressivos dependem de remodelamento neuronal e transcrição gênica mediada por BDNF, levando semanas para atingir benefício clínico sustentado.'
          },
          {
            id: 'C',
            texto: 'Aconselhar a mãe a se isolar sozinha com o bebê em um quarto escuro sem contato com outros adultos.',
            correta: false,
            feedback: 'Incorreto. O isolamento social e a sobrecarga de cuidados maternos são os maiores fatores de perpetuação e agravamento da depressão puerperal.'
          },
          {
            id: 'D',
            texto: 'Orientar interrupção imediata da Sertralina assim que a mãe sorrir pela primeira vez.',
            correta: false,
            feedback: 'Incorreto. O tratamento do episódio depressivo deve ser mantido por no mínimo 6 a 12 meses após a remissão completa dos sintomas para prevenir recaídas precoces.'
          }
        ],
        gabarito: 'A',
        perolaPratica: 'Envolva a rede de apoio da mãe: garantir que o companheiro ou familiares assumam os cuidados noturnos do bebê para que a puérpera consiga ter pelo menos 5 horas de sono contínuo é um poderoso adjuvante na recuperação da depressão!'
      }
    ]
  },
  {
    id: 'caso-drge-dispepsia-eda',
    titulo: 'Dispepsia e DRGE no Adulto: Critérios para Endoscopia vs. Teste Terapêutico',
    area: 'Gastrointestinal',
    condicaoId: 'drge-ulcera',
    apresentacao: {
      paciente: 'Homem, 52 anos, comerciante, com sobrepeso (IMC = 28,5 kg/m²).',
      historia: 'Procura atendimento na UBS queixando-se de dor em queimação na boca do estômago (epigastralgia), azia diária e regurgitação ácida há 4 meses, com piora ao se deitar após o jantar. Refere que comprou omeprazol por conta própria em drogaria há 3 semanas com alívio parcial. Durante a anamnese dirigida, revela que nos últimos 40 dias passou a sentir desconforto para engolir alimentos sólidos (sensação de "comida entalada" no peito) e notou perda não intencional de 5 kg nas roupas.',
      exameFisico: 'PA = 125 x 80 mmHg, FC = 76 bpm. Mucosas descoradas +/4+. Abdome plano, flácido, com leve dor à palpação profunda no epigástrio, sem visceromegalias ou massas palpáveis. Toque retal sem fezes escuras na luva.'
    },
    etapas: [
      {
        etapa: 1,
        tituloEtapa: 'Reconhecimento dos Sinais de Alarme Gastrointestinais',
        enunciado: 'Diante das queixas de pirose e epigastralgia, mas com idade superior a 45 anos, disfagia progressiva e perda ponderal involuntária, qual é a conduta diagnóstica mandatória?',
        opcoes: [
          {
            id: 'A',
            texto: 'Apenas dobrar a dose de Omeprazol para 40 mg pela manhã e 40 mg à noite por 12 semanas, sem solicitar nenhum exame invasivo.',
            correta: false,
            feedback: 'Incorreto. O teste terapêutico empírico com IBP é aceitável apenas em pacientes jovens (< 40–45 anos) sem NENHUM sinal de alarme. Idade > 45 anos, perda de peso não explicada e disfagia são bandeiras vermelhas absolutas que exigem Endoscopia Digestiva Alta prioritária para exclusão de neoplasia esofagogástrica.'
          },
          {
            id: 'B',
            texto: 'Solicitar Endoscopia Digestiva Alta (EDA) com biópsia em caráter prioritário via regulação/SISREG devido à presença de sinais de alarme (idade > 45 anos, disfagia e perda ponderal inexplicada).',
            correta: true,
            feedback: 'Correto! A presença de qualquer sinal de alarme (disfagia, emagrecimento, sangramento gastrointestinal, anemia, vômitos de repetição) impõe a realização de EDA antes de qualquer conclusão diagnóstica ou terapia supressiva prolongada.'
          },
          {
            id: 'C',
            texto: 'Solicitar tomografia de crânio e radiografia de pés e mãos.',
            correta: false,
            feedback: 'Incorreto. Não há queixas neurológicas centrais ou articulares periféricas; a prioridade diagnóstica é do trato digestivo superior.'
          },
          {
            id: 'D',
            texto: 'Prescrever antiácido líquido após as refeições e dispensar o paciente de retorno.',
            correta: false,
            feedback: 'Incorreto. Mascarar sintomas de neoplasia gastrointestinal com sintomáticos sem investigar disfagia em paciente de 52 anos gera atraso diagnóstico catastrófico.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'Mnemônico dos Sinais de Alarme na Dispepsia: "IDADE + PERDA DE PESO + DISFAGIA + ANEMIA/SANGRAMENTO = EDA URGENTE!". Não teste IBP às cegas se houver bandeiras vermelhas.'
      },
      {
        etapa: 2,
        tituloEtapa: 'Conduta Não Farmacológica e Manejo Provisório na UBS',
        enunciado: 'Enquanto o agendamento da EDA é regulado no fluxo do SUS, quais orientações higienodietéticas e medicamentosas de suporte devem ser estabelecidas na UBS?',
        opcoes: [
          {
            id: 'A',
            texto: 'Orientar fracionamento das refeições, não deitar antes de 2 a 3 horas após comer, elevar a cabeceira da cama em 15 cm com calços nos pés da cama (não com travesseiros), evitar alimentos gatilho (café, álcool, tabaco, refrigerantes, frituras) e manter Omeprazol 20 mg em jejum para alívio parcial até o exame.',
            correta: true,
            feedback: 'Correto! As medidas posturais e comportamentais têm alto impacto na redução dos episódios de refluxo noturno. A elevação da cabeceira da cama em 15 cm reduz substancialmente o contato ácido esofágico.'
          },
          {
            id: 'B',
            texto: 'Orientar o paciente a jantar alimentos gordurosos e deitar-se imediatamente em decúbito dorsal plano para facilitar a digestão mecânica.',
            correta: false,
            feedback: 'Incorreto. Deitar-se após refeições gordurosas e volumosas é o principal fator mecânico de refluxo gastroesofágico maciço.'
          },
          {
            id: 'C',
            texto: 'Prescrever anti-inflamatórios potentes (como cetoprofeno ou diclofenaco) para combater a queimação gástrica.',
            correta: false,
            feedback: 'Incorreto. AINEs inibem a cicloxigenase e a produção de prostaglandinas gastroprotetoras, podendo deflagrar úlceras agudas perfuradas ou hemorragia digestiva.'
          },
          {
            id: 'D',
            texto: 'Proibir o consumo de água e indicar ingestão exclusiva de leite integral gordo.',
            correta: false,
            feedback: 'Incorreto. O leite proporciona alívio imediato passageiro, mas a gordura e o cálcio provocam efeito rebote de hipersecreção ácida gástrica.'
          }
        ],
        gabarito: 'A',
        perolaPratica: 'Elevar a cabeceira da cama colocando calços de madeira de 15 cm nos pés da cabeceira é muito mais eficaz do que empilhar travesseiros, o que apenas dobra o pescoço e aumenta a pressão intra-abdominal!'
      },
      {
        etapa: 3,
        tituloEtapa: 'Interpretação de Achados e Critérios de Desmame de IBP',
        enunciado: 'Supondo que a EDA revele esofagite erosiva leve (Los Angeles A) sem sinais de displasia ou neoplasia, e teste da urease positivo para Helicobacter pylori, qual o plano terapêutico e a estratégia de uso do IBP?',
        opcoes: [
          {
            id: 'A',
            texto: 'Uso contínuo indefinido de IBP por 30 anos sem tentar desmame ou erradicação do H. pylori.',
            correta: false,
            feedback: 'Incorreto. O uso prolongado desnecessário de IBP sem indicação formal acarreta riscos como hipomagnesemia, deficiência de vitamina B12, aumento de fraturas ósseas e infecção por Clostridioides difficile. O H. pylori deve ser erradicado.'
          },
          {
            id: 'B',
            texto: 'Tratar erradicação do H. pylori com esquema padrão (IBP dose dobrada + Amoxicilina 1g 12/12h + Claritromicina 500 mg 12/12h por 14 dias), manter IBP por 4 a 8 semanas para cicatrização da esofagite e programar desmame gradual após remissão clínica.',
            correta: true,
            feedback: 'Correto! A terapia de erradicação dura 14 dias. A esofagite Los Angeles A responde a 4–8 semanas de IBP em dose plena. Após esse período, o desmame gradual previne o efeito rebote de hipersecreção ácida e evita a cronificação iatrogênica do IBP.'
          },
          {
            id: 'C',
            texto: 'Prescrever penicilina benzatina intramuscular diária por 6 meses para tratar a esofagite.',
            correta: false,
            feedback: 'Incorreto. A penicilina benzatina não tem ação na esofagite por refluxo ou na erradicação gástrica do H. pylori.'
          },
          {
            id: 'D',
            texto: 'Encaminhar de imediato para gastrectomia total com esôfago-jejunoanastomose.',
            correta: false,
            feedback: 'Incorreto. Esofagite Los Angeles A é lesão mucosa leve e reversível, de tratamento exclusivamente clínico ambulatorial.'
          }
        ],
        gabarito: 'B',
        perolaPratica: 'Para desmamar o Omeprazol com sucesso na UBS e evitar a azia rebote: reduza a dose pela metade por 2 semanas, passe para dias alternados por mais 2 semanas e utilize antiácidos pontuais apenas de resgate!'
      }
    ]
  }
];