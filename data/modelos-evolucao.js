/**
 * data/modelos-evolucao.js
 * Guia de redação do prontuário para o ciclo clínico (internato): modelos com EXEMPLO PREENCHIDO,
 * dicas e erros comuns e banco de exemplos de encaminhamento SISREG (v3.1.0 - Sessão 12)
 * Os pacientes dos exemplos são fictícios.
 */

export const DICAS_GERAIS_EVOLUCAO = {
  principios: [
    'Escreva para outro profissional ler daqui a meses: data, hora, identificação e assinatura legível (nome, carimbo ou número de registro).',
    'Seja objetivo e cronológico. Registre o que foi observado ou medido, não só conclusões ("PA 150x95 mmHg", e não "hipertenso descompensado").',
    'Separe fato (S e O) de interpretação (A) e de conduta (P). Cada problema da avaliação deve ter uma conduta no plano.',
    'Nunca preencha dados normais em segmentos que não foram fisicamente examinados presencialmente.',
    'Registre também o negativo relevante ("nega dor torácica, dispneia, síncope"): documenta o raciocínio e protege o paciente.',
    'Não rasure. Para corrigir, risque com uma linha única, escreva "digo" ou "corrigindo" e assine.',
    'Use só abreviaturas padronizadas na instituição. Evite as ambíguas (U para unidade, QD/QOD, "mcg" escrito como µg, zeros à direita como 5,0 mg).',
    'Estudante do internato: confirme com o preceptor se a evolução precisa de contra-assinatura e como a sua instituição quer o registro.'
  ],
  soap: [
    ['S — Subjetivo', 'O que o paciente refere: queixa principal nas palavras dele, evolução desde a última avaliação, sintomas novos, adesão, efeitos de medicamentos.'],
    ['O — Objetivo', 'Sinais vitais efetivamente aferidos, exame físico direcionado real e achados de exames complementares (laboratório, imagem, ECG).'],
    ['A — Avaliação', 'Lista de problemas com raciocínio: diagnóstico principal e diferenciais, gravidade, resposta ao tratamento (melhora, estável, piora).'],
    ['P — Plano', 'Condutas numeradas por problema: exames, medicamentos (nome, apresentação, via, dose, intervalo e duração), dieta, cuidados, orientações, encaminhamentos e retorno.']
  ],
  erros: [
    'Copiar e colar a evolução do dia anterior sem reexaminar o paciente.',
    'Escrever "sem queixas" ou "bom estado geral" sem exame físico que sustente.',
    'Preencher sinais vitais ou dados de ausculta normais simulados quando não foram aferidos.',
    'Plano genérico ("manter conduta") sem especificar medicamentos e doses.',
    'Duplicar prescrições no plano quando já existe receita médica ou prescritor emitido.',
    'Esquecer alergias, peso e função renal ao prescrever.',
    'Não registrar a conversa com o paciente e a família, as orientações e o consentimento.',
    'Linguagem pejorativa ou julgamentos ("paciente poliqueixoso", "não colabora"): descreva o fato objetivo.'
  ],
  abreviaturas: [
    ['BEG, REG, MEG', 'Bom, regular, mau estado geral'],
    ['LOTE', 'Lúcido, orientado no tempo e no espaço'],
    ['AAA', 'Acianótico, anictérico, afebril'],
    ['ACV / AR / ABD', 'Aparelho cardiovascular, respiratório, abdome'],
    ['RCR 2T BNF', 'Ritmo cardíaco regular em 2 tempos, bulhas normofonéticas'],
    ['MV+ s/ RA', 'Murmúrio vesicular presente sem ruídos adventícios'],
    ['RHA+', 'Ruídos hidroaéreos presentes'],
    ['MMII', 'Membros inferiores'],
    ['DU / DC', 'Débito urinário / dados de comunicação (conforme serviço)'],
    ['HDA / HPP / HF / HS', 'História da doença atual, patológica pregressa, familiar, social'],
    ['ISDA', 'Interrogatório sobre diversos aparelhos'],
    ['POI / PO', 'Pós-operatório imediato / pós-operatório (D1, D2...)']
  ]
};

