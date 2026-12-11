/**
 * js/seguranca-medicamentosa.js
 * Motor Central de Segurança Farmacológica, Auditoria e Farmacovigilância da APS.
 * Padrão unificado de contratos de alertas com distinção estrita entre contraindicação,
 * precaução, interação, duplicidade, dose fora de faixa e parâmetros não avaliados.
 */

import { normalizarAtivo } from '../data/schema-ubs.js';
import {
  REGRAS_INTERACOES_UBS,
  CLASSES_TERAPEUTICAS_DUPLICIDADE,
  PERFIS_PACIENTE,
  PERFIS_EXTRAS,
  extrairAtivosItem
} from './interacoes-stabilis.js';

export const TIPOS_ALERTA = {
  CONTRAINDICACAO: 'contraindicacao',
  PRECAUCAO: 'precaucao',
  INTERACAO: 'interacao',
  DUPLICIDADE: 'duplicidade',
  DOSE_FORA_FAIXA: 'dose_fora_faixa',
  NAO_AVALIADO: 'nao_avaliado'
};

export const GRAVIDADES_ALERTA = {
  CONTRAINDICADA: 'contraindicada',
  GRAVE: 'grave',
  MODERADA: 'moderada',
  LEVE: 'leve',
  INFORMATIVA: 'informativa'
};

const PESO_GRAVIDADE = {
  contraindicada: 0,
  grave: 1,
  moderada: 2,
  leve: 3,
  informativa: 4
};

const FARMACOS_NEFROCRITICOS = new Set([
  'metformina', 'ibuprofeno', 'diclofenaco', 'naproxeno', 'nimesulida',
  'meloxicam', 'cetoprofeno', 'espironolactona', 'nitrofurantoina',
  'alendronato', 'enalapril', 'captopril', 'losartana', 'atenolol', 'ciprofloxacino'
]);

const FARMACOS_TERATOGENICOS = new Set([
  'enalapril', 'captopril', 'ramipril', 'losartana', 'valsartana',
  'espironolactona', 'sinvastatina', 'atorvastatina', 'rosuvastatina',
  'acido valproico', 'valproato', 'carbamazepina', 'fenitoina',
  'fenobarbital', 'varfarina', 'ibuprofeno', 'diclofenaco', 'naproxeno',
  'nimesulida', 'meloxicam', 'ciprofloxacino', 'levofloxacino',
  'doxiciclina', 'tetraciclina', 'litio', 'carbonato litio', 'metotrexato'
]);

function criarAlertaPadronizado({
  codigo,
  tipo,
  gravidade,
  titulo,
  medicamentos = [],
  contextoDisparador = 'geral',
  justificativa = '',
  conduta = '',
  fonte = 'Diretrizes Clínicas do SUS / FTN / ANVISA',
  revisadoEm = '2024-12-10',
  statusCobertura = 'coberto'
}) {
  return {
    codigo,
    tipo,
    gravidade,
    titulo,
    medicamentos: Array.isArray(medicamentos) ? medicamentos : [medicamentos],
    contextoDisparador,
    justificativa,
    conduta,
    fonte,
    revisadoEm,
    statusCobertura
  };
}

export class MotorSegurancaFarmacologica {
  constructor(config = {}) {
    this.regrasInteracoes = Array.isArray(config.regrasInteracoes)
      ? config.regrasInteracoes
      : REGRAS_INTERACOES_UBS;
    this.classesDuplicidade = Array.isArray(config.classesDuplicidade)
      ? config.classesDuplicidade
      : CLASSES_TERAPEUTICAS_DUPLICIDADE;
  }

