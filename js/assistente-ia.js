/**
 * js/assistente-ia.js
 * Cliente Frontend do Assistente de IA Seguro do Guia Clínico (v3.12.0 - Sessão 24: Design System Semântico & RAG Local Aprimorado)
 */

import { verificarEHigienizarPrompt, STATUS_ASSISTENTE_IA } from '../data/schema-ubs.js';

function escapeHtml(texto = '') {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

// URL padrão do Cloudflare Worker (pode ser sobrescrita pelo usuário nas opções do assistente)
const ENDPOINT_PADRAO = 'https://clinico-ai-worker.nicolascguedert.workers.dev';

const STOPWORDS_PT = new Set([
  'a', 'o', 'as', 'os', 'um', 'uma', 'de', 'do', 'da', 'dos', 'das', 'em', 'no', 'na', 'nos', 'nas',
  'por', 'para', 'com', 'sem', 'sob', 'sobre', 'entre', 'que', 'qual', 'quais', 'como', 'onde', 'quando',
  'porque', 'por que', 'e', 'ou', 'se', 'ao', 'aos', 'à', 'às', 'pelo', 'pela', 'sao', 'são', 'esta',
  'está', 'estao', 'estão', 'ter', 'tem', 'pode', 'podem', 'deve', 'devem', 'explique', 'resuma',
  'compare', 'protocolo', 'conduta', 'manejo', 'tratamento', 'aps', 'ubs', 'guia', 'clinico', 'clínico'
]);

export class AssistenteIa {
  constructor(container, options = {}) {
    this.container = container;
    this.onToast = typeof options.onToast === 'function' ? options.onToast : () => {};
    this.onNavigateTab = typeof options.onNavigateTab === 'function' ? options.onNavigateTab : null;
    this.indice = options.indice || null;
    this.bulario = options.bulario || [];
    this.doencas = options.doencas || [];

    this.storageKeyEndpoint = 'guia_clinico_ai_endpoint';
    this.endpoint = localStorage.getItem(this.storageKeyEndpoint) || ENDPOINT_PADRAO;

    this.mensagens = [this.#criarMensagemBoasVindas()];
    this.carregando = false;
    this.erroPii = null;

    if (this.container) {
      this.#bindEventos();
      this.render();
    }
  }

  #criarMensagemBoasVindas() {
    return {
      autor: 'assistente',
      dataHora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      texto:
        'Olá! Sou o **Assistente Educacional do Guia Clínico do Internato** com suporte a **Fallback em Cascata** (Gemini + Groq + OpenRouter).

' +
        'Posso ajudar a resumir monografias, explicar condutas da APS, comparar diagnósticos diferenciais e criar questões de revisão baseadas exclusivamente no nosso acervo oficial.

' +
        '*Aviso importante:* Não prescrevo, não calculo doses e não atendo emergências. Por favor, **nunca insira dados de pacientes reais** (LGPD / Zero PII).'
    };
  }

  #obterStatusConexao() {
    if (!navigator.onLine) return STATUS_ASSISTENTE_IA.OFFLINE;
    if (!this.endpoint.trim()) return STATUS_ASSISTENTE_IA.NAO_CONFIGURADO;
    return STATUS_ASSISTENTE_IA.CONFIGURADO;
  }

  #normalizar(texto = '') {
    return String(texto)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9\s-]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  #buscarContextoLocal(query) {
    const qNorm = this.#normalizar(query);
    const tokens = qNorm
      .split(' ')
      .filter((t) => t.length >= 3 && !STOPWORDS_PT.has(t));

    if (!tokens.length && !qNorm) return [];

    const achados = [];

    for (const d of this.doencas) {
      const alvoDoenca = this.#normalizar(
        `${d.titulo} ${d.categoria || ''} ${(d.cid10 || []).join(' ')} ${(d.ciap2 || []).join(' ')}`
      );
      const bate =
        alvoDoenca.includes(qNorm) ||
        tokens.some((tok) => alvoDoenca.includes(tok));

      if (bate) {
        achados.push({
          tipo: 'Protocolo APS',
          id: d.id,
          titulo: d.titulo,
          fonte: d.rastreabilidade?.fonteOficial || 'Ministério da Saúde'
        });
        if (achados.length >= 3) break;
      }
    }

    for (const m of this.bulario) {
      const alvoMed = this.#normalizar(`${m.nome} ${m.ativo || ''} ${m.classe || ''}`);
      const bate =
        alvoMed.includes(qNorm) ||
        tokens.some((tok) => alvoMed.includes(tok));

      if (bate) {
        achados.push({
          tipo: 'Monografia Farmacológica',
          id: m.id,
          titulo: m.nome,
          fonte: m.lista || 'RENAME / REMUME'
        });
        if (achados.length >= 6) break;
      }
    }

    return achados;
  }

  async enviarMensagem(textoPrompt) {
    const textoLimpo = String(textoPrompt || '').trim();
    if (!textoLimpo || this.carregando) return;

    const analisePii = verificarEHigienizarPrompt(textoLimpo);
    if (!analisePii.valido) {
      this.erroPii = `⚠️ Bloqueio de Segurança (LGPD): Detectamos possíveis dados reais de paciente (${analisePii.violacoes.join(', ')}). Remova identificadores antes de enviar.`;
      this.render();
      return;
    }
    this.erroPii = null;

    const horaAtual = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    this.mensagens.push({ autor: 'usuario', dataHora: horaAtual, texto: textoLimpo });

    const status = this.#obterStatusConexao();
    if (status === STATUS_ASSISTENTE_IA.OFFLINE) {
      this.mensagens.push({
        autor: 'assistente',
        dataHora: horaAtual,
        texto:
          '📴 **Você está offline.** O assistente online com IA requer conectividade. As calculadoras, bulário e protocolos continuam disponíveis normalmente offline.'
      });
      this.render();
      return;
    }

    if (status === STATUS_ASSISTENTE_IA.NAO_CONFIGURADO) {
      const contexto = this.#buscarContextoLocal(textoLimpo);
      let sugestaoLinks = '';
      if (contexto.length > 0) {
        const atalhos = contexto
          .map((c) =>
            c.tipo === 'Protocolo APS'
              ? `[Protocolo: ${c.id}]`
              : `[Fármaco: ${c.id}]`
          )
          .join(' ');
        sugestaoLinks = `

*Fontes encontradas no acervo local do app:*
${atalhos}`;
      }

      this.mensagens.push({
        autor: 'assistente',
        dataHora: horaAtual,
        texto:
          `⚙️ **Backend do Assistente não configurado.**

` +
          `Configure a URL do seu Cloudflare Worker HTTPS nas opções acima para ativar a cascata com Gemini, Groq e OpenRouter sem expor chaves no frontend.${sugestaoLinks}`
      });
      this.render();
      return;
    }

    this.carregando = true;
    this.render();

    try {
      const contextoLocal = this.#buscarContextoLocal(textoLimpo);
      const payload = {
        prompt: textoLimpo,
        contexto: contextoLocal,
        timestamp: Date.now()
      };

      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      const respostaTexto = data.resposta || 'Não foi possível obter resposta.';
      const provedor = data.provedor ? ` *(Respondido via ${data.provedor})*` : '';

      this.mensagens.push({
        autor: 'assistente',
        dataHora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        texto: `${respostaTexto}${provedor}`
      });
    } catch (err) {
      this.mensagens.push({
        autor: 'assistente',
        dataHora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        texto: `❌ **Falha na comunicação:** ${escapeHtml(err.message)}. Verifique se a URL do Cloudflare Worker está correta e acessível.`
      });
    } finally {
      this.carregando = false;
      this.render();
    }
  }

  #formatarMarkdown(texto = '') {
    let t = escapeHtml(texto);
    t = t.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    t = t.replace(/\*(.*?)\*/g, '<em>$1</em>');
    t = t.replace(/\[Protocolo:\s*([a-zA-Z0-9_-]+)\]/gi, (match, id) => {
      return `<button type="button" class="btn-link-interno" data-ir-proto="${escapeHtml(id)}">📖 Ver Protocolo: ${escapeHtml(id)}</button>`;
    });
    t = t.replace(/\[F[aá]rmaco:\s*([a-zA-Z0-9_-]+)\]/gi, (match, id) => {
      return `<button type="button" class="btn-link-interno" data-ir-farmaco="${escapeHtml(id)}">💊 Ver Fármaco: ${escapeHtml(id)}</button>`;
    });
    t = t.replace(/

/g, '</p><p>').replace(/
/g, '<br/>');
    return `<p>${t}</p>`;
  }

  render() {
    if (!this.container) return;

    const statusConexao = this.#obterStatusConexao();
    let badgeStatusHtml = '';
    if (statusConexao === STATUS_ASSISTENTE_IA.CONFIGURADO) {
      badgeStatusHtml = '<span class="ubs-badge ubs-badge--ok">● Cascata Ativa (Gemini + Groq + OpenRouter)</span>';
    } else if (statusConexao === STATUS_ASSISTENTE_IA.OFFLINE) {
      badgeStatusHtml = '<span class="ubs-badge ubs-badge--cat">📴 Modo Offline</span>';
    } else {
      badgeStatusHtml = '<span class="ubs-badge ubs-badge--code">⚠️ Endpoint Pendente</span>';
    }

    const htmlMensagens = this.mensagens
      .map((m) => {
        const isBot = m.autor === 'assistente';
        return `
          <div class="chat-msg ${isBot ? 'chat-msg--bot' : 'chat-msg--user'}">
            <div class="chat-msg__meta">
              <span class="chat-msg__autor">${isBot ? '🤖 Assistente Guia Clínico' : '👤 Você'}</span>
              <span class="chat-msg__hora">${escapeHtml(m.dataHora)}</span>
            </div>
            <div class="chat-msg__corpo">
              ${this.#formatarMarkdown(m.texto)}
            </div>
          </div>
        `;
      })
      .join('');

    this.container.innerHTML = `
      <div class="ia-shell">
        <div class="card ia-header-card">
          <div class="ia-header-top">
            <div>
              <h2 class="rx-title">🤖 Assistente IA Educacional Seguro</h2>
              <p class="rx-sub">Rodízio transparente de provedores gratuitos (Gemini, Groq Llama e OpenRouter) ancorado no acervo oficial.</p>
            </div>
            <div>${badgeStatusHtml}</div>
          </div>

          <div class="ia-privacy-banner">
            🔒 <strong>Privacidade Total (LGPD):</strong> Sanitização ativa pré-envio contra vazamento de CPFs, CNS e nomes. Nunca insira dados de pacientes reais.
          </div>

          <details class="ia-config-details">
            <summary class="ia-config-summary">
              ⚙️ Configurar Endpoint do Cloudflare Worker HTTPS
            </summary>
            <div class="ia-config-box">
              <label class="rx-field">
                <span>URL do Worker:</span>
                <input
                  id="ai-endpoint-input"
                  class="input"
                  type="url"
                  placeholder="https://clinico-ai-worker.seu-usuario.workers.dev"
                  value="${escapeHtml(this.endpoint)}"
                />
              </label>
              <div class="ia-config-actions">
                <button type="button" id="ai-btn-salvar-endpoint" class="btn btn--sm btn--primary">Salvar Endpoint</button>
                <button type="button" id="ai-btn-limpar-endpoint" class="btn btn--sm btn--outline">Remover</button>
              </div>
            </div>
          </details>
        </div>

        <div class="ia-prompts-bar">
          <button type="button" class="btn btn--sm btn--outline" data-ai-sugestao="Explique o protocolo de Hipertensão Arterial da APS">
            📋 Protocolo HAS
          </button>
          <button type="button" class="btn btn--sm btn--outline" data-ai-sugestao="Quais os critérios para suspender Metformina na DRC?">
            🧪 Metformina & TFG
          </button>
          <button type="button" class="btn btn--sm btn--outline" data-ai-sugestao="Compare as condutas na Asma vs. DPOC na UBS">
            🫁 Asma vs. DPOC
          </button>
          <button type="button" class="btn btn--sm btn--outline" data-ai-sugestao="Quais as bandeiras vermelhas na lombociatalgia?">
            🚩 Cauda Equina
          </button>
        </div>

        ${
          this.erroPii
            ? `<div class="ia-pii-alert" role="alert">${escapeHtml(this.erroPii)}</div>`
            : ''
        }

        <div id="chat-messages-container" class="chat-container">
          ${htmlMensagens}
          ${this.carregando ? '<div class="chat-loading">🤖 Consultando acervo do Guia Clínico e elaborando resposta...</div>' : ''}
        </div>

        <div class="card ia-composer-card">
          <form id="ai-chat-form" class="ia-composer-form">
            <label class="ia-composer-label">
              <span class="ia-composer-label-top">
                <span>Dúvida de estudo (sem identificadores de pacientes • Ctrl+Enter envia)</span>
                <span id="ai-char-counter">0 / 1000</span>
              </span>
              <textarea
                id="ai-prompt-input"
                class="input ia-composer-textarea"
                rows="2"
                maxlength="1000"
                placeholder="Ex: Qual o manejo de bacteriúria assintomática na gestação segundo o protocolo da UBS?"
              ></textarea>
            </label>
            <div class="ia-composer-actions">
              <button type="button" class="btn btn--ghost btn--sm" id="ai-btn-limpar-chat" title="Limpar histórico do chat">
                Limpar
              </button>
              <button type="submit" class="btn btn--primary" id="ai-btn-enviar" ${this.carregando ? 'disabled' : ''}>
                Enviar ↵
              </button>
            </div>
          </form>
        </div>
      </div>
    `;

    const chatScroll = this.container.querySelector('#chat-messages-container');
    if (chatScroll) chatScroll.scrollTop = chatScroll.scrollHeight;
  }

  #bindEventos() {
    if (this.container.dataset.iaBound === '1') return;
    this.container.dataset.iaBound = '1';

    this.container.addEventListener('input', (e) => {
      if (e.target.id === 'ai-prompt-input') {
        const counter = this.container.querySelector('#ai-char-counter');
        if (counter) counter.textContent = `${e.target.value.length} / 1000`;
      }
    });

    this.container.addEventListener('keydown', (e) => {
      if (e.target.id === 'ai-prompt-input' && (e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        const val = e.target.value;
        if (val.trim()) {
          e.target.value = '';
          this.enviarMensagem(val);
        }
      }
    });

    this.container.addEventListener('submit', (e) => {
      if (e.target.id === 'ai-chat-form') {
        e.preventDefault();
        const input = this.container.querySelector('#ai-prompt-input');
        if (input && input.value) {
          const val = input.value;
          input.value = '';
          this.enviarMensagem(val);
        }
      }
    });

    this.container.addEventListener('click', (e) => {
      const sugBtn = e.target.closest('[data-ai-sugestao]');
      if (sugBtn) {
        const texto = sugBtn.dataset.aiSugestao;
        const input = this.container.querySelector('#ai-prompt-input');
        const counter = this.container.querySelector('#ai-char-counter');
        if (input) {
          input.value = texto;
          if (counter) counter.textContent = `${texto.length} / 1000`;
          input.focus();
        }
        return;
      }

      if (e.target.id === 'ai-btn-limpar-chat') {
        this.mensagens = [this.#criarMensagemBoasVindas()];
        this.erroPii = null;
        this.onToast('Histórico da conversa limpo.');
        this.render();
        return;
      }

      if (e.target.id === 'ai-btn-salvar-endpoint') {
        const input = this.container.querySelector('#ai-endpoint-input');
        if (input) {
          this.endpoint = input.value.trim();
          localStorage.setItem(this.storageKeyEndpoint, this.endpoint);
          this.onToast('Endpoint salvo com sucesso!');
          this.render();
        }
        return;
      }

      if (e.target.id === 'ai-btn-limpar-endpoint') {
        this.endpoint = '';
        localStorage.removeItem(this.storageKeyEndpoint);
        this.onToast('Endpoint removido.');
        this.render();
        return;
      }

      const protoBtn = e.target.closest('[data-ir-proto]');
      if (protoBtn && typeof this.onNavigateTab === 'function') {
        this.onNavigateTab('protocolos');
        this.onToast(`Navegando para o protocolo: ${protoBtn.dataset.irProto.toUpperCase()}`);
        return;
      }

      const farmacoBtn = e.target.closest('[data-ir-farmaco]');
      if (farmacoBtn && typeof this.onNavigateTab === 'function') {
        this.onNavigateTab('bulario');
        this.onToast(`Localizando no bulário: ${farmacoBtn.dataset.irFarmaco}`);
        return;
      }
    });
  }
}
