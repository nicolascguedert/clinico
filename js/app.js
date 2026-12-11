/**
 * js/app.js
 * Orquestrador principal do Guia Clínico do Internato (v3.11.0 - Sessão 23: Integração Documentos Clínicos ↔ SOAP, Listas Oficiais & Roteamento Spotlight)
 */

import { BULARIO_COMPLETO } from '../data/bulario-completo.js';
import { DOENCAS_UBS } from '../data/doencas-ubs.js';
import { normalizarMedicamento, normalizarDoenca, STATUS_COMPLETUDE } from '../data/schema-ubs.js';
import { REMUME_TUBARAO } from '../data/remume-tubarao.js';
import { enriquecerBulario, unificarBularioComIndice } from '../data/enriquecer-bulario.js';
import { Farmacoterapia } from './farmacoterapia.js';
import { chaveDoNome, obterIndice } from './farmaco-index.js';
import * as ListasOficiais from './listas-oficiais.js';
import * as PrescritorMod from './prescritor-esus.js';
import { CalculadorasUbs } from './calculadoras-ubs.js';
import { ModelosDocumentos, GuiaEvolucao } from './modelos-consulta.js';
import { EvolucaoSoap } from './evolucao-soap.js';
import { ModoEstudo } from './estudar.js';
import { AssistenteIa } from './assistente-ia.js';

/* ---------- Construção do Catálogo Unificado ---------- */
const INDICE = obterIndice();
const BULARIO_BASE = enriquecerBulario(BULARIO_COMPLETO.map(normalizarMedicamento), REMUME_TUBARAO);
const BULARIO = unificarBularioComIndice(BULARIO_BASE, INDICE);
const DOENCAS = DOENCAS_UBS.map(normalizarDoenca);

const BULARIO_MAP = new Map();
for (const m of BULARIO) {
  BULARIO_MAP.set(m.id, m);
  if (m.chave && !BULARIO_MAP.has(m.chave)) {
    BULARIO_MAP.set(m.chave, m);
  }
}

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
  soap: null,
  guiaEvolucao: null,
  farmaco: null,
  estudo: null,
  assistente: null,
  deferredPwaPrompt: null,
  spotlightIndex: -1,
  spotlightItems: []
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

/* ======================================================================
   TEMA ESCURO / CLARO PERSISTENTE
   ====================================================================== */
function initTheme() {
  const savedTheme = localStorage.getItem('guia_clinico_theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
  aplicarTema(initialTheme);

  document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'light';
    const nextTheme = currentTheme === 'dark' ? 'light' : 'dark';
    aplicarTema(nextTheme);
    mostrarToast(`Tema ${nextTheme === 'dark' ? 'escuro' : 'claro'} ativado.`);
  });
}

function aplicarTema(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('guia_clinico_theme', theme);
  const icon = document.getElementById('theme-icon');
  if (icon) {
    icon.textContent = theme === 'dark' ? '☀️' : '🌙';
  }
}

/* ======================================================================
   PWA OFFLINE, CONECTIVIDADE E SERVICE WORKER (v3.11.0)
   ====================================================================== */
function initPwa() {
  const netBadge = document.getElementById('network-badge');
  const btnInstall = document.getElementById('btn-install-pwa');
  const swBanner = document.getElementById('sw-update-banner');
  const btnReloadSw = document.getElementById('btn-reload-sw');

  function atualizarConexao() {
    if (!netBadge) return;
    const isOnline = navigator.onLine;
    netBadge.textContent = isOnline ? 'Online' : 'Offline';
    netBadge.classList.toggle('status-pill--online', isOnline);
    netBadge.classList.toggle('status-pill--offline', !isOnline);
    if (!isOnline) {
      mostrarToast('Modo offline ativo: navegando no catálogo e protocolos em cache local. Recursos de nuvem e IA online suspensos até reconexão.');
    }
  }

  window.addEventListener('online', () => {
    atualizarConexao();
    mostrarToast('Conexão à internet restabelecida: aplicativo online.');
  });
  window.addEventListener('offline', atualizarConexao);
  atualizarConexao();

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    appState.deferredPwaPrompt = e;
    if (btnInstall) btnInstall.classList.remove('hidden');
  });

  btnInstall?.addEventListener('click', async () => {
    if (!appState.deferredPwaPrompt) return;
    appState.deferredPwaPrompt.prompt();
    const { outcome } = await appState.deferredPwaPrompt.userChoice;
    if (outcome === 'accepted') {
      mostrarToast('Instalando o Guia Clínico no dispositivo...');
    }
    appState.deferredPwaPrompt = null;
    btnInstall.classList.add('hidden');
  });

  window.addEventListener('appinstalled', () => {
    if (btnInstall) btnInstall.classList.add('hidden');
    mostrarToast('Guia Clínico instalado com sucesso na tela inicial!');
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      reg.addEventListener('updatefound', () => {
        const newWorker = reg.installing;
        if (!newWorker) return;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            if (swBanner) swBanner.classList.remove('hidden');
          }
        });
      });
    }).catch((err) => {
      console.warn('Falha no registro do Service Worker:', err);
    });

    btnReloadSw?.addEventListener('click', () => {
      navigator.serviceWorker.getRegistration().then((reg) => {
        if (reg?.waiting) {
          reg.waiting.postMessage({ type: 'SKIP_WAITING' });
        }
      });
    });

    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
  }
}

