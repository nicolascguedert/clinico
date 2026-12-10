/**
 * js/app.js
 * Orquestrador principal do Guia Clínico do Internato (v3.3.0 - Sessão 8 Final)
 * Módulos integrados:
 * - Farmacoterapia bidirecional e bulário completo
 * - Busca rápida global (Spotlight / Ctrl+K)
 * - Tema Escuro / Claro persistente
 * - PWA Offline First, status de conexão e prompt de instalação
 */

import { BULARIO_COMPLETO } from '../data/bulario-completo.js';
import { DOENCAS_UBS } from '../data/doencas-ubs.js';
import { normalizarMedicamento, normalizarDoenca } from '../data/schema-ubs.js';
import { REMUME_TUBARAO } from '../data/remume-tubarao.js';
import { enriquecerBulario } from '../data/enriquecer-bulario.js';
import { Farmacoterapia } from './farmacoterapia.js';
import { chaveDoNome, obterIndice } from './farmaco-index.js';
import * as ListasOficiais from './listas-oficiais.js';
import * as PrescritorMod from './prescritor-esus.js';
import { CalculadorasUbs } from './calculadoras-ubs.js';
import { ModelosDocumentos, GuiaEvolucao } from './modelos-consulta.js';
import { ModoEstudo } from './estudar.js';

const BULARIO = enriquecerBulario(BULARIO_COMPLETO.map(normalizarMedicamento), REMUME_TUBARAO);
const DOENCAS = DOENCAS_UBS.map(normalizarDoenca);
const BULARIO_MAP = new Map(BULARIO.map((m) => [m.id, m]));

const appState = {
  abaAtiva: 'farmaco',
  buscaBulario: '',
  categoriaBulario: '',
  filtroEspecialBulario: '',
  buscaDoenca: '',
  categoriaDoenca: '',
  prescritor: null,
  calculadoras: null,
  documentos: null,
  soap: null,
  farmaco: null,
  estudo: null,
  deferredPwaPrompt: null,
  spotlightIndex: -1,
  spotlightItems: []
};

function normalizarTexto(texto = '') {
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeHtml(texto = '') {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function mostrarToast(mensagem) {
  let toast = document.getElementById('toast') || document.getElementById('ubs-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = mensagem;
  toast.classList.add('is-visible');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2800);
}

/* ======================================================================
   TEMA ESCURO / CLARO PERSISTENTE
   ====================================================================== */
function initTheme() {
  const savedTheme = localStorage.getItem('guia_clinico_theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');

  aplicarTema(initialTheme);

  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    aplicarTema(nextTheme);
    mostrarToast(`Tema ${nextTheme === 'dark' ? 'escuro' : 'claro'} ativado.`);
  });
}

function aplicarTema(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('guia_clinico_theme', theme);
  const icon = document.getElementById('theme-icon');
  if (icon) {
    icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
}

/* ======================================================================
   PWA OFFLINE, CONECTIVIDADE E SERVICE WORKER
   ====================================================================== */
function initPwa() {
  const netBadge = document.getElementById('network-badge');
  const btnInstall = document.getElementById('btn-install-pwa');
  const swBanner = document.getElementById('sw-update-banner');
  const btnReloadSw = document.getElementById('btn-reload-sw');

  function atualizarConexao() {
    if (!netBadge) return;
    const isOnline = navigator.onLine;
    netBadge.textContent = isOnline ? 'Online' : 'Offline';
    netBadge.classList.toggle('status-pill--online', isOnline);
    netBadge.classList.toggle('status-pill--offline', !isOnline);
    if (!isOnline) {
      mostrarToast('Modo offline: todo o guia clínico e calculadoras continuam disponíveis!');
    }
  }

  window.addEventListener('online', atualizarConexao);
  window.addEventListener('offline', atualizarConexao);
  atualizarConexao();

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    appState.deferredPwaPrompt = e;
    if (btnInstall) btnInstall.classList.remove('hidden');
  });

  btnInstall?.addEventListener('click', async () => {
    if (!appState.deferredPwaPrompt) return;
    appState.deferredPwaPrompt.prompt();
    const { outcome } = await appState.deferredPwaPrompt.userChoice;
    if (outcome === 'accepted') {
      mostrarToast('Instalando o Guia Clínico...');
    }
    appState.deferredPwaPrompt = null;
    btnInstall.classList.add('hidden');
  });

  window.addEventListener('appinstalled', () => {
    if (btnInstall) btnInstall.classList.add('hidden');
    mostrarToast('Aplicativo instalado com sucesso na tela inicial!');
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            if (swBanner) swBanner.classList.remove('hidden');
          }
        });
      });
    }).catch(() => {});

    btnReloadSw?.addEventListener('click', () => {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg?.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
      });
    });

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  }
}

