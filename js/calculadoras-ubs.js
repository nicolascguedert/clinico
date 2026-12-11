/**
 * js/calculadoras-ubs.js
 * Calculadoras Clínicas Beira-Leito & Apoio à Decisão Médica (v3.10.0 - Sessão 22)
 *
 * Módulos integrados:
 * 1. TFG Estimada: CKD-EPI 2021 (sem raça) e Cockcroft-Gault
 * 2. Calculadora de Dose Pediátrica por Peso e Idade com Motor de Segurança
 * 3. Escore CURB-65 (Pneumonia Adquirida na Comunidade)
 * 4. Escore CHA₂DS₂-VASc (Risco Tromboembólico na Fibrilação Atrial)
 * 5. Escore HAS-BLED (Risco Hemorrágico em Anticoagulação)
 * 6. Estratificação de Risco Cardiovascular APS (SBC 2017/2020) & Classificação da PA (SBH 2020)
 * 7. Escore de Wells para TVP
 * 8. Escore de Wells para TEP
 * 9. Escore de Child-Pugh (Cirrose Hepática)
 */

import { PROTOCOLOS_DOSES_PEDIATRICAS } from '../data/protocolos-doses-pediatricas.js';
import { obterIndice } from './farmaco-index.js';
import { normalizarAtivo } from '../data/schema-ubs.js';

export const PROTOCOLOS_PEDIATRICOS = PROTOCOLOS_DOSES_PEDIATRICAS;
export const PROTOCOLOS_PEDIATRICOS_UBS = PROTOCOLOS_DOSES_PEDIATRICAS;

