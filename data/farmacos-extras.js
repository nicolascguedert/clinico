/**
 * data/farmacos-extras.js
 * Fármacos fora das listas oficiais básicas do SUS (RENAME / REMUME / CEAF).
 * Medicamentos de uso hospitalar, terapia intensiva ou especialidades.
 * Formato: { chave, nome, classeId, observacao }
 */

export const FARMACOS_EXTRAS = [
  // Betabloqueadores e Anti-hipertensivos
  { chave: 'bisoprolol', nome: 'Bisoprolol', classeId: 'betabloqueadores', observacao: 'Betabloqueador beta-1 seletivo com redução de mortalidade comprovada na ICFEr.' },
  { chave: 'nebivolol', nome: 'Nebivolol', classeId: 'betabloqueadores', observacao: 'Betabloqueador com propriedade vasodilatadora mediada por liberação de óxido nítrico.' },
  { chave: 'clonidina', nome: 'Clonidina', classeId: 'antihipertensivos-outros', observacao: 'Agonista alfa-2 adrenérgico central útil em urgências hipertensivas e controle de sintomas de abstinência.' },
  { chave: 'clortalidona', nome: 'Clortalidona', classeId: 'tiazidicos', observacao: 'Diurético tiazídico-símile de meia-vida prolongada e robusta evidência de redução de desfechos cardiovasculares.' },
  { chave: 'indapamida', nome: 'Indapamida', classeId: 'tiazidicos', observacao: 'Diurético tiazídico-símile com perfil metabólico neutro sobre glicemia e lipídios.' },
  { chave: 'eplerenona', nome: 'Eplerenona', classeId: 'antagonistas-aldosterona', observacao: 'Antagonista seletivo da aldosterona; alternativa à espironolactona sem causar ginecomastia.' },

  // Estatinas e Hipolipemiantes
  { chave: 'rosuvastatina', nome: 'Rosuvastatina', classeId: 'estatinas', observacao: 'Estatina de alta potência indicada para redução intensiva do LDL-colesterol em alto risco cardiovascular.' },
  { chave: 'pitavastatina', nome: 'Pitavastatina', classeId: 'estatinas', observacao: 'Estatina com metabolização hepática mínima pelo CYP3A4, ideal para pacientes polimedicados.' },

  // Inibidores do SGLT2 (Gliflozinas)
  { chave: 'empagliflozina', nome: 'Empagliflozina', classeId: 'isglt2', observacao: 'Inibidor de SGLT2 com proteção cardiovascular e desaceleração de nefropatia em DM2 e IC.' },
  { chave: 'canagliflozina', nome: 'Canagliflozina', classeId: 'isglt2', observacao: 'Inibidor de SGLT2 com benefício documentado na redução de desfechos renais.' },

  // Anticoagulantes Orais Diretos (DOACs)
  { chave: 'apixabana', nome: 'Apixabana', classeId: 'anticoagulantes', observacao: 'Inibidor direto do fator Xa; primeira linha para prevenção de AVC em fibrilação atrial não valvar.' },
  { chave: 'dabigatrana', nome: 'Dabigatrana', classeId: 'anticoagulantes', observacao: 'Inibidor direto da trombina com antídoto reversor específico disponível (idarucizumabe).' },
  { chave: 'edoxabana', nome: 'Edoxabana', classeId: 'anticoagulantes', observacao: 'Inibidor direto do fator Xa em tomada única diária para TEV e fibrilação atrial.' },

  // IECA e BRA
  { chave: 'ramipril', nome: 'Ramipril', classeId: 'ieca', observacao: 'IECA de longa ação amplamente respaldado em pós-infarto do miocárdio e nefropatia proteinúrica.' },
  { chave: 'lisinopril', nome: 'Lisinopril', classeId: 'ieca', observacao: 'IECA hidrofílico não dependente de metabolização hepática.' },
  { chave: 'perindopril', nome: 'Perindopril', classeId: 'ieca', observacao: 'IECA com evidência em coronariopatia estável e hipertensão arterial.' },
  { chave: 'valsartana', nome: 'Valsartana', classeId: 'bra', observacao: 'Bloqueador AT1 de amplo uso ambulatorial em insuficiência cardíaca e hipertensão.' },
  { chave: 'candesartana', nome: 'Candesartana', classeId: 'bra', observacao: 'BRA de alta afinidade ao receptor com benefício de sobrevida demonstrado em ICFEr.' },
  { chave: 'olmesartana', nome: 'Olmesartana', classeId: 'bra', observacao: 'BRA com potente ação anti-hipertensiva.' },
  { chave: 'telmisartana', nome: 'Telmisartana', classeId: 'bra', observacao: 'BRA de meia-vida plasmática muito longa (24 horas) e atividade agonista parcial de PPAR-gama.' },

  // AINEs e Analgésicos Hospitalares
  { chave: 'diclofenaco', nome: 'Diclofenaco', classeId: 'aines', observacao: 'AINE clássico de uso oral e parenteral em afecções musculoesqueléticas agudas.' },
  { chave: 'cetoprofeno', nome: 'Cetoprofeno', classeId: 'aines', observacao: 'AINE com alta potência anti-inflamatória parenteral hospitalar e ambulatorial.' },
  { chave: 'meloxicam', nome: 'Meloxicam', classeId: 'aines', observacao: 'AINE com inibição preferencial da COX-2 para alívio em osteoartrite e artrite reumatoide.' },
  { chave: 'celecoxibe', nome: 'Celecoxibe', classeId: 'aines', observacao: 'Inibidor seletivo da COX-2 com menor incidência de lesão e sangramento gastrointestinal alto.' },
  { chave: 'cetorolaco', nome: 'Cetorolaco', classeId: 'aines', observacao: 'AINE de alta eficácia analgésica parenteral de uso hospitalar restrito a curtos períodos.' },

  // Opioides Hospitalares e Dor Crônica
  { chave: 'tramadol', nome: 'Tramadol', classeId: 'opioides', observacao: 'Opioide fraco com ação serotoninérgica e noradrenérgica para dor moderada a grave.' },
  { chave: 'oxicodona', nome: 'Oxicodona', classeId: 'opioides', observacao: 'Opioide potente oral para dor oncológica e dores refratárias intensas.' },
  { chave: 'fentanil', nome: 'Fentanil', classeId: 'opioides', observacao: 'Opioide sintético de rápida ação em analgesia cirúrgica/UTI e em adesivo transdérmico.' },
  { chave: 'buprenorfina', nome: 'Buprenorfina', classeId: 'opioides', observacao: 'Agonista opioide parcial de uso transdérmico em dor crônica oncológica e não oncológica.' },

  // Cefalosporinas Hospitalares
  { chave: 'ceftazidima', nome: 'Ceftazidima', classeId: 'cefalosporinas', observacao: 'Cefalosporina de 3ª geração parenteral com excelente cobertura para Pseudomonas aeruginosa.' },
  { chave: 'cefazolina', nome: 'Cefazolina', classeId: 'cefalosporinas', observacao: 'Cefalosporina de 1ª geração de escolha para profilaxia antimicrobiana cirúrgica.' },
  { chave: 'cefuroxima', nome: 'Cefuroxima', classeId: 'cefalosporinas', observacao: 'Cefalosporina de 2ª geração com atividade contra germes respiratórios e enterobactérias comunitárias.' },
  { chave: 'cefepima', nome: 'Cefepima', classeId: 'cefalosporinas', observacao: 'Cefalosporina de 4ª geração de amplo espectro hospitalar ativa contra Pseudomonas e enterobactérias.' },

  // Penicilinas Hospitalares
  { chave: 'ampicilina', nome: 'Ampicilina', classeId: 'penicilinas', observacao: 'Aminopenicilina parenteral de escolha em infecções por Listeria monocytogenes e Enterococcus faecalis.' },
  { chave: 'oxacilina', nome: 'Oxacilina', classeId: 'penicilinas', observacao: 'Penicilina antiestafilocócica de escolha em infecções graves por S. aureus sensível à meticilina (MSSA).' },
  { chave: 'piperacilina', nome: 'Piperacilina + Tazobactam', classeId: 'penicilinas', observacao: 'Beta-lactâmico antipseudomonas associado a inibidor de beta-lactamase de amplo espectro em infecções intra-abdominais e sepse hospitalar.' },

  // Outros Antimicrobianos
  { chave: 'claritromicina', nome: 'Claritromicina', classeId: 'macrolideos', observacao: 'Macrolídeo utilizado em pneumonia adquirida na comunidade e esquemas de erradicação de H. pylori.' },
  { chave: 'moxifloxacino', nome: 'Moxifloxacino', classeId: 'quinolonas', observacao: 'Fluoroquinolona respiratória com atividade ampliada para anaeróbios.' },
  { chave: 'norfloxacino', nome: 'Norfloxacino', classeId: 'quinolonas', observacao: 'Quinolona oral utilizada no tratamento e profilaxia de peritonite bacteriana espontânea (PBE).' },
  { chave: 'amicacina', nome: 'Amicacina', classeId: 'aminoglicosideos', observacao: 'Aminoglicosídeo parenteral de resgate para infecções graves por bacilos gram-negativos multirresistentes.' },
  { chave: 'itraconazol', nome: 'Itraconazol', classeId: 'antifungicos', observacao: 'Antifúngico azólico oral de escolha em esporotricose, histoplasmose e paracoccidioidomicose.' },
  { chave: 'voriconazol', nome: 'Voriconazol', classeId: 'antifungicos', observacao: 'Antifúngico azólico de 2ª geração de 1ª linha na aspergilose pulmonar invasiva.' },
  { chave: 'terbinafina', nome: 'Terbinafina', classeId: 'antifungicos', observacao: 'Antifúngico oral de 1ª linha para onicomicose e dermatofitoses refratárias.' },

  // Vasopressores e Emergência
  { chave: 'noradrenalina', nome: 'Noradrenalina', classeId: 'catecolaminas', observacao: 'Vasopressor de 1ª escolha em choque séptico e estados de hipotensão vasodilatada.' },
  { chave: 'vasopressina', nome: 'Vasopressina', classeId: 'catecolaminas', observacao: 'Vasopressor adjuvante não adrenérgico em choque séptico refratário.' },

  // Gastrointestinais
  { chave: 'pantoprazol', nome: 'Pantoprazol', classeId: 'ibp', observacao: 'IBP parenteral e oral com mínima interferência no CYP2C19, seguro com clopidogrel.' },
  { chave: 'lansoprazol', nome: 'Lansoprazol', classeId: 'ibp', observacao: 'Inibidor de bomba de prótons alternativo para tratamento de DRGE e úlceras pépticas.' },
  { chave: 'esomeprazol', nome: 'Esomeprazol', classeId: 'ibp', observacao: 'Isômero do omeprazol com menor variabilidade metabólica e controle do pH gástrico.' },
  { chave: 'domperidona', nome: 'Domperidona', classeId: 'antiemeticos', observacao: 'Antagonista dopaminérgico com ação procinética sem atravessar a barreira hematoencefálica.' },

  // Reumatologia e Gota
  { chave: 'colchicina', nome: 'Colchicina', classeId: 'antigotosos', observacao: 'Alcaloide inibidor da polimerização da tubulina, pilar no controle da crise aguda e profilaxia da gota.' },

  // Alergia e Rinite
  { chave: 'cetirizina', nome: 'Cetirizina', classeId: 'anti-histaminicos', observacao: 'Anti-histamínico de 2ª geração de rápido início de ação para urticária e rinite alérgica.' },
  { chave: 'desloratadina', nome: 'Desloratadina', classeId: 'anti-histaminicos', observacao: 'Anti-histamínico H1 não sedativo com longa duração de ação.' },
  { chave: 'fexofenadina', nome: 'Fexofenadina', classeId: 'anti-histaminicos', observacao: 'Anti-histamínico H1 de 2ª geração sem sonolência e sem toxicidade cardíaca.' },

  // Saúde Mental e Neurologia
  { chave: 'venlafaxina', nome: 'Venlafaxina', classeId: 'antidepressivos-outros', observacao: 'Inibidor da recaptação de serotonina e noradrenalina (IRSN) para depressão e transtornos de ansiedade.' },
  { chave: 'duloxetina', nome: 'Duloxetina', classeId: 'antidepressivos-outros', observacao: 'IRSN aprovado para dor neuropática periférica, fibromialgia e dor crônica musculoesquelética.' },
  { chave: 'mirtazapina', nome: 'Mirtazapina', classeId: 'antidepressivos-outros', observacao: 'Antidepressivo noradrenérgico e serotoninérgico útil quando há insônia e perda ponderal acentuada.' },
  { chave: 'trazodona', nome: 'Trazodona', classeId: 'antidepressivos-outros', observacao: 'Modulador serotoninérgico frequentemente empregado em baixas doses como hipnótico.' },
  { chave: 'aripiprazol', nome: 'Aripiprazol', classeId: 'antipsicoticos-atipicos', observacao: 'Antipsicótico atípico com mecanismo de agonismo parcial D2/5-HT1A e perfil metabólico favorável.' },
  { chave: 'paroxetina', nome: 'Paroxetina', classeId: 'isrs', observacao: 'ISRS com potente efeito ansiolítico e maior potencial anticolinérgico entre os congêneres.' },
  { chave: 'fluvoxamina', nome: 'Fluvoxamina', classeId: 'isrs', observacao: 'ISRS com indicação marcante no tratamento do Transtorno Obsessivo-Compulsivo (TOC).' }
];