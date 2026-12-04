/**
 * js/app.js
 * Orquestrador principal da aplicação UBS v2.3 (ES Modules + Offline PWA)
 */

import { BULARIO_UBS, getMedicamentoById } from '../data/bulario-ubs.js';
import { DOENCAS_UBS } from '../data/doencas-ubs.js';
import { renderAlertasInteracao } from './interacoes-stabilis.js';
import { PrescritorEsus, copyAllCleanRx } from './prescritor-esus.js';
import * as ListasOficiais from './listas-oficiais.js';

const prescritor = new PrescritorEsus();
let deferredInstallPrompt = null;
let waitingWorker = null;

const dom = {
  tabs: document.querySelectorAll('.tab-btn'),
  panels: document.querySelectorAll('.tab-panel'),
  networkBadge: document.getElementById('network-badge'),
  btnInstallPwa: document.getElementById('btn-install-pwa'),
  swUpdateBanner: document.getElementById('sw-update-banner'),
  btnReloadSw: document.getElementById('btn-reload-sw'),
  // Protocolos
  searchProtocolos: document.getElementById('search-protocolos'),
  filterCategoriaProtocolo: document.getElementById('filter-categoria-protocolo'),
  protocolosGrid: document.getElementById('protocolos-grid'),
  // Bulário
  searchBulario: document.getElementById('search-bulario'),
  filterListaBulario: document.getElementById('filter-lista-bulario'),
  bularioGrid: document.getElementById('bulario-grid'),
  // Listas oficiais
  listasRoot: document.getElementById('listas-oficiais-root'),
  // Prescrição
  rxCountBadge: document.getElementById('rx-count-badge'),
  rxRiskDot: document.getElementById('rx-risk-dot'),
  quickAddMed: document.getElementById('quick-add-med'),
  btnLimparRx: document.getElementById('btn-limpar-rx'),
  rxInteracoesBox: document.getElementById('rx-interacoes-box'),
  rxItensList: document.getElementById('rx-itens-list'),
  chkOrientacoesGerais: document.getElementById('chk-orientacoes-gerais'),
  txtOrientacoesGerais: document.getElementById('txt-orientacoes-gerais'),
  btnCopyEsus: document.getElementById('btn-copy-esus'),
  rxCleanPreview: document.getElementById('rx-clean-preview'),
  toast: document.getElementById('toast')
};

function escapeHtml(texto = '') {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function normalizarBusca(valor = '') {
  return String(valor)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

let toastTimer = null;
function showToast(mensagem) {
  if (!dom.toast) return;
  dom.toast.textContent = mensagem;
  dom.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    dom.toast.classList.remove('is-visible');
  }, 2800);
}

/* ==========================================================================
   1. NAVEGAÇÃO ENTRE ABAS
   ========================================================================== */
function ativarAba(nomeAba) {
  dom.tabs.forEach((btn) => {
    const ativo = btn.dataset.tab === nomeAba;
    btn.classList.toggle('is-active', ativo);
    btn.setAttribute('aria-selected', String(ativo));
  });

  dom.panels.forEach((panel) => {
    panel.classList.toggle('is-active', panel.id === `panel-${nomeAba}`);
  });
}

function bindTabs() {
  dom.tabs.forEach((btn) => {
    btn.addEventListener('click', () => ativarAba(btn.dataset.tab));
  });
}

/* ==========================================================================
   2. PROTOCOLOS CLÍNICOS (12 DOENÇAS)
   ========================================================================== */
function popularFiltroCategorias() {
  const categorias = [...new Set(DOENCAS_UBS.map((d) => d.categoria))];
  categorias.forEach((cat) => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    dom.filterCategoriaProtocolo.appendChild(opt);
  });
}

