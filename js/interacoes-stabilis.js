/**
 * js/interacoes-stabilis.js
 * Motor de Interações Medicamentosas (Stabilis / APS SUS) & Auditoria Clínica v2.5.0 (Fase 5)
 */

import { normalizarAtivo } from '../data/schema-ubs.js';

export const REGRAS_INTERACOES_UBS = [
  // --- CARDIOVASCULAR & RENAL ---
  {
    id: 'sraa-duplo-bloqueio',
    grupoA: ['enalapril', 'captopril', 'ramipril', 'lisinopril'],
    grupoB: ['losartana', 'valsartana', 'candesartana', 'olmesartana', 'telmisartana'],
    gravidade: 'grave',
    titulo: 'Duplo Bloqueio do Sistema Renina-Angiotensina (IECA + BRA)',
    mecanismo: 'Inibição redundante da angiotensina II aumenta risco de hipercalemia grave, hipotensão sintomática e lesão renal aguda sem benefício cardiovascular adicional.',
    conduta: 'Suspender um dos agentes e manter apenas IECA ou BRA isolado.'
  },
  {
    id: 'sraa-espironolactona',
    grupoA: ['enalapril', 'captopril', 'ramipril', 'losartana', 'valsartana'],
    grupoB: ['espironolactona'],
    gravidade: 'grave',
    titulo: 'Risco Elevado de Hipercalemia (IECA/BRA + Espironolactona)',
    mecanismo: 'Retenção aditiva de potássio pela redução conjunta de aldosterona.',
    conduta: 'Se associação indicada na ICFEr, usar espironolactona <= 25 mg/dia e dosar K+ e creatinina em 7 a 14 dias.'
  },
  {
    id: 'sraa-aine',
    grupoA: ['enalapril', 'captopril', 'losartana', 'valsartana', 'hidroclorotiazida', 'furosemida'],
    grupoB: ['ibuprofeno', 'diclofenaco', 'naproxeno', 'nimesulida', 'meloxicam', 'cetoprofeno'],
    gravidade: 'moderada',
    titulo: 'Antagonismo Anti-hipertensivo e Risco de Nefrotoxicidade (AINE + Anti-hipertensivo/Diurético)',
    mecanismo: 'AINEs inibem prostaglandinas vasodilatadoras renais, elevam a PA e reduzem a taxa de filtração glomerular (risco de "Triple Whammy" se IECA/BRA + diurético + AINE).',
    conduta: 'Preferir paracetamol ou dipirona. Se AINE indispensável, usar pelo menor tempo possível e monitorar PA e função renal.'
  },
  {
    id: 'espironolactona-aine',
    grupoA: ['espironolactona'],
    grupoB: ['ibuprofeno', 'diclofenaco', 'naproxeno', 'nimesulida', 'meloxicam'],
    gravidade: 'grave',
    titulo: 'Hipercalemia Grave e Injúria Renal (Espironolactona + AINE)',
    mecanismo: 'Redução da perfusão renal e da excreção distal de potássio.',
    conduta: 'Evitar associação; substituir AINE por analgésico não anti-inflamatório.'
  },
  {
    id: 'bb-bcc-naodiidro',
    grupoA: ['atenolol', 'propranolol', 'carvedilol', 'metoprolol', 'bisoprolol'],
    grupoB: ['verapamil', 'diltiazem'],
    gravidade: 'grave',
    titulo: 'Depressão Miocárdica e Bloqueio AV Severo (Betabloqueador + Verapamil/Diltiazem)',
    mecanismo: 'Efeito cronotrópico e dromotrópico negativo aditivo no nó sinusal e nó AV.',
    conduta: 'Evitar associação oral na APS; se controle pressórico necessário, preferir anlodipino (diidropiridínico).'
  },
  {
    id: 'digoxina-amiodarona-verapamil',
    grupoA: ['digoxina'],
    grupoB: ['amiodarona', 'verapamil', 'diltiazem', 'espironolactona', 'claritromicina', 'azitromicina'],
    gravidade: 'grave',
    titulo: 'Risco de Intoxicação Digitálica',
    mecanismo: 'Inibição da glicoproteína-P e redução da depuração renal/não-renal da digoxina elevam níveis séricos em 50–100%.',
    conduta: 'Reduzir dose da digoxina em 50% e monitorar sinais de toxicidade (náusea, xantopsia, bradicardia/arritmia).'
  },
  {
    id: 'digoxina-diuretico-espoliador',
    grupoA: ['digoxina'],
    grupoB: ['furosemida', 'hidroclorotiazida', 'clortalidona', 'indapamida'],
    gravidade: 'moderada',
    titulo: 'Arritmia Digitálica Precipitada por Hipocalemia',
    mecanismo: 'Depleção de potássio e magnésio pelo diurético sensibiliza o miocárdio à digoxina.',
    conduta: 'Monitorar potássio e magnésio séricos periodicamente; corrigir hipocalemia prontamente.'
  },
  {
    id: 'sinvastatina-anlodipino',
    grupoA: ['sinvastatina'],
    grupoB: ['anlodipino', 'diltiazem', 'verapamil'],
    gravidade: 'moderada',
    titulo: 'Risco de Miopatia / Rabdomiólise (Sinvastatina + Anlodipino)',
    mecanismo: 'Inibição do metabolismo CYP3A4 eleva concentração plasmática da sinvastatina.',
    conduta: 'Não ultrapassar 20 mg/dia de sinvastatina quando associada ao anlodipino (ou substituir por atorvastatina/rosuvastatina).'
  },
  {
    id: 'sinvastatina-amiodarona-macrolideo',
    grupoA: ['sinvastatina', 'atorvastatina'],
    grupoB: ['amiodarona', 'claritromicina', 'eritromicina', 'itraconazol', 'fluconazol'],
    gravidade: 'grave',
    titulo: 'Alto Risco de Rabdomiólise (Estatina + Inibidor CYP3A4)',
    mecanismo: 'Elevação acentuada dos níveis séricos da estatina com toxicidade muscular.',
    conduta: 'Suspender temporariamente sinvastatina durante curso de macrolídeo/azol; com amiodarona, limitar sinvastatina a 20 mg/dia.'
  },

  // --- ANTITROMBÓTICOS & SANGRAMENTO ---
  {
    id: 'varfarina-aine',
    grupoA: ['varfarina'],
    grupoB: ['ibuprofeno', 'diclofenaco', 'naproxeno', 'nimesulida', 'meloxicam', 'cetoprofeno'],
    gravidade: 'grave',
    titulo: 'Hemorragia Digestiva Grave (Varfarina + AINE)',
    mecanismo: 'Lesão direta da mucosa gástrica somada à anticoagulação sistêmica e antiagregação.',
    conduta: 'Contraindicado na prática ambulatorial. Usar paracetamol (até 2 g/dia) ou dipirona e monitorar INR.'
  },
  {
    id: 'varfarina-antimicrobiano',
    grupoA: ['varfarina'],
    grupoB: ['sulfametoxazol', 'trimetoprima', 'metronidazol', 'ciprofloxacino', 'levofloxacino', 'fluconazol', 'amiodarona'],
    gravidade: 'grave',
    titulo: 'Potencialização Crítica da Varfarina (Elevação do INR)',
    mecanismo: 'Inibição do metabolismo hepático (CYP2C9 / CYP3A4) da S-varfarina e redução da flora produtora de vitamina K.',
    conduta: 'Evitar se houver alternativa segura; caso imprescindível, reduzir dose de varfarina empiricamente e dosar INR em 3 a 5 dias.'
  },
  {
    id: 'varfarina-antiagregante',
    grupoA: ['varfarina'],
    grupoB: ['aas', 'acido acetilsalicilico', 'clopidogrel'],
    gravidade: 'grave',
    titulo: 'Risco Hemorrágico Aditivo (Anticoagulante + Antiagregante)',
    mecanismo: 'Bloqueio simultâneo da cascata de coagulação e da agregação plaquetária.',
    conduta: 'Manter apenas se indicação cardiológica formal (ex.: SCA recente / prótese valvar) e associar omeprazol para gastroproteção.'
  },
  {
    id: 'aas-ibuprofeno',
    grupoA: ['aas', 'acido acetilsalicilico'],
    grupoB: ['ibuprofeno'],
    gravidade: 'moderada',
    titulo: 'Perda do Efeito Cardioprotetor do AAS (AAS + Ibuprofeno)',
    mecanismo: 'O ibuprofeno compete pelo sítio da COX-1 plaquetária e impede a acetilação irreversível pelo AAS.',
    conduta: 'Administrar o AAS de liberação imediata pelo menos 2 horas antes do ibuprofeno, ou preferir paracetamol/dipirona.'
  },
  {
    id: 'isrs-sangramento',
    grupoA: ['fluoxetina', 'sertralina', 'citalopram', 'escitalopram', 'paroxetina'],
    grupoB: ['ibuprofeno', 'diclofenaco', 'naproxeno', 'aas', 'acido acetilsalicilico', 'varfarina'],
    gravidade: 'moderada',
    titulo: 'Risco Aumentado de Hemorragia Digestiva (ISRS + AINE/Antitrombótico)',
    mecanismo: 'ISRS reduzem a captação de serotonina pelas plaquetas, prejudicando a hemostasia primária.',
    conduta: 'Evitar AINEs; se uso obrigatório de antiagregante/anticoagulante, considerar gastroproteção com omeprazol.'
  },

  // --- ANTIMICROBIANOS, INTERVALO QT & QUELAÇÃO ---
  {
    id: 'prolongamento-qt-combinado',
    grupoA: ['azitromicina', 'claritromicina', 'ciprofloxacino', 'levofloxacino', 'amiodarona', 'ondansetrona'],
    grupoB: ['haloperidol', 'risperidona', 'clorpromazina', 'amitriptilina', 'nortriptilina', 'citalopram', 'escitalopram', 'fluoxetina'],
    gravidade: 'grave',
    titulo: 'Prolongamento Aditivo do Intervalo QTc (Risco de Torsades de Pointes)',
    mecanismo: 'Bloqueio sinérgico dos canais de potássio cardíacos (hERG) retarda a repolarização ventricular.',
    conduta: 'Preferir antimicrobiano sem efeito no QT (ex.: amoxicilina, doxiciclina ou cefalexina, conforme foco) ou realizar ECG de controle.'
  },
  {
    id: 'quelacao-fluoroquinolona-tetraciclina',
    grupoA: ['ciprofloxacino', 'levofloxacino', 'norfloxacino', 'doxiciclina', 'tetraciclina'],
    grupoB: ['sulfato ferroso', 'ferroso', 'carbonato calcio', 'calcio', 'hidroxido aluminio', 'hidroxido magnesio', 'sucralfato'],
    gravidade: 'moderada',
    titulo: 'Falha Terapêutica por Quelação Gastrointestinal',
    mecanismo: 'Cátions divalentes/trivalentes (Fe2+, Ca2+, Al3+, Mg2+) formam complexos insolúveis e reduzem a absorção do antibiótico em até 80%.',
    conduta: 'Administrar o antibiótico pelo menos 2 horas antes ou 4 a 6 horas depois de ferro, cálcio ou antiácidos.'
  },
  {
    id: 'metronidazol-litio',
    grupoA: ['metronidazol'],
    grupoB: ['litio', 'carbonato litio'],
    gravidade: 'grave',
    titulo: 'Intoxicação por Lítio Induzida por Metronidazol',
    mecanismo: 'Metronidazol reduz a depuração tubular renal do lítio.',
    conduta: 'Evitar associação; se necessária, dosar litemia e creatinina em 48–72 horas.'
  },

  // --- ENDÓCRINO & METABÓLICO ---
  {
    id: 'levotiroxina-absorcao',
    grupoA: ['levotiroxina'],
    grupoB: ['sulfato ferroso', 'ferroso', 'carbonato calcio', 'calcio', 'omeprazol', 'pantoprazol', 'hidroxido aluminio'],
    gravidade: 'moderada',
    titulo: 'Redução da Absorção da Levotiroxina',
    mecanismo: 'Quelação intestinal (ferro/cálcio) ou alteração do pH gástrico (IBP) prejudica a dissolução e absorção do T4.',
    conduta: 'Manter levotiroxina em jejum absoluto e aguardar no mínimo 4 horas para ingerir ferro, cálcio ou omeprazol.'
  },
  {
    id: 'hipoglicemiante-betabloqueador',
    grupoA: ['glibenclamida', 'gliclazida', 'glimepirida', 'insulina', 'insulina nph', 'insulina regular'],
    grupoB: ['propranolol', 'atenolol', 'carvedilol', 'metoprolol'],
    gravidade: 'moderada',
    titulo: 'Mascaramento de Sinais de Hipoglicemia (Hipoglicemiante + Betabloqueador)',
    mecanismo: 'Bloqueio beta-adrenérgico suprime taquicardia e tremores de alerta e retarda a recuperação glicêmica.',
    conduta: 'Orientar paciente que sudorese fria permanece como sinal de alerta; preferir betabloqueador cardiosseletivo e monitorar glicemia.'
  },
  {
    id: 'sulfonilureia-inibidor-cyp2c9',
    grupoA: ['glibenclamida', 'gliclazida', 'glimepirida'],
    grupoB: ['fluconazol', 'sulfametoxazol', 'trimetoprima', 'miconazol'],
    gravidade: 'grave',
    titulo: 'Hipoglicemia Grave Prolongada (Sulfonilureia + Fluconazol/SMX-TMP)',
    mecanismo: 'Inibição da CYP2C9 eleva acentuadamente os níveis plasmáticos da sulfonilureia.',
    conduta: 'Monitorar glicemia capilar rigorosamente e reduzir temporariamente a dose da sulfonilureia.'
  },

  // --- SAÚDE MENTAL, NEUROLOGIA & PORTARIA 344/98 ---
  {
    id: 'sindrome-serotoninergica',
    grupoA: ['fluoxetina', 'sertralina', 'citalopram', 'escitalopram', 'paroxetina', 'venlafaxina'],
    grupoB: ['amitriptilina', 'nortriptilina', 'clomipramina', 'tramadol', 'metoclopramida', 'litio'],
    gravidade: 'grave',
    titulo: 'Risco de Síndrome Serotoninérgica / Toxicidade Tricíclica',
    mecanismo: 'Excesso de atividade serotoninérgica no SNC (e inibição CYP2D6 por fluoxetina/paroxetina elevando níveis de tricíclicos).',
    conduta: 'Evitar associação; vigiar agitação, mioclonias, hiperreflexia, sudorese e hipertermia.'
  },
  {
    id: 'bzd-opioide-depressao',
    grupoA: ['diazepam', 'clonazepam', 'lorazepam', 'alprazolam', 'midazolam', 'bromazepam'],
    grupoB: ['tramadol', 'codeina', 'morfina', 'metadona', 'oxicodona'],
    gravidade: 'contraindicada',
    titulo: 'Depressão Respiratória Fatal e Sedação Profunda (Benzodiazepínico + Opioide)',
    mecanismo: 'Depressão sinérgica do centro respiratório bulbar.',
    conduta: 'Evitar prescrição concomitante. Se estritamente indispensável, usar menores doses possíveis pelo menor tempo e orientar sinais de alarme.'
  },
  {
    id: 'sedacao-snc-multipla',
    grupoA: ['diazepam', 'clonazepam', 'lorazepam', 'alprazolam', 'fenobarbital'],
    grupoB: ['haloperidol', 'risperidona', 'clorpromazina', 'prometazina', 'amitriptilina', 'pregabalina', 'gabapentina'],
    gravidade: 'moderada',
    titulo: 'Depressão Aditiva do SNC, Sedação Excessiva e Risco de Quedas',
    mecanismo: 'Potencialização gabaérgica e anticolinérgica/anti-histamínica central.',
    conduta: 'Avaliar desprescrição gradual; alto risco de quedas, fraturas e delirium especialmente em idosos.'
  },
  {
    id: 'indutor-enzimatico-aco',
    grupoA: ['carbamazepina', 'fenitoina', 'fenobarbital', 'oxcarbazepina', 'topiramato', 'rifampicina'],
    grupoB: ['etinilestradiol', 'levonorgestrel', 'noretisterona', 'desogestrel', 'drospirenona', 'gestodeno'],
    gravidade: 'grave',
    titulo: 'Falha Contraceptiva por Indução Enzimática (CYP3A4)',
    mecanismo: 'Aceleração do metabolismo hepático dos esteroides contraceptivos reduz eficácia anticoncepcional.',
    conduta: 'Associar método de barreira (preservativo) ou migrar para DIU de cobre / medroxiprogesterona injetável trimestral.'
  },
  {
    id: 'indutor-enzimatico-varfarina-estatina',
    grupoA: ['carbamazepina', 'fenitoina', 'fenobarbital', 'rifampicina'],
    grupoB: ['varfarina', 'sinvastatina', 'atorvastatina', 'anlodipino', 'risperidona', 'haloperidol'],
    gravidade: 'moderada',
    titulo: 'Redução da Eficácia Terapêutica por Indução CYP3A4/CYP2C9',
    mecanismo: 'Anticonvulsivantes indutores aceleram a depuração hepática do fármaco coadministrado.',
    conduta: 'Monitorar resposta clínica (INR, LDL, PA ou controle de sintomas) e ajustar dose conforme necessário.'
  },
  {
    id: 'litio-nefrotoxicos-diureticos',
    grupoA: ['litio', 'carbonato litio'],
    grupoB: ['hidroclorotiazida', 'clortalidona', 'enalapril', 'captopril', 'losartana', 'ibuprofeno', 'diclofenaco', 'naproxeno'],
    gravidade: 'grave',
    titulo: 'Risco de Intoxicação Lítica Grave',
    mecanismo: 'Tiazídicos, IECA/BRA e AINEs aumentam a reabsorção tubular proximal de lítio em 25–60%.',
    conduta: 'Evitar AINEs (preferir paracetamol). Se tiazídico ou IECA/BRA necessário, reduzir lítio e dosar litemia em 5–7 dias.'
  },
  {
    id: 'omeprazol-clopidogrel',
    grupoA: ['clopidogrel'],
    grupoB: ['omeprazol', 'esomeprazol'],
    gravidade: 'moderada',
    titulo: 'Redução do Efeito Antiagregante do Clopidogrel (Inibição CYP2C19)',
    mecanismo: 'Omeprazol bloqueia a bioativação hepática do pró-fármaco clopidogrel via CYP2C19.',
    conduta: 'Substituir omeprazol por pantoprazol (menor inibição CYP2C19) ou famotidina/ranitidina.'
  }
];

