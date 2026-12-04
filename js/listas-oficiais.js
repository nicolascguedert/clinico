// ============================================================================
// MÓDULO CONTROLADOR — LISTAS OFICIAIS DO SUS (5ª ABA)
// Integra: REMUME Tubarão/SC (162) + REME CEAF/SC (296) + RENAME 2024 (748)
// ============================================================================
import { REMUME_TUBARAO } from '../data/remume-tubarao.js';
import { REME_CEAF_SC } from '../data/reme-ceaf-sc.js';
import { RENAME_2024 } from '../data/rename-2024.js';

let activeOfficialSource = 'remume'; // 'remume' | 'reme' | 'rename'
let activeSubFilter = 'ALL';

function normalizeText(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function initListasOficiais() {
  const container = document.getElementById('view-listas');
  if (!container) return;

  renderOfficialShell(container);
  renderOfficialResults();
}

function renderOfficialShell(container) {
  const totalRemume = REMUME_TUBARAO.length;
  const totalReme = REME_CEAF_SC.length;
  const totalRename = RENAME_2024.length;

  container.innerHTML = `
    <div class="bg-white rounded-2xl p-5 border border-slate-200 card-shadow space-y-4">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div>
          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-teal-100 text-teal-800">
            Elencos Oficiais • Municipal • Estadual • Federal
          </span>
          <h2 class="text-xl font-black text-slate-900 mt-1">
            Bases Oficiais Integradas: REMUME Tubarão + REME CEAF/SC + RENAME 2024
          </h2>
          <p class="text-xs text-slate-600 mt-0.5">
            Consulte disponibilidade na Farmácia Básica de Tubarão (25/11/2026), códigos CID-10 e PCDTs do Alto Custo SC (Nov/2026) ou classificação ATC da RENAME 2024.
          </p>
        </div>

        <!-- Seletor das 3 Bases Oficiais -->
        <div class="flex flex-wrap gap-2 shrink-0">
          <button data-src="remume" class="official-src-btn px-3.5 py-2 rounded-xl text-xs font-extrabold bg-slate-900 text-white shadow transition">
            🏥 REMUME Tubarão (${totalRemume})
          </button>
          <button data-src="reme" class="official-src-btn px-3.5 py-2 rounded-xl text-xs font-extrabold bg-slate-100 text-slate-700 hover:bg-slate-200 transition">
            🏛️ REME CEAF/SC (${totalReme})
          </button>
          <button data-src="rename" class="official-src-btn px-3.5 py-2 rounded-xl text-xs font-extrabold bg-slate-100 text-slate-700 hover:bg-slate-200 transition">
            🇧🇷 RENAME 2024 (${totalRename})
          </button>
        </div>
      </div>

      <!-- Barra de Busca & Subfiltros Dinâmicos -->
      <div class="flex flex-col md:flex-row gap-3">
        <div class="relative flex-1">
          <input id="officialSearchInput" type="search"
            placeholder="Buscar por fármaco, CID-10 (ex: E11, I50, M05, G40), PCDT, código ATC ou nº do item..."
            class="w-full pl-4 pr-4 py-2.5 rounded-xl bg-slate-50 border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white transition" />
        </div>
        <div id="officialSubFilters" class="flex items-center gap-1.5 overflow-x-auto no-scrollbar"></div>
      </div>

      <!-- Contagem & Legenda -->
      <div class="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 pt-1">
        <span id="officialCountBadge" class="font-bold text-slate-700"></span>
        <span>Clique em <strong>+ e-SUS</strong> para enviar o item direto para a prescrição.</span>
      </div>
    </div>

    <!-- Tabela / Cards de Resultados -->
    <div id="officialResultsContainer" class="space-y-2.5 mt-4"></div>
  `;

  // Listeners dos botões de fonte
  container.querySelectorAll('.official-src-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeOfficialSource = btn.dataset.src;
      activeSubFilter = 'ALL';
      container.querySelectorAll('.official-src-btn').forEach(b => {
        const isActive = b.dataset.src === activeOfficialSource;
        b.className = isActive
          ? 'official-src-btn px-3.5 py-2 rounded-xl text-xs font-extrabold bg-slate-900 text-white shadow transition'
          : 'official-src-btn px-3.5 py-2 rounded-xl text-xs font-extrabold bg-slate-100 text-slate-700 hover:bg-slate-200 transition';
      });
      renderSubFilters();
      renderOfficialResults();
    });
  });

  const searchInput = document.getElementById('officialSearchInput');
  if (searchInput) {
    searchInput.addEventListener('input', renderOfficialResults);
  }

  renderSubFilters();
}

