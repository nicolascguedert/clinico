/**
 * data/farmaco-classes.js
 * Junção das classes farmacológicas (partes 1, 2 e 3). Material de estudo: sem doses.
 * Confirme em Goodman & Gilman, Katzung, diretrizes e bula antes de aplicar na prática.
 */
import { CLASSES_PARTE_1 } from './farmaco-classes-1.js';
import { CLASSES_PARTE_2 } from './farmaco-classes-2.js';

const c = (id, nome, area, farmacos, mecanismo, usos, adversos, contra, perola, outros = '') => ({
  id, nome, area, farmacos, mecanismo, usos, adversos, contra, perola, outros
});

const CLASSES_PARTE_3 = [
  c('tuberculostaticos', 'Tuberculostáticos', 'Antimicrobianos',
    ['rifampicina', 'isoniazida', 'pirazinamida', 'etambutol', 'estreptomicina'],
    'Rifampicina inibe a RNA polimerase; isoniazida inibe a síntese de ácidos micólicos; pirazinamida atua em meio ácido (macrófago); etambutol inibe a arabinosiltransferase. Combinados para evitar resistência.',
    'Tuberculose pulmonar e extrapulmonar; infecção latente (isoniazida ou rifamicinas)',
    'Hepatotoxicidade (isoniazida, rifampicina, pirazinamida); neuropatia periférica (isoniazida, prevenir com piridoxina); neurite óptica (etambutol); hiperuricemia (pirazinamida); urina e secreções alaranjadas (rifampicina)',
    'Hepatopatia grave; neurite óptica prévia (etambutol); rifampicina com muitos fármacos (indução enzimática)',
    'Rifampicina induz CYP450 e reduz a eficácia de anticoncepcionais, varfarina, DOACs e antirretrovirais. Tratamento diretamente observado melhora a adesão.',
    'Rifampicina, isoniazida, pirazinamida, etambutol, estreptomicina (fornecidos pelo SUS, componente estratégico)'),

  c('hanseniase-pqt', 'Poliquimioterapia da hanseníase', 'Antimicrobianos',
    ['rifampicina', 'dapsona', 'clofazimina'],
    'Rifampicina (bactericida), dapsona (inibe a síntese de folato) e clofazimina (ação antibacteriana e anti-inflamatória) associadas para evitar resistência.',
    'Hanseníase paucibacilar e multibacilar',
    'Dapsona: hemólise e metemoglobinemia (G6PD); clofazimina: hiperpigmentação cutânea; hepatotoxicidade',
    'Deficiência de G6PD (dapsona); hepatopatia grave',
    'Distribuída pelo SUS em blísteres mensais. Reações hansênicas (reversa e ENH) exigem corticoide ou talidomida e podem ocorrer durante ou após o tratamento.',
    'Rifampicina, dapsona, clofazimina'),

  c('antirretrovirais', 'Antirretrovirais (TARV)', 'Antimicrobianos',
    ['dolutegravir', 'tenofovir', 'lamivudina', 'efavirenz', 'darunavir', 'raltegravir'],
    'Inibidores de integrase (dolutegravir) bloqueiam a inserção do DNA viral; análogos de nucleosídeos (tenofovir, lamivudina) inibem a transcriptase reversa; outros: não nucleosídeos e inibidores de protease.',
    'Infecção pelo HIV; PrEP e PEP; prevenção da transmissão vertical',
    'Variam: náuseas, cefaleia, insônia (dolutegravir), nefrotoxicidade e perda óssea (tenofovir), dislipidemia, hipersensibilidade (abacavir, HLA-B*5701)',
    'Interações com rifampicina e anticonvulsivantes indutores; função renal (ajustar tenofovir)',
    'Carga viral indetectável por 6 meses ou mais significa que não há transmissão sexual (indetectável = intransmissível). Início precoce reduz mortalidade.',
    'Dolutegravir, tenofovir, lamivudina, efavirenz, darunavir, raltegravir'),

  c('antivirais-hepatites', 'Antivirais para hepatites B e C', 'Antimicrobianos',
    ['sofosbuvir', 'glecaprevir-pibrentasvir', 'tenofovir', 'entecavir'],
    'Hepatite C: antivirais de ação direta (inibidores de NS5B, NS5A, protease) interrompem a replicação do HCV. Hepatite B: tenofovir e entecavir inibem a polimerase viral e suprimem o HBV.',
    'Hepatite C crônica (cura); hepatite B crônica (supressão)',
    'Cefaleia e fadiga; reativação de hepatite B durante tratamento da hepatite C; nefrotoxicidade (tenofovir)',
    'Cirrose descompensada (alguns esquemas); coinfecção HBV (monitorar reativação)',
    'Rastrear HBV antes de tratar a hepatite C (risco de reativação).',
    'Sofosbuvir, glecaprevir/pibrentasvir, tenofovir, entecavir'),

  c('antidotos', 'Antídotos', 'Emergência', ['flumazenil', 'hidroxocoba', 'pralidoxima', 'atropina'],
    'Flumazenil: antagonista competitivo do sítio benzodiazepínico do GABA-A. Hidroxocobalamina: liga cianeto formando cianocobalamina. Pralidoxima: reativa a acetilcolinesterase inibida por organofosforados. Atropina: antagonista muscarínico que reverte o excesso colinérgico.',
    'Intoxicação por benzodiazepínicos (flumazenil); intoxicação por cianeto; intoxicação por organofosforados e carbamatos (atropina + pralidoxima); bradicardia sintomática (atropina)',
    'Flumazenil: convulsões em dependentes; atropina: taquicardia, boca seca, retenção urinária, hipertermia, delírio',
    'Flumazenil em uso crônico de benzodiazepínicos ou antidepressivos tricíclicos em superdose; atropina em glaucoma de ângulo fechado (uso crônico)',
    'Na intoxicação por organofosforados, titular a atropina até secar as secreções brônquicas. Antídotos úteis: acetilcisteína (paracetamol), naloxona (opioides), protamina (heparina), vitamina K (varfarina).',
    'Gluconato de cálcio, bicarbonato, carvão ativado'),

  c('interferonas', 'Interferonas', 'Antimicrobianos', ['alfainterferona', 'alfapeginterferona', 'interferona'],
    'Citocinas com ação antiviral, antiproliferativa e imunomoduladora (induzem proteínas antivirais celulares). A forma peguilada tem meia-vida prolongada.',
    'Hepatite B e C crônicas (uso histórico, hoje substituído por antivirais diretos); alguns tumores e doenças hematológicas',
    'Síndrome gripal; depressão e alterações de humor; citopenias; disfunção tireoidiana; fadiga',
    'Depressão grave; doença autoimune descompensada; cirrose descompensada; gestação',
    'Na hepatite C foram substituídas por antivirais de ação direta, com cura em mais de 95%.'),

  c('talidomida', 'Talidomida', 'Reumatologia e Imunologia', ['talidomida'],
    'Imunomodulador e anti-angiogênico: inibe a produção de TNF-α e modula a resposta de linfócitos T.',
    'Eritema nodoso hansênico; mieloma múltiplo; lúpus discoide refratário; úlceras aftosas',
    'Teratogenicidade gravíssima (focomelia); neuropatia periférica; sonolência; tromboembolismo venoso',
    'Gestação (absoluta); mulheres sem contracepção dupla e controle rigoroso',
    'Uso sob programa de controle estrito, com termo de consentimento e contracepção obrigatória.'),

  c('toxina-botulinica', 'Toxina botulínica', 'Neurologia', ['toxina'],
    'Bloqueia a liberação de acetilcolina na junção neuromuscular, produzindo paralisia flácida local e temporária.',
    'Distonias e espasticidade; blefaroespasmo; enxaqueca crônica; hiperidrose; bexiga hiperativa; estrabismo',
    'Fraqueza muscular local ou difusa; ptose; disfagia; efeitos sistêmicos raros (disseminação)',
    'Infecção no local da injeção; miastenia gravis e doenças neuromusculares (cautela)',
    'O efeito demora dias para começar e dura cerca de 3 meses.'),

  c('vasculares-outros', 'Hemorreológicos e venotônicos', 'Cardiovascular', ['pentoxifilina', 'cumarina'],
    'Pentoxifilina reduz a viscosidade sanguínea e melhora a deformabilidade eritrocitária. Cumarina e troxerrutina têm ação venotônica e reduzem a permeabilidade capilar.',
    'Claudicação intermitente (pentoxifilina); insuficiência venosa crônica; edema de membros inferiores',
    'Náuseas e tontura; sangramento (pentoxifilina); intolerância digestiva',
    'Hemorragia ativa; infarto recente',
    'Benefício modesto: medidas não farmacológicas (exercício, compressão elástica) são a base do tratamento.'),

  c('insumos', 'Insumos, diluentes e suporte nutricional', 'Insumos',
    ['agua-para-injetaveis', 'agulha', 'caneta', 'lubrificante', 'complemento', 'formula'],
    'Não são fármacos de ação específica: diluentes e materiais para aplicar medicamentos, lubrificantes e fórmulas nutricionais para suporte.',
    'Reconstituição e diluição de injetáveis; aplicação de insulina; lubrificação; suporte nutricional infantil',
    'Dependem do produto: contaminação por técnica incorreta; reação local',
    'Água para injetáveis não deve ser infundida pura por via IV (hemólise)',
    'Respeitar a técnica asséptica e o descarte correto de perfurocortantes.')
];

export const CLASSES_FARMACOLOGICAS = [...CLASSES_PARTE_1, ...CLASSES_PARTE_2, ...CLASSES_PARTE_3].map((x) =>
  x.id === 'vitaminas-minerais' && !x.farmacos.includes('folinato') ? { ...x, farmacos: [...x.farmacos, 'folinato'] } : x
);