export const CLASSES_TERAPEUTICAS_DUPLICIDADE = [
  {
    classe: 'Anti-inflamatórios Não Esteroidais (AINEs)',
    ativos: ['ibuprofeno', 'diclofenaco', 'naproxeno', 'nimesulida', 'meloxicam', 'cetoprofeno', 'piroxicam', 'tenoxicam'],
    conduta: 'Não associar dois AINEs sistêmicos: eleva risco de úlcera/sangramento GI e lesão renal sem ganho analgésico.'
  },
  {
    classe: 'Inibidores da ECA (IECA)',
    ativos: ['enalapril', 'captopril', 'ramipril', 'lisinopril', 'perindopril'],
    conduta: 'Manter apenas um IECA na prescrição.'
  },
  {
    classe: 'Bloqueadores do Receptor de Angiotensina (BRA)',
    ativos: ['losartana', 'valsartana', 'candesartana', 'olmesartana', 'telmisartana'],
    conduta: 'Manter apenas um BRA na prescrição.'
  },
  {
    classe: 'Benzodiazepínicos',
    ativos: ['diazepam', 'clonazepam', 'lorazepam', 'alprazolam', 'bromazepam', 'midazolam', 'nitrazepam'],
    conduta: 'Evitar prescrição simultânea de dois benzodiazepínicos; consolidar em um único agente de menor dose.'
  },
  {
    classe: 'Antidepressivos ISRS / Duais',
    ativos: ['fluoxetina', 'sertralina', 'citalopram', 'escitalopram', 'paroxetina', 'venlafaxina', 'duloxetina'],
    conduta: 'Risco de síndrome serotoninérgica; manter monoterapia antidepressiva ou revisar transição.'
  },
  {
    classe: 'Inibidores da Bomba de Prótons (IBP)',
    ativos: ['omeprazol', 'pantoprazol', 'lansoprazol', 'esomeprazol', 'rabeprazol'],
    conduta: 'Manter apenas um IBP na prescrição.'
  },
  {
    classe: 'Antipsicóticos',
    ativos: ['haloperidol', 'risperidona', 'clorpromazina', 'quetiapina', 'olanzapina', 'levomepromazina'],
    conduta: 'Polifarmácia antipsicótica eleva risco de sintomas extrapiramidais, prolongamento de QT e síndrome metabólica.'
  }
];

