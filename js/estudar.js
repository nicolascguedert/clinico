/**
 * js/estudar.js
 * Modo Estudo do Guia Clínico do Internato (v3.2.0 - Sessão 7)
 * Módulos integrados:
 * 1. Flashcards Clínicos com efeito 3D Flip e autoavaliação
 * 2. Quiz Clínico Interativo de Casos da APS com discussão e placar em tempo real
 */

function escapeHtml(texto = '') {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

/* ======================================================================
   BASE DE CONHECIMENTO DE FLASHCARDS CLÍNICOS
   ====================================================================== */
export const FLASHCARDS_CLINICOS = [
  {
    id: 'fc-ieca-tosse',
    categoria: 'Cardiovascular',
    frente: 'Por que os IECAs (ex.: Enalapril) causam tosse seca e qual é a conduta farmacológica imediata?',
    verso: {
      mecanismo: 'A ECA é idêntica à quininase II, enzima que degrada a bradicinina e a substância P. A inibição da ECA acarreta acúmulo de bradicinina nas vias aéreas superiores e pulmões, deflagrando tosse seca refratária.',
      conduta: 'Suspender o IECA e substituir por um Bloqueador dos Receptores de Angiotensina II (BRA — ex.: Losartana 50 mg/dia). Os BRAs bloqueiam os receptores AT1 sem interferir no metabolismo da bradicinina.',
      perola: 'Pérola: A tosse por IECA pode demorar de 1 a 4 semanas para remitir totalmente após a suspensão. Não adianta prescrever antitussígenos ou xaropes antialérgicos!'
    }
  },
  {
    id: 'fc-metformina-rim',
    categoria: 'Metabólico e Endócrino',
    frente: 'Qual é o limiar de função renal para ajuste e suspensão da Metformina, e qual é o risco da sua manutenção inadequada?',
    verso: {
      mecanismo: 'A metformina é eliminada inalterada por filtração glomerular e secreção tubular ativa. Em insuficiência renal, ocorre acúmulo sistêmico com bloqueio da cadeia respiratória mitocondrial hepática, levando à inibição da gliconeogênese a partir do lactato.',
      conduta: 'TFG 45 a 59 mL/min: dose máxima 2.000 mg/dia. TFG 30 a 44 mL/min: dose máxima 1.000 mg/dia com vigilância trimestral. TFG < 30 mL/min: CONTRAINDICAÇÃO ABSOLUTA (suspensão imediata).',
      perola: 'Pérola: O risco temido é a Acidose Lática associada à Metformina (MALA), com mortalidade em torno de 30% a 50%. Suspender temporariamente antes de contrastes iodados ou cirurgias de grande porte.'
    }
  },
  {
    id: 'fc-amoxi-oma',
    categoria: 'Antimicrobianos',
    frente: 'Qual a dose de Amoxicilina indicada em crianças na Otite Média Aguda (OMA) de risco para pneumococo com sensibilidade reduzida?',
    verso: {
      mecanismo: 'O Streptococcus pneumoniae resistente a penicilinas possui mutações nas PBPs (proteínas ligadoras de penicilina) que reduzem a afinidade do antibiótico. Doses altas alcançam concentrações na orelha média superiores à CIM.',
      conduta: 'Dose dobrada: 80 a 90 mg/kg/dia dividida de 12 em 12 horas (ou de 8 em 8h) por 7 a 10 dias (em vez da dose clássica de 50 mg/kg/dia).',
      perola: 'Pérola: Em OMA, não use clavulanato de início exceto se houver uso de beta-lactâmico nos últimos 30 dias ou conjuntivite purulenta simultânea (síndrome otite-conjuntivite por H. influenzae não tipável).'
    }
  },
  {
    id: 'fc-aines-cirrose',
    categoria: 'Cardiovascular',
    frente: 'Por que qualquer AINE (inclusive tópicos potentes) é formalmente contraindicado no paciente com Cirrose Hepática?',
    verso: {
      mecanismo: 'O cirrótico com hipertensão portal depende criticamente das prostaglandinas vasodilatadoras renais (PGE2 e PGI2) para manter a filtração glomerular diante da vasoconstrição reflexa pelo sistema renina-angiotensina e simpático.',
      conduta: 'Contraindicação absoluta de AINEs. Para analgesia na cirrose, usar Dipirona ou Paracetamol (dose teto de 2 g/dia) ou opioides fracos sob monitoração estrita.',
      perola: 'Pérola: Uma única dose de diclofenaco ou cetoprofeno pode precipitar a temida Síndrome Hepatorrenal, além de aumentar o risco de hemorragia digestiva alta por varizes esofágicas.'
    }
  },
  {
    id: 'fc-nitrofurantoina-tfg',
    categoria: 'Antimicrobianos',
    frente: 'Em que nível de Taxa de Filtração Glomerular a Nitrofurantoína se torna ineficaz e potencialmente tóxica na ITU?',
    verso: {
      mecanismo: 'A nitrofurantoína necessita ser filtrada pelos glomérulos e concentrada no lúmen urinário para exercer efeito bactericida. Em disfunção renal, os níveis urinários caem drasticamente e os níveis plasmáticos se elevam.',
      conduta: 'Contraindicada se TFG < 30 mL/min (diretrizes clássicas restringiam a < 60 mL/min, mas consensos atuais aceitam até 30 mL/min se uso de curta duração).',
      perola: 'Pérola: A nitrofurantoína NÃO atinge concentrações terapêuticas no parênquima renal: NUNCA deve ser utilizada para pielonefrite ou prostatite!'
    }
  },
  {
    id: 'fc-fa-hasbled',
    categoria: 'Cardiovascular',
    frente: 'Um paciente com Fibrilação Atrial tem CHA₂DS₂-VASc de 3 e HAS-BLED de 4. Devemos contraindicar a anticoagulação oral?',
    verso: {
      mecanismo: 'O CHA₂DS₂-VASc avalia risco tromboembólico isquêmico (benefício), enquanto o HAS-BLED identifica fatores de risco hemorrágico passíveis de modificação ativa.',
      conduta: 'NÃO CONTRAINDICA! Pacientes com HAS-BLED alto são os que mais se beneficiam da prevenção de AVC, pois o risco isquêmico habitualmente supera o risco hemorrágico.',
      perola: 'Pérola: Conduta correta: iniciar anticoagulação (preferir DOAC) e atuar agressivamente nos fatores modificáveis (controlar PA, cessar álcool, retirar AINE/antiagregante e monitorar INR com TTR > 70%).'
    }
  },
  {
    id: 'fc-isrs-viragem',
    categoria: 'Saúde Mental e Neurologia',
    frente: 'Qual é o tempo mínimo para avaliar resposta a um ISRS e qual o risco de prescrevê-lo sem investigar histórico de hipomania?',
    verso: {
      mecanismo: 'A modulação sináptica dos receptores 5-HT1A e a regulação gênica do BDNF requerem de 2 a 4 semanas para traduzir melhora clínica. Em transtorno bipolar subclínico, a facilitação serotoninérgica pode desencadear mania franca.',
      conduta: 'Aguardar 4 a 6 semanas na dose terapêutica plena antes de considerar falha. Sempre pesquisar episódios prévios de euforia, gastos excessivos, hipersexualidade ou diminuição da necessidade de sono antes do início.',
      perola: 'Pérola: No início do tratamento (primeiros 7–10 dias), os ISRS podem piorar transitoriamente a ansiedade e a inquietação. Oriente o paciente previamente para evitar abandono precoce.'
    }
  },
  {
    id: 'fc-itu-gestante',
    categoria: 'Urgências e Casos APS',
    frente: 'Quais antibióticos orais são seguros no 1º trimestre de gestação para ITU e quais devem ser evitados?',
    verso: {
      mecanismo: 'Muitos antibióticos atravessam a placenta ou interferem na organogênese (fluoroquinolonas causam artropatia cartilaginosa; tetraciclinas mancham dentes e ossos; sulfas no termo causam kernicterus).',
      conduta: 'Seguros no 1º trimestre: Cefalexina 500 mg 6/6h por 7 dias, Amoxicilina+Clavulanato ou Fosfomicina 3 g dose única. Evitar Quinolonas (Ciprofloxacino), Sulfametoxazol+Trimetoprima e Nitrofurantoína nas primeiras semanas.',
      perola: 'Pérola: Na gestante, Bacteriúria Assintomática (>= 100.000 UFC/mL em urocultura) DEVE SEMPRE ser tratada para prevenir pielonefrite materna e parto prematuro.'
    }
  },
  {
    id: 'fc-asma-curta-corticoide',
    categoria: 'Respiratório e Alergia',
    frente: 'Na exacerbação de Asma leve a moderada na UBS, qual a via preferida para corticoterapia e por que não atrasar o início?',
    verso: {
      mecanismo: 'O corticoide atua por transcrição gênica reduzindo citocinas inflamatórias e recrutamento eosinofílico, levando de 4 a 6 horas para pleno efeito biológico. A absorção oral é tão rápida e eficaz quanto a venosa.',
      conduta: 'Prednisolona oral (1 a 2 mg/kg/dia, máx. 40–50 mg em adultos) por 3 a 5 dias, administrada imediatamente na primeira hora junto aos broncodilatadores inalatórios.',
      perola: 'Pérola: Cursos curtos de até 5 dias NÃO necessitam de desmame gradual, pois não causam supressão sustentada do eixo hipotálamo-hipófise-adrenal.'
    }
  },
  {
    id: 'fc-estatinas-interacao',
    categoria: 'Cardiovascular',
    frente: 'Qual é o mecanismo da mialgia/rabdomiólise por Sinvastatina associada a antibióticos macrolídeos ou antifúngicos azólicos?',
    verso: {
      mecanismo: 'A sinvastatina é substrato importante do citocromo CYP3A4 hepático. Claritromicina, Eritromicina, Cetoconazol e Itraconazol são inibidores potentes do CYP3A4, multiplicando a concentração plasmática da estatina em até 5 a 10 vezes.',
      conduta: 'Suspender temporariamente a estatina durante o ciclo do antimicrobiano inibidor enzimático ou selecionar alternativa sem metabolismo por CYP3A4 (ex.: Pravastatina ou Azitromicina).',
      perola: 'Pérola: Monitorar dor muscular inexplicada, fraqueza proximal e urina escura (cor de refrigerante de cola = mioglobinúria).'
    }
  },
  // Novas pérolas clínicas (Sessão 7 - Expansão APS)
  {
    id: 'fc-varicela-aas-reye',
    categoria: 'Infecções e Parasitoses',
    frente: 'Por que o Ácido Acetilsalicílico (AAS) é formalmente proibido em crianças com suspeita de Varicela ou Influenza?',
    verso: {
      mecanismo: 'A interação entre a infecção viral por VZV/Influenza e o salicilato inibe a beta-oxidação mitocondrial hepática de ácidos graxos, deflagrando esteatose microvesicular aguda, insuficiência hepática fulminante e edema cerebral com hipertensão intracraniana grave.',
      conduta: 'Contraindicação absoluta de AAS. Para febre e dor em quadros exantemáticos virais, prescrever exclusivamente Paracetamol ou Dipirona.',
      perola: 'Pérola da Emergência: A Síndrome de Reye possui letalidade superior a 30%. O antitérmico pediátrico seguro na APS para viroses febris e varicela é paracetamol ou dipirona.'
    }
  },
  {
    id: 'fc-depressao-puerperio-sertralina',
    categoria: 'Saúde Mental e Neurologia',
    frente: 'Qual é o antidepressivo de 1ª linha na Depressão Pós-Parto em lactantes e qual a justificativa farmacocinética?',
    verso: {
      mecanismo: 'A sertralina possui alta ligação a proteínas plasmáticas (98%) e baixa lipofilicidade relativa, resultando em uma relação leite materno/plasma muito baixa e níveis plasmáticos infantis indetectáveis na grande maioria dos binômios.',
      conduta: 'Prescrever Sertralina 50 mg/dia pela manhã, podendo titular gradualmente conforme a resposta clínica. Manter o aleitamento materno exclusivo.',
      perola: 'Pérola da Lactação: Fluoxetina possui meia-vida muito longa e metabólito ativo (norfluoxetina) que se acumula no lactente (risco de cólica e irritabilidade). Sertralina é sempre a campeã no puerpério!'
    }
  },
  {
    id: 'fc-cauda-equina-ciatalgia',
    categoria: 'Dor e Osteomuscular',
    frente: 'Quais são as "Bandeiras Vermelhas" na lombociatalgia que definem a Síndrome da Cauda Equina e exigem descompressão cirúrgica de urgência?',
    verso: {
      mecanismo: 'A hérnia discal volumosa (ou lesão expansiva) que oclui centralmente o canal lombar comprime as raízes sacrais e coccígeas do plexo lombossacro, gerando paralisia esfincteriana autonômica e desnervação pudenda bilateral.',
      conduta: 'Triar imediatamente: 1) Anestesia em sela (perda de sensibilidade no períneo, nádegas e face interna das coxas); 2) Incontinência fecal ou retenção urinária súbita; 3) Déficit motor progressivo bilateral nos membros inferiores. Encaminhar para emergência neurocirúrgica nas primeiras 24–48h.',
      perola: 'Pérola da Beira-Leito: Pergunte ativamente a todo paciente com dor ciática se ele sente a urina sair normalmente ou se teve escapes involuntários. Essa simples pergunta salva a continência do paciente para o resto da vida!'
    }
  },
  {
    id: 'fc-celíaca-gluten-dx',
    categoria: 'Gastrointestinal',
    frente: 'Qual é o erro mais grave cometido na investigação diagnóstica da Doença Celíaca na Atenção Primária?',
    verso: {
      mecanismo: 'Os anticorpos antitransglutaminase tecidual (anti-tTG IgA) e as lesões vilositárias duodenais dependem estritamente da presença contínua de glúten na luz intestinal para manter o processo autoimune ativo.',
      conduta: 'NUNCA retirar o glúten da dieta antes de colher a sorologia (anti-tTG IgA + IgA total) e realizar a biópsia duodenal. Se o paciente já retirou o glúten, é necessária uma sobrecarga de glúten por várias semanas antes da investigação.',
      perola: 'Pérola Propedêutica: Sempre solicite IgA total sérica junto com o anti-tTG IgA. Se houver deficiência congênita de IgA (1 em cada 400 pessoas), o teste será falso-negativo, devendo-se solicitar o anti-DPG IgG.'
    }
  },
  {
    id: 'fc-fascite-esporao',
    categoria: 'Dor e Osteomuscular',
    frente: 'Qual é o valor clínico do esporão de calcâneo na avaliação da Fascite Plantar e qual a intervenção mais eficaz?',
    verso: {
      mecanismo: 'A fascite plantar é uma entesopatia mecânica por microrrupturas e sobrecarga tênsil na origem da fáscia plantar no calcâneo. O esporão ósseo decorre de tração fascial crônica e ocorre em até 20% das pessoas assintomáticas, não sendo a fonte direta da dor.',
      conduta: 'Não indicar cirurgia para ressecar o esporão. A conduta resolutiva consiste em: exercícios domiciliares diários de alongamento da fáscia plantar e tríceps sural, uso de calçados com bom amortecimento/elevação discreta do salto e repouso de impactos.',
      perola: 'Pérola Ortopédica da UBS: "Não opere o esporão!". A dor piora tipicamente nos primeiros passos da manhã porque a fáscia se contrai durante a noite e sofre microrrupturas agudas ao receber a carga corporal pela primeira vez.'
    }
  },
  {
    id: 'fc-sincope-alto-risco',
    categoria: 'Cardiovascular',
    frente: 'Quais características clínicas diferenciam com clareza uma Síncope Vasovagal benigna de uma Síncope Cardiogênica potencialmente letal?',
    verso: {
      mecanismo: 'A síncope vasovagal decorre de vasodilatação reflexa e bradicardia transitória com pródromos autonômicos. A cardiogênica resulta de colapso súbito do débito cardíaco por taquiarritmia ventricular maligna ou obstrução mecânica crítica.',
      conduta: 'Alto risco (encaminhar à emergência): síncope durante o esforço físico vigoroso, síncope deitada/supina, ausência absoluta de pródromos, dor torácica ou palpitação prévia, história familiar de morte súbita e ECG alterado. Baixo risco (vasovagal): pródromos longos (visão turva, náusea, sudorese, palidez), gatilho emocional ou calor/ortostase prolongada e ECG normal.',
      perola: 'Pérola de Ouro: Todo paciente que desmaia na UBS DEVE ter um ECG de 12 derivações realizado na hora. ECG normal afasta a imensa maioria dos desfechos catastróficos imediatos.'
    }
  }
];

/* ======================================================================
   BASE DE QUESTÕES DO QUIZ CLÍNICO DA APS
   ====================================================================== */
export const QUESTOES_QUIZ = [
  {
    id: 'quiz-pac-curb',
    titulo: 'Pneumonia Adquirida na Comunidade e CURB-65',
    enunciado: 'Homem, 68 anos, comparece à UBS trazido pela filha com tosse produtiva e febre há 3 dias. Ao exame físico: lúcido e orientado, FR = 32 irpm, PA = 125 x 75 mmHg, SpO2 = 94% em ar ambiente. Ausculta pulmonar revela estertores crepitantes em base direita. Sem alterações cognitivas. Exames laboratoriais não estão disponíveis de imediato. Qual a pontuação no CURB-65 (ou CRB-65) e a conduta recomendada?',
    opcoes: [
      { id: 'A', texto: 'Pontuação 0; liberar com sintomáticos e orientar hidratação sem necessidade de antimicrobiano.' },
      { id: 'B', texto: 'Pontuação 2 (Idade >= 65 e FR >= 30); considerar observação em UPA ou internação hospitalar breve.' },
      { id: 'C', texto: 'Pontuação 4; internação imediata em leito de Terapia Intensiva (UTI) com ventilação mecânica.' },
      { id: 'D', texto: 'Pontuação 1; iniciar Ciprofloxacino oral 500 mg 12/12h por 14 dias em tratamento domiciliar.' }
    ],
    correta: 'B',
    explicacao: 'O paciente pontua 2 no CRB-65: Idade >= 65 anos (+1) e Frequência Respiratória >= 30 irpm (+1). Não há confusão mental (C=0) nem hipotensão arterial (B=0). A pontuação 2 confere risco intermediário (mortalidade de ~8%), recomendando observação estrita em unidade de pronto atendimento (UPA) ou internação hospitalar em enfermaria.',
    perola: 'Pérola do Escore: O CRB-65 permite estratificação imediata na APS dispensando a ureia. Pacientes com 2 pontos não devem ser conduzidos com prescrição simples para casa sem retaguarda médica assegurada.'
  },
  {
    id: 'quiz-itu-gestante',
    titulo: 'Infecção do Trato Urinário na Gestação',
    enunciado: 'Primigesta de 24 anos, com 10 semanas de idade gestacional confirmada por USG, comparece à consulta de pré-natal assintomática. A urocultura de rotina do 1º trimestre revela crescimento de Escherichia coli > 100.000 UFC/mL, sensível a todos os antibióticos testados. Diante do quadro de bacteriúria assintomática na gestação, qual a conduta farmacológica mais apropriada?',
    opcoes: [
      { id: 'A', texto: 'Não tratar, pois a paciente está assintomática e antibióticos aumentam o risco de malformações fetais.' },
      { id: 'B', texto: 'Prescrever Ciprofloxacino 500 mg VO 12/12h por 3 dias, por ser bactericida de amplo espectro.' },
      { id: 'C', texto: 'Prescrever Cefalexina 500 mg VO de 6/6h por 7 dias e realizar urocultura de controle de cura 7 a 14 dias após o término.' },
      { id: 'D', texto: 'Prescrever Sulfametoxazol + Trimetoprima 800/160 mg VO de 12/12h por 10 dias associado a ácido fólico em alta dose.' }
    ],
    correta: 'C',
    explicacao: 'Toda gestante com bacteriúria assintomática (urocultura >= 100.000 UFC/mL) deve receber tratamento antimicrobiano pleno, devido ao risco elevado (20% a 40%) de progressão para pielonefrite aguda, sepse urinária, amniorrexe prematura e trabalho de parto pré-termo. A Cefalexina é uma cefalosporina de 1ª geração com excelente perfil de segurança na gestação (Categoria B).',
    perola: 'Atenção aos Teratogênicos: Quinolonas são contraindicadas na gravidez (lesão de cartilagem de crescimento fetal) e SMX-TMP deve ser evitado no 1º trimestre (antagonista do folato) e no final do 3º trimestre (risco de kernicterus).'
  },
  {
    id: 'quiz-has-tosse',
    titulo: 'Efeito Adverso Farmacológico e Troca Terapêutica',
    enunciado: 'Mulher, 56 anos, hipertensa há 4 meses, em uso de Enalapril 20 mg/dia e Hidroclorotiazida 25 mg/dia, comparece à consulta na UBS queixando-se de tosse seca, irritativa, que piora ao deitar, com início há 6 semanas. Não tem febre, dispneia, refluxo ou tabagismo. PA atual = 126 x 78 mmHg. Qual a conduta correta?',
    opcoes: [
      { id: 'A', texto: 'Prescrever xarope de dropropizina e manter o Enalapril, pois a pressão está perfeitamente controlada.' },
      { id: 'B', texto: 'Substituir o Enalapril por Losartana 50 mg/dia, orientando que a tosse pode levar até 4 semanas para desaparecer.' },
      { id: 'C', texto: 'Aumentar a dose do Enalapril para 40 mg/dia, pois a tosse decorre de congestão pulmonar incipiente.' },
      { id: 'D', texto: 'Suspender a Hidroclorotiazida, principal responsável por tosse medicamentosa na APS.' }
    ],
    correta: 'B',
    explicacao: 'A tosse seca por inibidores da ECA ocorre em até 10% a 20% dos pacientes devido ao acúmulo de bradicinina e substância P nas vias aéreas. A substituição por um Bloqueador dos Receptores de Angiotensina II (BRA — Losartana 50 mg/dia) mantém a inibição do sistema renina-angiotensina-aldosterona e a nefroproteção, sem interferir na degradação da bradicinina.',
    perola: 'Pérola da Consulta: Antitussígenos não funcionam na tosse por IECA. Explique sempre ao paciente que a tosse não cessará no dia seguinte à troca; ela remitirá gradualmente em 1 a 4 semanas.'
  },
  {
    id: 'quiz-wells-tvp',
    titulo: 'Suspeita de TVP na Atenção Primária',
    enunciado: 'Mulher de 42 anos procura a UBS relatando dor em queimação e edema em perna esquerda há 2 dias. Não sofreu traumas. Há 3 semanas realizou cirurgia de colecistectomia videolaparoscópica sem intercorrências. Ao exame: panturrilha esquerda com circunferência 3,8 cm maior que a direita, dor à palpação profunda na panturrilha e cacifo evidente. Não há diagnóstico alternativo mais provável. De acordo com o Escore de Wells, qual é a classificação e a conduta?',
    opcoes: [
      { id: 'A', texto: 'TVP improvável; solicitar D-dímero e liberar a paciente para aguardar o resultado em casa.' },
      { id: 'B', texto: 'TVP provável (Wells >= 2); encaminhar para Ultrassonografia Doppler venoso de membros inferiores em regime de urgência.' },
      { id: 'C', texto: 'Quadro compatível com erisipela; prescrever Cefalexina 500 mg 6/6h por 7 dias e repouso com pernas elevadas.' },
      { id: 'D', texto: 'Indicar aplicação imediata de calor local e massagem compressiva profunda na panturrilha.' }
    ],
    correta: 'B',
    explicacao: 'A paciente pontua no escore de Wells: cirurgia recente nas últimas 12 semanas (+1), assimetria de panturrilha > 3 cm (+1), edema depressível/cacifo no membro acometido (+1) e dor no trajeto venoso profundo (+1) = total de 4 pontos. Pontuação >= 2 define TVP PROVÁVEL. O exame confirmatório de escolha é o Eco-Doppler Venoso de Urgência, não sendo necessário dosar D-dímero.',
    perola: 'Alerta de Segurança: NUNCA realize massagem no membro acometido na suspeita de TVP, pelo risco iminente de desprendimento do trombo e embolia pulmonar maciça!'
  },
  {
    id: 'quiz-diabetes-tfg',
    titulo: 'Manejo do Diabetes em Paciente com Redução de TFG',
    enunciado: 'Homem de 62 anos, diabético tipo 2 há 12 anos, em uso de Metformina 850 mg 3 vezes ao dia (2.550 mg/dia) e Glibenclamida 5 mg/dia. Traz exames de rotina: Creatinina = 2,1 mg/dL, com TFG CKD-EPI estimada em 28 mL/min/1,73m² (confirmada em duas dosagens). Qual ajuste terapêutico deve ser realizado imediatamente?',
    opcoes: [
      { id: 'A', texto: 'Manter a prescrição atual, pois a glicemia em jejum está em 110 mg/dL.' },
      { id: 'B', texto: 'Suspender a Metformina e a Glibenclamida; avaliar introdução de Insulina NPH ou antidiabético seguro na DRC avançada.' },
      { id: 'C', texto: 'Reduzir a Metformina para 850 mg/dia e dobrar a dose de Glibenclamida para 10 mg/dia.' },
      { id: 'D', texto: 'Substituir a Metformina por Nitrofurantoína preventiva.' }
    ],
    correta: 'B',
    explicacao: 'Com TFG < 30 mL/min (DRC estágio G4), a Metformina é FORMALMENTE CONTRAINDICADA pelo risco elevado de acidose lática letal. As sulfonilureias de longa ação como a Glibenclamida acumulam metabólitos ativos na insuficiência renal, gerando episódios graves e refratários de hipoglicemia. O controle glicêmico deve ser transicionado para insulinoterapia ou inibidores de DPP-4 ajustados.',
    perola: 'Regra de Ouro da APS: TFG < 30 mL/min = "Stop Metformina, Stop Sulfonilureias clássicas, Stop AINEs".'
  },
  {
    id: 'quiz-pediatria-amoxi',
    titulo: 'Prescrição Pediátrica Segura na Atenção Primária',
    enunciado: 'Criança de 3 anos, pesando 15 kg, é diagnosticada na UBS com faringoamigdalite estreptocócica purulenta. O médico assistente opta por prescrever Amoxicilina suspensão oral 250 mg/5 mL (50 mg/mL). Adotando a dose preconizada de 50 mg/kg/dia dividida em 3 tomadas diárias (de 8 em 8 horas), qual é o volume em mL a ser administrado por tomada?',
    opcoes: [
      { id: 'A', texto: '2,5 mL a cada 8 horas.' },
      { id: 'B', texto: '5,0 mL a cada 8 horas.' },
      { id: 'C', texto: '7,5 mL a cada 8 horas.' },
      { id: 'D', texto: '10,0 mL a cada 8 horas.' }
    ],
    correta: 'B',
    explicacao: 'Cálculo passo a passo: Dose diária = 15 kg x 50 mg/kg/dia = 750 mg/dia. Dividindo em 3 tomadas ao dia (de 8/8h) = 250 mg por dose. Sabendo que a suspensão tem 250 mg a cada 5 mL (50 mg/mL), 250 mg correspondem exatamente a 5,0 mL por tomada.',
    perola: 'Dica Prática: Na amoxicilina suspensão 250 mg/5 mL na dose de 50 mg/kg/dia em 3 tomadas, o volume em mL de cada tomada é exatamente o Peso em kg dividido por 3 (15 / 3 = 5 mL).'
  },
  // Novos Casos de Quiz (Sessão 7 - Prática Ambulatorial)
  {
    id: 'quiz-depressao-puerperio',
    titulo: 'Depressão Pós-Parto e Segurança na Lactação',
    enunciado: 'Puérpera de 28 anos, no 2º mês pós-parto normal, procura a UBS em consulta agendada. Relata tristeza profunda contínua, anedonia, sensação de incapacidade de cuidar do filho e crises de choro frequentes há 4 semanas. A Escala de Edimburgo (EPDS) pontua 16. Não há sintomas psicóticos nem risco iminente de autoagressão. O bebê está em aleitamento materno exclusivo com excelente ganho ponderal. Qual é a conduta farmacológica mais recomendada?',
    opcoes: [
      { id: 'A', texto: 'Iniciar Sertralina 50 mg/dia VO pela manhã e manter o aleitamento materno com apoio psicossocial.' },
      { id: 'B', texto: 'Suspender imediatamente a amamentação e prescrever Fluoxetina 40 mg/dia associada a Diazepam.' },
      { id: 'C', texto: 'Prescrever apenas fitoterápicos sedativos para não expor o lactente a nenhum fármaco alopático.' },
      { id: 'D', texto: 'Iniciar Carbonato de Lítio 300 mg duas vezes ao dia por ser o estabilizador de humor de escolha.' }
    ],
    correta: 'A',
    explicacao: 'A Sertralina é o antidepressivo de escolha no puerpério devido à sua excreção mínima no leite materno e amplo histórico de segurança, mantendo-se níveis plasmáticos infantis indetectáveis. Não se deve suspender o aleitamento materno, pois a amamentação fortalece o vínculo mãe-bebê e confere proteção imunológica.',
    perola: 'Apoio Multiprofissional: Acompanhar a puérpera com consultas frequentes, rede de apoio familiar e psicoterapia. O baby blues fisiológico se resolve em até 14 dias; sintomas além de 2 semanas definem depressão clínica.'
  },
  {
    id: 'quiz-hernia-cauda-equina',
    titulo: 'Lombociatalgia Aguda e Sinais de Alarme',
    enunciado: 'Homem de 45 anos, trabalhador da construção civil, comparece à UBS com dor lombar intensa irradiada para o membro inferior direito há 5 dias após carregar peso. Ao exame: Lasègue positivo a 40° à direita. Durante a anamnese dirigida, relata que desde a noite anterior está com dificuldade para urinar, sentindo a bexiga cheia sem conseguir esvaziá-la, e dormência na região perianal ("parece anestesiado ao se limpar"). Qual a conduta imediata?',
    opcoes: [
      { id: 'A', texto: 'Prescrever Naproxeno 500 mg 12/12h e Ciclobenzaprina 10 mg à noite, agendando retorno em 15 dias.' },
      { id: 'B', texto: 'Encaminhar com urgência para emergência hospitalar/neurocirúrgica com suspeita de Síndrome da Cauda Equina.' },
      { id: 'C', texto: 'Solicitar radiografia simples da coluna lombar e aguardar laudo ambulatorial para definir conduta.' },
      { id: 'D', texto: 'Realizar manobra de manipulação quiroprática lombar vigorosa na maca da UBS.' }
    ],
    correta: 'B',
    explicacao: 'O quadro de lombociatalgia associado a retenção urinária aguda e anestesia em sela (perda de sensibilidade perineal/perianal) define a Síndrome da Cauda Equina. Trata-se de uma emergência neurocirúrgica absoluta provocada por compressão volumosa do cone medular ou raízes sacrais, exigindo ressonância magnética imediata e descompressão cirúrgica em menos de 24–48 horas para prevenir paraplegia e incontinência permanente.',
    perola: 'Perigo de Manipulação: Massagens profundas ou quiropraxia na vigência de hérnia discal aguda com sintomas radiculares podem precipitar extrusão maciça do fragmento discal!'
  },
  {
    id: 'quiz-varicela-infantil',
    titulo: 'Manejo Clínico da Varicela na Criança',
    enunciado: 'Menino de 5 anos é levado à UBS com febre moderada de 38,2 °C e lesões cutâneas pleomórficas pruriginosas (máculas, vesículas claras com halo eritematoso e crostas) distribuídas pelo tronco e couro cabeludo. O diagnóstico clínico de Varicela é estabelecido. Qual orientação farmacológica é mandatória para a família?',
    opcoes: [
      { id: 'A', texto: 'Prescrever Ácido Acetilsalicílico infantil para o controle térmico da febre e cefaleia.' },
      { id: 'B', texto: 'Usar Paracetamol ou Dipirona para a febre, enfatizando que o AAS é proibido pelo risco de Síndrome de Reye.' },
      { id: 'C', texto: 'Iniciar imediatamente Corticoide oral em alta dose para acelerar a involução das vesículas.' },
      { id: 'D', texto: 'Prescrever Amoxicilina profilática para evitar infecção cutânea bacteriana.' }
    ],
    correta: 'B',
    explicacao: 'O uso de Ácido Acetilsalicílico (AAS) e salicilatos é formalmente contraindicado em crianças e adolescentes durante episódios de varicela ou síndrome gripal/influenza devido ao risco fatal de Síndrome de Reye (encefalopatia aguda com edema cerebral e degeneração gordurosa hepática). Para controle de febre e dor, utiliza-se com segurança Paracetamol ou Dipirona.',
    perola: 'Controle do Prurido: Manter as unhas da criança curtas e limpas e prescrever anti-histamínico oral para reduzir o prurido, prevenindo o escoriamento e a infecção bacteriana secundária por Streptococcus ou Staphylococcus.'
  },
  {
    id: 'quiz-doenca-celiaca-dx',
    titulo: 'Investigação Laboratorial da Doença Celíaca',
    enunciado: 'Mulher de 32 anos relata diarreia crônica com fezes volumosas e flatulência há 8 meses, além de perda de 4 kg e fadiga. Traz hemograma com anemia microcítica e hipocrômica refratária ao sulfato ferroso oral. Suspeitando de Doença Celíaca, qual é a orientação diagnóstica correta quanto à dieta antes dos exames laboratoriais?',
    opcoes: [
      { id: 'A', texto: 'Iniciar dieta isenta de glúten por 30 dias para verificar se os sintomas melhoram antes de pedir exames.' },
      { id: 'B', texto: 'Manter a dieta habitual contendo glúten e solicitar dosagem de anticorpo antitransglutaminase IgA (anti-tTG) junto com IgA total.' },
      { id: 'C', texto: 'Prescrever IBP em dose dobrada e suspender o consumo de lactose e derivados lácteos.' },
      { id: 'D', texto: 'Solicitar apenas ultrassonografia de abdome total, dispensando sorologias.' }
    ],
    correta: 'B',
    explicacao: 'Para o diagnóstico fidedigno da Doença Celíaca, o paciente DEVE estar em consumo ativo de glúten na dieta. A restrição precoce de glúten antes da coleta do anti-tTG IgA e da endoscopia digestiva com biópsia duodenal reduz os títulos de anticorpos e cicatriza as vilosidades, acarretando resultados falso-negativos. A dosagem de IgA total sérica é indispensável para excluir deficiência de IgA.',
    perola: 'Anemia Refratária: A má absorção de ferro no duodeno proximal é frequentemente a manifestação clínica inicial mais marcante da doença celíaca no adulto jovem.'
  }
];

/* ======================================================================
   CLASSE PRINCIPAL MODO ESTUDO (ORQUESTRADOR DE INTERFACE)
   ====================================================================== */
export class ModoEstudo {
  constructor(container, options = {}) {
    this.container = container;
    this.onToast = typeof options.onToast === 'function' ? options.onToast : () => {};
    this.onNavigateTab = typeof options.onNavigateTab === 'function' ? options.onNavigateTab : null;

    this.subAbaAtiva = 'flashcards'; // 'flashcards' | 'quiz'

    // Estado dos Flashcards
    this.fcFiltroCategoria = '';
    this.fcIndiceAtual = 0;
    this.fcIsFlipped = false;
    this.fcProgresso = {
      revisados: 0,
      facil: 0,
      medio: 0,
      dificil: 0
    };

    // Estado do Quiz
    this.quizIndiceAtual = 0;
    this.quizRespostas = {}; // { [questaoId]: { selecionada: 'A', correta: 'B', acerto: false } }
    this.quizFinalizado = false;

    if (this.container) {
      this.#bindEventosGlobais();
      this.render();
    }
  }

  #getFlashcardsFiltrados() {
    if (!this.fcFiltroCategoria) return FLASHCARDS_CLINICOS;
    return FLASHCARDS_CLINICOS.filter((c) => c.categoria === this.fcFiltroCategoria);
  }

  ativarSubAba(subAbaId) {
    this.subAbaAtiva = subAbaId;
    this.render();
  }

  #renderFlashcards() {
    const lista = this.#getFlashcardsFiltrados();
    const total = lista.length;
    if (this.fcIndiceAtual >= total) this.fcIndiceAtual = 0;

    const card = lista[this.fcIndiceAtual] || null;
    const categorias = [...new Set(FLASHCARDS_CLINICOS.map((c) => c.categoria))].sort();

    if (!card) {
      return `
        <div class="card">
          <p>Nenhum flashcard disponível para a categoria selecionada.</p>
        </div>
      `;
    }

    const progressoPercent = Math.round(((this.fcIndiceAtual + 1) / total) * 100);

    return `
      <div class="estudo-grid">
        <div class="card estudo-control-card">
          <div class="estudo-head">
            <div>
              <h3 class="estudo-title">Cartões de Memorização Rápida (Flashcards)</h3>
              <p class="estudo-sub">Domine mecanismos farmacológicos, contraindicações absolutas e pérolas de beira-leito.</p>
            </div>
            <div class="estudo-filter-wrap">
              <label class="rx-field">
                <span>Especialidade / Tema:</span>
                <select class="input" id="fc-select-cat">
                  <option value="">Todas as especialidades (${FLASHCARDS_CLINICOS.length})</option>
                  ${categorias
                    .map(
                      (cat) => `
                    <option value="${escapeHtml(cat)}" ${this.fcFiltroCategoria === cat ? 'selected' : ''}>
                      ${escapeHtml(cat)} (${FLASHCARDS_CLINICOS.filter((c) => c.categoria === cat).length})
                    </option>
                  `
                    )
                    .join('')}
                </select>
              </label>
            </div>
          </div>

          <div class="fc-progress-bar-wrap">
            <div class="fc-progress-meta">
              <span>Cartão <strong>${this.fcIndiceAtual + 1}</strong> de <strong>${total}</strong></span>
              <span>${progressoPercent}% da sessão</span>
            </div>
            <div class="fc-progress-track">
              <div class="fc-progress-fill" style="width: ${progressoPercent}%;"></div>
            </div>
          </div>

          <!-- Cena do Cartão Flip 3D -->
          <div class="flashcard-scene" id="fc-scene" title="Clique para virar o cartão">
            <div class="flashcard-inner ${this.fcIsFlipped ? 'is-flipped' : ''}">
              <!-- Frente -->
              <div class="flashcard-face flashcard-face--front">
                <div class="fc-card-top">
                  <span class="ubs-badge ubs-badge--cat">${escapeHtml(card.categoria)}</span>
                  <span class="fc-flip-hint">Toque para ver a resposta ↷</span>
                </div>
                <div class="fc-card-body">
                  <h4 class="fc-question-text">${escapeHtml(card.frente)}</h4>
                </div>
                <div class="fc-card-foot">
                  <small>Clique em qualquer parte do cartão ou no botão virar</small>
                </div>
              </div>

              <!-- Verso -->
              <div class="flashcard-face flashcard-face--back">
                <div class="fc-card-top">
                  <span class="ubs-badge ubs-badge--ok">Resposta & Conduta</span>
                  <span class="fc-flip-hint">Toque para desvirar ↶</span>
                </div>
                <div class="fc-card-body">
                  <div class="fc-answer-block">
                    <strong>Mecanismo Farmacológico:</strong>
                    <p>${escapeHtml(card.verso.mecanismo)}</p>
                  </div>
                  <div class="fc-answer-block">
                    <strong>Conduta na APS:</strong>
                    <p>${escapeHtml(card.verso.conduta)}</p>
                  </div>
                  <div class="fc-pearl-box">
                    <strong>Pérola Clínica:</strong>
                    <p>${escapeHtml(card.verso.perola)}</p>
                  </div>
                </div>
                <div class="fc-card-foot">
                  <small>Autoavaliação para reforço ativo</small>
                </div>
              </div>
            </div>
          </div>

          <!-- Controles de Navegação e Autoavaliação -->
          <div class="fc-controls-bar">
            <button type="button" class="btn btn--outline" id="fc-btn-prev" ${this.fcIndiceAtual === 0 ? 'disabled' : ''}>
              ← Anterior
            </button>
            <button type="button" class="btn btn--primary" id="fc-btn-flip">
              ${this.fcIsFlipped ? 'Ver Pergunta ↶' : 'Virar Cartão ↷'}
            </button>
            <button type="button" class="btn btn--outline" id="fc-btn-next" ${this.fcIndiceAtual >= total - 1 ? 'disabled' : ''}>
              Próximo →
            </button>
            <button type="button" class="btn btn--ghost" id="fc-btn-shuffle" title="Embaralhar cartões">
              🔀 Embaralhar
            </button>
          </div>

          <!-- Barra de Feedback de Autoavaliação -->
          <div class="fc-eval-bar">
            <span class="fc-eval-label">Como foi para você este cartão?</span>
            <div class="fc-eval-btns">
              <button type="button" class="btn-eval btn-eval--hard" data-fc-rate="dificil">
                ❌ Difícil / Não sabia
              </button>
              <button type="button" class="btn-eval btn-eval--med" data-fc-rate="medio">
                🤔 Bom / Com esforço
              </button>
              <button type="button" class="btn-eval btn-eval--easy" data-fc-rate="facil">
                ✅ Fácil / Na ponta da língua
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  #renderQuiz() {
    const totalQuestoes = QUESTOES_QUIZ.length;
    const questao = QUESTOES_QUIZ[this.quizIndiceAtual];
    const respondida = this.quizRespostas[questao.id];

    // Placar acumulado
    const respondidasKeys = Object.keys(this.quizRespostas);
    const totalRespondidas = respondidasKeys.length;
    const totalAcertos = respondidasKeys.filter((k) => this.quizRespostas[k].acerto).length;
    const percentAcerto = totalRespondidas > 0 ? Math.round((totalAcertos / totalRespondidas) * 100) : 0;

    return `
      <div class="estudo-grid">
        <div class="card estudo-control-card">
          <div class="estudo-head">
            <div>
              <h3 class="estudo-title">Quiz Clínico Interativo (Casos de Beira-Leito)</h3>
              <p class="estudo-sub">Simulações práticas baseadas nos PCDTs, Ministério da Saúde e consensos de especialidades.</p>
            </div>
            <div class="quiz-score-badge">
              <div class="quiz-score-kpi">
                <span class="quiz-score-label">Aproveitamento</span>
                <strong class="quiz-score-val">${percentAcerto}%</strong>
              </div>
              <div class="quiz-score-sub">${totalAcertos} acerto(s) de ${totalRespondidas} respondida(s)</div>
            </div>
          </div>

          <!-- Meta da Questão -->
          <div class="quiz-meta-row">
            <span class="ubs-badge ubs-badge--remume">Caso ${this.quizIndiceAtual + 1} de ${totalQuestoes}</span>
            <span class="quiz-meta-title">${escapeHtml(questao.titulo)}</span>
          </div>

          <!-- Enunciado do Caso -->
          <div class="quiz-case-box">
            <p class="quiz-enunciado">${escapeHtml(questao.enunciado)}</p>
          </div>

          <!-- Alternativas -->
          <div class="quiz-options-list">
            ${questao.opcoes
              .map((op) => {
                let extraClass = '';
                if (respondida) {
                  if (op.id === questao.correta) {
                    extraClass = 'quiz-opt--correct';
                  } else if (op.id === respondida.selecionada) {
                    extraClass = 'quiz-opt--wrong';
                  } else {
                    extraClass = 'quiz-opt--disabled';
                  }
                }
                return `
                  <button
                    type="button"
                    class="quiz-opt-btn ${extraClass}"
                    data-quiz-option="${op.id}"
                    ${respondida ? 'disabled' : ''}
                  >
                    <span class="quiz-opt-letter">${op.id}</span>
                    <span class="quiz-opt-text">${escapeHtml(op.texto)}</span>
                  </button>
                `;
              })
              .join('')}
          </div>

          <!-- Painel Explicativo pós-resposta -->
          ${
            respondida
              ? `
            <div class="quiz-feedback-box ${respondida.acerto ? 'quiz-feedback--ok' : 'quiz-feedback--danger'}">
              <div class="quiz-feedback-head">
                <strong>${respondida.acerto ? '✓ Resposta Correta!' : '✗ Resposta Incorreta.'}</strong>
                <span>Gabarito oficial: Letra ${questao.correta}</span>
              </div>
              <p class="quiz-feedback-text">${escapeHtml(questao.explicacao)}</p>
              <div class="quiz-pearl-box">
                <strong>💡 Pérola Prática:</strong> ${escapeHtml(questao.perola)}
              </div>
            </div>
          `
              : ''
          }

          <!-- Ações de Navegação do Quiz -->
          <div class="quiz-actions-bar">
            <button
              type="button"
              class="btn btn--outline"
              id="quiz-btn-prev"
              ${this.quizIndiceAtual === 0 ? 'disabled' : ''}
            >
              ← Caso Anterior
            </button>
            <button
              type="button"
              class="btn btn--primary"
              id="quiz-btn-next"
              ${this.quizIndiceAtual >= totalQuestoes - 1 ? 'disabled' : ''}
            >
              Próximo Caso →
            </button>
            <button type="button" class="btn btn--ghost" id="quiz-btn-reset" title="Reiniciar histórico de respostas">
              🔄 Reiniciar Quiz
            </button>
          </div>
        </div>
      </div>
    `;
  }

  render() {
    if (!this.container) return;

    let subConteudo = '';
    if (this.subAbaAtiva === 'flashcards') {
      subConteudo = this.#renderFlashcards();
    } else {
      subConteudo = this.#renderQuiz();
    }

    this.container.innerHTML = `
      <div class="estudo-shell">
        <div class="card estudo-nav-shell">
          <div class="calc-nav-head">
            <div>
              <h2 class="rx-title">🎓 Modo Estudo Clínico</h2>
              <p class="rx-sub">Ferramentas de repetição espaçada e simulação ativa para o internato e prova de residência.</p>
            </div>
            <div class="calc-subtabs" role="tablist">
              <button
                type="button"
                role="tab"
                class="btn btn--sm ${this.subAbaAtiva === 'flashcards' ? 'btn--primary' : 'btn--outline'}"
                data-estudo-subtab="flashcards"
                aria-selected="${this.subAbaAtiva === 'flashcards'}"
              >
                🗂️ Flashcards Clínicos (${FLASHCARDS_CLINICOS.length})
              </button>
              <button
                type="button"
                role="tab"
                class="btn btn--sm ${this.subAbaAtiva === 'quiz' ? 'btn--primary' : 'btn--outline'}"
                data-estudo-subtab="quiz"
                aria-selected="${this.subAbaAtiva === 'quiz'}"
              >
                📝 Quiz de Casos APS (${QUESTOES_QUIZ.length})
              </button>
            </div>
          </div>
        </div>

        <div id="estudo-sub-root">${subConteudo}</div>
      </div>
    `;
  }

  #bindEventosGlobais() {
    if (this.container.dataset.estudoBound === '1') return;
    this.container.dataset.estudoBound = '1';

    this.container.addEventListener('click', (e) => {
      // Sub-abas
      const subBtn = e.target.closest('[data-estudo-subtab]');
      if (subBtn) {
        this.subAbaAtiva = subBtn.dataset.estudoSubtab;
        this.render();
        return;
      }

      // Flashcards: Flip
      const flipTrigger = e.target.closest('#fc-btn-flip') || e.target.closest('#fc-scene');
      if (flipTrigger && !e.target.closest('.fc-eval-bar')) {
        this.fcIsFlipped = !this.fcIsFlipped;
        const scene = this.container.querySelector('#fc-scene .flashcard-inner');
        const btnFlip = this.container.querySelector('#fc-btn-flip');
        if (scene) scene.classList.toggle('is-flipped', this.fcIsFlipped);
        if (btnFlip) btnFlip.textContent = this.fcIsFlipped ? 'Ver Pergunta ↶' : 'Virar Cartão ↷';
        return;
      }

      // Flashcards: Próximo
      if (e.target.closest('#fc-btn-next')) {
        const lista = this.#getFlashcardsFiltrados();
        if (this.fcIndiceAtual < lista.length - 1) {
          this.fcIndiceAtual += 1;
          this.fcIsFlipped = false;
          this.render();
        }
        return;
      }

      // Flashcards: Anterior
      if (e.target.closest('#fc-btn-prev')) {
        if (this.fcIndiceAtual > 0) {
          this.fcIndiceAtual -= 1;
          this.fcIsFlipped = false;
          this.render();
        }
        return;
      }

      // Flashcards: Embaralhar
      if (e.target.closest('#fc-btn-shuffle')) {
        const lista = this.#getFlashcardsFiltrados();
        this.fcIndiceAtual = Math.floor(Math.random() * lista.length);
        this.fcIsFlipped = false;
        this.onToast('Cartões embaralhados!');
        this.render();
        return;
      }

      // Flashcards: Autoavaliação
      const rateBtn = e.target.closest('[data-fc-rate]');
      if (rateBtn) {
        const rate = rateBtn.dataset.fcRate;
        this.fcProgresso[rate] = (this.fcProgresso[rate] || 0) + 1;
        this.fcProgresso.revisados += 1;
        this.onToast(`Avaliação registrada: ${rate.toUpperCase()}`);

        const lista = this.#getFlashcardsFiltrados();
        if (this.fcIndiceAtual < lista.length - 1) {
          this.fcIndiceAtual += 1;
          this.fcIsFlipped = false;
        } else {
          this.fcIndiceAtual = 0;
          this.fcIsFlipped = false;
          this.onToast('Parabéns! Você completou este baralho de flashcards!');
        }
        this.render();
        return;
      }

      // Quiz: Seleção de Resposta
      const optBtn = e.target.closest('[data-quiz-option]');
      if (optBtn) {
        const questao = QUESTOES_QUIZ[this.quizIndiceAtual];
        if (!this.quizRespostas[questao.id]) {
          const selecionada = optBtn.dataset.quizOption;
          const acerto = selecionada === questao.correta;
          this.quizRespostas[questao.id] = { selecionada, correta: questao.correta, acerto };
          if (acerto) {
            this.onToast('✓ Resposta Correta!');
          } else {
            this.onToast(`✗ Incorreto. O gabarito é letra ${questao.correta}`);
          }
          this.render();
        }
        return;
      }

      // Quiz: Próximo Caso
      if (e.target.closest('#quiz-btn-next')) {
        if (this.quizIndiceAtual < QUESTOES_QUIZ.length - 1) {
          this.quizIndiceAtual += 1;
          this.render();
        }
        return;
      }

      // Quiz: Caso Anterior
      if (e.target.closest('#quiz-btn-prev')) {
        if (this.quizIndiceAtual > 0) {
          this.quizIndiceAtual -= 1;
          this.render();
        }
        return;
      }

      // Quiz: Reiniciar
      if (e.target.closest('#quiz-btn-reset')) {
        this.quizRespostas = {};
        this.quizIndiceAtual = 0;
        this.onToast('Quiz reiniciado com sucesso!');
        this.render();
      }
    });

    this.container.addEventListener('change', (e) => {
      if (e.target.id === 'fc-select-cat') {
        this.fcFiltroCategoria = e.target.value;
        this.fcIndiceAtual = 0;
        this.fcIsFlipped = false;
        this.render();
      }
    });
  }
}

export default ModoEstudo;