/* ======================================================================
   BUSCA GLOBAL UNIFICADA (SPOTLIGHT / CTRL+K)
   ====================================================================== */
function initSpotlight() {
  const modal = document.getElementById('modal-busca-global');
  const input = document.getElementById('spotlight-input');
  const resultsContainer = document.getElementById('spotlight-results');
  const btnOpen = document.getElementById('btn-open-busca');
  const btnClose = document.getElementById('spotlight-btn-close');

  if (!modal || !input || !resultsContainer) return;

  function abrirModal() {
    modal.classList.remove('hidden');
    input.value = '';
    renderResultadosSpotlight('');
    input.focus();
  }

  function fecharModal() {
    modal.classList.add('hidden');
    appState.spotlightIndex = -1;
  }

  btnOpen?.addEventListener('click', abrirModal);
  btnClose?.addEventListener('click', fecharModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) fecharModal();
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal.classList.contains('hidden')) {
        abrirModal();
      } else {
        fecharModal();
      }
      return;
    }

    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      fecharModal();
      return;
    }

    if (!modal.classList.contains('hidden')) {
      const items = resultsContainer.querySelectorAll('.spotlight-item');
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        appState.spotlightIndex = (appState.spotlightIndex + 1) % items.length;
        atualizarSelecaoSpotlight(items);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        appState.spotlightIndex = (appState.spotlightIndex - 1 + items.length) % items.length;
        atualizarSelecaoSpotlight(items);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (appState.spotlightIndex >= 0 && items[appState.spotlightIndex]) {
          items[appState.spotlightIndex].click();
        }
      }
    }
  });

  input.addEventListener('input', (e) => {
    renderResultadosSpotlight(e.target.value);
  });
}

function atualizarSelecaoSpotlight(items) {
  items.forEach((it, idx) => {
    const isSel = idx === appState.spotlightIndex;
    it.classList.toggle('is-selected', isSel);
    if (isSel) it.scrollIntoView({ block: 'nearest' });
  });
}

