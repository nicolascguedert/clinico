/**
 * js/farmacoterapia.js
 * Aba "Farmacoterapia": consulta bidirecional DOENÇA <-> MEDICAMENTO.
 *
 *   Modo 1  Doença → Remédios   (condições do guia + todas as fontes)
 *   Modo 2  Remédio → Doenças   (ficha unificada: indicações, listas, bula, interações)
 *   Modo 3  Sacola de remédios  (o paciente traz os remédios → diagnósticos prováveis)
 */

import { obterIndice, norm } from './farmaco-index.js';
import { REGRAS_INTERACOES_UBS, analisarInteracoesPrescricao, PERFIS_PACIENTE } from './interacoes-stabilis.js';

const ANVISA_BULARIO = 'https://consultas.anvisa.gov.br/#/bulario/';

const ROTULO_FONTE = {
  fluxo1: 'Guia por condição',
  fluxo2: 'Medicamento → diagnóstico',
  multi: 'Múltiplas indicações',
  remume162: 'Mapeamento REMUME',
  classe: 'Classe farmacológica (mecanismo)',
  rename: 'RENAME',
  ceaf: 'CEAF/SC'
};

const GRUPO_INFO = {
  CBAF: { rotulo: 'Atenção primária', classe: 'ok' },
  ESPECIALIZADO: { rotulo: 'Especialista / CEAF', classe: 'info' },
  EMERGENCIA: { rotulo: 'Emergência', classe: 'danger' }
};

