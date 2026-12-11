/**
 * data/matriz-cobertura-aps.js
 * Matriz de Cobertura da Atenção Primária à Saúde (APS / UBS) — Versão 2.0 (Sessão 9)
 *
 * Mapeamento exaustivo entre o Compêndio Clínico (fisiopatologia e classes farmacológicas),
 * os Protocolos Estruturados da APS (condutas e posologias beira-leito) e as diretrizes oficiais.
 *
 * Prioridades:
 * - P1: Alta prevalência / alto risco com PCDT ou diretriz MS forte estabelecida.
 * - P2: Prevalência moderada com alta demanda ambulatorial na UBS/ESF.
 * - P3: Condições especializadas ou de baixa complexidade com seguimento compartilhado na APS.
 */

export const LINHAS_CUIDADO_APS = [
  'Cardiovascular e Metabólicas',
  'Respiratório e Alergia',
  'Gastrointestinal e Parasitoses',
  'Infecciosas e Vigilância em Saúde',
  'Saúde da Mulher e Planejamento Reprodutivo',
  'Pré-natal, Puerpério e Aleitamento',
  'Saúde da Criança e Adolescente (Puericultura)',
  'Saúde Mental e Uso de Substâncias',
  'Musculoesquelético e Dor Crônica',
  'Renal e Doenças do Idoso',
  'Urgências e Sinais de Alarme na APS'
];