function renderSubFilters() {
  const bar = document.getElementById('officialSubFilters');
  if (!bar) return;

  let pills = [];
  if (activeOfficialSource === 'remume') {
    pills = [
      { id: 'ALL', label: 'Todos (162)' },
      { id: 'DISPONIVEL', label: '✅ Disponíveis' },
      { id: 'NOVO', label: '🆕 Novos 2026 (20)' },
      { id: 'FALTA', label: '🚨 Em Falta (11)' },
      { id: 'BAIXO', label: '⚠️ Estoque Baixo (3)' },
      { id: 'FP', label: '💊 Farmácia Popular (26)' },
      { id: 'CONTROLADO', label: '🔒 Controlados 344/98 (32)' }
    ];
  } else if (activeOfficialSource === 'reme') {
    pills = [
      { id: 'ALL', label: 'Todos CEAF/SC (296)' },
      { id: 'DISPONIVEL', label: '✅ Ativos' },
      { id: 'INDISPONIVEL', label: '⛔ Indisponíveis / Suspensos' }
    ];
  } else {
    pills = [
      { id: 'ALL', label: 'Todos RENAME' },
      { id: 'Básico', label: '🟢 Básico (CBAF)' },
      { id: 'Estratégico', label: '🟠 Estratégico (CESAF)' },
      { id: 'Especializado', label: '🔵 Especializado (CEAF)' },
      { id: 'Insumos', label: '⚪ Insumos' }
    ];
  }

  bar.innerHTML = pills.map(p => `
    <button data-sub="${p.id}" class="official-sub-pill px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition ${
      activeSubFilter === p.id
        ? 'bg-teal-600 text-white shadow-sm'
        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
    }">${p.label}</button>
  `).join('');

  bar.querySelectorAll('.official-sub-pill').forEach(btn => {
    btn.addEventListener('click', () => {
      activeSubFilter = btn.dataset.sub;
      renderSubFilters();
      renderOfficialResults();
    });
  });
}

function renderOfficialResults() {
  const container = document.getElementById('officialResultsContainer');
  const badge = document.getElementById('officialCountBadge');
  const q = normalizeText(document.getElementById('officialSearchInput')?.value || '');
  if (!container) return;

  if (activeOfficialSource === 'remume') {
    const filtered = REMUME_TUBARAO.filter(item => {
      if (activeSubFilter === 'DISPONIVEL' && item.s !== 'DISPONIVEL' && item.s !== 'NOVO') return false;
      if (activeSubFilter === 'NOVO' && item.s !== 'NOVO') return false;
      if (activeSubFilter === 'FALTA' && item.s !== 'FALTA') return false;
      if (activeSubFilter === 'BAIXO' && item.s !== 'BAIXO') return false;
      if (activeSubFilter === 'FP' && !item.fp) return false;
      if (activeSubFilter === 'CONTROLADO' && !item.c) return false;
      if (!q) return true;
      return normalizeText(`${item.n} ${item.d}`).includes(q);
    });

    if (badge) badge.textContent = `Exibindo ${filtered.length} de ${REMUME_TUBARAO.length} itens da REMUME Tubarão/SC`;
    container.innerHTML = filtered.map(item => renderRemumeRow(item)).join('');
  } else if (activeOfficialSource === 'reme') {
    const filtered = REME_CEAF_SC.filter(item => {
      if (activeSubFilter === 'DISPONIVEL' && item.s !== 'DISPONIVEL') return false;
      if (activeSubFilter === 'INDISPONIVEL' && item.s === 'DISPONIVEL') return false;
      if (!q) return true;
      const hay = normalizeText(`${item.d} ${item.c.join(' ')} ${item.p}`);
      return hay.includes(q);
    });

    if (badge) badge.textContent = `Exibindo ${filtered.length} de ${REME_CEAF_SC.length} apresentações do CEAF/SC (Nov/2026)`;
    container.innerHTML = filtered.slice(0, 150).map(item => renderRemeRow(item)).join('') +
      (filtered.length > 150 ? `<div class="p-3 text-center text-xs text-slate-500 bg-white rounded-xl border border-slate-200">Mostrando os primeiros 150 resultados. Refine a busca por fármaco ou CID-10 para filtrar os ${filtered.length} itens.</div>` : '');
  } else {
    const filtered = RENAME_2024.filter(item => {
      if (activeSubFilter !== 'ALL' && !item.c.includes(activeSubFilter)) return false;
      if (!q) return true;
      const hay = normalizeText(`${item.d} ${item.f} ${item.a} ${item.g} ${item.c}`);
      return hay.includes(q);
    });

    if (badge) badge.textContent = `Exibindo ${filtered.length} de ${RENAME_2024.length} apresentações da RENAME 2024`;
    container.innerHTML = filtered.slice(0, 150).map(item => renderRenameRow(item)).join('') +
      (filtered.length > 150 ? `<div class="p-3 text-center text-xs text-slate-500 bg-white rounded-xl border border-slate-200">Mostrando os primeiros 150 resultados. Digite o princípio ativo ou código ATC para filtrar os ${filtered.length} itens.</div>` : '');
  }

  // Bind + e-SUS buttons
  container.querySelectorAll('.add-official-rx-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const drugLabel = btn.dataset.drug;
      if (typeof window.addCustomRxToEsus === 'function') {
        window.addCustomRxToEsus(drugLabel);
      } else {
        navigator.clipboard?.writeText(drugLabel);
        alert(`Copiado para e-SUS PEC:\n${drugLabel}`);
      }
    });
  });
}