export const MODELOS_INTERNATO = [
  {
    id: 'admissao-hospitalar',
    titulo: 'Admissão hospitalar: anamnese e exame físico completos',
    categoria: 'Enfermaria',
    quando: 'Primeiro contato com o paciente internado ou atendido no pronto atendimento. É a base de todo o raciocínio.',
    dicas: [
      'A HDA conta a história da queixa em ordem cronológica: início, localização, caráter, intensidade, fatores de melhora e piora, sintomas associados e tratamentos já feitos.',
      'Nunca pule medicamentos em uso (nome, dose, adesão), alergias, tabagismo, etilismo e vacinas: mudam a conduta.',
      'No exame físico, descreva por sistemas e registre também o normal relevante.',
      'Finalize com hipóteses diagnósticas em ordem de probabilidade e a conduta inicial.'
    ],
    modelo: `IDENTIFICAÇÃO: Nome, idade, sexo, profissão, procedência, data e hora do atendimento.
QUEIXA PRINCIPAL (QP): [nas palavras do paciente] há [tempo].
HDA: [início, evolução, características, fatores de melhora/piora, sintomas associados, tratamentos prévios].
ISDA: [sintomas por sistemas: geral, cardiovascular, respiratório, digestivo, urinário, neurológico, osteomuscular, pele].
ANTECEDENTES PESSOAIS: [doenças crônicas, cirurgias, internações, alergias, medicamentos em uso, vacinas].
ANTECEDENTES FAMILIARES: [doenças relevantes em parentes de 1º grau].
HÁBITOS E CONDIÇÕES DE VIDA: [tabagismo (maços-ano), etilismo, drogas, atividade física, ocupação, moradia].
EXAME FÍSICO: Estado geral, sinais vitais, antropometria; cabeça e pescoço; ACV; AR; ABD; MMII; neurológico; pele.
HIPÓTESES DIAGNÓSTICAS: 1) ... 2) ...
CONDUTA: [exames, tratamento inicial, dieta, monitorização, acompanhantes e orientações].`,
    exemplo: `ADMISSÃO — 05/12/2026, 14:30
IDENTIFICAÇÃO: J.S., 67 anos, masculino, aposentado (ex-pedreiro), procedente de zona urbana.
QP: "Falta de ar e tosse com catarro" há 4 dias.
HDA: Paciente com DPOC conhecida, refere tosse produtiva com expectoração amarelo-esverdeada há 4 dias, associada a piora progressiva da dispneia (hoje ao falar), sibilância e febre aferida de 38,2 °C ontem. Aumento do uso de salbutamol de resgate (6 vezes ao dia). Nega dor torácica, hemoptise, edema de membros ou ortopneia nova. Sem melhora com prednisona 40 mg iniciada há 2 dias por conta própria.
ISDA: Nega náuseas, vômitos, diarreia, disúria ou alteração neurológica.
AP: DPOC (VEF₁ 42% há 1 ano), HAS, tabagismo. Sem cirurgias. Uma internação por exacerbação (2025). Alergias: nega. Medicações: tiotrópio 1×/dia, formoterol/budesonida 2×/dia, anlodipino 5 mg/dia, salbutamol de resgate. Vacinas: influenza 2026 sim; pneumococo desconhecida.
AF: Pai faleceu de IAM aos 60 anos.
Hábitos: tabagista, 45 maços-ano, ativo; nega etilismo.
EXAME FÍSICO: REG, corado, hidratado, acianótico, afebril (Tax 37,6 °C), taquipneico (FR 28 irpm) com uso de musculatura acessória, fala frases curtas. PA 148x86 mmHg, FC 104 bpm, SpO₂ 86% em ar ambiente (92% com cateter de O₂ 2 L/min).
ACV: RCR 2T, BNF, sem sopros. AR: tórax em tonel, MV reduzido difusamente, sibilos expiratórios bilaterais e estertores grossos em base direita. ABD: plano, flácido, indolor, RHA+. MMII: sem edema, panturrilhas livres.
HIPÓTESES: 1) Exacerbação aguda de DPOC com provável infecção respiratória (Anthonisen 3/3); 2) Pneumonia comunitária em base direita a excluir; 3) Insuficiência respiratória hipoxêmica.
CONDUTA: Internação em enfermaria com O₂ para SpO₂ 88–92%; broncodilatadores inalatórios (SABA + ipratrópio); corticoide sistêmico por 5 dias; antibioticoterapia empírica; radiografia de tórax, gasometria arterial, hemograma, PCR, ureia, creatinina, eletrólitos; monitorização contínua; profilaxia de TEV; vacinação a revisar; aconselhamento para cessação do tabagismo. Paciente e filha orientados e de acordo.`
  },
  {
    id: 'evolucao-enfermaria',
    titulo: 'Evolução diária de enfermaria (SOAP)',
    categoria: 'Enfermaria',
    quando: 'Todos os dias, por problema, com atenção ao que mudou desde ontem.',
    dicas: [
      'Comece pelo dia de internação e dia de antibiótico (D3 de ceftriaxona): ajuda a pensar em duração e escalonamento.',
      'Em "Objetivo" inclua balanço hídrico, diurese, glicemias, exames novos e a comparação com o dia anterior.',
      'Em "Avaliação" diga claramente: melhor, igual ou pior, e por quê.',
      'Planeje a alta desde o início: critérios, receita, retorno e orientações.'
    ],
    modelo: `EVOLUÇÃO — [data, hora] — D[_] de internação | D[_] de [antibiótico/tratamento]
S: [queixas das últimas 24 h, sono, dor, apetite, evacuações, diurese, sintomas novos].
O: Sinais vitais: PA, FC, FR, Tax, SpO₂ (em ar ambiente ou O₂). Exame físico dirigido. Balanço hídrico. Exames: [novos resultados].
A: [Problema 1] — [melhora / estável / piora], [raciocínio]. [Problema 2] ...
P: 1. [Medicamentos mantidos/ajustados]  2. [Exames]  3. [Dieta, mobilização]  4. [Previsão de alta e orientações].`,
    exemplo: `EVOLUÇÃO — 08/12/2026, 08:00 — D4 de internação | D4 de ceftriaxona + azitromicina
S: Refere melhora da dispneia e da tosse, que agora é menos produtiva. Dormiu bem, sem febre desde ontem. Aceita a dieta. Diurese presente, evacuou ontem. Nega dor torácica.
O: PA 132x80 mmHg, FC 82 bpm, FR 20 irpm, Tax 36,5 °C, SpO₂ 94% em ar ambiente (sem O₂ desde ontem à noite). REG, corado, hidratado, eupneico, fala frases completas. AR: MV presente, sibilos raros, estertores discretos em base direita. ACV: RCR 2T BNF. MMII: sem edema. Balanço hídrico das 24 h: +250 mL. Exames de hoje: Leucócitos 9.800 (sem desvio; eram 16.400), PCR 38 mg/L (eram 142), creatinina 0,9 mg/dL.
A: 1) Exacerbação de DPOC com pneumonia em base direita — evolução favorável, sem insuficiência respiratória. 2) HAS — controlada. 3) Tabagismo — em aconselhamento.
P: 1. Manter ceftriaxona e azitromicina (completar 5 dias de azitromicina e definir 7 dias no total de ceftriaxona). 2. Prednisona oral, último dia amanhã. 3. Broncodilatadores inalatórios por espaçador a cada 6 horas; retomar tiotrópio e formoterol/budesonida para a alta. 4. Fisioterapia respiratória e deambulação. 5. Previsão de alta em 24–48 h se mantiver SpO₂ ≥ 92% em ar ambiente. 6. Orientado sobre sinais de alarme e cessação do tabagismo; revisar vacinas (pneumocócica).`
  },
  {
    id: 'ps-dor-toracica',
    titulo: 'Pronto-socorro: dor torácica',
    categoria: 'Emergência',
    quando: 'Atendimento de emergência em que tempo e objetividade importam. Documente o raciocínio e as decisões.',
    dicas: [
      'Anote o horário de início da dor, o horário da chegada e o do ECG (meta: ECG em até 10 minutos).',
      'Descreva a dor com as 7 características (localização, qualidade, intensidade, irradiação, duração, fatores desencadeantes e associados).',
      'Documente os diagnósticos de maior risco que você considerou e excluiu (SCA, dissecção de aorta, TEP, pneumotórax, pericardite).',
      'Registre reavaliações: horário, estado clínico e resultado dos exames seriados (troponina).'
    ],
    modelo: `PRONTO-SOCORRO — [data, hora de chegada]
QP: [dor torácica] há [tempo], início às [hora].
HDA: [dor: localização, caráter, intensidade (0–10), irradiação, duração, desencadeantes, alívio, sintomas associados: dispneia, sudorese, náuseas, síncope].
Fatores de risco: [HAS, DM, dislipidemia, tabagismo, história familiar, uso de drogas, cirurgia/imobilização recente].
EXAME: sinais vitais (PA nos dois braços), ACV, AR, pulsos, sinais de TVP.
EXAMES: ECG às [hora]: [achados]. Troponina [0 h / 3 h]. Radiografia de tórax. Outros.
IMPRESSÃO: [hipótese principal e diferenciais excluídos/pendentes].
CONDUTA: [medicamentos, monitorização, encaminhamento, reavaliação].`,
    exemplo: `PRONTO-SOCORRO — 05/12/2026, 21:10
QP: Dor no peito há 2 horas, início às 19:00 em repouso.
HDA: Homem, 58 anos, refere dor retroesternal opressiva, intensidade 8/10, irradiada para o braço esquerdo e mandíbula, com duração contínua de 2 horas, associada a sudorese fria e náuseas. Sem alívio com repouso. Nega dispneia, síncope, dor pleurítica ou dor dorsal rasgante. Nega uso de cocaína.
Fatores de risco: HAS e diabetes tipo 2 em uso de losartana e metformina; tabagista (30 maços-ano); pai com IAM aos 55 anos.
EXAME: REG, sudoreico, afebril. PA 160x96 mmHg (braço direito) e 156x94 mmHg (esquerdo), FC 96 bpm, FR 20 irpm, SpO₂ 96% em ar ambiente. ACV: RCR 2T BNF, sem sopros. AR: MV+ bilateral, sem ruídos. Pulsos simétricos. MMII sem edema, panturrilhas livres.
EXAMES: ECG às 21:15 (5 min após a chegada): supradesnivelamento de ST de 2 mm em V2–V5. Troponina de 0 h: 0,45 ng/mL (referência < 0,04). Radiografia de tórax sem alargamento de mediastino.
IMPRESSÃO: Infarto agudo do miocárdio com supradesnivelamento do ST de parede anterior, Killip I. Dissecção de aorta improvável (PA simétrica, sem dor dorsal, mediastino normal). TEP improvável.
CONDUTA: Ativado protocolo de IAM com supra. AAS e segundo antiagregante, anticoagulação, analgesia e O₂ apenas se SpO₂ < 90%. Contato imediato com a hemodinâmica para angioplastia primária (porta-balão em até 90 min). Monitorização contínua e acesso venoso. Paciente e família informados e de acordo.`
  },
  {
    id: 'pediatria-febre',
    titulo: 'Pediatria: criança com febre e quadro respiratório',
    categoria: 'Pediatria',
    quando: 'Atendimento ambulatorial ou de pronto atendimento pediátrico.',
    dicas: [
      'Sempre registre idade (em meses se < 2 anos), peso, vacinas e quem acompanha a criança.',
      'Aferir os sinais de gravidade: estado geral, hidratação, frequência respiratória para a idade, tiragem, SpO₂, tempo de enchimento capilar.',
      'Descreva a alimentação e a diurese: são indicadores da gravidade.',
      'O plano deve conter os sinais de alarme que os responsáveis devem reconhecer e o horário do retorno.'
    ],
    modelo: `PEDIATRIA — [data]
Identificação: [iniciais], [idade], peso [kg]; acompanhante: [mãe/pai/outro]. Vacinas: [em dia / atrasadas].
Queixa e HDA: [febre há __ dias (máxima __ °C), tosse, coriza, aceitação alimentar, vômitos, diarreia, diurese, comportamento].
Antecedentes: [prematuridade, comorbidades, internações, creche, contactantes doentes, medicamentos em uso].
Exame físico: estado geral, hidratação, SSVV (FC, FR, Tax, SpO₂), orofaringe, otoscopia, AR (tiragem, sibilos, estertores), ACV, ABD, pele.
Impressão: [diagnóstico e gravidade].
Conduta e orientações: [medicamentos com dose por kg, hidratação, retorno, sinais de alarme].`,
    exemplo: `PEDIATRIA — 05/12/2026
Identificação: L.A.S., 3 anos, 14 kg; acompanhada da mãe. Vacinas em dia para a idade.
HDA: Febre de até 38,9 °C há 2 dias, com tosse produtiva e coriza. Aceitando bem líquidos, menos sólidos. Sem vômitos ou diarreia. Diurese normal (3 fraldas/dia). Fez dipirona em casa com boa resposta. Frequenta creche; colega com sintomas semelhantes.
Antecedentes: Sem comorbidades, sem internações. Nega uso de outros medicamentos.
Exame físico: BEG, ativa, reativa, corada, hidratada, acianótica. Tax 38,1 °C, FC 120 bpm, FR 30 irpm, SpO₂ 98% em ar ambiente. Orofaringe hiperemiada sem exsudato; otoscopia sem alterações. AR: MV+ bilateral, sem tiragem, estertores finos esparsos, sem sibilos. ACV: RCR 2T BNF. ABD: flácido, indolor. Pele sem exantema; enchimento capilar < 2 s.
Impressão: Infecção de vias aéreas superiores de provável etiologia viral, sem sinais de gravidade.
Conduta e orientações: Antitérmico se febre ou desconforto (dose por peso: 14 kg); hidratação oral frequente; lavagem nasal com soro fisiológico; sem antibiótico por ora. Orientada a procurar o serviço se: dificuldade para respirar ou respiração rápida, recusa de líquidos, vômitos persistentes, prostração, febre por mais de 3 dias. Retorno em 48 h para reavaliação ou antes se piora.`
  },
  {
    id: 'pos-operatorio',
    titulo: 'Pós-operatório (POI e evolução)',
    categoria: 'Cirurgia',
    quando: 'Primeiro dia após o procedimento e seguimento diário na enfermaria cirúrgica.',
    dicas: [
      'Identifique o procedimento e o dia do pós-operatório (POI, PO1, PO2).',
      'Investigue sempre: dor (escala), náuseas, eliminação de flatos e fezes, diurese, febre, mobilização.',
      'Exame do abdome e da ferida operatória: curativo, secreção, hiperemia, drenos (volume e aspecto).',
      'Sinais de alerta de complicação: febre persistente, taquicardia, dor desproporcional, distensão, sangramento, oligúria.'
    ],
    modelo: `PÓS-OPERATÓRIO — PO[_] de [procedimento] — [data]
S: [dor (0–10), náuseas/vômitos, flatos/evacuação, diurese, febre, mobilização, aceitação da dieta].
O: SSVV; estado geral; ABD (distensão, dor, RHA); ferida operatória (curativo, secreção, hiperemia); drenos (débito/aspecto); diurese; exames.
A: [evolução esperada ou complicação suspeita].
P: [analgesia, antibiótico, dieta, deambulação, profilaxia de TEV, curativo, alta e retorno].`,
    exemplo: `PÓS-OPERATÓRIO — PO1 de colecistectomia videolaparoscópica — 06/12/2026
S: Refere dor leve em incisões (3/10), controlada com analgesia. Sem náuseas ou vômitos. Eliminou flatos, ainda sem evacuar. Diurese espontânea. Aceitou dieta líquida e deambulou até o banheiro.
O: BEG, corado, hidratado, afebril (36,8 °C). PA 124x76 mmHg, FC 78 bpm, FR 16 irpm, SpO₂ 97% em ar ambiente. ABD: plano, flácido, discretamente doloroso à palpação profunda em hipocôndrio direito, sem sinais de peritonite, RHA+. Feridas operatórias com curativos secos e limpos, sem sangramento nem secreção. Diurese 1.200 mL/24 h. Hb 12,8 g/dL (pré-operatório 13,1).
A: PO1 de colecistectomia por colelitíase sintomática, evolução favorável, sem sinais de complicação.
P: 1. Progredir dieta para pastosa e depois geral conforme tolerância. 2. Manter analgesia e antiemético se necessário. 3. Deambulação precoce e profilaxia de TEV até a alta. 4. Curativo seco por 48 h. 5. Previsão de alta hoje à tarde, com orientações: sinais de alarme (febre, dor intensa, vômitos, icterícia, secreção na ferida) e retorno ambulatorial em 7–10 dias.`
  },
  {
    id: 'exame-psiquico',
    titulo: 'Psiquiatria: exame do estado mental (exame psíquico)',
    categoria: 'Saúde mental',
    quando: 'Em toda avaliação psiquiátrica, e como parte do exame neurológico quando há queixa cognitiva ou comportamental.',
    dicas: [
      'Descreva o que observa (aparência, atitude, discurso) antes de interpretar.',
      'Avalie sempre o risco: ideação suicida (plano, meios, intenção), agressividade e capacidade de autocuidado.',
      'Use termos descritivos: "humor deprimido, afeto constrito" em vez de "triste".',
      'Investigue causas orgânicas e substâncias antes de fechar um diagnóstico psiquiátrico.'
    ],
    modelo: `EXAME PSÍQUICO — [data]
Aparência e comportamento: [higiene, vestimenta, psicomotricidade, atitude diante do entrevistador].
Consciência e orientação: [vigil, orientado em tempo, espaço e pessoa].
Atenção e memória: [atenção, memória imediata/recente/remota].
Linguagem e discurso: [fluência, velocidade, coerência].
Humor e afeto: [humor referido; afeto observado: modulado, constrito, embotado, lábil].
Pensamento: [curso, forma e conteúdo: ideias delirantes, obsessões, ideação suicida/homicida].
Sensopercepção: [alucinações, ilusões].
Juízo crítico e insight: [preservado / comprometido].
Avaliação de risco e hipótese diagnóstica: [...]  Conduta: [...]`,
    exemplo: `EXAME PSÍQUICO — 05/12/2026
Aparência e comportamento: Mulher de 34 anos, trajes adequados e asseada, porém com aparência cansada. Psicomotricidade lentificada, contato visual escasso, atitude colaborativa.
Consciência e orientação: Vigil, orientada em tempo, espaço e pessoa.
Atenção e memória: Hipoprosexia leve (dificuldade de manter foco); memória imediata, recente e remota preservadas.
Linguagem e discurso: Fluente, baixo tom de voz, discurso lentificado e pobre em conteúdo, coerente.
Humor e afeto: Refere "tristeza e vazio há 2 meses". Humor deprimido, afeto constrito, hipomodulado.
Pensamento: Curso normal; conteúdo com ideias de menos-valia e culpa. Refere pensamentos de que "seria melhor não acordar", sem plano estruturado, sem tentativas prévias, sem acesso a meios letais. Nega ideação homicida. Sem delírios.
Sensopercepção: Nega alucinações; sem alterações observáveis.
Juízo crítico e insight: Juízo preservado; insight presente (reconhece estar doente e deseja tratamento).
Avaliação de risco: Risco de suicídio baixo a moderado (ideação passiva, sem plano), com fatores de proteção (família, vínculo com a unidade, busca ativa de ajuda).
Hipótese: Episódio depressivo moderado (CID-10 F32.1); investigar hipotireoidismo e anemia (TSH, hemograma).
Conduta: Iniciar antidepressivo (ISRS) e psicoterapia; plano de segurança conversado; retorno em 1 semana; contato imediato se piora; apoio familiar acionado.`
  },
  {
    id: 'passagem-plantao',
    titulo: 'Passagem de plantão (I-PASS e SBAR)',
    categoria: 'Segurança do paciente',
    quando: 'Ao transferir o cuidado de um paciente para outra equipe ou outro turno.',
    dicas: [
      'Falhas de comunicação estão entre as principais causas de eventos adversos: use um roteiro padronizado.',
      'I-PASS: Illness severity (gravidade), Patient summary, Action list (o que fazer), Situation awareness (o que pode acontecer), Synthesis (confirmação).',
      'SBAR: Situação, Background (história), Avaliação, Recomendação (o que você quer que seja feito).',
      'Quem recebe repete os pontos críticos e pergunta o que não entendeu (closed-loop).'
    ],
    modelo: `I-PASS — [leito, paciente]
I (Gravidade): [estável / em observação / instável].
P (Resumo): [idade, problema principal, história relevante, dia de internação, antibiótico, alergias].
A (Ações): [o que deve ser feito no plantão: exames, ajustes, reavaliações com horário].
S (Situação): [o que pode acontecer e o que fazer: se PAM < 65, se SpO₂ < 90%, se febre...].
S (Síntese): [quem recebe repete os pontos principais].`,
    exemplo: `I-PASS — Leito 12
I: Em observação (estável, mas pode piorar).
P: J.S., 67 anos, DPOC, internado há 4 dias por exacerbação com pneumonia em base direita; D4 de ceftriaxona e azitromicina, em ar ambiente desde ontem. Alergia: nega. Clearance de creatinina normal.
A: 1) Coletar gasometria venosa às 22:00 se piorar a dispneia. 2) Reavaliar SpO₂ às 20:00 e às 02:00. 3) Dar a última dose de prednisona amanhã às 08:00. 4) Orientar alta provável amanhã e confirmar receita de inalatórios.
S: Se SpO₂ < 90% ou FR > 28: reiniciar O₂ a 2 L/min, nebulização e chamar o plantonista; se febre ≥ 38,5 °C, colher hemoculturas e avisar. Se o paciente pedir para sair do hospital, chamar a equipe e explicar os riscos.
S (síntese): "Entendido: gasometria às 22:00 se piorar, SpO₂ às 20:00 e 02:00, prednisona amanhã às 08:00, atenção ao risco de insuficiência respiratória."`
  }
];