const PERFIL_GESTACAO_CONTRAINDICADOS = new Set([
  'enalapril',
  'captopril',
  'ramipril',
  'losartana',
  'valsartana',
  'espironolactona',
  'sinvastatina',
  'atorvastatina',
  'rosuvastatina',
  'acido valproico',
  'valproato',
  'carbamazepina',
  'fenitoina',
  'fenobarbital',
  'varfarina',
  'ibuprofeno',
  'diclofenaco',
  'naproxeno',
  'nimesulida',
  'meloxicam',
  'ciprofloxacino',
  'levofloxacino',
  'norfloxacino',
  'doxiciclina',
  'tetraciclina',
  'albendazol',
  'ivermectina',
  'alendronato',
  'litio',
  'carbonato litio'
]);

const PERFIL_IDOSO_BEERS = {
  diazepam: 'Benzodiazepínico de meia-vida longa (Critérios de Beers): alto risco de sedação prolongada, delirium, quedas e fratura de fêmur.',
  clonazepam: 'Benzodiazepínico em idoso (Critérios de Beers): evitar uso crônico para insônia/ansiedade pelo risco de quedas e declínio cognitivo.',
  amitriptilina: 'Antidepressivo tricíclico com forte efeito anticolinérgico (Beers): risco de delirium, retenção urinária, hipotensão ortostática e arritmia.',
  glibenclamida: 'Sulfonilureia de meia-vida longa (Critérios de Beers): alto risco de hipoglicemia grave prolongada em idosos; preferir gliclazida ou IDPP-4.',
  ibuprofeno: 'AINE sistêmico em idoso (Beers): evitar uso crônico pelo risco de hemorragia digestiva, LRA e descompensação de IC/HAS.',
  diclofenaco: 'AINE sistêmico em idoso (Beers): elevado risco cardiovascular, renal e gastrointestinal.',
  prometazina: 'Anti-histamínico de 1ª geração fortemente anticolinérgico (Beers): risco de confusão mental, sedação e retenção urinária.',
  dexclorfeniramina: 'Anti-histamínico sedativo/anticolinérgico (Beers): preferir loratadina em idosos.',
  metildopa: 'Anti-hipertensivo central (Beers): evitar como terapia de rotina em idosos pelo risco de bradicardia, hipotensão ortostática e depressão.'
};

