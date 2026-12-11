/**
 * data/doencas-compendio.js
 * Compêndio de doenças (material de estudo) = partes 1, 2, 3 e 4, mais as RESTRIÇÕES que dizem
 * quais fármacos de uma classe se aplicam a uma doença específica.
 *
 * Sem restrição, o app liga à doença TODOS os fármacos da classe citada.
 * Chave da restrição: "idDaClasse|idDaDoenca" -> lista de chaves de fármacos.
 */

import { COMPENDIO_PARTE_1 } from './doencas-compendio-1.js';
import { COMPENDIO_PARTE_2 } from './doencas-compendio-2.js';
import { COMPENDIO_PARTE_3 } from './doencas-compendio-3.js';
import { COMPENDIO_PARTE_4 } from './doencas-compendio-4.js';

export const COMPENDIO_DOENCAS = [
  ...COMPENDIO_PARTE_1,
  ...COMPENDIO_PARTE_2,
  ...COMPENDIO_PARTE_3,
  ...COMPENDIO_PARTE_4
];

export const RESTRICOES_CLASSE_DOENCA = {
  // fitoterápicos
  'fitoterapicos|tosse-secrecao': ['fito-guaco'],
  'fitoterapicos|constipacao': ['fito-cascara-sagrada', 'fito-plantago'],
  'fitoterapicos|sii-colica': ['fito-hortela'],
  'fitoterapicos|osteoartrite-lombalgia': ['fito-garra-do-diabo', 'fito-salgueiro'],
  'fitoterapicos|climaterio': ['fito-isoflavona-de-soja'],
  'fitoterapicos|queimaduras-feridas': ['fito-babosa', 'fito-aroeira'],

  // fluidos e eletrólitos
  'eletrolitos-fluidos|pre-eclampsia': ['sulfato-de-magnesio'],
  'eletrolitos-fluidos|cetoacidose-diabetica': ['cloreto-de-sodio', 'cloreto-de-potassio', 'ringer'],
  'eletrolitos-fluidos|diarreia': ['sais-de-reidratacao-oral'],
  'eletrolitos-fluidos|nausea-vomito': ['sais-de-reidratacao-oral', 'cloreto-de-sodio'],
  'eletrolitos-fluidos|dengue': ['cloreto-de-sodio', 'ringer', 'sais-de-reidratacao-oral'],
  'eletrolitos-fluidos|sepse': ['cloreto-de-sodio', 'ringer'],
  'eletrolitos-fluidos|hemorragia-pos-parto': ['cloreto-de-sodio', 'ringer'],
  'eletrolitos-fluidos|hipercalemia': ['bicarbonato-de-sodio'],
  'eletrolitos-fluidos|sincope-hipotensao': ['cloreto-de-sodio', 'sais-de-reidratacao-oral'],

  // vitaminas e minerais
  'vitaminas-minerais|gestacao': ['acido-folico', 'sulfato-ferroso'],
  'vitaminas-minerais|diarreia': ['zinco'],
  'vitaminas-minerais|dependencia-alcool': ['tiamina', 'complexo-b'],
  'vitaminas-minerais|anemia': ['sulfato-ferroso', 'ferripolimaltose', 'sacarato-de-oxido-ferrico', 'cianocobalamina', 'acido-folico'],
  'vitaminas-minerais|doenca-celiaca': ['sulfato-ferroso', 'acido-folico', 'complexo-b', 'cianocobalamina'],
  'vitamina-d-calcio|gestacao': ['carbonato-de-calcio'],
  'vitamina-d-calcio|doenca-celiaca': ['carbonato-de-calcio', 'calcitriol'],

  // psiquiatria e neurologia
  'antiparkinsonianos|esquizofrenia': ['biperideno', 'triexifenidil'],
  'anticonvulsivantes|enxaqueca': ['topiramato', 'acido-valproico'],
  'anticonvulsivantes|dor-neuropatica': ['carbamazepina'],
  'anticonvulsivantes|tremor': ['primidona', 'topiramato'],
  'litio-estabilizadores|epilepsia': ['acido-valproico', 'carbamazepina', 'lamotrigina'],
  'litio-estabilizadores|bipolar': ['carbonato-de-litio', 'acido-valproico', 'carbamazepina', 'lamotrigina'],
  'benzodiazepinicos|epilepsia': ['diazepam', 'midazolam', 'clonazepam', 'clobazam', 'lorazepam'],
  'benzodiazepinicos|insonia': ['diazepam', 'clonazepam', 'lorazepam'],
  'benzodiazepinicos|ansiedade': ['diazepam', 'clonazepam', 'lorazepam'],
  'benzodiazepinicos|depressao': ['diazepam', 'clonazepam', 'lorazepam'],
  'benzodiazepinicos|vertigem': ['diazepam', 'clonazepam'],
  'benzodiazepinicos|depressao-pos-parto': ['diazepam', 'clonazepam', 'lorazepam'],
  'antidepressivos-outros|depressao': ['bupropiona'],
  'anticolinesterasicos|doencas-autoimunes-outras': ['piridostigmina'],
  'betabloqueadores|tremor': ['propranolol'],
  'gabapentinoides|hernia-disco-ciatalgia': ['gabapentina', 'pregabalina'],
  'gabapentinoides|herpes-zoster-neuralgia': ['gabapentina', 'pregabalina'],
  'isrs|depressao-pos-parto': ['sertralina'],
  'triciclicos|incontinencia': ['imipramina', 'amitriptilina'],
  'triciclicos|cefaleia-tensional': ['amitriptilina', 'nortriptilina'],
  'triciclicos|dtm-dor-orofacial': ['amitriptilina'],
  'triciclicos|herpes-zoster-neuralgia': ['amitriptilina'],
  'triciclicos|dispepsia-funcional': ['amitriptilina', 'nortriptilina'],
  'relaxantes-musculares|dtm-dor-orofacial': ['ciclobenzaprina'],

  // infecciosas
  'antivirais|herpes': ['aciclovir'],
  'antivirais|influenza': ['oseltamivir'],
  'antivirais|varicela': ['aciclovir'],
  'antivirais|herpes-zoster-neuralgia': ['aciclovir'],
  'anti-helminticos|escabiose': ['permetrina', 'ivermectina'],
  'anti-helminticos|parasitoses': ['albendazol', 'ivermectina', 'praziquantel', 'oxamniquina', 'teclozana'],
  'antiprotozoarios|chagas': ['benznidazol', 'nifurtimox'],
  'antiprotozoarios|leishmaniose': ['antimoniato', 'pentamidina'],
  'antiprotozoarios|toxoplasmose': ['pirimetamina'],
  'antiprotozoarios|hiv': ['pentamidina'],
  'macrolideos|toxoplasmose': [],
  'antiarritmicos|chagas': ['amiodarona'],
  'penicilinas|gestacao': ['penicilina'],
  'penicilinas|ist': ['penicilina'],
  'penicilinas|drge-ulcera': ['amoxicilina'],
  'penicilinas|infeccao-anaerobica': ['amoxicilina'],
  'penicilinas|mastite': ['amoxicilina'],
  'penicilinas|pe-diabetico': ['amoxicilina'],
  'penicilinas|sinusite-bacteriana': ['amoxicilina'],
  'penicilinas|linfadenopatia': ['amoxicilina'],
  'macrolideos|drge-ulcera': ['azitromicina'],
  'quinolonas|otite-externa': ['ciprofloxacino'],
  'quinolonas|prostatite': ['ciprofloxacino', 'levofloxacino'],
  'sulfonamidas|prostatite': ['sulfametoxazol-trimetoprima'],
  'antifungicos|dermatite-seborreica': ['cetoconazol'],
  'anti-histaminicos|conjuntivite': ['loratadina'],
  'anti-histaminicos|varicela': ['dexclorfeniramina', 'loratadina'],
  'antissepticos|otite-externa': ['clorexidina', 'alcool-etilico'],
  'antissepticos|estomatite-aftosa': ['clorexidina'],

  // reumatologia e imunologia
  'dmards-sinteticos|artrite-reumatoide': ['metotrexato', 'leflunomida', 'sulfassalazina', 'hidroxicloroquina'],
  'dmards-sinteticos|lupus': ['hidroxicloroquina', 'azatioprina', 'micofenolato', 'ciclofosfamida', 'metotrexato'],
  'dmards-sinteticos|dii': ['azatioprina', 'metotrexato'],
  'dmards-sinteticos|hepatite-autoimune': ['azatioprina'],
  'dmards-sinteticos|transplante': ['micofenolato', 'azatioprina'],
  'dmards-sinteticos|psoriase': ['metotrexato'],
  'dmards-sinteticos|espondiloartrites': ['metotrexato', 'sulfassalazina'],
  'dmards-sinteticos|doencas-autoimunes-outras': ['azatioprina', 'metotrexato', 'micofenolato'],
  'dmards-sinteticos|dermatoses-graves': ['azatioprina', 'micofenolato'],
  'corticoides-sistemicos|sincope-hipotensao': ['fludrocortisona'],

  // hematologia
  'hemostaticos-hemofilia|hematologia-outras': ['emicizumabe', 'fator', 'eculizumabe', 'ravulizumabe'],
  'hemostaticos-hemofilia|doencas-autoimunes-outras': ['imunoglobulina'],
  'hematopoeticos|drc': ['alfaepoetina'],
  'hematopoeticos|anemia': ['alfaepoetina'],
  'hematopoeticos|hematologia-outras': ['hidroxiureia', 'eltrombopague', 'romiplostim'],

  // endócrino, mulher e urologia
  'somatostatina-dopaminergicos|hepatopatia': ['octreotida'],
  'gnrh-hormonais|sop': ['ciproterona'],
  'gnrh-hormonais|hpb': ['finasterida'],
  'gnrh-hormonais|sangramento-uterino': ['leuprorrelina', 'triptorrelina', 'gosserrelina', 'danazol'],
  'antihipertensivos-outros|hpb': ['doxazosina'],
  'antihipertensivos-outros|pre-eclampsia': ['metildopa', 'hidralazina'],
  'antihipertensivos-outros|litiase-urinaria': ['doxazosina'],
  'antihipertensivos-outros|prostatite': ['doxazosina'],
  'hipertensao-pulmonar|disfuncao-eretil': ['sildenafila'],

  // cardiovascular e outros
  'vasculares-outros|dap': ['pentoxifilina'],
  'vasculares-outros|insuficiencia-venosa': ['cumarina'],
  'antiagregantes|avc': ['acido-acetilsalicilico', 'clopidogrel'],
  'laxantes|hepatopatia': ['lactulose'],
  'laxantes|hemorroidas': ['lactulose', 'fito-plantago'],
  'enzimas-biliares|hepatite-autoimune': ['ursodesoxicolico'],
  'mucoliticos|tosse-secrecao': ['acetilcisteina'],
  'mucoliticos|intoxicacoes-antidotos': ['acetilcisteina'],
  'opioides|intoxicacoes-antidotos': ['naloxona'],
  'dermatologicos-topicos|pele-infeccao': ['mupirocina'],
  'dermatologicos-topicos|psoriase': ['clobetasol', 'calcipotriol', 'alcatrao', 'salicilico'],
  'dermatologicos-topicos|dermatite': ['clobetasol'],
  'dermatologicos-topicos|dermatite-seborreica': ['salicilico', 'clobetasol'],
  'dermatologicos-topicos|estomatite-aftosa': ['clobetasol'],
  'dermatologicos-topicos|queimaduras-feridas': [],
  'retinoides|psoriase': ['acitretina'],
  'retinoides|acne': ['isotretinoina'],
  'antiemeticos|vertigem': ['metoclopramida', 'ondansetrona'],
  'antiemeticos|dispepsia-funcional': ['metoclopramida', 'bromoprida']
};