/**
 * js/app.js
 * Orquestrador principal do Guia Clínico & Prescritor UBS (v2.9.0)
 */

import { BULARIO_COMPLETO } from '../data/bulario-completo.js';
import { DOENCAS_UBS } from '../data/doencas-ubs.js';
import { normalizarMedicamento, normalizarDoenca } from '../data/schema-ubs.js';
import { REMUME_TUBARAO } from '../data/remume-tubarao.js';
import { enriquecerBulario } from '../data/enriquecer-bulario.js';
import { Farmacoterapia } from './farmacoterapia.js';
import { GuiasSus } from './guias-sus.js';
import { chaveDoNome } from './farmaco-index.js';
import * as ListasOficiais from './listas-oficiais.js';
import * as PrescritorMod from './prescritor-esus.js';
import { CalculadorasUbs } from './calculadoras-ubs.js';
import { DocumentosUbs } from './documentos-ubs.js';
import { EvolucaoSoap } from './evolucao-soap.js';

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
  soap: null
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

  if (badge) {
    badge.textContent = String(total);
  }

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
  mostrarToast(`Adicionado ao e-SUS: ${med.nome} ${med.concentracao}${labelOrigem}`);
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
    `${adicionados} medicamento(s) do esquema "${grupoEsquema}" adicionados ao e-SUS.`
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
  if (med.categoria) {
    badges.push(`<span class="ubs-badge ubs-badge--cat">${escapeHtml(med.categoria)}</span>`);
  }
  if (med.remumeN) {
    badges.push(`<span class="ubs-badge ubs-badge--remume">REMUME #${med.remumeN}</span>`);
  }
  if (med.farmaciaPopular) {
    badges.push(`<span class="ubs-badge ubs-badge--fp">Farmácia Popular</span>`);
  }
  if (med.portaria344) {
    badges.push(`<span class="ubs-badge ubs-badge--344">Portaria 344/98</span>`);
  }
  if (med.aware) {
    const cls =
      med.aware === 'Access'
        ? 'ubs-badge--aware-access'
        : med.aware === 'Watch'
          ? 'ubs-badge--aware-watch'
          : 'ubs-badge--aware-reserve';
    badges.push(`<span class="ubs-badge ${cls}">AWaRe: ${escapeHtml(med.aware)}</span>`);
  }
  if (med.status === 'rascunho') {
    badges.push(`<span class="ubs-badge ubs-badge--draft">Rascunho</span>`);
  }
  return badges.join('');
}