const PERFIL_RENAL_CLCR30 = {
  metformina: 'CONTRAINDICADA se TFG/ClCr < 30 mL/min (risco de acidose lática; reduzir máx. para 1.000 mg/dia se TFG 30–44 mL/min).',
  ibuprofeno: 'CONTRAINDICADO na DRC grave (ClCr < 30 mL/min): risco de lesão renal aguda irreversível.',
  diclofenaco: 'CONTRAINDICADO na DRC grave (ClCr < 30 mL/min).',
  espironolactona: 'Evitar se ClCr < 30 mL/min pelo risco crítico de hipercalemia.',
  glibenclamida: 'Evitar na DRC (acúmulo de metabólitos ativos com hipoglicemia prolongada).',
  nitrofurantoina: 'CONTRAINDICADA se ClCr < 30 mL/min (concentração urinária subterapêutica e risco de neuropatia periférica).',
  alendronato: 'Contraindicado se ClCr < 35 mL/min.',
  enalapril: 'Iniciar com 2,5 mg/dia e titular lentamente com monitoramento de creatinina e potássio.',
  atenolol: 'Excreção renal: reduzir dose em 50% (máx. 25–50 mg/dia) se ClCr < 35 mL/min.',
  ciprofloxacino: 'Ajustar dose para 250–500 mg de 12/12h se ClCr < 30 mL/min.',
  amoxicilina: 'Se ClCr 10–30 mL/min: 250–500 mg de 12/12h; se ClCr < 10 mL/min: 250–500 mg de 24/24h.'
};