function renderResultadosSpotlight(termoBruto) {
  const container = document.getElementById('spotlight-results');
  if (!container) return;

  const termo = normalizarTexto(termoBruto);
  appState.spotlightIndex = 0;

  const catalogoCalculadoras = [
    { id: 'pediatria', nome: 'Dose Pediátrica', desc: 'Amoxicilina, dipirona, paracetamol, azitromicina, ibuprofeno' },
    { id: 'ckd-epi', nome: 'CKD-EPI 2021 & Cockcroft-Gault', desc: 'Taxa de filtração glomerular e ajuste posológico' },
    { id: 'curb65', nome: 'CURB-65 / CRB-65', desc: 'Gravidade na pneumonia comunitária e local de tratamento' },
    { id: 'wells-tvp', nome: 'Escore de Wells TVP', desc: 'Probabilidade clínica de trombose venosa profunda' },
    { id: 'wells-tep', nome: 'Escore de Wells TEP', desc: 'Probabilidade de tromboembolismo pulmonar' },
    { id: 'cha2ds2-vasc', nome: 'CHA₂DS₂-VASc', desc: 'Risco de AVC isquêmico na fibrilação atrial' },
    { id: 'has-bled', nome: 'Escore HAS-BLED', desc: 'Risco de sangramento maior em anticoagulação' },
    { id: 'child-pugh', nome: 'Escore de Child-Pugh', desc: 'Estratificação de cirrose e reserva funcional hepática' },
    { id: 'risco-cv', nome: 'Risco Cardiovascular APS', desc: 'Estratificação de risco global para dislipidemia e HAS' }
  ];

  const resultados = [];

  // 1. Calculadoras
  for (const calc of catalogoCalculadoras) {
    if (!termo || normalizarTexto(calc.nome).includes(termo) || normalizarTexto(calc.desc).includes(termo)) {
      resultados.push({
        tipo: 'Calculadora',
        titulo: calc.nome,
        sub: calc.desc,
        acao: () => {
          ativarAba('calculadoras');
          appState.calculadoras?.ativarSubAba(calc.id);
        }
      });
    }
  }

  // 2. Fármacos do Bulário
  for (const med of BULARIO) {
    const alvo = normalizarTexto(`${med.nome} ${med.concentracao} ${med.categoria} ${med.posologiaAdulto}`);
    if (termo && alvo.includes(termo)) {
      resultados.push({
        tipo: 'Fármaco',
        titulo: `${med.nome} ${med.concentracao}`,
        sub: `${med.forma} • ${med.posologiaAdulto.slice(0, 75)}...`,
        acao: () => {
          ativarAba('bulario');
          const searchInput = document.getElementById('bulario-search');
          if (searchInput) {
            searchInput.value = med.nome;
            appState.buscaBulario = med.nome;
            renderBulario();
          }
        }
      });
      if (resultados.length >= 18) break;
    }
  }

  // 3. Protocolos de Doenças
  for (const doenca of DOENCAS) {
    const alvo = normalizarTexto(`${doenca.titulo} ${doenca.categoria} ${doenca.ciap2.join(' ')} ${doenca.cid10.join(' ')}`);
    if (termo && alvo.includes(termo)) {
      resultados.push({
        tipo: 'Doença / Esquema',
        titulo: doenca.titulo,
        sub: `CIAP-2: ${doenca.ciap2.join(', ')} | CID-10: ${doenca.cid10.join(', ')}`,
        acao: () => {
          ativarAba('protocolos');
          const searchInput = document.getElementById('doenca-search');
          if (searchInput) {
            searchInput.value = doenca.titulo;
            appState.buscaDoenca = doenca.titulo;
            renderDoencas();
          }
        }
      });
      if (resultados.length >= 24) break;
    }
  }

  // 4. Modo Estudo
  if (!termo || 'flashcards quiz estudo'.includes(termo)) {
    resultados.push({
      tipo: 'Modo Estudo',
      titulo: 'Flashcards & Quiz Clínico',
      sub: 'Cartões 3D com repetição ativa e casos de beira-leito',
      acao: () => ativarAba('estudo')
    });
  }

  if (!resultados.length) {
    container.innerHTML = `<div class="card" style="text-align:center; padding:1.5rem; color:var(--text-muted);">Nenhum resultado encontrado para "${escapeHtml(termoBruto)}".</div>`;
    return;
  }

  container.innerHTML = resultados
    .map(
      (r, idx) => `
      <button type="button" class="spotlight-item ${idx === 0 ? 'is-selected' : ''}" data-spotlight-idx="${idx}">
        <div class="spotlight-item-main">
          <span class="spotlight-item-title">${escapeHtml(r.titulo)}</span>
          <span class="spotlight-item-sub">${escapeHtml(r.sub)}</span>
        </div>
        <span class="spotlight-item-badge">${escapeHtml(r.tipo)}</span>
      </button>
    `
    )
    .join('');

  appState.spotlightItems = resultados;

  container.querySelectorAll('.spotlight-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.spotlightIdx, 10);
      const item = appState.spotlightItems[idx];
      if (item?.acao) {
        item.acao();
        document.getElementById('modal-busca-global')?.classList.add('hidden');
      }
    });
  });
}

/* ======================================================================
   PRESCRITOR & BULÁRIO & DOENÇAS
   ====================================================================== */
function criarInstanciaPrescritor() {
  const Cls = PrescritorMod.PrescritorEsus || PrescritorMod.default;
  const rxContainer = document.getElementById('rx-root');

  if (typeof Cls === 'function') {
    return new Cls(rxContainer, {
      bulario: BULARIO,
      onChange: atualizarBadgePrescritor
    });
  }
  return Cls || null;
}

function atualizarBadgePrescritor(auditoria) {
  const badge = document.querySelector('#rx-count-badge, [data-rx-count]');
  const riskDot = document.getElementById('rx-risk-dot');
  if (!appState.prescritor) return;

  const total =
    typeof appState.prescritor.getTotalItens === 'function'
      ? appState.prescritor.getTotalItens()
      : Array.isArray(appState.prescritor.itens)
      ? appState.prescritor.itens.length
      : 0;

  if (badge) badge.textContent = String(total);

  if (riskDot) {
    const estado =
      auditoria ||
      (typeof appState.prescritor.getEstadoAuditoria === 'function'
        ? appState.prescritor.getEstadoAuditoria()
        : null);
    const temRisco = Boolean(
      estado?.resumo &&
      (estado.resumo.contraindicadas > 0 || estado.resumo.graves > 0)
    );
    riskDot.classList.toggle('hidden', !temRisco);
  }
}

