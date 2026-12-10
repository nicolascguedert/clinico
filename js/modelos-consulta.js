/**
 * js/modelos-consulta.js
 * Abas de CONSULTA para o ciclo clínico:
 *   - ModelosDocumentos: como escrever encaminhamentos, pedidos de exames e atestados (modelo + exemplo + dicas).
 *   - GuiaEvolucao:      como escrever a evolução (SOAP, admissão, plantão...) com exemplos preenchidos.
 *
 * Somente leitura: não há formulários de paciente. O sistema real do serviço continua sendo o prontuário.
 */

import { MODELOS_SISREG_UBS, PERFIS_EXAMES_APS, MODELOS_ATESTADOS_UBS } from './documentos-ubs.js';
import { MODELOS_SOAP_APS } from './evolucao-soap.js';
import { MODELOS_INTERNATO, DICAS_GERAIS_EVOLUCAO, EXEMPLOS_ENCAMINHAMENTO } from '../data/modelos-evolucao.js';

function esc(t = '') {
  return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}

function norm(t = '') {
  return String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

/** Remove referências a uma unidade/município específicos: o app serve a todo o ciclo clínico. */
function generico(texto = '') {
  return String(texto)
    .replace(/UBS\s+F[áa]bio\s+Silva\s*[•·-]\s*Tubar[ãa]o\/SC/gi, '[Unidade de Saúde]')
    .replace(/Unidade B[áa]sica de Sa[úu]de\s*\(UBS[^)]*\)/gi, 'unidade de saúde')
    .replace(/Tubar[ãa]o\/SC/g, '[Cidade/UF]')
    .replace(/CRM\/SC/g, 'CRM/UF')
    .replace(/\bUBS\b/g, 'unidade de saúde');
}

/** Exemplo automático: troca "[a / b / c]" pela 1ª opção e alguns campos conhecidos. */
const CAMPOS_EXEMPLO = {
  IDADE: '58',
  COMORBIDADES: 'HAS e diabetes tipo 2',
  'NOME COMPLETO DO PACIENTE': 'Maria da Silva (exemplo fictício)',
  'NOME COMPLETO': 'Maria da Silva (exemplo fictício)',
  CPF: '000.000.000-00'
};

function exemploAuto(texto = '') {
  return generico(texto).replace(/\[([^\]]+)\]/g, (_, dentro) => {
    const limpo = dentro.trim();
    if (CAMPOS_EXEMPLO[limpo.toUpperCase()]) return CAMPOS_EXEMPLO[limpo.toUpperCase()];
    if (/ \/ /.test(limpo) && limpo.length < 160) return limpo.split(' / ')[0].trim();
    return `[${limpo}]`;
  });
}