const BETALACTAMICOS_SET = new Set([
  'amoxicilina',
  'clavulanato',
  'ampicilina',
  'benzilpenicilina',
  'penicilina',
  'oxacilina',
  'cefalexina',
  'ceftriaxona',
  'cefuroxima',
  'cefadroxila'
]);

const AINES_ALERGIA_SET = new Set([
  'ibuprofeno',
  'diclofenaco',
  'naproxeno',
  'nimesulida',
  'meloxicam',
  'cetoprofeno',
  'aas',
  'acido acetilsalicilico'
]);


/* ------------------------------------------------------------------ */
/* Perfis adicionais do paciente (v3.0)                                */
/* Cada item: ativo -> [gravidade, descrição, conduta]                 */
/* Material de estudo: confirmar na bula e nas diretrizes.             */
/* ------------------------------------------------------------------ */

export const PERFIS_PACIENTE = [
  { key: 'gestante', label: 'Gestante', grupo: 'Fase da vida' },
  { key: 'lactante', label: 'Lactante', grupo: 'Fase da vida' },
  { key: 'crianca', label: 'Criança (< 12 anos)', grupo: 'Fase da vida' },
  { key: 'idoso', label: 'Idoso (≥ 65 a / Beers)', grupo: 'Fase da vida' },
  { key: 'clCrMenor30', label: 'DRC (ClCr < 30 mL/min)', grupo: 'Comorbidades' },
  { key: 'hepatopatia', label: 'Hepatopatia / cirrose', grupo: 'Comorbidades' },
  { key: 'icc', label: 'Insuficiência cardíaca', grupo: 'Comorbidades' },
  { key: 'asmaDpoc', label: 'Asma / DPOC', grupo: 'Comorbidades' },
  { key: 'glaucoma', label: 'Glaucoma de ângulo fechado', grupo: 'Comorbidades' },
  { key: 'qtLongo', label: 'QT longo / arritmia', grupo: 'Comorbidades' },
  { key: 'alergiaPenicilina', label: 'Alergia a penicilina', grupo: 'Alergias' },
  { key: 'alergiaAine', label: 'Alergia a AINE / AAS', grupo: 'Alergias' },
  { key: 'alergiaSulfa', label: 'Alergia a sulfa', grupo: 'Alergias' }
];

function itensPara(lista, regra) {
  return Object.fromEntries(lista.map((a) => [a, regra]));
}

const AINES_LISTA = ['ibuprofeno', 'diclofenaco', 'naproxeno', 'cetoprofeno', 'meloxicam', 'nimesulida', 'piroxicam', 'celecoxibe'];

