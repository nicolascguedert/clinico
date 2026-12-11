/**
 * js/prescritor-esus.js
 * Prescritor Clínico e-SUS PEC com Catálogo Unificado e Auditoria em Tempo Real (v2.9.0 - Sessão 21)
 * Suporte a todos os fármacos reconhecidos, distinção entre monografia completa e cadastro básico,
 * seletor de múltiplas apresentações, barreira de segurança e integração com Evolução SOAP.
 */

import { BULARIO_COMPLETO } from '../data/bulario-completo.js';
import { normalizarAtivo } from '../data/schema-ubs.js';
import { analisarInteracoesPrescricao, PERFIS_PACIENTE } from './interacoes-stabilis.js';

const STORAGE_KEY_ITENS = 'guia_ubs_prescricao_itens_v25';
const STORAGE_KEY_CTX = 'guia_ubs_prescricao_ctx_v25';

function escapeHtml(texto = '') {
  return String(texto)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function viaSemUso(via = '') {
  return String(via).replace(/^uso\s+/i, '').trim();
}

function copiarTexto(texto) {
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

export class PrescritorEsus {
  constructor(container, options = {}) {
    this.container = container;
    this.onChange = typeof options.onChange === 'function' ? options.onChange : null;

    const listaBulario = Array.isArray(options.bulario) && options.bulario.length > 0
      ? options.bulario
      : BULARIO_COMPLETO;

    this.catalogo = listaBulario;
    this.indice = options.indice || null;

    this.bularioPorId = new Map();
    for (const m of listaBulario) {
      if (m.id) this.bularioPorId.set(m.id, m);
      if (m.chave && !this.bularioPorId.has(m.chave)) {
        this.bularioPorId.set(m.chave, m);
      }
      const nomeNorm = normalizarAtivo(m.nome);
      if (nomeNorm && !this.bularioPorId.has(nomeNorm)) {
        this.bularioPorId.set(nomeNorm, m);
      }
    }

    this.termoBuscaPrescritor = '';
    this.itens = this.#carregarItensSalvos();
    this.contexto = this.#carregarContextoSalvo();
    this.incluirOrientacoesNaCopia = true;

    if (this.container) {
      this.#bindEventos();
      this.render();
    }
  }

  #carregarItensSalvos() {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY_ITENS);
      const parsed = raw ? JSON.parse(raw) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.map((it) => ({
        ...it,
        posologia: typeof it.posologia === 'string' ? it.posologia : '',
        quantidade: typeof it.quantidade === 'string' ? it.quantidade : '',
        duracao: typeof it.duracao === 'string' ? it.duracao : '',
        via: typeof it.via === 'string' ? it.via : 'Oral',
        apresentacoesDisponiveis: Array.isArray(it.apresentacoesDisponiveis) ? it.apresentacoesDisponiveis : [],
        isFichaBasica: Boolean(it.isFichaBasica)
      }));
    } catch {
      return [];
    }
  }

  #carregarContextoSalvo() {
    const padrao = Object.fromEntries(PERFIS_PACIENTE.map((p) => [p.key, false]));
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY_CTX);
      return raw ? { ...padrao, ...JSON.parse(raw) } : padrao;
    } catch {
      return padrao;
    }
  }

  #salvarEstado() {
    try {
      sessionStorage.setItem(STORAGE_KEY_ITENS, JSON.stringify(this.itens));
      sessionStorage.setItem(STORAGE_KEY_CTX, JSON.stringify(this.contexto));
    } catch {}
    if (this.onChange) {
      this.onChange(this.getEstadoAuditoria());
    }
  }

  getItens() {
    return [...this.itens];
  }

  getTotalItens() {
    return this.itens.length;
  }

  /**
   * Fornece os itens formatados e auditados para importação direta na evolução clínica SOAP.
   */
  getItensFormatadosParaEvolucao() {
    return this.itens.map((it) => ({
      nome: it.nome,
      concentracao: it.concentracao || '',
      forma: it.forma || '',
      via: viaSemUso(it.via),
      posologia: it.posologia || '',
      quantidade: it.quantidade || '',
      duracao: it.duracao || '',
      isFichaBasica: it.isFichaBasica,
      orientacoes: it.orientacoes || ''
    }));
  }

  getEstadoAuditoria() {
    return analisarInteracoesPrescricao(this.itens, this.contexto);
  }

  aplicarPerfilClinico(flags = {}) {
    this.contexto = { ...this.contexto, ...flags };
    this.#salvarEstado();
    this.render();
  }

  validarItem(item) {
    const erros = [];
    const avisos = [];

    if (!item.posologia || !item.posologia.trim()) {
      erros.push('Posologia não informada (preenchimento obrigatório)');
    }
    if (!item.quantidade || !item.quantidade.trim()) {
      erros.push('Quantidade/dispensa não informada');
    }
    if (!item.via || !item.via.trim()) {
      erros.push('Via de administração não informada');
    }
    if (!item.duracao || !item.duracao.trim()) {
      avisos.push('Duração do tratamento não informada');
    }
    if (item.isFichaBasica && (!item.posologia || !item.posologia.trim())) {
      avisos.push('Cadastro oficial básico: defina posologia e via conforme o protocolo da lista oficial');
    }

    return {
      valido: erros.length === 0,
      erros,
      avisos
    };
  }

  validarPrescricaoCompleta() {
    const itensInvalidos = [];
    for (const it of this.itens) {
      const val = this.validarItem(it);
      if (!val.valido) {
        itensInvalidos.push({ item: it, erros: val.erros });
      }
    }
    const auditoria = this.getEstadoAuditoria();
    return {
      valido: itensInvalidos.length === 0 && auditoria.resumo.contraindicadas === 0,
      itensInvalidos,
      contraindicadas: auditoria.alertas.filter((a) => a.gravidade === 'contraindicada')
    };
  }

  adicionarMedicamento(payload = {}, opcoes = {}) {
    let med = null;
    if (payload.id && this.bularioPorId.has(payload.id)) {
      med = this.bularioPorId.get(payload.id);
    } else if (payload.chave && this.bularioPorId.has(payload.chave)) {
      med = this.bularioPorId.get(payload.chave);
    } else if (typeof payload === 'object' && payload.nome) {
      med = payload;
    }

    const temFichaCompleta = Boolean(
      med &&
        !med.isFichaBasica &&
        (med.status === 'conferido' || med.completude?.status === 'completa_revisada')
    );
    const isFichaBasica = Boolean(
      med?.isFichaBasica ||
        med?.completude?.status === 'cadastro_basico' ||
        (!temFichaCompleta && !med?.posologiaAdulto)
    );

    const apresentacoesDisponiveis = [];
    if (Array.isArray(med?.apresentacoes) && med.apresentacoes.length > 0) {
      for (const a of med.apresentacoes) {
        const desc = typeof a === 'string' ? a : a.descricao;
        if (desc && !apresentacoesDisponiveis.includes(desc)) apresentacoesDisponiveis.push(desc);
      }
    }
    if (Array.isArray(med?.formulacoes) && med.formulacoes.length > 0) {
      for (const f of med.formulacoes) {
        const desc = typeof f === 'string' ? f : `${f.concentracao || ''} (${f.forma || ''})`.trim();
        if (desc && !apresentacoesDisponiveis.includes(desc)) apresentacoesDisponiveis.push(desc);
      }
    }

    let posologiaInicial = '';
    if (opcoes.posologiaCustom) {
      posologiaInicial = opcoes.posologiaCustom;
    } else if (payload.posologia && payload.posologia !== 'Conforme orientação médica.') {
      posologiaInicial = payload.posologia;
    } else if (payload.posologiaSugerida) {
      posologiaInicial = payload.posologiaSugerida;
    } else if (temFichaCompleta && med?.posologiaAdulto) {
      posologiaInicial = med.posologiaAdulto;
    }

    let quantidadeInicial = '';
    if (opcoes.quantidadeCustom) {
      quantidadeInicial = opcoes.quantidadeCustom;
    } else if (payload.quantidade) {
      quantidadeInicial = payload.quantidade;
    } else if (temFichaCompleta) {
      quantidadeInicial = this.#sugerirQuantidadePadrao(med);
    }

    let duracaoInicial = '';
    if (opcoes.duracaoCustom) {
      duracaoInicial = opcoes.duracaoCustom;
    } else if (payload.duracao) {
      duracaoInicial = payload.duracao;
    } else if (temFichaCompleta) {
      duracaoInicial = 'Uso contínuo / conforme prescrição';
    }

    const novoItem = {
      uid: `rx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      medicamentoId: med?.id || payload.id || null,
      nome: payload.nome || med?.nome || 'Medicamento',
      ativo: payload.ativo || med?.ativo || payload.nome || '',
      concentracao: payload.concentracao || med?.concentracao || (apresentacoesDisponiveis[0] || ''),
      forma: payload.forma || med?.forma || 'Comprimido',
      via: payload.via || med?.via || 'Oral',
      posologia: posologiaInicial,
      quantidade: quantidadeInicial,
      duracao: duracaoInicial,
      orientacoes:
        opcoes.orientacoesCustom ||
        payload.orientacoes ||
        (Array.isArray(med?.orientacoesPaciente) ? med.orientacoesPaciente.join(' ') : ''),
      fonte: opcoes.origem || payload.fonte || med?.lista || 'Lista oficial',
      remumeN: payload.remumeN ?? med?.remumeN ?? null,
      portaria344: Boolean(payload.portaria344 ?? med?.portaria344),
      farmaciaPopular: Boolean(payload.farmaciaPopular ?? med?.farmaciaPopular),
      isFichaBasica,
      temFichaCompleta,
      apresentacoesDisponiveis
    };

    this.itens.push(novoItem);
    this.#salvarEstado();
    this.render();
    return novoItem;
  }

  adicionarEsquemaCompleto(esquema = {}, doencaTitulo = '') {
    if (Array.isArray(esquema.itens) && esquema.itens.length > 0) {
      for (const sub of esquema.itens) {
        this.adicionarMedicamento({
          ...sub,
          fonte: sub.fonte || doencaTitulo || 'Esquema terapêutico'
        });
      }
      return;
    }

    if (esquema.medicamentoId) {
      this.adicionarMedicamento({
        id: esquema.medicamentoId,
        posologia: esquema.posologiaSugerida || esquema.posologia,
        duracao: esquema.duracao,
        quantidade: esquema.quantidade,
        fonte: doencaTitulo || 'Esquema terapêutico'
      });
    }
  }

  removerItem(uid) {
    this.itens = this.itens.filter((item) => item.uid !== uid);
    this.#salvarEstado();
    this.render();
  }

  limparPrescricao() {
    this.itens = [];
    this.#salvarEstado();
    this.render();
  }

  atualizarCampoItem(uid, campo, valor) {
    const alvo = this.itens.find((item) => item.uid === uid);
    if (!alvo) return;
    alvo[campo] = valor;
    this.#salvarEstado();
    this.#atualizarAuditoriaEPrevia();
  }

  trocarApresentacaoItem(uid, novaApresentacao) {
    const alvo = this.itens.find((item) => item.uid === uid);
    if (!alvo) return;
    alvo.concentracao = novaApresentacao;
    if (novaApresentacao.toLowerCase().includes('susp') || novaApresentacao.toLowerCase().includes('xarope')) {
      alvo.forma = 'Suspensão / Xarope';
      alvo.via = 'Oral';
      if (!alvo.quantidade || alvo.quantidade.includes('comprimido')) alvo.quantidade = '01 frasco';
    } else if (novaApresentacao.toLowerCase().includes('gotas')) {
      alvo.forma = 'Solução Gotas';
      alvo.via = 'Oral';
      if (!alvo.quantidade || alvo.quantidade.includes('comprimido')) alvo.quantidade = '01 frasco';
    } else if (novaApresentacao.toLowerCase().includes('creme') || novaApresentacao.toLowerCase().includes('pomada')) {
      alvo.forma = 'Creme / Pomada';
      alvo.via = 'Tópica';
      if (!alvo.quantidade || alvo.quantidade.includes('comprimido')) alvo.quantidade = '01 bisnaga';
    } else if (novaApresentacao.toLowerCase().includes('injet') || novaApresentacao.toLowerCase().includes('ampola')) {
      alvo.forma = 'Solução Injetável';
      alvo.via = 'Injetável';
      if (!alvo.quantidade || alvo.quantidade.includes('comprimido')) alvo.quantidade = '01 ampola';
    }
    this.#salvarEstado();
    this.render();
  }

  #sugerirQuantidadePadrao(med) {
    if (!med) return '30 comprimidos';
    const forma = String(med.forma || '').toLowerCase();
    if (forma.includes('suspens') || forma.includes('xarope') || forma.includes('solu')) {
      return '01 frasco';
    }
    if (forma.includes('creme') || forma.includes('pomada') || forma.includes('gel') || forma.includes('lo')) {
      return '01 bisnaga / frasco';
    }
    if (forma.includes('spray') || forma.includes('inalat') || forma.includes('aerossol')) {
      return '01 dispositivo (200 doses)';
    }
    if (forma.includes('ampola') || forma.includes('injet')) {
      return '01 ampola';
    }
    return '30 comprimidos';
  }

  gerarTextoEsus(incluirOrientacoes = this.incluirOrientacoesNaCopia) {
    if (!this.itens.length) return '';

    const linhas = this.itens.map((item, index) => {
      const num = index + 1;
      const cabecalho = `${num}. ${item.nome}${item.concentracao ? ` ${item.concentracao}` : ''} (${item.forma || 'Forma não especificada'}) — ${item.quantidade || '[QUANTIDADE PENDENTE]'}`;
      const posologiaTexto = item.posologia ? item.posologia : '[POSOLOGIA NÃO INFORMADA — PREENCHIMENTO OBRIGATÓRIO]';
      const duracaoTexto = item.duracao ? ` (${item.duracao})` : '';
      const viaPoso = `   Uso ${viaSemUso(item.via) || 'conforme indicação'}: ${posologiaTexto}${duracaoTexto}`;
      const orient =
        incluirOrientacoes && item.orientacoes
          ? `   Orientação: ${item.orientacoes}`
          : '';
      return [cabecalho, viaPoso, orient].filter(Boolean).join('\n');
    });

    const auditoria = this.getEstadoAuditoria();
    const rodape = [];
    if (auditoria.resumo.exigeReceitaControleEspecial) {
      rodape.push(
        `[ATENÇÃO: Contém fármaco(s) da Portaria 344/98 (${auditoria.resumo.itensPortaria344.join(', ')}) — Emitir Receita de Controle Especial em 2 vias]`
      );
    }
    if (auditoria.resumo.exigeLmeCeaf) {
      rodape.push(
        `[ATENÇÃO: Item(ns) do Componente Especializado CEAF/SC (${auditoria.resumo.itensCeaf.join(', ')}) — Preencher LME + anexar exames do PCDT]`
      );
    }

    return [...linhas, ...(rodape.length ? ['', ...rodape] : [])].join('\n\n');
  }

  #renderPainelContexto() {
    const grupos = [...new Set(PERFIS_PACIENTE.map((p) => p.grupo))];
    const ativos = PERFIS_PACIENTE.filter((p) => this.contexto[p.key]).length;

    return `
<div class="rx-context-bar" role="group" aria-label="Perfil clínico do paciente para auditoria em tempo real">
  <div class="rx-context-bar__topo">
    <span class="rx-context-bar__label">Perfil clínico do paciente <small>(vigilância de interações e Beers)</small></span>
    <span class="rx-context-bar__ativos">${ativos ? `${ativos} perfil(is) ativo(s)` : 'nenhum perfil marcado'}</span>
  </div>
  ${grupos
    .map(
      (g) => `
    <div class="rx-context-grupo">
      <span class="rx-context-grupo__nome">${escapeHtml(g)}</span>
      <div class="rx-context-bar__chips">
        ${PERFIS_PACIENTE.filter((f) => f.grupo === g)
          .map(
            (f) => `
          <label class="rx-ctx-chip ${this.contexto[f.key] ? 'is-checked' : ''}">
            <input type="checkbox" data-rx-ctx="${escapeHtml(f.key)}" ${this.contexto[f.key] ? 'checked' : ''} />
            <span>${escapeHtml(f.label)}</span>
          </label>`
          )
          .join('')}
      </div>
    </div>`
    )
    .join('')}
</div>
`;
  }

  #renderPainelAuditoria(auditoria) {
    const { alertas, resumo } = auditoria;

    if (resumo.totalItens === 0) {
      return `
<div class="rx-audit rx-audit--empty">
  Adicione medicamentos a partir das abas <strong>Esquemas APS</strong>, <strong>Bulário</strong>, <strong>Listas oficiais</strong>, <strong>Farmacoterapia</strong> ou utilize a busca rápida do catálogo acima.
</div>
`;
    }

    const badgesRegulatorios = [];
    if (resumo.exigeReceitaControleEspecial) {
      badgesRegulatorios.push(
        `<span class="ubs-badge ubs-badge--344">Portaria 344/98: Receita em 2 vias (${escapeHtml(resumo.itensPortaria344.join(', '))})</span>`
      );
    }
    if (resumo.exigeLmeCeaf) {
      badgesRegulatorios.push(
        `<span class="ubs-badge ubs-badge--ceaf">CEAF/SC: Exige LME + PCDT (${escapeHtml(resumo.itensCeaf.join(', '))})</span>`
      );
    }
    if (resumo.itensForaRemume.length > 0) {
      badgesRegulatorios.push(
        `<span class="ubs-badge ubs-badge--cat">Atenção REMUME: ${escapeHtml(resumo.itensForaRemume.join(', '))} sem vínculo municipal</span>`
      );
    }

    if (alertas.length === 0) {
      return `
<div class="rx-audit rx-audit--ok">
  <div class="rx-audit__header">
    <strong>✓ Auditoria de Segurança: Nenhum alerta identificado na base consultada</strong>
    <span>${resumo.totalItens} item(ns) avaliado(s)</span>
  </div>
  ${badgesRegulatorios.length ? `<div class="rx-audit__reg">${badgesRegulatorios.join('')}</div>` : ''}
  <p class="rx-audit__disclaimer">${escapeHtml(resumo.notaIsencaoCobertura || 'A ausência de alertas não exclui interações farmacológicas não cadastradas.')}</p>
</div>
`;
    }

    const statusGeralCls =
      resumo.contraindicadas > 0
        ? 'rx-audit--danger'
        : resumo.graves > 0
        ? 'rx-audit--warn'
        : 'rx-audit--info';

    const listaAlertasHtml = alertas
      .map((al) => {
        let sevLabel = 'PRECAUÇÃO';
        let badgeCls = 'rx-alert-sev--warn';
        if (al.gravidade === 'contraindicada' || al.tipo === 'contraindicacao') {
          sevLabel = 'CONTRAINDICAÇÃO CRÍTICA';
          badgeCls = 'rx-alert-sev--danger';
        } else if (al.tipo === 'nao_avaliado' || al.gravidade === 'informativa') {
          sevLabel = 'PARÂMETRO NÃO AVALIADO';
          badgeCls = 'rx-alert-sev--info';
        }

        return `
<div class="rx-alert-item rx-alert-item--${escapeHtml(al.gravidade || 'moderada')}">
  <div class="rx-alert-item__top">
    <span class="rx-alert-sev ${badgeCls}">${sevLabel}</span>
    <strong>${escapeHtml(al.titulo)}</strong>
  </div>
  <div class="rx-alert-item__meds">Envolvidos: ${escapeHtml(al.medicamentos.join(' + '))}</div>
  <p class="rx-alert-item__desc">${escapeHtml(al.justificativa || al.descricao || '')}</p>
  <p class="rx-alert-item__conduta"><strong>Conduta sugerida:</strong> ${escapeHtml(al.conduta)}</p>
  ${al.fonte ? `<small class="rx-alert-item__fonte">Fonte: ${escapeHtml(al.fonte)}</small>` : ''}
</div>
`;
      })
      .join('');

    return `
<div class="rx-audit ${statusGeralCls}">
  <div class="rx-audit__header">
    <strong>⚠ Auditoria Clínica: ${alertas.length} alerta(s) identificado(s)</strong>
    <span>
      ${resumo.contraindicadas ? `${resumo.contraindicadas} contraindicada(s) • ` : ''}
      ${resumo.graves ? `${resumo.graves} grave(s) • ` : ''}
      ${resumo.moderadas ? `${resumo.moderadas} moderada(s) • ` : ''}
      ${resumo.naoAvaliados ? `${resumo.naoAvaliados} não avaliado(s)` : ''}
    </span>
  </div>
  ${badgesRegulatorios.length ? `<div class="rx-audit__reg">${badgesRegulatorios.join('')}</div>` : ''}
  <div class="rx-audit__list">${listaAlertasHtml}</div>
</div>
`;
  }

  #atualizarAuditoriaEPrevia() {
    if (!this.container) return;
    const auditoria = this.getEstadoAuditoria();
    const auditWrap = this.container.querySelector('#rx-audit-wrap');
    const previewEl = this.container.querySelector('#rx-esus-preview');
    if (auditWrap) {
      auditWrap.innerHTML = this.#renderPainelAuditoria(auditoria);
    }
    if (previewEl) {
      previewEl.value = this.gerarTextoEsus();
    }
  }

  render() {
    if (!this.container) return;
    const auditoria = this.getEstadoAuditoria();

    const itensHtml = this.itens.length
      ? this.itens
          .map((item, idx) => {
            const val = this.validarItem(item);
            const pendenciasHtml = !val.valido
              ? `<div class="alerta-completude-basica">
                  <strong>Preenchimento pendente:</strong> ${escapeHtml(val.erros.join(' • '))}
                </div>`
              : '';

            const seletorApresentacoesHtml =
              item.apresentacoesDisponiveis && item.apresentacoesDisponiveis.length > 1
                ? `<label class="rx-field rx-field--full rx-field--apres">
                    <span>Apresentação registrada (${item.apresentacoesDisponiveis.length} disponíveis nas listas oficiais)</span>
                    <select class="input rx-select-apres" data-rx-uid="${escapeHtml(item.uid)}">
                      ${item.apresentacoesDisponiveis
                        .map(
                          (a) =>
                            `<option value="${escapeHtml(a)}" ${item.concentracao === a ? 'selected' : ''}>${escapeHtml(a)}</option>`
                        )
                        .join('')}
                    </select>
                  </label>`
                : '';

            return `
<div class="card rx-item-card ${!val.valido ? 'is-incomplete' : ''}" data-rx-uid="${escapeHtml(item.uid)}">
  <div class="rx-item-card__head">
    <div>
      <span class="rx-item-num">#${idx + 1}</span>
      <strong>${escapeHtml(item.nome)} ${escapeHtml(item.concentracao)}</strong>
      <span class="rx-item-meta">(${escapeHtml(item.forma || 'Forma não especificada')} • Via ${escapeHtml(viaSemUso(item.via))})</span>
      ${item.temFichaCompleta ? `<span class="ubs-badge ubs-badge--code">✓ Ficha Completa</span>` : ''}
      ${item.isFichaBasica ? `<span class="ubs-badge ubs-badge--cat">📋 Cadastro Básico Oficial</span>` : ''}
      ${item.remumeN ? `<span class="ubs-badge ubs-badge--remume">REMUME #${item.remumeN}</span>` : ''}
      ${item.portaria344 ? `<span class="ubs-badge ubs-badge--344">344/98 (2 vias)</span>` : ''}
    </div>
    <button
      type="button"
      class="btn btn--sm btn--outline"
      data-rx-remove="${escapeHtml(item.uid)}"
      title="Remover item da prescrição"
    >
      Remover
    </button>
  </div>

  ${seletorApresentacoesHtml}
  ${pendenciasHtml}

  <div class="rx-item-grid">
    <label class="rx-field">
      <span>Posologia ${item.isFichaBasica ? '<small class="rx-field__req">(digite a dose)</small>' : ''}</span>
      <input
        type="text"
        class="input ${!item.posologia ? 'input--invalid' : ''}"
        data-rx-edit="posologia"
        data-rx-uid="${escapeHtml(item.uid)}"
        placeholder="Ex.: 1 comprimido VO a cada 12 horas"
        value="${escapeHtml(item.posologia)}"
      />
    </label>
    <label class="rx-field">
      <span>Quantidade / Dispensa</span>
      <input
        type="text"
        class="input ${!item.quantidade ? 'input--invalid' : ''}"
        data-rx-edit="quantidade"
        data-rx-uid="${escapeHtml(item.uid)}"
        placeholder="Ex.: 30 comprimidos / 01 frasco"
        value="${escapeHtml(item.quantidade)}"
      />
    </label>
    <label class="rx-field">
      <span>Duração</span>
      <input
        type="text"
        class="input"
        data-rx-edit="duracao"
        data-rx-uid="${escapeHtml(item.uid)}"
        placeholder="Ex.: Por 7 dias / Uso contínuo"
        value="${escapeHtml(item.duracao)}"
      />
    </label>
  </div>

  <div class="rx-item-grid rx-item-grid--bottom">
    <label class="rx-field">
      <span>Via de Administração</span>
      <input
        type="text"
        class="input ${!item.via ? 'input--invalid' : ''}"
        data-rx-edit="via"
        data-rx-uid="${escapeHtml(item.uid)}"
        value="${escapeHtml(viaSemUso(item.via))}"
      />
    </label>
    <label class="rx-field rx-field--full">
      <span>Orientações ao Paciente</span>
      <input
        type="text"
        class="input"
        data-rx-edit="orientacoes"
        data-rx-uid="${escapeHtml(item.uid)}"
        placeholder="Orientações de tomada, com alimentos, etc."
        value="${escapeHtml(item.orientacoes)}"
      />
    </label>
  </div>
</div>
`;
          })
          .join('')
      : '';

    this.container.innerHTML = `
<div class="rx-shell">
  <div class="card rx-header-card">
    <div class="rx-header-top">
      <div>
        <h2 class="rx-title">Prescritor Clínico com Auditoria de Segurança</h2>
        <p class="rx-sub">
          Catálogo unificado do SUS com verificação automática de interações, duplicidades, Critérios de Beers, nefropatia e Portaria 344/98.
        </p>
      </div>
      <div class="rx-header-actions">
        <button type="button" class="btn btn--primary" data-rx-copy-all ${this.itens.length ? '' : 'disabled'}>
          Copiar prescrição
        </button>
        <button type="button" class="btn btn--outline" data-rx-clear ${this.itens.length ? '' : 'disabled'}>
          Limpar Tudo
        </button>
      </div>
    </div>

    <!-- Busca Rápida no Catálogo Unificado -->
    <div class="rx-search-box">
      <label class="rx-field">
        <span>Adicionar Medicamento do Catálogo à Prescrição:</span>
        <input
          type="text"
          id="rx-search-input"
          class="input"
          placeholder="Digite o nome ou princípio ativo (ex: Amoxicilina, Paracetamol, Losartana...)"
          autocomplete="off"
        />
      </label>
      <div id="rx-search-results" class="rx-search-results hidden"></div>
    </div>
  </div>

  ${this.#renderPainelContexto()}
  <div id="rx-audit-wrap">${this.#renderPainelAuditoria(auditoria)}</div>
  <div class="rx-items-list">${itensHtml}</div>

  ${
    this.itens.length
      ? `
    <div class="card rx-preview-card">
      <div class="rx-preview-head">
        <strong>Pré-visualização da prescrição (texto simples formatado para colar)</strong>
        <label class="rx-toggle-orient">
          <input type="checkbox" id="rx-toggle-orientacoes" ${this.incluirOrientacoesNaCopia ? 'checked' : ''} />
          <span>Incluir orientações ao paciente no texto copiado</span>
        </label>
      </div>
      <textarea id="rx-esus-preview" class="input rx-preview-textarea" rows="8" readonly>${escapeHtml(this.gerarTextoEsus())}</textarea>
    </div>
  `
      : ''
  }
</div>
`;
  }

  #buscarNoCatalogo(termoBruto = '') {
    const termo = normalizarAtivo(termoBruto);
    if (!termo || termo.length < 2) return [];

    const resultados = [];
    for (const med of this.catalogo) {
      const nomeNorm = normalizarAtivo(med.nome);
      const ativoNorm = normalizarAtivo(med.ativo || '');
      const classeNorm = normalizarAtivo(med.classe || med.categoria || '');

      if (nomeNorm.includes(termo) || ativoNorm.includes(termo) || classeNorm.includes(termo)) {
        resultados.push(med);
        if (resultados.length >= 10) break;
      }
    }
    return resultados;
  }

  #bindEventos() {
    if (this.container.dataset.rxBound === '1') return;
    this.container.dataset.rxBound = '1';

    this.container.addEventListener('input', (e) => {
      if (e.target.id === 'rx-search-input') {
        const termo = e.target.value;
        const resBox = this.container.querySelector('#rx-search-results');
        if (!resBox) return;

        if (!termo || termo.trim().length < 2) {
          resBox.classList.add('hidden');
          resBox.innerHTML = '';
          return;
        }

        const matches = this.#buscarNoCatalogo(termo);
        if (!matches.length) {
          resBox.classList.remove('hidden');
          resBox.innerHTML = `<div class="rx-search-empty">Nenhum medicamento encontrado para "${escapeHtml(termo)}".</div>`;
          return;
        }

        resBox.classList.remove('hidden');
        resBox.innerHTML = `
<div class="rx-search-dropdown">
  ${matches
    .map(
      (m) => `
    <div class="rx-search-item">
      <div class="rx-search-item__info">
        <strong>${escapeHtml(m.nome)} ${escapeHtml(m.concentracao || '')}</strong>
        <div class="rx-search-item__meta">${escapeHtml(m.forma || 'Formulação')} • ${m.isFichaBasica ? 'Cadastro Básico' : 'Ficha Completa'}</div>
      </div>
      <button type="button" class="btn btn--sm btn--primary" data-rx-add-busca="${escapeHtml(m.id || m.chave)}">
        + Prescrever
      </button>
    </div>`
    )
    .join('')}
</div>`;
        return;
      }

      const campo = e.target.dataset?.rxEdit;
      const uid = e.target.dataset?.rxUid;
      if (campo && uid) {
        this.atualizarCampoItem(uid, campo, e.target.value);
      }
    });

    this.container.addEventListener('change', (e) => {
      const ctxKey = e.target.dataset?.rxCtx;
      if (ctxKey) {
        this.contexto[ctxKey] = Boolean(e.target.checked);
        this.#salvarEstado();
        this.render();
        return;
      }

      if (e.target.classList.contains('rx-select-apres')) {
        const uid = e.target.dataset.rxUid;
        if (uid) {
          this.trocarApresentacaoItem(uid, e.target.value);
        }
        return;
      }

      if (e.target.id === 'rx-toggle-orientacoes') {
        this.incluirOrientacoesNaCopia = Boolean(e.target.checked);
        this.#atualizarAuditoriaEPrevia();
      }
    });

    this.container.addEventListener('click', (e) => {
      const addBuscaBtn = e.target.closest('[data-rx-add-busca]');
      if (addBuscaBtn) {
        const idOuChave = addBuscaBtn.dataset.rxAddBusca;
        const med = this.bularioPorId.get(idOuChave);
        if (med) {
          this.adicionarMedicamento(med);
          const input = this.container.querySelector('#rx-search-input');
          const resBox = this.container.querySelector('#rx-search-results');
          if (input) input.value = '';
          if (resBox) {
            resBox.classList.add('hidden');
            resBox.innerHTML = '';
          }
        }
        return;
      }

      const removeBtn = e.target.closest('[data-rx-remove]');
      if (removeBtn) {
        this.removerItem(removeBtn.dataset.rxRemove);
        return;
      }

      const clearBtn = e.target.closest('[data-rx-clear]');
      if (clearBtn) {
        if (this.itens.length > 0 && confirm('Deseja realmente limpar toda a prescrição?')) {
          this.limparPrescricao();
        }
        return;
      }

      const copyBtn = e.target.closest('[data-rx-copy-all]');
      if (copyBtn) {
        const check = this.validarPrescricaoCompleta();

        if (check.itensInvalidos.length > 0) {
          const listaNomes = check.itensInvalidos.map((i) => i.item.nome).join(', ');
          alert(
            `EMISSÃO IMPEDIDA:\n\nExistem itens com preenchimento obrigatório pendente (${listaNomes}).\nInforme a posologia, via e quantidade antes de copiar a prescrição.`
          );
          return;
        }

        if (check.contraindicadas.length > 0) {
          const motivos = check.contraindicadas.map((c) => `• ${c.titulo}`).join('\n');
          const confirmar = confirm(
            `ATENÇÃO DE SEGURANÇA FARMACOLÓGICA:\n\nA prescrição contém contraindicação(ões) crítica(s) detectada(s):\n${motivos}\n\nConfirma que há justificativa clínica excepcional e monitoramento intensivo para prosseguir com a cópia?`
          );
          if (!confirmar) return;
        }

        const texto = this.gerarTextoEsus();
        if (!texto) return;

        const original = copyBtn.textContent.trim();
        copiarTexto(texto).then(() => {
          copyBtn.textContent = '✓ Prescrição Copiada!';
          setTimeout(() => {
            copyBtn.textContent = original;
          }, 1800);
        });
      }
    });
  }
}

export default PrescritorEsus;
