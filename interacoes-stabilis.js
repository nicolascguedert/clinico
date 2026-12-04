/**
 * js/interacoes-stabilis.js
 * Motor de verificação de interações medicamentosas e duplicidade terapêutica na APS
 */

export const INTERACOES_CLINICAS = [
  {
    par: ['losartana-50', 'enalapril-10'],
    gravidade: 'grave',
    titulo: 'Duplo Bloqueio do Sistema Renina-Angiotensina (BRA + IECA)',
    mecanismo: 'Somação de bloqueio SRAA sem benefício cardiovascular adicional.',
    risco: 'Hipercalemia grave, hipotensão sintomática e injúria renal aguda.',
    conduta: 'Suspender um dos agentes e manter apenas monoterapia do eixo SRAA.'
  },
  {
    par: ['losartana-50', 'espironolactona-25'],
    gravidade: 'moderada',
    titulo: 'Risco de Hipercalemia (BRA + Poupador de Potássio)',
    mecanismo: 'Ambos reduzem a excreção renal de potássio mediada pela aldosterona.',
    risco: 'Hipercalemia potencialmente arritmogênica, especialmente se TFG menor que 45 mL/min.',
    conduta: 'Associação válida na ICFEr/HAS resistente, mas exige dosagem de K+ e creatinina em 1–2 semanas.'
  },
  {
    par: ['enalapril-10', 'espironolactona-25'],
    gravidade: 'moderada',
    titulo: 'Risco de Hipercalemia (IECA + Espironolactona)',
    mecanismo: 'Redução sinérgica da aldosterona e da caliurese distal.',
    risco: 'Hipercalemia e piora da função renal em idosos ou diabéticos.',
    conduta: 'Monitorar potássio sérico e TFG periodicamente; evitar suplementos de potássio.'
  },
  {
    par: ['losartana-50', 'ibuprofeno-600'],
    gravidade: 'moderada',
    titulo: 'Nefrotoxicidade e Perda de Efeito Anti-hipertensivo (BRA + AINE)',
    mecanismo: 'AINE inibe prostaglandinas vasodilatadoras aferentes enquanto BRA dilata arteríola eferente.',
    risco: 'Queda abrupta da filtração glomerular (injúria renal aguda) e elevação da PA.',
    conduta: 'Evitar AINE; preferir Dipirona ou Paracetamol para analgesia.'
  },
  {
    par: ['enalapril-10', 'ibuprofeno-600'],
    gravidade: 'moderada',
    titulo: 'Nefrotoxicidade e Redução Anti-hipertensiva (IECA + AINE)',
    mecanismo: 'Comprometimento da autorregulação hemodinâmica intraglomerular.',
    risco: 'Injúria renal aguda (especialmente se associado a diurético — "triple whammy").',
    conduta: 'Substituir Ibuprofeno por analgésico simples (Dipirona ou Paracetamol).'
  },
  {
    par: ['varfarina-5', 'ibuprofeno-600'],
    gravidade: 'grave',
    titulo: 'Alto Risco de Hemorragia Digestiva e Sistêmica (Varfarina + AINE)',
    mecanismo: 'Inibição plaquetária + erosão mucosa gástrica somadas à anticoagulação.',
    risco: 'Hemorragia gastrointestinal grave mesmo com RNI dentro da faixa terapêutica.',
    conduta: 'CONTRAINDICADO associar AINE com Varfarina. Utilizar Paracetamol ou Dipirona.'
  },
  {
    par: ['varfarina-5', 'ciprofloxacino-500'],
    gravidade: 'grave',
    titulo: 'Potencialização do Efeito Anticoagulante (Varfarina + Ciprofloxacino)',
    mecanismo: 'Inibição do metabolismo hepático da varfarina e alteração da flora intestinal produtora de vitamina K.',
    risco: 'Elevação acentuada do RNI e hemorragia grave.',
    conduta: 'Preferir outro antibiótico quando possível ou monitorar RNI em 3–5 dias após início do ciprofloxacino.'
  },
  {
    par: ['varfarina-5', 'metronidazol-250'],
    gravidade: 'grave',
    titulo: 'Elevação Exacerbada do RNI (Varfarina + Metronidazol)',
    mecanismo: 'Inibição potente do CYP2C9 responsável pela depuração do isômero S-varfarina.',
    risco: 'Supraterapêutica rápida do RNI com alto risco hemorrágico.',
    conduta: 'Evitar associação; se indispensável, reduzir dose empírica de varfarina e dosar RNI em 48–72h.'
  },
  {
    par: ['rivaroxabana-20', 'ibuprofeno-600'],
    gravidade: 'grave',
    titulo: 'Risco Hemorrágico Aumentado (DOAC + AINE)',
    mecanismo: 'Sinergismo entre inibição do Fator Xa e antiagregação/lesão mucosa por AINE.',
    risco: 'Sangramento gastrointestinal e mucocutâneo relevante.',
    conduta: 'Evitar AINEs; optar por analgesia não anti-inflamatória.'
  },
  {
    par: ['rivaroxabana-20', 'aas-100'],
    gravidade: 'moderada',
    titulo: 'Dupla Terapia Antitrombótica (Rivaroxabana + AAS)',
    mecanismo: 'Anticoagulação associada à antiagregação plaquetária irreversível.',
    risco: 'Aumento expressivo de sangramento maior sem benefício na FA crônica estável.',
    conduta: 'Na FA isolada sem síndrome coronariana recente (menor que 12 meses), suspender o AAS e manter apenas o anticoagulante.'
  },
  {
    par: ['sinvastatina-20', 'anlodipino-5'],
    gravidade: 'moderada',
    titulo: 'Aumento da Exposição Sistêmica à Sinvastatina (Sinvastatina + Anlodipino)',
    mecanismo: 'Inibição fraca do CYP3A4 pelo anlodipino eleva níveis séricos de sinvastatina.',
    risco: 'Maior risco de miopatia e rabdomiólise se Sinvastatina maior que 20 mg/dia.',
    conduta: 'Limitar a dose máxima de Sinvastatina a 20 mg/dia quando associada ao Anlodipino (ou trocar por Atorvastatina).'
  },
  {
    par: ['sinvastatina-20', 'amiodarona-200'],
    gravidade: 'grave',
    titulo: 'Risco Elevado de Miopatia/Rabdomiólise (Sinvastatina + Amiodarona)',
    mecanismo: 'Inibição da metabolização da sinvastatina via CYP3A4.',
    risco: 'Miosite grave e rabdomiólise.',
    conduta: 'Não ultrapassar Sinvastatina 20 mg/dia (preferir Atorvastatina ou Rosuvastatina).'
  },
  {
    par: ['levotiroxina-50', 'sulfato-ferroso-40'],
    gravidade: 'moderada',
    titulo: 'Redução da Absorção de Levotiroxina (Levotiroxina + Ferro)',
    mecanismo: 'Formação de complexos insolúveis no trato gastrointestinal.',
    risco: 'Descompensação do hipotireoidismo (elevação persistente do TSH).',
    conduta: 'Administrar Levotiroxina em jejum e Sulfato Ferroso com intervalo mínimo de 4 horas (ex.: no almoço).'
  },
  {
    par: ['levotiroxina-50', 'carbonato-calcio-500'],
    gravidade: 'moderada',
    titulo: 'Redução da Absorção de Levotiroxina (Levotiroxina + Cálcio)',
    mecanismo: 'Adsorção do hormônio tireoidiano pelos sais de cálcio no lúmen intestinal.',
    risco: 'Perda de eficácia da reposição tireoidiana.',
    conduta: 'Separar a administração em pelo menos 4 horas.'
  },
  {
    par: ['levotiroxina-50', 'omeprazol-20'],
    gravidade: 'leve',
    titulo: 'Possível Redução na Biodisponibilidade de Levotiroxina',
    mecanismo: 'Elevação do pH gástrico reduz a dissolução do comprimido de levotiroxina.',
    risco: 'Necessidade de ajuste discreto da dose de T4 em uso crônico.',
    conduta: 'Tomar Levotiroxina primeiro ao acordar e aguardar 40–60 min antes do Omeprazol.'
  },
  {
    par: ['sulfato-ferroso-40', 'carbonato-calcio-500'],
    gravidade: 'moderada',
    titulo: 'Competição Absortiva entre Ferro e Cálcio',
    mecanismo: 'O cálcio inibe o transporte apical de ferro ferroso nos enterócitos.',
    risco: 'Falha terapêutica na anemia ferropriva ou profilaxia pré-natal.',
    conduta: 'Administrar em refeições distintas com intervalo mínimo de 2 horas.'
  },
  {
    par: ['ciprofloxacino-500', 'sulfato-ferroso-40'],
    gravidade: 'grave',
    titulo: 'Quelação e Falha Antibiótica (Ciprofloxacino + Ferro)',
    mecanismo: 'Cátions divalentes quelam fluoroquinolonas impedindo absorção intestinal.',
    risco: 'Subconcentração sérica/urinária e falha no tratamento da infecção.',
    conduta: 'Tomar Ciprofloxacino pelo menos 2 horas antes ou 6 horas depois do Ferro.'
  },
  {
    par: ['fluoxetina-20', 'amitriptilina-25'],
    gravidade: 'grave',
    titulo: 'Toxicidade Tricíclica e Risco Serotoninérgico (Fluoxetina + Amitriptilina)',
    mecanismo: 'Fluoxetina inibe fortemente CYP2D6, multiplicando os níveis séricos de amitriptilina.',
    risco: 'Arritmias, prolongamento QT, efeitos anticolinérgicos intensos e síndrome serotoninérgica.',
    conduta: 'Evitar associação; se necessária dor neuropática + ISRS, preferir Sertralina com dose mínima.'
  },
  {
    par: ['fluoxetina-20', 'ibuprofeno-600'],
    gravidade: 'moderada',
    titulo: 'Aumento do Risco de Sangramento Gastrointestinal (ISRS + AINE)',
    mecanismo: 'Depleção de serotonina plaquetária somada à injúria da mucosa gástrica.',
    risco: 'Risco 3 a 6 vezes maior de hemorragia digestiva alta.',
    conduta: 'Evitar AINEs; se uso imprescindível e curto, associar gastroproteção com Omeprazol 20 mg/dia.'
  },
  {
    par: ['azitromicina-500', 'amiodarona-200'],
    gravidade: 'grave',
    titulo: 'Prolongamento Aditivo do Intervalo QT (Azitromicina + Amiodarona)',
    mecanismo: 'Bloqueio sinérgico de canais de potássio cardíacos (IKr).',
    risco: 'Arritmia ventricular polimórfica (Torsades de Pointes).',
    conduta: 'Evitar associação; optar por Doxiciclina 100 mg 12/12h quando indicado para IST/infecção respiratória.'
  }
];