function renderProtocolos() {
  const termo = normalizarBusca(dom.searchProtocolos.value);
  const categoria = dom.filterCategoriaProtocolo.value;

  const filtrados = DOENCAS_UBS.filter((d) => {
    if (categoria && d.categoria !== categoria) return false;
    if (!termo) return true;

    const blob = normalizarBusca(
      [
        d.titulo,
        d.categoria,
        d.ciap2,
        d.cid10,
        d.criteriosDiagnosticos,
        ...d.esquemasFarmacologicos.map((e) => `${e.linha} ${e.esquema}`)
      ].join(' ')
    );
    return blob.includes(termo);
  });

  if (!filtrados.length) {
    dom.protocolosGrid.innerHTML = `<div class="card">Nenhum protocolo encontrado para o filtro informado.</div>`;
    return;
  }

  dom.protocolosGrid.innerHTML = filtrados
    .map((d) => {
      const esquemasHtml = d.esquemasFarmacologicos
        .map((esq) => {
          const med = getMedicamentoById(esq.medicamentoId);
          const nomeMed = med ? `${med.nome} ${med.concentracao}` : esq.medicamentoId;
          return `
            <li class="esquema-item">
              <div>
                <strong>${escapeHtml(esq.linha)}:</strong> ${escapeHtml(nomeMed)} —
                <span>${escapeHtml(esq.esquema)}</span>
                <em>(${escapeHtml(esq.duracao)})</em>
              </div>
              ${
                med
                  ? `<button class="btn btn--sm btn--accent" data-add-med="${escapeHtml(med.id)}" type="button">+ Prescrever</button>`
                  : ''
              }
            </li>
          `;
        })
        .join('');

      const naoFarmHtml = d.condutaNaoFarmacologica
        .map((item) => `<li>${escapeHtml(item)}</li>`)
        .join('');

      return `
        <article class="card">
          <header class="card__header">
            <div>
              <h3 class="card__title">${escapeHtml(d.titulo)}</h3>
              <div class="card__meta">CIAP-2: ${escapeHtml(d.ciap2)} • CID-10: ${escapeHtml(d.cid10)}</div>
            </div>
            <span class="tag">${escapeHtml(d.categoria)}</span>
          </header>

          <div class="field-block">
            <strong>Critérios Diagnósticos:</strong> ${escapeHtml(d.criteriosDiagnosticos)}
          </div>
          <div class="field-block">
            <strong>Exames Iniciais:</strong> ${escapeHtml(d.examesIniciais)}
          </div>
          <div class="field-block">
            <strong>Conduta Não Farmacológica:</strong>
            <ul>${naoFarmHtml}</ul>
          </div>
          <div class="field-block">
            <strong>Esquemas Terapêuticos APS:</strong>
            <ul class="esquemas-list">${esquemasHtml}</ul>
          </div>
          <div class="alarme-box">
            <strong>Sinais de Alarme:</strong> ${escapeHtml(d.sinaisAlarme)}
          </div>
          <div class="field-block">
            <strong>Seguimento:</strong> ${escapeHtml(d.seguimento)}
          </div>
        </article>
      `;
    })
    .join('');
}

/* ==========================================================================
   3. BULÁRIO CLÍNICO
   ========================================================================== */
function popularSelectRapidoBulario() {
  BULARIO_UBS.forEach((med) => {
    const opt = document.createElement('option');
    opt.value = med.id;
    opt.textContent = `${med.nome} ${med.concentracao} (${med.lista})`;
    dom.quickAddMed.appendChild(opt);
  });
}

function renderBulario() {
  const termo = normalizarBusca(dom.searchBulario.value);
  const lista = dom.filterListaBulario.value;

  const filtrados = BULARIO_UBS.filter((m) => {
    if (lista && m.lista !== lista) return false;
    if (!termo) return true;

    const blob = normalizarBusca(
      [
        m.nome,
        m.concentracao,
        m.classe,
        m.posologiaAdulto,
        m.orientacoesPaciente,
        ...m.contraindicacoes
      ].join(' ')
    );
    return blob.includes(termo);
  });

  if (!filtrados.length) {
    dom.bularioGrid.innerHTML = `<div class="card">Nenhum medicamento encontrado no bulário.</div>`;
    return;
  }

  dom.bularioGrid.innerHTML = filtrados
    .map((m) => {
      const tagClass =
        m.lista === 'CEAF' ? 'tag tag--ceaf' : m.lista === 'RENAME' ? 'tag tag--rename' : 'tag';

      return `
        <article class="card">
          <header class="card__header">
            <div>
              <h3 class="card__title">${escapeHtml(m.nome)} ${escapeHtml(m.concentracao)}</h3>
              <div class="card__meta">${escapeHtml(m.forma)} • ${escapeHtml(m.via)} • ${escapeHtml(m.classe)}</div>
            </div>
            <span class="${tagClass}">${escapeHtml(m.lista)}</span>
          </header>

          <div class="field-block"><strong>Posologia Adulto:</strong> ${escapeHtml(m.posologiaAdulto)}</div>
          <div class="field-block"><strong>Ajuste Renal/Hepático:</strong> ${escapeHtml(m.ajusteRenalHepatico)}</div>
          <div class="field-block"><strong>Gestação/Lactação:</strong> ${escapeHtml(m.gestacaoLactacao)}</div>
          <div class="field-block"><strong>Contraindicações:</strong> ${escapeHtml(m.contraindicacoes.join('; '))}</div>
          <div class="field-block"><strong>Orientação ao Paciente:</strong> ${escapeHtml(m.orientacoesPaciente)}</div>

          <div style="margin-top: 0.75rem;">
            <button class="btn btn--sm btn--primary" data-add-med="${escapeHtml(m.id)}" type="button">
              + Adicionar à Prescrição e-SUS
            </button>
          </div>
        </article>
      `;
    })
    .join('');
}

