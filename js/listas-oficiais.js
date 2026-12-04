/**
 * js/listas-oficiais.js
 * Módulo de Consulta Unificada às Listas Oficiais SUS (Schema v2.4 - Fase 3)
 * Consome data/catalogo-mestre.js cruzando:
 *   - REMUME Tubarão/SC
 *   - RENAME 2024
 *   - REME / CEAF-SC (Componente Especializado / Alto Custo + PCDT + CID-10)
 *   - Bulário Clínico UBS (prescrição direta no e-SUS PEC)
 */

import {
  CATALOGO_MESTRE,
  CATALOGO_MESTRE_META,
  CATALOGO_POR_ID,
  buscarNoCatalogoMestre
} from '../data/catalogo-mestre.js';

const PAGE_SIZE = 50;

const state = {
  container: null,
  onAddToRx: null,
  termo: '',
  fonte: 'todos', // 'todos' | 'remume' | 'rename' | 'ceaf' | 'bulario' | 'fp' | '344'
  componente: '',
  cid: '',
  limite: PAGE_SIZE,
  resultadosAtuais: []
};

function escapeHtml(texto = '') {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function copiarTextoSimples(texto) {
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(texto).catch(() => {});
  } else {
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
  }
}

function notificarCopia(botao, labelOriginal) {
  if (!botao) return;
  botao.textContent = '✓ Copiado p/ e-SUS';
  botao.disabled = true;
  setTimeout(() => {
    botao.textContent = labelOriginal;
    botao.disabled = false;
  }, 1800);
}

function obterComponentesDisponiveis() {
  const set = new Set();
  for (const item of CATALOGO_MESTRE) {
    for (const comp of item.componentesSus || []) {
      if (comp) set.add(comp);
    }
  }
  return [...set].sort((a, b) => a.localeCompare(b, 'pt-BR'));
}

function calcularResumoContadores() {
  const totais = CATALOGO_MESTRE_META?.totais;
  if (totais && typeof totais.ativosUnificados === 'number') {
    return totais;
  }
  return {
    ativosUnificados: CATALOGO_MESTRE.length,
    naRemumeTubarao: CATALOGO_MESTRE.filter((i) => i.disponibilidade?.ubsMunicipal).length,
    naRename2024: CATALOGO_MESTRE.filter((i) => i.disponibilidade?.rename2024).length,
    noCeafSc: CATALOGO_MESTRE.filter((i) => i.disponibilidade?.ceafAltoCusto).length,
    noBularioClinico: CATALOGO_MESTRE.filter((i) => i.disponibilidade?.noBularioClinico).length,
    farmaciaPopular: CATALOGO_MESTRE.filter((i) => i.farmaciaPopular).length,
    portaria344: CATALOGO_MESTRE.filter((i) => i.portaria344).length
  };
}

function renderBadgesItem(item) {
  const badges = [];

  if (item.disponibilidade?.ubsMunicipal) {
    const nums = (item.remume || [])
      .map((r) => (r.n ? `#${r.n}` : null))
      .filter(Boolean)
      .join(', ');
    badges.push(
      `<span class="ubs-badge ubs-badge--remume">REMUME Tubarão${nums ? ` (${escapeHtml(nums)})` : ''}</span>`
    );
  }

  if (item.disponibilidade?.rename2024) {
    badges.push(`<span class="ubs-badge ubs-badge--cat">RENAME 2024</span>`);
  }

  if (item.disponibilidade?.ceafAltoCusto) {
    badges.push(`<span class="ubs-badge ubs-badge--ceaf">CEAF / Alto Custo SC</span>`);
  }

  if (item.farmaciaPopular) {
    badges.push(`<span class="ubs-badge ubs-badge--fp">Farmácia Popular</span>`);
  }

  if (item.portaria344) {
    badges.push(`<span class="ubs-badge ubs-badge--344">Portaria 344/98</span>`);
  }

  if (item.aware) {
    const cls =
      item.aware === 'Access'
        ? 'ubs-badge--aware-access'
        : item.aware === 'Watch'
          ? 'ubs-badge--aware-watch'
          : 'ubs-badge--aware-reserve';
    badges.push(`<span class="ubs-badge ${cls}">AWaRe: ${escapeHtml(item.aware)}</span>`);
  }

  for (const comp of item.componentesSus || []) {
    badges.push(`<span class="ubs-badge ubs-badge--code">${escapeHtml(comp)}</span>`);
  }

  return badges.join('');
}

