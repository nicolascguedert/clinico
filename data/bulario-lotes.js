/**
 * data/bulario-lotes.js
 * Fichas clínicas adicionadas em lotes (Lote 1: Alopurinol, Codeína e Nimesulida).
 * Estrutura unificada com separação de posologia por indicação, precauções e frequências.
 */

export const BULARIO_LOTES = [
  {
    id: 'alopurinol-100',
    nome: 'Alopurinol',
    ativo: 'alopurinol',
    classe: 'Hipouricemiante / Inibidor da xantina oxidase',
    concentracao: '100 mg',
    forma: 'Comprimido',
    via: 'Oral',
    remumeN: 12,
    doseMaxima: '800 mg/dia',
    indicacoes: [
      'Gota crônica tofácea ou com crises recorrentes (redução da uricemia e prevenção de crises)',
      'Litíase renal por ácido úrico (tratamento e prevenção de recorrência)',
      'Hiperuricemia secundária a hemopatias, quimioterapia ou lise tumoral'
    ],
    posologiaAdulto: 'Iniciar com 100 mg/dia por via oral, em dose única após uma refeição principal. Titular semanalmente em incrementos de 100 mg conforme níveis séricos de ácido úrico até atingir a meta (ácido úrico < 6,0 mg/dL ou < 5,0 mg/dL se gota tofácea). Dose média de manutenção: 200 a 300 mg/dia em dose única (máximo 800 mg/dia; doses acima de 300 mg devem ser fracionadas em 2 a 3 tomadas). REGRA DE OURO: Não iniciar durante a crise aguda de gota (iniciar 2 a 4 semanas após remissão completa, mantendo colchicina ou AINE profilático por 3 a 6 meses).',
    posologiaPediatrica: null,
    posologiaPorIndicacao: [
      {
        indicacao: 'Gota crônica / Hiperuricemia',
        posologia: 'Inicial 100 mg/dia após refeição; titular a cada 2–4 semanas em 100 mg até meta de ácido úrico sérico < 6 mg/dL. Manutenção habitual: 200–300 mg/dia.',
        doseMaxima: '800 mg/dia',
        duracao: 'Uso contínuo',
        fonte: 'PCDT Gota / SBR'
      },
      {
        indicacao: 'Prevenção de litíase por ácido úrico',
        posologia: '100 a 300 mg/dia em dose única ou dividida, associado a hiperidratação (diurese diária mínima de 2 L) e alcalinização urinária quando indicada.',
        doseMaxima: '300 mg/dia',
        duracao: 'Uso contínuo',
        fonte: 'Diretriz de Nefrolitíase'
      }
    ],
    ajusteRenalHepatico: 'ClCr 20–50 mL/min: 100–200 mg/dia; ClCr 10–20 mL/min: máx. 100 mg/dia; ClCr < 10 mL/min: 100 mg a cada 48–72h ou 50 mg/dia. Em hemodiálise: administrar dose imediatamente após cada sessão. Ajuste hepático: usar com cautela e monitorar transaminases periodicamente.',
    gestacaoLactacao: 'Categoria C. Usar na gravidez somente se o benefício justificar o risco potencial para o feto. Excretado no leite materno; cautela na lactação (avaliar suspensão do fármaco ou amamentação).',
    contraindicacoes: [
      'Hipersensibilidade grave conhecida ao alopurinol ou aos componentes da fórmula',
      'Histórico prévio de Síndrome de Hipersensibilidade induzida por Alopurinol (DRESS / SJS / NET)',
      'Início durante episódio de crise aguda de gota (pode precipitar e prolongar a crise)'
    ],
    contraindicacoesRelativas: [
      'Presença conhecida do alelo HLA-B*5801 (risco elevado de reações cutâneas graves/DRESS)',
      'Insuficiência renal grave sem titulação e monitoramento rigoroso de dose',
      'Uso concomitante com azatioprina ou 6-mercaptopurina (inibição do metabolismo exige redução de 75% da dose do imunossupressor)',
      'Associação com ampicilina ou amoxicilina (aumento expressivo na frequência de exantema cutâneo)'
    ],
    efeitosAdversos: {
      muitoComuns: [
        'Exantema maculopapular eritematoso e pruriginoso leve (atenção: pode ser pródromo de reação grave)'
      ],
      comuns: [
        'Náuseas, dispepsia e desconforto gastrointestinal',
        'Elevação transitória e assintomática de transaminases hepáticas (TGO/TGP)',
        'Diarreia e cefaleia'
      ],
      graves: [
        'Síndrome de Hipersensibilidade ao Alopurinol (DRESS): febre alta, eosinofilia, rash descamativo extenso, nefrite intersticial e hepatite aguda',
        'Síndrome de Stevens-Johnson (SJS) e Necrólise Epidérmica Tóxica (NET)',
        'Depressão medular: leucopenia grave, trombocitopenia e agranulocitose',
        'Vasculite necrotizante e hepatite colestática fulminante'
      ]
    }, // <--- CORRIGIDO AQUI
    efeitosEsperadosMonitoramento: [
      'Mobilização dos cristais teciduais de urato no início da terapia com alopurinol pode precipitar crises gotosas autolimitadas (manter profilaxia anti-inflamatória concomitante)'
    ],
    interacoes: {
      documentadas: [
        'Azatioprina e 6-mercaptopurina: inibição enzimática intensa requer redução da dose do imunossupressor para 25% da habitual'
      ],
      potenciais: [
        'Aumento da meia-vida de cumarínicos; aumento de exantemas com aminopenicilinas'
      ]
    },
    orientacoesPaciente: [
      'Tome o comprimido sempre após uma refeição e com um copo cheio de água para evitar irritação gástrica.',
      'Beba bastante líquido ao longo do dia (ao menos 2 a 3 litros diários de água) para auxiliar os rins a eliminar o ácido úrico e evitar a formação de pedras.',
      'ATENÇÃO: Se surgirem manchas vermelhas na pele, coceira, febre ou dor de garganta, SUSPENDA O REMÉDIO IMEDIATAMENTE e procure o posto de saúde.',
      'Não pare de tomar este remédio se tiver uma nova dor gotosa sem orientação médica: nos primeiros meses podem ocorrer crises por mobilização do ácido úrico, devendo-se manter o analgésico prescrito.',
      'Evite o consumo de bebidas alcoólicas (especialmente cerveja) e o excesso de carne vermelha e frutos do mar.'
    ],
    receitaPadraoEsus: {
      quantidade: '60 comprimidos',
      posologia: 'Tomar 01 comprimido (100 mg) por via oral, uma vez ao dia, logo após o almoço, com bastante água. Titular conforme exames laboratoriais e retorno médico.'
    },
    formulacoes: [
      'Comprimido 100 mg — REMUME Tubarão (#12)',
      'Comprimido 300 mg — RENAME'
    ]
  },
  {
    id: 'codeina-30',
    nome: 'Fosfato de Codeína',
    ativo: 'codeina',
    classe: 'Analgésico opioide fraco / Agonista dos receptores opioides mu',
    concentracao: '30 mg',
    forma: 'Comprimido',
    via: 'Oral',
    remumeN: 145,
    doseMaxima: '240 mg/dia',
    indicacoes: [
      'Dor moderada aguda ou crônica (Degrau 2 da Escada Analgésica da OMS) refratária a analgésicos simples e AINEs',
      'Dor osteomuscular ou oncológica moderada em combinação sinérgica com paracetamol',
      'Tosse seca irritativa persistente e intratável em adultos (ação antitussígena central)'
    ],
    posologiaAdulto: '30 mg a cada 4 a 6 horas por via oral, conforme intensidade dolorosa. Se necessário, aumentar para 60 mg a cada 4 a 6 horas (dose máxima diária: 240 mg/dia). Em idosos ou debilitados, iniciar com 15 a 30 mg a cada 6 a 8 horas. Recomenda-se prescrever laxante profilático (ex.: lactulose) se o tratamento durar mais de 48 horas devido ao efeito constipante.',
    posologiaPediatrica: null,
    posologiaPorIndicacao: [
      {
        indicacao: 'Dor de intensidade moderada (Degrau 2 OMS)',
        posologia: '30 mg a 60 mg a cada 4 a 6 horas VO conforme dor. Comumente associada ao Paracetamol 500 mg para efeito sinérgico.',
        doseMaxima: '240 mg/dia',
        duracao: 'Uso restrito ao período álgico agudo (reavaliar em 5 a 7 dias)',
        fonte: 'Escada Analgésica da OMS'
      },
      {
        indicacao: 'Tosse seca irritativa refratária',
        posologia: '15 mg a 30 mg a cada 6 a 8 horas VO.',
        doseMaxima: '120 mg/dia',
        duracao: 'Até 3 a 5 dias',
        fonte: 'FTN / RENAME'
      }
    ],
    ajusteRenalHepatico: 'ClCr 10–50 mL/min: administrar 75% da dose padrão (intervalo de 6–8h); ClCr < 10 mL/min: administrar 50% da dose padrão (intervalo de 8–12h), monitorando sedação pelo risco de acúmulo de metabólitos ativos (morfina e codeína-6-glicuronídeo). Ajuste hepático: reduzir dose e aumentar intervalos; evitar em cirrose descompensada pelo risco de encefalopatia.',
    gestacaoLactacao: 'Categoria C (Categoria D se uso prolongado no 3º trimestre devido ao risco de síndrome de abstinência neonatal). Excretada no leite materno. CONTRAINDICADA durante a amamentação pelo risco de toxicidade grave/fatal por morfina no lactente caso a mãe seja metabolizadora ultrarrápida da CYP2D6.',
    contraindicacoes: [
      'Hipersensibilidade conhecida à codeína ou a qualquer derivado opioide',
      'Depressão respiratória aguda ou crônica grave, asma brônquica grave descompensada sem monitorização',
      'Obstrução gastrointestinal mecânica ou suspeita de íleo paralítico',
      'Crianças menores de 12 anos de idade para qualquer indicação clínica',
      'Menores de 18 anos submetidos a tonsilectomia e/ou adenoidectomia para tratamento de apneia obstrutiva do sono',
      'Mulheres em período de lactação / amamentação'
    ],
    contraindicacoesRelativas: [
      'Metabolizadores ultrarrápidos ou lentos da isoenzima CYP2D6',
      'Uso concomitante com benzodiazepínicos, sedativos, hipnóticos ou álcool (risco extremo de depressão respiratória fatal)',
      'Traumatismo cranioencefálico, lesão expansiva ou hipertensão intracraniana',
      'Histórico de dependência química ou abuso de substâncias psicoativas (Portaria 344/98 - Notificação de Receita B1)',
      'Hipotireoidismo descompensado, insuficiência adrenal e hiperplasia prostática benigna (risco de retenção urinária aguda)'
    ],
    efeitosAdversos: {
      muitoComuns: [
        'Constipação intestinal persistente (não desenvolve tolerância farmacológica)',
        'Sonolência, tontura e sedação'
      ],
      comuns: [
        'Náuseas e vômitos (especialmente no início da terapia)',
        'Boca seca e dispepsia',
        'Prurido e sudorese (por liberação periférica de histamina)',
        'Retenção urinária e hesitação miccional',
        'Confusão mental transitória e cefaleia'
      ],
      graves: [
        'Depressão respiratória potencialmente fatal (antídoto de emergência: Naloxona)',
        'Hipotensão postural acentuada, bradicardia e síncope',
        'Desenvolvimento de dependência física, tolerância e síndrome de abstinência após interrupção abrupta',
        'Reações anafilactoides e broncoespasmo grave'
      ]
    },
    efeitosEsperadosMonitoramento: [
      'Sedação fisiológica inicial e lentidão psicomotora (orientar cuidado com quedas e acidentes)'
    ],
    interacoes: {
      documentadas: [
        'Sedativos, benzodiazepínicos e álcool: potencialização sinérgica grave de depressão respiratória'
      ],
      potenciais: [
        'Inibidores da CYP2D6 podem reduzir a eficácia analgésica por bloqueio da bioativação'
      ]
    },
    orientacoesPaciente: [
      'Medicamento controlado: tome estritamente na dose e nos horários prescritos. Não aumente a dose por conta própria.',
      'Pode causar sonolência e reflexos lentos: evite dirigir veículos, operar maquinários ou realizar atividades perigosas durante o uso.',
      'É EXPRESSAMENTE PROIBIDO ingerir bebidas alcoólicas ou remédios calmantes junto com a codeína (risco de parada respiratória).',
      'Causa prisão de ventre frequente: beba bastante água, coma alimentos ricos em fibras e tome o laxante profilático se orientado pelo médico.',
      'Mantenha o medicamento guardado em local seguro e trancado, fora do alcance de crianças e de terceiros.'
    ],
    receitaPadraoEsus: {
      quantidade: '20 comprimidos (Notificação de Receita B1 / Branca 2 vias)',
      posologia: 'Tomar 01 comprimido (30 mg) por via oral, a cada 6 horas, se dor moderada persistente. Tomar com água. Uso restrito ao período doloroso agudo (reavaliar em até 5 a 7 dias).'
    },
    formulacoes: [
      'Comprimido 30 mg — REMUME Tubarão (#145)',
      'Solução oral 3 mg/mL, Comprimidos 30 mg e 60 mg, Solução injetável 30 mg/mL — RENAME'
    ]
  },
  {
    id: 'nimesulida-100',
    nome: 'Nimesulida',
    ativo: 'nimesulida',
    classe: 'Anti-inflamatório não esteroidal (AINE) inibidor preferencial de COX-2',
    concentracao: '100 mg',
    forma: 'Comprimido',
    via: 'Oral',
    remumeN: 96,
    doseMaxima: '200 mg/dia',
    indicacoes: [
      'Tratamento de curta duração (máximo 5 a 7 dias) de dor inflamatória aguda',
      'Exacerbações agudas de osteoartrite, lombalgias mecânicas e bursites/tendinites',
      'Odontalgias inflamatórias agudas e pós-procedimentos odontológicos',
      'Coadjuvante anti-inflamatório em afecções de vias aéreas superiores (sinusites agudas, otites e faringites)',
      'Dismenorreia primária aguda'
    ],
    posologiaAdulto: '100 mg por via oral, de 12 em 12 horas, obrigatoriamente após as refeições. Dose máxima diária: 200 mg/dia. O tempo total de tratamento deve ser o menor possível para atingir o objetivo clínico, NUNCA ultrapassando 5 a 7 dias consecutivos, pelo risco bem estabelecido de hepatite medicamentosa aguda grave.',
    posologiaPediatrica: null,
    posologiaPorIndicacao: [
      {
        indicacao: 'Dor inflamatória aguda / Odontalgia / Dismenorreia',
        posologia: '100 mg por via oral, de 12 em 12 horas, após as refeições.',
        doseMaxima: '200 mg/dia',
        duracao: '3 a 5 dias (máximo absoluto de 7 dias)',
        fonte: 'Alertas ANVISA / Farmacovigilância'
      },
      {
        indicacao: 'Osteoartrite e lombalgia aguda',
        posologia: '100 mg por via oral, de 12 em 12 horas.',
        doseMaxima: '200 mg/dia',
        duracao: 'Curto período (suspender tão logo haja alívio)',
        fonte: 'FTN / RENAME'
      }
    ],
    ajusteRenalHepatico: 'ClCr 30–80 mL/min: não é necessário ajuste de dose, mas monitorar função renal e pressão arterial; ClCr < 30 mL/min: CONTRAINDICADA. Ajuste hepático: CONTRAINDICADA em qualquer grau de disfunção hepática ou em pacientes com histórico prévio de lesão hepática induzida por nimesulida.',
    gestacaoLactacao: 'Categoria C no 1º e 2º trimestres; Categoria D no 3º trimestre (CONTRAINDICADA no 3º trimestre devido ao risco de fechamento prematuro do canal arterial fetal, hipertensão pulmonar persistente neonatal, insuficiência renal fetal com oligo-hidrâmnio e atonia uterina pós-parto). Não recomendada durante a amamentação.',
    contraindicacoes: [
      'Histórico de reações hepatotóxicas, icterícia ou lesão hepática por nimesulida',
      'Insuficiência hepática aguda ou crônica de qualquer etiologia',
      'Úlcera péptica ativa, histórico de hemorragia gastrointestinal recorrente ou perfuração por AINE',
      'Insuficiência renal grave (ClCr < 30 mL/min) e insuficiência cardíaca grave descompensada',
      'Terceiro trimestre de gravidez e período de amamentação',
      'Crianças menores de 12 anos de idade',
      'Suspeita ou confirmação de Dengue e outras arboviroses hemorrágicas',
      'Tríade da aspirina (asma, pólipos nasais e broncoespasmo grave a AAS ou AINEs)'
    ],
    contraindicacoesRelativas: [
      'Uso concomitante com outras substâncias hepatotóxicas ou consumo frequente de álcool',
      'Idosos e hipertensos descompensados (risco aumentado de retenção hidrossalina e descontrole pressórico)',
      'Uso concomitante de anticoagulantes, antiagregantes plaquetários ou corticoides (risco acentuado de hemorragia digestiva)',
      'O perigo do "Triple Whammy": nimesulida + IECA/BRA + diurético (precipita lesão renal aguda hemodinâmica)'
    ],
    efeitosAdversos: {
      muitoComuns: [
        'Desconforto epigástrico, náuseas e dispepsia leve pós-prandial'
      ],
      comuns: [
        'Diarreia ou constipação intestinal',
        'Elevação assintomática de transaminases hepáticas (TGO/TGP)',
        'Prurido cutâneo, exantema e eritema leve',
        'Edema periférico discreto e tontura'
      ],
      graves: [
        'Hepatite tóxica aguda, icterícia colestática e falência hepática fulminante',
        'Hemorragia digestiva alta, melena e perfuração de úlcera péptica',
        'Lesão renal aguda (nefrite intersticial imunoalérgica e necrose papilar renal)',
        'Síndrome de Stevens-Johnson (SJS) e Necrólise Epidérmica Tóxica (NET)',
        'Broncoespasmo agudo e anafilaxia'
      ]
    },
    efeitosEsperadosMonitoramento: [
      'Desconforto gástrico leve pós-prandial (administrar sempre após as refeições para atenuar irritação direta)'
    ],
    interacoes: {
      documentadas: [
        'AINE + IECA/BRA + Diurético: precipitação de lesão renal aguda por hipoperfusão do glomérulo'
      ],
      potenciais: [
        'Potencialização do risco de sangramento com antiagregantes e anticoagulantes'
      ]
    },
    orientacoesPaciente: [
      'Tome o comprimido sempre após as refeições para proteger a mucosa do estômago.',
      'Use pelo menor tempo possível: o tratamento NÃO DEVE passar de 5 a 7 dias seguidos.',
      'É PROIBIDO consumir bebidas alcoólicas enquanto estiver usando nimesulida (sobrecarga e risco de lesão grave no fígado).',
      'Suspenda IMEDIATAMENTE o remédio e procure a UBS se notar: pele ou olhos amarelados, urina escura como refrigerante de cola, cansaço extremo, fezes pretas como piche ou dor intensa no estômago.',
      'Não associe com outros anti-inflamatórios (como diclofenaco, ibuprofeno ou cetoprofeno).'
    ],
    receitaPadraoEsus: {
      quantidade: '10 comprimidos',
      posologia: 'Tomar 01 comprimido (100 mg) por via oral, de 12 em 12 horas, logo após as refeições, por no máximo 5 dias.'
    },
    formulacoes: [
      'Comprimido 100 mg — REMUME Tubarão (#96)'
    ]
  }
];