function ul(itens = []) {
  const l = itens.filter(Boolean);
  return l.length ? `<ul class="fx-ul">${l.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '';
}

function debounce(fn, ms = 150) {
  let t;
  return (...a) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...a), ms);
  };
}

/* ------------------------------------------------------------------ */
/* base comum                                                          */
/* ------------------------------------------------------------------ */

class PainelConsulta {
  constructor(root, config) {
    this.root = root;
    this.cfg = config;
    this.estado = { sub: config.subPadrao, id: null, visao: 'exemplo', busca: '' };
    root.addEventListener('click', (ev) => this.aoClicar(ev));
    root.addEventListener(
      'input',
      debounce((ev) => {
        if (ev.target.id === `${this.cfg.prefixo}-busca`) {
          this.estado.busca = ev.target.value;
          this.atualizarLista();
        }
      })
    );
    this.render();
  }

  itensDaSub() {
    return this.cfg.itens(this.estado.sub);
  }

  render() {
    const { titulo, descricao, subs } = this.cfg;
    this.root.innerHTML = `
      <div class="md">
        <header class="fx-hero md-hero">
          <div class="fx-hero__texto">
            <h2>${esc(titulo)}</h2>
            <p>${esc(descricao)}</p>
          </div>
          <div class="fx-modos">
            ${subs.map((s) => `<button type="button" class="fx-modo ${this.estado.sub === s.id ? 'is-active' : ''}" data-md-sub="${s.id}"><span class="fx-modo__txt"><strong>${esc(s.rotulo)}</strong><small>${esc(s.sub || '')}</small></span></button>`).join('')}
          </div>
        </header>
        <div id="${this.cfg.prefixo}-corpo"></div>
      </div>`;
    this.renderCorpo();
  }

  renderCorpo() {
    const corpo = this.root.querySelector(`#${this.cfg.prefixo}-corpo`);
    const sub = this.cfg.subs.find((s) => s.id === this.estado.sub);
    if (sub.guia) {
      corpo.innerHTML = this.cfg.htmlGuia(sub.id);
      return;
    }
    const ver = this.estado.id ? 'fx-split--detalhe' : '';
    corpo.innerHTML = `
      <div class="fx-split ${ver}">
        <aside class="fx-col fx-col--lista">
          <div class="fx-busca">
            <input id="${this.cfg.prefixo}-busca" type="search" class="input-search" autocomplete="off" placeholder="Buscar modelo…" value="${esc(this.estado.busca)}" />
          </div>
          <div id="${this.cfg.prefixo}-lista" class="fx-lista"></div>
        </aside>
        <section class="fx-col fx-col--detalhe" id="${this.cfg.prefixo}-detalhe"></section>
      </div>`;
    this.atualizarLista();
    this.atualizarDetalhe();
  }

  atualizarLista() {
    const alvo = this.root.querySelector(`#${this.cfg.prefixo}-lista`);
    if (!alvo) return;
    const q = norm(this.estado.busca).trim();
    const itens = this.itensDaSub().filter((i) => !q || norm(`${i.titulo} ${i.grupo || ''} ${i.busca || ''}`).includes(q));
    const grupos = new Map();
    for (const i of itens) {
      const g = i.grupo || 'Modelos';
      if (!grupos.has(g)) grupos.set(g, []);
      grupos.get(g).push(i);
    }
    alvo.innerHTML =
      [...grupos.entries()]
        .map(
          ([g, lista]) => `
        <div class="fx-grupo">
          <h3 class="fx-grupo__titulo">${esc(g)} <span>${lista.length}</span></h3>
          ${lista.map((i) => `<button type="button" class="fx-item ${this.estado.id === i.id ? 'is-active' : ''}" data-md-id="${esc(i.id)}"><span class="fx-item__nome">${esc(i.titulo)}</span>${i.meta ? `<span class="fx-item__meta">${esc(i.meta)}</span>` : ''}</button>`).join('')}
        </div>`
        )
        .join('') || '<p class="fx-vazio">Nenhum modelo encontrado.</p>';
  }

  atualizarDetalhe() {
    const alvo = this.root.querySelector(`#${this.cfg.prefixo}-detalhe`);
    if (!alvo) return;
    const item = this.itensDaSub().find((i) => i.id === this.estado.id);
    if (!item) {
      alvo.innerHTML = `<div class="fx-boasvindas"><h3>Escolha um modelo na lista</h3><p>${esc(this.cfg.vazio)}</p></div>`;
      return;
    }
    const visoes = [
      ['exemplo', 'Exemplo preenchido'],
      ['modelo', 'Modelo em branco'],
      ['dicas', 'Dicas e cuidados']
    ];
    const v = this.estado.visao;
    const texto = v === 'exemplo' ? item.exemplo : item.modelo;
    alvo.innerHTML = `
      <button type="button" class="btn btn--sm fx-voltar" data-md-voltar>← Voltar à lista</button>
      <div class="fx-titulo">
        <div class="fx-tags">${(item.tags || []).map((t) => `<span class="fx-tag fx-tag--area">${esc(t)}</span>`).join('')}</div>
        <h3>${esc(item.titulo)}</h3>
        ${item.quando ? `<p class="fx-sub">${esc(item.quando)}</p>` : ''}
        <div class="fx-filtros">
          ${visoes.map(([id, r]) => `<button type="button" class="fx-filtro ${v === id ? 'is-active' : ''}" data-md-visao="${id}">${r}</button>`).join('')}
        </div>
      </div>
      ${item.alerta ? `<div class="fx-alerta fx-alerta--especialista"><strong>Ponto de atenção</strong><p>${esc(item.alerta)}</p></div>` : ''}
      ${
        v === 'dicas'
          ? `<div class="fx-sec" style="padding:0.2rem 1rem 0.8rem">${item.checklist?.length ? `<h5 class="fx-comp__sec">✔ O que não pode faltar</h5>${ul(item.checklist)}` : ''}<h5 class="fx-comp__sec">💡 Dicas de redação</h5>${ul(item.dicas)}</div>`
          : `<div class="md-bloco">
              <div class="md-bloco__topo"><span>${v === 'exemplo' ? 'Exemplo (paciente fictício)' : 'Modelo — substitua o que está entre [ ]'}</span><button type="button" class="btn btn--sm btn--primary" data-md-copiar>Copiar texto</button></div>
              <pre class="md-texto" id="${this.cfg.prefixo}-texto">${esc(texto)}</pre>
              ${v === 'exemplo' && item.exemploAuto ? '<p class="fx-aviso">Exemplo gerado automaticamente a partir do modelo (primeira opção de cada campo). Campos entre [ ] precisam ser preenchidos com os dados do paciente.</p>' : ''}
            </div>`
      }`;
  }

  aoClicar(ev) {
    const t = ev.target;
    const sub = t.closest('[data-md-sub]');
    if (sub) {
      this.estado.sub = sub.dataset.mdSub;
      this.estado.id = null;
      this.estado.busca = '';
      this.render();
      return;
    }
    const item = t.closest('[data-md-id]');
    if (item) {
      this.estado.id = item.dataset.mdId;
      this.estado.visao = 'exemplo';
      this.root.querySelector('.fx-split')?.classList.add('fx-split--detalhe');
      this.root.querySelectorAll('.fx-lista .fx-item').forEach((el) => el.classList.toggle('is-active', el.dataset.mdId === this.estado.id));
      this.atualizarDetalhe();
      const det = this.root.querySelector('.fx-col--detalhe');
      if (det && (det.getBoundingClientRect().top < 0 || window.innerWidth < 900)) det.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    const visao = t.closest('[data-md-visao]');
    if (visao) {
      this.estado.visao = visao.dataset.mdVisao;
      this.atualizarDetalhe();
      return;
    }
    if (t.closest('[data-md-voltar]')) {
      this.estado.id = null;
      this.root.querySelector('.fx-split')?.classList.remove('fx-split--detalhe');
      this.atualizarLista();
      this.atualizarDetalhe();
      return;
    }
    const copiar = t.closest('[data-md-copiar]');
    if (copiar) {
      const texto = this.root.querySelector(`#${this.cfg.prefixo}-texto`)?.textContent || '';
      Promise.resolve(navigator.clipboard?.writeText(texto)).then(
        () => (copiar.textContent = '✓ Copiado'),
        () => (copiar.textContent = 'Não foi possível copiar')
      );
      setTimeout(() => (copiar.textContent = 'Copiar texto'), 1500);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Documentos                                                          */
/* ------------------------------------------------------------------ */

const DICAS_ENCAMINHAMENTO = [
  'Identifique o paciente (nome, idade, comorbidades relevantes) e a hipótese diagnóstica ou o motivo do encaminhamento.',
  'Descreva o tempo de evolução, o que já foi feito e o que falhou (medicamentos com dose e duração).',
  'Anexe ou cite os exames já realizados, com datas e resultados.',
  'Faça a pergunta clínica: o que você espera do especialista (diagnóstico, conduta, procedimento)?',
  'Justifique a prioridade: sinais de alarme, risco de piora, impacto funcional.',
  'Assine, carimbe e date. Registre também no prontuário.'
];

function itensEncaminhamento() {
  return MODELOS_SISREG_UBS.map((m) => {
    const cod = [m.ciap2, m.cid10].filter(Boolean).join(' • ');
    return {
      id: `enc-${m.id}`,
      titulo: generico(m.especialidade),
      grupo: 'Especialidades',
      meta: cod.slice(0, 44),
      tags: cod ? [`CIAP-2 / CID-10: ${cod}`] : [],
      quando: `Critério de regulação: ${generico(m.criteriosRegulacao || '')}`,
      checklist: [...(m.examesObrigatorios || []), `Prioridade: ${generico(m.prioridade || '')}`].filter(Boolean),
      dicas: DICAS_ENCAMINHAMENTO,
      modelo: generico(m.textoModelo),
      exemplo: EXEMPLOS_ENCAMINHAMENTO[m.id] || exemploAuto(m.textoModelo),
      exemploAuto: !EXEMPLOS_ENCAMINHAMENTO[m.id],
      busca: `${m.especialidade} ${cod} ${m.criteriosRegulacao || ''}`
    };
  });
}

function itensExames() {
  return PERFIS_EXAMES_APS.map((p) => {
    const exames = (p.exames || []).map((e) => (typeof e === 'string' ? e : e.nome || e.texto || ''));
    const lista = exames.map((e, i) => `${i + 1}. ${generico(e)}`).join('\n');
    const cabecalho = `SOLICITAÇÃO DE EXAMES COMPLEMENTARES\nPerfil clínico: ${generico(p.titulo)}\nIndicação / hipótese: ${generico(p.indicacao || '')}`;
    return {
      id: `exa-${p.id}`,
      titulo: generico(p.titulo),
      grupo: 'Perfis de exames',
      meta: `${exames.length} exames`,
      tags: ['Pedido de exames'],
      quando: generico(p.indicacao || ''),
      checklist: ['Indicação clínica ou hipótese diagnóstica em cada pedido.', 'Dados que influenciam o exame (jejum, contraste, gestação, medicamentos).', 'Exames compatíveis com o raciocínio clínico: evite pedir "de rotina" sem indicação.'],
      dicas: [
        'Peça exames para responder a uma pergunta clínica: o resultado vai mudar a conduta?',
        'Escreva a indicação (ex.: "investigação de anemia", "controle de HbA1c"): muitos serviços recusam pedidos sem indicação.',
        'Nomeie corretamente o exame e, se for imagem, a região e a incidência.',
        'Registre no prontuário o motivo dos exames e retorne ao resultado.'
      ],
      modelo: `${cabecalho}\nExames solicitados:\n${lista}\nJustificativa clínica: ${generico(p.justificativa || '[descrever]')}\nData e assinatura do(a) médico(a) — CRM/UF`,
      exemplo: `${cabecalho}\nPaciente: Maria da Silva (exemplo fictício), 58 anos.\nExames solicitados:\n${lista}\nJustificativa clínica: ${generico(p.justificativa || 'avaliação clínica')}\nData: ${new Date().toLocaleDateString('pt-BR')} — Assinatura e CRM/UF`,
      busca: exames.join(' ')
    };
  });
}

function dadosExemploAtestado(campos = []) {
  const hoje = new Date().toLocaleDateString('pt-BR');
  const d = {};
  for (const c of campos) {
    const k = c.toLowerCase();
    if (k.includes('cpf')) d[c] = '000.000.000-00';
    else if (k.includes('nome')) d[c] = 'Maria da Silva';
    else if (k.includes('ubs') || k.includes('unidade')) d[c] = '[Unidade de Saúde]';
    else if (k.includes('turno') || k.includes('periodo')) d[c] = 'matutino';
    else if (k.includes('data')) d[c] = hoje;
    else if (k.includes('dias')) d[c] = '2';
    else if (k.includes('cid')) d[c] = '';
    else if (k.includes('hora')) d[c] = '08:00 às 10:00';
    else d[c] = '';
  }
  return d;
}

function itensAtestados() {
  return MODELOS_ATESTADOS_UBS.map((m) => {
    let modelo = '';
    let exemplo = '';
    try {
      modelo = generico(m.gerar({}));
      exemplo = generico(m.gerar(dadosExemploAtestado(m.campos)));
    } catch {
      modelo = generico(m.titulo);
      exemplo = modelo;
    }
    return {
      id: `ate-${m.id}`,
      titulo: generico(m.titulo),
      grupo: generico(m.categoria || 'Atestados e declarações'),
      tags: ['Documento médico'],
      quando: 'Documento com validade legal: preencha com cuidado e assine.',
      checklist: ['Nome completo e documento do paciente.', 'Finalidade e período (dias de afastamento ou data/horário de comparecimento).', 'Data, assinatura, carimbo e CRM.', 'CID só com autorização expressa do paciente (sigilo médico).'],
      dicas: [
        'O atestado é documento legal: não emita sem avaliar o paciente e não antecipe nem retroaja datas.',
        'O diagnóstico (CID) só entra com consentimento do paciente; sem ele, escreva apenas o período de afastamento.',
        'Declaração de comparecimento comprova a presença, não a doença.',
        'Registre no prontuário a emissão do documento.'
      ],
      modelo,
      exemplo
    };
  });
}

export class ModelosDocumentos extends PainelConsulta {
  constructor(root) {
    const cache = { enc: itensEncaminhamento(), exa: itensExames(), ate: itensAtestados() };
    super(root, {
      prefixo: 'md-doc',
      titulo: 'Documentos: modelos e exemplos',
      descricao: 'Como escrever encaminhamentos, pedidos de exames e atestados. Cada modelo tem o texto em branco, um exemplo preenchido e o que não pode faltar. Somente consulta.',
      vazio: 'O exemplo mostra como o documento ficaria pronto; o modelo em branco serve para copiar e adaptar no sistema do serviço.',
      subPadrao: 'enc',
      subs: [
        { id: 'enc', rotulo: 'Encaminhamentos', sub: 'Regulação / especialidades' },
        { id: 'exa', rotulo: 'Pedidos de exames', sub: 'Perfis por situação' },
        { id: 'ate', rotulo: 'Atestados', sub: 'Declarações e laudos' }
      ],
      itens: (sub) => cache[sub] || []
    });
  }
}

/* ------------------------------------------------------------------ */
/* Evolução                                                            */
/* ------------------------------------------------------------------ */

function textoSoapAps(m) {
  return `S:\n${generico(m.s || '')}\n\nO:\n${generico(m.o || '')}\n\nA:\n${generico(m.a || '')}\n\nP:\n${generico(m.p || '')}`;
}

function itensEvolucao() {
  const internato = MODELOS_INTERNATO.map((m) => ({
    id: m.id,
    titulo: m.titulo,
    grupo: m.categoria,
    tags: [m.categoria],
    quando: m.quando,
    dicas: m.dicas,
    modelo: m.modelo,
    exemplo: m.exemplo,
    busca: `${m.categoria} ${m.titulo}`
  }));
  const aps = MODELOS_SOAP_APS.map((m) => {
    const cod = [m.ciap2, m.cid10].filter(Boolean).join(' • ');
    return {
      id: `aps-${m.id}`,
      titulo: generico(m.titulo),
      grupo: `Atenção primária — ${generico(m.categoria || 'SOAP')}`,
      meta: cod.slice(0, 40),
      tags: cod ? [`CIAP-2 / CID-10: ${cod}`] : ['SOAP'],
      quando: 'Modelo SOAP de consulta ambulatorial; adapte ao caso real.',
      alerta: generico(m.alertas || ''),
      dicas: [
        'Preencha S e O com o que você ouviu e examinou; evite campos genéricos.',
        'Registre a conduta com nome, dose e duração dos medicamentos.',
        'Registre as orientações dadas e o retorno combinado.'
      ],
      modelo: textoSoapAps(m),
      exemplo: exemploAuto(textoSoapAps(m)),
      exemploAuto: true,
      busca: `${m.titulo} ${cod} ${m.categoria || ''}`
    };
  });
  return { internato, aps };
}

function htmlGuiaRapido() {
  const d = DICAS_GERAIS_EVOLUCAO;
  return `
    <div class="md-guia">
      <section class="fx-sec" open><div class="fx-sec__corpo"><h4>Princípios de um bom registro</h4>${ul(d.principios)}</div></section>
      <section class="fx-sec"><div class="fx-sec__corpo"><h4>SOAP em uma olhada</h4>
        <div class="fx-grid">${d.soap.map(([t, x]) => `<div class="fx-caixa"><h5>${esc(t)}</h5><p>${esc(x)}</p></div>`).join('')}</div></div></section>
      <section class="fx-sec"><div class="fx-sec__corpo"><h4>Erros comuns a evitar</h4><div class="fx-contra"><h5>⛔ Evite</h5>${ul(d.erros)}</div></div></section>
      <section class="fx-sec"><div class="fx-sec__corpo"><h4>Abreviaturas frequentes</h4>
        <div class="gs-tabela"><table><thead><tr><th>Sigla</th><th>Significado</th></tr></thead><tbody>${d.abreviaturas.map(([a, b]) => `<tr><td><strong>${esc(a)}</strong></td><td>${esc(b)}</td></tr>`).join('')}</tbody></table></div></div></section>
    </div>`;
}

export class GuiaEvolucao extends PainelConsulta {
  constructor(root) {
    const { internato, aps } = itensEvolucao();
    super(root, {
      prefixo: 'md-evo',
      titulo: 'Como evoluir o paciente',
      descricao: 'Consulta rápida para lembrar como registrar: guia dos princípios do prontuário e modelos com exemplo preenchido para enfermaria, emergência, pediatria, cirurgia, psiquiatria e atenção primária.',
      vazio: 'Veja o exemplo preenchido para entender o nível de detalhe esperado e copie o modelo em branco para adaptar no sistema do serviço.',
      subPadrao: 'guia',
      subs: [
        { id: 'guia', rotulo: 'Guia rápido', sub: 'Princípios e SOAP', guia: true },
        { id: 'modelos', rotulo: 'Modelos com exemplo', sub: 'Por cenário' }
      ],
      htmlGuia: () => htmlGuiaRapido(),
      itens: (sub) => (sub === 'modelos' ? [...internato, ...aps] : [])
    });
  }
}