function renderBulario() {
  const listEl = document.getElementById('bulario-list');
  const countEl = document.getElementById('bulario-count');
  if (!listEl) return;

  const termo = normalizarTexto(appState.buscaBulario);
  const filtrados = BULARIO.filter((med) => {
    if (appState.categoriaBulario && med.categoria !== appState.categoriaBulario) {
      return false;
    }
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

  if (countEl) {
    countEl.textContent = `${filtrados.length} apresentação(ões) no bulário`;
  }

  if (!filtrados.length) {
    listEl.innerHTML = `<div class="card">Nenhum medicamento encontrado no bulário para este filtro.</div>`;
    return;
  }

  listEl.innerHTML = filtrados
    .map((med) => {
      const outrasFormulacoes = (med.formulacoes || []).filter(
        (f) => f.medicamentoId !== med.id
      );
      const formulacoesHtml = outrasFormulacoes.length
        ? `<div class="med-formulacoes"><strong>Outras apresentações:</strong> ${outrasFormulacoes
            .map((f) => `${escapeHtml(f.concentracao)} (${escapeHtml(f.forma)})`)
            .join(' • ')}</div>`
        : '';

      return `
        <article class="card med-card" data-med-id="${escapeHtml(med.id)}">
          <div class="med-card__header">
            <div>
              <div class="med-card__badges">${renderBadgesMedicamento(med)}</div>
              <h3 class="med-card__title">${escapeHtml(med.nome)} ${escapeHtml(med.concentracao)}</h3>
              <p class="med-card__sub">${escapeHtml(med.forma)} • Via ${escapeHtml(String(med.via || '').replace(/^uso\s+/i, '').trim())} • ${escapeHtml(med.lista)}</p>
            </div>
            <div class="med-card__acoes">
              <button class="btn btn--sm btn--primary" type="button" data-add-med="${escapeHtml(med.id)}">
                + Prescrever e-SUS
              </button>
              <button class="btn btn--sm" type="button" data-fx-abrir="${escapeHtml(chaveDoNome(med.nome) || '')}" title="Doenças, listas, interações e monitorização deste remédio">
                🔁 Doenças e interações
              </button>
            </div>
          </div>

          ${formulacoesHtml}

          <div class="med-card__body">
            <p><strong>Posologia Adulto:</strong> ${escapeHtml(med.posologiaAdulto)}</p>
            ${med.posologiaPediatrica ? `<p><strong>Pediatria:</strong> ${escapeHtml(med.posologiaPediatrica)}</p>` : ''}
            ${med.ajusteRenal ? `<p><strong>Ajuste Renal:</strong> ${escapeHtml(med.ajusteRenal)}</p>` : ''}
            <p><strong>Contraindicações:</strong> ${escapeHtml(med.contraindicacoes.join('; '))}</p>
            <p><strong>Orientações ao Paciente:</strong> ${escapeHtml(med.orientacoesPaciente.join('; '))}</p>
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
    if (appState.categoriaDoenca && d.categoria !== appState.categoriaDoenca) {
      return false;
    }
    if (!termo) return true;
    const medsNomes = d.esquemasFarmacologicos
      .map((e) => BULARIO_MAP.get(e.medicamentoId)?.nome || e.medicamentoId)
      .join(' ');
    const alvo = normalizarTexto(
      `${d.titulo} ${d.categoria} ${d.ciap2.join(' ')} ${d.cid10.join(' ')} ${medsNomes}`
    );
    return termo.split(' ').every((p) => alvo.includes(p));
  });

  if (countEl) {
    countEl.textContent = `${filtradas.length} protocolo(s) clínico(s)`;
  }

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
              const tituloMed = med
                ? `${med.nome} ${med.concentracao} (${med.forma})`
                : esq.medicamentoId;

              const altsHtml =
                esq.alternativaIds && esq.alternativaIds.length
                  ? `<div class="rx-scheme-item__alts"><strong>Alternativas:</strong> ${esq.alternativaIds
                      .map((altId) => {
                        const altMed = BULARIO_MAP.get(altId);
                        const altLabel = altMed
                          ? `${altMed.nome} ${altMed.concentracao}`
                          : altId;
                        return `<button class="btn-link-rx" type="button" data-add-med="${escapeHtml(altId)}" data-origem="${escapeHtml(doenca.titulo)}">+ ${escapeHtml(altLabel)}</button>`;
                      })
                      .join(' • ')}</div>`
                  : '';

              return `
                <div class="rx-scheme-item">
                  <div class="rx-scheme-item__info">
                    <div class="rx-scheme-item__head">
                      <strong>${escapeHtml(tituloMed)}</strong>
                      ${esq.linha ? `<span class="ubs-badge ubs-badge--cat">${escapeHtml(esq.linha)}</span>` : ''}
                      ${med?.remumeN ? `<span class="ubs-badge ubs-badge--remume">REMUME #${med.remumeN}</span>` : ''}
                    </div>
                    <div class="rx-scheme-item__poso">${escapeHtml(esq.posologia)} ${esq.duracao ? `• <em>${escapeHtml(esq.duracao)}</em>` : ''}</div>
                    ${esq.observacao ? `<div class="rx-scheme-item__obs">${escapeHtml(esq.observacao)}</div>` : ''}
                    ${altsHtml}
                  </div>
                  <button
                    class="btn btn--sm btn--primary"
                    type="button"
                    data-add-med="${escapeHtml(esq.medicamentoId)}"
                    data-origem="${escapeHtml(`${doenca.titulo} • ${nomeGrupo}`)}"
                  >
                    + Prescrever
                  </button>
                </div>
              `;
            })
            .join('');

          const btnLoteHtml =
            itens.length > 1
              ? `<button
                  class="btn btn--sm btn--accent"
                  type="button"
                  data-add-esquema-doenca="${escapeHtml(doenca.id)}"
                  data-add-esquema-grupo="${escapeHtml(nomeGrupo)}"
                >
                  + Prescrever Esquema Completo (${itens.length})
                </button>`
              : '';

          return `
            <div class="rx-scheme-group">
              <div class="rx-scheme-group__header">
                <span class="rx-scheme-group__title">${escapeHtml(nomeGrupo)}</span>
                ${btnLoteHtml}
              </div>
              <div class="rx-scheme-group__list">${itensHtml}</div>
            </div>
          `;
        })
        .join('');

      const avulsosHtml =
        doenca.medicamentosAvulsos && doenca.medicamentosAvulsos.length
          ? `
            <div class="rx-avulsos-box">
              <div class="rx-avulsos-box__title">Medicamentos Avulsos / Sintomáticos / Suporte</div>
              <div class="rx-avulsos-box__list">
                ${doenca.medicamentosAvulsos
                  .map((av) => {
                    const med = BULARIO_MAP.get(av.medicamentoId);
                    const nomeMed = med
                      ? `${med.nome} ${med.concentracao}`
                      : av.medicamentoId;
                    return `
                      <div class="rx-avulso-item">
                        <div>
                          <strong>${escapeHtml(nomeMed)}</strong>
                          <span class="ubs-badge ubs-badge--fp">${escapeHtml(av.indicacao)}</span>
                          ${av.posologiaSugerida ? `<div class="rx-scheme-item__poso">${escapeHtml(av.posologiaSugerida)}</div>` : ''}
                          ${av.observacao ? `<div class="rx-scheme-item__obs">${escapeHtml(av.observacao)}</div>` : ''}
                        </div>
                        <button
                          class="btn btn--sm btn--outline"
                          type="button"
                          data-add-med="${escapeHtml(av.medicamentoId)}"
                          data-origem="${escapeHtml(`${doenca.titulo} • Avulso`)}"
                        >
                          + Prescrever Avulso
                        </button>
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>
          `
          : '';

      return `
        <article class="card doenca-card" data-doenca-id="${escapeHtml(doenca.id)}">
          <div class="doenca-card__header">
            <div>
              <div class="doenca-card__codes">
                <span class="ubs-badge ubs-badge--cat">${escapeHtml(doenca.categoria)}</span>
                <span class="ubs-badge ubs-badge--code">CIAP-2: ${escapeHtml(doenca.ciap2.join(', '))}</span>
                <span class="ubs-badge ubs-badge--code">CID-10: ${escapeHtml(doenca.cid10.join(', '))}</span>
              </div>
              <h3 class="doenca-card__title">${escapeHtml(doenca.titulo)}</h3>
            </div>
          </div>

          <div class="doenca-card__grid">
            <div>
              <strong>Critérios Diagnósticos:</strong>
              <ul>${doenca.criteriosDiagnosticos.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul>
            </div>
            <div>
              <strong>Exames Iniciais & Não-Farmacológico:</strong>
              <ul>
                ${doenca.examesIniciais.map((e) => `<li><em>Exame:</em> ${escapeHtml(e)}</li>`).join('')}
                ${doenca.condutaNaoFarmacologica.map((n) => `<li>${escapeHtml(n)}</li>`).join('')}
              </ul>
            </div>
          </div>

          <div class="doenca-card__schemes">
            <h4>Esquemas Terapêuticos (e-SUS PEC)</h4>
            ${esquemasHtml}
            ${avulsosHtml}
          </div>

          <div class="doenca-card__footer">
            <div class="doenca-card__alarm">
              <strong>Sinais de Alarme / Encaminhamento:</strong> ${escapeHtml(doenca.sinaisAlarme.join(' • '))}
            </div>
            <div class="doenca-card__follow">
              <strong>Seguimento na APS:</strong> ${escapeHtml(doenca.seguimento)}
            </div>
          </div>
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
  appState.prescritor = criarInstanciaPrescritor();

  const calcContainer = document.getElementById('calculadoras-root');
  if (calcContainer) {
    appState.calculadoras = new CalculadorasUbs(calcContainer, {
      prescritor: appState.prescritor,
      onNavigateTab: (tabId) => {
        const destino = tabId === 'prescritor' ? 'prescricao' : tabId;
        ativarAba(destino);
        mostrarToast('Item enviado para o Prescritor e-SUS.');
      }
    });
  }

  const docContainer = document.getElementById('documentos-root');
  if (docContainer) {
    appState.documentos = new DocumentosUbs(docContainer);
  }

  const soapContainer = document.getElementById('soap-root');
  if (soapContainer) {
    appState.soap = new EvolucaoSoap(soapContainer, {
      prescritor: appState.prescritor,
      onToast: mostrarToast
    });
  }

  const farmacoRoot = document.getElementById('farmaco-root');
  if (farmacoRoot) {
    appState.farmaco = new Farmacoterapia(farmacoRoot, { onToast: mostrarToast });
  }
  const guiasRoot = document.getElementById('guias-root');
  if (guiasRoot) {
    appState.guias = new GuiasSus(guiasRoot);
  }

  popularFiltrosCategorias();
  bindEventosGlobais();
  renderBulario();
  renderDoencas();

  const listasRoot = document.getElementById('listas-oficiais-root');
  if (listasRoot && typeof ListasOficiais.initListasOficiais === 'function') {
    ListasOficiais.initListasOficiais(listasRoot, {
      onAddToRx: ({ id, fonte }) => adicionarAoPrescritor(id, { origem: fonte })
    });
  } else if (listasRoot && typeof ListasOficiais.renderOfficialShell === 'function') {
    ListasOficiais.renderOfficialShell(listasRoot, {
      onAddToRx: ({ id, fonte }) => adicionarAoPrescritor(id, { origem: fonte })
    });
    ListasOficiais.renderOfficialResults?.();
  }

  atualizarBadgePrescritor();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}