const PESO_GRAVIDADE = { grave: 3, moderada: 2, leve: 1 };

/**
 * Analisa uma lista de objetos de medicamentos (ou IDs) e retorna todas as interações detectadas.
 * @param {Array<Object|string>} itensPrescricao
 * @returns {Array<Object>}
 */
export function analisarInteracoes(itensPrescricao = []) {
  const idsUnicos = [
    ...new Set(
      itensPrescricao
        .map((item) => (typeof item === 'string' ? item : item?.id))
        .filter(Boolean)
    )
  ];

  if (idsUnicos.length < 2) return [];

  const encontradas = [];

  for (const regra of INTERACOES_CLINICAS) {
    const [medA, medB] = regra.par;
    if (idsUnicos.includes(medA) && idsUnicos.includes(medB)) {
      encontradas.push(regra);
    }
  }

  return encontradas.sort(
    (a, b) => (PESO_GRAVIDADE[b.gravidade] || 0) - (PESO_GRAVIDADE[a.gravidade] || 0)
  );
}

/**
 * Renderiza alertas clínicos de interação em um elemento DOM alvo.
 * @param {HTMLElement} container
 * @param {Array<Object>} interacoes
 */
export function renderAlertasInteracao(container, interacoes = []) {
  if (!container) return;

  if (!interacoes.length) {
    container.innerHTML = `
      <div class="rx-alert rx-alert--ok" role="status">
        <strong>Segurança Farmacológica:</strong> Nenhuma interação crítica detectada entre os itens selecionados.
      </div>
    `;
    return;
  }

  container.innerHTML = interacoes
    .map(
      (item) => `
      <article class="rx-alert rx-alert--${item.gravidade}" role="alert">
        <header class="rx-alert__header">
          <span class="rx-badge rx-badge--${item.gravidade}">${item.gravidade.toUpperCase()}</span>
          <strong>${item.titulo}</strong>
        </header>
        <p class="rx-alert__body"><strong>Risco:</strong> ${item.risco}</p>
        <p class="rx-alert__conduct"><strong>Conduta APS:</strong> ${item.conduta}</p>
      </article>
    `
    )
    .join('');
}