function renderSecoesFontes(item) {
  const blocos = [];

  if (item.remume && item.remume.length > 0) {
    const linhas = item.remume
      .map((r) => {
        const statusCls =
          String(r.status || '')
            .toLowerCase()
            .includes('falta') ||
          String(r.status || '')
            .toLowerCase()
            .includes('indispon')
            ? 'sus-status--alert'
            : 'sus-status--ok';
        return `
          <li>
            <strong>${r.n ? `#${r.n} — ` : ''}${escapeHtml(r.descricao)}</strong>
            <span class="sus-status ${statusCls}">${escapeHtml(r.status || 'Padronizado')}</span>
          </li>
        `;
      })
      .join('');
    blocos.push(`
      <div class="sus-source-block">
        <div class="sus-source-block__title">REMUME Municipal (Tubarão/SC)</div>
        <ul class="sus-source-block__list">${linhas}</ul>
      </div>
    `);
  }

  if (item.rename && item.rename.length > 0) {
    const linhas = item.rename
      .map(
        (r) => `
          <li>
            <span>${escapeHtml(r.dcb)}${r.apresentacao ? ` — <em>${escapeHtml(r.apresentacao)}</em>` : ''}</span>
            ${r.componente ? `<span class="sus-tag-comp">${escapeHtml(r.componente)}</span>` : ''}
          </li>
        `
      )
      .join('');
    blocos.push(`
      <div class="sus-source-block">
        <div class="sus-source-block__title">RENAME 2024 (Ministério da Saúde)</div>
        <ul class="sus-source-block__list">${linhas}</ul>
      </div>
    `);
  }

  if (item.ceaf && item.ceaf.length > 0) {
    const linhas = item.ceaf
      .map((c) => {
        const cidsHtml = (c.cids || [])
          .map(
            (cid) =>
              `<button type="button" class="sus-cid-chip" data-filter-cid="${escapeHtml(cid)}" title="Filtrar medicamentos para CID-10 ${escapeHtml(cid)}">${escapeHtml(cid)}</button>`
          )
          .join(' ');
        return `
          <li>
            <div>
              <strong>${c.id ? `[${escapeHtml(c.id)}] ` : ''}${escapeHtml(c.descricao)}</strong>
              ${c.pcdt ? `<div class="sus-pcdt-label">PCDT: ${escapeHtml(c.pcdt)}</div>` : ''}
              ${cidsHtml ? `<div class="sus-cid-row">CID-10 autorizados: ${cidsHtml}</div>` : ''}
            </div>
            <span class="sus-status sus-status--ceaf">${escapeHtml(c.status || 'CEAF/SC')}</span>
          </li>
        `;
      })
      .join('');
    blocos.push(`
      <div class="sus-source-block sus-source-block--ceaf">
        <div class="sus-source-block__title">REME / CEAF-SC (Componente Especializado — LME)</div>
        <ul class="sus-source-block__list">${linhas}</ul>
      </div>
    `);
  }

  return blocos.join('');
}

function renderAcoesPrescricao(item) {
  if (item.bulario && item.bulario.length > 0) {
    const botoes = item.bulario
      .map((b) => {
        const label =
          item.bulario.length > 1
            ? `+ Prescrever ${b.concentracao} (${b.forma})`
            : `+ Prescrever e-SUS (${b.concentracao})`;
        const origem = item.disponibilidade?.ubsMunicipal
          ? `REMUME Tubarão${b.remumeN ? ` #${b.remumeN}` : ''}`
          : item.disponibilidade?.ceafAltoCusto
            ? 'CEAF/SC'
            : 'RENAME 2024';

        return `
          <button
            type="button"
            class="btn btn--sm btn--primary"
            data-official-add-rx="${escapeHtml(b.medicamentoId)}"
            data-official-origem="${escapeHtml(origem)}"
          >
            ${escapeHtml(label)}
          </button>
        `;
      })
      .join('');

    return `<div class="sus-card__actions">${botoes}</div>`;
  }

  const textoCopiar =
    item.remume?.[0]?.descricao ||
    (item.rename?.[0]
      ? `${item.rename[0].dcb} ${item.rename[0].apresentacao}`.trim()
      : item.ceaf?.[0]?.descricao || item.nomeExibicao);

  const dicaAcesso = item.disponibilidade?.ceafAltoCusto
    ? 'Solicitação via LME + PCDT (Farmácia de Alto Custo / CEAF)'
    : item.disponibilidade?.ubsMunicipal
      ? 'Padronizado na REMUME (sem ficha posológica no bulário)'
      : 'Consta na RENAME 2024 (referência SUS)';

  return `
    <div class="sus-card__actions sus-card__actions--ref">
      <span class="sus-ref-hint">${escapeHtml(dicaAcesso)}</span>
      <button
        type="button"
        class="btn btn--sm btn--outline"
        data-official-copy="${escapeHtml(textoCopiar)}"
      >
        Copiar DCB p/ e-SUS
      </button>
    </div>
  `;
}

function renderCardCatalogo(item) {
  const atcInfo =
    item.atc?.codigo || item.atc?.grupo
      ? `<p class="sus-card__atc">ATC: <strong>${escapeHtml(item.atc.codigo || '—')}</strong>${item.atc.grupo ? ` • ${escapeHtml(item.atc.grupo)}` : ''}</p>`
      : '';

  return `
    <article class="card sus-card" data-catalogo-id="${escapeHtml(item.id)}">
      <div class="sus-card__header">
        <div class="sus-card__title-wrap">
          <div class="sus-card__badges">${renderBadgesItem(item)}</div>
          <h3 class="sus-card__title">${escapeHtml(item.nomeExibicao)}</h3>
          ${atcInfo}
        </div>
        ${renderAcoesPrescricao(item)}
      </div>
      <div class="sus-card__sources">
        ${renderSecoesFontes(item)}
      </div>
    </article>
  `;
}

export function filtrarListasOficiais(termo = state.termo, filtros = {}) {
  return buscarNoCatalogoMestre(termo, {
    fonte: filtros.fonte ?? state.fonte,
    componente: filtros.componente ?? state.componente,
    cid: filtros.cid ?? state.cid
  });
}

export function renderOfficialResults() {
  if (!state.container) return;

  const listEl = state.container.querySelector('#listas-oficiais-list');
  const countEl = state.container.querySelector('#listas-oficiais-count');
  const moreWrapEl = state.container.querySelector('#listas-oficiais-more-wrap');
  if (!listEl) return;

  const resultados = filtrarListasOficiais();
  state.resultadosAtuais = resultados;

  if (countEl) {
    const exibidos = Math.min(resultados.length, state.limite);
    countEl.textContent = `Exibindo ${exibidos} de ${resultados.length} princípio(s) ativo(s) unificado(s)`;
  }

  state.container.querySelectorAll('[data-official-fonte]').forEach((btn) => {
    const ativo = btn.dataset.officialFonte === state.fonte;
    btn.classList.toggle('active', ativo);
    btn.classList.toggle('is-active', ativo);
    btn.setAttribute('aria-pressed', ativo ? 'true' : 'false');
  });

  if (!resultados.length) {
    listEl.innerHTML = `
      <div class="card">
        Nenhum medicamento encontrado nas listas oficiais SUS para os filtros selecionados.
      </div>
    `;
    if (moreWrapEl) moreWrapEl.innerHTML = '';
    return;
  }

  const fatia = resultados.slice(0, state.limite);
  listEl.innerHTML = fatia.map(renderCardCatalogo).join('');

  if (moreWrapEl) {
    const restantes = resultados.length - fatia.length;
    moreWrapEl.innerHTML =
      restantes > 0
        ? `<button type="button" class="btn btn--outline" data-official-more>
             Carregar mais (${Math.min(PAGE_SIZE, restantes)} de ${restantes} restantes)
           </button>`
        : '';
  }
}

export function renderOfficialShell(container, options = {}) {
  if (!container) return;
  state.container = container;
  if (typeof options.onAddToRx === 'function') {
    state.onAddToRx = options.onAddToRx;
  }

  const totais = calcularResumoContadores();
  const componentes = obterComponentesDisponiveis();

  const filtrosFonte = [
    { id: 'todos', label: `Todos (${totais.ativosUnificados})` },
    { id: 'remume', label: `REMUME Tubarão (${totais.naRemumeTubarao})` },
    { id: 'rename', label: `RENAME 2024 (${totais.naRename2024})` },
    { id: 'ceaf', label: `CEAF / Alto Custo (${totais.noCeafSc})` },
    { id: 'bulario', label: `No Bulário (${totais.noBularioClinico})` },
    { id: 'fp', label: `Farmácia Popular (${totais.farmaciaPopular})` },
    { id: '344', label: `Portaria 344/98 (${totais.portaria344})` }
  ];

  container.innerHTML = `
    <div class="sus-shell">
      <div class="card sus-controls">
        <div class="sus-controls__top">
          <div>
            <h2 class="sus-controls__title">Catálogo Unificado SUS — Tubarão/SC, RENAME 2024 & CEAF/SC</h2>
            <p class="sus-controls__sub">
              Consulta cruzada por princípio ativo, número REMUME (#1–162), código ATC, PCDT ou CID-10.
            </p>
          </div>
          <div id="listas-oficiais-count" class="sus-controls__count"></div>
        </div>

        <div class="sus-pills" role="group" aria-label="Filtrar por lista oficial">
          ${filtrosFonte
            .map(
              (f) => `
                <button
                  type="button"
                  class="sus-pill ${state.fonte === f.id ? 'active is-active' : ''}"
                  data-official-fonte="${escapeHtml(f.id)}"
                  aria-pressed="${state.fonte === f.id ? 'true' : 'false'}"
                >
                  ${escapeHtml(f.label)}
                </button>
              `
            )
            .join('')}
        </div>

        <div class="sus-inputs-grid">
          <input
            type="search"
            id="official-search-input"
            class="input"
            placeholder="Buscar fármaco, DCB, REMUME #42, ATC (ex: C09AA02) ou PCDT..."
            value="${escapeHtml(state.termo)}"
          />

          <select id="official-componente-select" class="input" aria-label="Filtrar por componente SUS">
            <option value="">Todos os componentes SUS</option>
            ${componentes
              .map(
                (c) =>
                  `<option value="${escapeHtml(c)}" ${state.componente === c ? 'selected' : ''}>${escapeHtml(c)}</option>`
              )
              .join('')}
          </select>

          <div class="sus-cid-filter-wrap">
            <input
              type="text"
              id="official-cid-input"
              class="input"
              placeholder="CID-10 CEAF (ex: E11, J45, G40)"
              value="${escapeHtml(state.cid)}"
            />
            <button type="button" class="btn btn--sm btn--outline" data-official-clear title="Limpar filtros">
              Limpar
            </button>
          </div>
        </div>
      </div>

      <div id="listas-oficiais-list" class="sus-results-list"></div>
      <div id="listas-oficiais-more-wrap" class="sus-more-wrap"></div>
    </div>
  `;

  bindEventosShell(container);
  renderOfficialResults();
}

function bindEventosShell(container) {
  if (container.dataset.officialBound === '1') return;
  container.dataset.officialBound = '1';

  container.addEventListener('input', (e) => {
    if (e.target.id === 'official-search-input') {
      state.termo = e.target.value;
      state.limite = PAGE_SIZE;
      renderOfficialResults();
    } else if (e.target.id === 'official-cid-input') {
      state.cid = e.target.value;
      state.limite = PAGE_SIZE;
      renderOfficialResults();
    }
  });

  container.addEventListener('change', (e) => {
    if (e.target.id === 'official-componente-select') {
      state.componente = e.target.value;
      state.limite = PAGE_SIZE;
      renderOfficialResults();
    }
  });

  container.addEventListener('click', (e) => {
    const fonteBtn = e.target.closest('[data-official-fonte]');
    if (fonteBtn) {
      state.fonte = fonteBtn.dataset.officialFonte || 'todos';
      state.limite = PAGE_SIZE;
      renderOfficialResults();
      return;
    }

    const cidChip = e.target.closest('[data-filter-cid]');
    if (cidChip) {
      const cidVal = cidChip.dataset.filterCid || '';
      state.cid = cidVal;
      state.fonte = 'ceaf';
      state.limite = PAGE_SIZE;
      const cidInput = container.querySelector('#official-cid-input');
      if (cidInput) cidInput.value = cidVal;
      renderOfficialResults();
      return;
    }

    const clearBtn = e.target.closest('[data-official-clear]');
    if (clearBtn) {
      state.termo = '';
      state.fonte = 'todos';
      state.componente = '';
      state.cid = '';
      state.limite = PAGE_SIZE;
      const sInput = container.querySelector('#official-search-input');
      const cSelect = container.querySelector('#official-componente-select');
      const cidInput = container.querySelector('#official-cid-input');
      if (sInput) sInput.value = '';
      if (cSelect) cSelect.value = '';
      if (cidInput) cidInput.value = '';
      renderOfficialResults();
      return;
    }

    const moreBtn = e.target.closest('[data-official-more]');
    if (moreBtn) {
      state.limite += PAGE_SIZE;
      renderOfficialResults();
      return;
    }

    const addRxBtn = e.target.closest('[data-official-add-rx]');
    if (addRxBtn) {
      const medId = addRxBtn.dataset.officialAddRx;
      const fonte = addRxBtn.dataset.officialOrigem || 'Listas Oficiais SUS';
      if (typeof state.onAddToRx === 'function') {
        state.onAddToRx({ id: medId, fonte });
      }
      return;
    }

    const copyBtn = e.target.closest('[data-official-copy]');
    if (copyBtn) {
      const texto = copyBtn.dataset.officialCopy || '';
      const labelOriginal = copyBtn.textContent.trim();
      copiarTextoSimples(texto);
      notificarCopia(copyBtn, labelOriginal);
    }
  });
}

export function initListasOficiais(container, options = {}) {
  renderOfficialShell(container, options);
}

export { CATALOGO_MESTRE, CATALOGO_MESTRE_META, CATALOGO_POR_ID };