function renderRemumeRow(item) {
  const statusMap = {
    DISPONIVEL: '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800">✅ DISPONÍVEL</span>',
    NOVO: '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-sky-100 text-sky-800">🆕 NOVO 2026</span>',
    FALTA: '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800">🚨 EM FALTA</span>',
    BAIXO: '<span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">⚠️ ESTOQUE BAIXO</span>'
  };

  return `
    <div class="bg-white rounded-xl p-3.5 border border-slate-200/90 hover:border-teal-400 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div class="min-w-0 space-y-1">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="text-[11px] font-black px-2 py-0.5 rounded-md bg-slate-100 text-slate-700">#${item.n}</span>
          ${statusMap[item.s] || ''}
          ${item.fp ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">💊 Farmácia Popular</span>' : ''}
          ${item.c ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-100 text-purple-800">🔒 Portaria 344/98</span>' : ''}
          ${item.pr ? '<span class="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">📋 Conforme Protocolo</span>' : ''}
        </div>
        <div class="text-sm font-bold text-slate-900">${item.d}</div>
      </div>
      <button data-drug="${item.d.replace(/"/g, '&quot;')}" class="add-official-rx-btn self-start sm:self-center shrink-0 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold transition">
        + e-SUS
      </button>
    </div>
  `;
}

function renderRemeRow(item) {
  const isUnavailable = item.s !== 'DISPONIVEL';
  const cidsHtml = (item.c || []).slice(0, 12).map(cid =>
    `<span class="px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">${cid}</span>`
  ).join(' ');
  const extraCids = (item.c || []).length > 12 ? `<span class="text-[10px] text-slate-400">+${item.c.length - 12} CIDs</span>` : '';

  return `
    <div class="bg-white rounded-xl p-3.5 border ${isUnavailable ? 'border-rose-200 bg-rose-50/30' : 'border-slate-200/90'} hover:border-indigo-400 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="min-w-0 space-y-1.5">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${isUnavailable ? 'bg-rose-100 text-rose-800' : 'bg-indigo-100 text-indigo-800'}">
            ${isUnavailable ? '⛔ ' + item.s : '🏛️ CEAF / LME Estadual'}
          </span>
          <span class="text-xs font-extrabold text-teal-800">${item.p}</span>
        </div>
        <div class="text-sm font-bold text-slate-900">${item.d}</div>
        <div class="flex flex-wrap items-center gap-1 pt-0.5">
          <span class="text-[10px] font-bold text-slate-500 mr-1">CID-10:</span>
          ${cidsHtml} ${extraCids}
        </div>
      </div>
      <button data-drug="${item.d.replace(/"/g, '&quot;')} (Solicitação via LME - CEAF/SC)" class="add-official-rx-btn self-start sm:self-center shrink-0 px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold transition">
        + LME / e-SUS
      </button>
    </div>
  `;
}

function renderRenameRow(item) {
  const compColors = {
    'Básico': 'bg-emerald-100 text-emerald-800',
    'Estratégico': 'bg-amber-100 text-amber-800',
    'Especializado': 'bg-sky-100 text-sky-800'
  };
  const badgeClass = compColors[item.c] || 'bg-slate-100 text-slate-800';

  return `
    <div class="bg-white rounded-xl p-3.5 border border-slate-200/90 hover:border-teal-400 transition flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
      <div class="min-w-0 space-y-1">
        <div class="flex flex-wrap items-center gap-1.5">
          <span class="px-2 py-0.5 rounded-full text-[10px] font-extrabold ${badgeClass}">${item.c}</span>
          <span class="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">ATC: ${item.a}</span>
          <span class="text-[11px] text-slate-500 truncate">${item.g}</span>
        </div>
        <div class="text-sm font-bold text-slate-900">${item.d} <span class="font-normal text-slate-600">— ${item.f}</span></div>
      </div>
      <button data-drug="${(item.d + ' ' + item.f).replace(/"/g, '&quot;')}" class="add-official-rx-btn self-start sm:self-center shrink-0 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-extrabold transition">
        + e-SUS
      </button>
    </div>
  `;
}
