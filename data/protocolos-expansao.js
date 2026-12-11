/**
 * data/protocolos-expansao.js
 * Expansão dos Protocolos Clínicos da Atenção Primária à Saúde (APS / UBS) — Versão 2.0 (Sessão 10)
 *
 * Linhas de Cuidado Prioritárias (P1):
 * 1. Dengue: Diagnóstico, Estadiamento e Manejo Clínico (Grupos A e B)
 * 2. Pré-Natal de Risco Habitual na Atenção Primária
 * 3. Puericultura: Crescimento, Desenvolvimento e Profilaxias
 * 4. Planejamento Reprodutivo e Métodos Anticoncepcionais na APS
 * 5. Vulvovaginites: Vaginose Bacteriana, Candidíase e Tricomoníase
 * 6. Cessação do Tabagismo na APS
 * 7. Tuberculose na APS: Busca Ativa e Tratamento Diretamente Observado (TDO)
 * 8. Pneumonia Adquirida na Comunidade (PAC Ambulatorial no Adulto)
 */

export const PROTOCOLOS_EXPANSAO_APS = [
  {
    id: 'dengue',
    titulo: '13. Dengue: Diagnóstico, Estadiamento e Manejo Clínico na APS',
    categoria: 'Infecciosas / Vigilância em Saúde',
    ciap2: 'A77',
    cid10: 'A90',
    escopoPopulacao: 'Adultos e crianças com suspeita de dengue atendidos na UBS/ESF em áreas endêmicas ou durante surtos e epidemias sazonais.',
    criteriosDiagnosticos: 'Febre súbita (2 a 7 dias) associada a pelo menos dois: cefaleia/dor retro-orbitária, mialgias/artralgias, prostração intensa, exantema ou petéquias. Estadiar OBRIGATORIAMENTE em Grupos: Grupo A (sem sinais de alarme, sem comorbidades e prova do laço negativa); Grupo B (comorbidades, lactentes, idosos, gestantes ou prova do laço positiva, sem sinais de alarme); Grupos C e D (presença de sinais de alarme ou choque — emergência).',
    diagnosticoDiferencial: [
      'Chikungunya (artralgia intensa, poliarticular e simétrica incapacitante)',
      'Zika (exantema pruriginoso precoce com hiperemia conjuntival não purulenta)',
      'Gripe / COVID-19 (predomínio de sintomas respiratórios de vias aéreas)',
      'Leptospirose (sufusão conjuntival, mialgia intensa em panturrilhas, icterícia)',
      'Meningococcemia ou Sepse Bacteriana'
    ],
    examesIniciais: 'Grupo A: diagnóstico clínico, dispensa exames de rotina. Grupo B: Hemograma completo OBRIGATORIO (vigiar hemoconcentração e plaquetas < 100.000/mm³). Notificação compulsória imediata no SINAN.',
    examesNaoIndicados: 'Sorologia IgM antes do 6º dia de sintomas ou teste rápido NS1 após o 5º dia; nunca postergar a hidratação oral vigorosa enquanto aguarda resultados laboratoriais.',
    condutaNaoFarmacologica: [
      'Hidratação oral precoce e vigorosa: 60 mL/kg/dia para adultos (sendo 1/3 com SRO e 2/3 com água, sucos e água de coco).',
      'Repouso e uso contínuo de repelente individual durante a fase virêmica para quebrar a transmissão vetorial domiciliar.',
      'Alerta estrito ao paciente sobre o dia da queda da febre (dia 3 ao 6), momento em que ocorrem os sinais de alarme e extravasamento.'
    ],
    esquemasFarmacologicos: [
      {
        linha: '1ª Linha Analgesia / Antitérmico',
        medicamentoId: 'dipirona-500',
        esquema: '500 a 1.000 mg VO de 6/6h se febre ou dor intensa (máximo 4 g/dia)',
        duracao: 'Enquanto febril / sintomático'
      },
      {
        linha: '1ª Linha Alternativa (Dor / Febre)',
        medicamentoId: 'paracetamol-500',
        esquema: '500 a 750 mg VO de 6/6h se dor ou febre (máximo 3 g/dia em adultos; cautela hepática)',
        duracao: 'Enquanto febril / sintomático'
      },
      {
        linha: 'Suporte de Reidratação Oral (SRO)',
        medicamentoId: 'sais-reidratacao-oral',
        esquema: 'Diluir 1 envelope em 1 litro de água filtrada/fervida; consumir ao longo do dia intercalando com outros líquidos',
        duracao: 'Fase aguda (mínimo 48h afebril)'
      }
    ],
    sinaisAlarme: 'Dor abdominal intensa e contínua, vômitos persistentes, hipotensão postural / lipotimia, sangramento de mucosas, letargia ou irritabilidade, hepatomegalia dolorosa > 2 cm, aumento progressivo do hematócrito — TRANSFERÊNCIA IMEDIATA / SAMU 192 PARA HOSPITAL (Grupos C e D). NUNCA USAR AAS OU AINEs (risco hemorrágico e síndrome de Reye).',
    criteriosEncaminhamento: 'Presença de qualquer sinal de alarme, hipotensão, choque, gestantes com sangramento, pacientes com hematócrito hemoconcentrado ou comorbidades clínicas descompensadas.',
    prevencaoEducacao: [
      'Eliminação mecânica semanal de criadouros domésticos de Aedes aegypti.',
      'Orientação familiar de que a melhora da febre NÃO significa fim da doença, exigindo atenção máxima a dor de barriga e tontura.'
    ],
    seguimento: 'Grupo A: reavaliação obrigatória na UBS no dia do declínio da febre ou se houver piora; Grupo B: retorno DIÁRIO na UBS até 48 horas após a defervescência para checagem de hemograma.',
    rastreabilidade: {
      fonteOficial: 'Dengue: Diagnóstico e Manejo Clínico — Adulto e Criança (Ministério da Saúde, 6ª ed., 2024)',
      ano: 2024,
      versao: '6ª Edição',
      revisadoEm: '2026-12-10',
      revisadoPor: 'Comitê Clínico APS',
      statusRevisao: 'completa_revisada',
      urlFonte: 'https://www.gov.br/saude/pt-br/centrais-de-conteudo/publicacoes/svsa/dengue'
    }
  },
  {
    id: 'pre-natal-baixo-risco',
    titulo: '14. Pré-Natal de Risco Habitual na Atenção Primária',
    categoria: 'Saúde da Mulher / Obstetrícia',
    ciap2: 'W78',
    cid10: 'Z34',
    escopoPopulacao: 'Gestantes hígidas sem intercorrências clínicas ou obstétricas graves, acompanhadas longitudinalmente pela equipe de ESF na APS.',
    criteriosDiagnosticos: 'Atraso menstrual associado a Teste Rápido de Gravidez (TIG urinário) ou beta-hCG sérico reagente. Início ideal da captação e cadastro no pré-natal até a 12ª semana gestacional.',
    diagnosticoDiferencial: [
      'Gravidez ectópica (dor pélvica aguda unilateral e sangramento no 1º tri)',
      'Doença trofoblástica gestacional / Mola hidatiforme',
      'Ameaça de abortamento precoce'
    ],
    examesIniciais: '1º Trimestre: Tipagem sanguínea e fator Rh (Coombs indireto se Rh negativo), Hemograma completo, Glicemia de jejum, Testes rápidos de Sífilis, HIV, Hepatite B (HBsAg), Toxoplasmose (IgM e IgG), EAS e Urocultura com antibiograma, Citopatológico de colo uterino (se indicado) e Ultrassonografia obstétrica precoce (11–14 semanas). Repetir no 2º e 3º trimestres conforme rotina do MS.',
    examesNaoIndicados: 'Ultrassonografias obstétricas seriadas sem indicação clínica; dosagens hormonais repetidas de progesterona ou repetição desnecessária de sorologias comprovadamente imunes.',
    condutaNaoFarmacologica: [
      'Alimentação balanceada fracionada rica em folato e ferro biodisponível.',
      'Atividade física aeróbica de intensidade moderada (caminhada, hidroginástica) se sem contraindicações obstétricas.',
      'Cessação total do tabagismo, etilismo e substâncias psicoativas.',
      'Vacinação da gestante: dTpa (a partir da 20ª semana), Hepatite B e Influenza sazonal.'
    ],
    esquemasFarmacologicos: [
      {
        linha: '1ª Linha Profilaxia de DTN (1º Trimestre)',
        medicamentoId: 'acido-folico-5',
        esquema: '5 mg/dia VO (ou 0,4 a 1 mg/dia) da preconcepção até o final da 12ª semana de gestação',
        duracao: 'Até 12ª semana'
      },
      {
        linha: '1ª Linha Suplementação Universal de Ferro',
        medicamentoId: 'sulfato-ferroso-40',
        esquema: '40 mg de ferro elementar (1 cp de sulfato ferroso 200 mg) VO 1x/dia em jejum a partir da 20ª semana',
        duracao: 'Até o 3º mês pós-parto'
      },
      {
        linha: 'Profilaxia de Pré-Eclâmpsia em Alto Risco Clínico',
        medicamentoId: 'aas-100',
        esquema: '100 mg VO à noite a partir da 12ª semana até a 36ª semana se risco elevado de pré-eclâmpsia',
        duracao: '12ª à 36ª semana'
      },
      {
        linha: 'Suplementação de Cálcio (Baixa Ingesta Láctea)',
        medicamentoId: 'carbonato-calcio-500',
        esquema: '500 a 1.000 mg de cálcio elementar VO ao dia se ingesta dietética deficiente',
        duracao: 'Uso contínuo'
      }
    ],
    sinaisAlarme: 'Cefaleia intensa súbita com escotomas cintilantes e dor epigástrica em barra (iminência de eclâmpsia), sangramento vaginal em qualquer idade gestacional, perda súbita de líquido amniótico, febre alta, contrações rítmicas antes de 37 semanas ou ausência de movimentos fetais (> 28 semanas) — ENCAMINHAMENTO IMEDIATO PARA MATERNIDADE.',
    criteriosEncaminhamento: 'Aparecimento de critérios de alto risco: PA >= 140x90 mmHg confirmada, proteinúria de fita >= 1+, glicemia de jejum >= 92 mg/dL (diabetes gestacional), gemelaridade, aloimunização Rh ou restrição de crescimento fetal.',
    prevencaoEducacao: [
      'Orientação sobre aleitamento materno exclusivo e preparo para o parto.',
      'Reconhecimento dos sinais de trabalho de parto verdadeiro versus contrações de treinamento (Braxton-Hicks).'
    ],
    seguimento: 'Mínimo de 6 consultas de pré-natal (ideal mensal até 28ª sem, quinzenal de 28 a 36 sem, e semanal até o parto). Consulta puerperal obrigatória até o 7º dia pós-parto.',
    rastreabilidade: {
      fonteOficial: 'Cadernos de Atenção Básica nº 32: Atenção ao Pré-Natal de Baixo Risco (Ministério da Saúde) & Linha de Cuidado Materno-Infantil (SES-SC 2022)',
      ano: 2022,
      versao: 'PCDT / Linha de Cuidado',
      revisadoEm: '2026-12-10',
      revisadoPor: 'Comitê Clínico APS',
      statusRevisao: 'completa_revisada',
      urlFonte: 'https://bvsms.saude.gov.br'
    }
  },
  {
    id: 'puericultura-rotina',
    titulo: '15. Puericultura: Crescimento, Desenvolvimento e Profilaxias',
    categoria: 'Saúde da Criança e Adolescente',
    ciap2: 'A97 / A98',
    cid10: 'Z00.1',
    escopoPopulacao: 'Crianças de 0 a 2 anos atendidas na rede de atenção básica para vigilância do desenvolvimento neuropsicomotor, crescimento pondero-estatural e imunizações.',
    criteriosDiagnosticos: 'Avaliação clínica integral periódica apoiada nas curvas de crescimento da OMS (Peso/Idade, Estatura/Idade, IMC/Idade e Perímetro Cefálico) e na tabela de marcos de desenvolvimento da Caderneta da Criança.',
    diagnosticoDiferencial: [
      'Atraso global do desenvolvimento neuropsicomotor',
      'Desnutrição energético-proteica primária',
      'Falha de crescimento orgânica (doença celíaca, cardiopatia congênita, fibrose cística)',
      'Hipotireoidismo congênito'
    ],
    examesIniciais: 'Triagem Neonatal Biológica (Teste do Pezinho do 3º ao 5º dia de vida), Teste do Olhinho (reflexo vermelho), Teste da Orelhinha (EOA), Teste do Coraçãozinho e Teste da Linguinha. Não solicitar exames laboratoriais em lactente hígido assintomático sem fatores de risco.',
    examesNaoIndicados: 'Exames laboratoriais invasivos, dosagens de cálcio sérico ou radiografias de rotina em crianças que crescem e ganham peso adequadamente.',
    condutaNaoFarmacologica: [
      'Aleitamento materno exclusivo até os 6 meses e continuado até 2 anos ou mais.',
      'Introdução alimentar saudável a partir dos 6 meses sem açúcar e sem alimentos ultraprocessados.',
      'Estímulo motor e cognitivo através de leitura responsiva; banir telas antes dos 2 anos.',
      'Vacinação em dia conforme o Calendário Nacional de Imunização do PNI.'
    ],
    esquemasFarmacologicos: [
      {
        linha: '1ª Linha Suplementação de Vitamina D',
        medicamentoId: 'vitamina-d',
        esquema: '400 UI/dia VO no 1º ano de vida (a partir da 1ª semana); 600 UI/dia no 2º ano de vida',
        duracao: 'Até os 24 meses de idade'
      },
      {
        linha: '1ª Linha Profilaxia de Anemia Ferropriva (Termo AIG)',
        medicamentoId: 'sulfato-ferroso-gotas',
        esquema: '1 mg/kg/dia de ferro elementar VO a partir dos 3 meses de vida até os 24 meses (SBP 2021)',
        duracao: 'Dos 3 aos 24 meses'
      },
      {
        linha: 'Manejo da Diarreia Aguda (Plano A — Prevenção de Desidratação)',
        medicamentoId: 'sais-reidratacao-oral',
        esquema: 'Oferecer 50–100 mL (< 1 ano) ou 100–200 mL (1–10 anos) de SRO após cada evacuação líquida',
        duracao: 'Durante o episódio diarreico'
      },
      {
        linha: 'Zinco na Diarreia Aguda Infantil',
        medicamentoId: 'sulfato-zinco',
        esquema: '10 mg/dia (< 6 meses) ou 20 mg/dia (> 6 meses) VO por 10 a 14 dias para redução da duração e recorrência',
        duracao: '10 a 14 dias'
      }
    ],
    sinaisAlarme: 'Estagnação ou perda ponderal em duas consultas consecutivas, perda de marcos do desenvolvimento previamente adquiridos, choro sem lágrimas com fontanela deprimida e letargia (desidratação grave), recusa alimentar persistente e vômitos biliosos incoercíveis.',
    criteriosEncaminhamento: 'Atraso em múltiplos marcos do desenvolvimento neuromotor (encaminhar ao neuropediatra / CER), microcefalia, macrocefalia progressiva, suspeita de cardiopatia ou desnutrição grave refratária.',
    prevencaoEducacao: [
      'Prevenção de acidentes domésticos (dormir de barriga para cima contra morte súbita, transporte em bebê conforto no carro).',
      'Higiene bucal e estímulo à dentição precoce.'
    ],
    seguimento: 'Calendário de consultas: 1ª semana, 1 mês, 2 meses, 4 meses, 6 meses, 9 meses, 12 meses, 18 meses e 24 meses.',
    rastreabilidade: {
      fonteOficial: 'Caderneta da Criança (Ministério da Saúde 2023) & Guia de Suplementação Profilática de Ferro e Vitamina D (SBP 2021)',
      ano: 2023,
      versao: 'Diretriz SBP / MS',
      revisadoEm: '2026-12-10',
      revisadoPor: 'Comitê Clínico APS',
      statusRevisao: 'completa_revisada',
      urlFonte: 'https://sbp.com.br'
    }
  },
  {
    id: 'planejamento-reprodutivo',
    titulo: '16. Planejamento Reprodutivo e Contracepção na APS',
    categoria: 'Saúde da Mulher / Planejamento Familiar',
    ciap2: 'W11 / W12',
    cid10: 'Z30',
    escopoPopulacao: 'Mulheres e homens em idade fértil que desejam escolher, iniciar, trocar ou descontinuar métodos contraceptivos reversíveis ou definitivos na APS.',
    criteriosDiagnosticos: 'Aconselhamento reprodutivo livre e esclarecido com estratificação de segurança pelos Critérios Médicos de Elegibilidade da OMS: Categoria 1 (sem restrição), Categoria 2 (vantagens superam riscos), Categoria 3 (riscos superam vantagens) e Categoria 4 (contraindicação inaceitável).',
    diagnosticoDiferencial: [
      'Gravidez em curso (descartar clinicamente ou com TIG antes da inserção de DIU ou métodos hormonais)',
      'Sangramento uterino anormal estrutural (miomatose, pólipo, hiperplasia)',
      'Trombofilia adquirida ou hereditária com trombose prévia'
    ],
    examesIniciais: 'Aferição cuidadosa da Pressão Arterial e cálculo de IMC. Nenhum exame complementar (laboratorial, ultrassonografia pélvica ou citopatológico) é pré-requisito mandatório para início de pílulas ou injetáveis em mulheres hígidas.',
    examesNaoIndicados: 'Coagulograma, ultrassonografia transvaginal de rotina ou perfil lipídico prévio para usuárias assintomáticas de métodos contraceptivos.',
    condutaNaoFarmacologica: [
      'Orientação sobre Dupla Proteção: método contraceptivo somado a preservativo masculino/feminino para prevenção de ISTs.',
      'Esclarecimento das taxas reais de falha com uso típico versus uso perfeito de cada método.'
    ],
    esquemasFarmacologicos: [
      {
        linha: '1ª Linha Anticoncepcional Oral Combinado (ACO)',
        medicamentoId: 'levonorgestrel-etinilestradiol',
        esquema: '0,15 mg + 0,03 mg VO 1x/dia no mesmo horário por 21 dias com pausa de 7 dias (Contraindicado Cat 4: HAS, fumo > 35 anos, enxaqueca com aura)',
        duracao: 'Uso contínuo conforme desejo reprodutivo'
      },
      {
        linha: '1ª Linha Injetável Trimestral (Progestágeno Isolado)',
        medicamentoId: 'medroxiprogesterona-150',
        esquema: '150 mg IM profundo de 12 em 12 semanas (opção Cat 1 na lactação e em contraindicações ao estrogênio)',
        duracao: 'A cada 12 semanas (+/- 2 semanas)'
      },
      {
        linha: '1ª Linha Injetável Mensal Combinado',
        medicamentoId: 'enantato-noretisterona-estradiol',
        esquema: '50 mg + 5 mg IM profundo a cada 30 (+/- 3) dias',
        duracao: 'Mensal'
      },
      {
        linha: 'Minipílula de Progestágeno (Lactação / Pós-parto)',
        medicamentoId: 'noretisterona-035',
        esquema: '0,35 mg VO contínuo diário no mesmo horário estrito (variação máx 3h)',
        duracao: 'Uso contínuo'
      },
      {
        linha: 'Contracepção de Emergência (Resgate Pós-Coito)',
        medicamentoId: 'levonorgestrel-15',
        esquema: '1,5 mg VO dose única o mais precocemente possível até 72h (máx 120h) após relação sexual desprotegida',
        duracao: 'Dose única'
      }
    ],
    sinaisAlarme: 'Dor em panturrilha unilateral com empastamento e calor (suspeita de TVP), dispneia aguda ou dor torácica pleurítica (suspeita de TEP), cefaleia nova intensa com aura visual ou picos pressóricos > 140x90 mmHg — SUSPENDER MÉTODO COMBINADO E ENCAMINHAR À EMERGÊNCIA.',
    criteriosEncaminhamento: 'Desejo de inserção de DIU em unidades sem profissional capacitado, solicitação de laqueadura/vasectomia definitiva ou contraindicações graves a múltiplos métodos hormonais.',
    prevencaoEducacao: [
      'Instrução detalhada sobre conduta em caso de esquecimento de pílulas (< 12h vs > 12h).',
      'Desmistificação de sangramentos de escape (spotting) nos primeiros meses de métodos com progestágeno isolado.'
    ],
    seguimento: 'Retorno em 3 meses para avaliar adesão, satisfação, queixas e aferir a pressão arterial; depois anual.',
    rastreabilidade: {
      fonteOficial: 'Critérios Médicos de Elegibilidade para Uso de Métodos Anticoncepcionais (OMS 2015, 5ª ed.) & Manual de Anticoncepção (FEBRASGO 2020)',
      ano: 2020,
      versao: '5ª Edição OMS / FEBRASGO',
      revisadoEm: '2026-12-10',
      revisadoPor: 'Comitê Clínico APS',
      statusRevisao: 'completa_revisada',
      urlFonte: 'https://febrasgo.org.br'
    }
  },
  {
    id: 'vulvovaginites',
    titulo: '17. Vulvovaginites: Vaginose Bacteriana, Candidíase e Tricomoníase',
    categoria: 'Saúde da Mulher / Ginecologia',
    ciap2: 'X84',
    cid10: 'N76',
    escopoPopulacao: 'Mulheres com queixa de corrimento vaginal patológico, prurido vulvar, odor fétido ou desconforto vulvovaginal atendidas na UBS.',
    criteriosDiagnosticos: 'Abordagem sindrômica e clínica direta. Vaginose Bacteriana (Critérios de Amsel >= 3): corrimento acinzentado homogêneo, pH vaginal > 4,5, Whiff test positivo (odor de peixe com KOH 10%) e clue cells. Candidíase: corrimento branco grumoso em nata de leite, prurido intenso, hiperemia vulvar e pH < 4,5. Tricomoníase: corrimento amarelo-esverdeado bolhoso abundante, odor fétido, colo em morango/framboesa e pH > 5,0.',
    diagnosticoDiferencial: [
      'Vaginite atrófica no climatério/senilidade',
      'Vaginite inflamatória descamativa',
      'Cervicite mucopurulenta por Clamídia/Gonococo (colo friável com secreção endocervical)',
      'Dermatite de contato vulvar alérgica'
    ],
    examesIniciais: 'Exame ginecológico especular obrigatório, teste de pH com fita indicadora e teste de Whiff (liberação de aminas) na lâmina com KOH a 10% no consultório. Microscopia a fresco se disponível.',
    examesNaoIndicados: 'Cultura de secreção vaginal em episódios agudos simples não recorrentes; urocultura na ausência total de queixas miccionais urinárias.',
    condutaNaoFarmacologica: [
      'Uso de peças íntimas de algodão, evitar protetores diários sintéticos e roupas úmidas.',
      'Não realizar duchas vaginais internas e evitar sabonetes antibacterianos irritantes.',
      'Abstinência sexual durante o tratamento com óvulos ou cremes vaginais.'
    ],
    esquemasFarmacologicos: [
      {
        linha: '1ª Linha Vaginose Bacteriana (Oral)',
        medicamentoId: 'metronidazol-250',
        esquema: '500 mg (2 cp) VO de 12/12h por 7 dias (ABSTINÊNCIA ALCOÓLICA estrita pelo efeito antabuse)',
        duracao: '7 dias'
      },
      {
        linha: '1ª Linha Candidíase Vulvovaginal (Tópica)',
        medicamentoId: 'miconazol-creme-vaginal',
        esquema: '1 aplicador cheio (5 g) intravaginal profundo ao deitar por 7 noites consecutivas',
        duracao: '7 noites'
      },
      {
        linha: '1ª Linha Candidíase Vulvovaginal (Oral — Não Gestante)',
        medicamentoId: 'fluconazol-150',
        esquema: '150 mg VO dose única (CONTRAINDICADO em gestantes)',
        duracao: 'Dose única'
      },
      {
        linha: '1ª Linha Tricomoníase (IST — Tratar Parceria Obrigatório)',
        medicamentoId: 'metronidazol-250',
        esquema: '500 mg VO de 12/12h por 7 dias (OU 2 g VO dose única) — CONVOCAR e tratar parceiro(a)',
        duracao: '7 dias'
      }
    ],
    sinaisAlarme: 'Dor intensa à mobilização do colo uterino, dor anexial à palpação bimanual e febre alta associada ao corrimento (suspeita de Doença Inflamatória Pélvica / DIP) — tratar imediatamente para DIP e referenciar se sepse.',
    criteriosEncaminhamento: 'Candidíase vulvovaginal recorrente (>= 4 episódios ao ano com falha de esquema profilático de 6 meses), úlceras vulvares atípicas suspeitas de malignidade ou falha persistente de tratamento.',
    prevencaoEducacao: [
      'Orientação de que a vaginose bacteriana e a candidíase NÃO são consideradas infecções sexualmente transmissíveis clássicas e não exigem tratamento da parceria assintomática.',
      'Tricomoníase é IST: convocar, tratar a parceria e ofertar testes rápidos para Sífilis, HIV e Hepatites.'
    ],
    seguimento: 'Retorno apenas se houver persistência dos sintomas após o término do tratamento proposto.',
    rastreabilidade: {
      fonteOficial: 'Protocolo de Vulvovaginites (FEBRASGO 2021) & PCDT Atenção Integral às Pessoas com IST (Ministério da Saúde 2022)',
      ano: 2022,
      versao: 'PCDT-IST / FEBRASGO',
      revisadoEm: '2026-12-10',
      revisadoPor: 'Comitê Clínico APS',
      statusRevisao: 'completa_revisada',
      urlFonte: 'https://febrasgo.org.br'
    }
  },
  {
    id: 'tabagismo',
    titulo: '18. Cessação do Tabagismo na Atenção Primária à Saúde',
    categoria: 'Saúde Mental / Dependência Química',
    ciap2: 'P17',
    cid10: 'F17.2',
    escopoPopulacao: 'Fumantes atendidos na APS motivados a cessar o tabagismo através de abordagem cognitivo-comportamental e farmacoterapia de suporte.',
    criteriosDiagnosticos: 'Diagnóstico de dependência física de nicotina estratificado pelo Teste de Fagerström: Baixa dependência (0 a 4 pontos), Moderada (5 pontos) ou Elevada/Muito Elevada (6 a 10 pontos). Indicação de farmacoterapia se dependência moderada a elevada, fumo >= 20 cigarros/dia ou fumo do primeiro cigarro em menos de 30 min ao acordar.',
    diagnosticoDiferencial: [
      'Dependência concomitante de álcool ou outras drogas psicoativas',
      'Transtorno depressivo maior com sintomas graves descompensados',
      'Transtorno de ansiedade generalizada descompensado'
    ],
    examesIniciais: 'Anamnese detalhada do perfil tabágico (anos-maço), histórico de tentativas anteriores, gatilhos de fissura e pesquisa de contraindicações a bupropiona (história de epilepsia, convulsão prévia, TCE grave ou transtornos alimentares).',
    examesNaoIndicados: 'Radiografia de tórax, espirometria ou ECG rotineiros não devem retardar o início imediato do apoio à cessação em pacientes clinicamente assintomáticos.',
    condutaNaoFarmacologica: [
      'Abordagem Cognitivo-Comportamental em grupo ou individual: 4 sessões semanais no 1º mês, quinzenais no 2º mês e mensais até completar 6 a 12 meses.',
      'Definição consensual da "Data D" de parada completa (parada abrupta ou por redução gradual programada em até 7 dias).',
      'Estratégias práticas contra fissura: ingestão de água gelada, alimentos crocantes com baixa caloria e exercícios respiratórios.'
    ],
    esquemasFarmacologicos: [
      {
        linha: '1ª Linha Terapia de Reposição de Nicotina (Adesivo Transdérmico)',
        medicamentoId: 'adesivo-nicotina-21',
        esquema: '21 mg/dia por 4 semanas; depois 14 mg/dia por 4 semanas; depois 7 mg/dia por 2 a 4 semanas (aplicar pela manhã em pele sem pelos)',
        duracao: '8 a 12 semanas'
      },
      {
        linha: 'Resgate Rápido de Fissura Aguda (Goma de Nicotina)',
        medicamentoId: 'goma-nicotina-2',
        esquema: '2 mg mastigar lentamente até sentir sabor picante e estacionar entre gengiva e bochecha (até 10 a 15 gomas/dia se fissura)',
        duracao: 'Demanda de fissura'
      },
      {
        linha: '1ª Linha Não Nicotínica (Antidepressivo Modulador)',
        medicamentoId: 'bupropiona-150',
        esquema: '150 mg VO pela manhã por 3 dias; depois 150 mg VO 2x/dia (intervalo mín 8h) por 12 semanas (CONTRAINDICADO em histórico de convulsão)',
        duracao: '12 semanas'
      }
    ],
    sinaisAlarme: 'Crise convulsiva durante o uso de bupropiona, elevação descontrolada da PA, arritmias cardíacas graves ou surgimento de ideação suicida e depressão grave durante a abstinência.',
    criteriosEncaminhamento: 'Fumantes com transtorno psiquiátrico grave concomitante descompensado (esquizofrenia, transtorno bipolar ativo) demandando suporte conjunto do CAPS.',
    prevencaoEducacao: [
      'Orientação familiar de suporte sem julgamento moral.',
      'Esclarecimento de que a fissura dura de 2 a 5 minutos e sua frequência diminui com o passar das semanas.'
    ],
    seguimento: 'Encontros estruturados semanais no 1º mês, quinzenais no 2º mês e mensais até completar 1 ano livre do tabaco.',
    rastreabilidade: {
      fonteOficial: 'Protocolo Clínico e Diretrizes Terapêuticas do Tabagismo (Ministério da Saúde / INCA 2020)',
      ano: 2020,
      versao: 'PCDT Tabagismo',
      revisadoEm: '2026-12-10',
      revisadoPor: 'Comitê Clínico APS',
      statusRevisao: 'completa_revisada',
      urlFonte: 'https://www.gov.br/inca'
    }
  },
  {
    id: 'tuberculose',
    titulo: '19. Tuberculose na APS: Busca Ativa e Tratamento Diretamente Observado',
    categoria: 'Infecciosas / Vigilância em Saúde',
    ciap2: 'A70',
    cid10: 'A15',
    escopoPopulacao: 'Identificação precoce de sintomáticos respiratórios e tratamento ambulatorial supervisionado da tuberculose pulmonar na APS.',
    criteriosDiagnosticos: 'Sintomático respiratório: tosse por 3 semanas ou mais na população geral (ou tosse por qualquer duração em populações vulneráveis: PVHIV, pessoas em situação de rua, privados de liberdade e indígenas) acompanhada de febre vespertina, sudorese noturna e emagrecimento.',
    diagnosticoDiferencial: [
      'Pneumonia bacteriana comunitária subaguda',
      'Neoplasia pulmonar (câncer de pulmão)',
      'Micoses pulmonares crônicas (paracoccidioidomicose, histoplasmose)',
      'Bronquiectasias infectadas ou DPOC descompensada'
    ],
    examesIniciais: 'Teste Rápido Molecular para Tuberculose (TRM-TB) no escarro (detecta DNA micobacteriano e resistência à rifampicina) OU Baciloscopia direta de escarro (2 amostras: 1ª no acolhimento e 2ª na manhã seguinte em jejum). Cultura com teste de sensibilidade e Radiografia de tórax PA e perfil para todos.',
    examesNaoIndicados: 'Prova Tuberculínica (PPD) ou IGRA para diagnóstico de Tuberculose Ativa no adulto sintomático (reservados exclusivamente para rastreio de Infecção Latente — ILTB).',
    condutaNaoFarmacologica: [
      'Tratamento Diretamente Observado (TDO): supervisão presencial da tomada dos comprimidos por profissional de saúde ou ACS.',
      'Investigação obrigatória de TODOS os contatos domiciliares (busca ativa de TB ativa e tratamento de ILTB se indicado).',
      'Garantir ventilação natural com janelas abertas e iluminação solar no ambiente domiciliar.'
    ],
    esquemasFarmacologicos: [
      {
        linha: 'Fase de Ataque (2 Primeiros Meses — 4 Fármacos RHZE)',
        medicamentoId: 'ripe-dose-fixa',
        esquema: 'Rifampicina + Isoniazida + Pirazinamida + Etambutol (RHZE 150/75/400/275 mg): 4 comprimidos VO 1x/dia em jejum por 2 meses (60 doses)',
        duracao: '2 meses (60 doses em TDO)'
      },
      {
        linha: 'Fase de Manutenção (4 Meses Seguintes — 2 Fármacos RH)',
        medicamentoId: 'rifampicina-isoniazida',
        esquema: 'Rifampicina + Isoniazida (RH 300/150 mg ou 150/75 mg): 2 a 4 comprimidos VO 1x/dia em jejum por 4 meses (120 doses)',
        duracao: '4 meses (120 doses em TDO)'
      },
      {
        linha: 'Prevenção de Neuropatia Periférica por Isoniazida',
        medicamentoId: 'piridoxina-50',
        esquema: 'Vitamina B6 (Piridoxina) 50 mg/dia VO associada ao esquema em diabéticos, gestantes, etilistas ou idosos',
        duracao: 'Durante o uso da Isoniazida'
      }
    ],
    sinaisAlarme: 'Icterícia, náuseas e vômitos incoercíveis, dor em hipocôndrio direito com transaminases (TGO/TGP) > 5x o limite superior (hepatotoxicidade medicamentosa induzida por drogas) — SUSPENDER IMEDIATAMENTE O ESQUEMA RIPE E ENVIAR PARA AVALIAÇÃO URGENTE.',
    criteriosEncaminhamento: 'Resistência à rifampicina detectada no TRM-TB (tuberculose resistente / TB-MDR), reações adversas graves, coinfecção TB-HIV descompensada ou tuberculose extrapulmonar grave (meningoencefálica, óssea).',
    prevencaoEducacao: [
      'Etiqueta respiratória rigorosa nos primeiros 15 dias de tratamento (após 15 dias de adesão estrita, o risco de transmissão comunitária cai drasticamente).',
      'Desmistificação e combate ao estigma social da doença.'
    ],
    seguimento: 'Baciloscopia de escarro MENSAL de controle (espera-se negativação a partir do 2º mês); pesagem mensal para ajuste posológico e notificação no SINAN.',
    rastreabilidade: {
      fonteOficial: 'Manual de Recomendações para o Controle da Tuberculose no Brasil (Ministério da Saúde 2019/2022)',
      ano: 2022,
      versao: 'Manual Oficial MS',
      revisadoEm: '2026-12-10',
      revisadoPor: 'Comitê Clínico APS',
      statusRevisao: 'completa_revisada',
      urlFonte: 'https://bvsms.saude.gov.br'
    }
  },
  {
    id: 'pac',
    titulo: '20. Pneumonia Adquirida na Comunidade (PAC) Ambulatorial no Adulto',
    categoria: 'Respiratório / Infecciosas',
    ciap2: 'R81',
    cid10: 'J18',
    escopoPopulacao: 'Adultos hígidos ou com comorbidades crônicas compensadas com pneumonia aguda adquirida em ambiente comunitário tratáveis ambulatorialmente na UBS.',
    criteriosDiagnosticos: 'Sintomas agudos do trato respiratório inferior (tosse produtiva com escarro purulento, febre, taquipneia, dor torácica pleurítica) associados a estertores crepitantes focais à ausculta pulmonar e/ou infiltrado pulmonar na radiografia de tórax.',
    diagnosticoDiferencial: [
      'Bronquite aguda viral (sem infiltrado radiológico e sem crepitações focais)',
      'Exacerbação infecciosa aguda de DPOC ou Asma',
      'Tromboembolismo Pulmonar (dispneia súbita com dor pleurítica sem pródromos infecciosos)',
      'Insuficiência Cardíaca Congestiva com congestão pulmonar bilateral'
    ],
    examesIniciais: 'Radiografia de tórax PA e perfil para confirmação diagnóstica e afastar complicações (derrame pleural parapneumônico volumoso). Oximetria de pulso em ar ambiente. Estratificação de gravidade obrigatória com o escore CURB-65 ou CRB-65.',
    examesNaoIndicados: 'Tomografia de tórax de rotina em casos leves ambulatoriais; hemoculturas e cultura de escarro não são indicadas no manejo da PAC leve tratada em UBS.',
    condutaNaoFarmacologica: [
      'Repouso relativo, hidratação hídrica adequada e cessação do tabagismo.',
      'Orientação para buscar atendimento imediato se surgir falta de ar ou sonolência.',
      'Atualização do esquema vacinal antipneumocócico e contra influenza após a cura clínica.'
    ],
    esquemasFarmacologicos: [
      {
        linha: '1ª Linha Adulto Hígido Sem Uso Recente de Antibióticos',
        medicamentoId: 'amoxicilina-500',
        esquema: '500 a 1.000 mg VO de 8/8h por 5 a 7 dias (cobre Streptococcus pneumoniae com alta sensibilidade)',
        duracao: '5 a 7 dias'
      },
      {
        linha: '1ª Linha Alérgico a Betalactâmicos ou Suspeita de Atípicos',
        medicamentoId: 'azitromicina-500',
        esquema: '500 mg VO 1x/dia por 5 dias',
        duracao: '5 dias'
      },
      {
        linha: 'Adultos com Comorbidades / Uso Recente de Antimicrobiano',
        medicamentoId: 'amoxicilina-clavulanato-500-125',
        esquema: '500/125 mg VO de 8/8h (ou 875/125 mg 12/12h) associado a Azitromicina 500 mg 1x/dia por 7 dias',
        duracao: '7 dias'
      },
      {
        linha: 'Analgesia e Controle Térmico Sintomático',
        medicamentoId: 'dipirona-500',
        esquema: '500 a 1.000 mg VO de 6/6h se dor pleurítica ou febre',
        duracao: 'Sintomático'
      }
    ],
    sinaisAlarme: 'Escore CURB-65 >= 2 (ou CRB-65 >= 1), saturação de oxigênio < 92% em ar ambiente, frequência respiratória >= 30 irpm, hipotensão arterial (PAS < 90 ou PAD <= 60), confusão mental aguda ou incapacidade de manter via oral — ENCAMINHAMENTO IMEDIATO PARA INTERNAÇÃO HOSPITALAR.',
    criteriosEncaminhamento: 'Persistência de febre e ausência de melhora clínica após 48 a 72 horas de antibioticoterapia ambulatorial, presença de derrame pleural parapneumônico com suspeita de empiema ou hipoxemia.',
    prevencaoEducacao: [
      'Importância da adesão estrita ao horário dos antibióticos e conclusão integral do tempo prescrito.',
      'Higiene das mãos e etiqueta respiratória.'
    ],
    seguimento: 'Reavaliação clínica presencial obrigatória na UBS em 48 a 72 horas para atestar curva de melhora; radiografia de controle é desnecessária se houver resolução dos sintomas.',
    rastreabilidade: {
      fonteOficial: 'Diretrizes Brasileiras para Tratamento da Pneumonia Adquirida na Comunidade (SBPT 2018/2022) & Caderno AB 28 (MS)',
      ano: 2022,
      versao: 'Diretriz SBPT / MS',
      revisadoEm: '2026-12-10',
      revisadoPor: 'Comitê Clínico APS',
      statusRevisao: 'completa_revisada',
      urlFonte: 'https://sbpt.org.br'
    }
  }
];