/* ======================================================================
   BUSCA GLOBAL UNIFICADA (SPOTLIGHT / CTRL+K)
   ====================================================================== */
function initSpotlight() {
  const modal = document.getElementById('modal-busca-global');
  const input = document.getElementById('spotlight-input');
  const resultsContainer = document.getElementById('spotlight-results');
  const btnOpen = document.getElementById('btn-open-busca');
  const btnClose = document.getElementById('spotlight-btn-close');

  if (!modal || !input || !resultsContainer) return;

  function abrirModal() {
    modal.classList.remove('hidden');
    input.value = '';
    renderResultadosSpotlight('');
    input.focus();
  }

  function fecharModal() {
    modal.classList.add('hidden');
    appState.spotlightIndex = -1;
  }

  btnOpen?.addEventListener('click', abrirModal);
  btnClose?.addEventListener('click', fecharModal);

  modal.addEventListener('click', (e) => {
    if (e.target === modal) fecharModal();
  });

  window.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (modal.classList.contains('hidden')) {
        abrirModal();
      } else {
        fecharModal();
      }
      return;
    }

    if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
      fecharModal();
      return;
    }

    if (!modal.classList.contains('hidden')) {
      const items = resultsContainer.querySelectorAll('.spotlight-item');
      if (!items.length) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        appState.spotlightIndex = (appState.spotlightIndex + 1) % items.length;
        atualizarSelecaoSpotlight(items);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        appState.spotlightIndex = (appState.spotlightIndex - 1 + items.length) % items.length;
        atualizarSelecaoSpotlight(items);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (appState.spotlightIndex >= 0 && items[appState.spotlightIndex]) {
          items[appState.spotlightIndex].click();
        }
      }
    }
  });

  input.addEventListener('input', (e) => {
    renderResultadosSpotlight(e.target.value);
  });
}

function atualizarSelecaoSpotlight(items) {
  items.forEach((it, idx) => {
    const isSel = idx === appState.spotlightIndex;
    it.classList.toggle('is-selected', isSel);
    if (isSel) it.scrollIntoView({ block: 'nearest' });
  });
}

