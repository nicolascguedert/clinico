/**
 * data/bulario-ubs.js
 * Bulário clínico padronizado para APS (REMUME Tubarão / RENAME 2024 / CEAF-SC)
 */

export const BULARIO_UBS = [
  // --- CARDIOVASCULAR / ANTI-HIPERTENSIVOS ---
  {
    id: 'losartana-50',
    nome: 'Losartana Potássica',
    concentracao: '50 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Anti-hipertensivo (BRA)',
    lista: 'REMUME',
    posologiaAdulto: '50 mg 1x/dia (máx. 100 mg/dia em 1 ou 2 tomadas).',
    ajusteRenalHepatico: 'Sem ajuste inicial na DRC; monitorar creatinina e K+ em 2–4 semanas. Reduzir dose inicial na hepatopatia.',
    gestacaoLactacao: 'Contraindicado na gestação (risco fetal grave no 2º e 3º trimestres). Evitar na lactação.',
    contraindicacoes: ['Gestação', 'Estenose bilateral de artéria renal', 'Hipercalemia grave', 'Associação com IECA ou alisquireno'],
    efeitosAdversos: ['Tontura', 'Hipotensão', 'Hipercalemia', 'Elevação discreta de creatinina'],
    orientacoesPaciente: 'Tomar todos os dias no mesmo horário, com ou sem alimentos. Não suspender abruptamente.',
    receitaPadraoEsus: {
      quantidade: '60 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral de 12 em 12 horas, uso contínuo.'
    }
  },
  {
    id: 'enalapril-10',
    nome: 'Maleato de Enalapril',
    concentracao: '10 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Anti-hipertensivo (IECA)',
    lista: 'REMUME',
    posologiaAdulto: 'HAS: 10–20 mg/dia (1–2 tomadas; máx. 40 mg/dia). ICFEr: iniciar 2,5–5 mg 12/12h e titular.',
    ajusteRenalHepatico: 'TFG 10–30 mL/min: iniciar 2,5–5 mg/dia. Monitorar K+ e creatinina.',
    gestacaoLactacao: 'Contraindicado na gestação (teratogênico). Compatível com lactação em doses habituais.',
    contraindicacoes: ['Gestação', 'História de angioedema', 'Estenose bilateral de artéria renal', 'Associação com BRA'],
    efeitosAdversos: ['Tosse seca persistente', 'Hipercalemia', 'Hipotensão', 'Angioedema (raro)'],
    orientacoesPaciente: 'Avisar a equipe se surgir tosse seca persistente ou inchaço em lábios/face.',
    receitaPadraoEsus: {
      quantidade: '60 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral de 12 em 12 horas, uso contínuo.'
    }
  },
  {
    id: 'anlodipino-5',
    nome: 'Besilato de Anlodipino',
    concentracao: '5 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Anti-hipertensivo (BCC diidropiridínico)',
    lista: 'REMUME',
    posologiaAdulto: '5 mg 1x/dia (máx. 10 mg 1x/dia). Idosos/hepatopatas: iniciar 2,5 mg/dia.',
    ajusteRenalHepatico: 'Não requer ajuste renal. Titular lentamente na insuficiência hepática.',
    gestacaoLactacao: 'Categoria C (usar apenas se benefício superar risco; preferir metildopa/nifedipino na gestação).',
    contraindicacoes: ['Choque cardiogênico', 'Estenose aórtica grave', 'Hipotensão sintomática'],
    efeitosAdversos: ['Edema maleolar periférico', 'Rubor facial', 'Cefaleia', 'Palpitações'],
    orientacoesPaciente: 'Pode causar leve inchaço nos tornozelos; não associar diurético de alça apenas para tratar esse edema.',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, pela manhã, uso contínuo.'
    }
  },
  {
    id: 'hidroclorotiazida-25',
    nome: 'Hidroclorotiazida',
    concentracao: '25 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Diurético Tiazídico',
    lista: 'REMUME',
    posologiaAdulto: '12,5 a 25 mg 1x/dia pela manhã (doses acima de 25 mg aumentam efeitos metabólicos sem ganho anti-hipertensivo proporcional).',
    ajusteRenalHepatico: 'Perde eficácia se TFG menor que 30 mL/min (preferir furosemida na DRC estágio 4–5).',
    gestacaoLactacao: 'Evitar na gestação (pode reduzir volume plasmático placentário). Pode reduzir produção láctea em altas doses.',
    contraindicacoes: ['Anúria', 'Hipocalemia ou hiponatremia refratárias', 'Gota aguda'],
    efeitosAdversos: ['Hipocalemia', 'Hiponatremia', 'Hiperuricemia', 'Hiperglicemia leve'],
    orientacoesPaciente: 'Tomar pela manhã para evitar acordar à noite para urinar.',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, pela manhã, uso contínuo.'
    }
  },
  {
    id: 'espironolactona-25',
    nome: 'Espironolactona',
    concentracao: '25 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Diurético Poupador de Potássio / Antagonista Mineralocorticoide',
    lista: 'REMUME',
    posologiaAdulto: 'HAS resistente ou ICFEr: 25 a 50 mg 1x/dia.',
    ajusteRenalHepatico: 'Evitar se TFG menor que 30 mL/min ou K+ sérico maior que 5,0 mEq/L.',
    gestacaoLactacao: 'Evitar na gestação (efeito antiandrogênico fetal). Compatível com lactação.',
    contraindicacoes: ['Hipercalemia', 'Doença de Addison', 'Anúria / DRC avançada'],
    efeitosAdversos: ['Hipercalemia', 'Ginecomastia', 'Mastodinia', 'Irregularidade menstrual'],
    orientacoesPaciente: 'Realizar exames de potássio e função renal conforme solicitação médica.',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, após o café da manhã, uso contínuo.'
    }
  },
  {
    id: 'atenolol-50',
    nome: 'Atenolol',
    concentracao: '50 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Betabloqueador Cardiosseletivo',
    lista: 'REMUME',
    posologiaAdulto: '25 a 100 mg/dia em 1 ou 2 tomadas.',
    ajusteRenalHepatico: 'TFG 15–35 mL/min: máx. 50 mg/dia. TFG menor que 15 mL/min: máx. 25 mg/dia.',
    gestacaoLactacao: 'Evitar na gestação (associado a restrição de crescimento intrauterino). Preferir metoprolol/labetalol.',
    contraindicacoes: ['Bradicardia sinusal (FC menor que 50 bpm)', 'BAV de 2º ou 3º grau', 'Asma descompensada', 'Choque cardiogênico'],
    efeitosAdversos: ['Bradicardia', 'Fadiga', 'Extremidades frias', 'Disfunção erétil'],
    orientacoesPaciente: 'Nunca interromper o uso bruscamente pelo risco de taquicardia rebote ou angina.',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, uso contínuo.'
    }
  },
  {
    id: 'carvedilol-12-5',
    nome: 'Carvedilol',
    concentracao: '12,5 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Betabloqueador não seletivo + Alfa-1 bloqueador',
    lista: 'REMUME',
    posologiaAdulto: 'ICFEr: iniciar 3,125 mg 12/12h e dobrar a cada 2 semanas até 25 mg 12/12h (ou 50 mg 12/12h se peso maior que 85 kg).',
    ajusteRenalHepatico: 'Sem ajuste renal. Contraindicado na insuficiência hepática grave.',
    gestacaoLactacao: 'Evitar na gestação e lactação.',
    contraindicacoes: ['IC descompensada com necessidade de inotrópico', 'Asma brônquica', 'BAV 2º/3º grau', 'Bradicardia grave'],
    efeitosAdversos: ['Hipotensão postural', 'Tontura', 'Bradicardia', 'Astenia'],
    orientacoesPaciente: 'Ingerir junto com alimentos para reduzir o risco de queda de pressão ao levantar.',
    receitaPadraoEsus: {
      quantidade: '60 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral de 12 em 12 horas, junto às refeições, uso contínuo.'
    }
  },

  // --- ANTIDIABÉTICOS ---
  {
    id: 'metformina-850',
    nome: 'Cloridrato de Metformina',
    concentracao: '850 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Antidiabético Oral (Biguanida)',
    lista: 'REMUME',
    posologiaAdulto: 'Iniciar 500–850 mg 1x/dia junto à refeição; titular semanalmente até 850 mg 2–3x/dia (máx. 2.550 mg/dia).',
    ajusteRenalHepatico: 'TFG 30–45 mL/min: dose máxima 1.000 mg/dia. TFG menor que 30 mL/min: CONTRAINDICADO (risco de acidose lática).',
    gestacaoLactacao: 'Pode ser utilizada no DMG sob protocolo obstétrico, embora insulina seja primeira linha no SUS.',
    contraindicacoes: ['TFG menor que 30 mL/min', 'Acidose metabólica', 'Insuficiência hepática ou cardíaca descompensada', 'Uso recente de contraste iodado'],
    efeitosAdversos: ['Diarreia', 'Náuseas', 'Desconforto abdominal', 'Deficiência de vitamina B12 em uso prolongado'],
    orientacoesPaciente: 'Tomar imediatamente após o almoço e/ou jantar para evitar dor de estômago e diarreia.',
    receitaPadraoEsus: {
      quantidade: '60 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral após o almoço e 01 (um) comprimido após o jantar, uso contínuo.'
    }
  },
  {
    id: 'gliclazida-30',
    nome: 'Gliclazida',
    concentracao: '30 mg',
    forma: 'Comprimido de Liberação Prolongada (MR)',
    via: 'Uso Oral',
    classe: 'Antidiabético Oral (Sulfonilureia)',
    lista: 'REMUME',
    posologiaAdulto: '30 a 120 mg 1x/dia no café da manhã (engolir inteiro, sem partir ou mastigar).',
    ajusteRenalHepatico: 'Cautela na DRC moderada; evitar na DRC grave (TFG menor que 30 mL/min) e hepatopatia grave.',
    gestacaoLactacao: 'Contraindicado na gestação e lactação.',
    contraindicacoes: ['DM1', 'Cetoacidose diabética', 'Gestação/lactação', 'Insuficiência renal ou hepática graves'],
    efeitosAdversos: ['Hipoglicemia', 'Ganho ponderal discreto'],
    orientacoesPaciente: 'Tomar no café da manhã e nunca pular refeições pelo risco de hipoglicemia. Não partir o comprimido.',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, no café da manhã (não partir), uso contínuo.'
    }
  },
  {
    id: 'insulina-nph',
    nome: 'Insulina Humana NPH',
    concentracao: '100 UI/mL',
    forma: 'Suspensão Injetável (Frasco 10 mL ou Caneta 3 mL)',
    via: 'Uso Subcutâneo',
    classe: 'Insulina Basal de Ação Intermediária',
    lista: 'REMUME',
    posologiaAdulto: 'DM2: iniciar 10 UI (ou 0,1–0,2 UI/kg) SC ao deitar (22h); ajustar 2 UI a cada 3 dias conforme glicemia de jejum (meta 80–130 mg/dL).',
    ajusteRenalHepatico: 'Reduzir dose na DRC avançada pela menor depuração renal de insulina.',
    gestacaoLactacao: 'Primeira escolha no Diabetes Gestacional e DM prévio na gestação.',
    contraindicacoes: ['Episódio ativo de hipoglicemia'],
    efeitosAdversos: ['Hipoglicemia', 'Lipodistrofia no local de aplicação', 'Ganho de peso'],
    orientacoesPaciente: 'Homogeneizar suavemente invertendo o frasco/caneta 10 vezes (não agitar). Rodiziar locais de aplicação.',
    receitaPadraoEsus: {
      quantidade: '02 frascos (ou 03 refis)',
      posologia: 'Aplicar 10 UI por via subcutânea às 22h (antes de dormir), fazendo rodízio dos locais de aplicação, uso contínuo.'
    }
  },
  {
    id: 'insulina-regular',
    nome: 'Insulina Humana Regular',
    concentracao: '100 UI/mL',
    forma: 'Solução Injetável (Frasco 10 mL ou Caneta 3 mL)',
    via: 'Uso Subcutâneo',
    classe: 'Insulina Prandial de Ação Rápida',
    lista: 'REMUME',
    posologiaAdulto: 'Iniciar 4 UI (ou 10% da dose basal) SC 30 minutos antes da principal refeição; titular conforme glicemia pós-prandial.',
    ajusteRenalHepatico: 'Reduzir dose se TFG menor que 50 mL/min.',
    gestacaoLactacao: 'Segura na gestação e lactação.',
    contraindicacoes: ['Episódio ativo de hipoglicemia'],
    efeitosAdversos: ['Hipoglicemia', 'Lipodistrofia'],
    orientacoesPaciente: 'Aplicar 30 minutos antes da refeição. Aspecto límpido e transparente.',
    receitaPadraoEsus: {
      quantidade: '01 frasco',
      posologia: 'Aplicar 04 UI por via subcutânea 30 minutos antes do almoço, conforme orientação médica, uso contínuo.'
    }
  },

  // --- HIPOLIPEMIANTES E ANTIAGREGANTES ---
  {
    id: 'sinvastatina-20',
    nome: 'Sinvastatina',
    concentracao: '20 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Hipolipemiante (Estatina)',
    lista: 'REMUME',
    posologiaAdulto: '20 a 40 mg 1x/dia à noite (máx. 40 mg/dia; dose de 80 mg proscrita pelo risco de miopatia).',
    ajusteRenalHepatico: 'TFG menor que 30 mL/min: iniciar 5–10 mg/dia com cautela. Contraindicada na hepatopatia ativa.',
    gestacaoLactacao: 'CONTRAINDICADO na gestação e lactação (categoria X).',
    contraindicacoes: ['Gestação e lactação', 'Hepatopatia ativa ou transaminases maior que 3x LSN', 'Uso concomitante de inibidores potentes de CYP3A4'],
    efeitosAdversos: ['Mialgia', 'Elevação de transaminases', 'Rabdomiólise (rara)'],
    orientacoesPaciente: 'Tomar à noite. Procurar a UBS se sentir dor muscular intensa generalizada ou urina escura.',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, à noite, uso contínuo.'
    }
  },
  {
    id: 'atorvastatina-20',
    nome: 'Atorvastatina Cálcica',
    concentracao: '20 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Hipolipemiante (Estatina de Alta Potência)',
    lista: 'CEAF',
    posologiaAdulto: '10 a 80 mg 1x/dia em qualquer horário (prevenção secundária / alto risco CV: 40–80 mg/dia).',
    ajusteRenalHepatico: 'Não requer ajuste renal. Contraindicada na doença hepática ativa.',
    gestacaoLactacao: 'CONTRAINDICADO na gestação e lactação.',
    contraindicacoes: ['Gestação/lactação', 'Hepatopatia ativa'],
    efeitosAdversos: ['Mialgia', 'Cefaleia', 'Dispepsia', 'Elevação de CPK/TGO/TGP'],
    orientacoesPaciente: 'Disponível via componente especializado (CEAF) mediante LME e exames lipídicos.',
    receitaPadraoEsus: {
      quantidade: '60 comprimidos',
      posologia: 'Tomar 02 (dois) comprimidos (40 mg) por via oral, 1 vez ao dia, à noite, uso contínuo.'
    }
  },
  {
    id: 'aas-100',
    nome: 'Ácido Acetilsalicílico (AAS)',
    concentracao: '100 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Antiagregante Plaquetário',
    lista: 'REMUME',
    posologiaAdulto: 'Prevenção cardiovascular secundária: 100 mg 1x/dia após o almoço.',
    ajusteRenalHepatico: 'Evitar na insuficiência renal grave (TFG menor que 10 mL/min) ou cirrose descompensada.',
    gestacaoLactacao: 'Indicado em baixa dose (100–150 mg/dia) a partir de 12 semanas na profilaxia de pré-eclâmpsia.',
    contraindicacoes: ['Úlcera péptica ativa', 'Sangramento gastrointestinal', 'Alergia a AINEs / tríade de Samter', 'Suspeita de dengue'],
    efeitosAdversos: ['Dispepsia', 'Gastrite erosiva', 'Sangramento digestivo'],
    orientacoesPaciente: 'Tomar sempre após refeição. Suspender imediatamente em caso de suspeita de dengue ou sangramentos.',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, após o almoço, uso contínuo.'
    }
  },

  // --- RESPIRATÓRIO ---
  {
    id: 'salbutamol-100',
    nome: 'Sulfato de Salbutamol',
    concentracao: '100 mcg/dose',
    forma: 'Aerossol Dosimetrado (Frasco 200 doses)',
    via: 'Uso Inalatório',
    classe: 'Broncodilatador Beta-2 Agonista de Curta Duração (SABA)',
    lista: 'REMUME',
    posologiaAdulto: 'Resgate na crise: 2 a 4 jatos com espaçador a cada 20 min na 1ª hora; depois 2 jatos de 4/4h ou 6/6h se necessário.',
    ajusteRenalHepatico: 'Sem necessidade de ajuste.',
    gestacaoLactacao: 'Seguro na gestação e lactação (controle adequado da asma protege o feto).',
    contraindicacoes: ['Hipersensibilidade aos componentes da fórmula'],
    efeitosAdversos: ['Tremor fino de extremidades', 'Taquicardia', 'Palpitações', 'Hipocalemia em altas doses'],
    orientacoesPaciente: 'Agitar antes de usar, utilizar preferencialmente com espaçador e segurar o ar por 10 segundos.',
    receitaPadraoEsus: {
      quantidade: '01 frasco',
      posologia: 'Aplicar 02 (dois) jatos por via inalatória (com espaçador) até de 6 em 6 horas, se falta de ar ou chiado.'
    }
  },
  {
    id: 'beclometasona-250',
    nome: 'Dipropionato de Beclometasona',
    concentracao: '250 mcg/dose',
    forma: 'Aerossol Dosimetrado (Frasco 200 doses)',
    via: 'Uso Inalatório',
    classe: 'Corticoide Inalatório (CI)',
    lista: 'REMUME',
    posologiaAdulto: 'Asma persistente: 1 jato (250 mcg) de 12/12h (dose baixa/média) até 2 jatos de 12/12h.',
    ajusteRenalHepatico: 'Sem necessidade de ajuste.',
    gestacaoLactacao: 'Seguro e recomendado para manutenção da asma na gestação.',
    contraindicacoes: ['Crise asmática aguda isolada (não substitui broncodilatador de resgate)'],
    efeitosAdversos: ['Candidíase oral (sapinho)', 'Disfonia (rouquidão)'],
    orientacoesPaciente: 'Uso diário preventivo mesmo sem sintomas. Enxaguar a boca e gargarejar com água após cada uso.',
    receitaPadraoEsus: {
      quantidade: '01 frasco',
      posologia: 'Aplicar 01 (um) jato por via inalatória de 12 em 12 horas, todos os dias, e enxaguar a boca após o uso.'
    }
  },
  {
    id: 'prednisona-20',
    nome: 'Prednisona',
    concentracao: '20 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Corticoide Sistêmico',
    lista: 'REMUME',
    posologiaAdulto: 'Exacerbação de Asma/DPOC: 40 mg (2 cp) 1x/dia pela manhã por 5 dias (não requer desmame até 7–10 dias).',
    ajusteRenalHepatico: 'Sem ajuste renal significativo.',
    gestacaoLactacao: 'Preferível entre os corticoides sistêmicos na gestação (baixa passagem placentária).',
    contraindicacoes: ['Infecções fúngicas sistêmicas não tratadas'],
    efeitosAdversos: ['Hiperglicemia', 'Elevação da PA', 'Insônia', 'Epigastralgia'],
    orientacoesPaciente: 'Tomar pela manhã após o café para respeitar o ciclo hormonal e evitar insônia.',
    receitaPadraoEsus: {
      quantidade: '10 comprimidos',
      posologia: 'Tomar 02 (dois) comprimidos (40 mg) por via oral, 1 vez ao dia, pela manhã após o café, por 5 dias.'
    }
  },

  // --- GASTROINTESTINAL ---
  {
    id: 'omeprazol-20',
    nome: 'Omeprazol',
    concentracao: '20 mg',
    forma: 'Cápsula',
    via: 'Uso Oral',
    classe: 'Inibidor da Bomba de Prótons (IBP)',
    lista: 'REMUME',
    posologiaAdulto: 'DRGE / Gastrite / Úlcera: 20 a 40 mg 1x/dia em jejum (30 min antes do café) por 4 a 8 semanas.',
    ajusteRenalHepatico: 'Máx. 20 mg/dia na insuficiência hepática grave.',
    gestacaoLactacao: 'Seguro na gestação quando clinicamente indicado.',
    contraindicacoes: ['Uso concomitante com rilpivirina/atazanavir'],
    efeitosAdversos: ['Cefaleia', 'Diarreia ou constipação', 'Hipomagnesemia e deficiência de B12 no uso crônico indiscriminado'],
    orientacoesPaciente: 'Tomar 30 minutos antes do café da manhã, com água. Não abrir ou mastigar as cápsulas.',
    receitaPadraoEsus: {
      quantidade: '30 cápsulas',
      posologia: 'Tomar 01 (uma) cápsula por via oral, 1 vez ao dia, em jejum (30 minutos antes do café da manhã), por 30 dias.'
    }
  },
  {
    id: 'hidroxido-aluminio',
    nome: 'Hidróxido de Alumínio',
    concentracao: '61,5 mg/mL',
    forma: 'Suspensão Oral (Frasco 150 mL)',
    via: 'Uso Oral',
    classe: 'Antiácido',
    lista: 'REMUME',
    posologiaAdulto: '10 a 20 mL (1 a 2 colheres de sopa) 1 hora após as refeições e ao deitar, se pirose.',
    ajusteRenalHepatico: 'Evitar uso prolongado se TFG menor que 30 mL/min (risco de acúmulo de alumínio).',
    gestacaoLactacao: 'Seguro para alívio sintomático de pirose na gestação.',
    contraindicacoes: ['Insuficiência renal grave', 'Hipofosfatemia'],
    efeitosAdversos: ['Constipação intestinal', 'Redução da absorção de outros medicamentos'],
    orientacoesPaciente: 'Agitar o frasco antes de usar. Manter intervalo mínimo de 2 horas de outros remédios.',
    receitaPadraoEsus: {
      quantidade: '01 frasco',
      posologia: 'Tomar 10 mL por via oral 1 hora após as principais refeições e ao deitar, se azia ou queimação.'
    }
  },
  {
    id: 'metoclopramida-10',
    nome: 'Cloridrato de Metoclopramida',
    concentracao: '10 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Antiemético / Procinético',
    lista: 'REMUME',
    posologiaAdulto: '10 mg até de 8/8h, 30 min antes das refeições, por no máximo 5 dias.',
    ajusteRenalHepatico: 'Reduzir dose em 50% se TFG menor que 40 mL/min.',
    gestacaoLactacao: 'Compatível na gestação (2ª linha para náuseas/êmese gravídica).',
    contraindicacoes: ['Obstrução ou perfuração GI', 'Feocromocitoma', 'Epilepsia', 'Doença de Parkinson'],
    efeitosAdversos: ['Sonolência', 'Acatisia', 'Reações extrapiramidais (distonia aguda, especialmente em jovens)'],
    orientacoesPaciente: 'Usar por curto período (até 5 dias). Suspender se surgirem tremores ou rigidez muscular.',
    receitaPadraoEsus: {
      quantidade: '15 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral até de 8 em 8 horas, se náuseas ou vômitos, por até 5 dias.'
    }
  },

  // --- ANTIMICROBIANOS / ITU / IST ---
  {
    id: 'fosfomicina-3g',
    nome: 'Fosfomicina Trometamol',
    concentracao: '3 g',
    forma: 'Granulado para Solução Oral (Envelope)',
    via: 'Uso Oral',
    classe: 'Antibiótico Bactericida Urinário',
    lista: 'RENAME',
    posologiaAdulto: 'Cistite aguda não complicada: 3 g (1 envelope) em DOSE ÚNICA ao deitar, após esvaziar a bexiga.',
    ajusteRenalHepatico: 'Evitar se TFG menor que 10 mL/min.',
    gestacaoLactacao: 'Categoria B — opção segura de 1ª linha na bacteriúria assintomática e cistite na gestação.',
    contraindicacoes: ['Hipersensibilidade à fosfomicina'],
    efeitosAdversos: ['Diarreia leve', 'Náuseas', 'Cefaleia'],
    orientacoesPaciente: 'Dissolver o envelope em meio copo de água fria e tomar antes de dormir, após urinar, mantendo jejum 2h antes e depois.',
    receitaPadraoEsus: {
      quantidade: '01 envelope',
      posologia: 'Dissolver 01 (um) envelope em meio copo de água e tomar por via oral em DOSE ÚNICA à noite, antes de dormir.'
    }
  },
  {
    id: 'nitrofurantoina-100',
    nome: 'Nitrofurantoína',
    concentracao: '100 mg',
    forma: 'Cápsula',
    via: 'Uso Oral',
    classe: 'Antisséptico / Antibiótico Urinário',
    lista: 'REMUME',
    posologiaAdulto: 'Cistite não complicada: 100 mg de 6/6h por 5 dias (não usar em pielonefrite por baixa concentração tecidual renal).',
    ajusteRenalHepatico: 'Contraindicado se TFG menor que 30 mL/min (ineficaz na urina e maior toxicidade).',
    gestacaoLactacao: 'Segura no 1º e 2º trimestres; evitar no termo (38–42 semanas) pelo risco de anemia hemolítica neonatal.',
    contraindicacoes: ['Pielonefrite suspeita', 'TFG menor que 30 mL/min', 'Deficiência de G6PD', 'Gestação a termo'],
    efeitosAdversos: ['Náuseas', 'Coloração acastanhada da urina (benigna)', 'Pneumonite (uso crônico)'],
    orientacoesPaciente: 'Tomar junto com alimentos para melhorar absorção e tolerância gástrica. A urina pode ficar mais escura.',
    receitaPadraoEsus: {
      quantidade: '20 cápsulas',
      posologia: 'Tomar 01 (uma) cápsula por via oral de 6 em 6 horas, junto às refeições, por 5 dias.'
    }
  },
  {
    id: 'cefalexina-500',
    nome: 'Cefalexina',
    concentracao: '500 mg',
    forma: 'Comprimido / Cápsula',
    via: 'Uso Oral',
    classe: 'Antibiótico (Cefalosporina de 1ª Geração)',
    lista: 'REMUME',
    posologiaAdulto: 'ITU na gestação ou infecções de pele: 500 mg de 6/6h por 7 dias.',
    ajusteRenalHepatico: 'TFG 10–50 mL/min: 500 mg de 8/8h ou 12/12h.',
    gestacaoLactacao: 'Categoria B — segura em todos os trimestres da gestação e lactação.',
    contraindicacoes: ['Anafilaxia prévia a betalactâmicos'],
    efeitosAdversos: ['Diarreia', 'Náuseas', 'Candidíase vaginal'],
    orientacoesPaciente: 'Completar todos os dias do tratamento mesmo após melhora dos sintomas.',
    receitaPadraoEsus: {
      quantidade: '28 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral de 6 em 6 horas por 7 dias.'
    }
  },
  {
    id: 'ciprofloxacino-500',
    nome: 'Cloridrato de Ciprofloxacino',
    concentracao: '500 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Antibiótico (Fluoroquinolona)',
    lista: 'REMUME',
    posologiaAdulto: 'Pielonefrite não complicada ambulatorial: 500 mg de 12/12h por 7 dias (reservar para pielonefrite; evitar em cistite simples).',
    ajusteRenalHepatico: 'TFG menor que 30 mL/min: 500 mg a cada 24h.',
    gestacaoLactacao: 'CONTRAINDICADO na gestação e lactação (artropatia fetal).',
    contraindicacoes: ['Gestação e lactação', 'Menores de 18 anos', 'História de tendinite por quinolona', 'Miastenia gravis'],
    efeitosAdversos: ['Tendinite / ruptura do tendão de Aquiles', 'Prolongamento QT', 'Náuseas', 'Fotossensibilidade'],
    orientacoesPaciente: 'Não tomar junto com leite, antiácidos, ferro ou cálcio (intervalo de 2h). Suspender se dor em tendões.',
    receitaPadraoEsus: {
      quantidade: '14 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral de 12 em 12 horas por 7 dias.'
    }
  },
  {
    id: 'penicilina-benzatina',
    nome: 'Benzilpenicilina Benzatina',
    concentracao: '1.200.000 UI',
    forma: 'Pó para Suspensão Injetável (Frasco-ampola)',
    via: 'Uso Intramuscular Profundo',
    classe: 'Antibiótico (Penicilina Natural de Depósito)',
    lista: 'REMUME',
    posologiaAdulto: 'Sífilis recente (primária/secundária/latente recente): 2,4 milhões UI (2 frascos, 1 em cada glúteo) IM dose única. Sífilis tardia/indeterminada: 2,4 milhões UI IM 1x/semana por 3 semanas (total 7,2 milhões UI).',
    ajusteRenalHepatico: 'Sem ajuste para sífilis.',
    gestacaoLactacao: 'ÚNICO tratamento eficaz e seguro para prevenir sífilis congênita na gestação.',
    contraindicacoes: ['Alergia grave comprovada à penicilina (em gestantes, realizar dessensibilização)'],
    efeitosAdversos: ['Dor no local da aplicação', 'Reação de Jarisch-Herxheimer nas primeiras 24h', 'Reação alérgica'],
    orientacoesPaciente: 'Aplicação na sala de procedimentos da UBS. Febre baixa e mal-estar nas primeiras 24h podem ocorrer (reação de Jarisch-Herxheimer) e não significam alergia.',
    receitaPadraoEsus: {
      quantidade: '02 frascos-ampola + diluente',
      posologia: 'Aplicar 2.400.000 UI (1.200.000 UI em cada glúteo) por via intramuscular profunda, em dose única, na UBS.'
    }
  },
  {
    id: 'ceftriaxona-500',
    nome: 'Ceftriaxona Dissódica',
    concentracao: '500 mg',
    forma: 'Pó para Solução Injetável',
    via: 'Uso Intramuscular',
    classe: 'Antibiótico (Cefalosporina de 3ª Geração)',
    lista: 'RENAME',
    posologiaAdulto: 'Infecção gonocócica (uretrite/cervicite): 500 mg IM dose única (associada à azitromicina 1 g VO). Pielonefrite dose inicial: 1 g IM/EV.',
    ajusteRenalHepatico: 'Não requer ajuste na insuficiência renal isolada.',
    gestacaoLactacao: 'Segura na gestação e lactação.',
    contraindicacoes: ['Alergia grave a cefalosporinas', 'Neonatos hiperbilirrubinêmicos'],
    efeitosAdversos: ['Dor no local IM', 'Diarreia'],
    orientacoesPaciente: 'Aplicação intramuscular na UBS com lidocaína 1% sem vasoconstritor como diluente conforme protocolo.',
    receitaPadraoEsus: {
      quantidade: '01 frasco-ampola',
      posologia: 'Aplicar 500 mg por via intramuscular profunda em dose única (associar com Azitromicina 1 g VO).'
    }
  },
  {
    id: 'azitromicina-500',
    nome: 'Azitromicina',
    concentracao: '500 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Antibiótico (Macrolídeo)',
    lista: 'REMUME',
    posologiaAdulto: 'Clamídia / Corrimento uretral ou cervical: 1 g (2 cp de 500 mg) VO dose única. Cancroide: 1 g VO dose única.',
    ajusteRenalHepatico: 'Cautela na insuficiência hepática grave.',
    gestacaoLactacao: 'Segura na gestação e lactação (1ª escolha para clamídia na gestante).',
    contraindicacoes: ['Hipersensibilidade a macrolídeos', 'Prolongamento grave do intervalo QT'],
    efeitosAdversos: ['Cólicas abdominais', 'Náuseas', 'Diarreia'],
    orientacoesPaciente: 'Tratar também as parcerias sexuais e manter abstinência sexual por 7 dias após dose única.',
    receitaPadraoEsus: {
      quantidade: '02 comprimidos',
      posologia: 'Tomar 02 (dois) comprimidos (1.000 mg) juntos, por via oral, em dose única.'
    }
  },
  {
    id: 'doxiciclina-100',
    nome: 'Cloridrato de Doxiciclina',
    concentracao: '100 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Antibiótico (Tetraciclina)',
    lista: 'REMUME',
    posologiaAdulto: 'Clamídia / Linfogranuloma / Alternativa sífilis (não gestante): 100 mg VO de 12/12h por 7 dias (14–30 dias na sífilis).',
    ajusteRenalHepatico: 'Não necessita ajuste renal.',
    gestacaoLactacao: 'CONTRAINDICADO na gestação, lactação e menores de 8 anos (manchas dentárias e inibição óssea).',
    contraindicacoes: ['Gestação e lactação', 'Crianças menores de 8 anos'],
    efeitosAdversos: ['Esofagite química', 'Fotossensibilidade cutânea', 'Náuseas'],
    orientacoesPaciente: 'Tomar com um copo cheio de água e não deitar por 30 minutos para evitar queimadura no esôfago. Usar protetor solar.',
    receitaPadraoEsus: {
      quantidade: '14 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral de 12 em 12 horas, com bastante água, por 7 dias.'
    }
  },
  {
    id: 'metronidazol-250',
    nome: 'Metronidazol',
    concentracao: '250 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Antiprotozoário / Antibacteriano Anaeróbio',
    lista: 'REMUME',
    posologiaAdulto: 'Tricomoníase / Vaginose: 2 g (8 cp) VO dose única OU 500 mg (2 cp) de 12/12h por 7 dias. Giardíase: 250 mg de 8/8h por 5 dias.',
    ajusteRenalHepatico: 'Reduzir dose em 50% na insuficiência hepática grave.',
    gestacaoLactacao: 'Evitar no 1º trimestre se possível; seguro no 2º e 3º trimestres. Na lactação, suspender amamentação por 12–24h após dose única de 2 g.',
    contraindicacoes: ['Ingestão de álcool durante e até 72h após o tratamento (efeito dissulfiram)'],
    efeitosAdversos: ['Gosto metálico na boca', 'Náuseas', 'Urina escura', 'Reação tipo dissulfiram com álcool'],
    orientacoesPaciente: 'NÃO ingerir nenhuma bebida alcoólica durante o tratamento e até 3 dias após terminar.',
    receitaPadraoEsus: {
      quantidade: '28 comprimidos',
      posologia: 'Tomar 02 (dois) comprimidos (500 mg) por via oral de 12 em 12 horas por 7 dias.'
    }
  },

  // --- ENDÓCRINO / TIREOIDE ---
  {
    id: 'levotiroxina-50',
    nome: 'Levotiroxina Sódica',
    concentracao: '50 mcg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Hormônio Tireoidiano Sintético (T4)',
    lista: 'REMUME',
    posologiaAdulto: 'Hipotireoidismo franco: 1,6 mcg/kg/dia 1x/dia em jejum. Idosos ou cardiopatas: iniciar 12,5–25 mcg/dia e titular a cada 6–8 semanas pelo TSH.',
    ajusteRenalHepatico: 'Sem ajuste renal.',
    gestacaoLactacao: 'Segura e essencial na gestação (frequentemente requer aumento de 25–30% da dose ao confirmar gravidez).',
    contraindicacoes: ['Tireotoxicose não tratada', 'Insuficiência adrenal não corrigida', 'IAM recente'],
    efeitosAdversos: ['Palpitações, insônia, tremor e perda de peso se dose excessiva (hipertireoidismo iatrogênico)'],
    orientacoesPaciente: 'Tomar em jejum absoluto, apenas com água, e aguardar 30 a 60 minutos antes do café ou outros remédios (ferro, cálcio, omeprazol).',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, em jejum absoluto (aguardar 40 minutos para tomar café), uso contínuo.'
    }
  },

  // --- PARASITOSES ---
  {
    id: 'albendazol-400',
    nome: 'Albendazol',
    concentracao: '400 mg',
    forma: 'Comprimido Mastigável',
    via: 'Uso Oral',
    classe: 'Anti-helmíntico Benzimidazólico',
    lista: 'REMUME',
    posologiaAdulto: 'Ascaridíase, ancilostomíase, enterobíase: 400 mg dose única (repetir em 14 dias na enterobíase). Estrongiloidíase/Teníase: 400 mg/dia por 3 dias. Giardíase: 400 mg/dia por 5 dias.',
    ajusteRenalHepatico: 'Cautela na doença hepática.',
    gestacaoLactacao: 'CONTRAINDICADO na gestação (excluir gravidez antes de prescrever em idade fértil). Compatível na lactação.',
    contraindicacoes: ['Gestação', 'Menores de 1 ano'],
    efeitosAdversos: ['Dor abdominal leve', 'Náuseas', 'Cefaleia'],
    orientacoesPaciente: 'Tomar junto com refeição gordurosa para melhor absorção sistêmica (ou em jejum para ação intraluminal). Higienizar roupas de cama na oxiuríase.',
    receitaPadraoEsus: {
      quantidade: '02 comprimidos',
      posologia: 'Tomar 01 (um) comprimido (400 mg) por via oral em dose única, e repetir 01 (um) comprimido após 14 dias.'
    }
  },
  {
    id: 'ivermectina-6',
    nome: 'Ivermectina',
    concentracao: '6 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Antiparasitário',
    lista: 'REMUME',
    posologiaAdulto: 'Estrongiloidíase / Escabiose / Larva migrans: 200 mcg/kg em dose única (ex.: 60–79 kg = 2 cp de 6 mg; 80–99 kg = 2,5 cp; 100–119 kg = 3 cp). Repetir em 7–14 dias na escabiose.',
    ajusteRenalHepatico: 'Sem ajuste renal.',
    gestacaoLactacao: 'Evitar na gestação. Compatível na lactação após 1ª semana pós-parto.',
    contraindicacoes: ['Gestação', 'Crianças com menos de 15 kg'],
    efeitosAdversos: ['Tontura', 'Prurido transitório (reação de Mazzotti)', 'Náuseas'],
    orientacoesPaciente: 'Tomar com água em jejum. Na escabiose, tratar todos os contactantes domiciliares simultaneamente.',
    receitaPadraoEsus: {
      quantidade: '04 comprimidos',
      posologia: 'Tomar 02 (dois) comprimidos por via oral em dose única e repetir 02 (dois) comprimidos após 7 dias.'
    }
  },

  // --- ANALGÉSICOS / AINEs / RELAXANTE MUSCULAR ---
  {
    id: 'dipirona-500',
    nome: 'Dipirona Monoidratada',
    concentracao: '500 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Analgésico e Antipirético',
    lista: 'REMUME',
    posologiaAdulto: '500 a 1.000 mg de 6/6h se dor ou febre (máx. 4.000 mg/dia).',
    ajusteRenalHepatico: 'Evitar doses elevadas repetidas na insuficiência renal ou hepática grave.',
    gestacaoLactacao: 'Evitar no 1º e 3º trimestres; compatível com lactação (aguardar 48h ou usar paracetamol se possível).',
    contraindicacoes: ['Alergia a pirazolonas', 'Agranulocitose prévia', 'Porfiria hepática aguda', 'Deficiência de G6PD'],
    efeitosAdversos: ['Hipotensão (mais comum EV)', 'Reações cutâneas', 'Agranulocitose (muito rara)'],
    orientacoesPaciente: 'Usar apenas se dor ou febre, respeitando intervalo mínimo de 6 horas.',
    receitaPadraoEsus: {
      quantidade: '20 comprimidos',
      posologia: 'Tomar 01 a 02 comprimidos por via oral de 6 em 6 horas, se dor ou febre.'
    }
  },
  {
    id: 'paracetamol-500',
    nome: 'Paracetamol',
    concentracao: '500 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Analgésico e Antipirético',
    lista: 'REMUME',
    posologiaAdulto: '500 a 750 mg de 6/6h (máx. 4.000 mg/dia; máx. 2.000 mg/dia em hepatopatas ou etilistas).',
    ajusteRenalHepatico: 'Seguro na DRC. Reduzir dose máxima para 2 g/dia na hepatopatia crônica.',
    gestacaoLactacao: 'Analgésico e antitérmico de 1ª escolha na gestação e lactação.',
    contraindicacoes: ['Insuficiência hepática aguda ou grave', 'Hipersensibilidade'],
    efeitosAdversos: ['Hepatotoxicidade em superdosagem'],
    orientacoesPaciente: 'Não ultrapassar 4 gramas ao dia e conferir se outros antigripais já contêm paracetamol.',
    receitaPadraoEsus: {
      quantidade: '20 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral de 6 em 6 horas, se dor ou febre.'
    }
  },
  {
    id: 'ibuprofeno-600',
    nome: 'Ibuprofeno',
    concentracao: '600 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Anti-inflamatório Não Esteroidal (AINE)',
    lista: 'REMUME',
    posologiaAdulto: 'Lombalgia / Osteoartrite agudizada: 600 mg de 8/8h após refeições, pelo menor tempo possível (3 a 5 dias).',
    ajusteRenalHepatico: 'CONTRAINDICADO na DRC (TFG menor que 60 mL/min), IC descompensada e cirrose.',
    gestacaoLactacao: 'Contraindicado na gestação (especialmente 3º trimestre — fechamento precoce do ducto arterioso). Compatível com lactação.',
    contraindicacoes: ['Úlcera péptica / HDA prévia', 'DRC', 'Hipertensão não controlada', 'Insuficiência cardíaca', 'Gestação', 'Suspeita de dengue'],
    efeitosAdversos: ['Gastrite/úlcera péptica', 'Injúria renal aguda', 'Retenção hídrica e elevação da PA'],
    orientacoesPaciente: 'Tomar sempre após refeição e por poucos dias. Nunca associar com outro anti-inflamatório.',
    receitaPadraoEsus: {
      quantidade: '15 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral de 8 em 8 horas, após as refeições, se dor forte, por até 5 dias.'
    }
  },
  {
    id: 'ciclobenzaprina-5',
    nome: 'Cloridrato de Ciclobenzaprina',
    concentracao: '5 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Relaxante Muscular de Ação Central',
    lista: 'RENAME',
    posologiaAdulto: 'Lombalgia aguda com contratura: 5 a 10 mg 1x/dia à noite por até 7 dias.',
    ajusteRenalHepatico: 'Evitar na insuficiência hepática moderada a grave.',
    gestacaoLactacao: 'Evitar no 1º trimestre e na lactação.',
    contraindicacoes: ['Uso de IMAO nos últimos 14 dias', 'Arritmias cardíacas / BAV', 'Hipertireoidismo', 'Glaucoma de ângulo fechado', 'Idosos frágeis (risco de queda/delirium)'],
    efeitosAdversos: ['Sonolência intensa', 'Boca seca', 'Tontura', 'Constipação'],
    orientacoesPaciente: 'Causa sonolência; tomar à noite e não dirigir ou operar máquinas após o uso.',
    receitaPadraoEsus: {
      quantidade: '07 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, à noite antes de dormir, por até 7 dias.'
    }
  },

  // --- ANTICOAGULANTES / ANTIARRÍTMICOS ---
  {
    id: 'varfarina-5',
    nome: 'Varfarina Sódica',
    concentracao: '5 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Anticoagulante Oral (Antagonista da Vitamina K)',
    lista: 'REMUME',
    posologiaAdulto: 'Iniciar 5 mg/dia (2,5 mg/dia em idosos/frágeis) e ajustar dose semanal conforme RNI (meta 2,0–3,0 na FA não valvar).',
    ajusteRenalHepatico: 'Preferível aos DOACs na DRC avançada (TFG menor que 15–30 mL/min) e obrigatório na FA valvar (estenose mitral moderada/grave ou prótese mecânica).',
    gestacaoLactacao: 'Teratogênica no 1º trimestre; compatível com lactação.',
    contraindicacoes: ['Sangramento ativo grave', 'Gestação (1º trimestre)', 'HAS grave não controlada', 'Baixa adesão ao controle de RNI'],
    efeitosAdversos: ['Sangramentos (epistaxe, gengivorragia, melena, hematúria)', 'Necrose cutânea (rara)'],
    orientacoesPaciente: 'Manter dieta constante em folhas verde-escuras (não precisa proibir, apenas evitar grandes variações), não usar AINEs e realizar RNI nas datas agendadas.',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido (5 mg) por via oral, 1 vez ao dia, às 18h, ajustando conforme controle de RNI, uso contínuo.'
    }
  },
  {
    id: 'rivaroxabana-20',
    nome: 'Rivaroxabana',
    concentracao: '20 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Anticoagulante Oral Direto (Inibidor do Fator Xa)',
    lista: 'RENAME',
    posologiaAdulto: 'FA não valvar (TFG maior ou igual a 50 mL/min): 20 mg 1x/dia JUNTO COM O JANTAR. TFG 15–49 mL/min: 15 mg 1x/dia com alimento.',
    ajusteRenalHepatico: 'TFG 15–49 mL/min: reduzir para 15 mg/dia. Contraindicada se TFG menor que 15 mL/min ou hepatopatia Child-Pugh B/C.',
    gestacaoLactacao: 'Contraindicada na gestação e lactação.',
    contraindicacoes: ['Prótese valvar mecânica ou estenose mitral moderada/grave', 'TFG menor que 15 mL/min', 'Sangramento ativo'],
    efeitosAdversos: ['Hemorragia gastrointestinal', 'Epistaxe', 'Menorragia'],
    orientacoesPaciente: 'Tomar obrigatoriamente junto com uma refeição (almoço ou jantar) para absorção adequada. Não exige exame de RNI.',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, junto com o jantar, uso contínuo.'
    }
  },
  {
    id: 'amiodarona-200',
    nome: 'Cloridrato de Amiodarona',
    concentracao: '200 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Antiarrítmico Classe III',
    lista: 'REMUME',
    posologiaAdulto: 'Manutenção ambulatorial: 100 a 200 mg 1x/dia (após impregnação).',
    ajusteRenalHepatico: 'Sem ajuste renal. Monitorar função tireoidiana, hepática e pulmonar a cada 6 meses.',
    gestacaoLactacao: 'Contraindicado na gestação e lactação (risco de hipotireoidismo fetal).',
    contraindicacoes: ['Bradicardia sinusal grave', 'BAV 2º/3º grau sem marcapasso', 'Disfunção tireoidiana não controlada'],
    efeitosAdversos: ['Hipo ou hipertireoidismo', 'Microdepósitos corneanos', 'Fotossensibilidade azul-acinzentada', 'Fibrose pulmonar'],
    orientacoesPaciente: 'Usar protetor solar diariamente e realizar exames periódicos de tireoide e fígado.',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, após o almoço, uso contínuo.'
    }
  },

  // --- SAÚDE MENTAL / SNC ---
  {
    id: 'fluoxetina-20',
    nome: 'Cloridrato de Fluoxetina',
    concentracao: '20 mg',
    forma: 'Cápsula / Comprimido',
    via: 'Uso Oral',
    classe: 'Antidepressivo (ISRS)',
    lista: 'REMUME',
    posologiaAdulto: 'Depressão / Ansiedade: iniciar 20 mg 1x/dia pela manhã; reavaliar resposta plena em 4–6 semanas (máx. 60 mg/dia).',
    ajusteRenalHepatico: 'Espaçar para dias alternados na insuficiência hepática.',
    gestacaoLactacao: 'Pode ser usada na gestação se benefício superar risco (sertralina costuma ser preferida na lactação pela meia-vida longa da fluoxetina).',
    contraindicacoes: ['Uso de IMAO nos últimos 14 dias', 'Associação com linezolida ou pimozida'],
    efeitosAdversos: ['Náuseas iniciais', 'Insônia ou agitação', 'Disfunção sexual', 'Cefaleia'],
    orientacoesPaciente: 'O efeito terapêutico pleno leva de 3 a 6 semanas; não interromper nas primeiras semanas se houver leve desconforto gástrico.',
    receitaPadraoEsus: {
      quantidade: '30 cápsulas',
      posologia: 'Tomar 01 (uma) cápsula por via oral, 1 vez ao dia, pela manhã após o café, uso contínuo.'
    }
  },
  {
    id: 'sertralina-50',
    nome: 'Cloridrato de Sertralina',
    concentracao: '50 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Antidepressivo (ISRS)',
    lista: 'RENAME',
    posologiaAdulto: 'Iniciar 25–50 mg 1x/dia pela manhã; titular a cada 2–4 semanas até 100–200 mg/dia conforme resposta.',
    ajusteRenalHepatico: 'Sem ajuste renal. Reduzir dose na hepatopatia.',
    gestacaoLactacao: 'ISRS de 1ª escolha na lactação e na gestação (baixa passagem pelo leite materno e menor potencial de interações).',
    contraindicacoes: ['Uso recente de IMAO'],
    efeitosAdversos: ['Fezes amolecidas', 'Náuseas', 'Insônia ou sonolência', 'Disfunção sexual'],
    orientacoesPaciente: 'Tomar sempre no mesmo horário com alimento. Não suspender abruptamente para evitar sintomas de descontinuação.',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, pela manhã, uso contínuo.'
    }
  },
  {
    id: 'amitriptilina-25',
    nome: 'Cloridrato de Amitriptilina',
    concentracao: '25 mg',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Antidepressivo Tricíclico (ADT)',
    lista: 'REMUME',
    posologiaAdulto: 'Dor neuropática / Profilaxia migrânea: 12,5 a 50 mg à noite. Depressão: 50 a 150 mg/dia.',
    ajusteRenalHepatico: 'Iniciar com doses baixas na hepatopatia.',
    gestacaoLactacao: 'Evitar no 1º trimestre; compatível com lactação em doses baixas.',
    contraindicacoes: ['IAM recente', 'Arritmias / bloqueios de condução', 'Glaucoma de ângulo fechado', 'Retenção urinária / HPB grave', 'Idosos frágeis (Critérios de Beers)'],
    efeitosAdversos: ['Sonolência', 'Boca seca', 'Constipação', 'Hipotensão postural', 'Ganho de peso'],
    orientacoesPaciente: 'Tomar 1 a 2 horas antes de dormir devido à sonolência.',
    receitaPadraoEsus: {
      quantidade: '30 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral, 1 vez ao dia, à noite antes de dormir, uso contínuo.'
    }
  },

  // --- SUPLEMENTOS ---
  {
    id: 'sulfato-ferroso-40',
    nome: 'Sulfato Ferroso',
    concentracao: '40 mg de Ferro Elementar',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Antianêmico / Suplemento Mineral',
    lista: 'REMUME',
    posologiaAdulto: 'Profilaxia pré-natal: 40 mg Fe elementar/dia. Tratamento anemia ferropriva: 120 a 200 mg Fe elementar/dia (ou em dias alternados para melhor absorção e menor intolerância).',
    ajusteRenalHepatico: 'Sem ajuste específico.',
    gestacaoLactacao: 'Indicado rotineiramente no pré-natal.',
    contraindicacoes: ['Hemocromatose', 'Anemias não ferroprivas (talassemia, anemia megaloblástica)'],
    efeitosAdversos: ['Fezes escurecidas (benigno)', 'Constipação ou diarreia', 'Epigastralgia'],
    orientacoesPaciente: 'Tomar 30 min antes do almoço com suco cítrico (laranja/limão). Evitar café, chá ou leite perto da tomada.',
    receitaPadraoEsus: {
      quantidade: '60 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral antes do almoço e 01 (um) antes do jantar, com suco cítrico, por 90 dias.'
    }
  },
  {
    id: 'carbonato-calcio-500',
    nome: 'Carbonato de Cálcio',
    concentracao: '500 mg de Cálcio Elementar (1.250 mg)',
    forma: 'Comprimido',
    via: 'Uso Oral',
    classe: 'Suplemento Mineral / Profilaxia Pré-Eclâmpsia',
    lista: 'REMUME',
    posologiaAdulto: 'Profilaxia pré-eclâmpsia (gestantes de alto risco): 1.000 a 1.500 mg de Ca elementar/dia divididos em 2–3 tomadas.',
    ajusteRenalHepatico: 'Monitorar calcemia na DRC.',
    gestacaoLactacao: 'Recomendado pelo MS na prevenção de pré-eclâmpsia a partir de 12–20 semanas.',
    contraindicacoes: ['Hipercalcemia', 'Litíase renal cálcica ativa'],
    efeitosAdversos: ['Constipação', 'Flatulência'],
    orientacoesPaciente: 'Tomar junto às refeições e com intervalo mínimo de 2 horas do sulfato ferroso ou levotiroxina.',
    receitaPadraoEsus: {
      quantidade: '60 comprimidos',
      posologia: 'Tomar 01 (um) comprimido por via oral após o café da manhã e 01 (um) após o jantar (longe do ferro).'
    }
  }
];

export function getMedicamentoById(id) {
  return BULARIO_UBS.find((med) => med.id === id) || null;
}