export const EXEMPLOS_ENCAMINHAMENTO = {
  'sisreg-cardio': `ENCAMINHAMENTO PARA CARDIOLOGIA ADULTO
Motivo / hipótese diagnóstica: Hipertensão arterial resistente com lesão de órgão-alvo.
Quadro clínico e exame físico: Homem, 58 anos, com HAS há 12 anos e diabetes tipo 2, sem controle pressórico apesar de 3 anti-hipertensivos em doses plenas há mais de 6 meses, com boa adesão confirmada (retirada regular na farmácia). Refere cefaleia ocasional; nega dor torácica, dispneia ou síncope. PA 168x102 mmHg (média de 3 aferições, confirmada por MRPA), FC 78 bpm, ritmo regular. AP: MV+ sem ruídos; AC: 2T BNF sem sopros; edema de MMII ausente.
Terapêutica em uso: Losartana 50 mg 12/12 h, hidroclorotiazida 25 mg/dia, anlodipino 10 mg/dia, sinvastatina 20 mg/dia, metformina 850 mg 12/12 h.
Exames anexos: ECG (02/12/2026): ritmo sinusal, FC 76, sobrecarga ventricular esquerda. Creatinina 1,1 mg/dL (TFG 74 mL/min), K+ 4,3 mEq/L, LDL 98 mg/dL, HbA1c 7,4%. Relação albumina/creatinina urinária 85 mg/g. Excluído uso de AINE, descongestionantes e álcool em excesso.
Justificativa: HAS refratária com lesão de órgão-alvo (albuminúria e hipertrofia de VE). Solicito avaliação para investigação de causas secundárias (hiperaldosteronismo, estenose de artéria renal, apneia do sono) e otimização terapêutica.
Prioridade: amarela (risco cardiovascular elevado, sem sinais de emergência).
Data e assinatura do(a) médico(a) — CRM/UF`,

  'sisreg-nefro': `ENCAMINHAMENTO PARA NEFROLOGIA ADULTO
Motivo / hipótese diagnóstica: Doença renal crônica estágio G4 (diabética), com albuminúria grave.
Quadro clínico e exame físico: Mulher, 66 anos, diabética há 20 anos e hipertensa, com queda progressiva da função renal nos últimos 18 meses. Refere astenia e edema maleolar 1+/4+. PA 148x86 mmHg, FC 80 bpm; sem sinais de uremia (sem asterixis, sem pericardite).
Terapêutica em uso: Enalapril 20 mg 12/12 h, furosemida 40 mg/dia, insulina NPH 20 UI à noite, sinvastatina 20 mg/dia. Dapagliflozina não iniciada (TFG abaixo do limite).
Exames anexos: Creatinina 2,4 mg/dL (TFG 21 mL/min/1,73 m²; era 1,6 há 12 meses), ureia 88 mg/dL, K+ 5,3 mEq/L, bicarbonato 19 mEq/L, Hb 10,2 g/dL, relação albumina/creatinina 620 mg/g (persistente em 3 amostras), urina I com proteinúria 3+. Ultrassom de rins: tamanho preservado, ecogenicidade aumentada, sem obstrução.
Justificativa: TFG < 30 com progressão rápida, albuminúria grave apesar de bloqueio do SRAA e anemia associada. Solicito avaliação para tratamento conservador avançado, controle de distúrbios minerais e preparo para terapia renal substitutiva.
Prioridade: amarela. Data e assinatura do(a) médico(a) — CRM/UF`,

  'sisreg-endocrino': `ENCAMINHAMENTO PARA ENDOCRINOLOGIA ADULTO
Motivo / hipótese diagnóstica: Diabetes mellitus tipo 2 descompensado, apesar de insulinoterapia.
Quadro clínico e exame físico: Homem, 54 anos, DM2 há 14 anos, com poliúria, polidipsia e perda de 5 kg em 3 meses. Refere hipoglicemias esporádicas à noite. Peso 82 kg, IMC 29, PA 132x80 mmHg. Pés: sensibilidade protetora diminuída bilateralmente, pulsos presentes, sem lesões.
Terapêutica em uso: Metformina 850 mg 3×/dia, insulina NPH 30 UI pela manhã e 20 UI à noite, insulina regular 8 UI antes do almoço. Adesão e técnica de aplicação revisadas.
Exames anexos: HbA1c 10,2% (há 3 meses era 9,8%), glicemia de jejum 214 mg/dL, creatinina 1,0 mg/dL, relação albumina/creatinina 45 mg/g, LDL 112 mg/dL. Fundo de olho: retinopatia não proliferativa leve.
Justificativa: DM2 com HbA1c > 9% apesar de insulinoterapia otimizada e complicações microvasculares iniciais. Solicito reavaliação do esquema (análogos, terapias adjuntas) e acompanhamento das complicações.
Prioridade: amarela. Data e assinatura do(a) médico(a) — CRM/UF`,

  'sisreg-pneumo': `ENCAMINHAMENTO PARA PNEUMOLOGIA ADULTO
Motivo / hipótese diagnóstica: Asma grave não controlada (Step 5) / DPOC com exacerbações frequentes.
Quadro clínico e exame físico: Mulher, 52 anos, não fumante, com diagnóstico de asma há 15 anos. Apresenta despertares noturnos semanais por dispneia e tosse, necessitando de salbutamol de resgate diariamente. Três idas à UPA por exacerbação nos últimos 12 meses, com necessidade de ciclos curtos de prednisona oral. Exame físico: SpO2 95% em ar ambiente, FR 18 irpm, ausculta pulmonar com sibilos expiratórios difusos. Técnica inalatória conferida na UBS com espaçador valvulado e adesão estrita confirmada.
Terapêutica em uso: Beclometasona 250 mcg 2 jatos 12/12 h (1.000 mcg/dia) associada a Formoterol 12 mcg inalatório 12/12 h de forma contínua há 8 meses. Salbutamol spray 100 mcg de demanda.
Exames anexos: Espirometria (18/11/2026): distúrbio ventilatório obstrutivo moderado com resposta broncodilatadora significativa (variação do VEF1 de +320 mL e +15%). Radiografia de tórax PA/perfil: hiperinsuflação discreta, sem infiltrados. Hemograma: eosinófilos 480/mm³.
Justificativa: Asma não controlada em uso de corticoide inalatório em dose máxima associado a LABA com adesão checada (asma de difícil controle / grave). Solicito avaliação especializada para fenotipagem e indicação de terapia imunobiológica ou LAMA via CEAF.
Prioridade: amarela. Data e assinatura do(a) médico(a) — CRM/UF`,

  'sisreg-orto': `ENCAMINHAMENTO PARA ORTOPEDIA E TRAUMATOLOGIA
Motivo / hipótese diagnóstica: Lombociatalgia refratária com suspeita de radiculopatia L5-S1.
Quadro clínico e exame físico: Homem, 45 anos, operador de máquinas, com dor lombar irradiada para a face posterior da coxa e perna direita há 10 semanas, sem melhora com tratamento conservador. Refere parestesias no pé direito; nega perda de controle esfincteriano, febre ou trauma. Exame: Lasègue positivo a 40° à direita, redução da força de dorsiflexão do hálux (grau 4/5), reflexo aquileu diminuído à direita, marcha preservada.
Tratamento realizado: Analgesia e anti-inflamatório por 14 dias, relaxante muscular por 7 dias, fisioterapia por 6 semanas e orientações posturais, com melhora parcial e piora recente do déficit motor.
Exames anexos: Radiografia de coluna lombar (28/11/2026): redução do espaço L5-S1, sem fraturas. RM de coluna lombar (01/12/2026): hérnia discal L5-S1 póstero-lateral direita comprimindo a raiz S1.
Justificativa: Radiculopatia com déficit motor, refratária a ≥ 6 semanas de tratamento conservador, com correlação clínico-radiológica. Solicito avaliação para infiltração ou abordagem cirúrgica.
Prioridade: amarela (déficit motor leve, sem síndrome da cauda equina). Data e assinatura do(a) médico(a) — CRM/UF`,

  'sisreg-neuro': `ENCAMINHAMENTO PARA NEUROLOGIA ADULTO
Motivo / hipótese diagnóstica: Epilepsia focal sem controle com monoterapia.
Quadro clínico e exame físico: Mulher, 29 anos, com crises focais com perda de consciência e automatismos oroalimentares, 2 a 3 por mês, apesar de carbamazepina em dose plena há 8 meses, com adesão confirmada e nível sérico terapêutico. Última crise há 10 dias, sem trauma. Exame neurológico sem déficits focais. Deseja engravidar nos próximos 2 anos.
Terapêutica em uso: Carbamazepina 400 mg 12/12 h; ácido fólico 5 mg/dia.
Exames anexos: Hemograma e função hepática normais; sódio 136 mEq/L. EEG (20/11/2026): atividade epileptiforme temporal esquerda. RM de crânio: sem lesões.
Justificativa: Epilepsia refratária a monoterapia em dose adequada, com desejo gestacional (necessidade de revisar fármacos de acordo com o risco fetal). Solicito avaliação para ajuste terapêutico e planejamento da gestação.
Prioridade: amarela. Data e assinatura do(a) médico(a) — CRM/UF`,

  'sisreg-gastro': `ENCAMINHAMENTO PARA GASTROENTEROLOGIA / HEPATOLOGIA
Motivo / hipótese diagnóstica: Doença hepática esteatótica associada a disfunção metabólica (MASLD) com escore FIB-4 elevado (suspeita de fibrose avançada).
Quadro clínico e exame físico: Mulher, 56 anos, portadora de DM2 e obesidade grau I (IMC 32 kg/m²). Refere fadiga e desconforto vago em hipocôndrio direito. Nega etilismo (consumo zero) ou uso de fitoterápicos/chás hepatotóxicos. Exame: abdome globoso, indolor, fígado palpável a 2 cm do RCD com borda lisa; ausência de estigmas periféricos de cirrose (sem aranhas vasculares, sem eritema palmar ou circulação colateral).
Exames anexos: TGO 58 U/L, TGP 74 U/L (relação AST/ALT < 1), Plaquetas 142.000/mm³, Glicemia jejum 138 mg/dL, HbA1c 7,8%, Albumina 4,1 g/dL, RNI 1,0. Escore FIB-4 calculado: 2,42 (ponto de corte > 1,30 sugere risco elevado de fibrose avançada F3-F4). Sorologias: HBsAg não reagente, Anti-HBc não reagente, Anti-HCV não reagente. USG de abdome total (15/11/2026): esteatose hepática difusa moderada a acentuada (grau II/III), sem sinais de hipertensão portal ou esplenomegalia.
Justificativa: MASLD com transaminases persistentemente alteradas e FIB-4 em zona de alto risco (2,42), indicando risco substancial de fibrose hepática avançada / esteato-hepatite. Solicito avaliação especializada para elastografia hepática (FibroScan) e conduta terapêutica protetora.
Prioridade: amarela. Data e assinatura do(a) médico(a) — CRM/UF`,

  'sisreg-urologia': `ENCAMINHAMENTO PARA UROLOGIA ADULTO
Motivo / hipótese diagnóstica: Hiperplasia Prostática Benigna (HPB) sintomática com sintomas do trato urinário inferior (LUTS) refratária à terapia medicamentosa combinada.
Quadro clínico e exame físico: Homem, 68 anos, queixa-se de jato urinário fraco, hesitação miccional, sensação de esvaziamento incompleto e noctúria (4 a 5 vezes por noite), com escore IPSS de 24 pontos (sintomas graves) e qualidade de vida muito insatisfatória. Nega disúria franca ou hematúria macroscópica. Toque retal: próstata aumentada (cerca de 50 g), consistência fibroelástica homogênea, sem nódulos ou áreas endurecidas, indolor.
Tratamento realizado na APS: Doxazosina 4 mg/dia associada a Finasterida 5 mg/dia em uso regular há 10 meses, com resposta sintomática insuficiente e persistência de queixas obstrutivas.
Exames anexos: PSA Total recente (10/11/2026): 2,8 ng/mL (sem alteração prévia). Creatinina sérica: 1,0 mg/dL. Urina I e Urocultura: normais, sem bacteriúria. USG de próstata e vias urinárias (05/11/2026): próstata com volume de 58 cm³, protrusão prostática intravesical presente, resíduo pós-miccional significativo de 140 mL (esperado < 50 mL); rins sem hidronefrose.
Justificativa: HPB sintomática grave refratária a terapia combinada de alfa-bloqueador com inibidor da 5-alfa-redutase por mais de 6 meses, com resíduo urinário elevado e risco de retenção aguda de urina. Solicito avaliação para indicação de desobstrução cirúrgica (RTU de próstata).
Prioridade: amarela. Data e assinatura do(a) médico(a) — CRM/UF`,

  'sisreg-reumato': `ENCAMINHAMENTO PARA REUMATOLOGIA ADULTO
Motivo / hipótese diagnóstica: Poliartrite simétrica de pequenas articulações com suspeita de Artrite Reumatoide inicial (janela de oportunidade).
Quadro clínico e exame físico: Mulher, 42 anos, relata dor e edema articular em punhos, 2ª e 3ª articulações metacarpofalângicas (MCF) e interfalângicas proximais (IFP) bilateralmente há 8 semanas, acompanhada de rigidez matinal superior a 60 minutos. Exame articular: sinovite palpável em 6 articulações (calor e espessamento sinovial), sem deformidades anatômicas irreversíveis.
Exames anexos: VHS 48 mm/1ªh, PCR 24 mg/L (ambos elevados). Fator Reumatoide (FR) 120 UI/mL (fortemente positivo), Anti-CCP reagente em alto título. Hemograma: anemia normocítica leve (Hb 11,4 g/dL). Creatinina e EAS normais. Radiografia de mãos e punhos: osteopenia justa-articular, sem erosões marginais visíveis.
Tratamento prévio na APS: Analgesia com dipirona e curso curto de naproxeno por 7 dias com alívio apenas parcial. DMARDs não iniciados aguardando confirmação.
Justificativa: Quadro clínico e laboratorial altamente sugestivo de Artrite Reumatoide em fase inicial (< 12 semanas — janela de oportunidade). Solicito avaliação prioritária para introdução precoce de Metotrexato e DMARD biológico via CEAF para evitar sequelas erosivas osteoarticulares permanentes.
Prioridade: amarela/alta. Data e assinatura do(a) médico(a) — CRM/UF`,

  'sisreg-pediatria': `ENCAMINHAMENTO PARA PEDIATRIA ESPECIALIZADA
Motivo / hipótese diagnóstica: Atraso global do desenvolvimento neuropsicomotor (DNPM) em lactente de 14 meses.
Quadro clínico e exame físico: Menino, 14 meses de idade cronológica, peso 9.800 g (escore Z: 0), estatura 77 cm (escore Z: 0), perímetro cefálico 46 cm (escore Z: 0). Nascido de parto vaginal a termo, peso ao nascer 3.250 g, sem anóxia perinatal (Apgar 9/10). Mãe relata que a criança não senta sem apoio, não engatinha, não sustenta completamente o tronco quando colocada de pé e apresenta contato visual pobre, sem emissão de balbucios ou dissílabos funcionais. Nega convulsões ou perda de marcos prévios.
Exame físico: Tônus muscular global diminuído (hipotonia axial marcante com tônus apendicular normal), reflexos tendíneos profundos presentes e simétricos (++/+4), sem dismorfismos faciais evidentes, ausculta cardíaca e pulmonar sem alterações.
Exames anexos: Triagem neonatal biológica (teste do pezinho) normal para todas as doenças triadas. TSH neonatal e atual normais (TSH 2,1 mUI/L). Teste da orelhinha (EOA) e teste do olhinho normais. Hemograma, eletrólitos e função hepática sem desvios.
Conduta realizada na APS: Criança cadastrada e acompanhada na puericultura da UBS; encaminhada concomitantemente para avaliação da eMulti (fisioterapia e fonoaudiologia) e orientada estimulação domiciliar precoce.
Justificativa: Lactente de 14 meses com atraso evidente e simultâneo em múltiplos domínios do desenvolvimento neuropsicomotor (motor grosso, linguagem e interação social). Solicito avaliação por Neuropediatria para elucidação etiológica (investigação de erros inatos do metabolismo, cromossomopatias ou lesões encefálicas não progressivas) e regulação para Centro Especializado em Reabilitação (CER).
Prioridade: amarela. Data e assinatura do(a) médico(a) — CRM/UF`,

  'sisreg-psiquiatria': `ENCAMINHAMENTO PARA PSIQUIATRIA / SAÚDE MENTAL ESPECIALIZADA
Motivo / hipótese diagnóstica: Episódio depressivo grave com sintomas psicóticos e ideação suicida, refratário a tratamento.
Quadro clínico e exame físico: Homem, 41 anos, com humor deprimido, anedonia, insônia terminal e perda de 6 kg em 3 meses. Refere vozes que o criticam e pensamentos de morte, sem plano estruturado hoje, com tentativa prévia há 2 anos. Exame psíquico: afeto constrito, lentificação psicomotora, discurso pobre, ideação suicida passiva, sem alucinações visuais, insight parcial. Risco de suicídio avaliado como moderado a alto.
Tratamento realizado: Sertralina em dose máxima por 8 semanas e, depois, troca para escitalopram por 6 semanas, sem resposta; psicoterapia de apoio quinzenal.
Exames anexos: TSH, hemograma, glicemia e função hepática dentro da normalidade; triagem para uso de substâncias negativa.
Justificativa: Depressão grave refratária a dois ensaios adequados, com sintomas psicóticos e risco de suicídio. Solicito avaliação especializada urgente para ajuste terapêutico (associação de antipsicótico, considerar internação ou terapias específicas). Família orientada sobre sinais de alarme.
Prioridade: vermelha (risco de suicídio). Data e assinatura do(a) médico(a) — CRM/UF`,

  'sisreg-gineco-go': `ENCAMINHAMENTO PARA GINECOLOGIA
Motivo / hipótese diagnóstica: Sangramento uterino anormal com anemia, suspeita de miomatose.
Quadro clínico e exame físico: Mulher, 43 anos, G2P2, com ciclos regulares porém com fluxo muito aumentado (troca de absorvente a cada 1–2 horas e coágulos) há 8 meses, associado a astenia e dispneia aos esforços. Sem uso de anticoagulantes. Exame: palidez cutâneo-mucosa 2+, útero palpável acima da sínfise púbica, aumentado, irregular; especular sem lesões cervicais; papanicolau de 8 meses sem alterações.
Tratamento realizado: Ácido tranexâmico por 3 meses e progestágeno cíclico por 3 meses, com melhora parcial; ferro oral por 3 meses.
Exames anexos: Hb 8,4 g/dL, ferritina 6 ng/mL, beta-hCG negativo, TSH normal. Ultrassom transvaginal: útero com volume de 380 cm³, múltiplos nódulos miometriais (maior de 6 cm, intramural).
Justificativa: Sangramento uterino refratário a tratamento clínico, com anemia importante e útero aumentado por miomas. Solicito avaliação para tratamento definitivo (procedimento ou cirurgia). Preparo da anemia em curso.
Prioridade: amarela. Data e assinatura do(a) médico(a) — CRM/UF`,

  'sisreg-dermato': `ENCAMINHAMENTO PARA DERMATOLOGIA
Motivo / hipótese diagnóstica: Lesão pigmentada suspeita de melanoma.
Quadro clínico e exame físico: Homem, 62 anos, fototipo II, com história de exposição solar crônica, refere mancha escura no dorso que aumentou e mudou de cor nos últimos 4 meses, com prurido ocasional. Exame (dermatoscopia simples): lesão de 9 mm na região escapular esquerda, assimétrica, com bordas irregulares, pigmentação variada (marrom, preta e áreas azuladas) — ABCDE positivo. Sem linfonodos palpáveis axilares ou cervicais.
Tratamento realizado: Nenhum; lesão não manipulada. Fotografia anexada ao prontuário.
Exames anexos: Nenhum exame complementar disponível.
Justificativa: Lesão com critérios de malignidade (ABCDE) e crescimento recente. Solicito avaliação com dermatoscopia e biópsia excisional com urgência.
Prioridade: vermelha (suspeita de neoplasia). Data e assinatura do(a) médico(a) — CRM/UF`
};