/* ==========================================================================
   4. INTEGRAÇÃO COM LISTAS OFICIAIS (BLOCO 1)
   ========================================================================== */
function montarListasOficiais() {
  if (!dom.listasRoot) return;

  if (typeof ListasOficiais.renderOfficialShell === 'function') {
    ListasOficiais.renderOfficialShell(dom.listasRoot, {
      onAddToRx: (itemOficial) => {
        if (itemOficial?.id && getMedicamentoById(itemOficial.id)) {
          adicionarNaPrescricao(itemOficial.id);
        }
      }
    });
    if (typeof ListasOficiais.renderOfficialResults === 'function') {
      ListasOficiais.renderOfficialResults();
    }
  } else if (typeof ListasOficiais.initListasOficiais === 'function') {
    ListasOficiais.initListasOficiais(dom.listasRoot);
  }
}

/* ==========================================================================
   5. PRESCRITOR LIMPO e-SUS PEC + AUDITOR DE INTERAÇÕES
   ========================================================================== */
function adicionarNaPrescricao(medicamentoId) {
  const med = getMedicamentoById(medicamentoId);
  if (!med) return;

  prescritor.adicionarMedicamento(medicamentoId);
  atualizarUIPrescricao();
  showToast(`${med.nome} ${med.concentracao} adicionado à prescrição.`);
}

function atualizarUIPrescricao() {
  const itens = prescritor.itens;
  const interacoes = prescritor.obterInteracoesAtivas();

  dom.rxCountBadge.textContent = String(itens.length);
  const temRisco = interacoes.some((i) => i.gravidade === 'grave' || i.gravidade === 'moderada');
  dom.rxRiskDot.classList.toggle('hidden', !temRisco);

  renderAlertasInteracao(dom.rxInteracoesBox, interacoes);

  if (!itens.length) {
    dom.rxItensList.innerHTML = `
      <div class="card">
        Nenhum item selecionado. Adicione medicamentos pelos <strong>Protocolos APS</strong>, pelo <strong>Bulário Clínico</strong> ou pelo seletor acima.
      </div>
    `;
  } else {
    dom.rxItensList.innerHTML = itens
      .map(
        (item) => `
        <div class="rx-item-card" data-uid="${escapeHtml(item.uid)}">
          <div class="card__header" style="margin-bottom:0;">
            <div>
              <strong>${escapeHtml(item.nome)} ${escapeHtml(item.concentracao)}</strong>
              <span class="card__meta">(${escapeHtml(item.forma)} • ${escapeHtml(item.via)})</span>
            </div>
            <button class="btn btn--sm btn--danger-outline" data-remove-uid="${escapeHtml(item.uid)}" type="button">
              Remover
            </button>
          </div>
          <div class="rx-item-card__grid">
            <input
              class="input-inline"
              type="text"
              data-field="quantidade"
              data-uid="${escapeHtml(item.uid)}"
              value="${escapeHtml(item.quantidade)}"
              aria-label="Quantidade"
              placeholder="Quantidade"
            />
            <input
              class="input-inline"
              type="text"
              data-field="posologia"
              data-uid="${escapeHtml(item.uid)}"
              value="${escapeHtml(item.posologia)}"
              aria-label="Posologia"
              placeholder="Posologia e-SUS"
            />
          </div>
        </div>
      `
      )
      .join('');
  }

  const textoLimpo = prescritor.gerarTextoLimpo({
    incluirOrientacoesGerais: dom.chkOrientacoesGerais.checked,
    orientacoesGerais: dom.txtOrientacoesGerais.value
  });

  dom.rxCleanPreview.textContent =
    textoLimpo || 'Nenhum medicamento adicionado à prescrição.';
}