function esc(texto = '') {
  return String(texto).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

/** Converte **negrito** e *itálico* (já escapados) em HTML. */
function md(texto = '') {
  return esc(texto).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
}

function debounce(fn, ms = 140) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

/* ------------------------------------------------------------------ */
/* Componentes pequenos                                                */
/* ------------------------------------------------------------------ */

function badgesListas(e) {
  const b = [];
  if (e.tipo === 'fitoterapico') b.push('<span class="fx-tag fx-tag--fito">Fitoterápico</span>');
  if (e.remume.length) b.push('<span class="fx-tag fx-tag--remume">REMUME</span>');
  if (e.remume.some((r) => r.fp)) b.push('<span class="fx-tag fx-tag--fp">Farmácia Popular</span>');
  if (e.remume.some((r) => r.c)) b.push('<span class="fx-tag fx-tag--c344">Portaria 344</span>');
  if (e.rename.length && !e.remume.length) b.push('<span class="fx-tag fx-tag--rename">RENAME</span>');
  if (e.ceaf.length) b.push('<span class="fx-tag fx-tag--ceaf">CEAF</span>');
  if (e.bulario.length) b.push('<span class="fx-tag fx-tag--ficha">Ficha clínica</span>');
  if (e.fora_das_listas) b.push('<span class="fx-tag fx-tag--extra" title="Medicamento de uso hospitalar / fora das listas básicas do SUS">Fora do SUS / Hospitalar</span>');
  return b.join('');
}

function chipEntidade(e, extra = '') {
  return `<button type="button" class="fx-chip" data-fx-ent="${esc(e.chave)}">${esc(e.nome)}${extra}</button>`;
}

function chipCondicao(c, titulo = '') {
  return `<button type="button" class="fx-chip fx-chip--cond" data-fx-cond="${esc(c.id)}" title="${esc(titulo)}">${esc(c.nome)}</button>`;
}

function secao(titulo, corpo, { aberta = true, classe = '', icone = '' } = {}) {
  if (!corpo) return '';
  return `
<details class="fx-sec ${classe}" ${aberta ? 'open' : ''}>
  <summary><span class="fx-sec__icone" aria-hidden="true">${icone}</span>${esc(titulo)}</summary>
  <div class="fx-sec__corpo">${corpo}</div>
</details>`;
}

function listaUl(itens = [], classe = '') {
  const lista = itens.filter(Boolean);
  if (!lista.length) return '';
  return `<ul class="fx-ul ${classe}">${lista.map((i) => `<li>${md(i)}</li>`).join('')}</ul>`;
}

/* ------------------------------------------------------------------ */
/* Classe principal                                                    */
/* ------------------------------------------------------------------ */

export class Farmacoterapia {
  constructor(root, { onToast } = {}) {
    this.root = root;
    this.onToast = onToast || (() => {});
    this.I = obterIndice();
    this.estado = {
      modo: 'doenca',
      buscaDoenca: '',
      condicaoSel: null,
      buscaRemedio: '',
      listaFiltro: '',
      entidadeSel: null,
      limiteRemedios: 60,
      sacola: [],
      buscaSacola: '',
      buscaClasse: '',
      classeSel: null,
      ctx: Object.fromEntries(PERFIS_PACIENTE.map((p) => [p.key, false]))
    };
    this.render();
    this.bind();
  }

  /* ---------------- ciclo de vida ---------------- */

  bind() {
    this.root.addEventListener('click', (ev) => this.aoClicar(ev));
    this.root.addEventListener(
      'input',
      debounce((ev) => this.aoDigitar(ev))
    );
    document.addEventListener('click', (ev) => {
      const alvo = ev.target.closest('[data-fx-abrir]');
      if (alvo) this.abrirEntidade(alvo.dataset.fxAbrir);
    });
  }

  /** Abre a ficha unificada de um ativo a partir de outras abas. */
  abrirEntidade(chave) {
    if (!this.I.entidades.has(chave)) return;
    this.estado.modo = 'remedio';
    this.estado.entidadeSel = chave;
    document.querySelector('[data-tab="farmaco"]')?.click();
    this.render();
  }

  render() {
    const { modo } = this.estado;
    this.root.innerHTML = `
<div class="fx">
  <header class="fx-hero">
    <div class="fx-hero__texto">
      <h2>Farmacoterapia bidirecional</h2>
      <p>Da doença ao remédio, do remédio à doença — com REMUME, RENAME, CEAF/SC, fitoterápicos e bula resumida no mesmo lugar.</p>
    </div>
    <div class="fx-modos" role="tablist" aria-label="Modo de consulta">
      ${this.botaoModo('doenca', '🩺', 'Doença → Remédios', 'Tenho o diagnóstico')}
      ${this.botaoModo('remedio', '💊', 'Remédio → Doenças', 'Tenho o medicamento')}
      ${this.botaoModo('sacola', '🛍️', 'Sacola de remédios', 'Paciente traz vários')}
      ${this.botaoModo('classe', '⚙️', 'Classes e mecanismos', 'Como os fármacos atuam')}
    </div>
  </header>
  <div class="fx-corpo" id="fx-corpo"></div>
</div>`;
    this.renderModo(modo);
  }

  botaoModo(id, icone, titulo, sub) {
    const ativo = this.estado.modo === id;
    return `<button type="button" role="tab" class="fx-modo ${ativo ? 'is-active' : ''}" aria-selected="${ativo}" data-fx-modo="${id}">
  <span class="fx-modo__icone" aria-hidden="true">${icone}</span>
  <span class="fx-modo__txt"><strong>${titulo}</strong><small>${sub}</small></span>
</button>`;
  }

  renderModo(modo) {
    const corpo = this.root.querySelector('#fx-corpo');
    if (!corpo) return;
    if (modo === 'doenca') this.montarDoenca(corpo);
    else if (modo === 'remedio') this.montarRemedio(corpo);
    else if (modo === 'classe') this.montarClasses(corpo);
    else this.montarSacola(corpo);
  }

  /* ---------------- eventos ---------------- */

  aoClicar(ev) {
    const t = ev.target;
    const modoBtn = t.closest('[data-fx-modo]');
    if (modoBtn) {
      this.estado.modo = modoBtn.dataset.fxModo;
      this.render();
      return;
    }
    const cond = t.closest('[data-fx-cond]');
    if (cond) {
      this.selecionar('doenca', cond.dataset.fxCond);
      return;
    }
    const cls = t.closest('[data-fx-classe]');
    if (cls) {
      this.selecionar('classe', cls.dataset.fxClasse);
      return;
    }
    const ent = t.closest('[data-fx-ent]');
    if (ent) {
      this.selecionar('remedio', ent.dataset.fxEnt);
      return;
    }
    const voltar = t.closest('[data-fx-voltar]');
    if (voltar) {
      if (this.estado.modo === 'doenca') this.estado.condicaoSel = null;
      else if (this.estado.modo === 'classe') this.estado.classeSel = null;
      else this.estado.entidadeSel = null;
      this.renderModo(this.estado.modo);
      return;
    }
    const lista = t.closest('[data-fx-lista]');
    if (lista) {
      this.estado.listaFiltro = lista.dataset.fxLista;
      this.estado.limiteRemedios = 60;
      this.montarRemedio(this.root.querySelector('#fx-corpo'));
      return;
    }
    if (t.closest('[data-fx-mais]')) {
      this.estado.limiteRemedios += 60;
      this.atualizarListaRemedios();
      return;
    }
    const add = t.closest('[data-fx-sacola-add]');
    if (add) {
      const chave = add.dataset.fxSacolaAdd;
      if (!this.estado.sacola.includes(chave)) this.estado.sacola.push(chave);
      this.estado.buscaSacola = '';
      this.montarSacola(this.root.querySelector('#fx-corpo'));
      return;
    }
    const rm = t.closest('[data-fx-sacola-rm]');
    if (rm) {
      this.estado.sacola = this.estado.sacola.filter((c) => c !== rm.dataset.fxSacolaRm);
      this.montarSacola(this.root.querySelector('#fx-corpo'));
      return;
    }
    if (t.closest('[data-fx-sacola-limpar]')) {
      this.estado.sacola = [];
      this.montarSacola(this.root.querySelector('#fx-corpo'));
      return;
    }
    const ctx = t.closest('[data-fx-ctx]');
    if (ctx) {
      const k = ctx.dataset.fxCtx;
      this.estado.ctx[k] = !this.estado.ctx[k];
      this.montarSacola(this.root.querySelector('#fx-corpo'));
      return;
    }
    const copiar = t.closest('[data-fx-copiar]');
    if (copiar) {
      this.copiar(copiar.dataset.fxCopiar === 'sacola' ? this.resumoSacola() : copiar.dataset.fxCopiar);
      return;
    }
    const anvisa = t.closest('[data-fx-anvisa]');
    if (anvisa) {
      this.copiar(anvisa.dataset.fxAnvisa, 'Nome copiado — cole na busca da ANVISA.');
      window.open(ANVISA_BULARIO, '_blank', 'noopener');
    }
  }

  /** Seleciona uma condição/remédio. Se a lista já está na tela, só atualiza o detalhe (preserva a rolagem). */
  selecionar(modo, id) {
    const campo = { doenca: 'condicaoSel', remedio: 'entidadeSel', classe: 'classeSel' }[modo];
    const split = this.root.querySelector('.fx-split');
    if (this.estado.modo === modo && split) {
      this.estado[campo] = id;
      split.classList.add('fx-split--detalhe');
      const atributo = { doenca: 'fxCond', remedio: 'fxEnt', classe: 'fxClasse' }[modo];
      this.root.querySelectorAll('.fx-lista .fx-item').forEach((el) => el.classList.toggle('is-active', el.dataset[atributo] === id));
      if (modo === 'doenca') this.atualizarDetalheDoenca();
      else if (modo === 'classe') this.atualizarDetalheClasse();
      else this.atualizarDetalheRemedio();
    } else {
      this.estado.modo = modo;
      this.estado[campo] = id;
      this.render();
    }
    const det = this.root.querySelector('.fx-col--detalhe');
    if (det) {
      const topo = det.getBoundingClientRect().top;
      if (topo < 0 || window.innerWidth < 900) det.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  aoDigitar(ev) {
    const id = ev.target.id;
    if (id === 'fx-busca-doenca') {
      this.estado.buscaDoenca = ev.target.value;
      this.atualizarListaDoencas();
    } else if (id === 'fx-busca-remedio') {
      this.estado.buscaRemedio = ev.target.value;
      this.estado.limiteRemedios = 60;
      this.atualizarListaRemedios();
    } else if (id === 'fx-busca-classe') {
      this.estado.buscaClasse = ev.target.value;
      this.atualizarListaClasses();
    } else if (id === 'fx-busca-sacola') {
      this.estado.buscaSacola = ev.target.value;
      this.atualizarSugestoesSacola();
    }
  }

  async copiar(texto, msg = 'Copiado.') {
    try {
      await navigator.clipboard.writeText(texto);
      this.onToast(msg);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = texto;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        this.onToast(msg);
      } catch {
        this.onToast('Não foi possível copiar automaticamente.');
      }
      document.body.removeChild(ta);
    }
  }

  /* ================================================================ */
  /* MODO 1 — DOENÇA → REMÉDIOS                                       */
  /* ================================================================ */

  montarDoenca(corpo) {
    const ver = this.estado.condicaoSel ? 'fx-split--detalhe' : '';
    corpo.innerHTML = `
<div class="fx-split ${ver}">
  <aside class="fx-col fx-col--lista">
    <div class="fx-busca">
      <input id="fx-busca-doenca" type="search" class="input-search" autocomplete="off"
        placeholder="Buscar doença ou área (ex.: hipertensão, asma)…" value="${esc(this.estado.buscaDoenca)}" />
    </div>
    <div id="fx-lista-doenca" class="fx-lista"></div>
  </aside>
  <section class="fx-col fx-col--detalhe" id="fx-detalhe-doenca"></section>
</div>`;
    this.atualizarListaDoencas();
    this.atualizarDetalheDoenca();
  }

  atualizarListaDoencas() {
    const alvo = this.root.querySelector('#fx-lista-doenca');
    if (!alvo) return;
    const q = norm(this.estado.buscaDoenca).trim();
    const termos = q.split(/\s+/).filter(Boolean);
    const cond = this.I.condicoes.filter((c) => {
      if (!termos.length) return true;
      const corpus = norm(`${c.nome} ${c.area} ${c.cartoes.map((k) => k.titulo).join(' ')} ${c.comp ? `${c.comp.dd} ${c.comp.resumo}` : ''}`);
      return termos.every((t) => corpus.includes(t));
    });

    const porArea = new Map();
    for (const c of cond) {
      if (!porArea.has(c.area)) porArea.set(c.area, []);
      porArea.get(c.area).push(c);
    }
    const ordem = [...this.I.areasOrdem, ...[...porArea.keys()].filter((a) => !this.I.areasOrdem.includes(a))];

    const html = ordem
      .filter((a) => porArea.has(a))
      .map((area) => {
        const itens = porArea.get(area).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
        return `
<div class="fx-grupo">
  <h3 class="fx-grupo__titulo">${esc(area)} <span>${itens.length}</span></h3>
  ${itens
    .map(
      (c) => `
  <button type="button" class="fx-item ${this.estado.condicaoSel === c.id ? 'is-active' : ''}" data-fx-cond="${esc(c.id)}">
    <span class="fx-item__nome">${esc(c.nome)}</span>
    <span class="fx-item__meta">${c.medicamentos.size} remédio${c.medicamentos.size === 1 ? '' : 's'}${c.comp ? ' • estudo' : ''}${c.cartoes.length ? ' • conduta' : ''}</span>
  </button>`
    )
    .join('')}
</div>`;
      })
      .join('');
    alvo.innerHTML = html || '<p class="fx-vazio">Nenhuma doença encontrada para esta busca.</p>';
  }

  atualizarDetalheDoenca() {
    const alvo = this.root.querySelector('#fx-detalhe-doenca');
    if (!alvo) return;
    const c = this.estado.condicaoSel && this.I.vocab.get(this.estado.condicaoSel);
    if (!c) {
      alvo.innerHTML = `
<div class="fx-boasvindas">
  <h3>Escolha uma doença na lista</h3>
  <p>Você verá os medicamentos de primeira e segunda linha disponíveis no SUS, quando encaminhar ao especialista e quando mandar para a emergência, além de <strong>todos os remédios</strong> que as outras fontes ligam a essa condição.</p>
  <ul class="fx-ul">
    <li><strong>${this.I.condicoes.length}</strong> condições clínicas</li>
    <li><strong>${this.I.entidades.size}</strong> princípios ativos e fitoterápicos reunidos</li>
    <li><strong>${this.I.cartoes.length}</strong> cartões de conduta (atenção primária, especialista e emergência)</li>
  </ul>
</div>`;
      return;
    }

    const cartoes = c.cartoes.map((k) => this.htmlCartao(k)).join('');

    // Medicamentos de todas as fontes, REMUME primeiro, seguidos de CEAF, RENAME e Extras
    const meds = [...c.medicamentos.entries()]
      .map(([chave, fontes]) => ({ e: this.I.entidades.get(chave), fontes: [...fontes] }))
      .filter((m) => m.e)
      .sort(
        (a, b) =>
          Number(Boolean(b.e.remume.length)) - Number(Boolean(a.e.remume.length)) ||
          b.fontes.length - a.fontes.length ||
          a.e.nome.localeCompare(b.e.nome, 'pt-BR')
      );
    const chips = meds
      .map((m) =>
        chipEntidade(
          m.e,
          `<small>${
            m.e.remume.length
              ? 'REMUME'
              : m.e.ceaf.length
              ? 'CEAF'
              : m.e.tipo === 'fitoterapico'
              ? 'Fito'
              : m.e.fora_das_listas
              ? 'Hospitalar'
              : 'RENAME'
          }</small>`
        )
      )
      .join('');

    alvo.innerHTML = `
<button type="button" class="btn btn--sm fx-voltar" data-fx-voltar>← Voltar à lista</button>
<div class="fx-titulo">
  <span class="fx-tag fx-tag--area">${esc(c.area)}</span>
  <h3>${esc(c.nome)}</h3>
  <p class="fx-sub">${meds.length} medicamento${meds.length === 1 ? '' : 's'} ligado${meds.length === 1 ? '' : 's'} a esta condição nas fontes do app.</p>
</div>
${this.htmlCompendio(c)}
${cartoes}
${secao(
  'Todos os medicamentos ligados a esta condição',
  `<p class="fx-nota">Toque em um medicamento para abrir a ficha unificada (indicações, listas, bula e interações).</p><div class="fx-chips">${chips}</div>`,
  { aberta: !cartoes && !c.comp, icone: '💊' }
)}`;
  }

  htmlCartao(k) {
    const info = GRUPO_INFO[k.grupo] || GRUPO_INFO.CBAF;
    const blocos = k.blocos
      .map((b) => {
        const itens = b.itens
          .map(
            (i) => `<li>${i.rotulo ? `<strong>${esc(i.rotulo)}:</strong> ` : ''}${esc(i.texto)}</li>`
          )
          .join('');
        const meds = this.I.chavesNoTexto(b.itens.map((i) => `${i.rotulo} ${i.texto}`).join(' '))
          .map((ch) => this.I.entidades.get(ch))
          .filter(Boolean);
        return `
<div class="fx-bloco">
  ${b.titulo ? `<h5>${esc(b.titulo)}</h5>` : ''}
  ${itens ? `<ul class="fx-ul">${itens}</ul>` : ''}
  ${meds.length && k.grupo !== 'EMERGENCIA' ? `<div class="fx-chips fx-chips--sm">${meds.map((m) => chipEntidade(m)).join('')}</div>` : ''}
</div>`;
      })
      .join('');

    const esp = k.encaminharEspecialista
      ? `<div class="fx-alerta fx-alerta--especialista"><strong>Encaminhar ao especialista</strong><p>${esc(k.encaminharEspecialista)}</p></div>`
      : '';
    const eme = k.encaminharEmergencia && k.grupo !== 'EMERGENCIA'
      ? `<div class="fx-alerta fx-alerta--emergencia"><strong>Encaminhar para a emergência</strong><p>${esc(k.encaminharEmergencia)}</p></div>`
      : '';
    const emeProprio = k.grupo === 'EMERGENCIA' ? `<div class="fx-alerta fx-alerta--emergencia"><strong>Conduta inicial e encaminhamento</strong><p>${esc(k.encaminharEmergencia)}</p></div>` : '';

    return `
<article class="fx-cartao fx-cartao--${info.classe}">
  <header>
    <span class="fx-tag fx-tag--${info.classe}">${info.rotulo}</span>
    <h4>${esc(k.titulo)}</h4>
  </header>
  ${k.grupo === 'EMERGENCIA' ? '' : blocos}
  ${esp}${eme}${emeProprio}
</article>`;
  }

  /* ================================================================ */
  /* MODO 2 — REMÉDIO → DOENÇAS                                       */
  /* ================================================================ */

  montarRemedio(corpo) {
    const ver = this.estado.entidadeSel ? 'fx-split--detalhe' : '';
    const filtros = [
      ['', 'Todos'],
      ['remume', 'REMUME municipal'],
      ['bulario', 'Com ficha clínica'],
      ['rename', 'RENAME'],
      ['ceaf', 'CEAF/SC'],
      ['fito', 'Fitoterápicos'],
      ['extras', 'Fora do SUS / Hospitalar']
    ];
    corpo.innerHTML = `
<div class="fx-split ${ver}">
  <aside class="fx-col fx-col--lista">
    <div class="fx-busca">
      <input id="fx-busca-remedio" type="search" class="input-search" autocomplete="off"
        placeholder="Buscar remédio, classe ou indicação (ex.: losartana, enxaqueca)…" value="${esc(this.estado.buscaRemedio)}" />
      <div class="fx-filtros">
        ${filtros
          .map(
            ([v, r]) =>
              `<button type="button" class="fx-filtro ${this.estado.listaFiltro === v ? 'is-active' : ''}" data-fx-lista="${v}">${r}</button>`
          )
          .join('')}
      </div>
    </div>
    <div id="fx-lista-remedio" class="fx-lista"></div>
  </aside>
  <section class="fx-col fx-col--detalhe" id="fx-detalhe-remedio"></section>
</div>`;
    this.atualizarListaRemedios();
    this.atualizarDetalheRemedio();
  }

  atualizarListaRemedios() {
    const alvo = this.root.querySelector('#fx-lista-remedio');
    if (!alvo) return;
    const todos = this.I.buscarEntidades(this.estado.buscaRemedio, { somenteLista: this.estado.listaFiltro });
    const visiveis = todos.slice(0, this.estado.limiteRemedios);
    alvo.innerHTML = `
<p class="fx-contagem">${todos.length} resultado${todos.length === 1 ? '' : 's'}</p>
${visiveis
  .map(
    (e) => `
<button type="button" class="fx-item ${this.estado.entidadeSel === e.chave ? 'is-active' : ''}" data-fx-ent="${esc(e.chave)}">
  <span class="fx-item__nome">${esc(e.nome)}</span>
  <span class="fx-item__tags">${badgesListas(e)}</span>
</button>`
  )
  .join('')}
${todos.length > visiveis.length ? `<button type="button" class="btn btn--sm fx-mais" data-fx-mais>Mostrar mais (${todos.length - visiveis.length})</button>` : ''}
${!todos.length ? '<p class="fx-vazio">Nenhum medicamento encontrado.</p>' : ''}`;
  }

  regrasDoAtivo(e) {
    const chaves = new Set([e.chave, ...e.bulario.map((b) => norm(b.ativo || ''))]);
    const bate = (grupo) => grupo.some((g) => [...chaves].some((c) => c && (c === norm(g) || c.startsWith(norm(g)) || norm(g).startsWith(c))));
    const out = [];
    for (const r of REGRAS_INTERACOES_UBS) {
      const emA = bate(r.grupoA);
      const emB = bate(r.grupoB);
      if (emA || emB) out.push({ regra: r, outros: emA && !emB ? r.grupoB : !emA && emB ? r.grupoA : [...new Set([...r.grupoA, ...r.grupoB])] });
    }
    const peso = { contraindicada: 4, grave: 3, moderada: 2, leve: 1 };
    return out.sort((a, b) => (peso[b.regra.gravidade] || 0) - (peso[a.regra.gravidade] || 0));
  }

  atualizarDetalheRemedio() {
    const alvo = this.root.querySelector('#fx-detalhe-remedio');
    if (!alvo) return;
    const e = this.estado.entidadeSel && this.I.entidades.get(this.estado.entidadeSel);
    if (!e) {
      alvo.innerHTML = `
<div class="fx-boasvindas">
  <h3>Escolha um remédio na lista</h3>
  <p>A ficha reúne, para o mesmo princípio ativo: <strong>para que serve</strong>, <strong>o que investigar quando o paciente traz o remédio</strong>, apresentações na REMUME/RENAME/CEAF, bula resumida, contraindicações, monitorização e interações.</p>
  <p class="fx-nota">Dica: digite uma doença na busca (ex.: <em>enxaqueca</em>) para achar os remédios que a tratam.</p>
</div>`;
      return;
    }

    /* --- classe farmacológica e como atua em cada doença --- */
    const classesDoAtivo = e.classes.map((id) => this.I.classes.get(id)).filter(Boolean);
    const classesHtml = classesDoAtivo.map((cl) => this.htmlClasseCard(cl, { excluir: e.chave })).join('');
    const papeisHtml = e.papeis
      .map((p) => ({ p, c: this.I.vocab.get(p.doencaId), cl: this.I.classes.get(p.classeId) }))
      .filter((o) => o.c)
      .sort((a, b) => a.c.nome.localeCompare(b.c.nome, 'pt-BR'))
      .map(
        ({ p, c, cl }) => `
<li class="fx-tto__item">
  <button type="button" class="fx-tto__classe fx-tto__classe--cond" data-fx-cond="${esc(c.id)}">${esc(c.nome)}</button>
  <p>${esc(p.papel)} <small class="fx-sub">(${esc(cl?.nome || '')})</small></p>
</li>`
      )
      .join('');

    /* --- condições ligadas --- */
    const condChips = [...e.condicoes.entries()]
      .map(([id, fontes]) => ({ c: this.I.vocab.get(id), fontes: [...fontes] }))
      .filter((x) => x.c)
      .sort((a, b) => b.fontes.length - a.fontes.length || a.c.nome.localeCompare(b.c.nome, 'pt-BR'))
      .map((x) => chipCondicao(x.c, `Fontes: ${x.fontes.map((f) => ROTULO_FONTE[f] || f).join(', ')}`))
      .join('');

    /* --- textos de indicação --- */
    const fluxo2 = e.fluxo2
      .map(
        (f) => `
<div class="fx-linha"><strong>${esc(f.rotulo)}</strong> <span class="fx-tag fx-tag--classe">${esc(f.classe)}</span>
<p>Investigar: ${f.diagnosticos.map((d) => esc(d)).join('; ')}.</p></div>`
      )
      .join('');
    const multi = e.multi
      .map(
        (m) => `
<div class="fx-linha"><strong>${esc(m.nome)}</strong> ${m.classe ? `<span class="fx-tag fx-tag--classe">${esc(m.classe)}</span>` : ''}
${listaUl(m.doencas)}</div>`
      )
      .join('');
    const mapeamento = e.mapeamento
      .map(
        (m) => `
<div class="fx-linha">
  <div class="fx-linha__cab"><span class="fx-num">#${m.n}</span> <strong>${esc(m.nome)}</strong></div>
  ${m.indicacoes ? `<p><strong>Indicações:</strong> ${esc(m.indicacoes)}</p>` : ''}
  ${m.uso ? `<p><strong>Uso:</strong> ${esc(m.uso)}</p>` : ''}
  ${m.multiplas ? `<p><strong>Múltiplas indicações:</strong> ${esc(m.multiplas)}</p>` : ''}
  ${m.fluxoInverso ? `<p class="fx-inverso"><strong>🔎 Fluxo inverso (o que investigar):</strong> ${esc(m.fluxoInverso)}</p>` : ''}
  ${m.ceaf ? `<p><strong>CEAF/Emergência:</strong> ${esc(m.ceaf)}</p>` : ''}
  ${m.alerta ? `<p class="fx-atencao"><strong>⚠ Alerta:</strong> ${esc(m.alerta)}</p>` : ''}
</div>`
      )
      .join('');
    const matriz = e.matrizRename
      .map((m) => `<div class="fx-linha"><strong>${esc(m.medicamento)}</strong><p><strong>Doença de base:</strong> ${esc(m.doenca)}</p><p><strong>Conduta no SUS:</strong> ${esc(m.fluxo)}</p></div>`)
      .join('');
    const fito = e.fitoterapico
      ? `<div class="fx-linha"><p><em>${esc(e.fitoterapico.cientifico)}</em></p><p><strong>Formas:</strong> ${esc(e.fitoterapico.formas)}.</p><p><strong>Indicação:</strong> ${esc(e.fitoterapico.indicacao)}.</p></div>`
      : '';

    /* --- monitorização --- */
    const mon = e.monitoramento.map((m) => `<div class="fx-linha"><strong>${esc(m.alvo)}</strong><p>${esc(m.texto)}</p></div>`).join('');

    /* --- apresentações --- */
    const statusRem = { DISPONIVEL: ['ok', 'Disponível'], NOVO: ['info', 'Novo 2026'], FALTA: ['danger', 'Em falta'], BAIXO: ['warn', 'Estoque baixo'] };
    const remRows = e.remume
      .map((r) => {
        const [cls, rot] = statusRem[r.s] || ['', r.s || ''];
        return `<li><span class="fx-num">#${r.n}</span> ${esc(r.d)} ${rot ? `<span class="fx-tag fx-tag--${cls}">${rot}</span>` : ''}${r.fp ? ' <span class="fx-tag fx-tag--fp">Farm. Popular</span>' : ''}${r.c ? ' <span class="fx-tag fx-tag--c344">344/98</span>' : ''}${r.pr ? ' <span class="fx-tag fx-tag--info">Conforme protocolo</span>' : ''}</li>`;
      })
      .join('');
    const renRows = e.rename
      .slice(0, 12)
      .map((r) => `<li>${esc(r.d)}${r.f ? ` — ${esc(r.f)}` : ''} <span class="fx-tag fx-tag--rename">${esc(r.c || '')}</span> <span class="fx-mono">ATC ${esc(r.a || '')}</span></li>`)
      .join('');
    const ceafRows = e.ceaf
      .slice(0, 10)
      .map(
        (r) => `<li>${esc(r.d)} <span class="fx-tag ${r.s === 'DISPONIVEL' ? 'fx-tag--ok' : 'fx-tag--danger'}">${esc(r.s || '')}</span>
${r.p ? `<div class="fx-sub">PCDT: ${esc(r.p)}</div>` : ''}
${r.c?.length ? `<div class="fx-cids">${r.c.slice(0, 14).map((c) => `<span class="fx-mono">${esc(c)}</span>`).join(' ')}${r.c.length > 14 ? ` <small>+${r.c.length - 14}</small>` : ''}</div>` : ''}</li>`
      )
      .join('');
    const apresent = [
      remRows ? `<h5>REMUME municipal (Tubarão/SC)</h5><ul class="fx-ul fx-ul--lista">${remRows}</ul>` : '',
      renRows ? `<h5>RENAME 2024</h5><ul class="fx-ul fx-ul--lista">${renRows}</ul>${e.rename.length > 12 ? `<p class="fx-nota">+${e.rename.length - 12} apresentações na aba Listas SUS.</p>` : ''}` : '',
      ceafRows ? `<h5>CEAF / Alto Custo SC</h5><ul class="fx-ul fx-ul--lista">${ceafRows}</ul>` : ''
    ].join('');

    /* --- guia CEAF --- */
    const ceafGuia = e.ceafGuia
      .slice(0, 6)
      .map((g) => `<div class="fx-linha">${g.titulo ? `<strong>${md(g.titulo)}</strong>` : ''}${listaUl(g.linhas)}<small class="fx-sub">${esc(g.secao)}</small></div>`)
      .join('');

    /* --- interações --- */
    const regras = this.regrasDoAtivo(e);
    const interHtml = regras
      .map(
        ({ regra, outros }) => `
<div class="fx-inter fx-inter--${esc(regra.gravidade)}">
  <div class="fx-inter__cab"><span class="fx-sev fx-sev--${esc(regra.gravidade)}">${esc(regra.gravidade)}</span><strong>${esc(regra.titulo)}</strong></div>
  <p>${esc(regra.mecanismo)}</p>
  <p><strong>Conduta:</strong> ${esc(regra.conduta)}</p>
  <p class="fx-sub">Envolve: ${outros.slice(0, 8).map((o) => esc(o)).join(', ')}${outros.length > 8 ? '…' : ''}</p>
</div>`
      )
      .join('');

    /* --- ficha / bula --- */
    const ficha = e.bulario.length ? e.bulario.map((m) => this.htmlFicha(m)).join('') : this.htmlBulaPendente(e);

    const botoesPrescrever = e.bulario
      .map((m) => `<button type="button" class="btn btn--primary btn--sm" data-add-med="${esc(m.id)}" data-origem="Farmacoterapia">+ Prescrever ${esc(m.nome)} ${esc(m.concentracao)}</button>`)
      .join('');

    alvo.innerHTML = `
<button type="button" class="btn btn--sm fx-voltar" data-fx-voltar>← Voltar à lista</button>
<div class="fx-titulo">
  <div class="fx-tags">${badgesListas(e)}</div>
  <h3>${esc(e.nome)}</h3>
  ${e.bulario[0]?.classe ? `<p class="fx-sub">${esc(e.bulario[0].classe)}</p>` : e.fluxo2[0]?.classe ? `<p class="fx-sub">${esc(e.fluxo2[0].classe)}</p>` : ''}
  ${e.observacaoExtra ? `<p class="fx-nota" style="margin-top:0.4rem; color: #475569;"><strong>Nota clínica / Contexto:</strong> ${esc(e.observacaoExtra)}</p>` : ''}
  <div class="fx-acoes">
    ${botoesPrescrever}
    <button type="button" class="btn btn--sm" data-fx-copiar="${esc(e.nome)}">Copiar nome</button>
    <button type="button" class="btn btn--sm" data-fx-anvisa="${esc(e.nome)}">Bula na ANVISA ↗</button>
  </div>
</div>
${secao('Como atua: classe, mecanismo e papel em cada doença', `${classesHtml}${papeisHtml ? `<h5 class="fx-comp__sec">🩺 Em cada doença</h5><ul class="fx-tto">${papeisHtml}</ul>` : ''}`, { icone: '⚙️' })}
${secao('Para que serve — doenças e diagnósticos ligados', condChips ? `<div class="fx-chips">${condChips}</div><p class="fx-nota">Toque em uma doença para ver o manejo completo no guia.</p>` : '<p class="fx-nota">Nenhuma doença do vocabulário foi ligada a este item nas fontes.</p>', { icone: '🩺' })}
${secao('Quando o paciente traz este remédio (investigação diagnóstica)', fluxo2 + matriz, { icone: '🔎' })}
${secao('Fármaco com múltiplas indicações', multi, { icone: '🔀' })}
${secao('Indicações nos 162 itens da REMUME municipal (guia)', mapeamento, { icone: '📋' })}
${secao('Fitoterápico (RENAME)', fito, { icone: '🌿' })}
${secao('Monitorização recomendada', mon, { icone: '🧪' })}
${ficha}
${secao(`Interações medicamentosas (${regras.length})`, interHtml || '<p class="fx-nota">Nenhuma regra de interação cadastrada para este princípio ativo.</p>', { aberta: regras.some((r) => r.regra.gravidade !== 'leve'), icone: '⚡' })}
${secao('Apresentações e listas oficiais', apresent, { aberta: false, icone: '🏛️' })}
${secao('CEAF/SC — PCDT e CID-10 (guia)', ceafGuia, { aberta: false, icone: '📑' })}`;
  }

  htmlBulaPendente(e) {
    return `
<div class="fx-pendente">
  <strong>Bula completa deste item ainda não está cadastrada no app.</strong>
  <p>Posologia detalhada por faixa etária, contraindicações e efeitos adversos de <em>${esc(e.nome)}</em> serão exibidos aqui quando a ficha for adicionada.
  Enquanto isso, consulte a bula oficial (Bulário Eletrônico da ANVISA) antes de prescrever.</p>
  <div class="fx-acoes">
    <button type="button" class="btn btn--sm btn--primary" data-fx-anvisa="${esc(e.nome)}">Abrir Bulário ANVISA ↗</button>
  </div>
</div>`;
  }

  htmlFicha(m) {
    const statusTxt =
      m.status === 'conferido'
        ? `Conferido${m.conferidoPor ? ` por ${m.conferidoPor}` : ''}${m.conferidoEm ? ` em ${m.conferidoEm}` : ''}`
        : 'Rascunho — conferir com a bula oficial';
    const ef = m.efeitosAdversos || {};
    const efBloco = (rotulo, lista, cls) => (lista?.length ? `<div class="fx-ef fx-ef--${cls}"><h6>${rotulo}</h6>${listaUl(lista)}</div>` : '');
    const porIndic = (m.posologiaPorIndicacao || [])
      .map((p) => (typeof p === 'string' ? `<li>${esc(p)}</li>` : `<li>${Object.entries(p).map(([k, v]) => `<strong>${esc(k)}:</strong> ${esc(Array.isArray(v) ? v.join('; ') : v)}`).join(' — ')}</li>`))
      .join('');
    const form = (m.formulacoes || [])
      .map((p) => (typeof p === 'string' ? `<li>${esc(p)}</li>` : `<li>${Object.entries(p).map(([k, v]) => `<strong>${esc(k)}:</strong> ${esc(v)}`).join(' — ')}</li>`))
      .join('');

    const corpo = `
<div class="fx-ficha__topo">
  <strong>${esc(m.nome)} ${esc(m.concentracao)}</strong> — ${esc(m.forma)} • ${esc(String(m.via || '').replace(/^uso\s+/i, ''))}
  <span class="fx-tag ${m.status === 'conferido' ? 'fx-tag--ok' : 'fx-tag--warn'}">${statusTxt}</span>
</div>
<div class="fx-grid">
  <div class="fx-caixa"><h5>Posologia (adulto)</h5><p>${esc(m.posologiaAdulto)}</p>${porIndic ? `<ul class="fx-ul">${porIndic}</ul>` : ''}</div>
  <div class="fx-caixa"><h5>Ajuste renal / hepático</h5><p>${esc(m.ajusteRenalHepatico)}</p></div>
  <div class="fx-caixa"><h5>Gestação e lactação</h5><p>${esc(m.gestacaoLactacao)}</p></div>
  ${form ? `<div class="fx-caixa"><h5>Formulações</h5><ul class="fx-ul">${form}</ul></div>` : ''}
</div>
${m.contraindicacoes?.length || m.contraindicacoesRelativas?.length ? `
<div class="fx-contra">
  <h5>⛔ Contraindicações</h5>
  ${m.contraindicacoes?.length ? `<p class="fx-contra__tipo">Absolutas</p>${listaUl(m.contraindicacoes)}` : ''}
  ${m.contraindicacoesRelativas?.length ? `<p class="fx-contra__tipo">Relativas / cautela</p>${listaUl(m.contraindicacoesRelativas)}` : ''}
</div>` : ''}
${efBloco('Muito comuns (> 10%)', ef.muitoComuns, 'mc')}${efBloco('Comuns (1–10%)', ef.comuns, 'c')}${efBloco('Graves — suspender e avaliar', ef.graves, 'g')}
${m.orientacoesPaciente?.length ? `<div class="fx-caixa fx-caixa--wide"><h5>Orientações ao paciente</h5>${listaUl(m.orientacoesPaciente)}</div>` : ''}
${m.receitaPadraoEsus ? `<div class="fx-caixa fx-caixa--wide"><h5>Receita padrão</h5><p><strong>${esc(m.receitaPadraoEsus.quantidade)}</strong> — ${esc(m.receitaPadraoEsus.posologia)}</p></div>` : ''}`;

    return secao(`Ficha clínica / bula resumida — ${m.nome} ${m.concentracao}`, corpo, { icone: '📄', classe: 'fx-sec--ficha' });
  }

  /* ================================================================ */
  /* COMPÊNDIO DE DOENÇA E CLASSES FARMACOLÓGICAS                     */
  /* ================================================================ */

  /** Ficha de estudo da doença: o que é, como se apresenta, diagnóstico e como cada classe atua. */
  htmlCompendio(c) {
    const comp = c.comp;
    if (!comp) return '';
    const tto = comp.tto
      .map(([classeId, papel]) => {
        const cl = this.I.classes.get(classeId);
        if (!cl) return '';
        const ligacao = cl.doencas.find((x) => x.doencaId === c.id);
        const chaves = (ligacao ? ligacao.farmacos : cl.farmacos).filter((k) => this.I.entidades.has(k));
        const chips = chaves.slice(0, 14).map((k) => chipEntidade(this.I.entidades.get(k))).join('');
        const mais = chaves.length > 14 ? `<small class="fx-sub">+${chaves.length - 14} na classe</small>` : '';
        return `
<li class="fx-tto__item">
  <button type="button" class="fx-tto__classe" data-fx-classe="${esc(classeId)}" title="Ver mecanismo, efeitos adversos e contraindicações da classe">${esc(cl.nome)}</button>
  <p>${esc(papel)}</p>
  ${chips || cl.outros ? `<div class="fx-chips fx-chips--sm">${chips}${mais}${!chips && cl.outros ? `<small class="fx-sub">Ex.: ${esc(cl.outros)}</small>` : ''}</div>` : ''}
</li>`;
      })
      .join('');
    return `
<article class="fx-comp">
  <header>
    <span class="fx-tag fx-tag--estudo">Ficha de estudo</span>
    <h4>${esc(comp.nome)}</h4>
  </header>
  <div class="fx-comp__grid">
    <div class="fx-comp__item"><h5>O que é e fisiopatologia</h5><p>${esc(comp.resumo)}</p></div>
    <div class="fx-comp__item"><h5>Como se apresenta</h5><p>${esc(comp.clinica)}</p></div>
    <div class="fx-comp__item"><h5>Como se diagnostica</h5><p>${esc(comp.dx)}</p></div>
  </div>
  ${tto ? `<h5 class="fx-comp__sec">⚙️ Como os fármacos atuam nesta doença</h5><ul class="fx-tto">${tto}</ul>` : '<p class="fx-nota">Sem fármaco específico nas listas carregadas: o tratamento é principalmente não farmacológico.</p>'}
  <div class="fx-comp__rodape">
    <div><h5>Diagnóstico diferencial</h5><p>${esc(comp.dd)}</p></div>
    <div class="fx-perola"><strong>💡 Pérola:</strong> ${esc(comp.perola)}</div>
  </div>
  <p class="fx-aviso">Síntese para estudo, sem doses. Confirme nas diretrizes e na bula antes de aplicar em paciente.</p>
</article>`;
  }

  /** Cartão completo de uma classe farmacológica (mecanismo, usos, adversos, contraindicações, pérola). */
  htmlClasseCard(cl, { mostrarFarmacos = true, excluir = '' } = {}) {
    const lista = (txt) => listaUl(String(txt || '').split(';').map((t) => t.trim()).filter(Boolean));
    const farmacos = cl.farmacos.filter((k) => k !== excluir && this.I.entidades.has(k)).map((k) => chipEntidade(this.I.entidades.get(k))).join('');
    return `
<article class="fx-classe">
  <header>
    <button type="button" class="fx-classe__nome" data-fx-classe="${esc(cl.id)}">${esc(cl.nome)}</button>
    <span class="fx-tag fx-tag--area">${esc(cl.area)}</span>
  </header>
  <div class="fx-classe__mec"><h5>⚙️ Mecanismo de ação</h5><p>${esc(cl.mecanismo)}</p></div>
  <div class="fx-grid">
    <div class="fx-caixa"><h5>Para que se usa</h5>${lista(cl.usos)}</div>
    <div class="fx-caixa"><h5>Efeitos adversos típicos</h5>${lista(cl.adversos)}</div>
  </div>
  <div class="fx-contra"><h5>⛔ Contraindicações e cuidados</h5>${lista(cl.contra)}</div>
  <div class="fx-perola"><strong>💡 Pérola:</strong> ${esc(cl.perola)}</div>
  ${mostrarFarmacos && (farmacos || cl.outros) ? `<h5 class="fx-comp__sec">Fármacos da classe nas listas</h5><div class="fx-chips fx-chips--sm">${farmacos || '<small class="fx-sub">Nenhum nas listas carregadas.</small>'}</div>${cl.outros ? `<p class="fx-sub">Outros da classe (fora das listas): ${esc(cl.outros)}.</p>` : ''}` : ''}
</article>`;
  }

  /* ================================================================ */
  /* MODO 4 — CLASSES E MECANISMOS                                    */
  /* ================================================================ */

  montarClasses(corpo) {
    const ver = this.estado.classeSel ? 'fx-split--detalhe' : '';
    corpo.innerHTML = `
<div class="fx-split ${ver}">
  <aside class="fx-col fx-col--lista">
    <div class="fx-busca">
      <input id="fx-busca-classe" type="search" class="input-search" autocomplete="off"
        placeholder="Buscar classe ou fármaco (ex.: IECA, estatina, macrolídeo)…" value="${esc(this.estado.buscaClasse)}" />
    </div>
    <div id="fx-lista-classe" class="fx-lista"></div>
  </aside>
  <section class="fx-col fx-col--detalhe" id="fx-detalhe-classe"></section>
</div>`;
    this.atualizarListaClasses();
    this.atualizarDetalheClasse();
  }

  atualizarListaClasses() {
    const alvo = this.root.querySelector('#fx-lista-classe');
    if (!alvo) return;
    const termos = norm(this.estado.buscaClasse).trim().split(/\s+/).filter(Boolean);
    const todas = [...this.I.classes.values()].filter((cl) => {
      if (!termos.length) return true;
      const nomes = cl.farmacos.map((k) => this.I.entidades.get(k)?.nome || k).join(' ');
      const corpus = norm(`${cl.nome} ${cl.area} ${nomes} ${cl.outros} ${cl.mecanismo}`);
      return termos.every((t) => corpus.includes(t));
    });
    const porArea = new Map();
    for (const cl of todas) {
      if (!porArea.has(cl.area)) porArea.set(cl.area, []);
      porArea.get(cl.area).push(cl);
    }
    alvo.innerHTML =
      [...porArea.entries()]
        .sort((a, b) => a[0].localeCompare(b[0], 'pt-BR'))
        .map(
          ([area, itens]) => `
<div class="fx-grupo">
  <h3 class="fx-grupo__titulo">${esc(area)} <span>${itens.length}</span></h3>
  ${itens
    .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
    .map(
      (cl) => `<button type="button" class="fx-item ${this.estado.classeSel === cl.id ? 'is-active' : ''}" data-fx-classe="${esc(cl.id)}">
  <span class="fx-item__nome">${esc(cl.nome)}</span>
  <span class="fx-item__meta">${cl.farmacos.length} fármaco${cl.farmacos.length === 1 ? '' : 's'} • ${cl.doencas.length} doença${cl.doencas.length === 1 ? '' : 's'}</span>
</button>`
    )
    .join('')}
</div>`
        )
        .join('') || '<p class="fx-vazio">Nenhuma classe encontrada.</p>';
  }

  atualizarDetalheClasse() {
    const alvo = this.root.querySelector('#fx-detalhe-classe');
    if (!alvo) return;
    const cl = this.estado.classeSel && this.I.classes.get(this.estado.classeSel);
    if (!cl) {
      alvo.innerHTML = `
<div class="fx-boasvindas">
  <h3>Escolha uma classe na lista</h3>
  <p>Cada classe mostra <strong>como o fármaco atua</strong> (mecanismo), para que serve, efeitos adversos, contraindicações e <strong>como atua em cada doença</strong> do compêndio.</p>
  <ul class="fx-ul">
    <li><strong>${this.I.classes.size}</strong> classes farmacológicas</li>
    <li><strong>${this.I.condicoes.filter((c) => c.comp).length}</strong> doenças com ficha de estudo</li>
  </ul>
</div>`;
      return;
    }
    const doencas = cl.doencas
      .map((x) => ({ x, c: this.I.vocab.get(x.doencaId) }))
      .filter((o) => o.c)
      .sort((a, b) => a.c.nome.localeCompare(b.c.nome, 'pt-BR'))
      .map(
        ({ x, c }) => `
<li class="fx-tto__item">
  <button type="button" class="fx-tto__classe fx-tto__classe--cond" data-fx-cond="${esc(c.id)}">${esc(c.nome)}</button>
  <p>${esc(x.papel)}</p>
</li>`
      )
      .join('');
    alvo.innerHTML = `
<button type="button" class="btn btn--sm fx-voltar" data-fx-voltar>← Voltar à lista</button>
${this.htmlClasseCard(cl)}
${secao(`Como atua em cada doença (${cl.doencas.length})`, doencas ? `<ul class="fx-tto">${doencas}</ul>` : '<p class="fx-nota">Nenhuma doença do compêndio cita esta classe.</p>', { icone: '🩺' })}`;
  }

  /* ================================================================ */
  /* MODO 3 — SACOLA DE REMÉDIOS                                      */
  /* ================================================================ */

  montarSacola(corpo) {
    corpo.innerHTML = `
<div class="fx-sacola">
  <section class="fx-sacola__entrada">
    <h3>O paciente trouxe os remédios?</h3>
    <p class="fx-nota">Adicione cada medicamento da sacola. O app mostra as doenças que explicam o conjunto, quais remédios servem a mais de uma condição, interações e o que investigar.</p>
    <div class="fx-busca">
      <input id="fx-busca-sacola" type="search" class="input-search" autocomplete="off"
        placeholder="Digite o nome do remédio (ex.: metformina, losartana)…" value="${esc(this.estado.buscaSacola)}" />
    </div>
    <div id="fx-sugestoes" class="fx-sugestoes"></div>
    <div class="fx-sacola__itens" id="fx-sacola-itens"></div>
    <div class="fx-ctx">
      <span>Contexto do paciente:</span>
      ${PERFIS_PACIENTE.map((p) => `<button type="button" class="fx-filtro ${this.estado.ctx[p.key] ? 'is-active' : ''}" data-fx-ctx="${p.key}">${esc(p.label)}</button>`).join('')}
    </div>
  </section>
  <section class="fx-sacola__resultado" id="fx-sacola-resultado"></section>
</div>`;
    this.atualizarSugestoesSacola();
    this.atualizarSacola();
  }

  atualizarSugestoesSacola() {
    const alvo = this.root.querySelector('#fx-sugestoes');
    if (!alvo) return;
    const q = this.estado.buscaSacola.trim();
    if (!q) {
      alvo.innerHTML = '';
      return;
    }
    const lista = this.I.buscarEntidades(q).filter((e) => !this.estado.sacola.includes(e.chave)).slice(0, 8);
    alvo.innerHTML = lista.length
      ? lista.map((e) => `<button type="button" class="fx-sug" data-fx-sacola-add="${esc(e.chave)}">+ ${esc(e.nome)} <span class="fx-item__tags">${badgesListas(e)}</span></button>`).join('')
      : '<p class="fx-vazio">Nenhum medicamento encontrado.</p>';
  }

  atualizarSacola() {
    const itens = this.root.querySelector('#fx-sacola-itens');
    const res = this.root.querySelector('#fx-sacola-resultado');
    if (!itens || !res) return;
    const ents = this.estado.sacola.map((c) => this.I.entidades.get(c)).filter(Boolean);

    itens.innerHTML = ents.length
      ? `<div class="fx-sacola__chips">${ents
          .map((e) => `<span class="fx-selecionado">${esc(e.nome)}<button type="button" aria-label="Remover ${esc(e.nome)}" data-fx-sacola-rm="${esc(e.chave)}">×</button></span>`)
          .join('')}</div>
<button type="button" class="btn btn--sm btn--danger-outline" data-fx-sacola-limpar>Limpar sacola</button>`
      : '<p class="fx-vazio">Nenhum remédio adicionado.</p>';

    if (!ents.length) {
      res.innerHTML = `<div class="fx-boasvindas"><h3>Resultado</h3><p>Adicione ao menos um remédio para ver os diagnósticos prováveis.</p></div>`;
      return;
    }

    const dx = this.I.diagnosticosDaSacola(ents.map((e) => e.chave));
    const compartilhados = dx.filter((d) => d.remedios.size >= 2);
    const unicos = dx.filter((d) => d.remedios.size === 1);

    const cardDx = (d) => `
<article class="fx-dx ${d.remedios.size >= 2 ? 'fx-dx--forte' : ''}">
  <header>
    <button type="button" class="fx-dx__nome" data-fx-cond="${esc(d.condicao.id)}">${esc(d.condicao.nome)}</button>
    <span class="fx-dx__area">${esc(d.condicao.area)}</span>
    <span class="fx-dx__score" title="Remédios da sacola ligados a esta condição">${d.remedios.size} de ${ents.length}</span>
  </header>
  <div class="fx-chips fx-chips--sm">${[...d.remedios.keys()].map((k) => chipEntidade(this.I.entidades.get(k))).join('')}</div>
</article>`;

    // Interações / auditoria clínica
    const analise = analisarInteracoesPrescricao(
      ents.map((e) => ({ nome: e.nome, ativo: e.bulario[0]?.ativo || e.chave })),
      this.estado.ctx
    );
    const alertas = analise.alertas || [];
    const alertasHtml = alertas.length
      ? alertas
          .map(
            (a) => `
<div class="fx-inter fx-inter--${esc(a.gravidade)}">
  <div class="fx-inter__cab"><span class="fx-sev fx-sev--${esc(a.gravidade)}">${esc(a.gravidade)}</span><strong>${esc(a.titulo)}</strong></div>
  <p>${esc(a.descricao || '')}</p>
  <p><strong>Conduta:</strong> ${esc(a.conduta || '')}</p>
</div>`
          )
          .join('')
      : '<p class="fx-nota">Nenhuma interação ou duplicidade detectada entre os itens (regras cadastradas no app). Isso não substitui a avaliação clínica.</p>';

    // Coringas (remédios com 3 ou mais indicações)
    const coringas = ents.filter((e) => e.condicoes.size >= 3);

    // Fluxo inverso
    const inverso = ents
      .flatMap((e) => e.mapeamento.filter((m) => m.fluxoInverso).map((m) => ({ e, m })))
      .map(({ e, m }) => `<li><strong>${esc(e.nome)}:</strong> ${esc(m.fluxoInverso)}</li>`)
      .join('');

    res.innerHTML = `
<div class="fx-resumo-topo">
  <h3>Resultado para ${ents.length} remédio${ents.length === 1 ? '' : 's'}</h3>
  <button type="button" class="btn btn--sm" data-fx-copiar="sacola">Copiar resumo</button>
</div>
${secao(`Diagnósticos que explicam mais de um remédio (${compartilhados.length})`, compartilhados.length ? compartilhados.map(cardDx).join('') : '<p class="fx-nota">Nenhuma condição liga dois ou mais remédios desta sacola.</p>', { icone: '🎯' })}
${secao(`Outras condições possíveis (${unicos.length})`, unicos.map(cardDx).join('') || '<p class="fx-nota">—</p>', { aberta: !compartilhados.length, icone: '🩺' })}
${secao(`Interações, duplicidades e alertas do contexto (${alertas.length})`, alertasHtml, { icone: '⚡' })}
${coringas.length ? secao('Remédios "coringa" (3 ou mais indicações)', `<p class="fx-nota">Um mesmo fármaco pode estar tratando mais de uma condição — avalie antes de desprescrever.</p><div class="fx-chips">${coringas.map((e) => chipEntidade(e, `<small>${e.condicoes.size} condições</small>`)).join('')}</div>`, { icone: '🔀', aberta: false }) : ''}
${inverso ? secao('O que investigar na anamnese e no exame físico', `<ul class="fx-ul">${inverso}</ul>`, { aberta: false, icone: '🔎' }) : ''}`;
  }

  resumoSacola() {
    const ents = this.estado.sacola.map((c) => this.I.entidades.get(c)).filter(Boolean);
    const dx = this.I.diagnosticosDaSacola(ents.map((e) => e.chave));
    const linhas = [`Sacola de remédios: ${ents.map((e) => e.nome).join(', ')}`, '', 'Condições prováveis (nº de remédios que explicam):'];
    for (const d of dx.slice(0, 15)) {
      linhas.push(`- ${d.condicao.nome} (${d.remedios.size}): ${[...d.remedios.keys()].map((k) => this.I.entidades.get(k).nome).join(', ')}`);
    }
    linhas.push('', 'Gerado pelo Guia Clínico do Internato — apoio à decisão, não substitui avaliação clínica.');
    return linhas.join('\n');
  }
}