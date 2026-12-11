/**
 * data/monografias-metadados.js
 * Registro central de metadados, fontes oficiais e auditoria clínica das monografias.
 * Rastreabilidade oficial vinculada ao Ministério da Saúde, ANVISA e Diretrizes.
 */

export const METADADOS_MONOGRAFIAS = {
  'losartana-50': {
    doseMaxima: '100 mg/dia',
    fontes: [
      'RENAME 2024 / Formulário Terapêutico Nacional (FTN)',
      'Diretrizes Brasileiras de Hipertensão Arterial (SBC/SBH) 2020',
      'Bula do Medicamento de Referência — ANVISA'
    ],
    revisadoPor: 'Equipe Clínica / Farmacêutica Guia UBS',
    revisadoEm: '2024-12-10',
    status: 'conferido',
    verificado: true,
    contraindicacoesRelativas: [
      'Estenose unilateral de artéria renal em rim único',
      'Uso concomitante com suplementos de potássio ou diuréticos poupadores de K+',
      'Hipotensão postural em idosos desidratados'
    ],
    efeitosEsperadosMonitoramento: [
      'Monitorar creatinina e potássio sérico (K+) em 1 a 4 semanas após início ou aumento de dose',
      'Efeito anti-hipertensivo pleno observado entre 3 e 6 semanas de adesão contínua'
    ],
    interacoes: {
      documentadas: [
        'Associação contraindicada com alisquireno em diabéticos ou com outros bloqueadores do SRAA (IECA)',
        'AINEs reduzem o efeito anti-hipertensivo e aumentam o risco de lesão renal aguda hemodinâmica'
      ],
      potenciais: [
        'Aumento dos níveis séricos de lítio por redução de sua depuração renal'
      ]
    }
  },

  'enalapril-10': {
    doseMaxima: '40 mg/dia',
    fontes: [
      'RENAME 2024 / Formulário Terapêutico Nacional (FTN)',
      'Diretrizes de Insuficiência Cardíaca da SBC',
      'Bula Oficial Maleato de Enalapril — ANVISA'
    ],
    revisadoPor: 'Equipe Clínica / Farmacêutica Guia UBS',
    revisadoEm: '2024-12-10',
    status: 'conferido',
    verificado: true,
    contraindicacoesRelativas: [
      'Hipotensão sintomática em pacientes hipovolêmicos ou depletados de sódio',
      'Estenose aórtica ou mitral grave',
      'Insuficiência renal pré-renal'
    ],
    efeitosEsperadosMonitoramento: [
      'Tosse seca persistente mediada por bradicinina (efeito de classe, não responsivo a antitussígenos)',
      'Monitorar eletrólitos (K+) e função renal (creatinina/ureia) no início da titulação'
    ],
    interacoes: {
      documentadas: [
        'Combinação proibida com sacubitril/valsartana (exige washout mínimo de 36 horas pelo risco de angioedema fatal)',
        'AINEs antagonizam a vasodilatação glomerular e reduzem a eficácia anti-hipertensiva'
      ],
      potenciais: [
        'Risco aumentado de hipoglicemia em diabéticos usando insulina ou sulfonilureias'
      ]
    }
  },

  'anlodipino-5': {
    doseMaxima: '10 mg/dia',
    fontes: [
      'RENAME 2024 / FTN',
      'Diretrizes de Hipertensão Arterial SBC/SBH 2020',
      'Bula do Medicamento de Referência — ANVISA'
    ],
    revisadoPor: 'Equipe Clínica / Farmacêutica Guia UBS',
    revisadoEm: '2024-12-10',
    status: 'conferido',
    verificado: true,
    contraindicacoesRelativas: [
      'Insuficiência cardíaca com fração de ejeção reduzida grave sem compensação prévia',
      'Hepatopatia grave (meia-vida prolongada exige titulação lenta)'
    ],
    efeitosEsperadosMonitoramento: [
      'Edema maleolar postural por vasodilatação pré-capilar preferencial (não responde a diuréticos de alça)'
    ],
    interacoes: {
      documentadas: [
        'Sinvastatina: dose máxima de sinvastatina limitada a 20 mg/dia pelo risco aumentado de miopatia'
      ],
      potenciais: [
        'Aumento das concentrações plasmáticas com inibidores potentes do CYP3A4'
      ]
    }
  },

  'hidroclorotiazida-25': {
    doseMaxima: '25 mg/dia (no contexto anti-hipertensivo)',
    fontes: [
      'RENAME 2024 / FTN',
      'Diretrizes Brasileiras de Hipertensão Arterial 2020',
      'Bula Oficial Hidroclorotiazida — ANVISA'
    ],
    revisadoPor: 'Equipe Clínica / Farmacêutica Guia UBS',
    revisadoEm: '2024-12-10',
    status: 'conferido',
    verificado: true,
    contraindicacoesRelativas: [
      'Histórico de gota crônica ou hiperuricemia descompensada',
      'Diabetes mellitus com difícil controle metabólico',
      'Lúpus eritematoso sistêmico (risco de fotossensibilidade e reativação)'
    ],
    efeitosEsperadosMonitoramento: [
      'Aumento da diurese nas primeiras semanas de terapia',
      'Monitorar ionograma (sódio, potássio, magnésio), glicemia de jejum e ácido úrico sérico'
    ],
    interacoes: {
      documentadas: [
        'Aumento do risco de toxicidade por lítio por redução do clearance renal',
        'AINEs reduzem o efeito diurético e anti-hipertensivo'
      ],
      potenciais: [
        'Potencialização de hipocalemia quando associada a corticoides sistêmicos'
      ]
    }
  },

  'metformina-850': {
    doseMaxima: '2.550 mg/dia',
    fontes: [
      'Diretrizes da Sociedade Brasileira de Diabetes (SBD) 2023-2024',
      'RENAME 2024 / FTN',
      'Bula Oficial Cloridrato de Metformina — ANVISA'
    ],
    revisadoPor: 'Equipe Clínica / Farmacêutica Guia UBS',
    revisadoEm: '2024-12-10',
    status: 'conferido',
    verificado: true,
    contraindicacoesRelativas: [
      'Consumo abusivo ou frequente de bebidas alcoólicas',
      'TFG entre 30 e 44 mL/min (limite de 1.000 mg/dia com vigilância frequente)',
      'Uso de contraste radiológico iodado intravascular (suspender no momento e por 48h)'
    ],
    efeitosEsperadosMonitoramento: [
      'Desconforto gastrointestinal leve e diarreia osmótica transitória no início do tratamento',
      'Monitorar vitamina B12 sérica a cada 1 a 2 anos em uso prolongado pelo risco de neuropatia e anemia megaloblástica'
    ],
    interacoes: {
      documentadas: [
        'Contraste iodado intravascular: risco de acúmulo e acidose lática se insuficiência renal aguda'
      ],
      potenciais: [
        'Fármacos catiônicos eliminados por secreção tubular renal podem competir pelo transporte'
      ]
    }
  },

  'alopurinol-100': {
    doseMaxima: '800 mg/dia',
    fontes: [
      'PCDT Gota / Artrite Gotosa — Ministério da Saúde',
      'Diretrizes da Sociedade Brasileira de Reumatologia (SBR) / EULAR',
      'Bula Oficial Alopurinol — ANVISA'
    ],
    revisadoPor: 'Equipe Clínica / Farmacêutica Guia UBS',
    revisadoEm: '2024-12-10',
    status: 'conferido',
    verificado: true,
    contraindicacoesRelativas: [
      'Presença conhecida do alelo HLA-B*5801 (risco elevado de reações cutâneas graves/DRESS)',
      'Insuficiência renal grave sem titulação e monitoramento rigoroso de dose',
      'Uso concomitante com ampicilina ou amoxicilina (aumento substancial de exantema cutâneo)'
    ],
    efeitosEsperadosMonitoramento: [
      'Mobilização de depósitos teciduais de urato pode precipitar crises agudas transitórias no início da terapia',
      'Monitorar uricemia a cada 2–4 semanas na titulação até meta < 6,0 mg/dL (< 5,0 mg/dL se gota tofácea)'
    ],
    interacoes: {
      documentadas: [
        'Azatioprina ou 6-mercaptopurina: inibição grave do metabolismo exige redução de 75% da dose do imunossupressor'
      ],
      potenciais: [
        'Prolongamento da meia-vida de anticoagulantes orais cumarínicos'
      ]
    }
  },

  'codeina-30': {
    doseMaxima: '240 mg/dia (dor); 120 mg/dia (tosse)',
    fontes: [
      'Escada Analgésica da Dor — Organização Mundial da Saúde (OMS)',
      'Portaria SVS/MS nº 344/1998 (Lista B1)',
      'Bula Oficial Fosfato de Codeína — ANVISA'
    ],
    revisadoPor: 'Equipe Clínica / Farmacêutica Guia UBS',
    revisadoEm: '2024-12-10',
    status: 'conferido',
    verificado: true,
    contraindicacoesRelativas: [
      'Metabolizadores ultrarrápidos ou lentos da CYP2D6',
      'Histórico de dependência química ou transtorno de uso de substâncias',
      'Hiperplasia prostática benigna com retenção urinária',
      'Hipotireoidismo descompensado e insuficiência adrenal'
    ],
    efeitosEsperadosMonitoramento: [
      'Constipação intestinal persistente por inibição do peristaltismo (não desenvolve tolerância, requer hidratação e laxante)',
      'Sedação e lentificação de reflexos nas primeiras 48 horas'
    ],
    interacoes: {
      documentadas: [
        'Benzodiazepínicos e sedativos: risco gravíssimo de depressão respiratória profunda, coma e óbito',
        'Álcool etílico: potencialização sinérgica da sedação'
      ],
      potenciais: [
        'Inibidores potentes de CYP2D6 (fluoxetina, paroxetina) podem atenuar a conversão em morfina'
      ]
    }
  },

  'nimesulida-100': {
    doseMaxima: '200 mg/dia (tempo máximo estrito: 5 a 7 dias)',
    fontes: [
      'Alertas de Farmacovigilância sobre Hepatotoxicidade — ANVISA / EMA',
      'Formulário Terapêutico Nacional (FTN)',
      'Bula Oficial Nimesulida — ANVISA'
    ],
    revisadoPor: 'Equipe Clínica / Farmacêutica Guia UBS',
    revisadoEm: '2024-12-10',
    status: 'conferido',
    verificado: true,
    contraindicacoesRelativas: [
      'Consumo frequente de bebidas alcoólicas ou uso simultâneo de outros agentes hepatotóxicos',
      'Hipertensão arterial não controlada e idosos cardiopatas',
      'Uso concomitante com anticoagulantes ou antiagregantes plaquetários'
    ],
    efeitosEsperadosMonitoramento: [
      'Desconforto epigástrico leve pós-prandial (administrar sempre após as refeições)',
      'Suspender imediatamente em caso de prurido, icterícia, colúria, acolia fecal ou fadiga súbita'
    ],
    interacoes: {
      documentadas: [
        'O perigo do "Triple Whammy": nimesulida + IECA/BRA + diurético (precipita falência renal hemodinâmica)'
      ],
      potenciais: [
        'Aumento da toxicidade de metotrexato e lítio por redução de excreção renal'
      ]
    }
  }
};