function bindEventosPrescricao() {
  // Delegação global para botões "+ Prescrever" nos protocolos e bulário
  document.addEventListener('click', (event) => {
    const addBtn = event.target.closest('[data-add-med]');
    if (addBtn) {
      adicionarNaPrescricao(addBtn.dataset.addMed);
      return;
    }

    const removeBtn = event.target.closest('[data-remove-uid]');
    if (removeBtn) {
      prescritor.removerItem(removeBtn.dataset.removeUid);
      atualizarUIPrescricao();
      showToast('Item removido da prescrição.');
    }
  });

  dom.rxItensList.addEventListener('input', (event) => {
    const input = event.target.closest('[data-field][data-uid]');
    if (!input) return;
    prescritor.atualizarItem(input.dataset.uid, {
      [input.dataset.field]: input.value
    });
    dom.rxCleanPreview.textContent = prescritor.gerarTextoLimpo({
      incluirOrientacoesGerais: dom.chkOrientacoesGerais.checked,
      orientacoesGerais: dom.txtOrientacoesGerais.value
    });
  });

  dom.quickAddMed.addEventListener('change', (event) => {
    if (!event.target.value) return;
    adicionarNaPrescricao(event.target.value);
    event.target.value = '';
  });

  dom.btnLimparRx.addEventListener('click', () => {
    prescritor.limparPrescricao();
    atualizarUIPrescricao();
    showToast('Prescrição limpa.');
  });

  dom.chkOrientacoesGerais.addEventListener('change', atualizarUIPrescricao);
  dom.txtOrientacoesGerais.addEventListener('input', atualizarUIPrescricao);

  dom.btnCopyEsus.addEventListener('click', async () => {
    const resultado = await copyAllCleanRx(prescritor, {
      incluirOrientacoesGerais: dom.chkOrientacoesGerais.checked,
      orientacoesGerais: dom.txtOrientacoesGerais.value
    });

    if (resultado.ok) {
      showToast('Prescrição limpa copiada! Cole diretamente no e-SUS PEC.');
    } else {
      showToast('Adicione ao menos um medicamento antes de copiar.');
    }
  });
}

/* ==========================================================================
   6. PWA, REDE OFFLINE E SERVICE WORKER (GITHUB PAGES)
   ========================================================================== */
function atualizarStatusRede() {
  const online = navigator.onLine;
  dom.networkBadge.textContent = online ? 'Online' : 'Offline • Cache Local';
  dom.networkBadge.classList.toggle('status-pill--online', online);
  dom.networkBadge.classList.toggle('status-pill--offline', !online);
}

function registrarPWA() {
  window.addEventListener('online', atualizarStatusRede);
  window.addEventListener('offline', atualizarStatusRede);
  atualizarStatusRede();

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
    dom.btnInstallPwa.classList.remove('hidden');
  });

  dom.btnInstallPwa.addEventListener('click', async () => {
    if (!deferredInstallPrompt) return;
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    dom.btnInstallPwa.classList.add('hidden');
  });

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const reg = await navigator.serviceWorker.register('./sw.js', { scope: './' });

        if (reg.waiting) {
          waitingWorker = reg.waiting;
          dom.swUpdateBanner.classList.remove('hidden');
        }

        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing;
          if (!newWorker) return;
          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              waitingWorker = newWorker;
              dom.swUpdateBanner.classList.remove('hidden');
            }
          });
        });
      } catch (err) {
        console.warn('Falha ao registrar Service Worker:', err);
      }
    });

    dom.btnReloadSw.addEventListener('click', () => {
      if (waitingWorker) {
        waitingWorker.postMessage({ type: 'SKIP_WAITING' });
      }
      window.location.reload();
    });
  }
}

/* ==========================================================================
   INICIALIZAÇÃO
   ========================================================================== */
function init() {
  bindTabs();
  popularFiltroCategorias();
  popularSelectRapidoBulario();

  dom.searchProtocolos.addEventListener('input', renderProtocolos);
  dom.filterCategoriaProtocolo.addEventListener('change', renderProtocolos);
  dom.searchBulario.addEventListener('input', renderBulario);
  dom.filterListaBulario.addEventListener('change', renderBulario);

  renderProtocolos();
  renderBulario();
  montarListasOficiais();
  bindEventosPrescricao();
  atualizarUIPrescricao();
  registrarPWA();
}

init();