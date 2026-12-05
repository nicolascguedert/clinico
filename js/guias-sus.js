/**
 * js/guias-sus.js
 * Leitor dos guias de texto (RENAME 2024 e CEAF/SC) com índice navegável e busca.
 */

import { GUIA_RENAME, GUIA_CEAF } from '../data/guias-texto.js';

function esc(texto = '') {
  return String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function md(texto = '') {
  return esc(texto).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
}

function norm(t = '') {
  return String(t)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function debounce(fn, ms = 160) {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

const GUIAS = [
  { id: 'rename', rotulo: 'RENAME 2024', sub: 'CBAF • CESAF • Fitoterápicos • Insumos • AWaRe', guia: GUIA_RENAME },
  { id: 'ceaf', rotulo: 'CEAF / SC', sub: 'PCDT e CID-10 do Alto Custo', guia: GUIA_CEAF }
];

function textoDoItem(item) {
  return `${item.x} ${(item.filhos || []).map(textoDoItem).join(' ')}`;
}

function filtrarItens(itens, q) {
  if (!q) return itens;
  const out = [];
  for (const it of itens) {
    const proprio = norm(it.x).includes(q);
    const filhos = filtrarItens(it.filhos || [], q);
    if (proprio) out.push(it); // mantém o item inteiro se o próprio texto bate
    else if (filhos.length) out.push({ ...it, filhos });
  }
  return out;
}

function htmlItens(itens) {
  if (!itens.length) return '';
  return `<ul class="gs-ul">${itens
    .map((it) => `<li>${md(it.x)}${it.filhos?.length ? htmlItens(it.filhos) : ''}</li>`)
    .join('')}</ul>`;
}

export class GuiasSus {
  constructor(root) {
    this.root = root;
    this.estado = { guia: 'rename', busca: '' };
    this.render();
    root.addEventListener('click', (ev) => {
      const g = ev.target.closest('[data-gs-guia]');
      if (g) {
        this.estado.guia = g.dataset.gsGuia;
        this.render();
        return;
      }
      const ir = ev.target.closest('[data-gs-ir]');
      if (ir) {
        const alvo = root.querySelector(`#${CSS.escape(ir.dataset.gsIr)}`);
        if (alvo) {
          alvo.open = true;
          alvo.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    });
    root.addEventListener(
      'input',
      debounce((ev) => {
        if (ev.target.id === 'gs-busca') {
          this.estado.busca = ev.target.value;
          this.atualizarConteudo();
        }
      })
    );
  }

  render() {
    const atual = GUIAS.find((g) => g.id === this.estado.guia);
    this.root.innerHTML = `
      <div class="gs">
        <header class="fx-hero gs-hero">
          <div class="fx-hero__texto">
            <h2>Guias SUS</h2>
            <p>Leitura integral dos guias de apoio: componente estratégico, fitoterápicos, insumos, classificação AWaRe e o Alto Custo de Santa Catarina com PCDT e CID-10.</p>
          </div>
          <div class="fx-modos">
            ${GUIAS.map(
              (g) => `<button type="button" class="fx-modo ${g.id === this.estado.guia ? 'is-active' : ''}" data-gs-guia="${g.id}">
                <span class="fx-modo__txt"><strong>${g.rotulo}</strong><small>${g.sub}</small></span></button>`
            ).join('')}
          </div>
        </header>
        <div class="fx-busca">
          <input id="gs-busca" type="search" class="input-search" autocomplete="off"
            placeholder="Buscar neste guia (ex.: tuberculose, dolutegravir, M05, E11, hanseníase)…" value="${esc(this.estado.busca)}" />
        </div>
        <nav class="gs-toc" aria-label="Índice do guia" id="gs-toc"></nav>
        <div id="gs-conteudo"></div>
        <p class="fx-nota gs-rodape">${esc(atual.guia.titulo)}. Texto de apoio à consulta; confirme condutas nos protocolos e portarias vigentes.</p>
      </div>`;
    this.atualizarConteudo();
  }

  atualizarConteudo() {
    const atual = GUIAS.find((g) => g.id === this.estado.guia).guia;
    const q = norm(this.estado.busca).trim();
    const alvo = this.root.querySelector('#gs-conteudo');
    const toc = this.root.querySelector('#gs-toc');
    if (!alvo) return;

    const secoes = atual.secoes
      .map((s) => {
        const blocos = s.blocos
          .map((b) => {
            if (b.t === 'p') return !q || norm(b.x).includes(q) ? b : null;
            if (b.t === 'ul') {
              const itens = filtrarItens(b.itens, q);
              return itens.length ? { ...b, itens } : null;
            }
            if (b.t === 'tabela') {
              const linhas = q ? b.linhas.filter((l) => norm(l.join(' ')).includes(q)) : b.linhas;
              return linhas.length ? { ...b, linhas } : null;
            }
            return null;
          })
          .filter(Boolean);
        const tituloBate = q && norm(s.titulo).includes(q);
        return { ...s, blocos: tituloBate && !blocos.length ? s.blocos : blocos };
      })
      .filter((s) => s.blocos.length);

    toc.innerHTML = secoes
      .filter((s) => s.nivel <= 3)
      .map((s) => `<button type="button" class="fx-filtro" data-gs-ir="${esc(s.id)}">${esc(s.titulo.replace(/^\d+\.\s*/, '').slice(0, 42))}</button>`)
      .join('');

    alvo.innerHTML = secoes.length
      ? secoes
          .map(
            (s, i) => `
        <details class="fx-sec gs-sec gs-sec--n${s.nivel}" id="${esc(s.id)}" ${q || i < 2 ? 'open' : ''}>
          <summary>${esc(s.titulo)}</summary>
          <div class="fx-sec__corpo">
            ${s.blocos
              .map((b) => {
                if (b.t === 'p') return `<p>${md(b.x)}</p>`;
                if (b.t === 'ul') return htmlItens(b.itens);
                if (b.t === 'tabela')
                  return `<div class="gs-tabela"><table><thead><tr>${b.cab.map((c) => `<th>${md(c)}</th>`).join('')}</tr></thead><tbody>${b.linhas
                    .map((l) => `<tr>${l.map((c) => `<td>${md(c)}</td>`).join('')}</tr>`)
                    .join('')}</tbody></table></div>`;
                return '';
              })
              .join('')}
          </div>
        </details>`
          )
          .join('')
      : '<p class="fx-vazio">Nada encontrado neste guia para a busca.</p>';
    void textoDoItem;
  }
}