  avaliarPrescricao(itens = [], contexto = {}) {
    const listaItens = Array.isArray(itens) ? itens : [];
    const alertas = [];
    const chavesRegistradas = new Set();

    const registrar = (alerta) => {
      if (!alerta || !alerta.codigo) return;
      const chaveUnica = `${alerta.codigo}::${alerta.medicamentos.sort().join('|')}`;
      if (chavesRegistradas.has(chaveUnica)) return;
      chavesRegistradas.add(chaveUnica);
      alertas.push(alerta);
    };

    const itensComAtivos = listaItens.map((item, idx) => ({
      idx,
      item,
      nomeExibicao: `${item.nome || 'Medicamento'}${item.concentracao ? ` ${item.concentracao}` : ''}`.trim(),
      ativos: extrairAtivosItem(item)
    }));

    // 1. Duplicidade de Princípio Ativo
    const mapaAtivos = new Map();
    for (const entry of itensComAtivos) {
      for (const at of entry.ativos) {
        if (!mapaAtivos.has(at)) mapaAtivos.set(at, []);
        mapaAtivos.get(at).push(entry.nomeExibicao);
      }
    }
    for (const [ativo, nomes] of mapaAtivos.entries()) {
      if (nomes.length > 1) {
        registrar(
          criarAlertaPadronizado({
            codigo: `DUP-ATV-${ativo.toUpperCase().replace(/\s+/g, '_')}`,
            tipo: TIPOS_ALERTA.DUPLICIDADE,
            gravidade: GRAVIDADES_ALERTA.GRAVE,
            titulo: `Duplicidade de Princípio Ativo: ${ativo.toUpperCase()}`,
            medicamentos: nomes,
            contextoDisparador: 'prescricao_multipla',
            justificativa: `O ativo "${ativo}" está presente em mais de um item da receita (${nomes.join(' + ')}), com alto risco de superdosagem acidental.`,
            conduta: 'Consolidar em item único ou revisar prescrição para evitar toxicidade.',
            fonte: 'Farmacovigilância Hospitalar e APS'
          })
        );
      }
    }

    // 2. Duplicidade Terapêutica por Classe
    for (const cls of this.classesDuplicidade) {
      const achados = itensComAtivos.filter((entry) =>
        entry.ativos.some((at) => cls.ativos.some((aCls) => at === aCls || at.startsWith(`${aCls} `)))
      );
      if (achados.length > 1) {
        const nomes = achados.map((a) => a.nomeExibicao);
        registrar(
          criarAlertaPadronizado({
            codigo: `DUP-CLS-${cls.classe.toUpperCase().replace(/[^A-Z0-9]/g, '_')}`,
            tipo: TIPOS_ALERTA.DUPLICIDADE,
            gravidade: GRAVIDADES_ALERTA.MODERADA,
            titulo: `Duplicidade Terapêutica: ${cls.classe}`,
            medicamentos: nomes,
            contextoDisparador: 'classe_concomitante',
            justificativa: `Prescrição simultânea de múltiplos fármacos da mesma classe terapêutica (${nomes.join(' + ')}).`,
            conduta: cls.conduta || 'Manter apenas um agente da classe terapêutica na prescrição.',
            fonte: 'Critérios de Uso Racional de Medicamentos — OPAS/MS'
          })
        );
      }
    }

    // 3. Interações Medicamentosas Par-a-Par
    for (let i = 0; i < itensComAtivos.length; i += 1) {
      for (let j = i + 1; j < itensComAtivos.length; j += 1) {
        const a = itensComAtivos[i];
        const b = itensComAtivos[j];

        for (const regra of this.regrasInteracoes) {
          const bateAcomA = a.ativos.some((at) => regra.grupoA.includes(at));
          const bateBcomB = b.ativos.some((at) => regra.grupoB.includes(at));
          const bateAcomB = a.ativos.some((at) => regra.grupoB.includes(at));
          const bateBcomA = b.ativos.some((at) => regra.grupoA.includes(at));

          if ((bateAcomA && bateBcomB) || (bateAcomB && bateBcomA)) {
            registrar(
              criarAlertaPadronizado({
                codigo: `INT-${regra.id.toUpperCase()}`,
                tipo: TIPOS_ALERTA.INTERACAO,
                gravidade: regra.gravidade,
                titulo: regra.titulo,
                medicamentos: [a.nomeExibicao, b.nomeExibicao],
                contextoDisparador: 'interacao_par',
                justificativa: regra.mecanismo,
                conduta: regra.conduta,
                fonte: 'Banco de Interações Stabilis / RENAME'
              })
            );
          }
        }
      }
    }

    // 4. Auditoria Contextual do Paciente
    for (const entry of itensComAtivos) {
      // Gestação
      if (contexto.gestante) {
        const teratogenico = entry.ativos.find((at) => FARMACOS_TERATOGENICOS.has(at));
        if (teratogenico) {
          registrar(
            criarAlertaPadronizado({
              codigo: `CTX-GEST-${teratogenico.toUpperCase()}`,
              tipo: TIPOS_ALERTA.CONTRAINDICACAO,
              gravidade: GRAVIDADES_ALERTA.CONTRAINDICADA,
              titulo: `Contraindicação na Gestação: ${entry.nomeExibicao}`,
              medicamentos: [entry.nomeExibicao],
              contextoDisparador: 'gestante',
              justificativa: `Fármaco comprovadamente teratogênico ou com risco materno-fetal severo (${teratogenico}).`,
              conduta: 'Suspender e substituir por alternativa segura na gestação (ex.: Metildopa, Nifedipino, Insulina, Paracetamol).',
              fonte: 'Manual de Gestação de Alto Risco — Ministério da Saúde'
            })
          );
        }
      } else if (contexto.gestante === undefined || contexto.gestante === null) {
        const precisaChecar = entry.ativos.find((at) => FARMACOS_TERATOGENICOS.has(at));
        if (precisaChecar) {
          registrar(
            criarAlertaPadronizado({
              codigo: `NAO-AVAL-GEST-${precisaChecar.toUpperCase()}`,
              tipo: TIPOS_ALERTA.NAO_AVALIADO,
              gravidade: GRAVIDADES_ALERTA.INFORMATIVA,
              titulo: `Gestação Não Avaliada: ${entry.nomeExibicao}`,
              medicamentos: [entry.nomeExibicao],
              contextoDisparador: 'sem_dados_gestacao',
              justificativa: `O paciente faz uso de ${entry.nomeExibicao}, que possui contraindicação na gestação, porém o status gestacional não foi informado.`,
              conduta: 'Certificar-se de que a paciente não está grávida ou sob suspeita de gravidez.',
              fonte: 'Protocolos de Segurança do Paciente — MS',
              statusCobertura: 'nao_avaliado'
            })
          );
        }
      }

      // Função Renal
      if (contexto.clCrMenor30) {
        const nefro = entry.ativos.find((at) => FARMACOS_NEFROCRITICOS.has(at));
        if (nefro) {
          const ehContraAbsoluta = ['metformina', 'ibuprofeno', 'diclofenaco', 'nitrofurantoina'].includes(nefro);
          registrar(
            criarAlertaPadronizado({
              codigo: `CTX-RENAL-${nefro.toUpperCase()}`,
              tipo: ehContraAbsoluta ? TIPOS_ALERTA.CONTRAINDICACAO : TIPOS_ALERTA.PRECAUCAO,
              gravidade: ehContraAbsoluta ? GRAVIDADES_ALERTA.CONTRAINDICADA : GRAVIDADES_ALERTA.GRAVE,
              titulo: `${ehContraAbsoluta ? 'Contraindicação' : 'Ajuste Crítico'} Renal (ClCr < 30 mL/min): ${entry.nomeExibicao}`,
              medicamentos: [entry.nomeExibicao],
              contextoDisparador: 'clCrMenor30',
              justificativa: `Redução acentuada da excreção renal ou risco elevado de toxicidade sistêmica / acidose (${nefro}).`,
              conduta: ehContraAbsoluta
                ? 'Contraindicado com TFG < 30 mL/min. Suspender e prescrever alternativa não nefrotóxica.'
                : 'Ajustar dose/intervalo conforme TFG estimada (CKD-EPI) e monitorar eletrólitos.',
              fonte: 'Diretrizes KDIGO / RENAME'
            })
          );
        }
      } else if (contexto.clCrMenor30 === undefined || contexto.clCrMenor30 === null) {
        const nefro = entry.ativos.find((at) => FARMACOS_NEFROCRITICOS.has(at));
        if (nefro) {
          registrar(
            criarAlertaPadronizado({
              codigo: `NAO-AVAL-RENAL-${nefro.toUpperCase()}`,
              tipo: TIPOS_ALERTA.NAO_AVALIADO,
              gravidade: GRAVIDADES_ALERTA.INFORMATIVA,
              titulo: `Função Renal Não Avaliada: ${entry.nomeExibicao}`,
              medicamentos: [entry.nomeExibicao],
              contextoDisparador: 'sem_dados_funcao_renal',
              justificativa: `O fármaco ${entry.nomeExibicao} requer ajuste ou é contraindicado se TFG < 30 mL/min, mas a função renal não foi marcada.`,
              conduta: 'Conferir creatinina sérica ou estimativa de ClCr antes da manutenção do esquema.',
              fonte: 'KDIGO 2024',
              statusCobertura: 'nao_avaliado'
            })
          );
        }
      }

      // Alergias
      if (contexto.alergiaPenicilina) {
        const ehBeta = entry.ativos.some((at) =>
          ['amoxicilina', 'ampicilina', 'benzilpenicilina', 'penicilina', 'oxacilina'].includes(at)
        );
        const ehCefalo = entry.ativos.some((at) => at.startsWith('cef'));
        if (ehBeta) {
          registrar(
            criarAlertaPadronizado({
              codigo: `CTX-ALERG-PEN-${entry.nomeExibicao.replace(/\s+/g, '_')}`,
              tipo: TIPOS_ALERTA.CONTRAINDICACAO,
              gravidade: GRAVIDADES_ALERTA.CONTRAINDICADA,
              titulo: `Contraindicação — Alergia a Penicilinas: ${entry.nomeExibicao}`,
              medicamentos: [entry.nomeExibicao],
              contextoDisparador: 'alergiaPenicilina',
              justificativa: 'Paciente com histórico de hipersensibilidade documentada a derivados da penicilina.',
              conduta: 'Substituir por antimicrobiano de outra classe (macrolídeos, lincosamidas ou quinolonas).',
              fonte: 'Diretrizes de Alergia a Betalactâmicos'
            })
          );
        } else if (ehCefalo) {
          registrar(
            criarAlertaPadronizado({
              codigo: `CTX-ALERG-CEF-${entry.nomeExibicao.replace(/\s+/g, '_')}`,
              tipo: TIPOS_ALERTA.PRECAUCAO,
              gravidade: GRAVIDADES_ALERTA.MODERADA,
              titulo: `Cautela — Reatividade Cruzada (Cefalosporina): ${entry.nomeExibicao}`,
              medicamentos: [entry.nomeExibicao],
              contextoDisparador: 'alergiaPenicilina',
              justificativa: 'Baixa reatividade cruzada (~1–2%) entre penicilinas e cefalosporinas, porém exige atenção redobrada.',
              conduta: 'Evitar se houve anafilaxia/angioedema prévio. Usar macrolídeo ou clindamicina como alternativa.',
              fonte: 'Diretrizes Clínicas de Alergia a Medicamentos'
            })
          );
        }
      }

      // Idosos (Critérios de Beers)
      if (contexto.idoso) {
        for (const at of entry.ativos) {
          if (['diazepam', 'clonazepam'].includes(at)) {
            registrar(
              criarAlertaPadronizado({
                codigo: `BEERS-BZD-${at.toUpperCase()}`,
                tipo: TIPOS_ALERTA.PRECAUCAO,
                gravidade: GRAVIDADES_ALERTA.MODERADA,
                titulo: `Critérios de Beers (Idoso ≥ 65 anos): ${entry.nomeExibicao}`,
                medicamentos: [entry.nomeExibicao],
                contextoDisparador: 'idoso',
                justificativa: 'Benzodiazepínico em idosos: risco aumentado de sedação prolongada, ataxia, delirium e fraturas por queda.',
                conduta: 'Evitar uso crônico. Reavaliar indicação e planejar desprescrição gradual.',
                fonte: 'American Geriatrics Society Beers Criteria 2023'
              })
            );
          }
          if (at === 'glibenclamida') {
            registrar(
              criarAlertaPadronizado({
                codigo: 'BEERS-SULF-GLIBENCLAMIDA',
                tipo: TIPOS_ALERTA.PRECAUCAO,
                gravidade: GRAVIDADES_ALERTA.GRAVE,
                titulo: `Critérios de Beers: Glibenclamida em Idoso`,
                medicamentos: [entry.nomeExibicao],
                contextoDisparador: 'idoso',
                justificativa: 'Sulfonilureia de meia-vida longa com alto risco de hipoglicemia grave e prolongada em idosos.',
                conduta: 'Substituir preferencialmente por Gliclazida MR ou inibidores de SGLT2/DPP-4.',
                fonte: 'SBD / Beers Criteria 2023'
              })
            );
          }
        }
      }

      // Perfis extras configurados
      for (const [chaveCtx, cfg] of Object.entries(PERFIS_EXTRAS)) {
        if (!contexto[chaveCtx]) continue;
        for (const at of entry.ativos) {
          const hit = cfg.itens[at];
          if (!hit) continue;
          const [gravidade, justificativa, conduta] = hit;
          const tipoAlerta = gravidade === 'contraindicada'
            ? TIPOS_ALERTA.CONTRAINDICACAO
            : TIPOS_ALERTA.PRECAUCAO;

          registrar(
            criarAlertaPadronizado({
              codigo: `CTX-${chaveCtx.toUpperCase()}-${at.toUpperCase().replace(/\s+/g, '_')}`,
              tipo: tipoAlerta,
              gravidade,
              titulo: `${cfg.titulo}: ${entry.nomeExibicao}`,
              medicamentos: [entry.nomeExibicao],
              contextoDisparador: chaveCtx,
              justificativa,
              conduta,
              fonte: 'Protocolos de Segurança Clínica da APS'
            })
          );
        }
      }
    }

    // Ordenação determinística por gravidade
    alertas.sort((a, b) => (PESO_GRAVIDADE[a.gravidade] ?? 9) - (PESO_GRAVIDADE[b.gravidade] ?? 9));

    const itensPortaria344 = listaItens.filter((i) => Boolean(i.portaria344));
    const itensCeaf = listaItens.filter((i) =>
      String(i.lista || i.fonte || '').toUpperCase().includes('CEAF')
    );
    const itensForaRemume = listaItens.filter(
      (i) => !i.remumeN && !String(i.lista || i.fonte || '').toUpperCase().includes('REMUME')
    );

    const contraindicadas = alertas.filter((a) => a.gravidade === GRAVIDADES_ALERTA.CONTRAINDICADA);
    const graves = alertas.filter((a) => a.gravidade === GRAVIDADES_ALERTA.GRAVE);
    const moderadas = alertas.filter((a) => a.gravidade === GRAVIDADES_ALERTA.MODERADA);
    const leves = alertas.filter((a) => a.gravidade === GRAVIDADES_ALERTA.LEVE);
    const naoAvaliados = alertas.filter((a) => a.tipo === TIPOS_ALERTA.NAO_AVALIADO);

    const seguroParaEmitir = contraindicadas.length === 0;

    return {
      alertas,
      resumo: {
        totalItens: listaItens.length,
        totalAlertas: alertas.length,
        contraindicadas: contraindicadas.length,
        graves: graves.length,
        moderadas: moderadas.length,
        leves: leves.length,
        naoAvaliados: naoAvaliados.length,
        seguroParaEmitir,
        exigeReceitaControleEspecial: itensPortaria344.length > 0,
        itensPortaria344: itensPortaria344.map((i) => i.nome),
        exigeLmeCeaf: itensCeaf.length > 0,
        itensCeaf: itensCeaf.map((i) => i.nome),
        itensForaRemume: itensForaRemume.map((i) => i.nome),
        notaIsencaoCobertura:
          'Nenhum alerta identificado na base consultada. A ausência de alertas não exclui interações farmacológicas não cadastradas.'
      }
    };
  }
}

// --- CORREÇÃO DE DEPENDÊNCIA CIRCULAR ---
let _motorSegurancaInstance = null;

export function getMotorSeguranca() {
  if (!_motorSegurancaInstance) {
    _motorSegurancaInstance = new MotorSegurancaFarmacologica();
  }
  return _motorSegurancaInstance;
}

// Proxy para manter compatibilidade caso outro arquivo importe { motorSeguranca } diretamente
export const motorSeguranca = new Proxy({}, {
  get(target, prop) {
    return getMotorSeguranca()[prop];
  }
});

export function auditarSegurancaPrescricao(itens = [], contexto = {}) {
  return getMotorSeguranca().avaliarPrescricao(itens, contexto);
}