export function adicionarAoPrescritor(medicamentoId, opcoes = {}) {
  const med = BULARIO_MAP.get(medicamentoId);
  if (!med) {
    mostrarToast(`Medicamento "${medicamentoId}" não encontrado no bulário.`);
    return;
  }

  if (appState.prescritor) {
    if (typeof appState.prescritor.adicionarMedicamento === 'function') {
      appState.prescritor.adicionarMedicamento(med, opcoes);
    } else if (typeof appState.prescritor.addItem === 'function') {
      appState.prescritor.addItem(med, opcoes);
    }
  }

  atualizarBadgePrescritor();
  const labelOrigem = opcoes.origem ? ` (${opcoes.origem})` : '';
  mostrarToast(`Adicionado à prescrição: ${med.nome} ${med.concentracao}${labelOrigem}`);
}

export function adicionarEsquemaCompletoAoPrescritor(doencaId, grupoEsquema) {
  const doenca = DOENCAS.find((d) => d.id === doencaId);
  if (!doenca) return;

  const itensGrupo = doenca.esquemasFarmacologicos.filter(
    (e) => e.grupoEsquema === grupoEsquema
  );
  if (!itensGrupo.length) return;

  let adicionados = 0;
  for (const esq of itensGrupo) {
    const med = BULARIO_MAP.get(esq.medicamentoId);
    if (!med) continue;
    if (appState.prescritor) {
      const opts = {
        posologiaCustom: esq.posologia || '',
        duracaoCustom: esq.duracao || '',
        origem: `${doenca.titulo} • ${grupoEsquema}`
      };
      if (typeof appState.prescritor.adicionarMedicamento === 'function') {
        appState.prescritor.adicionarMedicamento(med, opts);
      } else if (typeof appState.prescritor.addItem === 'function') {
        appState.prescritor.addItem(med, opts);
      }
    }
    adicionados += 1;
  }

  atualizarBadgePrescritor();
  mostrarToast(
    `${adicionados} medicamento(s) do esquema "${grupoEsquema}" adicionados à prescrição.`
  );
}

function ativarAba(nomeAba) {
  appState.abaAtiva = nomeAba;

  document.querySelectorAll('[data-tab], [data-target]').forEach((btn) => {
    const alvo = btn.dataset.tab || btn.dataset.target;
    const selecionado = alvo === nomeAba;
    btn.classList.toggle('active', selecionado);
    btn.classList.toggle('is-active', selecionado);
    btn.setAttribute('aria-selected', selecionado ? 'true' : 'false');
  });

  document.querySelectorAll('.tab-panel, [data-panel]').forEach((panel) => {
    const idLimpo = (panel.dataset.panel || panel.id || '')
      .replace(/^tab-/, '')
      .replace(/^panel-/, '');
    const ativo = idLimpo === nomeAba;
    panel.classList.toggle('hidden', !ativo);
    panel.classList.toggle('active', ativo);
    panel.classList.toggle('is-active', ativo);
  });

  if (nomeAba === 'prescricao' && appState.prescritor?.render) {
    appState.prescritor.render();
  }
}

function renderBadgesMedicamento(med) {
  const badges = [];
  if (med.categoria) badges.push(`<span class="ubs-badge ubs-badge--cat">${escapeHtml(med.categoria)}</span>`);
  if (med.remumeN) badges.push(`<span class="ubs-badge ubs-badge--remume">REMUME #${med.remumeN}</span>`);
  if (med.farmaciaPopular) badges.push(`<span class="ubs-badge ubs-badge--fp">Farmácia Popular</span>`);
  if (med.portaria344) badges.push(`<span class="ubs-badge ubs-badge--344">Portaria 344/98</span>`);
  return badges.join('');
}

