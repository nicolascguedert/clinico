/**
 * js/listas-oficiais.js
 * Aba "Listas": consulta aos elencos oficiais, UMA entrada por princípio ativo.
 *
 *  - RENAME 2024 (nacional) é a lista de referência.
 *  - REMUME municipal (exemplo: Tubarão/SC) e CEAF/SC (alto custo estadual) são listas locais, opcionais.
 *  - Sub-vista "Guias de leitura": RENAME (CBAF, CESAF, fitoterápicos...) e CEAF/SC.
 */

import { obterIndice, norm } from './farmaco-index.js';
import { GuiasSus } from './guias-sus.js';

const PAGINA = 80;

function esc(t = '') {
  return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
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
  { id: 'todos', rotulo: 'Todos', testa: () => true },
  { id: 'rename', rotulo: 'RENAME 2024 (nacional)', testa: (e) => e.rename.length > 0 },
  { id: 'remume', rotulo: 'REMUME municipal (ex.: Tubarão/SC)', testa: (e) => e.remume.length > 0 },
  { id: 'ceaf', rotulo: 'CEAF / Alto custo (SC)', testa: (e) => e.ceaf.length > 0 },
  { id: 'fp', rotulo: 'Farmácia Popular', testa: (e) => e.remume.some((r) => r.fp) },
  { id: 'c344', rotulo: 'Portaria 344/98', testa: (e) => e.remume.some((r) => r.c) },
  { id: 'ficha', rotulo: 'Com bula no app', testa: (e) => e.bulario.length > 0 },
  { id: 'fito', rotulo: 'Fitoterápicos', testa: (e) => e.tipo === 'fitoterapico' }
];

