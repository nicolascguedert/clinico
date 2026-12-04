/**
 * js/prescritor-esus.js
 * Motor de montagem, persistência e exportação limpa de prescrição para e-SUS PEC
 */

import { getMedicamentoById } from '../data/bulario-ubs.js';
import { analisarInteracoes } from './interacoes-stabilis.js';

const STORAGE_KEY = 'ubs_v23_prescricao_ativa';

export class PrescritorEsus {
  constructor() {
    this.itens = this._carregarStorage();
  }

  _carregarStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  }

  _salvarStorage() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.itens));
    } catch {
      // Falha silenciosa em modo privado/quota excedida
    }
  }

  adicionarMedicamento(medicamentoId, customizacao = {}) {
    const med = getMedicamentoById(medicamentoId);
    if (!med) return false;

    const existente = this.itens.find((i) => i.id === medicamentoId);
    if (existente) {
      Object.assign(existente, customizacao);
    } else {
      this.itens.push({
        uid: `${med.id}-${Date.now()}`,
        id: med.id,
        nome: med.nome,
        concentracao: med.concentracao,
        forma: med.forma,
        via: med.via,
        lista: med.lista,
        quantidade: customizacao.quantidade || med.receitaPadraoEsus.quantidade,
        posologia: customizacao.posologia || med.receitaPadraoEsus.posologia,
        orientacaoExtra: customizacao.orientacaoExtra || ''
      });
    }

    this._salvarStorage();
    return true;
  }

  atualizarItem(uid, campos = {}) {
    const alvo = this.itens.find((i) => i.uid === uid);
    if (!alvo) return false;
    Object.assign(alvo, campos);
    this._salvarStorage();
    return true;
  }

  removerItem(uid) {
    this.itens = this.itens.filter((i) => i.uid !== uid);
    this._salvarStorage();
  }

  limparPrescricao() {
    this.itens = [];
    this._salvarStorage();
  }

  obterInteracoesAtivas() {
    return analisarInteracoes(this.itens);
  }

  gerarTextoLimpo(opcoes = {}) {
    return gerarTextoPrescricaoEsus(this.itens, opcoes);
  }
}

/**
 * Formata um único item no padrão limpo aceito pelo e-SUS PEC
 */
export function formatarItemReceita(item, indice) {
  const cabecalho = `${indice}. ${item.nome} ${item.concentracao} (${item.forma}) ---- ${item.quantidade}`;
  const linhaPosologia = `   ${item.posologia.trim()}`;
  const linhaExtra = item.orientacaoExtra?.trim()
    ? `\n   Obs.: ${item.orientacaoExtra.trim()}`
    : '';
  return `${cabecalho}\n${linhaPosologia}${linhaExtra}`;
}

/**
 * Gera o bloco textual completo agrupado por via de administração,
 * livre de emojis ou símbolos incompatíveis com o banco do e-SUS PEC.
 */
export function gerarTextoPrescricaoEsus(itens = [], opcoes = {}) {
  if (!itens.length) return '';

  const grupos = itens.reduce((acc, item) => {
    const via = (item.via || 'Uso Oral').toUpperCase();
    if (!acc[via]) acc[via] = [];
    acc[via].push(item);
    return acc;
  }, {});

  const secoes = [];
  let contadorGlobal = 1;

  for (const [via, listaItens] of Object.entries(grupos)) {
    const linhasVia = [`${via}:`];
    for (const item of listaItens) {
      linhasVia.push(formatarItemReceita(item, contadorGlobal));
      contadorGlobal += 1;
    }
    secoes.push(linhasVia.join('\n'));
  }

  if (opcoes.incluirOrientacoesGerais && opcoes.orientacoesGerais?.trim()) {
    secoes.push(`ORIENTACOES GERAIS:\n- ${opcoes.orientacoesGerais.trim()}`);
  }

  return secoes.join('\n\n');
}

/**
 * Copia a prescrição limpa formatada para a área de transferência
 * com fallback compatível com navegadores offline e WebViews.
 * @param {Array<Object>|PrescritorEsus} fontePrescricao
 * @param {Object} opcoes
 * @returns {Promise<{ok: boolean, texto: string}>}
 */
export async function copyAllCleanRx(fontePrescricao, opcoes = {}) {
  const itens = Array.isArray(fontePrescricao)
    ? fontePrescricao
    : fontePrescricao?.itens || [];

  const texto = gerarTextoPrescricaoEsus(itens, opcoes);
  if (!texto) return { ok: false, texto: '' };

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto);
      return { ok: true, texto };
    }
  } catch {
    // Segue para fallback textarea
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = texto;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const copiado = document.execCommand('copy');
    document.body.removeChild(textarea);
    return { ok: Boolean(copiado), texto };
  } catch {
    return { ok: false, texto };
  }
}