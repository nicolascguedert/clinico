/**
 * js/prescritor-esus.js
 * Prescritor Clínico e-SUS PEC com Auditoria Farmacoterapêutica em Tempo Real (v2.6.0 - Fase 6)
 */

import { BULARIO_COMPLETO } from '../data/bulario-completo.js';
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

// O bulário grava a via como "Uso Oral"; aqui tiramos o "Uso " para não duplicar ("Uso Uso Oral").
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
    const listaBulario = Array.isArray(options.bulario) ? options.bulario : BULARIO_COMPLETO;
    this.bularioPorId = new Map(listaBulario.map((m) => [m.id, m]));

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
      return Array.isArray(parsed) ? parsed : [];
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

  getEstadoAuditoria() {
    return analisarInteracoesPrescricao(this.itens, this.contexto);
  }

  aplicarPerfilClinico(flags = {}) {
    this.contexto = { ...this.contexto, ...flags };
    this.#salvarEstado();
    this.render();
  }

  adicionarMedicamento(payload = {}, opcoes = {}) {
    const med = payload.id ? this.bularioPorId.get(payload.id) : null;

    const novoItem = {
      uid: `rx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      medicamentoId: med?.id || payload.id || null,
      nome: payload.nome || med?.nome || 'Medicamento',
      ativo: payload.ativo || med?.ativo || payload.nome || '',
      concentracao: payload.concentracao || med?.concentracao || '',
      forma: payload.forma || med?.forma || 'Comprimido',
      via: payload.via || med?.via || 'Oral',
      posologia:
        opcoes.posologiaCustom ||
        payload.posologia ||
        payload.posologiaSugerida ||
        med?.posologiaAdulto ||
        'Conforme orientação médica.',
      quantidade: opcoes.quantidadeCustom || payload.quantidade || this.#sugerirQuantidadePadrao(med),
      duracao: opcoes.duracaoCustom || payload.duracao || 'Uso contínuo / conforme prescrição',
      orientacoes:
        opcoes.orientacoesCustom ||
        payload.orientacoes ||
        (Array.isArray(med?.orientacoesPaciente) ? med.orientacoesPaciente.join(' ') : ''),
      fonte: opcoes.origem || payload.fonte || med?.lista || 'Lista oficial',
      remumeN: payload.remumeN ?? med?.remumeN ?? null,
      portaria344: Boolean(payload.portaria344 ?? med?.portaria344),
      farmaciaPopular: Boolean(payload.farmaciaPopular ?? med?.farmaciaPopular)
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
      const cabecalho = `${num}. ${item.nome}${item.concentracao ? ` ${item.concentracao}` : ''} (${item.forma}) — ${item.quantidade}`;
      const viaPoso = `   Uso ${viaSemUso(item.via)}: ${item.posologia}${item.duracao ? ` (${item.duracao})` : ''}`;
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
          <span class="rx-context-bar__label">Perfil do paciente <small>(os alertas se ajustam a ele)</small></span>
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
          Adicione medicamentos a partir das abas <strong>Esquemas APS</strong>, <strong>Bulário</strong>, <strong>Listas oficiais</strong>, <strong>Farmacoterapia</strong> ou <strong>Calculadoras</strong> para auditoria automática de interações, duplicidades e segurança.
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
        `<span class="ubs-badge ubs-badge--cat">Atenção REMUME: ${escapeHtml(resumo.itensForaRemume.join(', '))} sem vínculo com a REMUME municipal</span>`
      );
    }

    if (alertas.length === 0) {
      return `
        <div class="rx-audit rx-audit--ok">
          <div class="rx-audit__header">
            <strong>✓ Auditoria Farmacoterapêutica: Nenhuma interação grave, duplicidade ou contraindicação detectada</strong>
            <span>${resumo.totalItens} item(ns) avaliado(s)</span>
          </div>
          ${badgesRegulatorios.length ? `<div class="rx-audit__reg">${badgesRegulatorios.join('')}</div>` : ''}
        </div>
      `;
    }

    const statusGeralCls =
      resumo.contraindicadas > 0 || resumo.graves > 0
        ? 'rx-audit--danger'
        : 'rx-audit--warn';

    const listaAlertasHtml = alertas
      .map((al) => {
        const sevLabel =
          al.gravidade === 'contraindicada'
            ? 'CONTRAINDICADA'
            : al.gravidade === 'grave'
              ? 'GRAVE'
              : 'MODERADA';
        return `
          <div class="rx-alert-item rx-alert-item--${escapeHtml(al.gravidade)}">
            <div class="rx-alert-item__top">
              <span class="rx-alert-sev">${sevLabel}</span>
              <strong>${escapeHtml(al.titulo)}</strong>
            </div>
            <div class="rx-alert-item__meds">Envolvidos: ${escapeHtml(al.medicamentos.join(' + '))}</div>
            <p class="rx-alert-item__desc">${escapeHtml(al.descricao)}</p>
            <p class="rx-alert-item__conduta"><strong>Conduta sugerida:</strong> ${escapeHtml(al.conduta)}</p>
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
            ${resumo.moderadas ? `${resumo.moderadas} moderada(s)` : ''}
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
          .map(
            (item, idx) => `
              <div class="card rx-item-card" data-rx-uid="${escapeHtml(item.uid)}">
                <div class="rx-item-card__head">
                  <div>
                    <span class="rx-item-num">#${idx + 1}</span>
                    <strong>${escapeHtml(item.nome)} ${escapeHtml(item.concentracao)}</strong>
                    <span class="rx-item-meta">(${escapeHtml(item.forma)} • Via ${escapeHtml(viaSemUso(item.via))})</span>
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

                <div class="rx-item-grid">
                  <label class="rx-field">
                    <span>Posologia</span>
                    <input
                      type="text"
                      class="input"
                      data-rx-edit="posologia"
                      data-rx-uid="${escapeHtml(item.uid)}"
                      value="${escapeHtml(item.posologia)}"
                    />
                  </label>
                  <label class="rx-field">
                    <span>Quantidade / Dispensa</span>
                    <input
                      type="text"
                      class="input"
                      data-rx-edit="quantidade"
                      data-rx-uid="${escapeHtml(item.uid)}"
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
                      value="${escapeHtml(item.duracao)}"
                    />
                  </label>
                </div>

                <label class="rx-field rx-field--full">
                  <span>Orientações ao Paciente</span>
                  <input
                    type="text"
                    class="input"
                    data-rx-edit="orientacoes"
                    data-rx-uid="${escapeHtml(item.uid)}"
                    value="${escapeHtml(item.orientacoes)}"
                  />
                </label>
              </div>
            `
          )
          .join('')
      : '';

    this.container.innerHTML = `
      <div class="rx-shell">
        <div class="card rx-header-card">
          <div class="rx-header-top">
            <div>
              <h2 class="rx-title">Simulador de prescrição com auditoria clínica</h2>
              <p class="rx-sub">
                Verificação automática de interações (Stabilis), duplicidades, Critérios de Beers, gestação, função renal e Portaria 344/98.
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

          ${this.#renderPainelContexto()}
          <div id="rx-audit-wrap">${this.#renderPainelAuditoria(auditoria)}</div>
        </div>

        <div class="rx-items-list">${itensHtml}</div>

        ${
          this.itens.length
            ? `
              <div class="card rx-preview-card">
                <div class="rx-preview-head">
                  <strong>Pré-visualização da prescrição (texto simples, pronto para colar)</strong>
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

  #bindEventos() {
    if (this.container.dataset.rxBound === '1') return;
    this.container.dataset.rxBound = '1';

    this.container.addEventListener('change', (e) => {
      const ctxKey = e.target.dataset?.rxCtx;
      if (ctxKey) {
        this.contexto[ctxKey] = Boolean(e.target.checked);
        this.#salvarEstado();
        this.render();
        return;
      }

      if (e.target.id === 'rx-toggle-orientacoes') {
        this.incluirOrientacoesNaCopia = Boolean(e.target.checked);
        this.#atualizarAuditoriaEPrevia();
      }
    });

    this.container.addEventListener('input', (e) => {
      const campo = e.target.dataset?.rxEdit;
      const uid = e.target.dataset?.rxUid;
      if (campo && uid) {
        this.atualizarCampoItem(uid, campo, e.target.value);
      }
    });

    this.container.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-rx-remove]');
      if (removeBtn) {
        this.removerItem(removeBtn.dataset.rxRemove);
        return;
      }

      const clearBtn = e.target.closest('[data-rx-clear]');
      if (clearBtn) {
        this.limparPrescricao();
        return;
      }

      const copyBtn = e.target.closest('[data-rx-copy-all]');
      if (copyBtn) {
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