function renderBulario() {
  const listEl = document.getElementById('bulario-list');
  const countEl = document.getElementById('bulario-count');
  if (!listEl) return;

  const termo = normalizarTexto(appState.buscaBulario);
  const filtrados = BULARIO.filter((med) => {
    if (appState.categoriaBulario && med.categoria !== appState.categoriaBulario) return false;
    if (appState.filtroEspecialBulario === 'remume' && !med.remumeN) return false;
    if (appState.filtroEspecialBulario === '344' && !med.portaria344) return false;
    if (appState.filtroEspecialBulario === 'fp' && !med.farmaciaPopular) return false;
    if (appState.filtroEspecialBulario === 'antibiotico' && !med.antimicrobiano) return false;

    if (!termo) return true;
    const alvo = normalizarTexto(
      `${med.nome} ${med.ativo} ${med.concentracao} ${med.categoria} ${med.indicacoes || ''} ${med.posologiaAdulto}`
    );
    return termo.split(' ').every((p) => alvo.includes(p));
  });

  if (countEl) countEl.textContent = `${filtrados.length} apresentação(ões) no bulário`;

  if (!filtrados.length) {
    listEl.innerHTML = `<div class="card">Nenhum medicamento encontrado no bulário para este filtro.</div>`;
    return;
  }

  listEl.innerHTML = filtrados
    .map((med) => {
      const outrasFormulacoes = (med.formulacoes || []).filter((f) => f.medicamentoId !== med.id);
      const formulacoesHtml = outrasFormulacoes.length
        ? `<div class="med-formulacoes" style="margin-top:0.4rem; font-size:0.8rem; color:var(--text-muted);"><strong>Outras apresentações:</strong> ${outrasFormulacoes
            .map((f) => `${escapeHtml(f.concentracao)} (${escapeHtml(f.forma)})`)
            .join(' • ')}</div>`
        : '';

      return `
        <article class="card med-card" data-med-id="${escapeHtml(med.id)}">
          <div class="med-card__header">
            <div>
              <div class="med-card__badges">${renderBadgesMedicamento(med)}</div>
              <h3 class="med-card__title" style="margin:0.2rem 0; font-size:1.05rem; color:var(--primary);">${escapeHtml(med.nome)} ${escapeHtml(med.concentracao)}</h3>
              <p class="med-card__sub" style="margin:0; font-size:0.82rem; color:var(--text-muted);">${escapeHtml(med.forma)} • Via ${escapeHtml(String(med.via || '').replace(/^uso\s+/i, '').trim())} • ${escapeHtml(med.lista)}</p>
            </div>
            <div class="med-card__acoes" style="display:flex; gap:0.4rem; margin-top:0.6rem;">
              <button class="btn btn--sm btn--primary" type="button" data-add-med="${escapeHtml(med.id)}">
                + Prescrever
              </button>
              <button class="btn btn--sm btn--outline" type="button" data-fx-abrir="${escapeHtml(chaveDoNome(med.nome) || '')}" title="Doenças, listas, interações e monitorização deste remédio">
                🔁 Farmacoterapia
              </button>
            </div>
          </div>
          ${formulacoesHtml}
          <div class="med-card__body" style="margin-top:0.75rem; font-size:0.84rem; line-height:1.45;">
            <p><strong>Posologia Adulto:</strong> ${escapeHtml(med.posologiaAdulto)}</p>
            ${med.posologiaPediatrica ? `<p><strong>Pediatria:</strong> ${escapeHtml(med.posologiaPediatrica)}</p>` : ''}
            ${med.ajusteRenal ? `<p><strong>Ajuste Renal:</strong> ${escapeHtml(med.ajusteRenal)}</p>` : ''}
            <p><strong>Contraindicações:</strong> ${escapeHtml(med.contraindicacoes.join('; '))}</p>
          </div>
        </article>
      `;
    })
    .join('');
}

function agruparEsquemasPorLinha(esquemas = []) {
  const grupos = new Map();
  for (const esq of esquemas) {
    const chave = esq.grupoEsquema || '1ª Linha (Preferencial)';
    if (!grupos.has(chave)) grupos.set(chave, []);
    grupos.get(chave).push(esq);
  }
  return grupos;
}