/**
 * Enriquece uma monografia do Bulário com metadados estruturados de rastreabilidade.
 */
export function aplicarMetadadosMonografia(med = {}) {
  const meta = METADADOS_MONOGRAFIAS[med.id] || {};

  const fontesUnificadas = [
    ...(med.conferidoFonte ? [med.conferidoFonte] : []),
    ...(meta.fontes || [])
  ];

  return {
    ...med,
    doseMaxima: med.doseMaxima || meta.doseMaxima || null,
    contraindicacoesRelativas: [
      ...(Array.isArray(med.contraindicacoesRelativas) ? med.contraindicacoesRelativas : []),
      ...(meta.contraindicacoesRelativas || [])
    ],
    efeitosEsperadosMonitoramento: [
      ...(Array.isArray(med.efeitosEsperadosMonitoramento) ? med.efeitosEsperadosMonitoramento : []),
      ...(meta.efeitosEsperadosMonitoramento || [])
    ],
    interacoes: {
      documentadas: [
        ...(Array.isArray(med.interacoes?.documentadas) ? med.interacoes.documentadas : []),
        ...(meta.interacoes?.documentadas || [])
      ],
      potenciais: [
        ...(Array.isArray(med.interacoes?.potenciais) ? med.interacoes.potenciais : []),
        ...(meta.interacoes?.potenciais || [])
      ]
    },
    rastreabilidade: {
      status: meta.status || med.status || 'rascunho',
      verificado: typeof meta.verificado === 'boolean' ? meta.verificado : (med.status === 'conferido'),
      revisadoPor: meta.revisadoPor || med.conferidoPor || 'Equipe Técnica Guia UBS',
      revisadoEm: meta.revisadoEm || med.conferidoEm || '2024-12-10',
      fontes: fontesUnificadas.length > 0 ? [...new Set(fontesUnificadas)] : ['Pendente de validação clínica']
    }
  };
}