function renderResultadosSpotlight(termoBruto) {
  const container = document.getElementById('spotlight-results');
  if (!container) return;

  const termo = normalizarTexto(termoBruto);
  appState.spotlightIndex = 0;

  const catalogoCalculadoras = [
    { id: 'pediatria', nome: 'Dose Pediátrica', desc: 'Amoxicilina, dipirona, paracetamol, azitromicina, ibuprofeno' },
    { id: 'renal', nome: 'CKD-EPI 2021 & Cockcroft-Gault', desc: 'Taxa de filtração glomerular e ajuste posológico' },
    { id: 'curb65', nome: 'CURB-65 / CRB-65', desc: 'Gravidade na pneumonia comunitária e local de tratamento' },
    { id: 'wellsTvp', nome: 'Escore de Wells TVP', desc: 'Probabilidade clínica de trombose venosa profunda' },
    { id: 'wellsTep', nome: 'Escore de Wells TEP', desc: 'Probabilidade de tromboembolismo pulmonar' },
    { id: 'cha2', nome: 'CHA₂DS₂-VASc', desc: 'Risco de AVC isquêmico na fibrilação atrial' },
    { id: 'hasbled', nome: 'Escore HAS-BLED', desc: 'Risco de sangramento maior em anticoagulação' },
    { id: 'childPugh', nome: 'Escore de Child-Pugh', desc: 'Estratificação de cirrose e reserva funcional hepática' },
    { id: 'rcv', nome: 'Risco Cardiovascular APS', desc: 'Estratificação de risco global para dislipidemia e HAS' }
  ];

  const atalhosDocumentos = [
    { sub: 'enc', id: 'enc-sisreg-cardio', titulo: 'Encaminhamento SISREG: Cardiologia Adulto', desc: 'Critérios de regulação, ECG e exames obrigatórios' },
    { sub: 'enc', id: 'enc-sisreg-nefro', titulo: 'Encaminhamento SISREG: Nefrologia Adulto', desc: 'DRC G3b–G5, RAC e ultrassonografia renal' },
    { sub: 'enc', id: 'enc-sisreg-endocrino', titulo: 'Encaminhamento SISREG: Endocrinologia Adulto', desc: 'DM2 em insulinoterapia plena e nódulos tireoidianos' },
    { sub: 'exa', id: 'exa-ex-has-dm', titulo: 'Pedido de Exames: Rotina Anual HAS & DM2', desc: 'HbA1c, creatinina/TFG, RAC, perfil lipídico e ECG' },
    { sub: 'exa', id: 'exa-ex-prenatal-1tri', titulo: 'Pedido de Exames: Pré-Natal 1º Trimestre', desc: 'Tipagem, Coombs, sorologias, EAS, urocultura e USG' },
    { sub: 'ate', id: 'ate-atestado-afastamento', titulo: 'Atestado Médico de Afastamento (CFM 1.658)', desc: 'Modelo legal com sigilo de CID-10 por padrão' },
    { sub: 'ate', id: 'ate-laudo-lme-ceaf', titulo: 'Laudo LME / CEAF (Alto Custo SES/SC)', desc: 'Solicitação de medicamentos especializados e PCDT' },
    { sub: 'ate', id: 'ate-relatorio-medico-pcd-inss', titulo: 'Relatório Médico Pericial (INSS / PCD)', desc: 'Descrição de limitações funcionais e CID-10 autorizado' }
  ];

  const resultados = [];

  for (const calc of catalogoCalculadoras) {
    if (!termo || normalizarTexto(calc.nome).includes(termo) || normalizarTexto(calc.desc).includes(termo)) {
      resultados.push({
        tipo: 'Calculadora',
        titulo: calc.nome,
        sub: calc.desc,
        acao: () => {
          ativarAba('calculadoras');
          appState.calculadoras?.ativarSubAba(calc.id);
        }
      });
    }
  }

  if (termo) {
    for (const doc of atalhosDocumentos) {
      const alvo = normalizarTexto(`${doc.titulo} ${doc.desc} sisreg atestado lme exame`);
      if (alvo.includes(termo)) {
        resultados.push({
          tipo: 'Documento SUS',
          titulo: doc.titulo,
          sub: doc.desc,
          acao: () => {
            ativarAba('documentos');
            appState.documentos?.abrirItem(doc.sub, doc.id);
          }
        });
      }
    }
  }

  for (const med of BULARIO) {
    const apresTexto = (med.apresentacoes || []).map((a) => a.descricao).join(' ');
    const alvo = normalizarTexto(`${med.nome} ${med.ativo || ''} ${med.concentracao || ''} ${med.categoria || ''} ${med.classe || ''} ${med.posologiaAdulto || ''} ${apresTexto}`);
    if (termo && alvo.includes(termo)) {
      const subTexto = med.posologiaAdulto
        ? `${med.forma || ''} • ${med.posologiaAdulto.slice(0, 65)}...`
        : `${med.classe || med.categoria || 'Cadastro Oficial'} • ${med.listasOficiais ? med.listasOficiais.join(', ') : 'Lista SUS'}`;

      resultados.push({
        tipo: med.isFichaBasica ? 'Fármaco (Oficial)' : 'Fármaco (Bulário)',
        titulo: `${med.nome} ${med.concentracao || ''}`.trim(),
        sub: subTexto,
        acao: () => {
          ativarAba('bulario');
          const searchInput = document.getElementById('bulario-search');
          if (searchInput) {
            searchInput.value = med.nome;
            appState.buscaBulario = med.nome;
            renderBulario();
          }
        }
      });
      if (resultados.length >= 20) break;
    }
  }

  for (const doenca of DOENCAS) {
    const alvo = normalizarTexto(`${doenca.titulo} ${doenca.categoria} ${doenca.ciap2.join(' ')} ${doenca.cid10.join(' ')}`);
    if (termo && alvo.includes(termo)) {
      resultados.push({
        tipo: 'Protocolo APS',
        titulo: doenca.titulo,
        sub: `CIAP-2: ${doenca.ciap2.join(', ')} | CID-10: ${doenca.cid10.join(', ')}`,
        acao: () => {
          ativarAba('protocolos');
          const searchInput = document.getElementById('doenca-search');
          if (searchInput) {
            searchInput.value = doenca.titulo;
            appState.buscaDoenca = doenca.titulo;
            renderDoencas();
          }
        }
      });
      if (resultados.length >= 26) break;
    }
  }

  if (!termo || 'ia assistente chat robo inteligencia estudo'.includes(termo)) {
    resultados.push({
      tipo: 'Assistente IA',
      titulo: 'Assistente Inteligente Educacional',
      sub: 'Tire dúvidas acadêmicas, explore protocolos e resolva questões com apoio de IA',
      acao: () => {
        ativarAba('assistente');
      }
    });
  }

  if (!termo || 'casos quiz estudo flashcards raciocinio simulacao'.includes(termo)) {
    resultados.push({
      tipo: 'Modo Estudo',
      titulo: 'Casos Progressivos & Raciocínio Clínico APS',
      sub: 'Simulação sequencial de conduta ambulatorial e tomada de decisão no SUS',
      acao: () => {
        ativarAba('estudo');
        appState.estudo?.ativarSubAba('casos');
      }
    });
  }

  if (!resultados.length) {
    container.innerHTML = `<div class="empty-state">Nenhum resultado encontrado para "${escapeHtml(termoBruto)}".</div>`;
    return;
  }

  container.innerHTML = resultados
    .map(
      (r, idx) => `
<button type="button" class="spotlight-item ${idx === 0 ? 'is-selected' : ''}" data-spotlight-idx="${idx}">
  <div class="spotlight-item-main">
    <span class="spotlight-item-title">${escapeHtml(r.titulo)}</span>
    <span class="spotlight-item-sub">${escapeHtml(r.sub)}</span>
  </div>
  <span class="spotlight-item-badge">${escapeHtml(r.tipo)}</span>
</button>
`
    )
    .join('');

  appState.spotlightItems = resultados;

  container.querySelectorAll('.spotlight-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = parseInt(btn.dataset.spotlightIdx, 10);
      const item = appState.spotlightItems[idx];
      if (item?.acao) {
        item.acao();
        document.getElementById('modal-busca-global')?.classList.add('hidden');
      }
    });
  });
}