function renderDoencas() {
  const listEl = document.getElementById('doencas-list');
  const countEl = document.getElementById('doencas-count');
  if (!listEl) return;

  const termo = normalizarTexto(appState.buscaDoenca);
  const filtradas = DOENCAS.filter((d) => {
    if (appState.categoriaDoenca && d.categoria !== appState.categoriaDoenca) return false;
    if (!termo) return true;
    const medsNomes = d.esquemasFarmacologicos
      .map((e) => BULARIO_MAP.get(e.medicamentoId)?.nome || e.medicamentoId)
      .join(' ');
    const alvo = normalizarTexto(`${d.titulo} ${d.categoria} ${d.ciap2.join(' ')} ${d.cid10.join(' ')} ${medsNomes}`);
    return termo.split(' ').every((p) => alvo.includes(p));
  });

  if (countEl) countEl.textContent = `${filtradas.length} protocolo(s) clínico(s)`;

  if (!filtradas.length) {
    listEl.innerHTML = `<div class="card">Nenhum protocolo encontrado para a busca.</div>`;
    return;
  }

  listEl.innerHTML = filtradas
    .map((doenca) => {
      const grupos = agruparEsquemasPorLinha(doenca.esquemasFarmacologicos);

      const esquemasHtml = [...grupos.entries()]
        .map(([nomeGrupo, itens]) => {
          const itensHtml = itens
            .map((esq) => {
              const med = BULARIO_MAP.get(esq.medicamentoId);
              const tituloMed = med ? `${med.nome} ${med.concentracao} (${med.forma})` : esq.medicamentoId;
              return `
                <div class="rx-scheme-item" style="display:flex; justify-content:space-between; align-items:center; gap:0.6rem; padding:0.4rem 0; border-bottom:1px solid var(--border);">
                  <div>
                    <strong>${escapeHtml(tituloMed)}</strong>
                    <div style="font-size:0.8rem; color:var(--text-muted);">${escapeHtml(esq.posologia)} ${esq.duracao ? `• <em>${escapeHtml(esq.duracao)}</em>` : ''}</div>
                  </div>
                  <button class="btn btn--sm btn--primary" type="button" data-add-med="${escapeHtml(esq.medicamentoId)}" data-origem="${escapeHtml(`${doenca.titulo} • ${nomeGrupo}`)}">
                    + Prescrever
                  </button>
                </div>
              `;
            })
            .join('');

          return `
            <div class="rx-scheme-group" style="margin-top:0.65rem;">
              <span style="font-weight:700; font-size:0.86rem; color:var(--primary);">${escapeHtml(nomeGrupo)}</span>
              <div>${itensHtml}</div>
            </div>
          `;
        })
        .join('');

      return `
        <article class="card doenca-card" data-doenca-id="${escapeHtml(doenca.id)}">
          <div class="doenca-card__header">
            <div>
              <span class="ubs-badge ubs-badge--cat">${escapeHtml(doenca.categoria)}</span>
              <span class="ubs-badge ubs-badge--code">CIAP-2: ${escapeHtml(doenca.ciap2.join(', '))}</span>
              <span class="ubs-badge ubs-badge--code">CID-10: ${escapeHtml(doenca.cid10.join(', '))}</span>
              <h3 style="margin:0.3rem 0; font-size:1.1rem; color:var(--primary);">${escapeHtml(doenca.titulo)}</h3>
            </div>
          </div>
          <div style="margin-top:0.6rem;">${esquemasHtml}</div>
        </article>
      `;
    })
    .join('');
}

function popularFiltrosCategorias() {
  const selCatBulario = document.getElementById('bulario-categoria');
  if (selCatBulario) {
    const cats = [...new Set(BULARIO.map((m) => m.categoria).filter(Boolean))].sort();
    selCatBulario.innerHTML =
      `<option value="">Todas as classes (${BULARIO.length})</option>` +
      cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  }

  const selCatDoenca = document.getElementById('doenca-categoria');
  if (selCatDoenca) {
    const cats = [...new Set(DOENCAS.map((d) => d.categoria).filter(Boolean))].sort();
    selCatDoenca.innerHTML =
      `<option value="">Todas as áreas (${DOENCAS.length})</option>` +
      cats.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
  }
}

