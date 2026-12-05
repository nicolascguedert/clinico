/**
 * data/farmacoterapia-bidirecional.js
 * Guia de Farmacoterapia Bidirecional para UBS (condições, medicamento → diagnóstico, multi-indicação, monitorização).
 *
 * ARQUIVO GERADO por tools/converter-guias.mjs a partir de fontes/*.txt.
 * Não edite à mão: altere o .txt de origem e rode  node tools/converter-guias.mjs
 */

export const CONDICOES_FLUXO1 = [
 {
  "id": "cbaf-hipertensao-arterial-sistemica-has",
  "grupo": "CBAF",
  "area": "Atenção Primária",
  "titulo": "Hipertensão Arterial Sistêmica (HAS)",
  "blocos": [
   {
    "titulo": "Medicamentos de Primeira Linha na UBS",
    "itens": [
     {
      "rotulo": "Tiazídicos",
      "texto": "Hidroclorotiazida 25 mg (comprimido)."
     },
     {
      "rotulo": "Inibidores da ECA (IECA)",
      "texto": "Maleato de enalapril 5 mg, 10 mg e 20 mg; Captopril 25 mg."
     },
     {
      "rotulo": "Bloqueadores dos Receptores de Angiotensina (BRA)",
      "texto": "Losartana potássica 50 mg."
     },
     {
      "rotulo": "Bloqueadores dos Canais de Cálcio (BCC)",
      "texto": "Besilato de anlodipino 5 mg e 10 mg."
     }
    ]
   },
   {
    "titulo": "Medicamentos de Segunda/Terceira Linha ou com Indicações Específicas",
    "itens": [
     {
      "rotulo": "Betabloqueadores",
      "texto": "Succinato de metoprolol 25 mg, 50 mg e 100 mg (liberação prolongada); Atenolol 50 mg e 100 mg; Carvedilol 3,125 mg, 6,25 mg, 12,5 mg e 25 mg; Cloridrato de propranolol 10 mg e 40 mg."
     },
     {
      "rotulo": "Antagonista da Aldosterona",
      "texto": "Espironolactona 25 mg e 100 mg."
     },
     {
      "rotulo": "Alfa-1 Bloqueador",
      "texto": "Mesilato de doxazosina 2 mg e 4 mg (útil na coocorrência de HPB)."
     },
     {
      "rotulo": "Simpatolítico Central",
      "texto": "Metildopa 250 mg (seguro e de escolha na gestação); Hidralazina 25 mg e 50 mg."
     }
    ]
   }
  ],
  "encaminharEspecialista": "HAS estágio 3 refratária com 3 fármacos em doses otimizadas (incluindo diurético), suspeita de hipertensão secundária (feocromocitoma, hiperaldosteronismo, estenose de artéria renal).",
  "encaminharEmergencia": "Emergência hipertensiva (PA ≥ 180x120 mmHg com lesão aguda de órgão-alvo: encefalopatia hipertensiva, AVC, edema agudo de pulmão, SCA, dissecção aórtica)."
 },
 {
  "id": "cbaf-diabetes-mellitus-tipo-2-dm2",
  "grupo": "CBAF",
  "area": "Atenção Primária",
  "titulo": "Diabetes Mellitus Tipo 2 (DM2)",
  "blocos": [
   {
    "titulo": "Medicamentos Orais no CBAF",
    "itens": [
     {
      "rotulo": "Biguanidas",
      "texto": "Cloridrato de metformina 500 mg e 850 mg (primeira linha, reduz risco cardiovascular e peso neutro/perda leve)."
     },
     {
      "rotulo": "Sulfonilureias",
      "texto": "Gliclazida 30 mg, 60 mg (liberação prolongada) e 80 mg; Glibenclamida 5 mg."
     }
    ]
   },
   {
    "titulo": "Insulinoterapia na UBS",
    "itens": [
     {
      "rotulo": "Insulina Humana NPH 100 UI/mL",
      "texto": "suspensão injetável em frasco ou caneta."
     },
     {
      "rotulo": "Insulina Humana Regular 100 UI/mL",
      "texto": "solução injetável em frasco ou caneta."
     },
     {
      "rotulo": "Insumos vinculados",
      "texto": "Seringas com agulha acoplada, agulhas para caneta, lancetas de punção digital e tiras reagentes para glicemia capilar."
     }
    ]
   },
   {
    "titulo": "Terapias Complementares / Inovações do SUS",
    "itens": [
     {
      "rotulo": "Inibidor de SGLT2 (Dapagliflozina 10 mg)",
      "texto": "Indicado para DM2 associado a alto risco de doença cardiovascular ou doença estabelecida e idade 40–64 anos, além de proteção cardiorrenal."
     }
    ]
   }
  ],
  "encaminharEspecialista": "DM2 de difícil controle com múltiplas falhas terapêuticas, presença de complicações microvasculares graves (retinopatia proliferativa ativa, pé diabético complexo).",
  "encaminharEmergencia": "Cetoacidose diabética (CAD), Estado Hiperglicêmico Hiperosmolar (EHH - glicemia > 600 mg/dL, desidratação grave, alteração do sensório), Hipoglicemia refratária não revertida com medidas orais/glicose IV."
 },
 {
  "id": "cbaf-dislipidemia-e-prevencao-cardiovascular",
  "grupo": "CBAF",
  "area": "Atenção Primária",
  "titulo": "Dislipidemia e Prevenção Cardiovascular",
  "blocos": [
   {
    "titulo": "Medicamentos Básicos (CBAF)",
    "itens": [
     {
      "rotulo": "",
      "texto": "Sinvastatina 10 mg, 20 mg e 40 mg comprimido."
     }
    ]
   },
   {
    "titulo": "Medicamentos Especializados (CEAF) para Casos Específicos / Alto Risco ou Intolerância",
    "itens": [
     {
      "rotulo": "",
      "texto": "Atorvastatina cálcica 10 mg, 20 mg, 40 mg e 80 mg."
     },
     {
      "rotulo": "",
      "texto": "Pravastatina sódica 10 mg, 20 mg e 40 mg."
     },
     {
      "rotulo": "",
      "texto": "Fibratos (Hipertrigliceridemia grave TG > 500 mg/dL): Bezafibrato 200 mg e 400 mg; Genfibrozila 600 mg e 900 mg; Ciprofibrato 100 mg; Fenofibrato 200 mg e 250 mg."
     }
    ]
   }
  ],
  "encaminharEspecialista": "Hipercolesterolemia familiar suspeita (LDL > 190 mg/dL refratário), hipertrigliceridemia severa não responsiva com pancreatites prévias.",
  "encaminharEmergencia": ""
 },
 {
  "id": "cbaf-asma-e-doenca-pulmonar-obstrutiva-cronica-dpoc",
  "grupo": "CBAF",
  "area": "Atenção Primária",
  "titulo": "Asma e Doença Pulmonar Obstrutiva Crônica (DPOC)",
  "blocos": [
   {
    "titulo": "Tratamento Inicial na UBS (CBAF)",
    "itens": [
     {
      "rotulo": "Corticoide Inalatório (CI)",
      "texto": "Dipropionato de beclometasona 50 mcg, 200 mcg, 250 mcg aerossol ou cápsula inalatória; Budesonida 200 mcg e 400 mcg cápsula/pó inalatório."
     },
     {
      "rotulo": "Beta-2 Agonista de Curta Duração (SABA)",
      "texto": "Sulfato de salbutamol 100 mcg/dose aerossol oral."
     },
     {
      "rotulo": "Anticolinérgico de Curta Duração (SAMA)",
      "texto": "Brometo de ipratrópio 0,25 mg/mL para inalação."
     },
     {
      "rotulo": "Exacerbações Leves/Moderadas na UBS",
      "texto": "Prednisona 5 mg e 20 mg oral; Fosfato sódico de prednisolona 1 mg/mL e 3 mg/mL solução oral."
     }
    ]
   },
   {
    "titulo": "Manejo da DPOC Estável na UBS",
    "itens": [
     {
      "rotulo": "",
      "texto": "Terapia combinada CI + LABA (Formoterol + Budesonida 6/200 mcg ou 12/400 mcg)."
     }
    ]
   }
  ],
  "encaminharEspecialista": "Asma grave não controlada candidata a biológicos: Omalizumabe, Mepolizumabe, Benralizumabe. DPOC avançada necessitando de dupla broncodilatação LAMA+LABA: Brometo de Tiotrópio + Olodaterol ou Brometo de Umeclidínio + Vilanterol.",
  "encaminharEmergencia": "Crise asmática grave (incapacidade de falar frases completas, uso de musculatura acessória, sibilos silenciosos, SpO2 < 90% em ar ambiente, refratariedade ao salbutamol/ipratrópio inalatórios); Exacerbação de DPOC com insuficiência respiratória aguda."
 },
 {
  "id": "cbaf-infeccoes-comuns-na-atencao-primaria",
  "grupo": "CBAF",
  "area": "Atenção Primária",
  "titulo": "Infecções Comuns na Atenção Primária",
  "blocos": [
   {
    "titulo": "Infecções de Vias Aéreas Superiores (Faringoamigdalite bacteriana, Otite, Rinossinusite)",
    "itens": [
     {
      "rotulo": "",
      "texto": "Amoxicilina 500 mg ou 250 mg/5 mL."
     },
     {
      "rotulo": "",
      "texto": "Amoxicilina + Clavulanato de Potássio (500/125 mg ou 250/62,5 mg por 5 mL)."
     },
     {
      "rotulo": "",
      "texto": "Penicilina G Benzatina (Benzilpenicilina benzatina) 600.000 UI e 1.200.000 UI injetável."
     },
     {
      "rotulo": "",
      "texto": "Azitromicina 500 mg comprimido ou 40 mg/mL suspensão (em alérgicos à penicilina)."
     }
    ]
   },
   {
    "titulo": "Infecções Urinárias (Cistite não complicada)",
    "itens": [
     {
      "rotulo": "",
      "texto": "Nitrofurantoína 100 mg."
     },
     {
      "rotulo": "",
      "texto": "Sulfametoxazol + Trimetoprima 400/80 mg ou 40/8 mg/mL."
     },
     {
      "rotulo": "",
      "texto": "Ciprofloxacino 500 mg (reservado para pielonefrite ou resistência documentada)."
     }
    ]
   },
   {
    "titulo": "Infecções de Pele e Partes Moles (Impetigo, Celulite, Erisipela leve)",
    "itens": [
     {
      "rotulo": "",
      "texto": "Cefalexina 500 mg comprimido/cápsula e 250 mg/5 mL."
     },
     {
      "rotulo": "",
      "texto": "Mupirocina 20 mg/g pomada."
     },
     {
      "rotulo": "",
      "texto": "Permanganato de potássio 100 mg para compressas locais."
     }
    ]
   },
   {
    "titulo": "Infecções Parasitárias e Fúngicas",
    "itens": [
     {
      "rotulo": "",
      "texto": "Parasitoses intestinais: Albendazol 400 mg; Ivermectina 6 mg."
     },
     {
      "rotulo": "",
      "texto": "Micoses superficiais e candidíase: Fluconazol 150 mg; Nistatina suspensão oral; Nitrato de miconazol creme vaginal/dermatológico; Cetoconazol xampu 2%."
     },
     {
      "rotulo": "",
      "texto": "Escabiose e pediculose: Permetrina 1% ou 5% loção; Ivermectina oral."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": "Sepse/choque séptico, celulite facial rapidamente expansiva/periorbitária, pielonefrite com sinais de toxemia ou vômitos incoercíveis, epiglotite, abscesso periamigdaliano com trismo."
 },
 {
  "id": "cbaf-saude-mental-basica-ansiedade-depressao-leve-a-moderada-inso",
  "grupo": "CBAF",
  "area": "Atenção Primária",
  "titulo": "Saúde Mental Básica (Ansiedade, Depressão Leve a Moderada, Insônia)",
  "blocos": [
   {
    "titulo": "Antidepressivos Inibidores Seletivos da Recaptação de Serotonina (ISRS)",
    "itens": [
     {
      "rotulo": "",
      "texto": "Cloridrato de fluoxetina 20 mg."
     },
     {
      "rotulo": "",
      "texto": "Sertralina 50 mg."
     },
     {
      "rotulo": "",
      "texto": "Escitalopram 10 mg / Citalopram 20 mg."
     }
    ]
   },
   {
    "titulo": "Antidepressivos Tricíclicos (ADTs)",
    "itens": [
     {
      "rotulo": "",
      "texto": "Cloridrato de amitriptilina 25 mg e 75 mg (útil também em enxaqueca e dor crônica/fibromialgia)."
     },
     {
      "rotulo": "",
      "texto": "Cloridrato de nortriptilina 10 mg, 25 mg, 50 mg e 75 mg."
     },
     {
      "rotulo": "",
      "texto": "Imipramina 25 mg."
     }
    ]
   },
   {
    "titulo": "Manejo Agudo de Crise / Insônia Severa Refratária",
    "itens": [
     {
      "rotulo": "",
      "texto": "Benzodiazepínicos em curto prazo: Clonazepam 2 mg e 2,5 mg/mL gotas; Diazepam 5 mg e 10 mg."
     }
    ]
   }
  ],
  "encaminharEspecialista": "Depressão refratária com falha a dois ISRS, Transtorno Bipolar descompensado, ideação suicida persistente estruturada, surto psicótico.",
  "encaminharEmergencia": "Tentativa de suicídio recente ou risco iminente de auto/heteroagressão, agitação psicomotora refratária com risco físico iminente, intoxicação exógena medicamentosa aguda."
 },
 {
  "id": "cbaf-doencas-osteomusculares-e-dor-comum-na-atencao-basica",
  "grupo": "CBAF",
  "area": "Atenção Primária",
  "titulo": "Doenças Osteomusculares e Dor Comum na Atenção Básica",
  "blocos": [
   {
    "titulo": "Dor Leve a Moderada, Osteoartrite, Lombalgia Inespecífica",
    "itens": [
     {
      "rotulo": "",
      "texto": "Dipirona sódica 500 mg comprimido ou 500 mg/mL gotas."
     },
     {
      "rotulo": "",
      "texto": "Paracetamol 500 mg e 200 mg/mL gotas."
     },
     {
      "rotulo": "",
      "texto": "Ibuprofeno 200 mg, 300 mg, 600 mg e suspensão 50 mg/mL."
     },
     {
      "rotulo": "",
      "texto": "Nimesulida 100 mg comprimido."
     },
     {
      "rotulo": "",
      "texto": "Relaxante muscular: Ciclobenzaprina 5 mg comprimido."
     },
     {
      "rotulo": "",
      "texto": "Opioide fraco: Fosfato de codeína 30 mg."
     },
     {
      "rotulo": "",
      "texto": "Fitoterápico padronizado: Garra-do-diabo (Harpagophytum procumbens) e Salgueiro (Salix alba)."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-artrite-reumatoide-ar",
  "grupo": "ESPECIALIZADO",
  "area": "Reumatologia e Conectivopatias",
  "titulo": "Artrite Reumatoide (AR)",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "Manejo inicial na UBS",
      "texto": "Sintomáticos (AINEs, prednisona em baixas doses enquanto aguarda regulação)."
     },
     {
      "rotulo": "Especialista (Reumatologia)",
      "texto": "Confirmação diagnóstica (FR, anti-CCP, radiografias)."
     },
     {
      "rotulo": "Medicamentos do CEAF dispensados via PCDT",
      "texto": "Metotrexato 2,5 mg oral ou 25 mg/mL injetável, Sulfassalazina 500 mg, Leflunomida 20 mg, Hidroxicloroquina 400 mg, Imunobiológicos/Anti-TNF (Adalimumabe, Etanercepte, Infliximabe, Golimumabe, Certolizumabe), Inibidores de JAK (Tofacitinibe, Baricitinibe, Upadacitinibe), Abatacepte, Rituximabe."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-lupus-eritematoso-sistemico-les",
  "grupo": "ESPECIALIZADO",
  "area": "Reumatologia e Conectivopatias",
  "titulo": "Lúpus Eritematoso Sistêmico (LES)",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "CEAF",
      "texto": "Hidroxicloroquina 400 mg, Azatioprina 50 mg, Micofenolato de mofetila 500 mg, Ciclofosfamida, Talidomida."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-espondilite-ancilosante-ea-e-artrite-psoriaca",
  "grupo": "ESPECIALIZADO",
  "area": "Reumatologia e Conectivopatias",
  "titulo": "Espondilite Ancilosante (EA) e Artrite Psoríaca",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "CEAF",
      "texto": "Sulfassalazina, Metotrexato, Adalimumabe, Etanercepte, Secuquinumabe, Golimumabe."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-osteoporose-grave-com-fratura-ou-falha-terapeutica",
  "grupo": "ESPECIALIZADO",
  "area": "Reumatologia e Conectivopatias",
  "titulo": "Osteoporose Grave com Fratura ou Falha Terapêutica",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "Na UBS",
      "texto": "Alendronato 70 mg + Carbonato de cálcio e vitamina D."
     },
     {
      "rotulo": "No Especialista/CEAF",
      "texto": "Risedronato 35 mg, Raloxifeno 60 mg, Calcitonina, Pamidronato, Ácido Zoledrônico 5 mg/100 mL, Romosozumabe 90 mg/mL."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-doenca-de-alzheimer",
  "grupo": "ESPECIALIZADO",
  "area": "Neurologia e Demências",
  "titulo": "Doença de Alzheimer",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "Triagem na UBS",
      "texto": "Mini-mental, teste do desenho do relógio, exames para afastar causas reversíveis de demência (VDRL, HIV, TSH, B12, TC de crânio)."
     },
     {
      "rotulo": "CEAF via Neurologia/Geriatria",
      "texto": "Inibidores da acetilcolinesterase (Cloridrato de Donepezila 5 e 10 mg; Bromidrato de Galantamina 8, 16 e 24 mg; Rivastigmina 1,5 a 6 mg oral ou adesivo transdérmico 9 mg e 18 mg); Antagonista NMDA (Cloridrato de Memantina 10 mg)."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-doenca-de-parkinson",
  "grupo": "ESPECIALIZADO",
  "area": "Neurologia e Demências",
  "titulo": "Doença de Parkinson",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "Na UBS",
      "texto": "Levodopa + Benserazida 100/25 mg e 200/50 mg; Biperideno 2 mg (para tremor induzido por neurolépticos)."
     },
     {
      "rotulo": "CEAF Especializado",
      "texto": "Dicloridrato de Pramipexol 0,125, 0,25 e 1 mg, Amantadina 100 mg, Rasagilina 1 mg, Entacapona 200 mg, Selegilina 5 mg, Rivastigmina (para demência associada ao Parkinson)."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-epilepsia-refrataria",
  "grupo": "ESPECIALIZADO",
  "area": "Neurologia e Demências",
  "titulo": "Epilepsia Refratária",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "Na UBS",
      "texto": "Fenobarbital, Fenitoína, Carbamazepina, Ácido Valproico."
     },
     {
      "rotulo": "CEAF via Neurologia",
      "texto": "Lamotrigina, Levetiracetam, Topiramato, Clobazam, Vigabatrina, Etossuximida, Canabidiol (CBD)."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-esclerose-multipla-em-e-doencas-neurodegenerativas",
  "grupo": "ESPECIALIZADO",
  "area": "Neurologia e Demências",
  "titulo": "Esclerose Múltipla (EM) e Doenças Neurodegenerativas",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "CEAF",
      "texto": "Betainterferona 1a e 1b, Acetato de Glatirâmer, Fumarato de Dimetila, Teriflunomida, Fingolimode, Natalizumabe, Cladribina, Alentuzumabe; Riluzol (para ELA); Nusinersena, Risdiplam e Onasemnogeno abeparvoveque (AME 5q)."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-doenca-inflamatoria-intestinal-crohn-e-retocolite-ulcerativa",
  "grupo": "ESPECIALIZADO",
  "area": "Gastroenterologia",
  "titulo": "Doença Inflamatória Intestinal (Crohn e Retocolite Ulcerativa)",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "CEAF",
      "texto": "Mesalazina oral (400 mg, 500 mg, 800 mg e sachê 2g granulado) e tópica retal (supositórios 250, 500, 1000 mg e enema); Azatioprina 50 mg; Infliximabe, Adalimumabe, Vedolizumabe, Ustequinumabe, Certolizumabe."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-hepatite-autoimune-e-colangite-biliar-primaria",
  "grupo": "ESPECIALIZADO",
  "area": "Gastroenterologia",
  "titulo": "Hepatite Autoimune e Colangite Biliar Primária",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "CEAF",
      "texto": "Ácido Ursodesoxicólico 50 mg, 150 mg e 300 mg; Azatioprina."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-insuficiencia-cardiaca-com-fracao-de-ejecao-reduzida-icfer-n",
  "grupo": "ESPECIALIZADO",
  "area": "Cardiologia Avançada e Nefrologia",
  "titulo": "Insuficiência Cardíaca com Fração de Ejeção Reduzida (ICFEr NYHA II-IV)",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "Manejo inicial UBS",
      "texto": "Enalapril/Losartana + Betabloqueador (Carvedilol ou Metoprolol) + Espironolactona + Furosemida."
     },
     {
      "rotulo": "Otimização Especializada / PCDT CEAF",
      "texto": "Sacubitril Valsartana Sódica 50 mg, 100 mg e 200 mg; Dapagliflozina 10 mg."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-disturbio-mineral-e-osseo-na-drc-dmo-drc-estagios-4-e-5",
  "grupo": "ESPECIALIZADO",
  "area": "Cardiologia Avançada e Nefrologia",
  "titulo": "Distúrbio Mineral e Ósseo na DRC (DMO-DRC) / Estágios 4 e 5",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "CEAF",
      "texto": "Calcitriol, Paricalcitol injetável, Carbonato de sevelâmer / Cloridrato de sevelâmer 800 mg, Cloridrato de Cinacalcete 30 mg e 60 mg."
     },
     {
      "rotulo": "Anemia da DRC",
      "texto": "Alfaepoetina 1.000 a 10.000 UI, Sacarato de óxido/hidróxido férrico injetável."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-esquizofrenia-refrataria-e-transtorno-bipolar-refratario",
  "grupo": "ESPECIALIZADO",
  "area": "Psiquiatria de Maior Complexidade",
  "titulo": "Esquizofrenia Refratária e Transtorno Bipolar Refratário",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "CEAF",
      "texto": "Antipsicóticos Atípicos de alto custo: Olanzapina 5 mg e 10 mg; Quetiapina 25 mg, 100 mg, 200 mg e 300 mg; Risperidona solução oral e comprimidos; Ziprasidona; Clozapina 25 mg e 100 mg (indicada na esquizofrenia resistente e risco de suicídio)."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "esp-transtorno-do-espectro-do-autismo-tea-com-agressividade-refr",
  "grupo": "ESPECIALIZADO",
  "area": "Psiquiatria de Maior Complexidade",
  "titulo": "Transtorno do Espectro do Autismo (TEA) com Agressividade Refratária",
  "blocos": [
   {
    "titulo": "",
    "itens": [
     {
      "rotulo": "CEAF",
      "texto": "Risperidona solução oral e comprimidos."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": ""
 },
 {
  "id": "emerg-sindrome-coronariana-aguda",
  "grupo": "EMERGENCIA",
  "area": "Cardiovasculares",
  "titulo": "Síndrome Coronariana Aguda",
  "blocos": [
   {
    "titulo": "Conduta inicial na UBS e encaminhamento",
    "itens": [
     {
      "rotulo": "",
      "texto": "Síndrome Coronariana Aguda (Dor precordial típica, alterações ao ECG): Administrar dose de ataque de AAS 200–300 mg mastigado + Nitrato sublingual (se PA sistólica > 100 mmHg e sem uso recente de inibidor de PDE-5) + Clopidogrel 300 mg ➔ SAMU 192 imediato."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": "Síndrome Coronariana Aguda (Dor precordial típica, alterações ao ECG): Administrar dose de ataque de AAS 200–300 mg mastigado + Nitrato sublingual (se PA sistólica > 100 mmHg e sem uso recente de inibidor de PDE-5) + Clopidogrel 300 mg ➔ SAMU 192 imediato."
 },
 {
  "id": "emerg-edema-agudo-de-pulmao",
  "grupo": "EMERGENCIA",
  "area": "Cardiovasculares",
  "titulo": "Edema Agudo de Pulmão",
  "blocos": [
   {
    "titulo": "Conduta inicial na UBS e encaminhamento",
    "itens": [
     {
      "rotulo": "",
      "texto": "Edema Agudo de Pulmão (EAP hipertensivo/cardiogênico): Furosemida EV, oxigenoterapia, sentar o paciente, nitrato SL ➔ Transferência urgente."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": "Edema Agudo de Pulmão (EAP hipertensivo/cardiogênico): Furosemida EV, oxigenoterapia, sentar o paciente, nitrato SL ➔ Transferência urgente."
 },
 {
  "id": "emerg-acidente-vascular-cerebral",
  "grupo": "EMERGENCIA",
  "area": "Cardiovasculares",
  "titulo": "Acidente Vascular Cerebral",
  "blocos": [
   {
    "titulo": "Conduta inicial na UBS e encaminhamento",
    "itens": [
     {
      "rotulo": "",
      "texto": "Acidente Vascular Cerebral (AVC) em janela trombolítica: Estabilização de vias aéreas, glicemia capilar imediata, decúbito neutro, regulação prioritária (\"código AVC\")."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": "Acidente Vascular Cerebral (AVC) em janela trombolítica: Estabilização de vias aéreas, glicemia capilar imediata, decúbito neutro, regulação prioritária (\"código AVC\")."
 },
 {
  "id": "emerg-insuficiencia-respiratoria-aguda-grave-por-crise-asmatica-ex",
  "grupo": "EMERGENCIA",
  "area": "Respiratórias",
  "titulo": "Insuficiência Respiratória Aguda grave por crise asmática, exacerbação de DPOC ou pneumonite hipoxêmica não responsiva à nebulização inicial com broncodilatadores e corticoterapia oral/parenteral na sala de observação da UBS",
  "blocos": [
   {
    "titulo": "Conduta inicial na UBS e encaminhamento",
    "itens": [
     {
      "rotulo": "",
      "texto": "Insuficiência Respiratória Aguda grave por crise asmática, exacerbação de DPOC ou pneumonite hipoxêmica não responsiva à nebulização inicial com broncodilatadores e corticoterapia oral/parenteral na sala de observação da UBS."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": "Insuficiência Respiratória Aguda grave por crise asmática, exacerbação de DPOC ou pneumonite hipoxêmica não responsiva à nebulização inicial com broncodilatadores e corticoterapia oral/parenteral na sala de observação da UBS."
 },
 {
  "id": "emerg-sepse-grave-choque-septico",
  "grupo": "EMERGENCIA",
  "area": "Infecciosas / Choque",
  "titulo": "Sepse grave / Choque Séptico",
  "blocos": [
   {
    "titulo": "Conduta inicial na UBS e encaminhamento",
    "itens": [
     {
      "rotulo": "",
      "texto": "Sepse grave / Choque Séptico: Hipotensão refratária a fluidos, lactato alto, taquipneia, rebaixamento do nível de consciência. Iniciar ressuscitação volêmica salina na UBS e transferência de urgência."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": "Sepse grave / Choque Séptico: Hipotensão refratária a fluidos, lactato alto, taquipneia, rebaixamento do nível de consciência. Iniciar ressuscitação volêmica salina na UBS e transferência de urgência."
 },
 {
  "id": "emerg-anafilaxia-aguda",
  "grupo": "EMERGENCIA",
  "area": "Infecciosas / Choque",
  "titulo": "Anafilaxia aguda",
  "blocos": [
   {
    "titulo": "Conduta inicial na UBS e encaminhamento",
    "itens": [
     {
      "rotulo": "",
      "texto": "Anafilaxia aguda: Epinefrina (adrenalina) 1 mg/mL intramuscular na face anterolateral da coxa (0,3–0,5 mg em adultos) imediatamente, oxigênio, acesso venoso ➔ transferência imediata."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": "Anafilaxia aguda: Epinefrina (adrenalina) 1 mg/mL intramuscular na face anterolateral da coxa (0,3–0,5 mg em adultos) imediatamente, oxigênio, acesso venoso ➔ transferência imediata."
 },
 {
  "id": "emerg-estado-de-mal-epileptico",
  "grupo": "EMERGENCIA",
  "area": "Neurológicas / Psiquiátricas",
  "titulo": "Estado de Mal Epiléptico",
  "blocos": [
   {
    "titulo": "Conduta inicial na UBS e encaminhamento",
    "itens": [
     {
      "rotulo": "",
      "texto": "Estado de Mal Epiléptico (crises convulsivas contínuas > 5 min ou repetidas sem recuperação da consciência): Diazepam 10 mg endovenoso lento ou retal, garantir via aérea e transporte imediato."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": "Estado de Mal Epiléptico (crises convulsivas contínuas > 5 min ou repetidas sem recuperação da consciência): Diazepam 10 mg endovenoso lento ou retal, garantir via aérea e transporte imediato."
 },
 {
  "id": "emerg-agitacao-psicomotora-grave-com-alto-risco-para-si-e-terceiro",
  "grupo": "EMERGENCIA",
  "area": "Neurológicas / Psiquiátricas",
  "titulo": "Agitação Psicomotora Grave com alto risco para si e terceiros após contenção verbal e farmacológica emergencial",
  "blocos": [
   {
    "titulo": "Conduta inicial na UBS e encaminhamento",
    "itens": [
     {
      "rotulo": "",
      "texto": "Agitação Psicomotora Grave com alto risco para si e terceiros após contenção verbal e farmacológica emergencial (Haloperidol + Prometazina IM)."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": "Agitação Psicomotora Grave com alto risco para si e terceiros após contenção verbal e farmacológica emergencial (Haloperidol + Prometazina IM)."
 },
 {
  "id": "emerg-trabalho-de-parto-expulsivo-iminente-hemorragia-pos-parto-pr",
  "grupo": "EMERGENCIA",
  "area": "Gineco-Obstétricas",
  "titulo": "Trabalho de parto expulsivo iminente, hemorragia pós-parto, préeclâmpsia grave com iminência de eclâmpsia",
  "blocos": [
   {
    "titulo": "Conduta inicial na UBS e encaminhamento",
    "itens": [
     {
      "rotulo": "",
      "texto": "Trabalho de parto expulsivo iminente, hemorragia pós-parto, préeclâmpsia grave com iminência de eclâmpsia (cefaleia, escotomas visuais, dor epigástrica, PA ≥ 160x110 mmHg - administrar Sulfato de Magnésio conforme protocolo)."
     }
    ]
   }
  ],
  "encaminharEspecialista": "",
  "encaminharEmergencia": "Trabalho de parto expulsivo iminente, hemorragia pós-parto, préeclâmpsia grave com iminência de eclâmpsia (cefaleia, escotomas visuais, dor epigástrica, PA ≥ 160x110 mmHg - administrar Sulfato de Magnésio conforme protocolo)."
 }
];

export const FLUXO2_MEDICAMENTO_DIAGNOSTICO = [
 {
  "medicamentosRotulo": "Metformina",
  "medicamentos": [
   "Metformina"
  ],
  "classe": "Biguanida",
  "diagnosticos": [
   "DM2",
   "Síndrome dos Ovários Policísticos (SOP)",
   "Pré-diabetes",
   "Esteatose hepática metabólica"
  ]
 },
 {
  "medicamentosRotulo": "Gliclazida / Glibenclamida",
  "medicamentos": [
   "Gliclazida",
   "Glibenclamida"
  ],
  "classe": "Sulfonilureias",
  "diagnosticos": [
   "DM2 exclusivamente"
  ]
 },
 {
  "medicamentosRotulo": "Dapagliflozina",
  "medicamentos": [
   "Dapagliflozina"
  ],
  "classe": "Inibidor de SGLT2",
  "diagnosticos": [
   "DM2",
   "Insuficiência Cardíaca com Fração Reduzida (ICFEr)",
   "Doença Renal Crônica (atenuação de progressão)"
  ]
 },
 {
  "medicamentosRotulo": "Enalapril / Captopril / Losartana",
  "medicamentos": [
   "Enalapril",
   "Captopril",
   "Losartana"
  ],
  "classe": "IECA / BRA",
  "diagnosticos": [
   "Hipertensão arterial sistêmica",
   "Insuficiência cardíaca com fração de ejeção reduzida",
   "Nefropatia diabética / Doença renal crônica com proteinúria"
  ]
 },
 {
  "medicamentosRotulo": "Espironolactona",
  "medicamentos": [
   "Espironolactona"
  ],
  "classe": "Diurético poupador de potássio / Antialdosterona",
  "diagnosticos": [
   "Hipertensão arterial resistente",
   "Insuficiência cardíaca com fração reduzida",
   "Ascite por cirrose hepática",
   "Acne da mulher adulta / SOP",
   "Hiperaldosteronismo"
  ]
 },
 {
  "medicamentosRotulo": "Carvedilol / Metoprolol",
  "medicamentos": [
   "Carvedilol",
   "Metoprolol"
  ],
  "classe": "Betabloqueadores cardiovasculares",
  "diagnosticos": [
   "HAS",
   "Insuficiência cardíaca",
   "Cardiopatia isquêmica / pós-infarto",
   "Arritmias / Fibrilação atrial"
  ]
 },
 {
  "medicamentosRotulo": "Propranolol",
  "medicamentos": [
   "Propranolol"
  ],
  "classe": "Betabloqueador não-seletivo",
  "diagnosticos": [
   "HAS",
   "Enxaqueca (profilaxia)",
   "Tremor essencial",
   "Tireotoxicose/hipertireoidismo (controle adrenérgico)",
   "Ansiedade de desempenho",
   "Hipertensão portal / varizes esofágicas"
  ]
 },
 {
  "medicamentosRotulo": "Anlodipino",
  "medicamentos": [
   "Anlodipino"
  ],
  "classe": "Bloqueador dos canais de cálcio diidropiridínico",
  "diagnosticos": [
   "Hipertensão arterial",
   "Angina do peito estável / vasoespástica",
   "Fenômeno de Raynaud"
  ]
 },
 {
  "medicamentosRotulo": "Furosemida",
  "medicamentos": [
   "Furosemida"
  ],
  "classe": "Diurético de alça",
  "diagnosticos": [
   "Edema periférico / sobrecarga hídrica",
   "Insuficiência cardíaca",
   "Síndrome nefrótica",
   "Cirrose descompensada",
   "DRC avançada"
  ]
 },
 {
  "medicamentosRotulo": "Amiodarona",
  "medicamentos": [
   "Amiodarona"
  ],
  "classe": "Antiarrítmico classe III",
  "diagnosticos": [
   "Fibrilação atrial / Flutter atrial",
   "Arritmias ventriculares complexas"
  ]
 },
 {
  "medicamentosRotulo": "Sinvastatina / Atorvastatina",
  "medicamentos": [
   "Sinvastatina",
   "Atorvastatina"
  ],
  "classe": "Inibidores da HMG-CoA redutase (Estatinas)",
  "diagnosticos": [
   "Dislipidemia",
   "Prevenção secundária de IAM/AVC",
   "Alto risco cardiovascular no DM2"
  ]
 },
 {
  "medicamentosRotulo": "Bezafibrato / Fenofibrato / Ciprofibrato",
  "medicamentos": [
   "Bezafibrato",
   "Fenofibrato",
   "Ciprofibrato"
  ],
  "classe": "Fibratos",
  "diagnosticos": [
   "Hipertrigliceridemia grave",
   "Dislipidemia mista com triglicerídeos predominantes"
  ]
 },
 {
  "medicamentosRotulo": "Levotiroxina sódica",
  "medicamentos": [
   "Levotiroxina sódica"
  ],
  "classe": "Hormônio tireoidiano (T4 sintético)",
  "diagnosticos": [
   "Hipotireoidismo primário ou subclínico",
   "Pós-tireoidectomia / Câncer de tireoide em terapia supressiva"
  ]
 },
 {
  "medicamentosRotulo": "Tiamazol / Propiltiouracila",
  "medicamentos": [
   "Tiamazol",
   "Propiltiouracila"
  ],
  "classe": "Antitireoidianos (Tionamidas)",
  "diagnosticos": [
   "Hipertireoidismo / Doença de Graves",
   "Bócio multinodular tóxico"
  ]
 },
 {
  "medicamentosRotulo": "Omeprazol",
  "medicamentos": [
   "Omeprazol"
  ],
  "classe": "Inibidor da bomba de prótons",
  "diagnosticos": [
   "DRGE",
   "Úlcera péptica gástrica ou duodenal",
   "Gastrite erosiva",
   "Profilaxia de lesão de mucosa por AINEs/AAS",
   "Erradicação de H. pylori"
  ]
 },
 {
  "medicamentosRotulo": "Lactulose",
  "medicamentos": [
   "Lactulose"
  ],
  "classe": "Osmótico / dissacarídeo não absorvível",
  "diagnosticos": [
   "Constipação intestinal crônica",
   "Encefalopatia hepática em cirróticos (para redução de amônia)"
  ]
 },
 {
  "medicamentosRotulo": "Amitriptilina",
  "medicamentos": [
   "Amitriptilina"
  ],
  "classe": "Antidepressivo tricíclico",
  "diagnosticos": [
   "Depressão maior",
   "Ansiedade generalizada",
   "Profilaxia de migrânea/enxaqueca",
   "Fibromialgia",
   "Dor neuropática crônica",
   "Insônia"
  ]
 },
 {
  "medicamentosRotulo": "Fluoxetina / Sertralina / Escitalopram",
  "medicamentos": [
   "Fluoxetina",
   "Sertralina",
   "Escitalopram"
  ],
  "classe": "ISRS",
  "diagnosticos": [
   "Transtorno depressivo maior",
   "Transtorno de ansiedade generalizada (TAG)",
   "Transtorno do pânico",
   "TOC",
   "Fobia social",
   "Transtorno disfórico pré-menstrual (TDPM)"
  ]
 },
 {
  "medicamentosRotulo": "Carbamazepina",
  "medicamentos": [
   "Carbamazepina"
  ],
  "classe": "Anticonvulsivante / Bloqueador de canais de sódio",
  "diagnosticos": [
   "Epilepsia",
   "Neuralgia do trigêmeo",
   "Transtorno afetivo bipolar (estabilizador do humor)"
  ]
 },
 {
  "medicamentosRotulo": "Ácido Valproico / Valproato",
  "medicamentos": [
   "Ácido Valproico",
   "Valproato"
  ],
  "classe": "Anticonvulsivante de amplo espectro",
  "diagnosticos": [
   "Epilepsia focal e generalizada",
   "Transtorno afetivo bipolar (fase maníaca e manutenção)",
   "Profilaxia de crises de enxaqueca refratária"
  ]
 },
 {
  "medicamentosRotulo": "Pregabalina / Gabapentina",
  "medicamentos": [
   "Pregabalina",
   "Gabapentina"
  ],
  "classe": "Gabapentinoides (ligantes de subunidade alfa2-delta)",
  "diagnosticos": [
   "Dor neuropática periférica (neuropatia diabética, neuralgia pós-herpética)",
   "Fibromialgia",
   "Epilepsia refratária (adjuvante)",
   "Transtorno de ansiedade generalizada"
  ]
 },
 {
  "medicamentosRotulo": "Topiramato",
  "medicamentos": [
   "Topiramato"
  ],
  "classe": "Anticonvulsivante neuromodulador",
  "diagnosticos": [
   "Epilepsia",
   "Profilaxia de enxaqueca crônica",
   "Transtorno de compulsão alimentar / suporte na perda de peso"
  ]
 },
 {
  "medicamentosRotulo": "Haloperidol",
  "medicamentos": [
   "Haloperidol"
  ],
  "classe": "Antipsicótico típico de alta potência",
  "diagnosticos": [
   "Esquizofrenia e psicoses agudas",
   "Delirium hiperativo no idoso",
   "Síndrome de Tourette / Tiques motores graves",
   "Agitação psicomotora"
  ]
 },
 {
  "medicamentosRotulo": "Risperidona",
  "medicamentos": [
   "Risperidona"
  ],
  "classe": "Antipsicótico atípico",
  "diagnosticos": [
   "Esquizofrenia",
   "Transtorno esquizoafetivo",
   "Transtorno afetivo bipolar (mania)",
   "Comportamento agressivo no Autismo (TEA)",
   "Delírios/alucinações na demência"
  ]
 },
 {
  "medicamentosRotulo": "Quetiapina",
  "medicamentos": [
   "Quetiapina"
  ],
  "classe": "Antipsicótico atípico",
  "diagnosticos": [
   "Esquizofrenia",
   "Transtorno afetivo bipolar (tanto mania quanto depressão bipolar)",
   "Psicoses na doença de Parkinson",
   "Insônia refratária em baixas doses"
  ]
 },
 {
  "medicamentosRotulo": "Clozapina",
  "medicamentos": [
   "Clozapina"
  ],
  "classe": "Antipsicótico atípico para refratariedade",
  "diagnosticos": [
   "Esquizofrenia resistente a pelo menos dois antipsicóticos",
   "Redução do risco de suicídio recorrente na esquizofrenia",
   "Psicose na Doença de Parkinson sem piora motora"
  ]
 },
 {
  "medicamentosRotulo": "Levodopa + Benserazida",
  "medicamentos": [
   "Levodopa + Benserazida"
  ],
  "classe": "Precursor dopaminérgico",
  "diagnosticos": [
   "Doença de Parkinson",
   "Parkinsonismo responsivo",
   "Síndrome das pernas inquietas grave"
  ]
 },
 {
  "medicamentosRotulo": "Donepezila / Galantamina / Rivastigmina",
  "medicamentos": [
   "Donepezila",
   "Galantamina",
   "Rivastigmina"
  ],
  "classe": "Inibidores da acetilcolinesterase central",
  "diagnosticos": [
   "Doença de Alzheimer (estágios leve a moderadamente grave)",
   "Rivastigmina indicada também na demência do Parkinson"
  ]
 },
 {
  "medicamentosRotulo": "Memantina",
  "medicamentos": [
   "Memantina"
  ],
  "classe": "Antagonista do receptor NMDA de glutamato",
  "diagnosticos": [
   "Doença de Alzheimer estágio moderado a grave"
  ]
 },
 {
  "medicamentosRotulo": "Metotrexato",
  "medicamentos": [
   "Metotrexato"
  ],
  "classe": "Imunossupressor / Antimetabólito antineoplásico",
  "diagnosticos": [
   "Artrite reumatoide",
   "Artrite psoriásica",
   "Psoríase em placas moderada a grave",
   "Doença de Crohn",
   "Lúpus eritematoso sistêmico",
   "Miopatias inflamatórias"
  ]
 },
 {
  "medicamentosRotulo": "Ciclosporina",
  "medicamentos": [
   "Ciclosporina"
  ],
  "classe": "Inibidor da calcineurina",
  "diagnosticos": [
   "Dermatite atópica grave",
   "Psoríase grave",
   "Transplante renal",
   "hepático e cardíaco (imunossupressão de manutenção)",
   "Síndrome Nefrótica",
   "Anemia aplástica / falência medular",
   "Miastenia Gravis"
  ]
 },
 {
  "medicamentosRotulo": "Azatioprina",
  "medicamentos": [
   "Azatioprina"
  ],
  "classe": "Antimetabólito purínico imunossupressor",
  "diagnosticos": [
   "DII (Crohn e Retocolite)",
   "Lúpus eritematoso sistêmico",
   "Hepatite autoimune",
   "Transplantes de órgãos sólidos",
   "Miastenia Gravis",
   "Esclerose Múltipla"
  ]
 },
 {
  "medicamentosRotulo": "Sulfassalazina",
  "medicamentos": [
   "Sulfassalazina"
  ],
  "classe": "Anti-inflamatório aminossalicilato",
  "diagnosticos": [
   "Retocolite ulcerativa e Doença de Crohn",
   "Artrite reumatoide",
   "Espondilite ancilosante",
   "Artrite psoriásica",
   "Artrite reativa"
  ]
 },
 {
  "medicamentosRotulo": "Hidroxicloroquina",
  "medicamentos": [
   "Hidroxicloroquina"
  ],
  "classe": "Antimalárico / Imunomodulador",
  "diagnosticos": [
   "Lúpus eritematoso sistêmico (indicação universal salvo contraindicação)",
   "Artrite reumatoide",
   "Dermatomiosite"
  ]
 },
 {
  "medicamentosRotulo": "Varfarina sódica",
  "medicamentos": [
   "Varfarina sódica"
  ],
  "classe": "Antagonista da Vitamina K (Anticoagulante oral)",
  "diagnosticos": [
   "Fibrilação atrial com escore CHA2DS2-VASc elevado",
   "Tromboembolismo venoso (TVP / TEP)",
   "Prótese valvar cardíaca mecânica"
  ]
 },
 {
  "medicamentosRotulo": "Clopidogrel",
  "medicamentos": [
   "Clopidogrel"
  ],
  "classe": "Antiagregante plaquetário inibidor do receptor P2Y12",
  "diagnosticos": [
   "Síndromes coronarianas agudas pós-stent",
   "Pós-AVC isquêmico recente ou intolerância ao AAS",
   "Doença arterial periférica sintomática"
  ]
 },
 {
  "medicamentosRotulo": "Colírios de Glaucoma (Timolol, Latanoprosta, Brimonidina, Dorzolamida)",
  "medicamentos": [
   "Colírios de Glaucoma",
   "Timolol",
   "Latanoprosta",
   "Brimonidina",
   "Dorzolamida"
  ],
  "classe": "Agentes hipotensores oculares tópicos",
  "diagnosticos": [
   "Glaucoma primário de ângulo aberto",
   "Hipertensão ocular isolada"
  ]
 }
];

export const MULTI_INDICACAO = [
 {
  "nome": "Dapagliflozina",
  "classe": "Inibidor de SGLT2",
  "doencas": [
   "Diabetes Mellitus Tipo 2 (redução de HbA1c, glicosúria, perda de peso).",
   "Insuficiência Cardíaca com Fração de Ejeção Reduzida (ICFEr - reduz mortalidade e hospitalização).",
   "Doença Renal Crônica (reduz progressão de albuminúria e perda de taxa de filtração glomerular)."
  ]
 },
 {
  "nome": "Espironolactona",
  "classe": "Antagonista do Receptor Mineralocorticoide",
  "doencas": [
   "Hipertensão Arterial Sistêmica (4º fármaco na hipertensão resistente).",
   "Insuficiência Cardíaca com Fração Reduzida (pilar do bloqueio neuro-hormonal).",
   "Cirrose Hepática com Ascite (inversão do hiperaldosteronismo secundário).",
   "Síndrome dos Ovários Policísticos e Acne Hormonal (efeito antiandrogênico periférico)."
  ]
 },
 {
  "nome": "Amitriptilina",
  "classe": "Antidepressivo Tricíclico",
  "doencas": [
   "Transtorno Depressivo Maior e Ansiedade.",
   "Profilaxia da Enxaqueca e Cefaleia Tensional Crônica.",
   "Fibromialgia e Síndromes Dolorosas Centrais.",
   "Dor Neuropática Periférica (neuropatia diabética, neuralgia pós-herpética)."
  ]
 },
 {
  "nome": "Propranolol",
  "classe": "Betabloqueador Não-Seletivo",
  "doencas": [
   "Hipertensão Arterial e Arritmias Cardíacas.",
   "Profilaxia de Enxaqueca Crônica.",
   "Tremor Essencial.",
   "Hipertensão Portal (profilaxia primária e secundária de sangramento por varizes esofágicas).",
   "Controle de sintomas autonômicos no Hipertireoidismo / Tireotoxicose."
  ]
 },
 {
  "nome": "Metotrexato",
  "classe": "Antimetabólito Imunossupressor",
  "doencas": [
   "Artrite Reumatoide (droga modificadora de curso da doença de 1ª linha).",
   "Psoríase moderada a grave e Artrite Psoríaca.",
   "Doença de Crohn refratária.",
   "Miopatias Inflamatórias e Esclerose Sistêmica."
  ]
 },
 {
  "nome": "Ciclosporina",
  "classe": "Imunossupressor Inibidor da Calcineurina",
  "doencas": [
   "Prevenção de rejeição em transplantes (renal, hepático, cardíaco, pulmonar).",
   "Doenças dermatológicas graves refratárias (Dermatite atópica, Psoríase grave).",
   "Síndrome Nefrótica corticorresistente ou corticodependente.",
   "Doenças hematológicas imunes (Anemia Hemolítica Autoimune, Falência Medular/Aplasia).",
   "Retocolite Ulcerativa grave e Uveítes não infecciosas."
  ]
 },
 {
  "nome": "Ácido Valproico / Valproato de Sódio",
  "classe": "",
  "doencas": [
   "Epilepsia (crises focais, generalizadas tônico-clônicas e ausência).",
   "Transtorno Afetivo Bipolar (estabilizador em mania e profilaxia de ciclagem).",
   "Profilaxia secundária de crise de enxaqueca refratária."
  ]
 },
 {
  "nome": "Risperidona / Quetiapina / Clozapina",
  "classe": "",
  "doencas": [
   "Esquizofrenia e Transtorno Esquizoafetivo.",
   "Transtorno Afetivo Bipolar (mania, depressão bipolar e manutenção).",
   "Sintomas psicóticos e comportamentais na Doença de Parkinson (especialmente Clozapina e Quetiapina) ou no TEA (Risperidona)."
  ]
 },
 {
  "nome": "Sulfametoxazol + Trimetoprima",
  "classe": "Co-trimoxazol",
  "doencas": [
   "Infecções bacterianas comuns na UBS (ITU baixa, infecções de pele).",
   "Profilaxia e tratamento de Pneumocystis jirovecii (em pacientes vivendo com HIV ou imunossuprimidos).",
   "Profilaxia secundária de toxoplasmose cerebral em imunodeprimidos."
  ]
 },
 {
  "nome": "Metronidazol",
  "classe": "",
  "doencas": [
   "Vaginose bacteriana (Gardnerella vaginalis) e Tricomoníase.",
   "Parasitoses intestinais invasivas (Amebíase hepática/intestinal, Giardíase).",
   "Infecções anaeróbicas orais e abdominais."
  ]
 }
];

export const MONITORAMENTO = [
 {
  "alvo": "IECA / BRA / Espironolactona",
  "texto": "Creatinina sérica e Potássio após 1 a 2 semanas do início ou ajuste de dose. Risco de hipercalemia e piora transitória da TFG."
 },
 {
  "alvo": "Estatinas",
  "texto": "TGO/TGP inicial e se sintomas de hepatotoxicidade; CPK apenas se mialgia intensa com risco de rabdomiólise."
 },
 {
  "alvo": "Metformina",
  "texto": "Avaliar função renal (contraindicada se TFGe < 30 mL/min; reduzir dose máxima para 1000 mg se TFGe entre 30 e 44 mL/min). Monitorar Vitamina B12 anualmente em uso prolongado."
 },
 {
  "alvo": "Lítio",
  "texto": "Litemia semestral (alvo terapêutico 0,6–0,8 mEq/L), ureia, creatinina e TSH periódicos."
 },
 {
  "alvo": "Clozapina",
  "texto": "Hemograma com contagem absoluta de neutrófilos mandatória (risco de agranulocitose potencialmente fatal)."
 },
 {
  "alvo": "Metotrexato",
  "texto": "Hemograma, transaminases e creatinina regulares; suplementar ácido fólico 5 mg/semana para mitigar toxicidade hematológica e gastrointestinal."
 },
 {
  "alvo": "Ciclosporina / Tacrolimo",
  "texto": "Monitorização de níveis séricos, função renal e pressão arterial."
 }
];

export const ARMADILHAS_PRESCRICAO = [
 "Evitar uso crônico de anti-inflamatórios (AINEs) em idosos hipertensos, diabéticos ou com DRC (risco elevado de insuficiência renal aguda, hemorragia digestiva alta e descompensação de HAS/IC).",
 "Atenção à retenção urinária e hipotensão postural com relaxantes musculares e tricíclicos (efeito anticolinérgico).",
 "Descontinuar inibidores da bomba de prótons (Omeprazol) não indicados cronicamente após 8–12 semanas de tratamento, reduzindo riscos de fraturas osteoporóticas e hipomagnesemia."
];