/* ======================================================================
   PRESCRITOR & BULÁRIO & DOENÇAS
   ====================================================================== */
function criarInstanciaPrescritor() {
  const Cls = PrescritorMod.PrescritorEsus || PrescritorMod.default;
  const rxContainer = document.getElementById('rx-root');

  if (typeof Cls === 'function') {
    return new Cls(rxContainer, {
      bulario: BULARIO,
      indice: INDICE,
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

  if (badge) badge.textContent = String(total);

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

  appState.soap?.atualizarContadorPrescricao?.();
}

export function adicionarAoPrescritor(medicamentoId, opcoes = {}) {
  let med = BULARIO_MAP.get(medicamentoId);
  if (!med && INDICE && typeof INDICE.obterEntidade === 'function') {
    const ent = INDICE.obterEntidade(medicamentoId);
    if (ent) {
      med = {
        id: ent.chave,
        nome: ent.nome,
        ativo: ent.chave,
        concentracao: '',
        forma: 'Comprimido',
        via: 'Oral',
        isFichaBasica: true,
        apresentacoes: INDICE.obterApresentacoes(ent.chave),
        completude: ent.completude,
        lista: ent.completude?.fontes ? ent.completude.fontes.join(', ') : 'Lista Oficial'
      };
    }
  }

  if (!med) {
    mostrarToast(`Medicamento "${medicamentoId}" não encontrado no catálogo.`);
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
  mostrarToast(`Adicionado à prescrição: ${med.nome} ${med.concentracao || ''}${labelOrigem}`);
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
  if (med.completude?.status === STATUS_COMPLETUDE.COMPLETA_REVISADA || (!med.isFichaBasica && med.status === 'conferido')) {
    badges.push(`<span class="ubs-badge ubs-badge--code">✓ Ficha Completa</span>`);
  } else if (med.completude?.status === STATUS_COMPLETUDE.PARCIAL) {
    badges.push(`<span class="ubs-badge ubs-badge--code">⚡ Ficha Parcial</span>`);
  } else {
    badges.push(`<span class="ubs-badge ubs-badge--code">📋 Cadastro Básico</span>`);
  }

  if (med.categoria) badges.push(`<span class="ubs-badge ubs-badge--cat">${escapeHtml(med.categoria)}</span>`);
  if (med.remumeN) badges.push(`<span class="ubs-badge ubs-badge--remume">REMUME #${med.remumeN}</span>`);
  if (med.farmaciaPopular) badges.push(`<span class="ubs-badge ubs-badge--fp">Farmácia Popular</span>`);
  if (med.portaria344) badges.push(`<span class="ubs-badge ubs-badge--344">Portaria 344/98</span>`);
  if (med.tipo === 'fitoterapico') badges.push(`<span class="ubs-badge ubs-badge--cat">🌿 Fitoterápico</span>`);
  return badges.join('');
}

function renderBulario() {
  const listEl = document.getElementById('bulario-list');
  const countEl = document.getElementById('bulario-count');
  if (!listEl) return;

  const termo = normalizarTexto(appState.buscaBulario);

  function apresTexto(m) {
    return (m.apresentacoes || []).map((a) => a.descricao).join(' ');
  }

  const filtrados = BULARIO.filter((med) => {
    if (appState.categoriaBulario && med.categoria !== appState.categoriaBulario) return false;

    const f = appState.filtroEspecialBulario;
    if (f === 'remume' && !med.remumeN && !med.proveniencia?.remume) return false;
    if (f === 'rename' && !med.proveniencia?.rename && !(med.listasOficiais || []).includes('RENAME 2024')) return false;
    if (f === 'ceaf' && !med.proveniencia?.ceaf && !(med.listasOficiais || []).includes('REME-CEAF SC')) return false;
    if (f === '344' && !med.portaria344) return false;
    if (f === 'fp' && !med.farmaciaPopular) return false;
    if (f === 'antibiotico' && !med.antimicrobiano) return false;
    if (f === 'completa' && med.completude?.status !== STATUS_COMPLETUDE.COMPLETA_REVISADA && (med.isFichaBasica || med.status !== 'conferido')) return false;
    if (f === 'basica' && !med.isFichaBasica && med.completude?.status !== STATUS_COMPLETUDE.CADASTRO_BASICO) return false;
    if (f === 'parcial' && med.completude?.status !== STATUS_COMPLETUDE.PARCIAL) return false;
    if (f === 'fitoterapico' && med.tipo !== 'fitoterapico') return false;

    if (!termo) return true;

    const condicoesTexto = (med.condicoesNomes || []).join(' ');
    const alvo = normalizarTexto(
      `${med.nome} ${med.ativo || ''} ${med.concentracao || ''} ${med.categoria || ''} ${med.classe || ''} ${med.indicacoes || ''} ${med.posologiaAdulto || ''} ${apresTexto(med)} ${condicoesTexto}`
    );
    return termo.split(' ').every((p) => alvo.includes(p));
  });

  const totalFiltrados = filtrados.length;
  const completas = filtrados.filter((m) => !m.isFichaBasica && (m.status === 'conferido' || m.completude?.status === STATUS_COMPLETUDE.COMPLETA_REVISADA)).length;
  const basicasOuParciais = totalFiltrados - completas;

  if (countEl) {
    countEl.textContent = `${totalFiltrados} medicamento(s) no catálogo • ${completas} monografia(s) completa(s) • ${basicasOuParciais} cadastro(s) oficial(is) básico(s)`;
  }

  if (!filtrados.length) {
    listEl.innerHTML = `<div class="empty-state">Nenhum medicamento encontrado no catálogo para este filtro.</div>`;
    return;
  }

  listEl.innerHTML = filtrados
    .map((med) => {
      if (med.isFichaBasica) {
        const apresentacoesHtml = (med.apresentacoes && med.apresentacoes.length > 0)
          ? `<div class="med-formulacoes">
               <strong>Apresentações registradas nas listas oficiais:</strong>
               <ul class="med-formulacoes__list">
                 ${med.apresentacoes.map((a) => `<li>${escapeHtml(a.descricao)} <em class="med-formulacoes__origem">(${escapeHtml(a.origens.join(', '))})</em></li>`).join('')}
               </ul>
             </div>`
          : `<div class="med-formulacoes"><em>Apresentação individualizada na lista oficial.</em></div>`;

        const condicoesHtml = (med.condicoesNomes && med.condicoesNomes.length > 0)
          ? `<p class="med-card__condicoes"><strong>Condições clínicas associadas no guia:</strong> ${escapeHtml(med.condicoesNomes.slice(0, 6).join(', '))}${med.condicoesNomes.length > 6 ? '...' : ''}</p>`
          : '';

        return `
<article class="card med-card med-card--basico" data-med-id="${escapeHtml(med.id)}">
  <div class="med-card__header">
    <div>
      <div class="med-card__badges">${renderBadgesMedicamento(med)}</div>
      <h3 class="med-card__title">${escapeHtml(med.nome)}</h3>
      <p class="med-card__sub">
        ${escapeHtml(med.classe || med.categoria || 'Princípio Ativo Oficial')} • Listas: ${escapeHtml(med.listasOficiais ? med.listasOficiais.join(', ') : med.lista)}
      </p>
    </div>
    <div class="med-card__acoes">
      <button class="btn btn--sm btn--primary" type="button" data-add-med="${escapeHtml(med.id)}">
        + Prescrever
      </button>
      <button class="btn btn--sm btn--outline" type="button" data-fx-abrir="${escapeHtml(chaveDoNome(med.nome) || med.chave || '')}" title="Doenças, listas, interações e monitorização deste remédio">
        🔁 Farmacoterapia
      </button>
    </div>
  </div>
  ${apresentacoesHtml}
  <div class="med-card__body">
    ${condicoesHtml}
    <div class="alerta-completude-basica">
      <strong>Cadastro oficial básico:</strong> Monografia clínica detalhada ainda não estruturada no Bulário da UBS. Consulte o protocolo oficial da lista de dispensação antes da prescrição.
    </div>
  </div>
</article>
`;
      }

      const outrasFormulacoes = (med.formulacoes || []).filter((f) => f.medicamentoId !== med.id);
      const formulacoesHtml = outrasFormulacoes.length
        ? `<div class="med-formulacoes"><strong>Outras apresentações:</strong> ${outrasFormulacoes
            .map((f) => `${escapeHtml(f.concentracao || '')} (${escapeHtml(f.forma || '')})`)
            .join(' • ')}</div>`
        : '';

      return `
<article class="card med-card" data-med-id="${escapeHtml(med.id)}">
  <div class="med-card__header">
    <div>
      <div class="med-card__badges">${renderBadgesMedicamento(med)}</div>
      <h3 class="med-card__title">${escapeHtml(med.nome)} ${escapeHtml(med.concentracao || '')}</h3>
      <p class="med-card__sub">${escapeHtml(med.forma || '')} • Via ${escapeHtml(String(med.via || '').replace(/^uso\s+/i, '').trim())} • ${escapeHtml(med.lista || '')}</p>
    </div>
    <div class="med-card__acoes">
      <button class="btn btn--sm btn--primary" type="button" data-add-med="${escapeHtml(med.id)}">
        + Prescrever
      </button>
      <button class="btn btn--sm btn--outline" type="button" data-fx-abrir="${escapeHtml(chaveDoNome(med.nome) || med.chave || '')}" title="Doenças, listas, interações e monitorização deste remédio">
        🔁 Farmacoterapia
      </button>
    </div>
  </div>
  ${formulacoesHtml}
  <div class="med-card__body">
    <p><strong>Posologia Adulto:</strong> ${escapeHtml(med.posologiaAdulto || 'Consulte protocolo')}</p>
    ${med.posologiaPediatrica ? `<p><strong>Pediatria:</strong> ${escapeHtml(med.posologiaPediatrica)}</p>` : ''}
    ${med.ajusteRenal ? `<p><strong>Ajuste Renal:</strong> ${escapeHtml(med.ajusteRenal)}</p>` : ''}
    <p><strong>Contraindicações:</strong> ${escapeHtml(Array.isArray(med.contraindicacoes) ? med.contraindicacoes.join('; ') : '')}</p>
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
    if (appState.categoriaDoenca && d.categoria !== appState.categoriaDoenca) return false;
    if (!termo) return true;
    const medsNomes = d.esquemasFarmacologicos
      .map((e) => BULARIO_MAP.get(e.medicamentoId)?.nome || e.medicamentoId)
      .join(' ');
    const alvo = normalizarTexto(`${d.titulo} ${d.categoria} ${d.ciap2.join(' ')} ${d.cid10.join(' ')} ${medsNomes}`);
    return termo.split(' ').every((p) => alvo.includes(p));
  });

  if (countEl) countEl.textContent = `${filtradas.length} protocolo(s) clínico(s) estruturado(s) da APS`;

  if (!filtradas.length) {
    listEl.innerHTML = `<div class="empty-state">Nenhum protocolo encontrado para a busca.</div>`;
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
              const tituloMed = med ? `${med.nome} ${med.concentracao || ''} (${med.forma || ''})` : esq.medicamentoId;
              const posol = esq.posologia || esq.esquema || '';
              return `
<div class="rx-scheme-item">
  <div>
    <strong>${escapeHtml(tituloMed)}</strong>
    <div class="rx-scheme-item__poso">${escapeHtml(posol)} ${esq.duracao ? `• <em>${escapeHtml(esq.duracao)}</em>` : ''}</div>
  </div>
  <button class="btn btn--sm btn--primary" type="button" data-add-med="${escapeHtml(esq.medicamentoId)}" data-origem="${escapeHtml(`${doenca.titulo} • ${nomeGrupo}`)}">
    + Prescrever
  </button>
</div>
`;
            })
            .join('');

          return `
<div class="rx-scheme-group">
  <span class="rx-scheme-group__title">${escapeHtml(nomeGrupo)}</span>
  <div>${itensHtml}</div>
</div>
`;
        })
        .join('');

      const escopoHtml = doenca.escopoPopulacao
        ? `<div class="doenca-card__escopo"><strong>População-alvo:</strong> ${escapeHtml(doenca.escopoPopulacao)}</div>`
        : '';

      const diagHtml = doenca.criteriosDiagnosticos.length
        ? `<div class="doenca-card__diag"><strong>Critérios Diagnósticos:</strong> ${escapeHtml(doenca.criteriosDiagnosticos.join(' '))}</div>`
        : '';

      const examesNaoHtml = doenca.examesNaoIndicados && doenca.examesNaoIndicados.length
        ? `<div class="doenca-card__exames-nao"><strong>🚫 Não solicitar de rotina:</strong> ${escapeHtml(doenca.examesNaoIndicados.join(' '))}</div>`
        : '';

      const condutaNaoFarmHtml = doenca.condutaNaoFarmacologica && doenca.condutaNaoFarmacologica.length
        ? `<div class="doenca-card__conduta-nao-farm"><strong>Medidas Não Farmacológicas:</strong><ul class="doenca-card__lista">${doenca.condutaNaoFarmacologica.map((c) => `<li>${escapeHtml(c)}</li>`).join('')}</ul></div>`
        : '';

      const alarmeHtml = doenca.sinaisAlarme.length
        ? `<div class="alerta-alarme">
             <strong>⚠️ Sinais de Alarme & Gravidade:</strong> ${escapeHtml(doenca.sinaisAlarme.join(' '))}
           </div>`
        : '';

      const fonteHtml = doenca.rastreabilidade?.fonteOficial
        ? `<div class="doenca-card__fonte">
             <strong>Fonte Oficial:</strong> ${escapeHtml(doenca.rastreabilidade.fonteOficial)} (${escapeHtml(String(doenca.rastreabilidade.ano || ''))})
           </div>`
        : '';

      return `
<article class="card doenca-card" data-doenca-id="${escapeHtml(doenca.id)}">
  <div class="doenca-card__header">
    <div>
      <span class="ubs-badge ubs-badge--cat">${escapeHtml(doenca.categoria)}</span>
      <span class="ubs-badge ubs-badge--code">CIAP-2: ${escapeHtml(doenca.ciap2.join(', '))}</span>
      <span class="ubs-badge ubs-badge--code">CID-10: ${escapeHtml(doenca.cid10.join(', '))}</span>
      <h3 class="doenca-card__title">${escapeHtml(doenca.titulo)}</h3>
      ${escopoHtml}
    </div>
  </div>
  ${diagHtml}
  ${examesNaoHtml}
  ${condutaNaoFarmHtml}
  <div class="doenca-card__esquemas">${esquemasHtml}</div>
  ${alarmeHtml}
  ${fonteHtml}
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

  const selFiltroEspecial = document.getElementById('bulario-filtro-especial');
  if (selFiltroEspecial) {
    selFiltroEspecial.innerHTML = `
      <option value="">Todos os status e listas</option>
      <option value="completa">Apenas Fichas Completas Revisadas</option>
      <option value="basica">Apenas Cadastros Básicos (Oficiais)</option>
      <option value="remume">REMUME Tubarão</option>
      <option value="rename">RENAME 2024</option>
      <option value="ceaf">REME-CEAF SC (Alto Custo)</option>
      <option value="fp">Farmácia Popular</option>
      <option value="344">Portaria 344/98 (Controlados)</option>
      <option value="antibiotico">Antimicrobianos</option>
      <option value="fitoterapico">Fitoterápicos RENAME</option>
    `;
  }

  const selCatDoenca = document.getElementById('doenca-categoria');
  if (selCatDoenca) {
    const cats = [...new Set(DOENCAS.map((d) => d.categoria).filter(Boolean))].sort();
    selCatDoenca.innerHTML =
      `<option value="">Todas as áreas (${DOENCAS.length} protocolos)</option>` +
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
  initTheme();
  initPwa();
  initSpotlight();

  appState.prescritor = criarInstanciaPrescritor();

  const calcContainer = document.getElementById('calculadoras-root');
  if (calcContainer) {
    appState.calculadoras = new CalculadorasUbs(calcContainer, {
      prescritor: appState.prescritor,
      onToast: mostrarToast,
      onNavigateTab: (tabId) => {
        const destino = tabId === 'prescritor' ? 'prescricao' : tabId;
        ativarAba(destino);
        mostrarToast('Item enviado para a prescrição.');
      },
      onSendToSoap: (payload) => {
        if (appState.soap?.inserirResultadoCalculadora(payload)) {
          ativarAba('soap');
          mostrarToast(`Resultado (${payload.titulo}) inserido na Evolução SOAP!`);
        }
      }
    });
  }

  const docContainer = document.getElementById('documentos-root');
  if (docContainer) {
    appState.documentos = new ModelosDocumentos(docContainer, {
      onToast: mostrarToast,
      onSendToSoap: (payload) => {
        if (appState.soap?.inserirDocumentoClinico(payload)) {
          ativarAba('soap');
          mostrarToast(`${payload.tipo || 'Documento'} registrado no Plano (P) da Evolução SOAP!`);
        }
      }
    });
  }

  const guiaEvoContainer = document.getElementById('guia-evolucao-root');
  if (guiaEvoContainer) {
    appState.guiaEvolucao = new GuiaEvolucao(guiaEvoContainer, {
      onToast: mostrarToast
    });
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

  const estudoRoot = document.getElementById('estudo-root');
  if (estudoRoot) {
    appState.estudo = new ModoEstudo(estudoRoot, {
      onToast: mostrarToast,
      onNavigateTab: (tabId) => ativarAba(tabId)
    });
  }

  const assistenteRoot = document.getElementById('assistente-root');
  if (assistenteRoot) {
    appState.assistente = new AssistenteIa(assistenteRoot, {
      onToast: mostrarToast,
      onNavigateTab: (tabId) => ativarAba(tabId),
      indice: INDICE,
      bulario: BULARIO,
      doencas: DOENCAS
    });
  }

  try {
    const contas = {
      protocolos: DOENCAS.length,
      bulario: BULARIO.length,
      farmacos: INDICE.entidades.size,
      doencas: INDICE.condicoes.filter((c) => c.comp).length,
      calculadoras: 9
    };
    document.querySelectorAll('[data-conta]').forEach((el) => {
      if (contas[el.dataset.conta] !== undefined) el.textContent = contas[el.dataset.conta];
    });
  } catch {}

  document.addEventListener('click', (ev) => {
    const alvo = ev.target.closest('[data-ir-aba]');
    if (alvo) document.querySelector(`.tab-btn[data-tab="${alvo.dataset.irAba}"]`)?.click();

    const alvoCalc = ev.target.closest('[data-ir-calc]');
    if (alvoCalc && appState.calculadoras) {
      ativarAba('calculadoras');
      appState.calculadoras.ativarSubAba(alvoCalc.dataset.irCalc);
    }
  });

  popularFiltrosCategorias();
  bindEventosGlobais();
  renderBulario();
  renderDoencas();

  const listasRoot = document.getElementById('listas-oficiais-root');
  if (listasRoot) {
    ListasOficiais.initListasOficiais(listasRoot, {
      onToast: mostrarToast,
      onAddPrescricao: (medId, opcoes) => adicionarAoPrescritor(medId, opcoes)
    });
  }

  atualizarBadgePrescritor();

  if (window.location.hash) {
    const hashAba = window.location.hash.replace(/^#/, '');
    if (['farmaco', 'protocolos', 'bulario', 'listas', 'prescricao', 'calculadoras', 'documentos', 'soap', 'estudo', 'assistente'].includes(hashAba)) {
      ativarAba(hashAba);
    }
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}