export function initListasOficiais(container) {
  if (!container) return;
  const I = obterIndice();

  // pré-computa um texto de busca por entidade (rápido na digitação)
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

  const estado = { vista: 'catalogo', fonte: 'rename', componente: '', busca: '', limite: PAGINA };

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

  function htmlApresentacoes(e) {
    const rem = e.remume
      .map((r) => `<li><span class="ls-num">REMUME #${r.n}</span> ${esc(r.d)}${r.fp ? ' <span class="fx-tag fx-tag--fp">Farm. Popular</span>' : ''}${r.c ? ' <span class="fx-tag fx-tag--c344">344/98</span>' : ''}${r.s === 'FALTA' ? ' <span class="fx-tag fx-tag--danger">em falta</span>' : ''}</li>`)
      .join('');
    const ren = e.rename
      .map((r) => `<li>${esc(r.d)}${r.f ? ` — ${esc(r.f)}` : ''} <span class="fx-tag fx-tag--rename">${esc(ROTULO_COMPONENTE[componenteDe(r)] || r.c || '')}</span>${r.a && r.a !== 'NC' ? ` <span class="fx-mono">ATC ${esc(r.a)}</span>` : ''}</li>`)
      .join('');
    const ceaf = e.ceaf
      .map(
        (r) => `<li>${esc(r.d)} <span class="fx-tag ${r.s === 'DISPONIVEL' ? 'fx-tag--ok' : 'fx-tag--danger'}">${esc(r.s || '')}</span>
          ${r.p ? `<div class="fx-sub">PCDT: ${esc(r.p)}</div>` : ''}
          ${r.c?.length ? `<div class="fx-cids">${r.c.slice(0, 16).map((c) => `<span class="fx-mono">${esc(c)}</span>`).join(' ')}${r.c.length > 16 ? ` <small>+${r.c.length - 16}</small>` : ''}</div>` : ''}</li>`
      )
      .join('');
    return `
      ${ren ? `<h5>RENAME 2024</h5><ul class="ls-ul">${ren}</ul>` : ''}
      ${rem ? `<h5>REMUME municipal</h5><ul class="ls-ul">${rem}</ul>` : ''}
      ${ceaf ? `<h5>CEAF / Alto custo (SC)</h5><ul class="ls-ul">${ceaf}</ul>` : ''}
      ${e.fitoterapico ? `<h5>Fitoterápico</h5><p class="fx-sub"><em>${esc(e.fitoterapico.cientifico)}</em> — ${esc(e.fitoterapico.formas)}. ${esc(e.fitoterapico.indicacao)}.</p>` : ''}`;
  }

  function htmlCard(x) {
    const e = x.e;
    const tags = [];
    for (const c of ['basico', 'estrategico', 'especializado', 'insumos']) if (x.componentes.has(c)) tags.push(`<span class="fx-tag fx-tag--rename">${ROTULO_COMPONENTE[c]}</span>`);
    if (e.remume.length) tags.push('<span class="fx-tag fx-tag--remume">REMUME</span>');
    if (e.remume.some((r) => r.fp)) tags.push('<span class="fx-tag fx-tag--fp">Farmácia Popular</span>');
    if (e.remume.some((r) => r.c)) tags.push('<span class="fx-tag fx-tag--c344">Portaria 344</span>');
    if (e.ceaf.length) tags.push('<span class="fx-tag fx-tag--ceaf">CEAF</span>');
    if (e.tipo === 'fitoterapico') tags.push('<span class="fx-tag fx-tag--fito">Fitoterápico</span>');
    if (e.bulario.length) tags.push('<span class="fx-tag fx-tag--ficha">Bula no app</span>');
    const total = e.rename.length + e.remume.length + e.ceaf.length;
    return `
      <article class="ls-card">
        <div class="ls-card__topo">
          <div class="ls-card__nome">
            <h4>${esc(e.nome)}</h4>
            <div class="fx-tags">${tags.join('')}</div>
          </div>
          <div class="ls-card__acoes">
            <button type="button" class="btn btn--sm btn--primary" data-fx-abrir="${esc(e.chave)}">Ficha e doenças</button>
            <button type="button" class="btn btn--sm" data-ls-copiar="${esc(e.nome)}">Copiar DCB</button>
          </div>
        </div>
        ${total || e.fitoterapico ? `<details class="ls-det"><summary>Apresentações (${total || 1})</summary>${htmlApresentacoes(e)}</details>` : ''}
      </article>`;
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
    if (todos.length > visiveis.length) partes.push(`<button type="button" class="btn ls-mais" data-ls-mais>Mostrar mais (${todos.length - visiveis.length})</button>`);
    if (!todos.length) partes.push('<p class="fx-vazio">Nada encontrado. Tente outro termo (DCB, código ATC como C09AA02, CID-10 como E11 ou nome do PCDT).</p>');
    alvo.innerHTML = partes.join('');
  }

  function renderCatalogo() {
    const comps = estado.fonte === 'rename' || estado.fonte === 'todos' ? ['basico', 'estrategico', 'especializado', 'insumos'] : [];
    container.querySelector('#ls-corpo').innerHTML = `
      <div class="ls-filtros">
        <div class="fx-filtros">
          ${FONTES.map((f) => `<button type="button" class="fx-filtro ${estado.fonte === f.id ? 'is-active' : ''}" data-ls-fonte="${f.id}">${esc(f.rotulo)} <small>${contagem(f)}</small></button>`).join('')}
        </div>
        ${comps.length ? `<div class="fx-filtros ls-comp"><span class="ls-comp__rot">Componente RENAME:</span>
          <button type="button" class="fx-filtro ${estado.componente === '' ? 'is-active' : ''}" data-ls-comp="">Todos</button>
          ${comps.map((c) => `<button type="button" class="fx-filtro ${estado.componente === c ? 'is-active' : ''}" data-ls-comp="${c}">${ROTULO_COMPONENTE[c]}</button>`).join('')}</div>` : ''}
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
            <h2>Listas oficiais</h2>
            <p>Um registro por princípio ativo, reunindo RENAME 2024 (referência nacional) e, opcionalmente, as listas locais. Toque em "Ficha e doenças" para ver indicações, mecanismo e interações.</p>
          </div>
          <div class="fx-modos">
            <button type="button" class="fx-modo ${estado.vista === 'catalogo' ? 'is-active' : ''}" data-ls-vista="catalogo"><span class="fx-modo__txt"><strong>Catálogo</strong><small>${lista.length} princípios ativos</small></span></button>
            <button type="button" class="fx-modo ${estado.vista === 'guias' ? 'is-active' : ''}" data-ls-vista="guias"><span class="fx-modo__txt"><strong>Guias de leitura</strong><small>RENAME e CEAF/SC</small></span></button>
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
    const copiar = t.closest('[data-ls-copiar]');
    if (copiar) {
      const nome = copiar.dataset.lsCopiar;
      Promise.resolve(navigator.clipboard?.writeText(nome)).then(
        () => (copiar.textContent = '✓ Copiado'),
        () => (copiar.textContent = 'Não foi possível copiar')
      );
      setTimeout(() => (copiar.textContent = 'Copiar DCB'), 1500);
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