function escapeHtml(texto = '') {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function copiarTexto(texto) {
  if (navigator.clipboard?.writeText) {
    return navigator.clipboard.writeText(texto).catch(() => {});
  }
  const ta = document.createElement('textarea');
  ta.value = texto;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch {}
  document.body.removeChild(ta);
  return Promise.resolve();
}

const fmtNum = (n) => String(n).replace('.', ',');

const SUB_ABA_ALIASES = {
  'ckd-epi': 'renal',
  'tfg': 'renal',
  'wells-tvp': 'wellsTvp',
  'wells-tep': 'wellsTep',
  'cha2ds2-vasc': 'cha2',
  'has-bled': 'hasbled',
  'child-pugh': 'childPugh',
  'risco-cv': 'rcv'
};

/* ======================================================================
   1. FUNÇÃO RENAL (CKD-EPI 2021 & COCKCROFT-GAULT)
====================================================================== */
export function calcularCkdEpi2021(creatinina, idade, sexo = 'F') {
  const cr = Number(creatinina);
  const id = Number(idade);
  if (!Number.isFinite(cr) || cr <= 0 || !Number.isFinite(id) || id < 18) {
    return null;
  }

  const isFem = sexo === 'F';
  const kappa = isFem ? 0.7 : 0.9;
  const alpha = isFem ? -0.241 : -0.302;
  const multSexo = isFem ? 1.012 : 1.0;

  const ratio = cr / kappa;
  const tfg =
    142 *
    Math.pow(Math.min(ratio, 1), alpha) *
    Math.pow(Math.max(ratio, 1), -1.2) *
    Math.pow(0.9938, id) *
    multSexo;

  const valor = Math.round(tfg * 10) / 10;

  let estagio = 'G1';
  let descricao = 'Função renal normal ou elevada (>= 90 mL/min/1,73m²)';
  let severidade = 'ok';
  let condutas = [
    'Sem necessidade de ajuste renal para antimicrobianos ou hipoglicemiantes habituais.',
    'Manter rastreamento anual de albuminúria (RAC) se hipertenso ou diabético.'
  ];

  if (valor < 15) {
    estagio = 'G5';
    descricao = 'Falência renal (< 15 mL/min/1,73m²) — Encaminhar urgente à Nefrologia';
    severidade = 'danger';
    condutas = [
      'CONTRAINDICADOS: Metformina, Nitrofurantoína, AINEs, Espironolactona e Alendronato.',
      'Ajustar antibióticos renais (ex.: Amoxicilina 250–500 mg 24/24h; Ciprofloxacino 250–500 mg 12/12h).',
      'Encaminhar para avaliação nefrológica e preparo de terapia renal substitutiva.'
    ];
  } else if (valor < 30) {
    estagio = 'G4';
    descricao = 'Redução grave da TFG (15–29 mL/min/1,73m²) — Acompanhamento conjunto Nefrologia';
    severidade = 'danger';
    condutas = [
      'CONTRAINDICADOS: Metformina, Nitrofurantoína, AINEs e Espironolactona (risco de hipercalemia/acidose lática).',
      'Amoxicilina: ajustar para 250–500 mg de 12/12h; Atenolol: reduzir 50% (máx. 25–50 mg/dia).',
      'Monitorar K+, creatinina, bicarbonato, Hb e encaminhar à Nefrologia (SISREG).'
    ];
  } else if (valor < 45) {
    estagio = 'G3b';
    descricao = 'Redução moderada a grave da TFG (30–44 mL/min/1,73m²)';
    severidade = 'warn';
    condutas = [
      'Metformina: reduzir dose máxima para 1.000 mg/dia e monitorar TFG a cada 3–6 meses.',
      'Evitar AINEs sistêmicos; preferir paracetamol ou dipirona.',
      'Priorizar IECA ou BRA se albuminúria presente, dosando K+ e Cr em 14 dias.'
    ];
  } else if (valor < 60) {
    estagio = 'G3a';
    descricao = 'Redução discreta a moderada da TFG (45–59 mL/min/1,73m²)';
    severidade = 'warn';
    condutas = [
      'Metformina permitida até 2.000 mg/dia com monitoramento semestral da função renal.',
      'Evitar AINEs crônicos; estratificar risco cardiovascular como ALTO risco.'
    ];
  } else if (valor < 90) {
    estagio = 'G2';
    descricao = 'Redução discreta da TFG (60–89 mL/min/1,73m²)';
    severidade = 'ok';
    condutas = [
      'Considerar DRC apenas se houver marcador de dano renal (albuminúria >= 30 mg/g ou alteração estrutural).'
    ];
  }

  return {
    tfg: valor,
    estagio,
    descricao,
    severidade,
    condutas,
    flagClCrMenor30: valor < 30,
    flagIdoso: id >= 65
  };
}

export function calcularCockcroftGault(creatinina, idade, sexo = 'F', pesoKg = null) {
  const cr = Number(creatinina);
  const id = Number(idade);
  const peso = Number(pesoKg);
  if (!Number.isFinite(cr) || cr <= 0 || !Number.isFinite(id) || id < 18 || !Number.isFinite(peso) || peso <= 0) {
    return null;
  }
  let clcr = ((140 - id) * peso) / (72 * cr);
  if (sexo === 'F') clcr *= 0.85;
  return Math.round(clcr * 10) / 10;
}

/* ======================================================================
   2. PEDIATRIA (MOTOR DETERMINÍSTICO E SEGURO COM AUDITORIA)
====================================================================== */
export function buscarProtocoloPediatrico(protocoloId) {
  return PROTOCOLOS_DOSES_PEDIATRICAS.find((p) => p.id === protocoloId) || null;
}

export function calcularDosePediatrica(pesoKg, protocoloId, opcoes = {}) {
  const peso = Number(pesoKg);

  if (typeof protocoloId === 'string' && protocoloId.startsWith('sem-proto:')) {
    const chave = protocoloId.replace('sem-proto:', '');
    let nomeExibicao = chave;
    try {
      const idx = obterIndice();
      const ent = idx.obterEntidade(chave);
      if (ent?.nome) nomeExibicao = ent.nome;
    } catch {}

    return {
      semProtocolo: true,
      foraDaFaixa: true,
      nomeMedicamento: nomeExibicao,
      aviso: `O fármaco "${nomeExibicao}" consta no catálogo farmacológico, porém NÃO possui protocolo de dose pediátrica por peso validado cadastrado. O cálculo automatizado foi bloqueado para segurança da criança. Nenhuma dose aproximada deve ser deduzida sem protocolo clínico e apresentação pediátrica específica.`
    };
  }

  const proto = buscarProtocoloPediatrico(protocoloId);
  if (!proto) {
    return {
      semProtocolo: true,
      foraDaFaixa: true,
      aviso: 'Medicamento selecionado não possui protocolo pediátrico validado cadastrado. Cálculo automatizado bloqueado para segurança do paciente.'
    };
  }

  if (!Number.isFinite(peso) || peso <= 0 || peso > 150) {
    return null;
  }

  if (proto.pesoMinKg && peso < proto.pesoMinKg) {
    return {
      proto,
      peso,
      foraDaFaixa: true,
      motivo: 'abaixo_peso_minimo',
      aviso: `Peso informado (${fmtNum(peso)} kg) está abaixo do peso mínimo seguro para este protocolo (${fmtNum(proto.pesoMinKg)} kg). ${proto.contraindicacaoEtaria || proto.orientacao}`
    };
  }

  if (proto.pesoMaxKg && peso > proto.pesoMaxKg) {
    return {
      proto,
      peso,
      foraDaFaixa: true,
      motivo: 'acima_peso_maximo',
      aviso: `Peso informado (${fmtNum(peso)} kg) excede o limite pediátrico recomendado para este protocolo (${fmtNum(proto.pesoMaxKg)} kg). Transicione para a apresentação/posologia de adulto.`
    };
  }

  const alertasSeguranca = [];
  const idadeValor = Number(opcoes.idadeValor);
  let idadeMeses = null;
  if (Number.isFinite(idadeValor) && idadeValor > 0) {
    idadeMeses = opcoes.idadeUnidade === 'anos' ? idadeValor * 12 : idadeValor;
  }

  if (idadeMeses !== null) {
    if (proto.id === 'dipirona-gotas' && (idadeMeses < 3 || peso < 5)) {
      alertasSeguranca.push({
        gravidade: 'contraindicada',
        titulo: 'CONTRAINDICAÇÃO ETÁRIA: Menores de 3 meses ou < 5 kg',
        descricao: 'Dipirona é contraindicada em lactentes jovens devido à imaturidade metabólica e risco de hipotensão e agranulocitose.',
        conduta: 'Utilizar Paracetamol gotas como alternativa analgésica/antitérmica de escolha.'
      });
    }
    if (proto.id === 'ibuprofeno-gotas' && idadeMeses < 6) {
      alertasSeguranca.push({
        gravidade: 'contraindicada',
        titulo: 'CONTRAINDICAÇÃO ETÁRIA: Menores de 6 meses',
        descricao: 'Ibuprofeno não possui segurança estabelecida em lactentes menores de 6 meses devido a riscos de lesão renal e gastrointestinal.',
        conduta: 'Substituir por Paracetamol gotas (10 a 15 mg/kg/dose).'
      });
    }
    if (proto.id === 'smx-tmp-ped' && idadeMeses < 2) {
      alertasSeguranca.push({
        gravidade: 'contraindicada',
        titulo: 'CONTRAINDICAÇÃO CRÍTICA: Risco de Kernicterus em < 2 meses',
        descricao: 'Sulfametoxazol desloca a bilirrubina ligada à albumina sérica, predispondo à encefalopatia bilirrubínica (kernicterus) grave no período neonatal.',
        conduta: 'Uso formalmente contraindicado. Encaminhar para esquema hospitalar com beta-lactâmico.'
      });
    }
    if (proto.id === 'ivermectina-ped' && (idadeMeses < 60 || peso < 15)) {
      alertasSeguranca.push({
        gravidade: 'contraindicada',
        titulo: 'CONTRAINDICAÇÃO CRÍTICA: Menores de 15 kg ou < 5 anos',
        descricao: 'Ivermectina ultrapassa a barreira hematoencefálica imatura de lactentes jovens, podendo causar neurotoxicidade grave.',
        conduta: 'Utilizar Permetrina 5% tópica como tratamento de 1ª linha para escabiose.'
      });
    }
    if (proto.id === 'loratadina-ped' && idadeMeses < 24) {
      alertasSeguranca.push({
        gravidade: 'contraindicada',
        titulo: 'CONTRAINDICAÇÃO ETÁRIA: Menores de 2 anos',
        descricao: 'Loratadina não é aprovada para crianças com menos de 2 anos na APS.',
        conduta: 'Priorizar medidas de higiene ambiental e lavagem nasal com soro fisiológico.'
      });
    }
    if (proto.id === 'albendazol-ped' && idadeMeses < 12) {
      alertasSeguranca.push({
        gravidade: 'contraindicada',
        titulo: 'CONTRAINDICAÇÃO ETÁRIA: Menores de 1 ano',
        descricao: 'Albendazol é contraindicado em lactentes menores de 1 ano de vida.',
        conduta: 'Avaliar individualmente com pediatra ou adotar medidas higiênicas até completar 12 meses.'
      });
    }
    if (proto.id === 'ondansetrona-ped' && idadeMeses < 6) {
      alertasSeguranca.push({
        gravidade: 'contraindicada',
        titulo: 'CONTRAINDICAÇÃO ETÁRIA: Menores de 6 meses',
        descricao: 'Ondansetrona não é recomendada na atenção primária em menores de 6 meses.',
        conduta: 'Focar exclusivamente na Terapia de Reidratação Oral (TRO) fracionada colher a colher.'
      });
    }
  }

  const ctx = opcoes.contexto || {};
  if (ctx.suspeitaDengue && (proto.chaveAtivo === 'ibuprofeno' || proto.grupo === 'AINEs')) {
    alertasSeguranca.push({
      gravidade: 'contraindicada',
      titulo: 'CONTRAINDICAÇÃO CRÍTICA: Suspeita de Dengue / Arbovirose',
      descricao: 'AINEs interferem na função plaquetária e elevam drasticamente o risco de hemorragias graves e choque na dengue.',
      conduta: 'SUSPENDER AINE. Utilizar exclusivamente Dipirona ou Paracetamol com hidratação oral vigorosa.'
    });
  }
  if (ctx.alergiaPenicilina && (proto.chaveAtivo === 'amoxicilina' || proto.chaveAtivo === 'penicilina' || proto.id === 'amox-clav')) {
    alertasSeguranca.push({
      gravidade: 'contraindicada',
      titulo: 'CONTRAINDICAÇÃO CRÍTICA: Alergia a Penicilinas / Beta-lactâmicos',
      descricao: 'Risco de anafilaxia ou reação alérgica mediada por IgE com derivados da penicilina.',
      conduta: 'Substituir por Macrolídeo (Azitromicina ou Claritromicina) ou avaliar histórico de reação.'
    });
  }
  if (ctx.insuficienciaRenal && proto.tipoCalculo === 'mg_kg_dia') {
    alertasSeguranca.push({
      gravidade: 'moderada',
      titulo: 'Precaução de Nefropatia: Ajuste de Intervalo',
      descricao: 'Fármacos de depuração renal exigem ampliação de intervalos ou redução da dose diária.',
      conduta: 'Avaliar TFG estimada pelo método de Schwartz pediátrico antes da administração contínua.'
    });
  }

  const passosCalculo = [];

  if (proto.tipoCalculo === 'faixas') {
    const faixa = proto.faixas.find((f) => peso <= f.ateKg);
    if (!faixa) {
      return {
        proto,
        peso,
        foraDaFaixa: true,
        motivo: 'fora_das_faixas',
        aviso: `Peso informado (${fmtNum(peso)} kg) ultrapassa a maior faixa de peso cadastrada para esta apresentação. Calcule individualmente ou utilize apresentação de adulto.`
      };
    }

    passosCalculo.push({
      passo: 1,
      titulo: 'Enquadramento na faixa de peso',
      detalhe: `Peso informado (${fmtNum(peso)} kg) enquadra-se na faixa: até ${fmtNum(faixa.ateKg)} kg.`
    });
    passosCalculo.push({
      passo: 2,
      titulo: 'Dose protocolada da faixa',
      detalhe: `Dose estabelecida em diretriz: ${faixa.dose}.`
    });

    return {
      proto,
      peso,
      tipoSaida: 'texto',
      doseLabel: faixa.dose,
      doseDetalhe: `Faixa de peso: até ${fmtNum(faixa.ateKg)} kg`,
      limitadoTeto: false,
      posologiaFormatada: `Administrar ${faixa.dose} por via ${String(proto.via).toLowerCase()}, ${proto.intervaloTexto}${proto.duracaoPadrao && !/dose [uú]nica/i.test(proto.duracaoPadrao) ? `, por ${proto.duracaoPadrao}` : ''}.`,
      passosCalculo,
      alertasSeguranca,
      idadeMeses
    };
  }

  let mgDose;
  let limitadoTeto = false;
  let motivoTeto = '';
  const tomadas = proto.tomadasDia || 1;

  if (proto.tipoCalculo === 'mg_kg_dose') {
    const mgDoseBruta = peso * proto.doseMgKgDose;
    passosCalculo.push({
      passo: 1,
      titulo: 'Cálculo da dose teórica por tomada',
      detalhe: `${fmtNum(peso)} kg × ${fmtNum(proto.doseMgKgDose)} mg/kg/dose = ${fmtNum(Math.round(mgDoseBruta * 10) / 10)} mg por tomada.`
    });

    if (proto.maxMgDose && mgDoseBruta > proto.maxMgDose) {
      mgDose = proto.maxMgDose;
      limitadoTeto = true;
      motivoTeto = `Dose teórica (${fmtNum(Math.round(mgDoseBruta))} mg) ultrapassou o teto por tomada (${fmtNum(proto.maxMgDose)} mg).`;
      passosCalculo.push({
        passo: 2,
        titulo: 'Aplicação de teto de segurança por tomada',
        detalhe: `${motivoTeto} Dose limitada a ${fmtNum(proto.maxMgDose)} mg.`
      });
    } else {
      mgDose = mgDoseBruta;
      passosCalculo.push({
        passo: 2,
        titulo: 'Conferência de teto por tomada',
        detalhe: `Dose calculada (${fmtNum(Math.round(mgDose * 10) / 10)} mg) está dentro do teto seguro (máx. ${fmtNum(proto.maxMgDose)} mg).`
      });
    }

    if (proto.maxMgDia && mgDose * tomadas > proto.maxMgDia) {
      mgDose = proto.maxMgDia / tomadas;
      limitadoTeto = true;
      motivoTeto = `Dose diária acumulada ultrapassaria o teto de ${fmtNum(proto.maxMgDia)} mg/dia.`;
      passosCalculo.push({
        passo: 3,
        titulo: 'Aplicação de teto diário acumulado',
        detalhe: `${motivoTeto} Fracionado em ${tomadas} tomadas de ${fmtNum(Math.round(mgDose * 10) / 10)} mg.`
      });
    }
  } else {
    const mgDiaBruta = peso * proto.doseMgKgDia;
    passosCalculo.push({
      passo: 1,
      titulo: 'Cálculo da dose teórica diária total',
      detalhe: `${fmtNum(peso)} kg × ${fmtNum(proto.doseMgKgDia)} mg/kg/dia = ${fmtNum(Math.round(mgDiaBruta * 10) / 10)} mg/dia.`
    });

    let mgDiaFinal = mgDiaBruta;
    if (proto.maxMgDia && mgDiaBruta > proto.maxMgDia) {
      mgDiaFinal = proto.maxMgDia;
      limitadoTeto = true;
      motivoTeto = `Dose diária calculada (${fmtNum(Math.round(mgDiaBruta))} mg/dia) excedeu o teto adulto de ${fmtNum(proto.maxMgDia)} mg/dia.`;
      passosCalculo.push({
        passo: 2,
        titulo: 'Aplicação de teto diário de segurança',
        detalhe: `${motivoTeto} Dose diária fixada em ${fmtNum(proto.maxMgDia)} mg/dia.`
      });
    } else {
      passosCalculo.push({
        passo: 2,
        titulo: 'Conferência de teto diário',
        detalhe: `Dose diária (${fmtNum(Math.round(mgDiaFinal * 10) / 10)} mg/dia) está abaixo do teto máximo de ${fmtNum(proto.maxMgDia)} mg/dia.`
      });
    }

    mgDose = mgDiaFinal / tomadas;
    passosCalculo.push({
      passo: 3,
      titulo: 'Divisão por frequência de administrações',
      detalhe: `${fmtNum(Math.round(mgDiaFinal * 10) / 10)} mg/dia ÷ ${tomadas} tomadas/dia = ${fmtNum(Math.round(mgDose * 10) / 10)} mg por tomada.`
    });

    if (proto.maxMgDose && mgDose > proto.maxMgDose) {
      mgDose = proto.maxMgDose;
      limitadoTeto = true;
    }
  }

  if (proto.isGotas) {
    const gotasPorMl = proto.gotasPorMl || 20;
    const mgPorGota = proto.mgPorMl / gotasPorMl;
    const gotas = Math.max(1, Math.round(mgDose / mgPorGota));
    const mgReal = Math.round(gotas * mgPorGota * 10) / 10;
    const mlReal = Math.round((gotas / gotasPorMl) * 100) / 100;
    const mgKgDiaEntregue = Math.round(((mgReal * tomadas) / peso) * 10) / 10;

    passosCalculo.push({
      passo: 4,
      titulo: 'Conversão para número inteiro de gotas',
      detalhe: `Concentração: ${proto.mgPorMl} mg/mL (${gotasPorMl} gotas/mL → 1 gota = ${fmtNum(Math.round(mgPorGota * 100) / 100)} mg). ${fmtNum(Math.round(mgDose * 10) / 10)} mg ÷ ${fmtNum(Math.round(mgPorGota * 100) / 100)} mg/gota = ${gotas} gotas por tomada.`
    });
    passosCalculo.push({
      passo: 5,
      titulo: 'Dose final real entregue',
      detalhe: `${gotas} gotas (${fmtNum(mgReal)} mg) × ${tomadas} tomadas/dia ÷ ${fmtNum(peso)} kg = ${fmtNum(mgKgDiaEntregue)} mg/kg/dia entregue.`
    });

    return {
      proto,
      peso,
      tipoSaida: 'gotas',
      gotasDose: gotas,
      mgDose: mgReal,
      mlDose: mlReal,
      mgDia: Math.round(mgReal * tomadas * 10) / 10,
      mgKgDiaEntregue,
      doseLabel: `${gotas} gotas`,
      doseDetalhe: `${fmtNum(mgReal)} mg por tomada (≈ ${fmtNum(mlReal)} mL) • ${fmtNum(mgKgDiaEntregue)} mg/kg/dia entregue`,
      limitadoTeto,
      motivoTeto,
      posologiaFormatada: `Dar ${gotas} gotas (${fmtNum(mgReal)} mg) por via oral, ${proto.intervaloTexto}${proto.duracaoPadrao && !/dose [uú]nica/i.test(proto.duracaoPadrao) ? `, por ${proto.duracaoPadrao}` : ''}.`,
      passosCalculo,
      alertasSeguranca,
      idadeMeses
    };
  }

  const mlBruto = mgDose / proto.mgPorMl;
  const passo = proto.passoVolume || (mlBruto < 1 ? 0.1 : 0.5);
  const mlDose = Math.max(passo, Math.round(mlBruto / passo) * passo);
  const mlTxt = fmtNum(Math.round(mlDose * 10) / 10);
  const mgReal = Math.round(mlDose * proto.mgPorMl * 10) / 10;
  const mgKgDiaEntregue = Math.round(((mgReal * tomadas) / peso) * 10) / 10;

  passosCalculo.push({
    passo: 4,
    titulo: 'Conversão volumétrica e arredondamento prático',
    detalhe: `${fmtNum(Math.round(mgDose * 10) / 10)} mg ÷ ${proto.mgPorMl} mg/mL = ${fmtNum(Math.round(mlBruto * 100) / 100)} mL. Arredondado para passo de medição de ${fmtNum(passo)} mL com seringa dosadora: ${mlTxt} mL (${fmtNum(mgReal)} mg).`
  });
  passosCalculo.push({
    passo: 5,
    titulo: 'Dose final real entregue',
    detalhe: `${mlTxt} mL (${fmtNum(mgReal)} mg) × ${tomadas} tomadas/dia ÷ ${fmtNum(peso)} kg = ${fmtNum(mgKgDiaEntregue)} mg/kg/dia entregue.`
  });

  return {
    proto,
    peso,
    tipoSaida: 'ml',
    mlDose: Math.round(mlDose * 10) / 10,
    mgDose: mgReal,
    mgDia: Math.round(mgReal * tomadas * 10) / 10,
    mgKgDiaEntregue,
    doseLabel: `${mlTxt} mL`,
    doseDetalhe: `${fmtNum(mgReal)} mg por tomada • ${fmtNum(mgKgDiaEntregue)} mg/kg/dia entregue`,
    limitadoTeto,
    motivoTeto,
    posologiaFormatada: `Dar ${mlTxt} mL (${fmtNum(mgReal)} mg) por via oral, ${proto.intervaloTexto}${proto.duracaoPadrao && !/dose [uú]nica/i.test(proto.duracaoPadrao) ? `, por ${proto.duracaoPadrao}` : ''}.`,
    passosCalculo,
    alertasSeguranca,
    idadeMeses
  };
}

/* ======================================================================
   3. CURB-65 (ESTRATIFICAÇÃO DE RISCO EM PAC)
====================================================================== */
export function calcularCurb65(fatores = {}) {
  let pontos = 0;
  if (fatores.c) pontos += 1;
  if (fatores.u) pontos += 1;
  if (fatores.r) pontos += 1;
  if (fatores.b) pontos += 1;
  if (fatores.idade65) pontos += 1;

  let estratificacao = '';
  let severidade = 'ok';
  let mortalidade = '';
  let localTratamento = '';
  let condutas = [];

  if (pontos <= 1) {
    estratificacao = 'BAIXO RISCO';
    severidade = 'ok';
    mortalidade = pontos === 0 ? '0,6%' : '2,7%';
    localTratamento = 'Ambulatorial (Tratamento Domiciliar / UBS)';
    condutas = [
      'Tratamento ambulatorial seguro: iniciar antimicrobiano oral de 1ª linha (Amoxicilina 500 mg 8/8h por 5 a 7 dias; ou Azitromicina 500 mg/dia por 3–5 dias em caso de alergia a beta-lactâmicos).',
      'Orientar repouso, hidratação oral copiosa e controle térmico com dipirona ou paracetamol.',
      'Orientar sinais de alerta (piora da falta de ar, cianose, confusão mental ou febre persistente após 48–72h).',
      'Reavaliação clínica obrigatória na UBS em 48 a 72 horas.'
    ];
  } else if (pontos === 2) {
    estratificacao = 'RISCO INTERMEDIÁRIO';
    severidade = 'warn';
    mortalidade = '6,8% a 9,2%';
    localTratamento = 'Considerar Internação Hospitalar Breve ou Observação Supervisionada (UPA)';
    condutas = [
      'Avaliar internação em enfermaria ou observação supervisionada em UPA (especialmente se SpO2 < 92%, comorbidades descompensadas ou vulnerabilidade social).',
      'Opção terapêutica: Betalactâmico (Amoxicilina+Clavulanato) associado a Macrolídeo (Azitromicina/Claritromicina).',
      'Se optar por tratamento domiciliar, assegurar cuidador presente, boa tolerância à via oral e reavaliação médica em 24h.'
    ];
  } else {
    estratificacao = pontos >= 4 ? 'ALTO RISCO (MUITO GRAVE)' : 'ALTO RISCO';
    severidade = 'danger';
    mortalidade = pontos === 3 ? '14,0%' : '27,8% a 30%';
    localTratamento = pontos >= 4 ? 'INTERNAÇÃO HOSPITALAR URGENTE — Avaliar Leito de UTI' : 'INTERNAÇÃO HOSPITALAR URGENTE (Enfermaria / Suporte)';
    condutas = [
      'Encaminhamento IMEDIATO à Emergência Hospitalar / Acionar SAMU 192.',
      'Oxigenoterapia suplementar se SpO2 < 92% (alvo 92–96%; em DPOC com retenção de CO2 alvo 88–92%).',
      'Acesso venoso calibroso, hidratação volêmica cautelosa e coleta de hemoculturas.',
      'Iniciar 1ª dose de antibiótico venoso ainda na unidade se houver atraso previsto no transporte hospitalar (> 1 hora).'
    ];
  }

  return {
    pontos,
    estratificacao,
    severidade,
    mortalidade,
    localTratamento,
    condutas,
    podeTratarUbs: pontos <= 1
  };
}

/* ======================================================================
   4. CHA₂DS₂-VASc (FIBRILAÇÃO ATRIAL NÃO VALVAR)
====================================================================== */
export function calcularCha2ds2Vasc(fatores = {}) {
  let pontos = 0;
  if (fatores.ic) pontos += 1;
  if (fatores.has) pontos += 1;
  if (fatores.idade75) pontos += 2;
  else if (fatores.idade65a74) pontos += 1;
  if (fatores.dm) pontos += 1;
  if (fatores.avcAit) pontos += 2;
  if (fatores.vascular) pontos += 1;
  if (fatores.sexoFeminino) pontos += 1;

  const tabelaRiscoAnual = [
    '0,2%', '0,6%', '2,2%', '3,2%', '4,8%', '7,2%', '9,7%', '11,2%', '10,8%', '12,2%'
  ];
  const riscoAvcAno = tabelaRiscoAnual[Math.min(pontos, 9)];
  const isFem = Boolean(fatores.sexoFeminino);
  let recomendacao = '';
  let severidade = 'ok';

  if ((!isFem && pontos >= 2) || (isFem && pontos >= 3)) {
    severidade = 'danger';
    recomendacao =
      'ANTICOAGULAÇÃO ORAL INDICADA (Classe I): Preferir DOAC (apixabana/rivaroxabana via CEAF/protocolo) ou Varfarina (REMUME, meta INR 2,0–3,0). Evitar antiagregação isolada como substituta.';
  } else if ((!isFem && pontos === 1) || (isFem && pontos === 2)) {
    severidade = 'warn';
    recomendacao =
      'CONSIDERAR ANTICOAGULAÇÃO ORAL (Classe IIa): Avaliar risco hemorrágico (HAS-BLED) e preferência do paciente para iniciar anticoagulante oral.';
  } else {
    severidade = 'ok';
    recomendacao =
      'BAIXO RISCO TROMBOEMBÓLICO: Não há indicação de terapia antitrombótica (nem anticoagulante, nem AAS). Reavaliar fatores de risco anualmente.';
  }

  return {
    pontos,
    riscoAvcAno,
    recomendacao,
    severidade
  };
}

/* ======================================================================
   5. HAS-BLED (RISCO HEMORRÁGICO EM FIBRILAÇÃO ATRIAL)
====================================================================== */
export function calcularHasBled(fatores = {}) {
  let pontos = 0;
  if (fatores.h) pontos += 1;
  if (fatores.aRenal) pontos += 1;
  if (fatores.aHepatico) pontos += 1;
  if (fatores.s) pontos += 1;
  if (fatores.b) pontos += 1;
  if (fatores.l) pontos += 1;
  if (fatores.e) pontos += 1;
  if (fatores.dDrogas) pontos += 1;
  if (fatores.dAlcool) pontos += 1;

  const tabelaTaxaHemorragia = [
    '1,1%', '1,0%', '1,9%', '3,7%', '8,7%', '12,5%', '13,0%', '15,0%', '18,0%', '19,5%'
  ];
  const taxaHemorragiaAno = tabelaTaxaHemorragia[Math.min(pontos, 9)];

  let estrato = '';
  let severidade = 'ok';
  let recomendacao = '';
  let condutas = [];

  if (pontos >= 3) {
    estrato = 'ALTO RISCO DE SANGRAMENTO (HAS-BLED >= 3)';
    severidade = 'danger';
    recomendacao =
      'Alto risco de sangramento maior. IMPORTANTE: HAS-BLED elevado NÃO contraindica a anticoagulação se o CHA₂DS₂-VASc indicar benefício clínico favorável. Deve-se atuar ativamente nos fatores modificáveis!';
    condutas = [
      'Controle pressórico rigoroso (meta PAS < 130–140 mmHg sustentada).',
      'Descontinuar AINEs e antiagregantes plaquetários desnecessários (evitar dupla/tripla terapia antitrombótica prolongada).',
      'Cessação ou redução drástica do consumo etílico abusivo.',
      'Se em uso de Varfarina com INR lábil: migrar para DOAC (Apixabana/Rivaroxabana via CEAF) ou realizar controle quinzenal de INR visando TTR > 65–70%.',
      'Encurtar o intervalo de retorno e monitoramento laboratorial (hemograma, função renal e hepática a cada 1 a 3 meses).'
    ];
  } else {
    estrato = pontos === 2 ? 'RISCO MODERADO DE SANGRAMENTO' : 'BAIXO RISCO DE SANGRAMENTO';
    severidade = 'ok';
    recomendacao =
      'Risco hemorrágico baixo a moderado. Manter plano de anticoagulação oral conforme indicação do CHA₂DS₂-VASc com monitoramento de rotina.';
    condutas = [
      'Manter monitoramento anual de função renal e hepática.',
      'Orientar o paciente sobre sinais de sangramento maior (fezes escuras como piche, hematúria, hematomas espontâneos extensos).',
      'Alertar contra o uso inadvertido de anti-inflamatórios (AINEs) por automedicação.'
    ];
  }

  return {
    pontos,
    taxaHemorragiaAno,
    estrato,
    severidade,
    recomendacao,
    condutas
  };
}

/* ======================================================================
   6. RISCO CARDIOVASCULAR APS (SBC 2017/2020) & CLASSIFICAÇÃO DE PA (SBH 2020)
====================================================================== */
export function classificarPressaoArterial(pasVal, padVal) {
  const pas = Number(pasVal);
  const pad = Number(padVal);

  if (!Number.isFinite(pas) || !Number.isFinite(pad)) {
    return null;
  }

  if (pas < 60 || pas > 280 || pad < 30 || pad > 180) {
    return {
      invalido: true,
      motivo: 'Valores pressóricos fora dos limites fisiológicos plausíveis (PAS 60–280, PAD 30–180 mmHg).'
    };
  }

  if (pas <= pad) {
    return {
      invalido: true,
      motivo: 'Inconsistência fisiológica: a Pressão Sistólica (PAS) deve ser estritamente superior à Diastólica (PAD).'
    };
  }

  let estagio = 'otima';
  let rotulo = 'Pressão Arterial Ótima';
  let fenotipo = 'normotensao';
  let severidade = 'ok';
  let condutaPa = 'Estimular e manter estilo de vida saudável. Reavaliação clínica anual.';

  const isHsi = pas >= 140 && pad < 90;
  const isHdi = pas < 140 && pad >= 90;

  if (pas >= 180 || pad >= 110) {
    estagio = 'estagio_3';
    severidade = 'danger';
    if (isHsi) {
      rotulo = 'Hipertensão Sistólica Isolada — Estágio 3';
      fenotipo = 'sistolica_isolada';
    } else if (isHdi) {
      rotulo = 'Hipertensão Diastólica Isolada — Estágio 3';
      fenotipo = 'diastolica_isolada';
    } else {
      rotulo = 'Hipertensão Arterial Sistêmica — Estágio 3 (Grave)';
      fenotipo = 'sistolo_diastolica';
    }
    condutaPa = 'Hipertensão Estágio 3: Iniciar imediatamente terapia combinada (2 ou 3 fármacos em doses plenas). Investigar lesão aguda de órgão-alvo. Se dor torácica, dispneia, déficit neurológico agudo ou cefaleia súbita intensa, encaminhar à emergência hospitalar.';
  } else if (pas >= 160 || pad >= 100) {
    estagio = 'estagio_2';
    severidade = 'danger';
    if (isHsi) {
      rotulo = 'Hipertensão Sistólica Isolada — Estágio 2';
      fenotipo = 'sistolica_isolada';
    } else if (isHdi) {
      rotulo = 'Hipertensão Diastólica Isolada — Estágio 2';
      fenotipo = 'diastolica_isolada';
    } else {
      rotulo = 'Hipertensão Arterial Sistêmica — Estágio 2';
      fenotipo = 'sistolo_diastolica';
    }
    condutaPa = 'Hipertensão Estágio 2: Iniciar terapia combinada (IECA/BRA + Tiazídico ou BCC) associada a mudanças no estilo de vida. Meta pressórica < 130x80 mmHg. Retorno em 30 dias para titulação.';
  } else if (pas >= 140 || pad >= 90) {
    estagio = 'estagio_1';
    severidade = 'warn';
    if (isHsi) {
      rotulo = 'Hipertensão Sistólica Isolada — Estágio 1';
      fenotipo = 'sistolica_isolada';
    } else if (isHdi) {
      rotulo = 'Hipertensão Diastólica Isolada — Estágio 1';
      fenotipo = 'diastolica_isolada';
    } else {
      rotulo = 'Hipertensão Arterial Sistêmica — Estágio 1';
      fenotipo = 'sistolo_diastolica';
    }
    condutaPa = 'Hipertensão Estágio 1: Se risco CV baixo/intermediário, considerar MEV por até 3 meses. Se risco CV alto ou falha de MEV, iniciar monoterapia anti-hipertensiva (IECA, BRA, BCC ou Tiazídico). Meta < 130x80 mmHg.';
  } else if (pas >= 130 || pad >= 85) {
    estagio = 'pre_hipertensao';
    rotulo = 'Pré-Hipertensão';
    fenotipo = 'pre_hipertensao';
    severidade = 'warn';
    condutaPa = 'Pré-Hipertensão: Modificações intensivas de estilo de vida (dieta DASH, restrição de sódio < 2g/dia, exercícios físicos). Se risco CV muito alto ou DM/DRC associada, considerar intervenção medicamentosa precoce. Reavaliar em 3 a 6 meses.';
  } else if (pas >= 120 || pad >= 80) {
    estagio = 'normal';
    rotulo = 'Pressão Arterial Normal';
    fenotipo = 'normotensao';
    severidade = 'ok';
    condutaPa = 'Pressão Arterial Normal: Manter medidas saudáveis de estilo de vida. Reavaliação anual na APS.';
  }

  return {
    pas,
    pad,
    estagio,
    rotulo,
    fenotipo,
    hipertenso: pas >= 140 || pad >= 90,
    alertaUrgencia: pas >= 180 || pad >= 110,
    severidade,
    condutaPa
  };
}

export function calcularRiscoCardiovascularAps(dados = {}) {
  const idade = Number(dados.idade);
  const pas = Number(dados.pas);
  const pad = Number(dados.pad);
  const ct = Number(dados.colesterolTotal);
  const hdl = Number(dados.hdl);
  const isFem = dados.sexo === 'F';
  const paTratada = Boolean(dados.paTratada);

  const temPas = Number.isFinite(pas) && pas > 0;
  const temPad = Number.isFinite(pad) && pad > 0;
  const classificacaoPa = temPas && temPad ? classificarPressaoArterial(pas, pad) : null;

  if (classificacaoPa?.invalido) {
    return {
      categoria: 'DADOS INCONSISTENTES',
      severidade: 'danger',
      metaLdl: '—',
      metaPa: '—',
      conduta: classificacaoPa.motivo,
      classificacaoPa: null
    };
  }

  const condicaoPrevia =
    dados.doencaAterosclerotica || dados.drcTfgMenor60 || dados.diabetes;

  const dadosCompletos =
    (dados.sexo === 'M' || dados.sexo === 'F') &&
    idade >= 18 &&
    temPas &&
    temPad &&
    ct >= 70 &&
    hdl >= 15;

  if (!condicaoPrevia && !dadosCompletos) {
    return {
      categoria: 'DADOS INCOMPLETOS',
      severidade: 'info',
      metaLdl: '—',
      metaPa: '—',
      conduta:
        'Informe sexo, idade (>= 18), PAS, PAD, colesterol total e HDL-c (ou assinale doença aterosclerótica, diabetes ou DRC) para estratificar o risco cardiovascular.',
      classificacaoPa
    };
  }

  if (dados.doencaAterosclerotica) {
    return {
      categoria: 'MUITO ALTO RISCO (Prevenção Secundária)',
      percentualRisco: 'Risco pré-determinado (> 20% em 10 anos)',
      severidade: 'danger',
      metaLdl: '< 50 mg/dL (e redução >= 50% do basal)',
      metaPa: '< 130 x 80 mmHg (se tolerado)',
      conduta:
        'Prevenção secundária mandatória (SBC 2017/2020): Estatina de alta potência (Atorvastatina 40–80 mg ou Sinvastatina 40 mg) associada a AAS 100 mg/dia e IECA/BRA.',
      classificacaoPa,
      explicacaoMetodo:
        'Paciente enquadrado diretamente em Muito Alto Risco por presença de doença aterosclerótica clinicamente manifesta, dispensando cálculo de escore probabilístico.'
    };
  }

  if (dados.drcTfgMenor60 || dados.diabetes) {
    const motivos = [];
    if (dados.diabetes) motivos.push('Diabetes Mellitus');
    if (dados.drcTfgMenor60) motivos.push('DRC com TFG < 60 mL/min/1,73m²');
    return {
      categoria: 'ALTO RISCO (Condição Pré-existente)',
      percentualRisco: 'Risco pré-determinado (Alto risco cardiovascular)',
      severidade: 'danger',
      metaLdl: '< 70 mg/dL (ou < 50 mg/dL se DM com lesão de órgão-alvo)',
      metaPa: '< 130 x 80 mmHg',
      conduta: `Indicação formal de Estatina de moderada a alta potência (Sinvastatina 20–40 mg ou Atorvastatina) devido a: ${motivos.join(' e ')}. Controle glicêmico e nefroproteção com IECA ou BRA.`,
      classificacaoPa,
      explicacaoMetodo:
        'Enquadramento direto em Alto Risco conforme Diretriz Brasileira de Dislipidemias (SBC 2017/2020) para pacientes com DM ou DRC significativa.'
    };
  }

  let pontos = 0;

  if (isFem) {
    if (idade >= 75) pontos += 12;
    else if (idade >= 70) pontos += 11;
    else if (idade >= 65) pontos += 10;
    else if (idade >= 60) pontos += 9;
    else if (idade >= 55) pontos += 8;
    else if (idade >= 50) pontos += 7;
    else if (idade >= 45) pontos += 5;
    else if (idade >= 40) pontos += 4;
    else if (idade >= 35) pontos += 2;

    if (hdl >= 60) pontos -= 2;
    else if (hdl >= 50) pontos -= 1;
    else if (hdl < 35) pontos += 2;
    else if (hdl < 45) pontos += 1;

    if (ct >= 280) pontos += 5;
    else if (ct >= 240) pontos += 4;
    else if (ct >= 200) pontos += 3;
    else if (ct >= 160) pontos += 1;

    if (paTratada) {
      if (pas >= 160) pontos += 7;
      else if (pas >= 150) pontos += 6;
      else if (pas >= 140) pontos += 5;
      else if (pas >= 130) pontos += 3;
      else if (pas >= 120) pontos += 2;
      else pontos -= 1;
    } else {
      if (pas >= 160) pontos += 5;
      else if (pas >= 150) pontos += 4;
      else if (pas >= 140) pontos += 2;
      else if (pas >= 130) pontos += 1;
      else if (pas < 120) pontos -= 3;
    }

    if (dados.tabagismo) pontos += 3;
  } else {
    if (idade >= 75) pontos += 15;
    else if (idade >= 70) pontos += 14;
    else if (idade >= 65) pontos += 12;
    else if (idade >= 60) pontos += 11;
    else if (idade >= 55) pontos += 10;
    else if (idade >= 50) pontos += 8;
    else if (idade >= 45) pontos += 7;
    else if (idade >= 40) pontos += 5;
    else if (idade >= 35) pontos += 2;

    if (hdl >= 60) pontos -= 2;
    else if (hdl >= 50) pontos -= 1;
    else if (hdl < 35) pontos += 2;
    else if (hdl < 45) pontos += 1;

    if (ct >= 280) pontos += 4;
    else if (ct >= 240) pontos += 3;
    else if (ct >= 200) pontos += 2;
    else if (ct >= 160) pontos += 1;

    if (paTratada) {
      if (pas >= 160) pontos += 4;
      else if (pas >= 140) pontos += 3;
      else if (pas >= 130) pontos += 2;
      else if (pas >= 120) pontos += 1;
    } else {
      if (pas >= 160) pontos += 3;
      else if (pas >= 140) pontos += 2;
      else if (pas >= 130) pontos += 1;
    }

    if (dados.tabagismo) pontos += 4;
  }

  let categoria = '';
  let severidade = 'ok';
  let metaLdl = '';
  let metaPa = '< 140 x 90 mmHg';
  let conduta = '';
  let percentualRisco = '';

  const altoRiscoHomem = pontos >= 13;
  const intermediarioHomem = pontos >= 7 && pontos < 13;
  const altoRiscoMulher = pontos >= 10;
  const intermediarioMulher = pontos >= 7 && pontos < 10;

  const isAlto = (!isFem && altoRiscoHomem) || (isFem && altoRiscoMulher);
  const isIntermediario = (!isFem && intermediarioHomem) || (isFem && intermediarioMulher);

  if (isAlto) {
    categoria = isFem ? 'ALTO RISCO (> 10% em 10 anos)' : 'ALTO RISCO (> 20% em 10 anos)';
    percentualRisco = isFem ? '> 10% de eventos CV em 10 anos' : '> 20% de eventos CV em 10 anos';
    severidade = 'danger';
    metaLdl = '< 70 mg/dL';
    metaPa = '< 130 x 80 mmHg';
    conduta =
      'Indicação de Estatina de moderada a alta intensidade (Sinvastatina 20–40 mg/dia à noite). Metas estritas de MEV e controle rigoroso da PA.';
  } else if (isIntermediario) {
    categoria = isFem ? 'RISCO INTERMEDIÁRIO (5% a 10% em 10 anos)' : 'RISCO INTERMEDIÁRIO (5% a 20% em 10 anos)';
    percentualRisco = isFem ? '5% a 10% de eventos CV em 10 anos' : '5% a 20% de eventos CV em 10 anos';
    severidade = 'warn';
    metaLdl = '< 100 mg/dL';
    metaPa = classificacaoPa?.hipertenso ? '< 130 x 80 mmHg' : '< 140 x 90 mmHg';
    conduta =
      'Considerar Estatina de intensidade moderada (Sinvastatina 20 mg/dia) se LDL basal >= 100 mg/dL ou fatores agravantes (histórico familiar precoce, síndrome metabólica). Reavaliação anual.';
  } else {
    categoria = 'BAIXO RISCO (< 5% em 10 anos)';
    percentualRisco = '< 5% de eventos CV em 10 anos';
    severidade = 'ok';
    metaLdl = '< 130 mg/dL';
    metaPa = '< 140 x 90 mmHg';
    conduta =
      'Priorizar mudanças de estilo de vida (dieta cardioprotetora, atividade física aeróbica >= 150 min/semana, cessação do tabagismo). Reavaliação clínica a cada 1 a 2 anos.';
  }

  const explicacaoMetodo =
    'Escore de Risco Global (SBC 2017/2020 / Framingham): A PAS estratifica o risco probabilístico em 10 anos. A PAD é integrada para estadiamento hemodinâmico, identificação de hipertensão diastólica isolada e metas terapêuticas.';

  return {
    pontos,
    categoria,
    percentualRisco,
    severidade,
    metaLdl,
    metaPa,
    conduta,
    classificacaoPa,
    explicacaoMetodo
  };
}

/* ======================================================================
   7. ESCORE DE WELLS PARA TVP (TROMBOSE VENOSA PROFUNDA)
====================================================================== */
export function calcularWellsTvp(fatores = {}) {
  let pontos = 0;
  if (fatores.cancer) pontos += 1;
  if (fatores.paralisia) pontos += 1;
  if (fatores.acamado) pontos += 1;
  if (fatores.dorTrajeto) pontos += 1;
  if (fatores.edemaMembro) pontos += 1;
  if (fatores.edemaPanturrilha) pontos += 1;
  if (fatores.cacifo) pontos += 1;
  if (fatores.veiasColaterais) pontos += 1;
  if (fatores.tvpPrevia) pontos += 1;
  if (fatores.diagAlternativo) pontos -= 2;

  const provavel = pontos >= 2;
  const severidade = provavel ? 'danger' : pontos >= 1 ? 'warn' : 'ok';
  const estratoDicotomico = provavel ? 'TVP PROVÁVEL' : 'TVP IMPROVÁVEL';

  let estratoTris;
  let probEstimada;
  if (pontos >= 3) {
    estratoTris = 'Alta Probabilidade';
    probEstimada = '~75%';
  } else if (pontos >= 1) {
    estratoTris = 'Probabilidade Moderada';
    probEstimada = '~17%';
  } else {
    estratoTris = 'Baixa Probabilidade';
    probEstimada = '~3%';
  }

  let condutas = [];
  if (provavel) {
    condutas = [
      'Encaminhar para Ultrassonografia Doppler Venoso de Membros Inferiores em caráter de urgência.',
      'Não realizar massagens nem deambulação vigorosa no membro afetado.',
      'Se o tempo estimado para o exame for superior a 4–6 horas e o risco hemorrágico for baixo, considerar dose inicial de anticoagulante parenteral (ex.: Enoxaparina 1 mg/kg SC 12/12h).',
      'Não é necessário solicitar D-dímero quando a probabilidade pré-teste já for alta.'
    ];
  } else {
    condutas = [
      'Solicitar dosagem de D-dímero de alta sensibilidade como teste de exclusão inicial.',
      'D-dímero normal (< 500 ng/mL ou valor ajustado por idade [idade x 10 em > 50 anos]): TVP DESCARTADA com segurança (VPN > 99%).',
      'D-dímero elevado: realizar Ultrassom Doppler venoso para confirmação diagnóstica.',
      'Investigar diagnósticos alternativos na APS: celulite/erisipela, cisto de Baker roto, insuficiência venosa crônica ou rotura muscular (síndrome da pedrada).'
    ];
  }

  return {
    pontos,
    provavel,
    estratoDicotomico,
    estratoTris,
    probEstimada,
    severidade,
    condutas
  };
}

/* ======================================================================
   8. ESCORE DE WELLS PARA TEP (TROMBOEMBOLISMO PULMONAR)
====================================================================== */
export function calcularWellsTep(fatores = {}) {
  let pontos = 0;
  if (fatores.sintomasTvp) pontos += 3.0;
  if (fatores.diagAltMenosProvavel) pontos += 3.0;
  if (fatores.fcMaior100) pontos += 1.5;
  if (fatores.imobilizacaoCirurgia) pontos += 1.5;
  if (fatores.tepTvpPrevio) pontos += 1.5;
  if (fatores.hemoptise) pontos += 1.0;
  if (fatores.cancer) pontos += 1.0;

  pontos = Math.round(pontos * 10) / 10;
  const provavel = pontos > 4.0;
  const severidade = provavel ? 'danger' : pontos >= 2.0 ? 'warn' : 'ok';
  const estratoDicotomico = provavel ? 'TEP PROVÁVEL' : 'TEP IMPROVÁVEL';

  let estratoTris;
  let probEstimada;
  if (pontos > 6.0) {
    estratoTris = 'Alta Probabilidade Clínica';
    probEstimada = '> 65%';
  } else if (pontos >= 2.0) {
    estratoTris = 'Probabilidade Clínica Intermediária';
    probEstimada = '~30%';
  } else {
    estratoTris = 'Baixa Probabilidade Clínica';
    probEstimada = '< 10%';
  }

  let condutas = [];
  if (provavel) {
    condutas = [
      'Encaminhamento IMEDIATO para Serviço de Emergência Hospitalar (Angiotomografia de Tórax protocolada para TEP).',
      'Monitorização contínua de sinais vitais: oximetria de pulso contínua, PA e FC na unidade.',
      'Oxigenoterapia sob máscara ou cateter se SpO2 < 92%. Acesso venoso periférico calibroso.',
      'ATENÇÃO: Em caso de instabilidade hemodinâmica (PAS < 90 mmHg, choque obstrutivo), acionar SAMU com suporte avançado (UTI móvel).',
      'Não atrasar o transporte nem solicitar D-dímero em casos com TEP provável.'
    ];
  } else {
    condutas = [
      'Solicitar D-dímero de alta sensibilidade para triagem e exclusão diagnóstica.',
      'D-dímero negativo (< 500 ng/mL ou valor ajustado pela idade): TEP descartado sem necessidade de angiotomografia.',
      'D-dímero positivo: encaminhar para Angiotomografia pulmonar.',
      'Se o paciente tiver 0 pontos de Wells e preencher todos os critérios PERC (idade < 50, FC < 100, SpO2 >= 95%, sem edema unilateral, sem hemoptise, sem hormonioterapia, sem cirurgia recente, sem TVP/TEP prévio), o TEP pode ser descartado clinicamente.'
    ];
  }

  return {
    pontos,
    provavel,
    estratoDicotomico,
    estratoTris,
    probEstimada,
    severidade,
    condutas
  };
}

/* ======================================================================
   9. ESCORE DE CHILD-PUGH (CIRROSE HEPÁTICA)
====================================================================== */
export function calcularChildPugh(dados = {}) {
  const enc = Number(dados.encefalopatia) || 1;
  const asc = Number(dados.ascite) || 1;
  const bil = Number(dados.bilirrubina) || 1;
  const alb = Number(dados.albumina) || 1;
  const inr = Number(dados.inr) || 1;

  const pontos = enc + asc + bil + alb + inr;

  let classe = 'A';
  let descricao = '';
  let severidade = 'ok';
  let sobrevida1Ano = '';
  let sobrevida2Anos = '';
  let mortalidadeCirurgica = '';
  let condutas = [];

  if (pontos <= 6) {
    classe = 'A';
    descricao = 'Child-Pugh A — Doença Hepática Bem Compensada';
    severidade = 'ok';
    sobrevida1Ano = '100%';
    sobrevida2Anos = '85%';
    mortalidadeCirurgica = '~10%';
    condutas = [
      'Ajuste farmacológico: a maioria dos medicamentos de uso habitual pode ser utilizada com acompanhamento.',
      'Evitar AINEs mesmo em cirrose compensada (risco de descompensação com ascite, hemorragia digestiva e lesão renal). Preferir dipirona ou paracetamol (máx. 2 g/dia).',
      'Rastreamento periódico de Carcinoma Hepatocelular (CHC): Ultrassom de abdome total + Alfa-fetoproteína a cada 6 meses.',
      'Endoscopia Digestiva Alta (EDA) para rastreio de varizes de esôfago conforme protocolo.'
    ];
  } else if (pontos <= 9) {
    classe = 'B';
    descricao = 'Child-Pugh B — Comprometimento Funcional Significativo';
    severidade = 'warn';
    sobrevida1Ano = '80%';
    sobrevida2Anos = '60%';
    mortalidadeCirurgica = '~30%';
    condutas = [
      'Ajuste posológico obrigatório: reduzir a dose de fármacos com metabolização hepática em 25% a 50% ou aumentar intervalos.',
      'CONTRAINDICADOS: AINEs (absoluto), sedativos/benzodiazepínicos potentes (precipitam encefalopatia) e opioides em doses plenas.',
      'Manejo de ascite: restrição de sódio dietético (2 g/dia) associada a Espironolactona 100 mg + Furosemida 40 mg (relação 100:40).',
      'Encaminhar para acompanhamento conjunto com Hepatologia / Gastroenterologia via SISREG.'
    ];
  } else {
    classe = 'C';
    descricao = 'Child-Pugh C — Doença Hepática Descompensada Grave';
    severidade = 'danger';
    sobrevida1Ano = '45%';
    sobrevida2Anos = '35%';
    mortalidadeCirurgica = '75% a 80% (cirurgias eletivas formalmente contraindicadas)';
    condutas = [
      'Contraindicação da grande maioria de fármacos depurados pelo fígado. Risco extremo de toxicidade e encefalopatia.',
      'Uso de Lactulose via oral para manutenção de 2 a 3 evacuações pastosas/dia na encefalopatia.',
      'Profilaxia de Peritonite Bacteriana Espontânea (PBE) com antimicrobiano (Ciprofloxacino ou Sulfametoxazol+Trimetoprima) se indicado.',
      'Encaminhamento PRIORITÁRIO para centro especializado de avaliação de Transplante Hepático.'
    ];
  }

  return {
    pontos,
    classe,
    descricao,
    severidade,
    sobrevida1Ano,
    sobrevida2Anos,
    mortalidadeCirurgica,
    condutas
  };
}

/* ======================================================================
   CLASSE PRINCIPAL CALCULADORAS UBS (INTEGRAÇÃO E RENDERIZAÇÃO)
====================================================================== */
export class CalculadorasUbs {
  constructor(container, options = {}) {
    this.container = container;
    this.prescritor = options.prescritor || null;
    this.onNavigateTab = typeof options.onNavigateTab === 'function' ? options.onNavigateTab : null;
    this.onSendToSoap = typeof options.onSendToSoap === 'function' ? options.onSendToSoap : null;
    this.onToast = typeof options.onToast === 'function' ? options.onToast : () => {};

    this.subAbaAtiva = 'renal';

    this.state = {
      renal: { creatinina: '', idade: '', sexo: '', peso: '' },
      ped: {
        peso: '',
        protocoloId: 'amoxicilina-padrao',
        idadeValor: '',
        idadeUnidade: 'meses',
        suspeitaDengue: false,
        alergiaPenicilina: false,
        insuficienciaRenal: false,
        revisaoConfirmada: false
      },
      curb: { c: false, u: false, r: false, b: false, idade65: false },
      cha2: {
        ic: false,
        has: false,
        idade75: false,
        idade65a74: false,
        dm: false,
        avcAit: false,
        vascular: false,
        sexoFeminino: false
      },
      hasbled: {
        h: false,
        aRenal: false,
        aHepatico: false,
        s: false,
        b: false,
        l: false,
        e: false,
        dDrogas: false,
        dAlcool: false
      },
      rcv: {
        sexo: '',
        idade: '',
        pas: '',
        pad: '',
        paTratada: false,
        colesterolTotal: '',
        hdl: '',
        tabagismo: false,
        diabetes: false,
        drcTfgMenor60: false,
        doencaAterosclerotica: false
      },
      wellsTvp: {
        cancer: false,
        paralisia: false,
        acamado: false,
        dorTrajeto: false,
        edemaMembro: false,
        edemaPanturrilha: false,
        cacifo: false,
        veiasColaterais: false,
        tvpPrevia: false,
        diagAlternativo: false
      },
      wellsTep: {
        sintomasTvp: false,
        diagAltMenosProvavel: false,
        fcMaior100: false,
        imobilizacaoCirurgia: false,
        tepTvpPrevio: false,
        hemoptise: false,
        cancer: false
      },
      childPugh: {
        encefalopatia: 1,
        ascite: 1,
        bilirrubina: 1,
        albumina: 1,
        inr: 1
      }
    };

    if (this.container) {
      this.#bindEventos();
      this.render();
    }
  }

  setPrescritor(prescritor) {
    this.prescritor = prescritor;
  }

  ativarSubAba(subAbaId) {
    const resolvida = SUB_ABA_ALIASES[subAbaId] || subAbaId || 'renal';
    this.subAbaAtiva = resolvida;
    this.render();
  }

  #sincronizarPerfilNoPrescritor(flags = {}) {
    if (!this.prescritor) return false;
    if (typeof this.prescritor.aplicarPerfilClinico === 'function') {
      this.prescritor.aplicarPerfilClinico(flags);
      return true;
    }
    if (this.prescritor.contexto) {
      Object.assign(this.prescritor.contexto, flags);
      if (typeof this.prescritor.render === 'function') {
        this.prescritor.render();
      }
      return true;
    }
    return false;
  }

  #enviarItemAoPrescritor(itemPayload) {
    if (!this.prescritor || typeof this.prescritor.adicionarMedicamento !== 'function') {
      return false;
    }
    this.prescritor.adicionarMedicamento(itemPayload);
    if (this.onNavigateTab) {
      this.onNavigateTab('prescritor');
    }
    return true;
  }

  #emitirParaSoap(payload) {
    if (this.onSendToSoap) {
      this.onSendToSoap(payload);
    } else {
      copiarTexto(`[${payload.titulo}] ${payload.linhaResumo}`);
      this.onToast('Resultado copiado para a área de transferência.');
    }
  }

  #obterEntidadesCatalogoSemProtocolo() {
    try {
      const idx = obterIndice();
      const todos = idx.listarEntidades({ tipo: 'medicamento' });
      const chavesComProtocolo = new Set(
        PROTOCOLOS_DOSES_PEDIATRICAS.map((p) => normalizarAtivo(p.chaveAtivo || p.ativo))
      );
      return todos
        .filter((e) => !chavesComProtocolo.has(normalizarAtivo(e.chave)) && !chavesComProtocolo.has(normalizarAtivo(e.nome)))
        .slice(0, 80);
    } catch {
      return [];
    }
  }

  #renderAbaRenal() {
    const { creatinina, idade, sexo, peso } = this.state.renal;
    const sexoValido = sexo === 'F' || sexo === 'M';
    const res = sexoValido ? calcularCkdEpi2021(creatinina, idade, sexo) : null;
    const clcr = sexoValido ? calcularCockcroftGault(creatinina, idade, sexo, peso) : null;

    const resumoTexto = res
      ? `Creatinina ${fmtNum(creatinina)} mg/dL → TFG (CKD-EPI 2021): ${fmtNum(res.tfg)} mL/min/1,73m² (Estágio KDIGO ${res.estagio})${clcr !== null ? ` | ClCr (Cockcroft-Gault): ${fmtNum(clcr)} mL/min` : ''}.`
      : '';

    return `
<div class="calc-grid">
  <div class="card calc-form-card">
    <h3 class="calc-card-title">TFG Estimada — CKD-EPI 2021 (Sem Raça) & Cockcroft-Gault</h3>
    <p class="calc-card-sub">Estadiamento KDIGO e detecção automática de ajuste renal/geriátrico para o simulador de prescrição.</p>

    <div class="calc-fields-row">
      <label class="rx-field">
        <span>Creatinina Sérica (mg/dL)</span>
        <input type="number" step="0.01" min="0.1" max="25" class="input" data-calc-model="renal.creatinina" value="${escapeHtml(creatinina)}" />
      </label>
      <label class="rx-field">
        <span>Idade (anos, >= 18)</span>
        <input type="number" step="1" min="18" max="120" class="input" data-calc-model="renal.idade" value="${escapeHtml(idade)}" />
      </label>
      <label class="rx-field">
        <span>Sexo Biológico</span>
        <select class="input" data-calc-model="renal.sexo">
          <option value="" ${!sexo ? 'selected' : ''}>Selecione…</option>
          <option value="F" ${sexo === 'F' ? 'selected' : ''}>Feminino</option>
          <option value="M" ${sexo === 'M' ? 'selected' : ''}>Masculino</option>
        </select>
      </label>
      <label class="rx-field">
        <span>Peso (kg — p/ Cockcroft-Gault)</span>
        <input type="number" step="0.5" min="20" max="250" class="input" data-calc-model="renal.peso" value="${escapeHtml(peso)}" />
      </label>
    </div>
  </div>

  <div class="card calc-result-card calc-result-card--${res ? res.severidade : 'ok'}">
    ${
      res
        ? `
    <div class="calc-kpi-row">
      <div class="calc-kpi">
        <span class="calc-kpi__label">TFG CKD-EPI 2021</span>
        <strong class="calc-kpi__val">${fmtNum(res.tfg)} <small>mL/min/1,73m²</small></strong>
        <span class="ubs-badge ubs-badge--remume">Estágio KDIGO ${res.estagio}</span>
      </div>
      ${
        clcr !== null
          ? `
      <div class="calc-kpi">
        <span class="calc-kpi__label">ClCr (Cockcroft-Gault)</span>
        <strong class="calc-kpi__val">${fmtNum(clcr)} <small>mL/min</small></strong>
        <span class="calc-kpi__hint">Referência clássica de bula</span>
      </div>
      `
          : ''
      }
    </div>

    <p class="calc-result-desc"><strong>${escapeHtml(res.descricao)}</strong></p>
    <ul class="calc-conduta-list">
      ${res.condutas.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
    </ul>

    <div class="calc-actions-bar">
      <button
        type="button"
        class="btn btn--primary btn--sm"
        data-calc-sync-renal
        data-flag-renal="${res.flagClCrMenor30 ? '1' : '0'}"
        data-flag-idoso="${res.flagIdoso ? '1' : '0'}"
      >
        Sincronizar Perfil (${res.flagClCrMenor30 ? 'DRC < 30' : 'Sem DRC grave'}${res.flagIdoso ? ' + Idoso >= 65a' : ''}) na prescrição
      </button>
      <button
        type="button"
        class="btn btn--outline btn--sm"
        data-calc-send-soap
        data-soap-titulo="Função Renal"
        data-soap-destino="o"
        data-soap-resumo="${escapeHtml(resumoTexto)}"
      >
        📝 Enviar para Evolução SOAP
      </button>
      <button type="button" class="btn btn--ghost btn--sm" data-calc-copy-text="${escapeHtml(resumoTexto)}">
        📋 Copiar
      </button>
    </div>
    `
        : '<p class="calc-card-sub">Informe creatinina (> 0), idade (>= 18 anos) e sexo biológico.</p>'
    }
  </div>
</div>
`;
  }

  #renderAbaPediatria() {
    const { peso, protocoloId, idadeValor, idadeUnidade, suspeitaDengue, alergiaPenicilina, insuficienciaRenal, revisaoConfirmada } = this.state.ped;
    const opcoes = {
      idadeValor,
      idadeUnidade,
      contexto: { suspeitaDengue, alergiaPenicilina, insuficienciaRenal }
    };
    const res = calcularDosePediatrica(peso, protocoloId, opcoes);
    const gruposValidados = [...new Set(PROTOCOLOS_DOSES_PEDIATRICAS.map((p) => p.grupo))];
    const semProtocoloLista = this.#obterEntidadesCatalogoSemProtocolo();

    let resultado;
    if (!res) {
      resultado = `
<div class="calc-info-box">
  <strong>Orientações de Entrada Pediátrica:</strong>
  <p>Informe o <strong>peso da criança (em kg)</strong> e opcionalmente a idade exata para verificação de restrições neonatais/etárias e cálculo passo a passo.</p>
</div>`;
    } else if (res.semProtocolo) {
      resultado = `
<div class="calc-teto-alert">
  <strong>⚠ Bloqueio de Segurança — Cálculo Indisponível:</strong>
  <p>${escapeHtml(res.aviso)}</p>
  <small class="calc-muted-note">
    O Guia Clínico não deduz doses sem protocolo validado. Consulte o Nelson Tratado de Pediatria ou diretrizes da SBP.
  </small>
</div>`;
    } else if (res.foraDaFaixa) {
      resultado = `
<div class="calc-teto-alert">
  <strong>⚠ Atenção de Segurança Clínica:</strong>
  <p>${escapeHtml(res.aviso)}</p>
</div>`;
    } else {
      const proto = res.proto;
      const alertasCriticos = res.alertasSeguranca.filter((a) => a.gravidade === 'contraindicada');
      const outrosAlertas = res.alertasSeguranca.filter((a) => a.gravidade !== 'contraindicada');

      const alertasCriticosHtml = alertasCriticos.length
        ? alertasCriticos
            .map(
              (al) => `
<div class="calc-teto-alert">
  <strong class="calc-danger-title">${escapeHtml(al.titulo)}</strong>
  <p>${escapeHtml(al.descricao)}</p>
  <p class="calc-conduta-emphasis">Conduta: ${escapeHtml(al.conduta)}</p>
</div>`
            )
            .join('')
        : '';

      const outrosAlertasHtml = outrosAlertas.length
        ? outrosAlertas
            .map(
              (al) => `
<div class="calc-teto-alert calc-teto-alert--warn">
  <strong>${escapeHtml(al.titulo)}:</strong> ${escapeHtml(al.descricao)}
  <span class="calc-block-note"><strong>Recomendação:</strong> ${escapeHtml(al.conduta)}</span>
</div>`
            )
            .join('')
        : '';

      const passosHtml = res.passosCalculo?.length
        ? `
<div class="calc-passos-box">
  <strong class="calc-passos-title">Memorial de Cálculo Passo a Passo (Rastreabilidade):</strong>
  <ol class="calc-passos-list">
    ${res.passosCalculo.map((p) => `<li><strong>${escapeHtml(p.titulo)}:</strong> ${escapeHtml(p.detalhe)}</li>`).join('')}
  </ol>
</div>`
        : '';

      const infoApresentacao = `
<div class="calc-apres-header">
  <strong>Apresentação Selecionada:</strong> ${escapeHtml(proto.nome)}<br/>
  <span>Forma: <strong>${escapeHtml(proto.forma)}</strong> • Concentração: <strong>${escapeHtml(proto.concentracao)}</strong> • Via: <strong>${escapeHtml(proto.via)}</strong></span>
  ${proto.remumeN ? ` <span class="ubs-badge ubs-badge--remume">REMUME #${proto.remumeN}</span>` : ''}
</div>`;

      const statusNaoAvaliado = `
<div class="calc-status-meta">
  • <strong>Idade registrada:</strong> ${res.idadeMeses !== null ? `${fmtNum(Math.round(res.idadeMeses))} meses` : '<span class="calc-warn-inline">Não informada (Parâmetro não avaliado — confira a faixa etária do protocolo)</span>'}<br/>
  • <strong>Vigilância clínica:</strong> A ausência de alertas clínicos marcados não exclui interações farmacológicas ou hipersensibilidades não cadastradas.
</div>`;

      const resumoPedSoap = `Cálculo Pediátrico (Peso: ${fmtNum(res.peso)} kg) — ${proto.nome.split(' (')[0]} (${proto.concentracao}): ${res.posologiaFormatada}`;

      resultado = `
${infoApresentacao}
${alertasCriticosHtml}
${outrosAlertasHtml}

<div class="calc-kpi-row">
  <div class="calc-kpi">
    <span class="calc-kpi__label">Dose recomendada por tomada</span>
    <strong class="calc-kpi__val">${escapeHtml(res.doseLabel)}</strong>
    ${res.doseDetalhe ? `<small class="calc-kpi__sub">${escapeHtml(res.doseDetalhe)}</small>` : ''}
  </div>
  ${res.limitadoTeto ? `<div class="calc-teto-alert calc-teto-alert--warn">⚠ ${escapeHtml(res.motivoTeto || 'Dose limitada ao teto máximo de segurança (dose de adulto).')}</div>` : ''}
</div>

<div class="calc-rx-box">
  <strong>Posologia formatada para a prescrição:</strong>
  <p class="calc-rx-posologia">${escapeHtml(res.posologiaFormatada)}</p>
  ${proto.indicacao ? `<small class="calc-block-note"><strong>Indicação clínica protocolada:</strong> ${escapeHtml(proto.indicacao)}</small>` : ''}
  <small class="calc-block-note"><strong>Orientações de preparo e administração:</strong> ${escapeHtml(proto.orientacao)}</small>
  ${proto.contraindicacaoEtaria ? `<small class="calc-block-note calc-danger-text"><strong>Restrições etárias / neonatais:</strong> ${escapeHtml(proto.contraindicacaoEtaria)}</small>` : ''}
  ${proto.metadados?.fonte ? `<small class="calc-muted-note"><strong>Fonte de referência:</strong> ${escapeHtml(proto.metadados.fonte)} (Revisão: ${escapeHtml(proto.metadados.revisadoEm)})</small>` : ''}
</div>

${passosHtml}
${statusNaoAvaliado}

<div class="calc-confirma-box">
  <label class="calc-confirma-label">
    <input type="checkbox" data-calc-ped-check="revisaoConfirmada" ${revisaoConfirmada ? 'checked' : ''} />
    <span><strong>Revisão Clínica Obrigatória:</strong> Confirmo que revisei o cálculo passo a passo, a ausência de contraindicações e a apresentação antes de prescrever.</span>
  </label>
</div>

<div class="calc-actions-bar">
  <button
    type="button"
    class="btn btn--primary btn--sm"
    data-calc-add-ped
    ${alertasCriticos.length > 0 || !revisaoConfirmada ? 'disabled' : ''}
    title="${alertasCriticos.length > 0 ? 'Bloqueado por contraindicação crítica ativa' : !revisaoConfirmada ? 'Marque a confirmação de revisão clínica acima para habilitar o envio' : 'Enviar medicamento para o simulador de prescrição'}"
  >
    + Enviar para o simulador de prescrição
  </button>
  <button
    type="button"
    class="btn btn--outline btn--sm"
    data-calc-send-soap
    data-soap-titulo="Posologia Pediátrica"
    data-soap-destino="p"
    data-soap-resumo="${escapeHtml(resumoPedSoap)}"
    ${alertasCriticos.length > 0 || !revisaoConfirmada ? 'disabled' : ''}
  >
    📝 Enviar para Plano SOAP
  </button>
  ${alertasCriticos.length > 0 ? '<span class="calc-btn-hint calc-danger-text">Envio bloqueado por contraindicação crítica.</span>' : !revisaoConfirmada ? '<span class="calc-btn-hint">Confirmação de revisão humana pendente.</span>' : ''}
</div>`;
    }

    return `
<div class="calc-grid">
  <div class="card calc-form-card">
    <h3 class="calc-card-title">Calculadora de Dose Pediátrica por Peso</h3>
    <p class="calc-card-sub">Base estruturada de protocolos com verificação rigorosa de peso mínimo, teto diário, idade e contraindicações.</p>

    <div class="calc-fields-row">
      <label class="rx-field">
        <span>Peso da criança (kg) *</span>
        <input type="number" step="0.1" min="2" max="120" class="input" data-calc-model="ped.peso" value="${escapeHtml(peso)}" placeholder="Ex.: 14.5" />
      </label>
      <div class="rx-field">
        <span>Idade da criança</span>
        <div class="calc-idade-row">
          <input type="number" step="1" min="0" max="216" class="input" data-calc-model="ped.idadeValor" value="${escapeHtml(idadeValor)}" placeholder="Ex.: 18" aria-label="Valor da idade" />
          <select class="input calc-idade-unit" data-calc-model="ped.idadeUnidade" aria-label="Unidade da idade">
            <option value="meses" ${idadeUnidade === 'meses' ? 'selected' : ''}>meses</option>
            <option value="anos" ${idadeUnidade === 'anos' ? 'selected' : ''}>anos</option>
          </select>
        </div>
      </div>
      <label class="rx-field calc-span-2">
        <span>Medicamento / Protocolo Pediátrico Validado *</span>
        <select class="input" data-calc-model="ped.protocoloId">
          ${gruposValidados
            .map(
              (g) => `<optgroup label="✓ Protocolos Validados — ${escapeHtml(g)}">${PROTOCOLOS_DOSES_PEDIATRICAS.filter((p) => p.grupo === g)
                .map((p) => `<option value="${escapeHtml(p.id)}" ${p.id === protocoloId ? 'selected' : ''}>${escapeHtml(p.nome)}</option>`)
                .join('')}</optgroup>`
            )
            .join('')}
          ${
            semProtocoloLista.length
              ? `
          <optgroup label="⚠ Demais Fármacos do Catálogo (Sem Protocolo Pediátrico Cadastrado)">
            ${semProtocoloLista
              .map((e) => `<option value="sem-proto:${escapeHtml(e.chave)}" ${protocoloId === `sem-proto:${e.chave}` ? 'selected' : ''}>${escapeHtml(e.nome)} [Sem protocolo validado]</option>`)
              .join('')}
          </optgroup>`
              : ''
          }
        </select>
      </label>
    </div>

    <div class="calc-check-list">
      <span class="calc-check-group-title">Vigilância de Fatores Clínicos Modificadores:</span>
      <label class="calc-check-item">
        <input type="checkbox" data-calc-ped-check="suspeitaDengue" ${suspeitaDengue ? 'checked' : ''} />
        <span>Suspeita de Dengue ou outra Arbovirose aguda (bloqueia AINEs)</span>
      </label>
      <label class="calc-check-item">
        <input type="checkbox" data-calc-ped-check="alergiaPenicilina" ${alergiaPenicilina ? 'checked' : ''} />
        <span>Histórico comprovado de alergia a penicilinas / beta-lactâmicos</span>
      </label>
      <label class="calc-check-item">
        <input type="checkbox" data-calc-ped-check="insuficienciaRenal" ${insuficienciaRenal ? 'checked' : ''} />
        <span>Histórico de disfunção renal prévia / nefropatia</span>
      </label>
    </div>
  </div>

  <div class="card calc-result-card calc-result-card--ok">
    ${resultado}
  </div>
</div>
`;
  }

  #renderAbaCurb65() {
    const f = this.state.curb;
    const res = calcularCurb65(f);
    const resumoSoap = `Escore CURB-65: ${res.pontos}/5 ponto(s) — ${res.estratificacao} (Mortalidade 30d: ${res.mortalidade}). Local indicado: ${res.localTratamento}.`;

    const itens = [
      { key: 'c', label: 'C — Confusão Mental aguda (desorientação em tempo/espaço ou teste cognitivo alterado) (+1)' },
      { key: 'u', label: 'U — Ureia sérica > 50 mg/dL (ou BUN > 19 mg/dL) (+1)' },
      { key: 'r', label: 'R — Frequência Respiratória >= 30 irpm (taquipneia marcante) (+1)' },
      { key: 'b', label: 'B — Pressão Arterial: PAS < 90 mmHg ou PAD <= 60 mmHg (+1)' },
      { key: 'idade65', label: '65 — Idade >= 65 anos (+1)' }
    ];

    return `
<div class="calc-grid">
  <div class="card calc-form-card">
    <h3 class="calc-card-title">Escore CURB-65 (Pneumonia Adquirida na Comunidade)</h3>
    <p class="calc-card-sub">Estratificação de mortalidade em 30 dias e decisão de local de tratamento (ambulatorial vs. enfermaria vs. UTI).</p>

    <div class="calc-check-list">
      ${itens
        .map(
          (it) => `
      <label class="calc-check-item">
        <input type="checkbox" data-calc-curb="${escapeHtml(it.key)}" ${f[it.key] ? 'checked' : ''} />
        <span>${escapeHtml(it.label)}</span>
      </label>
      `
        )
        .join('')}
    </div>
  </div>

  <div class="card calc-result-card calc-result-card--${res.severidade}">
    <div class="calc-kpi-row">
      <div class="calc-kpi">
        <span class="calc-kpi__label">Pontuação CURB-65</span>
        <strong class="calc-kpi__val">${res.pontos} <small>ponto(s)</small></strong>
        <span class="ubs-badge ubs-badge--${res.severidade}">${escapeHtml(res.estratificacao)}</span>
      </div>
      <div class="calc-kpi">
        <span class="calc-kpi__label">Mortalidade Estimada</span>
        <strong class="calc-kpi__val">${escapeHtml(res.mortalidade)}</strong>
        <span class="calc-kpi__hint">Risco em 30 dias</span>
      </div>
    </div>

    <p class="calc-result-desc"><strong>Local de Tratamento Recomendado:</strong> ${escapeHtml(res.localTratamento)}</p>

    <ul class="calc-conduta-list">
      ${res.condutas.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
    </ul>

    <div class="calc-actions-bar">
      ${
        res.podeTratarUbs
          ? `
      <button type="button" class="btn btn--primary btn--sm" data-calc-add-amoxi>
        + Prescrever Amoxicilina 500 mg (Tratamento Domiciliar)
      </button>
      `
          : ''
      }
      <button
        type="button"
        class="btn btn--outline btn--sm"
        data-calc-send-soap
        data-soap-titulo="CURB-65"
        data-soap-destino="a"
        data-soap-resumo="${escapeHtml(resumoSoap)}"
      >
        📝 Enviar para Avaliação SOAP
      </button>
      <button type="button" class="btn btn--ghost btn--sm" data-calc-copy-text="${escapeHtml(resumoSoap)}">
        📋 Copiar
      </button>
    </div>
  </div>
</div>
`;
  }

  #renderAbaCha2() {
    const f = this.state.cha2;
    const res = calcularCha2ds2Vasc(f);
    const resumoSoap = `Escore CHA₂DS₂-VASc: ${res.pontos} ponto(s) (Risco estimado de AVC: ${res.riscoAvcAno}/ano) — ${res.recomendacao}`;

    const itens = [
      { key: 'ic', label: 'C — Insuficiência Cardíaca / Disfunção Sistólica VE (+1)' },
      { key: 'has', label: 'H — Hipertensão Arterial Sistêmica (+1)' },
      { key: 'idade75', label: 'A₂ — Idade >= 75 anos (+2)' },
      { key: 'dm', label: 'D — Diabetes Mellitus (+1)' },
      { key: 'avcAit', label: 'S₂ — AVC, AIT ou Tromboembolismo Prévio (+2)' },
      { key: 'vascular', label: 'V — Doença Vascular (IAM prévio, DAOP, placa aórtica) (+1)' },
      { key: 'idade65a74', label: 'A — Idade entre 65 e 74 anos (+1)' },
      { key: 'sexoFeminino', label: 'Sc — Sexo Feminino (+1 modificador)' }
    ];

    return `
<div class="calc-grid">
  <div class="card calc-form-card">
    <h3 class="calc-card-title">Escore CHA₂DS₂-VASc (Fibrilação Atrial Não Valvar)</h3>
    <p class="calc-card-sub">Estratificação do risco anual de AVC isquêmico e indicação de anticoagulação oral na APS.</p>

    <div class="calc-check-list">
      ${itens
        .map(
          (it) => `
      <label class="calc-check-item">
        <input type="checkbox" data-calc-cha2="${escapeHtml(it.key)}" ${f[it.key] ? 'checked' : ''} />
        <span>${escapeHtml(it.label)}</span>
      </label>
      `
        )
        .join('')}
    </div>
  </div>

  <div class="card calc-result-card calc-result-card--${res.severidade}">
    <div class="calc-kpi-row">
      <div class="calc-kpi">
        <span class="calc-kpi__label">Pontuação Total</span>
        <strong class="calc-kpi__val">${res.pontos} <small>ponto(s)</small></strong>
      </div>
      <div class="calc-kpi">
        <span class="calc-kpi__label">Risco Estimado de AVC / Ano</span>
        <strong class="calc-kpi__val">${escapeHtml(res.riscoAvcAno)}</strong>
      </div>
    </div>

    <p class="calc-result-desc">${escapeHtml(res.recomendacao)}</p>

    <div class="calc-actions-bar">
      ${
        res.severidade === 'danger'
          ? `
      <button type="button" class="btn btn--primary btn--sm" data-calc-add-varfarina>
        + Prescrever Varfarina 5 mg no simulador
      </button>
      `
          : ''
      }
      <button
        type="button"
        class="btn btn--outline btn--sm"
        data-calc-send-soap
        data-soap-titulo="CHA₂DS₂-VASc"
        data-soap-destino="a"
        data-soap-resumo="${escapeHtml(resumoSoap)}"
      >
        📝 Enviar para Avaliação SOAP
      </button>
      <button type="button" class="btn btn--ghost btn--sm" data-calc-copy-text="${escapeHtml(resumoSoap)}">
        📋 Copiar
      </button>
    </div>
  </div>
</div>
`;
  }

  #renderAbaHasBled() {
    const f = this.state.hasbled;
    const res = calcularHasBled(f);
    const resumoSoap = `Escore HAS-BLED: ${res.pontos} ponto(s) — ${res.estrato} (Taxa sangramento maior: ${res.taxaHemorragiaAno}/ano).`;

    const itens = [
      { key: 'h', label: 'H — Hipertensão Descontrolada (PAS > 160 mmHg sustentada) (+1)' },
      { key: 'aRenal', label: 'A — Disfunção Renal Crônica (diálise, transplante ou Cr >= 2,26 mg/dL) (+1)' },
      { key: 'aHepatico', label: 'A — Doença Hepática Crônica grave (cirrose, bilirrubina > 2x ou transaminases > 3x) (+1)' },
      { key: 's', label: 'S — Histórico prévio de Acidente Vascular Cerebral (AVC) (+1)' },
      { key: 'b', label: 'B — Histórico ou predisposição a Sangramento Maior (ex.: úlcera péptica hemorrágica recente) (+1)' },
      { key: 'l', label: 'L — INR Lábil em uso de varfarina (tempo em faixa terapêutica TTR < 60%) (+1)' },
      { key: 'e', label: 'E — Idade > 65 anos (+1)' },
      { key: 'dDrogas', label: 'D — Uso concomitante de Antiagregantes (AAS, clopidogrel) ou AINEs (+1)' },
      { key: 'dAlcool', label: 'D — Consumo abusivo de Álcool (>= 8 doses/semana) (+1)' }
    ];

    return `
<div class="calc-grid">
  <div class="card calc-form-card">
    <h3 class="calc-card-title">Escore HAS-BLED (Risco Hemorrágico em FA)</h3>
    <p class="calc-card-sub">Avaliação do risco de sangramento maior em anticoagulação oral e correção de fatores modificáveis.</p>

    <div class="calc-check-list">
      ${itens
        .map(
          (it) => `
      <label class="calc-check-item">
        <input type="checkbox" data-calc-hasbled="${escapeHtml(it.key)}" ${f[it.key] ? 'checked' : ''} />
        <span>${escapeHtml(it.label)}</span>
      </label>
      `
        )
        .join('')}
    </div>
  </div>

  <div class="card calc-result-card calc-result-card--${res.severidade}">
    <div class="calc-kpi-row">
      <div class="calc-kpi">
        <span class="calc-kpi__label">Pontuação HAS-BLED</span>
        <strong class="calc-kpi__val">${res.pontos} <small>ponto(s)</small></strong>
        <span class="ubs-badge ubs-badge--${res.severidade}">${escapeHtml(res.estrato)}</span>
      </div>
      <div class="calc-kpi">
        <span class="calc-kpi__label">Taxa de Sangramento Maior</span>
        <strong class="calc-kpi__val">${escapeHtml(res.taxaHemorragiaAno)} <small>/ ano</small></strong>
      </div>
    </div>

    <p class="calc-result-desc">${escapeHtml(res.recomendacao)}</p>

    <ul class="calc-conduta-list">
      ${res.condutas.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
    </ul>

    <div class="calc-actions-bar">
      <button
        type="button"
        class="btn btn--outline btn--sm"
        data-calc-send-soap
        data-soap-titulo="HAS-BLED"
        data-soap-destino="a"
        data-soap-resumo="${escapeHtml(resumoSoap)}"
      >
        📝 Enviar para Avaliação SOAP
      </button>
      <button type="button" class="btn btn--ghost btn--sm" data-calc-copy-text="${escapeHtml(resumoSoap)}">
        📋 Copiar
      </button>
    </div>
  </div>
</div>
`;
  }

  #renderAbaRcv() {
    const d = this.state.rcv;
    const res = calcularRiscoCardiovascularAps(d);
    const pa = res.classificacaoPa;
    const resumoSoap = `Estratificação Risco CV (SBC): ${res.categoria} | Meta LDL: ${res.metaLdl} | Meta PA: ${res.metaPa}${pa && !pa.invalido ? ` | Classificação PA: ${pa.rotulo} (${fmtNum(pa.pas)}x${fmtNum(pa.pad)} mmHg)` : ''}.`;

    return `
<div class="calc-grid">
  <div class="card calc-form-card">
    <h3 class="calc-card-title">Estratificação de Risco Cardiovascular & Pressórico</h3>
    <p class="calc-card-sub">Escore de Risco Global (SBC 2017/2020) com Classificação Hemodinâmica PAS/PAD (SBH 2020).</p>

    <div class="calc-fields-row">
      <label class="rx-field">
        <span>Sexo Biológico *</span>
        <select class="input" data-calc-model="rcv.sexo">
          <option value="" ${!d.sexo ? 'selected' : ''}>Selecione…</option>
          <option value="M" ${d.sexo === 'M' ? 'selected' : ''}>Masculino</option>
          <option value="F" ${d.sexo === 'F' ? 'selected' : ''}>Feminino</option>
        </select>
      </label>
      <label class="rx-field">
        <span>Idade (anos, >= 18) *</span>
        <input type="number" min="18" max="110" class="input" data-calc-model="rcv.idade" value="${escapeHtml(d.idade)}" placeholder="Ex.: 55" />
      </label>
      <label class="rx-field">
        <span>PAS — Sistólica (mmHg) *</span>
        <input type="number" min="60" max="280" class="input" data-calc-model="rcv.pas" value="${escapeHtml(d.pas)}" placeholder="Ex.: 145" />
      </label>
      <label class="rx-field">
        <span>PAD — Diastólica (mmHg) *</span>
        <input type="number" min="30" max="180" class="input" data-calc-model="rcv.pad" value="${escapeHtml(d.pad)}" placeholder="Ex.: 92" />
      </label>
      <label class="rx-field">
        <span>Colesterol Total (mg/dL) *</span>
        <input type="number" min="70" max="600" class="input" data-calc-model="rcv.colesterolTotal" value="${escapeHtml(d.colesterolTotal)}" placeholder="Ex.: 210" />
      </label>
      <label class="rx-field">
        <span>HDL-c (mg/dL) *</span>
        <input type="number" min="15" max="150" class="input" data-calc-model="rcv.hdl" value="${escapeHtml(d.hdl)}" placeholder="Ex.: 45" />
      </label>
    </div>

    <div class="calc-check-list">
      <span class="calc-check-group-title">Condições Clínicas de Alto Risco & Modificadores:</span>
      <label class="calc-check-item">
        <input type="checkbox" data-calc-rcv-flag="doencaAterosclerotica" ${d.doencaAterosclerotica ? 'checked' : ''} />
        <span>Doença Aterosclerótica Manifesta (IAM, Angina, AVC/AIT, DAOP, Revascularização)</span>
      </label>
      <label class="calc-check-item">
        <input type="checkbox" data-calc-rcv-flag="diabetes" ${d.diabetes ? 'checked' : ''} />
        <span>Diabetes Mellitus (Tipo 1 ou Tipo 2)</span>
      </label>
      <label class="calc-check-item">
        <input type="checkbox" data-calc-rcv-flag="drcTfgMenor60" ${d.drcTfgMenor60 ? 'checked' : ''} />
        <span>Doença Renal Crônica (TFG < 60 mL/min/1,73m² ou albuminúria)</span>
      </label>
      <label class="calc-check-item">
        <input type="checkbox" data-calc-rcv-flag="tabagismo" ${d.tabagismo ? 'checked' : ''} />
        <span>Tabagismo Atual (último ano)</span>
      </label>
      <label class="calc-check-item">
        <input type="checkbox" data-calc-rcv-flag="paTratada" ${d.paTratada ? 'checked' : ''} />
        <span>Pressão Arterial em Tratamento Medicamentoso</span>
      </label>
    </div>
  </div>

  <div class="card calc-result-card calc-result-card--${res.severidade}">
    <div class="calc-kpi-row">
      <div class="calc-kpi">
        <span class="calc-kpi__label">Estrato de Risco Cardiovascular</span>
        <strong class="calc-kpi__val">${escapeHtml(res.categoria)}</strong>
        ${res.percentualRisco ? `<span class="calc-kpi__hint">${escapeHtml(res.percentualRisco)}</span>` : ''}
      </div>
      <div class="calc-kpi">
        <span class="calc-kpi__label">Meta de LDL-colesterol</span>
        <strong class="calc-kpi__val">${escapeHtml(res.metaLdl)}</strong>
        <span class="calc-kpi__hint">Alvo terapêutico SBC</span>
      </div>
    </div>

    ${
      pa && !pa.invalido
        ? `
    <div class="calc-info-box">
      <strong>Classificação Hemodinâmica da PA (SBH 2020):</strong>
      <p>
        <strong>${escapeHtml(pa.rotulo)}</strong> (${fmtNum(pa.pas)} x ${fmtNum(pa.pad)} mmHg)
      </p>
      <p class="calc-muted-note">${escapeHtml(pa.condutaPa)}</p>
    </div>`
        : ''
    }

    <p class="calc-result-desc"><strong>Meta Pressórica Alvo:</strong> ${escapeHtml(res.metaPa)}</p>
    <p class="calc-result-desc"><strong>Diretriz Terapêutica:</strong> ${escapeHtml(res.conduta)}</p>

    ${
      res.explicacaoMetodo
        ? `<small class="calc-muted-note">${escapeHtml(res.explicacaoMetodo)}</small>`
        : ''
    }

    <div class="calc-actions-bar">
      ${
        res.severidade !== 'ok' && res.severidade !== 'info'
          ? `
      <button type="button" class="btn btn--primary btn--sm" data-calc-add-estatina>
        + Prescrever Sinvastatina 20 mg no simulador
      </button>
      `
          : ''
      }
      ${
        res.severidade !== 'info'
          ? `
      <button
        type="button"
        class="btn btn--outline btn--sm"
        data-calc-send-soap
        data-soap-titulo="Risco Cardiovascular"
        data-soap-destino="a"
        data-soap-resumo="${escapeHtml(resumoSoap)}"
      >
        📝 Enviar para Avaliação SOAP
      </button>
      <button type="button" class="btn btn--ghost btn--sm" data-calc-copy-text="${escapeHtml(resumoSoap)}">
        📋 Copiar
      </button>
      `
          : ''
      }
    </div>
  </div>
</div>
`;
  }

  #renderAbaWellsTvp() {
    const f = this.state.wellsTvp;
    const res = calcularWellsTvp(f);
    const resumoSoap = `Escore de Wells (TVP): ${res.pontos} ponto(s) — ${res.estratoDicotomico} (${res.estratoTris}, prob. ${res.probEstimada}).`;

    const itens = [
      { key: 'cancer', label: 'Câncer ativo (tratamento em curso, nos últimos 6 meses ou cuidados paliativos) (+1)' },
      { key: 'paralisia', label: 'Paralisia, paresia ou imobilização gessada recente de membro inferior (+1)' },
      { key: 'acamado', label: 'Acamado recentemente >= 3 dias ou cirurgia de grande porte nas últimas 12 semanas (+1)' },
      { key: 'dorTrajeto', label: 'Dor localizada à palpação profunda ao longo do trajeto do sistema venoso profundo (+1)' },
      { key: 'edemaMembro', label: 'Edema de todo o membro inferior afetado (+1)' },
      { key: 'edemaPanturrilha', label: 'Assimetria de panturrilha >= 3 cm (medida 10 cm abaixo da tuberosidade tibial) (+1)' },
      { key: 'cacifo', label: 'Edema depressível (com cacifo) mais acentuado na perna sintomática (+1)' },
      { key: 'veiasColaterais', label: 'Veias superficiais colaterais visíveis (não varicosas) (+1)' },
      { key: 'tvpPrevia', label: 'Histórico prévio de Trombose Venosa Profunda comprovada (+1)' },
      { key: 'diagAlternativo', label: 'Diagnóstico alternativo pelo menos tão provável quanto TVP (ex.: celulite, rotura de cisto de Baker) (-2)' }
    ];

    return `
<div class="calc-grid">
  <div class="card calc-form-card">
    <h3 class="calc-card-title">Escore de Wells para Trombose Venosa Profunda (TVP)</h3>
    <p class="calc-card-sub">Estratificação pré-teste para decisão de dosagem de D-dímero vs. Ultrassonografia Doppler venosa de urgência.</p>

    <div class="calc-check-list">
      ${itens
        .map(
          (it) => `
      <label class="calc-check-item">
        <input type="checkbox" data-calc-tvp="${escapeHtml(it.key)}" ${f[it.key] ? 'checked' : ''} />
        <span>${escapeHtml(it.label)}</span>
      </label>
      `
        )
        .join('')}
    </div>
  </div>

  <div class="card calc-result-card calc-result-card--${res.severidade}">
    <div class="calc-kpi-row">
      <div class="calc-kpi">
        <span class="calc-kpi__label">Pontuação Total</span>
        <strong class="calc-kpi__val">${res.pontos} <small>ponto(s)</small></strong>
        <span class="ubs-badge ubs-badge--${res.severidade}">${escapeHtml(res.estratoDicotomico)}</span>
      </div>
      <div class="calc-kpi">
        <span class="calc-kpi__label">Probabilidade Clínica</span>
        <strong class="calc-kpi__val">${escapeHtml(res.probEstimada)}</strong>
        <span class="calc-kpi__hint">${escapeHtml(res.estratoTris)}</span>
      </div>
    </div>

    <p class="calc-result-desc"><strong>Conduta Diagnóstica Recomendada:</strong></p>
    <ul class="calc-conduta-list">
      ${res.condutas.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
    </ul>

    <div class="calc-actions-bar">
      <button
        type="button"
        class="btn btn--outline btn--sm"
        data-calc-send-soap
        data-soap-titulo="Wells TVP"
        data-soap-destino="a"
        data-soap-resumo="${escapeHtml(resumoSoap)}"
      >
        📝 Enviar para Avaliação SOAP
      </button>
      <button type="button" class="btn btn--ghost btn--sm" data-calc-copy-text="${escapeHtml(resumoSoap)}">
        📋 Copiar
      </button>
    </div>
  </div>
</div>
`;
  }

  #renderAbaWellsTep() {
    const f = this.state.wellsTep;
    const res = calcularWellsTep(f);
    const resumoSoap = `Escore de Wells (TEP): ${fmtNum(res.pontos)} ponto(s) — ${res.estratoDicotomico} (${res.estratoTris}, prob. ${res.probEstimada}).`;

    const itens = [
      { key: 'sintomasTvp', label: 'Sinais ou sintomas clínicos de TVP (edema assimétrico, dor à palpação) (+3.0)' },
      { key: 'diagAltMenosProvavel', label: 'Diagnóstico alternativo menos provável do que TEP (+3.0)' },
      { key: 'fcMaior100', label: 'Frequência Cardíaca > 100 bpm (taquicardia) (+1.5)' },
      { key: 'imobilizacaoCirurgia', label: 'Imobilização >= 3 dias ou cirurgia nas últimas 4 semanas (+1.5)' },
      { key: 'tepTvpPrevio', label: 'Histórico prévio de TEP ou TVP documentado (+1.5)' },
      { key: 'hemoptise', label: 'Presença de Hemoptise (+1.0)' },
      { key: 'cancer', label: 'Câncer ativo (tratamento em curso, nos últimos 6 meses ou paliativo) (+1.0)' }
    ];

    return `
<div class="calc-grid">
  <div class="card calc-form-card">
    <h3 class="calc-card-title">Escore de Wells para Tromboembolismo Pulmonar (TEP)</h3>
    <p class="calc-card-sub">Estratificação clínica de risco para decisão de D-dímero vs. Angiotomografia Pulmonar de Emergência.</p>

    <div class="calc-check-list">
      ${itens
        .map(
          (it) => `
      <label class="calc-check-item">
        <input type="checkbox" data-calc-tep="${escapeHtml(it.key)}" ${f[it.key] ? 'checked' : ''} />
        <span>${escapeHtml(it.label)}</span>
      </label>
      `
        )
        .join('')}
    </div>
  </div>

  <div class="card calc-result-card calc-result-card--${res.severidade}">
    <div class="calc-kpi-row">
      <div class="calc-kpi">
        <span class="calc-kpi__label">Pontuação Total</span>
        <strong class="calc-kpi__val">${fmtNum(res.pontos)} <small>ponto(s)</small></strong>
        <span class="ubs-badge ubs-badge--${res.severidade}">${escapeHtml(res.estratoDicotomico)}</span>
      </div>
      <div class="calc-kpi">
        <span class="calc-kpi__label">Probabilidade Clínica</span>
        <strong class="calc-kpi__val">${escapeHtml(res.probEstimada)}</strong>
        <span class="calc-kpi__hint">${escapeHtml(res.estratoTris)}</span>
      </div>
    </div>

    <p class="calc-result-desc"><strong>Diretriz de Conduta:</strong></p>
    <ul class="calc-conduta-list">
      ${res.condutas.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
    </ul>

    <div class="calc-actions-bar">
      <button
        type="button"
        class="btn btn--outline btn--sm"
        data-calc-send-soap
        data-soap-titulo="Wells TEP"
        data-soap-destino="a"
        data-soap-resumo="${escapeHtml(resumoSoap)}"
      >
        📝 Enviar para Avaliação SOAP
      </button>
      <button type="button" class="btn btn--ghost btn--sm" data-calc-copy-text="${escapeHtml(resumoSoap)}">
        📋 Copiar
      </button>
    </div>
  </div>
</div>
`;
  }

  #renderAbaChildPugh() {
    const d = this.state.childPugh;
    const res = calcularChildPugh(d);
    const resumoSoap = `Escore de Child-Pugh: ${res.pontos} pontos (${res.descricao} — Sobrevida 1 ano: ${res.sobrevida1Ano}).`;

    return `
<div class="calc-grid">
  <div class="card calc-form-card">
    <h3 class="calc-card-title">Escore de Child-Pugh (Cirrose Hepática)</h3>
    <p class="calc-card-sub">Classificação prognóstica de gravidade da cirrose e diretrizes de ajuste posológico de fármacos na APS.</p>

    <div class="calc-radio-stack">
      <div class="calc-radio-group">
        <span class="calc-radio-label">1. Encefalopatia Hepática:</span>
        <label class="calc-radio-option">
          <input type="radio" name="cp-enc" data-calc-child="encefalopatia" value="1" ${d.encefalopatia == 1 ? 'checked' : ''} />
          <span>Ausente (1 ponto)</span>
        </label>
        <label class="calc-radio-option">
          <input type="radio" name="cp-enc" data-calc-child="encefalopatia" value="2" ${d.encefalopatia == 2 ? 'checked' : ''} />
          <span>Grau 1 ou 2: confusão leve, inversão ciclo sono-vigília, asterixis leve (2 pontos)</span>
        </label>
        <label class="calc-radio-option">
          <input type="radio" name="cp-enc" data-calc-child="encefalopatia" value="3" ${d.encefalopatia == 3 ? 'checked' : ''} />
          <span>Grau 3 ou 4: sonolência acentuada, torpor ou coma (3 pontos)</span>
        </label>
      </div>

      <div class="calc-radio-group">
        <span class="calc-radio-label">2. Ascite:</span>
        <label class="calc-radio-option">
          <input type="radio" name="cp-asc" data-calc-child="ascite" value="1" ${d.ascite == 1 ? 'checked' : ''} />
          <span>Ausente (1 ponto)</span>
        </label>
        <label class="calc-radio-option">
          <input type="radio" name="cp-asc" data-calc-child="ascite" value="2" ${d.ascite == 2 ? 'checked' : ''} />
          <span>Leve a moderada: responsiva a diuréticos (2 pontos)</span>
        </label>
        <label class="calc-radio-option">
          <input type="radio" name="cp-asc" data-calc-child="ascite" value="3" ${d.ascite == 3 ? 'checked' : ''} />
          <span>Grave, tensa ou refratária a diuréticos (3 pontos)</span>
        </label>
      </div>

      <div class="calc-radio-group">
        <span class="calc-radio-label">3. Bilirrubina Total (mg/dL):</span>
        <label class="calc-radio-option">
          <input type="radio" name="cp-bil" data-calc-child="bilirrubina" value="1" ${d.bilirrubina == 1 ? 'checked' : ''} />
          <span>&lt; 2,0 mg/dL (1 ponto)</span>
        </label>
        <label class="calc-radio-option">
          <input type="radio" name="cp-bil" data-calc-child="bilirrubina" value="2" ${d.bilirrubina == 2 ? 'checked' : ''} />
          <span>2,0 a 3,0 mg/dL (2 pontos)</span>
        </label>
        <label class="calc-radio-option">
          <input type="radio" name="cp-bil" data-calc-child="bilirrubina" value="3" ${d.bilirrubina == 3 ? 'checked' : ''} />
          <span>&gt; 3,0 mg/dL (3 pontos)</span>
        </label>
      </div>

      <div class="calc-radio-group">
        <span class="calc-radio-label">4. Albumina Sérica (g/dL):</span>
        <label class="calc-radio-option">
          <input type="radio" name="cp-alb" data-calc-child="albumina" value="1" ${d.albumina == 1 ? 'checked' : ''} />
          <span>&gt; 3,5 g/dL (1 ponto)</span>
        </label>
        <label class="calc-radio-option">
          <input type="radio" name="cp-alb" data-calc-child="albumina" value="2" ${d.albumina == 2 ? 'checked' : ''} />
          <span>2,8 a 3,5 g/dL (2 pontos)</span>
        </label>
        <label class="calc-radio-option">
          <input type="radio" name="cp-alb" data-calc-child="albumina" value="3" ${d.albumina == 3 ? 'checked' : ''} />
          <span>&lt; 2,8 g/dL (3 pontos)</span>
        </label>
      </div>

      <div class="calc-radio-group">
        <span class="calc-radio-label">5. Tempo de Protrombina (INR):</span>
        <label class="calc-radio-option">
          <input type="radio" name="cp-inr" data-calc-child="inr" value="1" ${d.inr == 1 ? 'checked' : ''} />
          <span>INR &lt; 1,70 (TP prolongado &lt; 4 segundos) (1 ponto)</span>
        </label>
        <label class="calc-radio-option">
          <input type="radio" name="cp-inr" data-calc-child="inr" value="2" ${d.inr == 2 ? 'checked' : ''} />
          <span>INR 1,70 a 2,30 (TP prolongado 4 a 6 segundos) (2 pontos)</span>
        </label>
        <label class="calc-radio-option">
          <input type="radio" name="cp-inr" data-calc-child="inr" value="3" ${d.inr == 3 ? 'checked' : ''} />
          <span>INR &gt; 2,30 (TP prolongado &gt; 6 segundos) (3 pontos)</span>
        </label>
      </div>
    </div>
  </div>

  <div class="card calc-result-card calc-result-card--${res.severidade}">
    <div class="calc-kpi-row">
      <div class="calc-kpi">
        <span class="calc-kpi__label">Pontuação Total</span>
        <strong class="calc-kpi__val">${res.pontos} <small>pontos</small></strong>
        <span class="ubs-badge ubs-badge--${res.severidade}">Classe ${res.classe}</span>
      </div>
      <div class="calc-kpi">
        <span class="calc-kpi__label">Sobrevida Estimada (1 ano / 2 anos)</span>
        <strong class="calc-kpi__val">${escapeHtml(res.sobrevida1Ano)} <small>/ ${escapeHtml(res.sobrevida2Anos)}</small></strong>
        <span class="calc-kpi__hint">Mortalidade cirúrgica: ${escapeHtml(res.mortalidadeCirurgica)}</span>
      </div>
    </div>

    <p class="calc-result-desc"><strong>${escapeHtml(res.descricao)}</strong></p>
    <p class="calc-result-desc"><strong>Manejo Clínico e Ajuste de Fármacos na APS:</strong></p>
    <ul class="calc-conduta-list">
      ${res.condutas.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}
    </ul>

    <div class="calc-actions-bar">
      <button
        type="button"
        class="btn btn--outline btn--sm"
        data-calc-send-soap
        data-soap-titulo="Child-Pugh"
        data-soap-destino="a"
        data-soap-resumo="${escapeHtml(resumoSoap)}"
      >
        📝 Enviar para Avaliação SOAP
      </button>
      <button type="button" class="btn btn--ghost btn--sm" data-calc-copy-text="${escapeHtml(resumoSoap)}">
        📋 Copiar
      </button>
    </div>
  </div>
</div>
`;
  }

  render() {
    if (!this.container) return;

    const abas = [
      { id: 'renal', label: 'TFG Renal (CKD-EPI)' },
      { id: 'pediatria', label: 'Dose Pediátrica' },
      { id: 'curb65', label: 'CURB-65 (PAC)' },
      { id: 'cha2', label: 'CHA₂DS₂-VASc (FA)' },
      { id: 'hasbled', label: 'HAS-BLED (Sangramento)' },
      { id: 'rcv', label: 'Risco Cardiovascular (SBC)' },
      { id: 'wellsTvp', label: 'Wells TVP (Trombose)' },
      { id: 'wellsTep', label: 'Wells TEP (Embolia)' },
      { id: 'childPugh', label: 'Child-Pugh (Cirrose)' }
    ];

    let conteudoSubAba = '';
    if (this.subAbaAtiva === 'renal') conteudoSubAba = this.#renderAbaRenal();
    else if (this.subAbaAtiva === 'pediatria') conteudoSubAba = this.#renderAbaPediatria();
    else if (this.subAbaAtiva === 'curb65') conteudoSubAba = this.#renderAbaCurb65();
    else if (this.subAbaAtiva === 'cha2') conteudoSubAba = this.#renderAbaCha2();
    else if (this.subAbaAtiva === 'hasbled') conteudoSubAba = this.#renderAbaHasBled();
    else if (this.subAbaAtiva === 'rcv') conteudoSubAba = this.#renderAbaRcv();
    else if (this.subAbaAtiva === 'wellsTvp') conteudoSubAba = this.#renderAbaWellsTvp();
    else if (this.subAbaAtiva === 'wellsTep') conteudoSubAba = this.#renderAbaWellsTep();
    else if (this.subAbaAtiva === 'childPugh') conteudoSubAba = this.#renderAbaChildPugh();
    else conteudoSubAba = this.#renderAbaRenal();

    this.container.innerHTML = `
<div class="calc-shell">
  <div class="card calc-nav-card">
    <div class="calc-nav-head">
      <div>
        <h2 class="rx-title">Calculadoras clínicas beira-leito</h2>
        <p class="rx-sub">9 ferramentas de estratificação de risco e apoio à decisão conectadas ao Prescritor e à Evolução SOAP.</p>
      </div>
      <div class="calc-subtabs" role="tablist">
        ${abas
          .map(
            (a) => `
        <button
          type="button"
          role="tab"
          class="btn btn--sm ${this.subAbaAtiva === a.id ? 'btn--primary' : 'btn--outline'}"
          data-calc-subtab="${a.id}"
          aria-selected="${this.subAbaAtiva === a.id}"
        >
          ${escapeHtml(a.label)}
        </button>
        `
          )
          .join('')}
      </div>
    </div>
  </div>

  <div id="calc-body-wrap" role="tabpanel">${conteudoSubAba}</div>
</div>
`;
  }

  #bindEventos() {
    if (this.container.dataset.calcBound === '1') return;
    this.container.dataset.calcBound = '1';

    this.container.addEventListener('click', (e) => {
      const subBtn = e.target.closest('[data-calc-subtab]');
      if (subBtn) {
        this.subAbaAtiva = subBtn.dataset.calcSubtab;
        this.render();
        return;
      }

      const sendSoapBtn = e.target.closest('[data-calc-send-soap]');
      if (sendSoapBtn) {
        this.#emitirParaSoap({
          titulo: sendSoapBtn.dataset.soapTitulo || 'Calculadora Clínica',
          destino: sendSoapBtn.dataset.soapDestino || 'o',
          linhaResumo: sendSoapBtn.dataset.soapResumo || ''
        });
        return;
      }

      const copyBtn = e.target.closest('[data-calc-copy-text]');
      if (copyBtn) {
        const texto = copyBtn.dataset.calcCopyText || '';
        const orig = copyBtn.textContent.trim();
        copiarTexto(texto).then(() => {
          copyBtn.textContent = '✓ Copiado!';
          this.onToast('Resultado copiado!');
          setTimeout(() => {
            copyBtn.textContent = orig;
          }, 1600);
        });
        return;
      }

      const syncRenalBtn = e.target.closest('[data-calc-sync-renal]');
      if (syncRenalBtn) {
        const clCrMenor30 = syncRenalBtn.dataset.flagRenal === '1';
        const idoso = syncRenalBtn.dataset.flagIdoso === '1';
        const ok = this.#sincronizarPerfilNoPrescritor({ clCrMenor30, idoso });
        const orig = syncRenalBtn.textContent.trim();
        syncRenalBtn.textContent = ok
          ? '✓ Perfil Sincronizado no Prescritor!'
          : 'Prescritor não inicializado';
        setTimeout(() => {
          syncRenalBtn.textContent = orig;
        }, 1800);
        return;
      }

      const addPedBtn = e.target.closest('[data-calc-add-ped]');
      if (addPedBtn) {
        if (!this.state.ped.revisaoConfirmada) {
          this.onToast('Confirme a revisão clínica antes de transferir a dose para a prescrição.');
          return;
        }

        const opcoes = {
          idadeValor: this.state.ped.idadeValor,
          idadeUnidade: this.state.ped.idadeUnidade,
          contexto: {
            suspeitaDengue: this.state.ped.suspeitaDengue,
            alergiaPenicilina: this.state.ped.alergiaPenicilina,
            insuficienciaRenal: this.state.ped.insuficienciaRenal
          }
        };

        const res = calcularDosePediatrica(this.state.ped.peso, this.state.ped.protocoloId, opcoes);
        if (!res || res.foraDaFaixa || res.semProtocolo) return;

        const contraindicados = (res.alertasSeguranca || []).filter((a) => a.gravidade === 'contraindicada');
        if (contraindicados.length > 0) {
          this.onToast(`Transferência bloqueada: ${contraindicados[0].titulo}`);
          return;
        }

        this.#enviarItemAoPrescritor({
          id: res.proto.medicamentoId,
          nome: res.proto.nome.split(' (')[0],
          ativo: res.proto.ativo,
          concentracao: res.proto.concentracao,
          forma: res.proto.forma,
          via: res.proto.via,
          posologia: res.posologiaFormatada,
          quantidade: res.proto.quantidadePadrao,
          duracao: res.proto.duracaoPadrao,
          orientacoes: res.proto.orientacao,
          remumeN: res.proto.remumeN,
          fonte: `Calculadora pediátrica (peso: ${fmtNum(res.peso)} kg)`
        });
        return;
      }

      const addAmoxiBtn = e.target.closest('[data-calc-add-amoxi]');
      if (addAmoxiBtn) {
        this.#enviarItemAoPrescritor({
          id: 'amoxicilina-500',
          nome: 'Amoxicilina',
          ativo: 'amoxicilina',
          concentracao: '500 mg',
          forma: 'Cápsula',
          via: 'Oral',
          posologia: 'Tomar 01 cápsula (500 mg) por via oral, de 8 em 8 horas, por 7 dias.',
          quantidade: '21 cápsulas',
          duracao: '7 dias',
          orientacoes: 'Completar rigorosamente os 7 dias de tratamento mesmo após alívio dos sintomas. Retornar se febre > 48h.',
          remumeN: 15,
          fonte: 'Calculadora CURB-65 (Tratamento Ambulatorial de PAC)'
        });
        return;
      }

      const addVarfBtn = e.target.closest('[data-calc-add-varfarina]');
      if (addVarfBtn) {
        this.#enviarItemAoPrescritor({
          id: 'varfarina',
          nome: 'Varfarina Sódica',
          ativo: 'varfarina',
          concentracao: '5 mg',
          forma: 'Comprimido',
          via: 'Oral',
          posologia: 'Tomar 01 comprimido (5 mg) por via oral, 1 vez ao dia, no mesmo horário (ajustar conforme RNI/INR, meta 2,0 a 3,0).',
          quantidade: '30 comprimidos',
          duracao: 'Uso contínuo',
          orientacoes: 'Dosar RNI em 3 a 5 dias após início. Manter ingestão estável de vegetais verde-escuros e evitar AINEs/automedicação.',
          remumeN: 129,
          fonte: 'Calculadora CHA2DS2-VASc'
        });
        return;
      }

      const addEstatBtn = e.target.closest('[data-calc-add-estatina]');
      if (addEstatBtn) {
        this.#enviarItemAoPrescritor({
          id: 'sinvastatina',
          nome: 'Sinvastatina',
          ativo: 'sinvastatina',
          concentracao: '20 mg',
          forma: 'Comprimido',
          via: 'Oral',
          posologia: 'Tomar 01 comprimido (20 mg) por via oral, 1 vez ao dia, à noite.',
          quantidade: '30 comprimidos',
          duracao: 'Uso contínuo',
          orientacoes: 'Tomar preferencialmente à noite. Comunicar dor muscular intensa ou fraqueza inexplicada.',
          remumeN: 120,
          fonte: 'Calculadora de risco cardiovascular'
        });
      }
    });

    const handleFormUpdate = (e) => {
      const model = e.target.dataset?.calcModel;
      if (model) {
        const [sec, key] = model.split('.');
        if (this.state[sec] && key in this.state[sec]) {
          this.state[sec][key] = e.target.value;
          if (sec === 'ped' && key !== 'revisaoConfirmada') {
            this.state.ped.revisaoConfirmada = false;
          }
          const wrap = this.container.querySelector('#calc-body-wrap');
          if (wrap) {
            if (this.subAbaAtiva === 'renal') wrap.innerHTML = this.#renderAbaRenal();
            else if (this.subAbaAtiva === 'pediatria') wrap.innerHTML = this.#renderAbaPediatria();
            else if (this.subAbaAtiva === 'rcv') wrap.innerHTML = this.#renderAbaRcv();
          }
        }
        return;
      }

      const pedCheck = e.target.dataset?.calcPedCheck;
      if (pedCheck && pedCheck in this.state.ped) {
        this.state.ped[pedCheck] = Boolean(e.target.checked);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap && this.subAbaAtiva === 'pediatria') {
          wrap.innerHTML = this.#renderAbaPediatria();
        }
        return;
      }

      const curbKey = e.target.dataset?.calcCurb;
      if (curbKey) {
        this.state.curb[curbKey] = Boolean(e.target.checked);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaCurb65();
        return;
      }

      const cha2Key = e.target.dataset?.calcCha2;
      if (cha2Key) {
        this.state.cha2[cha2Key] = Boolean(e.target.checked);
        if (cha2Key === 'idade75' && this.state.cha2.idade75) {
          this.state.cha2.idade65a74 = false;
        } else if (cha2Key === 'idade65a74' && this.state.cha2.idade65a74) {
          this.state.cha2.idade75 = false;
        }
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaCha2();
        return;
      }

      const hasbledKey = e.target.dataset?.calcHasbled;
      if (hasbledKey) {
        this.state.hasbled[hasbledKey] = Boolean(e.target.checked);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaHasBled();
        return;
      }

      const tvpKey = e.target.dataset?.calcTvp;
      if (tvpKey) {
        this.state.wellsTvp[tvpKey] = Boolean(e.target.checked);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaWellsTvp();
        return;
      }

      const tepKey = e.target.dataset?.calcTep;
      if (tepKey) {
        this.state.wellsTep[tepKey] = Boolean(e.target.checked);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaWellsTep();
        return;
      }

      const childKey = e.target.dataset?.calcChild;
      if (childKey) {
        this.state.childPugh[childKey] = Number(e.target.value);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaChildPugh();
        return;
      }

      const rcvFlag = e.target.dataset?.calcRcvFlag;
      if (rcvFlag) {
        this.state.rcv[rcvFlag] = Boolean(e.target.checked);
        const wrap = this.container.querySelector('#calc-body-wrap');
        if (wrap) wrap.innerHTML = this.#renderAbaRcv();
      }
    };

    this.container.addEventListener('change', handleFormUpdate);
    this.container.addEventListener('input', (e) => {
      if (e.target.tagName === 'INPUT' && e.target.type === 'number') {
        handleFormUpdate(e);
      }
    });
  }
}

export default CalculadorasUbs;