export const MATRIZ_COBERTURA_APS = [
  /* ======================================================================
     1. CARDIOVASCULAR E METABÓLICAS
  ====================================================================== */
  {
    id: 'has',
    linhaCuidado: 'Cardiovascular e Metabólicas',
    condicao: 'Hipertensão Arterial Sistêmica (HAS)',
    ciap2: 'K86 / K87',
    cid10: 'I10',
    existeCompendio: true,
    idCompendio: 'has',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'has',
    tipoRelacao: '1:1 Direta',
    prioridade: 'P1',
    fonteOficial: 'Diretriz Brasileira de Hipertensão Arterial (SBH/SBC/SBN 2020) & Caderno AB 37 (MS)',
    anoFonte: 2020,
    urlFonte: 'https://abrir.link/diretriz-has-2020',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'dm2',
    linhaCuidado: 'Cardiovascular e Metabólicas',
    condicao: 'Diabetes Mellitus Tipo 2',
    ciap2: 'T90',
    cid10: 'E11',
    existeCompendio: true,
    idCompendio: 'dm2',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'dm2',
    tipoRelacao: '1:1 Direta',
    prioridade: 'P1',
    fonteOficial: 'Diretrizes da Sociedade Brasileira de Diabetes (SBD 2023–2024) & PCDT DM2 (MS)',
    anoFonte: 2023,
    urlFonte: 'https://diretriz.diabetes.org.br',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'dislipidemia',
    linhaCuidado: 'Cardiovascular e Metabólicas',
    condicao: 'Dislipidemia e Risco Cardiovascular Global',
    ciap2: 'T93',
    cid10: 'E78',
    existeCompendio: true,
    idCompendio: 'dislipidemia',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'dislipidemia',
    tipoRelacao: '1:1 Direta',
    prioridade: 'P1',
    fonteOficial: 'Diretriz Brasileira de Dislipidemias e Prevenção da Aterosclerose (SBC 2017/2020)',
    anoFonte: 2020,
    urlFonte: 'https://abrir.link/sbc-dislipidemia-2020',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'fibrilacao-atrial',
    linhaCuidado: 'Cardiovascular e Metabólicas',
    condicao: 'Fibrilação Atrial e Anticoagulação Oral na APS',
    ciap2: 'K78',
    cid10: 'I48',
    existeCompendio: true,
    idCompendio: 'fa-arritmia',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'fibrilacao-atrial',
    tipoRelacao: 'Equivalente (fa-arritmia no compêndio)',
    prioridade: 'P1',
    fonteOficial: 'Diretrizes Brasileiras de Fibrilação Atrial (SBC 2016/2020)',
    anoFonte: 2020,
    urlFonte: 'https://abrir.link/sbc-fa-2020',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'obesidade',
    linhaCuidado: 'Cardiovascular e Metabólicas',
    condicao: 'Obesidade e Sobrepeso no Adulto',
    ciap2: 'T82 / T83',
    cid10: 'E66',
    existeCompendio: true,
    idCompendio: 'obesidade',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna na APS',
    prioridade: 'P2',
    fonteOficial: 'Manual de Atenção às Pessoas com Sobrepeso e Obesidade no SUS (MS 2022) & ABESO 2021',
    anoFonte: 2022,
    urlFonte: 'https://bvsms.saude.gov.br/bvs/publicacoes/manual_atencao_sobrepeso_obesidade_sus.pdf',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Definir abordagem não farmacológica na eMulti', 'Critérios de encaminhamento para cirurgia bariátrica']
  },

  /* ======================================================================
     2. RESPIRATÓRIO E ALERGIA
  ====================================================================== */
  {
    id: 'asma',
    linhaCuidado: 'Respiratório e Alergia',
    condicao: 'Asma na Atenção Primária',
    ciap2: 'R96',
    cid10: 'J45',
    existeCompendio: true,
    idCompendio: 'asma',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'asma-dpoc',
    tipoRelacao: 'Junção Sindrômica (asma-dpoc)',
    prioridade: 'P1',
    fonteOficial: 'GINA 2023 & Protocolo de Manejo da Asma na APS (MS 2022)',
    anoFonte: 2023,
    urlFonte: 'https://ginasthma.org',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'dpoc',
    linhaCuidado: 'Respiratório e Alergia',
    condicao: 'Doença Pulmonar Obstrutiva Crônica (DPOC)',
    ciap2: 'R95',
    cid10: 'J44',
    existeCompendio: true,
    idCompendio: 'dpoc',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'asma-dpoc',
    tipoRelacao: 'Junção Sindrômica (asma-dpoc)',
    prioridade: 'P1',
    fonteOficial: 'GOLD Report 2023 & PCDT DPOC (MS 2021)',
    anoFonte: 2023,
    urlFonte: 'https://goldcopd.org',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'rinite-alergica',
    linhaCuidado: 'Respiratório e Alergia',
    condicao: 'Rinite Alérgica e Rinoconjuntivite',
    ciap2: 'R97',
    cid10: 'J30',
    existeCompendio: true,
    idCompendio: 'rinite',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna na APS',
    prioridade: 'P2',
    fonteOficial: 'Diretriz Brasileira de Rinite Alérgica (ASBAI 2022)',
    anoFonte: 2022,
    urlFonte: 'https://asbai.org.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Esquema com corticoide nasal (beclometasona) e anti-histamínico de 2ª geração']
  },
  {
    id: 'pac',
    linhaCuidado: 'Respiratório e Alergia',
    condicao: 'Pneumonia Adquirida na Comunidade (PAC Ambulatorial)',
    ciap2: 'R81',
    cid10: 'J18',
    existeCompendio: true,
    idCompendio: 'pneumonia',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Presente no compêndio e na Calculadora CURB-65; falta protocolo clínico formal',
    prioridade: 'P1',
    fonteOficial: 'Diretrizes Brasileiras de Pneumonia Adquirida na Comunidade (SBPT 2018/2022)',
    anoFonte: 2022,
    urlFonte: 'https://sbpt.org.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Formalizar ficha de protocolo clínico conectada ao CURB-65 com Amoxicilina 500 mg']
  },

  /* ======================================================================
     3. GASTROINTESTINAL E PARASITOSES
  ====================================================================== */
  {
    id: 'gastrite-drge',
    linhaCuidado: 'Gastrointestinal e Parasitoses',
    condicao: 'Gastrite, Dispepsia Funcional e DRGE',
    ciap2: 'D84 / D87',
    cid10: 'K21 / K29',
    existeCompendio: true,
    idCompendio: 'drge-ulcera',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'gastrite-drge',
    tipoRelacao: 'Junção Sindrômica (drge-ulcera e dispepsia-funcional no compêndio)',
    prioridade: 'P1',
    fonteOficial: 'Consenso Brasileiro de DRGE e Diretriz de Dispepsia (FBG 2020)',
    anoFonte: 2020,
    urlFonte: 'https://fbg.org.br',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'parasitoses',
    linhaCuidado: 'Gastrointestinal e Parasitoses',
    condicao: 'Parasitoses Intestinais e Verminoses',
    ciap2: 'D96',
    cid10: 'B82.9',
    existeCompendio: true,
    idCompendio: 'parasitoses',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'parasitoses',
    tipoRelacao: '1:1 Direta',
    prioridade: 'P2',
    fonteOficial: 'Guia de Vigilância em Saúde (Ministério da Saúde 2022) & PCDT Parasitoses',
    anoFonte: 2022,
    urlFonte: 'https://bvsms.saude.gov.br',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'diarreia-aguda',
    linhaCuidado: 'Gastrointestinal e Parasitoses',
    condicao: 'Diarreia Aguda e Terapia de Reidratação Oral (TRO)',
    ciap2: 'D73',
    cid10: 'A09',
    existeCompendio: true,
    idCompendio: 'diarreia',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna na APS',
    prioridade: 'P1',
    fonteOficial: 'Manejo da Diarreia Aguda e Desidratação — Planos A, B e C (Ministério da Saúde)',
    anoFonte: 2021,
    urlFonte: 'https://bvsms.saude.gov.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Regras dos Planos A e B com SRO e sulfato de zinco pediátrico']
  },

  /* ======================================================================
     4. INFECCIOSAS E VIGILÂNCIA EM SAÚDE
  ====================================================================== */
  {
    id: 'itu',
    linhaCuidado: 'Infecciosas e Vigilância em Saúde',
    condicao: 'Infecção do Trato Urinário (Cistite e Pielonefrite Leve)',
    ciap2: 'U71 / U70',
    cid10: 'N39.0 / N10',
    existeCompendio: true,
    idCompendio: 'itu',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'itu',
    tipoRelacao: '1:1 Direta',
    prioridade: 'P1',
    fonteOficial: 'Diretrizes de ITU na Atenção Básica (Febrasgo 2021 & SBU 2020)',
    anoFonte: 2021,
    urlFonte: 'https://febrasgo.org.br',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'ist',
    linhaCuidado: 'Infecciosas e Vigilância em Saúde',
    condicao: 'Infecções Sexualmente Transmissíveis (Sífilis, Gonorreia, Clamídia, Tricomoníase)',
    ciap2: 'X70 / Y70 / X72',
    cid10: 'A53 / A54 / A56',
    existeCompendio: true,
    idCompendio: 'ist',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'ist',
    tipoRelacao: '1:1 Direta',
    prioridade: 'P1',
    fonteOficial: 'PCDT Atenção Integral às Pessoas com IST (Ministério da Saúde 2022)',
    anoFonte: 2022,
    urlFonte: 'https://bvsms.saude.gov.br/pcdt-ist-2022',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'dengue',
    linhaCuidado: 'Infecciosas e Vigilância em Saúde',
    condicao: 'Dengue: Manejo Clínico e Estadiamento (Grupos A e B)',
    ciap2: 'A77',
    cid10: 'A90',
    existeCompendio: true,
    idCompendio: 'dengue',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna Crítica na APS',
    prioridade: 'P1',
    fonteOficial: 'Dengue: Diagnóstico e Manejo Clínico — Adulto e Criança (Ministério da Saúde 2024, 6ª ed.)',
    anoFonte: 2024,
    urlFonte: 'https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/dengue/dengue-diagnostico-e-manejo-clinico-adulto-e-crianca-6a-ed.pdf',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Critérios de classificação de risco (Grupo A, B, C, D)', 'Cálculo de hidratação oral 60 mL/kg/dia']
  },
  {
    id: 'tuberculose',
    linhaCuidado: 'Infecciosas e Vigilância em Saúde',
    condicao: 'Tuberculose na Atenção Primária (Busca Ativa e Tratamento RIPE)',
    ciap2: 'A70',
    cid10: 'A15',
    existeCompendio: true,
    idCompendio: 'tuberculose',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna na APS',
    prioridade: 'P1',
    fonteOficial: 'Manual de Recomendações para o Controle da Tuberculose no Brasil (Ministério da Saúde 2019/2022)',
    anoFonte: 2022,
    urlFonte: 'https://bvsms.saude.gov.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Esquema RIPE 2RHZE/4RH', 'Manejo do Tratamento Diretamente Observado (TDO)']
  },
  {
    id: 'hanseniase',
    linhaCuidado: 'Infecciosas e Vigilância em Saúde',
    condicao: 'Hanseníase: Diagnóstico e Poliquimioterapia Única (PQT-U)',
    ciap2: 'A78',
    cid10: 'A30',
    existeCompendio: true,
    idCompendio: 'hanseniase',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna na APS',
    prioridade: 'P2',
    fonteOficial: 'Diretrizes para Vigilância, Atenção e Eliminação da Hanseníase (Ministério da Saúde 2022)',
    anoFonte: 2022,
    urlFonte: 'https://bvsms.saude.gov.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['PQT-PB vs PQT-MB', 'Manejo de neurites e reações hansênicas']
  },
  {
    id: 'escabiose-pediculose',
    linhaCuidado: 'Infecciosas e Vigilância em Saúde',
    condicao: 'Escabiose e Pediculose',
    ciap2: 'S72 / S73',
    cid10: 'B86 / B85',
    existeCompendio: true,
    idCompendio: 'escabiose',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna na APS',
    prioridade: 'P2',
    fonteOficial: 'Consenso da Sociedade Brasileira de Dermatologia (SBD 2021)',
    anoFonte: 2021,
    urlFonte: 'https://sbd.org.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Permetrina 5% tópica e Ivermectina oral com tratamento simultâneo de contactantes']
  },

  /* ======================================================================
     5. SAÚDE DA MULHER E PLANEJAMENTO REPRODUTIVO
  ====================================================================== */
  {
    id: 'planejamento-reprodutivo',
    linhaCuidado: 'Saúde da Mulher e Planejamento Reprodutivo',
    condicao: 'Planejamento Reprodutivo e Contracepção na APS',
    ciap2: 'W11 / W12',
    cid10: 'Z30',
    existeCompendio: true,
    idCompendio: 'contracepcao',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna Crítica na APS',
    prioridade: 'P1',
    fonteOficial: 'Critérios Médicos de Elegibilidade para Uso de Métodos Anticoncepcionais (OMS 2015 / FEBRASGO 2020)',
    anoFonte: 2020,
    urlFonte: 'https://febrasgo.org.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Contraceptivos orais combinados vs progestágenos', 'Injetáveis mensal e trimestral', 'DIU de cobre']
  },
  {
    id: 'vulvovaginites',
    linhaCuidado: 'Saúde da Mulher e Planejamento Reprodutivo',
    condicao: 'Vulvovaginites: Vaginose Bacteriana e Candidíase Vulvovaginal',
    ciap2: 'X84',
    cid10: 'N76',
    existeCompendio: true,
    idCompendio: 'vaginose',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna na APS',
    prioridade: 'P1',
    fonteOficial: 'Protocolo de Vulvovaginites da FEBRASGO (2021) & PCDT-IST (MS 2022)',
    anoFonte: 2022,
    urlFonte: 'https://febrasgo.org.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Critérios de Amsel para vaginose', 'Esquema de Metronidazol gel/VO e Miconazol/Fluconazol']
  },
  {
    id: 'climaterio',
    linhaCuidado: 'Saúde da Mulher e Planejamento Reprodutivo',
    condicao: 'Climatério e Terapia Hormonal da Menopausa na APS',
    ciap2: 'X11',
    cid10: 'N95.1',
    existeCompendio: true,
    idCompendio: 'climaterio',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna na APS',
    prioridade: 'P2',
    fonteOficial: 'Manual de Atenção à Mulher no Climatério/Menopausa (Ministério da Saúde / SOBRAC 2022)',
    anoFonte: 2022,
    urlFonte: 'https://sobrac.org.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Indicações e contraindicações de THM', 'Alternativas não hormonais (ISRS)']
  },

  /* ======================================================================
     6. PRÉ-NATAL, PUERPÉRIO E ALEITAMENTO
  ====================================================================== */
  {
    id: 'pre-natal-baixo-risco',
    linhaCuidado: 'Pré-natal, Puerpério e Aleitamento',
    condicao: 'Pré-Natal de Baixo Risco na Atenção Primária',
    ciap2: 'W78',
    cid10: 'Z34',
    existeCompendio: true,
    idCompendio: 'gestacao',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna Crítica na APS',
    prioridade: 'P1',
    fonteOficial: 'Caderno de Atenção Básica 32: Atenção ao Pré-Natal de Baixo Risco (MS 2013) & Linha de Cuidado Materno-Infantil (SES/SC 2022)',
    anoFonte: 2022,
    urlFonte: 'https://www.saude.sc.gov.br/index.php/pt/atencao-primaria-a-saude/linhas-de-cuidado/linha-de-cuidado-materno-infantil',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Rotina de exames laboratoriais por trimestre', 'Suplementação universal de ácido fólico e sulfato ferroso', 'Vacinação da gestante (dTpa, Hepatite B, Influenza)']
  },
  {
    id: 'puerperio-amamentacao',
    linhaCuidado: 'Pré-natal, Puerpério e Aleitamento',
    condicao: 'Puerpério e Manejo Clínico da Amamentação (Mastite e Fissuras)',
    ciap2: 'W19 / W96',
    cid10: 'Z39 / N61',
    existeCompendio: true,
    idCompendio: 'mastite',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna na APS',
    prioridade: 'P1',
    fonteOficial: 'Guia Prático de Aleitamento Materno (SBP 2021) & CAB 32 (MS)',
    anoFonte: 2021,
    urlFonte: 'https://sbp.com.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Manejo da pega correta e ordenha', 'Tratamento de mastite com Cefalexina mantendo a amamentação']
  },

  /* ======================================================================
     7. SAÚDE DA CRIANÇA E ADOLESCENTE (PUERICULTURA)
  ====================================================================== */
  {
    id: 'puericultura-rotina',
    linhaCuidado: 'Saúde da Criança e Adolescente (Puericultura)',
    condicao: 'Puericultura: Calendário de Consultas e Suplementações Profiláticas',
    ciap2: 'A97 / A98',
    cid10: 'Z00.1',
    existeCompendio: false,
    idCompendio: null,
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna Crítica na APS',
    prioridade: 'P1',
    fonteOficial: 'Caderneta da Criança (MS 2023) & Guia de Suplementação Profilática de Ferro e Vitamina D (SBP 2021)',
    anoFonte: 2023,
    urlFonte: 'https://sbp.com.br/departamentos-cientificos/nutrologia',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Dose profilática de ferro a termo vs pré-termo', 'Suplementação de Vitamina D 400–600 UI']
  },
  {
    id: 'infeccoes-respiratorias-ped',
    linhaCuidado: 'Saúde da Criança e Adolescente (Puericultura)',
    condicao: 'Infecções de Vias Aéreas Superiores e Otite Média Aguda na Criança',
    ciap2: 'R74 / H71',
    cid10: 'J00 / H65',
    existeCompendio: true,
    idCompendio: 'iva-bacteriana',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Presente nas calculadoras pediátricas; falta protocolo clínico formal',
    prioridade: 'P1',
    fonteOficial: 'Documento Científico: Tratamento da Otite Média Aguda (SBP 2020)',
    anoFonte: 2020,
    urlFonte: 'https://sbp.com.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Critérios de amoxicilina 50 mg/kg/dia vs 90 mg/kg/dia', 'Analgesia e lavagem nasal']
  },

  /* ======================================================================
     8. SAÚDE MENTAL E USO DE SUBSTÂNCIAS
  ====================================================================== */
  {
    id: 'depressao-ansiedade',
    linhaCuidado: 'Saúde Mental e Uso de Substâncias',
    condicao: 'Depressão Unipolar e Transtorno de Ansiedade Generalizada (TAG)',
    ciap2: 'P76 / P74',
    cid10: 'F32 / F41.1',
    existeCompendio: true,
    idCompendio: 'depressao',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'saude-mental',
    tipoRelacao: 'Junção Sindrômica (depressao e ansiedade no compêndio)',
    prioridade: 'P1',
    fonteOficial: 'Manual de Intervenções para Transtornos Mentais — mhGAP (OMS 2018) & Linha de Cuidado RAPS (MS)',
    anoFonte: 2021,
    urlFonte: 'https://www.who.int/publications/i/item/9789241549790',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'tabagismo',
    linhaCuidado: 'Saúde Mental e Uso de Substâncias',
    condicao: 'Cessação do Tabagismo na Atenção Primária',
    ciap2: 'P17',
    cid10: 'F17.2',
    existeCompendio: true,
    idCompendio: 'tabagismo',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna Crítica na APS',
    prioridade: 'P1',
    fonteOficial: 'PCDT do Tabagismo (Ministério da Saúde / INCA 2020)',
    anoFonte: 2020,
    urlFonte: 'https://www.gov.br/inca/pt-br/assuntos/gestor-e-profissional-de-saude/programa-nacional-de-controle-do-tabagismo/tratamento',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Escore de Fagerström', 'Esquema de adesivo transdérmico de nicotina + goma + bupropiona']
  },
  {
    id: 'alcoolismo',
    linhaCuidado: 'Saúde Mental e Uso de Substâncias',
    condicao: 'Uso Nocivo e Dependência de Álcool na APS',
    ciap2: 'P15',
    cid10: 'F10',
    existeCompendio: true,
    idCompendio: 'dependencia-alcool',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna na APS',
    prioridade: 'P1',
    fonteOficial: 'Guia AUDIT e Manejo da Dependência de Substâncias (OMS / MS)',
    anoFonte: 2020,
    urlFonte: 'https://bvsms.saude.gov.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Questionário AUDIT', 'Profilaxia de Wernicke com tiamina antes da glicose', 'Manejo ambulatorial de abstinência leve com Diazepam']
  },

  /* ======================================================================
     9. MUSCULOESQUELÉTICO E DOR CRÔNICA
  ====================================================================== */
  {
    id: 'lombalgia-osteoartrite',
    linhaCuidado: 'Musculoesquelético e Dor Crônica',
    condicao: 'Lombalgia Mecânica Inespecífica e Osteoartrite de Grandes Articulações',
    ciap2: 'L03 / L90',
    cid10: 'M54.5 / M17',
    existeCompendio: true,
    idCompendio: 'osteoartrite-lombalgia',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'lombalgia-osteoartrite',
    tipoRelacao: '1:1 Equivalente (grafia invertida)',
    prioridade: 'P1',
    fonteOficial: 'Diretrizes de Manejo da Lombalgia e Osteoartrite (SBR 2020 & NICE 2022)',
    anoFonte: 2022,
    urlFonte: 'https://reumatologiasp.com.br',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'gota',
    linhaCuidado: 'Musculoesquelético e Dor Crônica',
    condicao: 'Gota e Hiperuricemia na APS',
    ciap2: 'T92',
    cid10: 'M10',
    existeCompendio: true,
    idCompendio: 'gota',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna na APS',
    prioridade: 'P2',
    fonteOficial: 'Consenso da Sociedade Brasileira de Reumatologia para o Diagnóstico e Tratamento da Gota (SBR 2021)',
    anoFonte: 2021,
    urlFonte: 'https://reumatologia.org.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Manejo da crise aguda (AINE/corticoide/colchicina)', 'Momento de introdução e titulação do Alopurinol']
  },

  /* ======================================================================
     10. RENAL E DOENÇAS DO IDOSO
  ====================================================================== */
  {
    id: 'hipotireoidismo',
    linhaCuidado: 'Renal e Doenças do Idoso',
    condicao: 'Hipotireoidismo Primário no Adulto e Idoso',
    ciap2: 'T86',
    cid10: 'E03.9',
    existeCompendio: true,
    idCompendio: 'hipotireoidismo',
    existeProtocoloUbs: true,
    idProtocoloUbs: 'hipotireoidismo',
    tipoRelacao: '1:1 Direta',
    prioridade: 'P1',
    fonteOficial: 'Consenso Brasileiro de Hipotireoidismo (SBEM 2021)',
    anoFonte: 2021,
    urlFonte: 'https://endocrino.org.br',
    statusRevisao: 'completa_revisada',
    pendenciasValidacao: []
  },
  {
    id: 'drc',
    linhaCuidado: 'Renal e Doenças do Idoso',
    condicao: 'Doença Renal Crônica: Diagnóstico, Estadiamento e Nefroproteção na APS',
    ciap2: 'U99',
    cid10: 'N18',
    existeCompendio: true,
    idCompendio: 'drc',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Presente no compêndio e na Calculadora CKD-EPI; falta protocolo clínico formal',
    prioridade: 'P1',
    fonteOficial: 'Diretriz Clínica de Doença Renal Crônica (KDIGO 2023 & SBN 2022)',
    anoFonte: 2023,
    urlFonte: 'https://kdigo.org',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Critérios de referência ao nefrologista (TFG < 30 ou RAC > 300 mg/g)', 'Ajuste de doses de hipoglicemiantes']
  },
  {
    id: 'polifarmacia-idoso',
    linhaCuidado: 'Renal e Doenças do Idoso',
    condicao: 'Polifarmácia e Desprescrição no Idoso Frágil',
    ciap2: 'A98',
    cid10: 'R54',
    existeCompendio: false,
    idCompendio: null,
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna Crítica na APS',
    prioridade: 'P2',
    fonteOficial: 'Critérios de Beers (AGS 2023) & Critérios STOPP/START versão 3 (2023)',
    anoFonte: 2023,
    urlFonte: 'https://geriatricscareonline.org',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Checklist de medicamentos de alto risco no idoso (benzodiazepínicos, anticolinérgicos, AINEs)']
  },

  /* ======================================================================
     11. URGÊNCIAS E SINAIS DE ALARME NA APS
  ====================================================================== */
  {
    id: 'urgencias-aps',
    linhaCuidado: 'Urgências e Sinais de Alarme na APS',
    condicao: 'Abordagem Inicial das Urgências e Estabilização Pré-Hospitalar na UBS',
    ciap2: 'A80',
    cid10: 'R57',
    existeCompendio: true,
    idCompendio: 'crise-hipertensiva',
    existeProtocoloUbs: false,
    idProtocoloUbs: null,
    tipoRelacao: 'Lacuna Estrutural na APS',
    prioridade: 'P1',
    fonteOficial: 'Manual de Acolhimento à Demanda Espontânea: Queixas mais Comuns (MS 2013, Caderno AB 28) & Protocolos SAMU 192',
    anoFonte: 2020,
    urlFonte: 'https://bvsms.saude.gov.br',
    statusRevisao: 'pendente_validacao',
    pendenciasValidacao: ['Critérios de acionamento imediato do SAMU', 'Medidas de suporte na sala de observação da UBS']
  }
];

export function obterMatrizPorLinhaCuidado(linha) {
  if (!linha) return MATRIZ_COBERTURA_APS;
  return MATRIZ_COBERTURA_APS.filter((item) => item.linhaCuidado === linha);
}

export function obterEstatisticasMatriz() {
  const total = MATRIZ_COBERTURA_APS.length;
  const comProtocoloUbs = MATRIZ_COBERTURA_APS.filter((i) => i.existeProtocoloUbs).length;
  const lacunasUbs = total - comProtocoloUbs;
  const p1 = MATRIZ_COBERTURA_APS.filter((i) => i.prioridade === 'P1').length;
  const p2 = MATRIZ_COBERTURA_APS.filter((i) => i.prioridade === 'P2').length;
  const p3 = MATRIZ_COBERTURA_APS.filter((i) => i.prioridade === 'P3').length;

  return {
    totalCondicoesMapeadas: total,
    protocolosUbsExistentes: comProtocoloUbs,
    lacunasParaExpansao: lacunasUbs,
    prioridadeP1: p1,
    prioridadeP2: p2,
    prioridadeP3: p3,
    percentualCoberturaAtual: Math.round((comProtocoloUbs / total) * 100)
  };
}

export default MATRIZ_COBERTURA_APS;