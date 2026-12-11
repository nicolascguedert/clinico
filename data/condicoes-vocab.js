/**
 * data/condicoes-vocab.js
 * Vocabulário controlado de condições clínicas da APS, usado para ligar textos de
 * fontes diferentes (guia bidirecional, mapeamento dos 162, matriz RENAME) à mesma doença.
 *
 * Cada entrada: { id, nome, area, a: [padrões] }
 *   - "a" são expressões regulares (texto) aplicadas sobre o texto SEM acentos e em minúsculas.
 */

export const AREAS_ORDEM = [
  'Cardiovascular',
  'Endócrino e Metabólico',
  'Respiratório e Alergia',
  'Infecções e Parasitoses',
  'Gastrointestinal',
  'Saúde Mental',
  'Neurologia',
  'Dor e Osteomuscular',
  'Reumatologia e Imunologia',
  'Saúde da Mulher e Urologia',
  'Renal, Sangue e Transplante',
  'Pele e Olhos',
  'Emergências (encaminhar)',
  'Outras'
];

export const CONDICOES_VOCAB = [
  // ---------------- Cardiovascular ----------------
  { id: 'has', nome: 'Hipertensão arterial sistêmica', area: 'Cardiovascular', a: ['hipertensao arterial(?! pulmonar)', '\\bhas\\b', 'hipertensao resistente', 'hipertensao sistemica', 'hipertensao na gestacao', 'pressao alta'] },
  { id: 'icfer', nome: 'Insuficiência cardíaca', area: 'Cardiovascular', a: ['insuficiencia cardiaca', '\\bicfer\\b', '\\bic\\b'] },
  { id: 'fa-arritmia', nome: 'Fibrilação atrial e arritmias', area: 'Cardiovascular', a: ['fibrilacao atrial', 'flutter', 'arritmia', 'taquicardia', 'frequencia cardiaca'] },
  { id: 'cardiopatia-isquemica', nome: 'Cardiopatia isquêmica / síndrome coronariana', area: 'Cardiovascular', a: ['infarto', '\\biam\\b', 'cardiopatia isquemica', 'sindrome coronariana', 'angina', 'pos-infarto', 'angioplastia', '\\bsca\\b'] },
  { id: 'avc', nome: 'AVC e prevenção secundária', area: 'Cardiovascular', a: ['\\bavc', 'acidente vascular', '\\bait\\b'] },
  { id: 'dap', nome: 'Doença arterial periférica', area: 'Cardiovascular', a: ['doenca arterial periferica', 'claudicacao'] },
  { id: 'dislipidemia', nome: 'Dislipidemia', area: 'Cardiovascular', a: ['dislipidemia', 'hipercolesterolemia', 'hipertrigliceridemia', 'colesterol', 'prevencao cardiovascular', 'risco cardiovascular'] },
  { id: 'tev', nome: 'Tromboembolismo venoso / anticoagulação', area: 'Cardiovascular', a: ['tromboembolismo', '\\btvp\\b', '\\btep\\b', 'trombose', 'protese valvar', 'anticoagula'] },
  { id: 'edema', nome: 'Edema e sobrecarga hídrica', area: 'Cardiovascular', a: ['edema periferico', 'sobrecarga hidrica', 'retencao hidrica', 'edema agudo de pulmao'] },
  { id: 'insuficiencia-venosa', nome: 'Insuficiência venosa crônica', area: 'Cardiovascular', a: ['insuficiencia venosa', 'varizes de membros'] },
  { id: 'hap', nome: 'Hipertensão arterial pulmonar', area: 'Cardiovascular', a: ['hipertensao arterial pulmonar', 'hipertensao pulmonar'] },
  { id: 'sincope-hipotensao', nome: 'Síncope vasovagal e hipotensão ortostática', area: 'Cardiovascular', a: ['sincope', 'vasovagal', 'hipotensao ortostatica', 'desmaio', 'lipotimia', 'disautonomia'] },

  // ---------------- Endócrino e Metabólico ----------------
  { id: 'dm2', nome: 'Diabetes mellitus', area: 'Endócrino e Metabólico', a: ['diabetes', '\\bdm\\s?[12]?\\b', 'pre-diabetes', 'hiperglicemia', 'hipoglicemia', 'cetoacidose'] },
  { id: 'hipotireoidismo', nome: 'Hipotireoidismo', area: 'Endócrino e Metabólico', a: ['hipotireoidismo', 'pos-tireoidectomia', 'tireoidectomia'] },
  { id: 'hipertireoidismo', nome: 'Hipertireoidismo / Graves', area: 'Endócrino e Metabólico', a: ['hipertireoidismo', 'doenca de graves', 'tireotoxicose', 'bocio multinodular'] },
  { id: 'osteoporose', nome: 'Osteoporose', area: 'Endócrino e Metabólico', a: ['osteoporose', 'osteopenia'] },
  { id: 'sop', nome: 'Síndrome dos ovários policísticos', area: 'Endócrino e Metabólico', a: ['ovarios policisticos', '\\bsop\\b'] },
  { id: 'hipovitaminose', nome: 'Deficiências vitamínicas e minerais', area: 'Endócrino e Metabólico', a: ['hipovitaminose', 'deficiencia de vitamina', 'raquitismo', 'carencia', 'hipocalcemia', 'hipocalemia', 'hipopotassemia', 'suplementacao'] },
  { id: 'obesidade', nome: 'Obesidade / compulsão alimentar', area: 'Endócrino e Metabólico', a: ['obesidade', 'perda de peso', 'compulsao alimentar'] },
  { id: 'hiperprolactinemia', nome: 'Hiperprolactinemia / acromegalia', area: 'Endócrino e Metabólico', a: ['hiperprolactinemia', 'acromegalia', 'prolactinoma'] },
  { id: 'pe-diabetico', nome: 'Pé diabético e úlceras neuropáticas', area: 'Endócrino e Metabólico', a: ['pe diabetico', 'ulcera diabetica', 'mal perfurante plantar'] },

  // ---------------- Respiratório e Alergia ----------------
  { id: 'asma', nome: 'Asma', area: 'Respiratório e Alergia', a: ['\\basma', 'broncoespasmo', 'crise asmatica'] },
  { id: 'dpoc', nome: 'DPOC', area: 'Respiratório e Alergia', a: ['\\bdpoc\\b', 'bronquite cronica', 'doenca pulmonar obstrutiva'] },
  { id: 'tosse-secrecao', nome: 'Tosse produtiva / hipersecreção respiratória', area: 'Respiratório e Alergia', a: ['bronquite aguda', 'hipersecre', 'tosse', 'traqueobronquite', 'bronquiolite', 'expectora'] },
  { id: 'rinite', nome: 'Rinite e rinossinusite', area: 'Respiratório e Alergia', a: ['rinite', 'rinossinusite', 'coriza', 'sinusite', 'congestao nasal'] },
  { id: 'alergia', nome: 'Alergia, urticária e prurido', area: 'Respiratório e Alergia', a: ['alergi', 'urticaria', 'prurido', 'anafilaxia'] },

  // ---------------- Infecções e Parasitoses ----------------
  { id: 'iva-bacteriana', nome: 'Infecções de vias aéreas superiores', area: 'Infecções e Parasitoses', a: ['faringoamigdalite', 'amigdalite', 'otite', 'vias aereas superiores', 'faringite', 'febre reumatica'] },
  { id: 'pneumonia', nome: 'Pneumonia', area: 'Infecções e Parasitoses', a: ['pneumonia'] },
  { id: 'itu', nome: 'Infecção urinária', area: 'Infecções e Parasitoses', a: ['infeccao urinaria', '\\bitu\\b', 'cistite', 'pielonefrite', 'infeccoes urinarias', 'bacteriuria'] },
  { id: 'pele-infeccao', nome: 'Infecções de pele e partes moles', area: 'Infecções e Parasitoses', a: ['impetigo', 'celulite', 'erisipela', 'infeccoes de pele', 'partes moles', 'furunculo'] },
  { id: 'parasitoses', nome: 'Parasitoses intestinais', area: 'Infecções e Parasitoses', a: ['parasitose', 'ascaridiase', 'enterobiase', 'oxiuriase', 'ancilostomiase', 'tricuriase', 'estrongiloidiase', 'giardiase', 'amebiase', 'verminose', 'teniase', 'helmint'] },
  { id: 'micoses', nome: 'Micoses e candidíase', area: 'Infecções e Parasitoses', a: ['micose', 'candidiase', 'tinea', 'dermatofitose', 'pitiriase', 'onicomicose', 'fungic', 'antifung'] },
  { id: 'escabiose', nome: 'Escabiose e pediculose', area: 'Infecções e Parasitoses', a: ['escabiose', 'sarna', 'pediculose', 'piolho'] },
  { id: 'ist', nome: 'IST (sífilis, gonorreia, clamídia...)', area: 'Infecções e Parasitoses', a: ['sifilis', 'gonorreia', 'clamidia', '\\bist\\b', 'uretrite', 'herpes genital', 'cervicite'] },
  { id: 'herpes', nome: 'Herpes simples e zoster', area: 'Infecções e Parasitoses', a: ['herpes', 'zoster'] },
  { id: 'tuberculose', nome: 'Tuberculose', area: 'Infecções e Parasitoses', a: ['tuberculose', '\\biltb\\b', 'tb-mdr', 'rhze'] },
  { id: 'hanseniase', nome: 'Hanseníase', area: 'Infecções e Parasitoses', a: ['hansenia', 'eritema nodoso hansenico', '\\benh\\b'] },
  { id: 'hiv', nome: 'HIV/Aids, PrEP e PEP', area: 'Infecções e Parasitoses', a: ['\\bhiv\\b', '\\baids\\b', '\\bprep\\b', '\\bpep\\b', 'antirretroviral', 'pneumocystis'] },
  { id: 'hepatites-virais', nome: 'Hepatites virais B e C', area: 'Infecções e Parasitoses', a: ['hepatite b', 'hepatite c', 'hepatites virais'] },
  { id: 'malaria', nome: 'Malária', area: 'Infecções e Parasitoses', a: ['malaria', 'plasmodium'] },
  { id: 'chagas', nome: 'Doença de Chagas', area: 'Infecções e Parasitoses', a: ['chagas'] },
  { id: 'leishmaniose', nome: 'Leishmanioses', area: 'Infecções e Parasitoses', a: ['leishmaniose'] },
  { id: 'toxoplasmose', nome: 'Toxoplasmose', area: 'Infecções e Parasitoses', a: ['toxoplasmose'] },
  { id: 'infeccao-anaerobica', nome: 'Infecções anaeróbicas', area: 'Infecções e Parasitoses', a: ['anaerobi'] },
  { id: 'micoses-sistemicas', nome: 'Micoses sistêmicas', area: 'Infecções e Parasitoses', a: ['micoses sistemicas', 'criptococose', 'aspergilose'] },
  { id: 'otite-externa', nome: 'Otite externa aguda', area: 'Infecções e Parasitoses', a: ['otite externa', 'ouvido de nadador', 'dor de ouvido'] },
  { id: 'sinusite-bacteriana', nome: 'Rinossinusite bacteriana aguda', area: 'Infecções e Parasitoses', a: ['sinusite bacteriana', 'rinossinusite bacteriana', 'sinusite aguda'] },
  { id: 'varicela', nome: 'Varicela e infecção primária por VZV', area: 'Infecções e Parasitoses', a: ['varicela', 'catapora', 'vzv', 'infeccao primaria por vzv'] },
  { id: 'linfadenopatia', nome: 'Linfadenopatia periférica e adenomegalias benignas', area: 'Infecções e Parasitoses', a: ['linfadenopatia', 'adenomegalia', 'ganglio linfatico', 'linfonodomegalia', 'ingua'] },

  // ---------------- Gastrointestinal ----------------
  { id: 'drge-ulcera', nome: 'DRGE, gastrite e úlcera péptica', area: 'Gastrointestinal', a: ['drge', 'refluxo', 'ulcera', 'gastrite', 'dispepsia', 'pylori', 'lesao de mucosa', 'pirose', 'azia'] },
  { id: 'constipacao', nome: 'Constipação intestinal', area: 'Gastrointestinal', a: ['constipacao', 'obstipacao', 'preparo intestinal'] },
  { id: 'diarreia', nome: 'Diarreia e desidratação', area: 'Gastrointestinal', a: ['diarreia', 'desidratacao', 'reidratacao', 'disenteria', 'gastroenterite'] },
  { id: 'hepatopatia', nome: 'Cirrose, ascite e encefalopatia hepática', area: 'Gastrointestinal', a: ['cirrose', 'ascite', 'encefalopatia hepatica', 'hipertensao portal', 'varizes esofag'] },
  { id: 'dii', nome: 'Doença inflamatória intestinal', area: 'Gastrointestinal', a: ['crohn', 'retocolite', 'doenca inflamatoria intestinal', '\\bdii\\b'] },
  { id: 'sii-colica', nome: 'Síndrome do intestino irritável e cólicas', area: 'Gastrointestinal', a: ['intestino irritavel', 'colica', 'flatulencia', 'antiespasmodic'] },
  { id: 'nausea-vomito', nome: 'Náuseas e vômitos', area: 'Gastrointestinal', a: ['nausea', 'vomito', 'emese', 'antiemetic', 'cinetose'] },
  { id: 'hepatite-autoimune', nome: 'Hepatite autoimune e colangite biliar', area: 'Gastrointestinal', a: ['hepatite autoimune', 'colangite biliar'] },
  { id: 'esteatose-hepatica', nome: 'Doença hepática esteatótica (MASLD)', area: 'Gastrointestinal', a: ['esteatose', 'figado gorduroso', 'masld', 'nash', 'esteatoepatite'] },
  { id: 'hemorroidas', nome: 'Doença hemorroidária e fissura anal', area: 'Gastrointestinal', a: ['hemorroida', 'fissura anal', 'plicoma', 'trombose hemorroidaria'] },
  { id: 'dispepsia-funcional', nome: 'Dispepsia funcional e epigastralgia', area: 'Gastrointestinal', a: ['dispepsia funcional', 'epigastralgia', 'empachamento', 'plenitude pos-prandial'] },
  { id: 'doenca-celiaca', nome: 'Doença celíaca e enteropatia por glúten', area: 'Gastrointestinal', a: ['doenca celiaca', 'enteropatia por gluten', 'intolerancia a gluten', 'sensibilidade ao gluten', 'dermatite herpetiforme'] },

  // ---------------- Saúde Mental ----------------
  { id: 'depressao', nome: 'Depressão', area: 'Saúde Mental', a: ['depress'] },
  { id: 'ansiedade', nome: 'Ansiedade, pânico, TOC e fobias', area: 'Saúde Mental', a: ['ansiedade', '\\btag\\b', 'panico', 'fobia', '\\btoc\\b', 'disforico'] },
  { id: 'insonia', nome: 'Insônia', area: 'Saúde Mental', a: ['insonia'] },
  { id: 'bipolar', nome: 'Transtorno bipolar', area: 'Saúde Mental', a: ['bipolar', 'mania', 'ciclagem', 'estabilizador de humor', 'estabilizacao de humor'] },
  { id: 'esquizofrenia', nome: 'Esquizofrenia e psicoses', area: 'Saúde Mental', a: ['esquizofreni', 'psicose', 'psicotic', 'esquizoafetivo', 'delirio'] },
  { id: 'agitacao', nome: 'Agitação psicomotora / delirium', area: 'Saúde Mental', a: ['agitacao', 'delirium'] },
  { id: 'autismo', nome: 'Transtorno do espectro autista', area: 'Saúde Mental', a: ['autismo', '\\btea\\b'] },
  { id: 'tabagismo', nome: 'Tabagismo', area: 'Saúde Mental', a: ['tabagismo', 'nicotina'] },
  { id: 'dependencia-alcool', nome: 'Dependência de álcool e opioides', area: 'Saúde Mental', a: ['alcoolismo', 'dependencia de alcool', 'abstinencia', 'dependencia de opioide', 'intoxicacao por opioide'] },
  { id: 'depressao-pos-parto', nome: 'Depressão pós-parto e transtornos puerperais', area: 'Saúde Mental', a: ['depressao pos-parto', 'depressao puerperal', 'transtorno puerperal', 'puerperio depressao'] },

  // ---------------- Neurologia ----------------
  { id: 'epilepsia', nome: 'Epilepsia e crises convulsivas', area: 'Neurologia', a: ['epilepsia', 'convuls', 'crise epileptica', 'estado de mal', 'crises tonico-clonicas'] },
  { id: 'enxaqueca', nome: 'Enxaqueca e cefaleias', area: 'Neurologia', a: ['enxaqueca', 'migranea', 'cefaleia'] },
  { id: 'dor-neuropatica', nome: 'Dor neuropática e neuralgias', area: 'Neurologia', a: ['dor neuropatica', 'neuralgia', 'neuropatia', 'polineuropatia', 'neurite'] },
  { id: 'parkinson', nome: 'Doença de Parkinson e parkinsonismo', area: 'Neurologia', a: ['parkinson', 'extrapiramidal', 'sindrome das pernas inquietas'] },
  { id: 'alzheimer', nome: 'Alzheimer e demências', area: 'Neurologia', a: ['alzheimer', 'demencia'] },
  { id: 'esclerose-multipla', nome: 'Esclerose múltipla e doenças neurodegenerativas', area: 'Neurologia', a: ['esclerose multipla', 'esclerose lateral', '\\bela\\b', 'miastenia', 'atrofia muscular espinhal'] },
  { id: 'tremor', nome: 'Tremor essencial e tiques', area: 'Neurologia', a: ['tremor', 'tourette', 'tique'] },
  { id: 'vertigem', nome: 'Vertigem e labirintopatias', area: 'Neurologia', a: ['vertigem', 'labirint', 'tontura'] },
  { id: 'cefaleia-tensional', nome: 'Cefaleia tensional', area: 'Neurologia', a: ['cefaleia tensional', 'dor de cabeca tensional', 'cefaleia em aperto'] },
  { id: 'herpes-zoster-neuralgia', nome: 'Neuralgia pós-herpética', area: 'Neurologia', a: ['neuralgia pos-herpetica', 'dor pos-zoster', 'dor do zoster'] },

  // ---------------- Dor e Osteomuscular ----------------
  { id: 'dor-febre', nome: 'Dor e febre', area: 'Dor e Osteomuscular', a: ['analgesi', 'febre', 'antipiretic', 'antitermic', 'algic', 'dor leve', 'dor aguda', 'dor moderada', 'dores ', 'dor e febre', 'dor de cabeca', 'alivio da dor', 'dor pos-operatoria', 'colicas'] },
  { id: 'osteoartrite-lombalgia', nome: 'Osteoartrite e lombalgia', area: 'Dor e Osteomuscular', a: ['osteoartrite', 'artrose', 'lombalgia', 'osteomuscular', 'musculoesquelet', 'espasmo muscular', 'contratura', 'cauda equina', 'lombociatalgia'] },
  { id: 'fibromialgia', nome: 'Fibromialgia', area: 'Dor e Osteomuscular', a: ['fibromialgia'] },
  { id: 'gota', nome: 'Gota e hiperuricemia', area: 'Dor e Osteomuscular', a: ['\\bgota\\b', 'hiperuricemia', 'crise de gota'] },
  { id: 'dor-cronica-opioide', nome: 'Dor crônica refratária e cuidados paliativos', area: 'Dor e Osteomuscular', a: ['dor cronica refrataria', 'cuidados paliativos', 'dor oncologica', 'dor intensa'] },
  { id: 'tendinopatia-ombro', nome: 'Tendinopatia do manguito rotador e bursite subacromial', area: 'Dor e Osteomuscular', a: ['manguito rotador', 'tendinopatia de ombro', 'tendinopatia do ombro', 'bursite subacromial', 'dor no ombro', 'ombro doloroso'] },
  { id: 'hernia-disco-ciatalgia', nome: 'Lombociatalgia e hérnia de disco lombar', area: 'Dor e Osteomuscular', a: ['lombociatalgia', 'hernia de disco', 'dor ciatica', 'ciatalgia', 'ciatico', 'radiculopatia lombar'] },
  { id: 'fascite-plantar', nome: 'Fascite plantar e dor no retropé', area: 'Dor e Osteomuscular', a: ['fascite plantar', 'dor no calcanhar', 'esporao', 'dor no retrope', 'fasceite plantar'] },
  { id: 'dtm-dor-orofacial', nome: 'Disfunção temporomandibular e dor orofacial', area: 'Dor e Osteomuscular', a: ['disfuncao temporomandibular', '\\bdtm\\b', 'dor orofacial', 'bruxismo', 'articulacao temporomandibular', '\\batm\\b'] },

  // ---------------- Reumatologia e Imunologia ----------------
  { id: 'artrite-reumatoide', nome: 'Artrite reumatoide e AIJ', area: 'Reumatologia e Imunologia', a: ['artrite reumatoide', 'artrite idiopatica'] },
  { id: 'lupus', nome: 'Lúpus eritematoso sistêmico', area: 'Reumatologia e Imunologia', a: ['lupus', '\\bles\\b'] },
  { id: 'espondiloartrites', nome: 'Espondilite, artrite psoriásica e psoríase', area: 'Reumatologia e Imunologia', a: ['espondilite', 'artrite psoriasica', 'psoriasica', 'psoriase', 'artrite reativa'] },
  { id: 'doencas-autoimunes-outras', nome: 'Outras doenças autoimunes (miopatias, esclerose sistêmica...)', area: 'Reumatologia e Imunologia', a: ['miopatia', 'dermatomiosite', 'esclerose sistemica', 'vasculite', 'sjogren', 'uveite'] },

  // ---------------- Saúde da Mulher e Urologia ----------------
  { id: 'vaginose', nome: 'Vaginoses e vulvovaginites', area: 'Saúde da Mulher e Urologia', a: ['vaginose', 'tricomoniase', 'vaginite', 'vulvovaginite', 'candidiase vaginal', 'colpite'] },
  { id: 'gestacao', nome: 'Gestação e pré-natal', area: 'Saúde da Mulher e Urologia', a: ['gestacao', 'gestante', 'pre-natal', 'prenatal', 'pre-eclampsia', 'preeclampsia', 'eclampsia', 'defeitos do tubo neural', 'puerperio'] },
  { id: 'contracepcao', nome: 'Contracepção e planejamento familiar', area: 'Saúde da Mulher e Urologia', a: ['contracep', 'planejamento familiar', 'anticoncepcional'] },
  { id: 'climaterio', nome: 'Climatério e menopausa', area: 'Saúde da Mulher e Urologia', a: ['climaterio', 'menopausa', 'fogachos', 'sintomas vasomotores', 'terapia hormonal'] },
  { id: 'sangramento-uterino', nome: 'Sangramento uterino e alterações menstruais', area: 'Saúde da Mulher e Urologia', a: ['sangramento uterino', 'menorragia', 'amenorreia', 'endometriose', 'dismenorreia', 'hemorragia pos-parto', 'hemorragia puerperal'] },
  { id: 'hpb', nome: 'Hiperplasia prostática benigna', area: 'Saúde da Mulher e Urologia', a: ['prostatica', '\\bhpb\\b', 'prostatite'] },
  { id: 'disfuncao-eretil', nome: 'Disfunção erétil / hipertensão pulmonar', area: 'Saúde da Mulher e Urologia', a: ['disfuncao eretil'] },
  { id: 'incontinencia', nome: 'Bexiga hiperativa e incontinência', area: 'Saúde da Mulher e Urologia', a: ['bexiga hiperativa', 'incontinencia urinaria', 'enurese'] },
  { id: 'mastite', nome: 'Mastite puerperal e abscesso mamário', area: 'Saúde da Mulher e Urologia', a: ['mastite', 'abscesso mamario', 'ingurgitamento mamario', 'fissura mamilar'] },
  { id: 'dismenorreia', nome: 'Dismenorreia e cólica menstrual', area: 'Saúde da Mulher e Urologia', a: ['dismenorreia', 'colica menstrual', 'dor pelvica catamenial'] },
  { id: 'prostatite', nome: 'Prostatite aguda e crônica', area: 'Saúde da Mulher e Urologia', a: ['prostatite', 'dor prostatica', 'prostatodinia'] },

  // ---------------- Renal, Sangue e Transplante ----------------
  { id: 'anemia', nome: 'Anemia', area: 'Renal, Sangue e Transplante', a: ['anemia'] },
  { id: 'drc', nome: 'Doença renal crônica', area: 'Renal, Sangue e Transplante', a: ['doenca renal cronica', '\\bdrc\\b', 'nefropatia', 'sindrome nefrotica', 'dmo-drc', 'hiperfosfatemia', 'hiperparatireoidismo'] },
  { id: 'transplante', nome: 'Transplante e imunossupressão', area: 'Renal, Sangue e Transplante', a: ['transplante', 'rejeicao'] },
  { id: 'hematologia-outras', nome: 'Doenças hematológicas (PTI, aplasia, hemofilia...)', area: 'Renal, Sangue e Transplante', a: ['\\bpti\\b', 'falencia medular', 'anemia aplastica', 'hemofilia', 'anemia falciforme', 'talassemia', 'neutropenia'] },
  { id: 'litiase-urinaria', nome: 'Nefrolitíase e cólica nefrética', area: 'Renal, Sangue e Transplante', a: ['litiase', 'calculo renal', 'colica nefretica', 'nefrolitiase', 'calculo ureteral'] },

  // ---------------- Pele e Olhos ----------------
  { id: 'dermatite', nome: 'Dermatites e eczemas', area: 'Pele e Olhos', a: ['dermatite', 'eczema', 'dermatoses', 'dermatose'] },
  { id: 'acne', nome: 'Acne e rosácea', area: 'Pele e Olhos', a: ['acne', 'rosacea'] },
  { id: 'queimaduras-feridas', nome: 'Queimaduras, feridas e antissepsia', area: 'Pele e Olhos', a: ['queimadura', 'cicatriz', 'ferida', 'antissepsia', 'antisseptico', 'curativo', 'ulceras de pressao'] },
  { id: 'glaucoma', nome: 'Glaucoma e hipertensão ocular', area: 'Pele e Olhos', a: ['glaucoma', 'hipertensao ocular'] },
  { id: 'conjuntivite', nome: 'Conjuntivite e olho seco', area: 'Pele e Olhos', a: ['conjuntivite', 'olho seco', 'ceratoconjuntivite'] },
  { id: 'dermatoses-graves', nome: 'Dermatoses graves (psoríase, vitiligo, pênfigo...)', area: 'Pele e Olhos', a: ['vitiligo', 'penfigo', 'hidradenite', 'dermatite atopica grave', 'ictiose'] },
  { id: 'dermatite-seborreica', nome: 'Dermatite seborreica', area: 'Pele e Olhos', a: ['dermatite seborreica', 'caspa', 'crosta lactea'] },
  { id: 'estomatite-aftosa', nome: 'Estomatite aftosa recorrente e aftas orais', area: 'Pele e Olhos', a: ['estomatite aftosa', 'afta', 'aftas orais', 'aftose oral', 'ulceras aftosas'] }
];