const PERFIS_EXTRAS = {
  lactante: {
    titulo: 'Lactação',
    itens: {
      ...itensPara(['metotrexato', 'ciclofosfamida', 'isotretinoina', 'ergotamina', 'leflunomida'], ['contraindicada', 'Excretado no leite com risco de toxicidade grave para o lactente.', 'Contraindicado na amamentação: suspender o fármaco ou a lactação, conforme a indicação.']),
      ...itensPara(['amiodarona'], ['grave', 'Excretada no leite com iodo e metabólito ativo; risco de disfunção tireoidiana no lactente.', 'Evitar; buscar alternativa antiarrítmica compatível.']),
      ...itensPara(['litio', 'carbonato litio'], ['grave', 'Nível sérico do lactente chega a 30–50% do materno; risco de toxicidade e desidratação.', 'Evitar ou manter com monitorização da litemia do lactente e acompanhamento pediátrico.']),
      ...itensPara(['codeina', 'tramadol'], ['grave', 'Pró-droga/opioide: em mães metabolizadoras ultrarrápidas (CYP2D6) pode causar sedação e depressão respiratória no lactente.', 'Evitar; preferir paracetamol, dipirona ou ibuprofeno.']),
      ...itensPara(['diazepam', 'clonazepam', 'fenobarbital'], ['moderada', 'Sedação e dificuldade de sucção do lactente (principalmente com meia-vida longa).', 'Usar a menor dose pelo menor tempo; observar sonolência do lactente.']),
      ...itensPara(['etinilestradiol', 'estradiol'], ['moderada', 'Estrogênios podem reduzir a produção de leite.', 'Preferir método apenas com progestágeno durante a amamentação.'])
    }
  },
  crianca: {
    titulo: 'Pediatria',
    itens: {
      ...itensPara(['acido acetilsalicilico', 'aas'], ['grave', 'Associação com síndrome de Reye em infecção viral (varicela, influenza).', 'Evitar para dor/febre; usar paracetamol ou dipirona (exceção: Kawasaki e indicações específicas).']),
      ...itensPara(['codeina', 'tramadol'], ['contraindicada', 'Contraindicado em < 12 anos: risco de depressão respiratória (variação genética do CYP2D6).', 'Usar analgésico não opioide; discutir opioide alternativo com pediatra.']),
      ...itensPara(['doxiciclina', 'tetraciclina'], ['grave', 'Em < 8 anos: manchas permanentes nos dentes e alteração do crescimento ósseo (exceto indicações específicas, como riquétsia).', 'Escolher outro antimicrobiano.']),
      ...itensPara(['ciprofloxacino', 'levofloxacino', 'norfloxacino'], ['moderada', 'Risco de artropatia/tendinopatia em crianças; uso restrito a situações sem alternativa.', 'Reservar para infecções multirresistentes com avaliação do especialista.']),
      ...itensPara(['metoclopramida'], ['grave', 'Maior risco de reações extrapiramidais (distonia aguda) em crianças.', 'Evitar; preferir ondansetrona quando houver indicação de antiemético.']),
      ...itensPara(['prometazina'], ['contraindicada', 'Contraindicada em < 2 anos (depressão respiratória fatal).', 'Evitar em crianças pequenas; usar alternativa.']),
      ...itensPara(['loperamida'], ['contraindicada', 'Contraindicada em < 2 anos e na diarreia com sangue/febre (íleo paralítico, megacólon).', 'Tratar com reidratação oral e zinco.']),
      ...itensPara(['dipirona'], ['moderada', 'Evitar em < 3 meses ou < 5 kg e em suspeita de agranulocitose prévia.', 'Considerar paracetamol.']),
      ...itensPara(['ivermectina'], ['moderada', 'Segurança não estabelecida em < 5 anos ou < 15 kg.', 'Usar alternativa para escabiose (permetrina) ou discutir caso a caso.'])
    }
  },
  hepatopatia: {
    titulo: 'Hepatopatia',
    itens: {
      ...itensPara(['paracetamol'], ['moderada', 'Hepatotóxico em altas doses; reservas de glutationa reduzidas na hepatopatia/etilismo.', 'Limitar a ≤ 2 g/dia (cirrose/etilista) e evitar associações com paracetamol.']),
      ...itensPara(AINES_LISTA.filter((a) => a !== 'nimesulida'), ['grave', 'Na cirrose: risco de hemorragia digestiva (varizes/gastropatia), retenção de sódio/ascite e lesão renal aguda (síndrome hepatorrenal).', 'Evitar AINEs; usar paracetamol em dose reduzida.']),
      ...itensPara(['nimesulida'], ['contraindicada', 'Hepatotoxicidade grave descrita.', 'Contraindicada: usar outro analgésico.']),
      ...itensPara(['sinvastatina', 'atorvastatina', 'rosuvastatina', 'pravastatina'], ['moderada', 'Contraindicadas em doença hepática ativa/descompensada (elevação de transaminases).', 'Em esteatose estável, usar com monitoramento de TGO/TGP.']),
      ...itensPara(['acido valproico', 'valproato'], ['contraindicada', 'Hepatotoxicidade potencialmente fatal; contraindicado em hepatopatia grave.', 'Escolher outro anticonvulsivante.']),
      ...itensPara(['metotrexato', 'amiodarona', 'cetoconazol'], ['contraindicada', 'Hepatotoxicidade; contraindicados/evitar em hepatopatia significativa.', 'Substituir por alternativa.']),
      ...itensPara(['isoniazida', 'rifampicina', 'pirazinamida'], ['grave', 'Tuberculostáticos hepatotóxicos: risco de hepatite medicamentosa.', 'Monitorar TGO/TGP; se hepatopatia grave, usar esquema especial com o serviço de referência.']),
      ...itensPara(['fluconazol', 'amoxicilina clavulanato', 'clavulanato'], ['moderada', 'Pode causar hepatotoxicidade (colestática, no caso do clavulanato).', 'Usar com cautela e monitorar enzimas hepáticas.']),
      ...itensPara(['metformina'], ['moderada', 'Risco de acidose lática na insuficiência hepática grave.', 'Evitar na hepatopatia descompensada.']),
      ...itensPara(['diazepam', 'clonazepam', 'morfina', 'codeina', 'tramadol'], ['moderada', 'Sedativos/opioides podem precipitar encefalopatia hepática e têm clearance reduzido.', 'Evitar ou usar doses mínimas, com vigilância do nível de consciência.'])
    }
  },
  icc: {
    titulo: 'Insuficiência cardíaca',
    itens: {
      ...itensPara(AINES_LISTA, ['grave', 'Retenção de sódio e água, piora da função renal e descompensação da IC.', 'Evitar AINEs; usar paracetamol ou dipirona.']),
      ...itensPara(['verapamil', 'diltiazem'], ['contraindicada', 'Inotropismo negativo: piora da IC com fração de ejeção reduzida.', 'Evitar na ICFEr; usar betabloqueador/IECA conforme diretriz.']),
      ...itensPara(['pioglitazona'], ['contraindicada', 'Retenção hídrica e piora da IC.', 'Usar outro antidiabético (preferir iSGLT2, com benefício em IC).']),
      ...itensPara(['cilostazol', 'flecainida', 'propafenona'], ['contraindicada', 'Aumento de mortalidade/arritmia em cardiopatia estrutural.', 'Evitar.']),
      ...itensPara(['prednisona', 'prednisolona', 'dexametasona', 'hidrocortisona'], ['moderada', 'Corticoides causam retenção de sódio e água.', 'Usar o menor tempo possível e monitorar peso e edema.']),
      ...itensPara(['doxazosina'], ['moderada', 'Associada a maior incidência de IC em estudos (ALLHAT).', 'Evitar como anti-hipertensivo de 1ª linha em IC.'])
    }
  },
  asmaDpoc: {
    titulo: 'Asma / DPOC',
    itens: {
      ...itensPara(['propranolol', 'timolol', 'nadolol'], ['contraindicada', 'Betabloqueador não seletivo: broncoespasmo (inclusive colírio de timolol).', 'Evitar; se necessário, usar cardiosseletivo com cautela.']),
      ...itensPara(['carvedilol', 'atenolol', 'metoprolol', 'bisoprolol'], ['moderada', 'Betabloqueadores podem piorar broncoespasmo; os cardiosseletivos são mais seguros.', 'Preferir bisoprolol/metoprolol, iniciar em dose baixa e vigiar sintomas.']),
      ...itensPara([...AINES_LISTA.filter((a) => a !== 'celecoxibe'), 'acido acetilsalicilico', 'aas'], ['moderada', 'Em asma com sensibilidade a AINEs (doença respiratória exacerbada por AAS): broncoespasmo grave.', 'Perguntar sobre reação prévia a AAS/AINEs; usar paracetamol.'])
    }
  },
  glaucoma: {
    titulo: 'Glaucoma de ângulo fechado',
    itens: {
      ...itensPara(['amitriptilina', 'nortriptilina', 'biperideno', 'oxibutinina', 'atropina', 'escopolamina', 'hioscina', 'prometazina', 'dexclorfeniramina', 'clorpromazina'], ['grave', 'Efeito anticolinérgico/midriático pode precipitar crise de fechamento angular.', 'Evitar; consultar o oftalmologista.']),
      ...itensPara(['topiramato'], ['grave', 'Pode causar glaucoma agudo de ângulo fechado (miopia aguda).', 'Suspender se dor ocular ou baixa visual súbita e encaminhar de urgência.'])
    }
  },
  qtLongo: {
    titulo: 'QT longo / arritmia',
    itens: itensPara(
      ['azitromicina', 'claritromicina', 'eritromicina', 'ciprofloxacino', 'levofloxacino', 'moxifloxacino', 'haloperidol', 'amiodarona', 'sotalol', 'ondansetrona', 'citalopram', 'escitalopram', 'fluconazol', 'metadona', 'clorpromazina', 'cloroquina', 'hidroxicloroquina', 'domperidona'],
      ['grave', 'Fármaco que prolonga o intervalo QT: risco de torsades de pointes.', 'Evitar ou usar com ECG e dosagem de K+/Mg++; evitar associar a outros fármacos que prolongam o QT.']
    )
  },
  alergiaSulfa: {
    titulo: 'Alergia a sulfonamida',
    itens: {
      ...itensPara(['sulfametoxazol', 'sulfadiazina', 'sulfassalazina', 'trimetoprima'], ['contraindicada', 'Sulfonamida antimicrobiana: reação alérgica prévia contraindica o uso.', 'Escolher antimicrobiano de outra classe.']),
      ...itensPara(['furosemida', 'hidroclorotiazida', 'clortalidona', 'acetazolamida', 'glibenclamida', 'gliclazida', 'celecoxibe'], ['leve', 'Sulfonamidas não antibióticas: reatividade cruzada improvável, mas há cautela se a reação prévia foi grave (Stevens-Johnson, anafilaxia).', 'Em reação grave prévia, evitar ou usar sob supervisão.'])
    }
  }
};