function bindEventosGlobais() {
  document.addEventListener('click', (event) => {
    const tabBtn = event.target.closest('[data-tab], [data-target]');
    if (tabBtn) {
      const alvo = tabBtn.dataset.tab || tabBtn.dataset.target;
      if (alvo) ativarAba(alvo);
      return;
    }

    const addMedBtn = event.target.closest('[data-add-med]');
    if (addMedBtn) {
      adicionarAoPrescritor(addMedBtn.dataset.addMed, {
        origem: addMedBtn.dataset.origem || ''
      });
      return;
    }

    const addEsqBtn = event.target.closest('[data-add-esquema-doenca]');
    if (addEsqBtn) {
      adicionarEsquemaCompletoAoPrescritor(
        addEsqBtn.dataset.addEsquemaDoenca,
        addEsqBtn.dataset.addEsquemaGrupo
      );
    }
  });

  document.getElementById('bulario-search')?.addEventListener('input', (e) => {
    appState.buscaBulario = e.target.value;
    renderBulario();
  });

  document.getElementById('bulario-categoria')?.addEventListener('change', (e) => {
    appState.categoriaBulario = e.target.value;
    renderBulario();
  });

  document.getElementById('bulario-filtro-especial')?.addEventListener('change', (e) => {
    appState.filtroEspecialBulario = e.target.value;
    renderBulario();
  });

  document.getElementById('doenca-search')?.addEventListener('input', (e) => {
    appState.buscaDoenca = e.target.value;
    renderDoencas();
  });

  document.getElementById('doenca-categoria')?.addEventListener('change', (e) => {
    appState.categoriaDoenca = e.target.value;
    renderDoencas();
  });
}

function init() {
  initTheme();
  initPwa();
  initSpotlight();

  appState.prescritor = criarInstanciaPrescritor();

  const calcContainer = document.getElementById('calculadoras-root');
  if (calcContainer) {
    appState.calculadoras = new CalculadorasUbs(calcContainer, {
      prescritor: appState.prescritor,
      onNavigateTab: (tabId) => {
        const destino = tabId === 'prescritor' ? 'prescricao' : tabId;
        ativarAba(destino);
        mostrarToast('Item enviado para a prescrição.');
      }
    });
  }

  const docContainer = document.getElementById('documentos-root');
  if (docContainer) {
    appState.documentos = new ModelosDocumentos(docContainer);
  }

  const soapContainer = document.getElementById('soap-root');
  if (soapContainer) {
    appState.soap = new GuiaEvolucao(soapContainer);
  }

  const farmacoRoot = document.getElementById('farmaco-root');
  if (farmacoRoot) {
    appState.farmaco = new Farmacoterapia(farmacoRoot, { onToast: mostrarToast });
  }

  const estudoRoot = document.getElementById('estudo-root');
  if (estudoRoot) {
    appState.estudo = new ModoEstudo(estudoRoot, {
      onToast: mostrarToast,
      onNavigateTab: (tabId) => ativarAba(tabId)
    });
  }

  try {
    const indice = obterIndice();
    const contas = {
      protocolos: DOENCAS.length,
      bulario: BULARIO.length,
      farmacos: indice.entidades.size,
      doencas: indice.condicoes.filter((c) => c.comp).length,
      calculadoras: 9
    };
    document.querySelectorAll('[data-conta]').forEach((el) => {
      if (contas[el.dataset.conta] !== undefined) el.textContent = contas[el.dataset.conta];
    });
  } catch {
    /* contadores opcionais */
  }

  document.addEventListener('click', (ev) => {
    const alvo = ev.target.closest('[data-ir-aba]');
    if (alvo) document.querySelector(`.tab-btn[data-tab="${alvo.dataset.irAba}"]`)?.click();

    const alvoCalc = ev.target.closest('[data-ir-calc]');
    if (alvoCalc && appState.calculadoras) {
      ativarAba('calculadoras');
      appState.calculadoras.ativarSubAba(alvoCalc.dataset.irCalc);
    }
  });

  popularFiltrosCategorias();
  bindEventosGlobais();
  renderBulario();
  renderDoencas();

  const listasRoot = document.getElementById('listas-oficiais-root');
  if (listasRoot) {
    ListasOficiais.initListasOficiais(listasRoot);
  }

  atualizarBadgePrescritor();

  // Tratamento de hash inicial (deep linking PWA shortcuts)
  if (window.location.hash) {
    const hashAba = window.location.hash.replace(/^#/, '');
    if (['farmaco', 'protocolos', 'bulario', 'listas', 'prescricao', 'calculadoras', 'documentos', 'soap', 'estudo'].includes(hashAba)) {
      ativarAba(hashAba);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}