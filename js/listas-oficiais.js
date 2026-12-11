/**
 * js/listas-oficiais.js
 * Aba "Listas": consulta aos elencos oficiais, proveniência e governança (v2.1.0 - Sessão 23)
 *
 * - RENAME 2024 (nacional) é a lista de referência regulatória.
 * - REMUME municipal (Tubarão/SC) e REME-CEAF/SC (alto custo estadual) são elencos com pactuação específica.
 * - Distinção estrita entre padronização oficial e estoque físico na unidade.
 * - Painel de Metadados e Proveniência Documental auditável sem estilos inline.
 * - Ação rápida "+ Prescrever" integrada ao Prescritor e-SUS PEC.
 */

import { obterIndice, norm } from './farmaco-index.js';
import { GuiasSus } from './guias-sus.js';
import {
  FONTES_OFICIAIS,
  NOTA_ADVERTENCIA_ESTOQUE,
  SIGNIFICADO_STATUS_REGULATORIO
} from '../data/metadados-listas.js';

const PAGINA = 80;

function esc(t = '') {
  return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function copiarTextoSeguro(texto) {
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

function debounce(fn, ms = 150) {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

/** Componente da RENAME de uma linha: basico | estrategico | especializado | insumos */
function componenteDe(linha) {
  const c = norm(linha.c || '');
  if (c.includes('insumo')) return 'insumos';
  if (c.includes('estrateg')) return 'estrategico';
  if (c.includes('especializ')) return 'especializado';
  if (c.includes('basico')) return 'basico';
  return '';
}

const ROTULO_COMPONENTE = {
  basico: 'Básico (CBAF)',
  estrategico: 'Estratégico (CESAF)',
  especializado: 'Especializado (CEAF)',
  insumos: 'Insumos'
};

const FONTES = [
  { id: 'todos', rotulo: 'Todos os Princípios Ativos', testa: () => true },
  { id: 'rename', rotulo: 'RENAME 2024 (Nacional)', testa: (e) => e.rename.length > 0 },
  { id: 'remume', rotulo: 'REMUME (Tubarão/SC)', testa: (e) => e.remume.length > 0 },
  { id: 'ceaf', rotulo: 'CEAF / Alto Custo (SC)', testa: (e) => e.ceaf.length > 0 },
  { id: 'fp', rotulo: 'Farmácia Popular', testa: (e) => e.remume.some((r) => r.fp) },
  { id: 'c344', rotulo: 'Portaria 344/98 (Controlados)', testa: (e) => e.remume.some((r) => r.c) },
  { id: 'ficha', rotulo: 'Com Monografia no App', testa: (e) => e.bulario.length > 0 },
  { id: 'fito', rotulo: 'Fitoterápicos RENAME', testa: (e) => e.tipo === 'fitoterapico' }
];

export function initListasOficiais(container, opcoes = {}) {
  if (!container) return;
  const onToast = typeof opcoes.onToast === 'function' ? opcoes.onToast : () => {};
  const onAddPrescricao = typeof opcoes.onAddPrescricao === 'function' ? opcoes.onAddPrescricao : null;
  const I = obterIndice();

  const lista = [...I.entidades.values()]
    .map((e) => {
      const componentes = new Set(e.rename.map(componenteDe).filter(Boolean));
      const hay = norm(
        [
          e.nome,
          e.rename.map((r) => `${r.d} ${r.f || ''} ${r.a || ''} ${r.g || ''}`).join(' '),
          e.remume.map((r) => r.d).join(' '),
          e.ceaf.map((r) => `${r.d} ${r.p || ''} ${(r.c || []).join(' ')}`).join(' '),
          e.bulario.map((b) => b.classe).join(' '),
          e.fitoterapico ? `${e.fitoterapico.cientifico} ${e.fitoterapico.indicacao}` : ''
        ].join(' ')
      );
      return { e, componentes, hay };
    })
    .sort((a, b) => a.e.nome.localeCompare(b.e.nome, 'pt-BR'));

  const estado = {
    vista: 'catalogo',
    fonte: 'rename',
    componente: '',
    busca: '',
    limite: PAGINA,
    painelFontesAberto: false
  };

  const contagem = (f) => lista.filter((x) => f.testa(x.e)).length;

  function filtrar() {
    const fonte = FONTES.find((f) => f.id === estado.fonte) || FONTES[0];
    const termos = norm(estado.busca).trim().split(/\s+/).filter(Boolean);
    return lista.filter((x) => {
      if (!fonte.testa(x.e)) return false;
      if (estado.componente && !x.componentes.has(estado.componente)) return false;
      return termos.every((t) => x.hay.includes(t));
    });
  }

  function renderStatusTagRemume(status = '') {
    const st = String(status).toUpperCase().trim();
    if (st === 'FALTA') {
      return `<span class="fx-tag fx-tag--danger" title="${esc(SIGNIFICADO_STATUS_REGULATORIO.FALTA.significado)}">Snapshot: Em Falta</span>`;
    }
    if (st === 'BAIXO') {
      return `<span class="fx-tag fx-tag--warn" title="${esc(SIGNIFICADO_STATUS_REGULATORIO.BAIXO.significado)}">Snapshot: Baixo Estoque</span>`;
    }
    if (st === 'NOVO') {
      return `<span class="fx-tag fx-tag--info" title="${esc(SIGNIFICADO_STATUS_REGULATORIO.NOVO.significado)}">Padronizado: Novo</span>`;
    }
    return `<span class="fx-tag fx-tag--ok" title="${esc(SIGNIFICADO_STATUS_REGULATORIO.DISPONIVEL.significado)}">Padronizado Ativo</span>`;
  }

  function renderStatusTagCeaf(status = '') {
    const st = String(status).toUpperCase().trim();
    if (st === 'INDISPONIVEL') {
      return `<span class="fx-tag fx-tag--danger" title="${esc(SIGNIFICADO_STATUS_REGULATORIO.INDISPONIVEL.significado)}">Indisponível no CEAF</span>`;
    }
    if (st === 'SUSPENSO') {
      return `<span class="fx-tag fx-tag--danger" title="${esc(SIGNIFICADO_STATUS_REGULATORIO.SUSPENSO.significado)}">Suspenso no CEAF</span>`;
    }
    return `<span class="fx-tag fx-tag--ok" title="${esc(SIGNIFICADO_STATUS_REGULATORIO.DISPONIVEL.significado)}">Padronizado no CEAF</span>`;
  }

  function htmlApresentacoes(e) {
    const rem = e.remume
      .map(
        (r) =>
          `<li><span class="ls-num">REMUME #${r.n}</span> ${esc(r.d)} ${renderStatusTagRemume(r.s)}${
            r.fp ? ' <span class="fx-tag fx-tag--fp">Farm. Popular</span>' : ''
          }${r.c ? ' <span class="fx-tag fx-tag--c344">Portaria 344/98</span>' : ''}</li>`
      )
      .join('');

    const ren = e.rename
      .map(
        (r) =>
          `<li>${esc(r.d)}${r.f ? ` — ${esc(r.f)}` : ''} <span class="fx-tag fx-tag--rename">${esc(
            ROTULO_COMPONENTE[componenteDe(r)] || r.c || 'Nacional'
          )}</span>${
            r.a && r.a !== 'NC' ? ` <span class="fx-mono" title="Classificação Anatômica Terapêutica Química">ATC ${esc(r.a)}</span>` : ''
          }</li>`
      )
      .join('');

    const ceaf = e.ceaf
      .map(
        (r) => `<li>${esc(r.d)} ${renderStatusTagCeaf(r.s)}
          ${r.p ? `<div class="fx-sub"><strong>PCDT Associado:</strong> ${esc(r.p)}</div>` : ''}
          ${
            r.c?.length
              ? `<div class="fx-cids"><strong>CIDs Habilitados:</strong> ${r.c
                  .slice(0, 16)
                  .map((c) => `<span class="fx-mono">${esc(c)}</span>`)
                  .join(' ')}${r.c.length > 16 ? ` <small>+${r.c.length - 16} outros</small>` : ''}</div>`
              : ''
          }</li>`
      )
      .join('');

    return `
      ${ren ? `<h5>RENAME 2024 (Esfera Federal)</h5><ul class="ls-ul">${ren}</ul>` : ''}
      ${rem ? `<h5>REMUME Tubarão/SC (Esfera Municipal)</h5><ul class="ls-ul">${rem}</ul>` : ''}
      ${ceaf ? `<h5>Componente Especializado CEAF/SC (Esfera Estadual — Alto Custo)</h5><ul class="ls-ul">${ceaf}</ul>` : ''}
      ${e.fitoterapico ? `<h5>Fitoterápico Padronizado</h5><p class="fx-sub"><em>${esc(e.fitoterapico.cientifico)}</em> — ${esc(e.fitoterapico.formas)}. ${esc(e.fitoterapico.indicacao)}.</p>` : ''}`;
  }

  function htmlCard(x) {
    const e = x.e;
    const tags = [];
    for (const c of ['basico', 'estrategico', 'especializado', 'insumos']) {
      if (x.componentes.has(c)) tags.push(`<span class="fx-tag fx-tag--rename">${ROTULO_COMPONENTE[c]}</span>`);
    }
    if (e.remume.length) tags.push('<span class="fx-tag fx-tag--remume">REMUME</span>');
    if (e.remume.some((r) => r.fp)) tags.push('<span class="fx-tag fx-tag--fp">Farmácia Popular</span>');
    if (e.remume.some((r) => r.c)) tags.push('<span class="fx-tag fx-tag--c344">Portaria 344</span>');
    if (e.ceaf.length) tags.push('<span class="fx-tag fx-tag--ceaf">CEAF Estadual</span>');
    if (e.tipo === 'fitoterapico') tags.push('<span class="fx-tag fx-tag--fito">Fitoterápico</span>');
    if (e.bulario.length) tags.push('<span class="fx-tag fx-tag--ficha">Bula no App</span>');
    const total = e.rename.length + e.remume.length + e.ceaf.length;
    const medIdPreferencial = e.bulario[0]?.id || e.chave;

    return `
      <article class="ls-card">
        <div class="ls-card__topo">
          <div class="ls-card__nome">
            <h4>${esc(e.nome)}</h4>
            <div class="fx-tags">${tags.join('')}</div>
          </div>
          <div class="ls-card__acoes">
            ${
              onAddPrescricao
                ? `<button type="button" class="btn btn--sm btn--primary" data-ls-prescrever="${esc(medIdPreferencial)}">+ Prescrever</button>`
                : ''
            }
            <button type="button" class="btn btn--sm btn--outline" data-fx-abrir="${esc(e.chave)}">Ficha e Doenças</button>
            <button type="button" class="btn btn--sm" data-ls-copiar="${esc(e.nome)}">Copiar DCB</button>
          </div>
        </div>
        ${total || e.fitoterapico ? `<details class="ls-det"><summary>Apresentações e Esferas de Acesso (${total || 1})</summary>${htmlApresentacoes(e)}</details>` : ''}
      </article>`;
  }

  function renderPainelFontesHtml() {
    if (!estado.painelFontesAberto) return '';

    const { rename_2024, remume_tubarao, reme_ceaf_sc } = FONTES_OFICIAIS;

    return `
<div class="card ls-gov-card">
  <div class="ls-gov-card__head">
    <h3>📋 Governança e Proveniência das Listas Oficiais</h3>
    <button type="button" class="btn btn--sm btn--outline" data-ls-toggle-fontes>Fechar Painel</button>
  </div>
  <p class="ls-gov-card__sub">
    As listas integradas ao Guia Clínico refletem normas administrativas e pactuações tripartite publicadas em diários oficiais.
  </p>

  <div class="ls-gov-grid">
    <!-- RENAME -->
    <div class="ls-gov-item">
      <strong class="ls-gov-item__title">${esc(rename_2024.titulo)}</strong>
      <div class="ls-gov-item__row"><strong>Órgão:</strong> ${esc(rename_2024.orgao)}</div>
      <div class="ls-gov-item__row"><strong>Norma:</strong> ${esc(rename_2024.atoNormativo)}</div>
      <div class="ls-gov-item__row"><strong>Publicação:</strong> ${esc(rename_2024.dataPublicacao)} • <strong>Conferência:</strong> ${esc(rename_2024.dataUltimaConferencia)}</div>
      <div class="ls-gov-item__meta"><strong>Integridade:</strong> <code>${esc(rename_2024.hashOriginal.slice(0, 26))}…</code></div>
      <div class="ls-gov-item__link"><a href="${esc(rename_2024.urlOficial)}" target="_blank" rel="noopener noreferrer">Abrir Portal do Ministério da Saúde ↗</a></div>
    </div>

    <!-- REMUME -->
    <div class="ls-gov-item">
      <strong class="ls-gov-item__title">${esc(remume_tubarao.titulo)}</strong>
      <div class="ls-gov-item__row"><strong>Órgão:</strong> ${esc(remume_tubarao.orgao)}</div>
      <div class="ls-gov-item__row"><strong>Norma:</strong> ${esc(remume_tubarao.atoNormativo)}</div>
      <div class="ls-gov-item__row"><strong>Snapshot:</strong> ${esc(remume_tubarao.dataPublicacao)} • <strong>Conferência:</strong> ${esc(remume_tubarao.dataUltimaConferencia)}</div>
      <div class="ls-gov-item__row"><strong>Composição:</strong> 130 Gerais + 32 Controlados (Portaria 344/98)</div>
      <div class="ls-gov-item__link"><a href="${esc(remume_tubarao.urlOficial)}" target="_blank" rel="noopener noreferrer">Abrir Portal SMS Tubarão ↗</a></div>
    </div>

    <!-- CEAF/SC -->
    <div class="ls-gov-item">
      <strong class="ls-gov-item__title">${esc(reme_ceaf_sc.titulo)}</strong>
      <div class="ls-gov-item__row"><strong>Órgão:</strong> ${esc(reme_ceaf_sc.orgao)}</div>
      <div class="ls-gov-item__row"><strong>Norma:</strong> ${esc(reme_ceaf_sc.atoNormativo)}</div>
      <div class="ls-gov-item__row"><strong>Acesso:</strong> Exige abertura de processo administrativo (LME + PCDT)</div>
      <div class="ls-gov-item__meta"><em>Distinta da RESME estadual geral: rol de alto custo de SC.</em></div>
      <div class="ls-gov-item__link"><a href="${esc(reme_ceaf_sc.urlOficial)}" target="_blank" rel="noopener noreferrer">Abrir Portal SES/SC - DIAF ↗</a></div>
    </div>
  </div>
</div>`;
  }

  function renderResultados() {
    const alvo = container.querySelector('#ls-resultados');
    const info = container.querySelector('#ls-info');
    if (!alvo) return;
    const todos = filtrar();
    const visiveis = todos.slice(0, estado.limite);
    info.textContent = `${todos.length} princípio(s) ativo(s)${todos.length > visiveis.length ? ` — mostrando ${visiveis.length}` : ''}`;

    let letraAtual = '';
    const partes = [];
    for (const x of visiveis) {
      const letra = norm(x.e.nome).charAt(0).toUpperCase() || '#';
      if (letra !== letraAtual) {
        letraAtual = letra;
        partes.push(`<h3 class="ls-letra" id="ls-letra-${letra}">${letra}</h3>`);
      }
      partes.push(htmlCard(x));
    }
    if (todos.length > visiveis.length) {
      partes.push(`<button type="button" class="btn ls-mais" data-ls-mais>Mostrar mais (${todos.length - visiveis.length})</button>`);
    }
    if (!todos.length) {
      partes.push('<p class="fx-vazio">Nenhum princípio ativo encontrado. Tente pesquisar por DCB, código ATC (ex.: C09AA02), CID-10 (ex.: E11) ou nome do PCDT.</p>');
    }
    alvo.innerHTML = partes.join('');
  }

  function renderCatalogo() {
    const comps = estado.fonte === 'rename' || estado.fonte === 'todos' ? ['basico', 'estrategico', 'especializado', 'insumos'] : [];
    container.querySelector('#ls-corpo').innerHTML = `
      <!-- BANNER DE AVISO LEGAL SOBRE ESTOQUE FÍSICO VS PADRONIZAÇÃO -->
      <div class="ls-banner-legal" role="note">
        <strong>⚠️ ${esc(NOTA_ADVERTENCIA_ESTOQUE)}</strong>
      </div>

      <div class="ls-gov-toolbar">
        <button type="button" class="btn btn--sm btn--outline" data-ls-toggle-fontes>
          ℹ️ Ver Portarias, Hashes e Proveniência Oficial das Listas
        </button>
      </div>

      <div id="ls-painel-fontes">${renderPainelFontesHtml()}</div>

      <div class="ls-filtros">
        <div class="fx-filtros">
          ${FONTES.map((f) => `<button type="button" class="fx-filtro ${estado.fonte === f.id ? 'is-active' : ''}" data-ls-fonte="${f.id}">${esc(f.rotulo)} <small>${contagem(f)}</small></button>`).join('')}
        </div>
        ${
          comps.length
            ? `<div class="fx-filtros ls-comp"><span class="ls-comp__rot">Componente RENAME:</span>
                <button type="button" class="fx-filtro ${estado.componente === '' ? 'is-active' : ''}" data-ls-comp="">Todos</button>
                ${comps.map((c) => `<button type="button" class="fx-filtro ${estado.componente === c ? 'is-active' : ''}" data-ls-comp="${c}">${ROTULO_COMPONENTE[c]}</button>`).join('')}</div>`
            : ''
        }
        <div class="fx-busca ls-busca">
          <input id="ls-busca" type="search" class="input-search" autocomplete="off" placeholder="Buscar por DCB, classe, código ATC (C09AA02), CID-10 (E11) ou PCDT…" value="${esc(estado.busca)}" />
        </div>
        <p id="ls-info" class="fx-contagem"></p>
      </div>
      <div id="ls-resultados"></div>`;
    renderResultados();
  }

  function render() {
    container.innerHTML = `
      <div class="ls">
        <header class="fx-hero ls-hero">
          <div class="fx-hero__texto">
            <h2>Listas Oficiais do SUS</h2>
            <p>Consulta auditável às relações oficiais com proveniência documentada: RENAME 2024 (Federal), REMUME Tubarão/SC (Municipal) e REME-CEAF/SC (Estadual de Alto Custo).</p>
          </div>
          <div class="fx-modos" role="tablist">
            <button type="button" role="tab" aria-selected="${estado.vista === 'catalogo'}" class="fx-modo ${estado.vista === 'catalogo' ? 'is-active' : ''}" data-ls-vista="catalogo"><span class="fx-modo__txt"><strong>Catálogo de Padronização</strong><small>${lista.length} princípios ativos</small></span></button>
            <button type="button" role="tab" aria-selected="${estado.vista === 'guias'}" class="fx-modo ${estado.vista === 'guias' ? 'is-active' : ''}" data-ls-vista="guias"><span class="fx-modo__txt"><strong>Guias de Leitura</strong><small>RENAME e CEAF/SC</small></span></button>
          </div>
        </header>
        <div id="ls-corpo"></div>
      </div>`;
    if (estado.vista === 'catalogo') renderCatalogo();
    else {
      const corpo = container.querySelector('#ls-corpo');
      corpo.innerHTML = '<div id="ls-guias"></div>';
      new GuiasSus(corpo.querySelector('#ls-guias'));
    }
  }

  container.addEventListener('click', (ev) => {
    const t = ev.target;
    if (t.closest('[data-ls-toggle-fontes]')) {
      estado.painelFontesAberto = !estado.painelFontesAberto;
      const painel = container.querySelector('#ls-painel-fontes');
      if (painel) painel.innerHTML = renderPainelFontesHtml();
      return;
    }
    const vista = t.closest('[data-ls-vista]');
    if (vista) {
      estado.vista = vista.dataset.lsVista;
      render();
      return;
    }
    const fonte = t.closest('[data-ls-fonte]');
    if (fonte) {
      estado.fonte = fonte.dataset.lsFonte;
      if (!(estado.fonte === 'rename' || estado.fonte === 'todos')) estado.componente = '';
      estado.limite = PAGINA;
      renderCatalogo();
      return;
    }
    const comp = t.closest('[data-ls-comp]');
    if (comp) {
      estado.componente = comp.dataset.lsComp;
      estado.limite = PAGINA;
      renderCatalogo();
      return;
    }
    if (t.closest('[data-ls-mais]')) {
      estado.limite += PAGINA;
      renderResultados();
      return;
    }
    const prescBtn = t.closest('[data-ls-prescrever]');
    if (prescBtn && onAddPrescricao) {
      onAddPrescricao(prescBtn.dataset.lsPrescrever, { origem: 'Listas Oficiais SUS' });
      return;
    }
    const copiar = t.closest('[data-ls-copiar]');
    if (copiar) {
      const nome = copiar.dataset.lsCopiar;
      copiarTextoSeguro(nome).then(() => {
        copiar.textContent = '✓ Copiado';
        onToast(`DCB "${nome}" copiada.`);
        setTimeout(() => (copiar.textContent = 'Copiar DCB'), 1500);
      });
    }
  });

  container.addEventListener(
    'input',
    debounce((ev) => {
      if (ev.target.id === 'ls-busca') {
        estado.busca = ev.target.value;
        estado.limite = PAGINA;
        renderResultados();
      }
    })
  );

  render();
}