export function extrairAtivosItem(item = {}) {
  const bruto = item.ativo || item.nome || '';
  const partes = String(bruto)
    .split(/\+|\/|\be\b/i)
    .map((p) => normalizarAtivo(p))
    .filter(Boolean);
  return [...new Set(partes)];
}

function correspondeGrupo(ativosItem, grupoLista) {
  return ativosItem.some((ativo) =>
    grupoLista.some(
      (g) =>
        ativo === g ||
        ativo.startsWith(`${g} `) ||
        g.startsWith(`${ativo} `)
    )
  );
}

export function analisarInteracoesPrescricao(itensPrescricao = [], contexto = {}) {
  const itens = Array.isArray(itensPrescricao) ? itensPrescricao : [];
  const alertas = [];
  const chavesAlertas = new Set();

  const registrarAlerta = (alerta) => {
    if (chavesAlertas.has(alerta.chave)) return;
    chavesAlertas.add(alerta.chave);
    alertas.push(alerta);
  };

  const itensComAtivos = itens.map((item, idx) => ({
    idx,
    item,
    nomeExibicao: `${item.nome || 'Medicamento'}${item.concentracao ? ` ${item.concentracao}` : ''}`.trim(),
    ativos: extrairAtivosItem(item)
  }));

  // 1. Duplicidade de Princípio Ativo
  const ocorrenciasAtivo = new Map();
  for (const entry of itensComAtivos) {
    for (const ativo of entry.ativos) {
      if (!ocorrenciasAtivo.has(ativo)) ocorrenciasAtivo.set(ativo, []);
      ocorrenciasAtivo.get(ativo).push(entry.nomeExibicao);
    }
  }

  for (const [ativo, nomes] of ocorrenciasAtivo.entries()) {
    if (nomes.length > 1) {
      registrarAlerta({
        chave: `dup-ativo::${ativo}`,
        tipo: 'duplicidade',
        gravidade: 'grave',
        titulo: `Duplicidade de Princípio Ativo: ${ativo.toUpperCase()}`,
        medicamentos: nomes,
        descricao: `O princípio ativo "${ativo}" aparece em múltiplos itens da prescrição (${nomes.join(' + ')}), com risco de superdosagem.`,
        conduta: 'Remover um dos itens redundantes ou consolidar a posologia.'
      });
    }
  }

  // 2. Duplicidade de Classe Terapêutica
  for (const cls of CLASSES_TERAPEUTICAS_DUPLICIDADE) {
    const encontrados = itensComAtivos.filter((entry) =>
      correspondeGrupo(entry.ativos, cls.ativos)
    );
    if (encontrados.length > 1) {
      const nomes = encontrados.map((e) => e.nomeExibicao);
      registrarAlerta({
        chave: `dup-classe::${cls.classe}`,
        tipo: 'duplicidade-classe',
        gravidade: 'moderada',
        titulo: `Duplicidade Terapêutica: ${cls.classe}`,
        medicamentos: nomes,
        descricao: `Prescrição concomitante de múltiplos fármacos da mesma classe (${nomes.join(' + ')}).`,
        conduta: cls.conduta
      });
    }
  }

  // 3. Cruzamento Par-a-Par do Motor Stabilis / APS
  for (let i = 0; i < itensComAtivos.length; i += 1) {
    for (let j = i + 1; j < itensComAtivos.length; j += 1) {
      const a = itensComAtivos[i];
      const b = itensComAtivos[j];

      for (const regra of REGRAS_INTERACOES_UBS) {
        const matchAB =
          correspondeGrupo(a.ativos, regra.grupoA) &&
          correspondeGrupo(b.ativos, regra.grupoB);
        const matchBA =
          correspondeGrupo(b.ativos, regra.grupoA) &&
          correspondeGrupo(a.ativos, regra.grupoB);

        if (matchAB || matchBA) {
          registrarAlerta({
            chave: `interacao::${regra.id}::${[a.nomeExibicao, b.nomeExibicao].sort().join('::')}`,
            tipo: 'interacao',
            gravidade: regra.gravidade,
            titulo: regra.titulo,
            medicamentos: [a.nomeExibicao, b.nomeExibicao],
            descricao: regra.mecanismo,
            conduta: regra.conduta
          });
        }
      }
    }
  }

  // 4. Auditoria Contextual do Paciente
  for (const entry of itensComAtivos) {
    if (contexto.gestante) {
      const hitGest = entry.ativos.find((at) => PERFIL_GESTACAO_CONTRAINDICADOS.has(at));
      if (hitGest) {
        registrarAlerta({
          chave: `ctx-gestante::${entry.nomeExibicao}`,
          tipo: 'contexto-paciente',
          gravidade: 'contraindicada',
          titulo: `Alerta Gestação: ${entry.nomeExibicao}`,
          medicamentos: [entry.nomeExibicao],
          descricao: `Fármaco teratogênico ou contraindicado na gravidez (${hitGest}).`,
          conduta: 'Suspender imediatamente e substituir por alternativa segura na gestação (ex.: metildopa/nifedipino para HAS; insulina para DM; paracetamol para dor/febre).'
        });
      }
    }

    if (contexto.idoso) {
      for (const at of entry.ativos) {
        if (PERFIL_IDOSO_BEERS[at]) {
          registrarAlerta({
            chave: `ctx-idoso::${at}::${entry.nomeExibicao}`,
            tipo: 'contexto-paciente',
            gravidade: 'moderada',
            titulo: `Critérios de Beers (Idoso >= 65 anos): ${entry.nomeExibicao}`,
            medicamentos: [entry.nomeExibicao],
            descricao: PERFIL_IDOSO_BEERS[at],
            conduta: 'Avaliar alternativa mais segura para idoso ou reduzir dose/duração ao mínimo necessário.'
          });
        }
      }
    }

    if (contexto.clCrMenor30) {
      for (const at of entry.ativos) {
        if (PERFIL_RENAL_CLCR30[at]) {
          const isContra = PERFIL_RENAL_CLCR30[at].includes('CONTRAINDICAD');
          registrarAlerta({
            chave: `ctx-renal::${at}::${entry.nomeExibicao}`,
            tipo: 'contexto-paciente',
            gravidade: isContra ? 'contraindicada' : 'grave',
            titulo: `Ajuste / Restrição Renal (ClCr < 30 mL/min): ${entry.nomeExibicao}`,
            medicamentos: [entry.nomeExibicao],
            descricao: PERFIL_RENAL_CLCR30[at],
            conduta: 'Revisar dose conforme TFG estimada (CKD-EPI) ou substituir fármaco.'
          });
        }
      }
    }

    if (contexto.alergiaPenicilina) {
      const hitBeta = entry.ativos.find((at) => BETALACTAMICOS_SET.has(at));
      if (hitBeta) {
        const isCefalo = hitBeta.startsWith('cef');
        registrarAlerta({
          chave: `ctx-alergia-pen::${entry.nomeExibicao}`,
          tipo: 'contexto-paciente',
          gravidade: isCefalo ? 'moderada' : 'contraindicada',
          titulo: isCefalo
            ? `Cautela Reatividade Cruzada (Alergia a Penicilina): ${entry.nomeExibicao}`
            : `CONTRAINDICAÇÃO — Alergia a Penicilina: ${entry.nomeExibicao}`,
          medicamentos: [entry.nomeExibicao],
          descricao: isCefalo
            ? 'Paciente com alergia relatada à penicilina; cefalosporinas têm baixa reatividade cruzada (~1–2%), mas exigem cautela se anafilaxia prévia.'
            : 'Penicilina contraindicada em paciente com alergia documentada.',
          conduta: isCefalo
            ? 'Se reação prévia grave (anafilaxia/angioedema), evitar beta-lactâmicos e usar macrolídeo/clindamicina.'
            : 'Substituir por macrolídeo (azitromicina), clindamicina ou doxiciclina conforme foco infeccioso.'
        });
      }
    }

    if (contexto.alergiaAine) {
      const hitAine = entry.ativos.find((at) => AINES_ALERGIA_SET.has(at));
      if (hitAine) {
        registrarAlerta({
          chave: `ctx-alergia-aine::${entry.nomeExibicao}`,
          tipo: 'contexto-paciente',
          gravidade: 'contraindicada',
          titulo: `CONTRAINDICAÇÃO — Alergia a AINE/AAS: ${entry.nomeExibicao}`,
          medicamentos: [entry.nomeExibicao],
          descricao: 'Risco de reação cruzada (urticária, angioedema ou broncoespasmo induzido por AINE).',
          conduta: 'Suspender e utilizar paracetamol ou dipirona (se tolerada).'
        });
      }
    }

    // Perfis adicionais (lactante, criança, hepatopatia, IC, asma/DPOC, glaucoma, QT longo, alergia a sulfa)
    for (const [chaveCtx, cfg] of Object.entries(PERFIS_EXTRAS)) {
      if (!contexto[chaveCtx]) continue;
      for (const at of entry.ativos) {
        const hit = cfg.itens[at];
        if (!hit) continue;
        const [gravidade, descricao, conduta] = hit;
        registrarAlerta({
          chave: `ctx-${chaveCtx}::${entry.nomeExibicao}`,
          tipo: 'contexto-paciente',
          gravidade,
          titulo: `${cfg.titulo}: ${entry.nomeExibicao}`,
          medicamentos: [entry.nomeExibicao],
          descricao,
          conduta
        });
      }
    }
  }

  const pesoGravidade = {
    contraindicada: 0,
    grave: 1,
    moderada: 2,
    leve: 3
  };
  alertas.sort((a, b) => (pesoGravidade[a.gravidade] ?? 9) - (pesoGravidade[b.gravidade] ?? 9));

  const itensPortaria344 = itens.filter((i) => Boolean(i.portaria344));
  const itensCeaf = itens.filter((i) =>
    String(i.lista || i.fonte || '')
      .toUpperCase()
      .includes('CEAF')
  );
  const itensForaRemume = itens.filter(
    (i) =>
      !i.remumeN &&
      !String(i.lista || i.fonte || '')
        .toUpperCase()
        .includes('REMUME')
  );

  const resumo = {
    totalItens: itens.length,
    totalAlertas: alertas.length,
    contraindicadas: alertas.filter((a) => a.gravidade === 'contraindicada').length,
    graves: alertas.filter((a) => a.gravidade === 'grave').length,
    moderadas: alertas.filter((a) => a.gravidade === 'moderada').length,
    exigeReceitaControleEspecial: itensPortaria344.length > 0,
    itensPortaria344: itensPortaria344.map((i) => i.nome),
    exigeLmeCeaf: itensCeaf.length > 0,
    itensCeaf: itensCeaf.map((i) => i.nome),
    itensForaRemume: itensForaRemume.map((i) => i.nome)
  };

  return {
    alertas,
    resumo,
    seguroParaExportar: resumo.contraindicadas === 0 && resumo.graves === 0
  };
}