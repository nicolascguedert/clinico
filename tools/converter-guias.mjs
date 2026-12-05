#!/usr/bin/env node
/**
 * tools/converter-guias.mjs
 * Converte os 4 guias de texto em fontes/*.txt em módulos de dados:
 *
 *   data/guia-remume.js                    ← fontes/mapeamento-162-remume.txt
 *   data/farmacoterapia-bidirecional.js    ← fontes/guia-farmacoterapia-bidirecional.txt
 *   data/guias-texto.js                    ← fontes/guia-rename-2024.txt + fontes/guia-ceaf-sc.txt
 *
 * Uso:  node tools/converter-guias.mjs
 *
 * Os arquivos gerados usam JSON.stringify, que escapa quebras de linha e aspas
 * corretamente (nunca gera string JS quebrada). Se você atualizar um .txt em
 * fontes/, rode o comando de novo e publique os data/*.js gerados.
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = (nome) => fs.readFileSync(path.join(ROOT, 'fontes', nome), 'utf8').replace(/\r\n/g, '\n');

/* ------------------------------------------------------------------ */
/* utilidades                                                          */
/* ------------------------------------------------------------------ */

// Remove marcadores de citação "[1, 3]" vindos da ferramenta de origem.
export function limpar(texto = '') {
  return String(texto)
    .replace(/\s*\[\d+(?:\s*,\s*\d+)*\]/g, '')
    .replace(/\s+([.,;:])/g, '$1')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

// Remove **negrito**/*itálico* para campos que serão usados como título/chave.
export function semMarcacao(texto = '') {
  return limpar(texto).replace(/\*\*/g, '').replace(/(^|[^*])\*([^*]+)\*/g, '$1$2').trim();
}

function slug(texto = '') {
  return String(texto)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function recuo(linha) {
  return linha.match(/^ */)[0].length;
}

/* ------------------------------------------------------------------ */
/* 1) Mapeamento dos 162 itens da REMUME                               */
/* ------------------------------------------------------------------ */

const ROTULOS_162 = {
  'Doenças/Indicações': 'indicacoes',
  'Fluxo Inverso': 'fluxoInverso',
  'Múltiplas Indicações': 'multiplas',
  'CEAF/Emergência': 'ceaf',
  Uso: 'uso',
  Alerta: 'alerta'
};

export function converterMapeamento162(texto) {
  const linhas = texto.split('\n');
  const itens = [];
  let atual = null;
  let blocoAtual = 'Geral';
  const criterios = [];
  let emCriterios = false;

  for (const linha of linhas) {
    const bloco = linha.match(/^###\s+BLOCO\s+\d+:\s*(.+)$/);
    if (bloco) {
      blocoAtual = semMarcacao(bloco[1]).replace(/\s*\(ITENS.*$/i, '');
      continue;
    }
    if (/^###\s+CRIT[ÉE]RIOS DE INTEGRA/i.test(linha)) {
      emCriterios = true;
      atual = null;
      continue;
    }

    if (!emCriterios) {
      const cab = linha.match(/^(\d+)\.\s+\*\*(.+?)\s*\[[\d, ]+\]:\*\*/);
      if (cab) {
        atual = { n: Number(cab[1]), nome: semMarcacao(cab[2]), bloco: blocoAtual, campos: {} };
        itens.push(atual);
        continue;
      }
      const campo = linha.match(/^\s+\*\s+\*([^*]+?):\*\s*(.*)$/);
      if (campo && atual) {
        const rotulo = campo[1].trim();
        const chave = ROTULOS_162[rotulo] || slug(rotulo);
        atual.campos[chave] = limpar(campo[2]);
      }
    } else {
      // "* **Falha Terapêutica na UBS:**" / "  * *Osteoporose (...):* texto"
      const topo = linha.match(/^\*\s+\*\*(.+?):\*\*\s*$/);
      if (topo) {
        criterios.push({ titulo: semMarcacao(topo[1]), itens: [] });
        continue;
      }
      const sub = linha.match(/^\s+\*\s+(.*)$/);
      if (sub && criterios.length) {
        const m = sub[1].match(/^\*(.+?):\*\s*(.*)$/);
        criterios[criterios.length - 1].itens.push(
          m ? { rotulo: semMarcacao(m[1]), texto: semMarcacao(m[2]) } : { rotulo: '', texto: semMarcacao(sub[1]) }
        );
      }
    }
  }

  return {
    itens: itens.map((i) => ({
      n: i.n,
      nome: i.nome,
      bloco: i.bloco,
      indicacoes: i.campos.indicacoes || '',
      fluxoInverso: i.campos.fluxoInverso || '',
      multiplas: i.campos.multiplas || '',
      ceaf: i.campos.ceaf || '',
      uso: i.campos.uso || '',
      alerta: i.campos.alerta || '',
      ...Object.fromEntries(
        Object.entries(i.campos).filter(([k]) => !['indicacoes', 'fluxoInverso', 'multiplas', 'ceaf', 'uso', 'alerta'].includes(k))
      )
    })),
    criterios
  };
}

/* ------------------------------------------------------------------ */
/* 2) Guia de Farmacoterapia Bidirecional                              */
/* ------------------------------------------------------------------ */

function dividirSecoes(texto) {
  const linhas = texto.split('\n');
  const secoes = [];
  let atual = { titulo: '', linhas: [] };
  for (const l of linhas) {
    if (/^## /.test(l)) {
      secoes.push(atual);
      atual = { titulo: l.replace(/^## /, '').trim(), linhas: [] };
    } else atual.linhas.push(l);
  }
  secoes.push(atual);
  return secoes;
}

/** Converte um bloco de bullets (com sub-bullets) em [{rotulo, texto, filhos:[{rotulo,texto}]}] */
function bulletsParaItens(linhas) {
  const itens = [];
  let pai = null;
  for (const l of linhas) {
    if (!/^\s*\*\s+/.test(l)) continue;
    const nivel = recuo(l);
    const corpo = l.replace(/^\s*\*\s+/, '');
    // "**Rótulo:** resto"  |  "*Rótulo:* resto"  |  "texto"
    let rotulo = '';
    let texto = corpo;
    const negrito = corpo.match(/^\*\*(.+?)\*\*:?\s*(.*)$/);
    const italico = corpo.match(/^\*(.+?):\*\s*(.*)$/);
    if (negrito) {
      rotulo = negrito[1].replace(/:$/, '');
      texto = negrito[2];
    } else if (italico) {
      rotulo = italico[1];
      texto = italico[2];
    }
    const item = { rotulo: semMarcacao(rotulo), texto: semMarcacao(texto), filhos: [] };
    if (nivel === 0) {
      itens.push(item);
      pai = item;
    } else if (pai) {
      pai.filhos.push({ rotulo: item.rotulo, texto: item.texto });
    }
  }
  return itens;
}

function eEncaminhamentoEspecialista(r) {
  return /^encaminhar para especialista/i.test(r);
}
function eEncaminhamentoEmergencia(r) {
  return /^encaminhar (imediatamente )?para emerg/i.test(r);
}

function converterFluxo1(secao) {
  const condicoes = [];
  const linhas = secao.linhas;
  let grupo = null;
  let area = '';
  let i = 0;

  const bloco = (ini) => {
    const out = [];
    let j = ini;
    while (j < linhas.length && !/^#{3,4} /.test(linhas[j])) {
      out.push(linhas[j]);
      j++;
    }
    return { linhas: out, fim: j };
  };

  while (i < linhas.length) {
    const l = linhas[i];
    const h3 = l.match(/^### ([ABC])\.\s*(.+)$/);
    if (h3) {
      grupo = { A: 'CBAF', B: 'ESPECIALIZADO', C: 'EMERGENCIA' }[h3[1]];
      i++;
      if (h3[1] === 'C') {
        // lista numerada com sub-bullets
        const { linhas: corpo, fim } = bloco(i);
        let areaC = '';
        for (const c of corpo) {
          const num = c.match(/^\d+\.\s+\*\*(.+?):?\*\*\s*$/);
          if (num) {
            areaC = semMarcacao(num[1]);
            continue;
          }
          const sub = c.match(/^\s+\*\s+(.*)$/);
          if (sub && areaC) {
            const txt = semMarcacao(sub[1]);
            const titulo = txt.split(/[:(]/)[0].trim().replace(/\.$/, '');
            condicoes.push({
              id: `emerg-${slug(titulo)}`,
              grupo: 'EMERGENCIA',
              area: areaC,
              titulo,
              blocos: [{ titulo: 'Conduta inicial na UBS e encaminhamento', itens: [{ rotulo: '', texto: txt }] }],
              encaminharEspecialista: '',
              encaminharEmergencia: txt
            });
          }
        }
        i = fim;
      }
      continue;
    }

    const h4 = l.match(/^#### (\d+)\.\s*(.+)$/);
    if (h4 && grupo) {
      const { linhas: corpo, fim } = bloco(i + 1);
      const titulo = semMarcacao(h4[2]);
      const itens = bulletsParaItens(corpo);

      if (grupo === 'CBAF') {
        const blocos = [];
        let esp = '';
        let eme = '';
        for (const it of itens) {
          if (eEncaminhamentoEspecialista(it.rotulo)) esp = it.texto || it.filhos.map((f) => f.texto).join(' ');
          else if (eEncaminhamentoEmergencia(it.rotulo)) eme = it.texto || it.filhos.map((f) => f.texto).join(' ');
          else {
            const filhos = it.filhos.length ? it.filhos : [];
            const sub = filhos.length ? filhos : it.texto ? [{ rotulo: '', texto: it.texto }] : [];
            blocos.push({ titulo: it.rotulo, itens: sub });
          }
        }
        condicoes.push({
          id: `cbaf-${slug(titulo)}`,
          grupo,
          area: 'Atenção Primária',
          titulo,
          blocos,
          encaminharEspecialista: esp,
          encaminharEmergencia: eme
        });
      } else if (grupo === 'ESPECIALIZADO') {
        area = titulo;
        for (const it of itens) {
          condicoes.push({
            id: `esp-${slug(it.rotulo)}`,
            grupo,
            area,
            titulo: it.rotulo,
            blocos: [{ titulo: '', itens: it.filhos.length ? it.filhos : [{ rotulo: '', texto: it.texto }] }],
            encaminharEspecialista: '',
            encaminharEmergencia: ''
          });
        }
      }
      i = fim;
      continue;
    }
    i++;
  }
  return condicoes;
}

function converterTabelaFluxo2(secao) {
  const linhas = secao.linhas.filter((l) => /^\|/.test(l)).slice(2);
  return linhas.map((l) => {
    const cel = l.split('|').slice(1, -1).map((c) => c.trim());
    const rotulo = semMarcacao(cel[0]);
    // Nomes entre parênteses separados por vírgula (ex.: "Colírios de Glaucoma (Timolol, Latanoprosta, ...)")
    const internos = [...rotulo.matchAll(/\(([^()]*,[^()]*)\)/g)].flatMap((m) => m[1].split(/\s*,\s*/));
    const medicamentos = [
      ...rotulo
        .split(/\s*\/\s*|\s*,\s*(?![^()]*\))/)
        .map((m) => m.replace(/\(.*?\)/g, '').trim())
        .filter(Boolean),
      ...internos.map((m) => m.trim()).filter(Boolean)
    ];
    return {
      medicamentosRotulo: semMarcacao(cel[0]),
      medicamentos,
      classe: semMarcacao(cel[1]),
      diagnosticos: semMarcacao(cel[2])
        .split(/,\s*(?![^()]*\))/)
        .map((d) => d.replace(/\.$/, '').trim())
        .filter(Boolean)
    };
  });
}

function converterMulti(secao) {
  const itens = [];
  let atual = null;
  for (const l of secao.linhas) {
    const cab = l.match(/^(\d+)\.\s+\*\*(.+?)\s*(?:\[[\d, ]+\])?:\*\*/);
    if (cab) {
      const completo = semMarcacao(cab[2]);
      const m = completo.match(/^(.+?)\s*\((.+)\)\s*$/);
      atual = {
        nome: (m ? m[1] : completo).trim(),
        classe: m ? m[2].trim() : '',
        doencas: []
      };
      itens.push(atual);
      continue;
    }
    const d = l.match(/^\s+\*\s+\*Doen[çc]a\s+\d+:\*\s*(.*)$/);
    if (d && atual) atual.doencas.push(semMarcacao(d[1]));
  }
  return itens;
}

function converterDicas(secao) {
  const monitoramento = [];
  const armadilhas = [];
  let modo = null;
  for (const l of secao.linhas) {
    if (/^\d+\.\s+\*\*Exames de Monitoramento/i.test(l)) modo = 'mon';
    else if (/^\d+\.\s+\*\*Armadilhas/i.test(l)) modo = 'arm';
    const sub = l.match(/^\s+\*\s+(.*)$/);
    if (!sub) continue;
    const corpo = sub[1];
    if (modo === 'mon') {
      const m = corpo.match(/^\*(.+?):\*\s*(.*)$/);
      if (m) monitoramento.push({ alvo: semMarcacao(m[1]), texto: semMarcacao(m[2]) });
    } else if (modo === 'arm') {
      armadilhas.push(semMarcacao(corpo));
    }
  }
  return { monitoramento, armadilhas };
}

export function converterBidirecional(texto) {
  const secoes = dividirSecoes(texto);
  const achar = (re) => secoes.find((s) => re.test(s.titulo));
  const s1 = achar(/^1\./);
  const s2 = achar(/FLUXO 1/);
  const s3 = achar(/FLUXO 2/);
  const s4 = achar(/MATRIZ DE MEDICAMENTOS/);
  const s5 = achar(/DICAS PR/);

  const apresentacao = (s1?.linhas || [])
    .join('\n')
    .split('\n')
    .filter((l) => /^\d+\.\s+\*\*/.test(l))
    .map((l) => semMarcacao(l.replace(/^\d+\.\s+/, '')));

  const { monitoramento, armadilhas } = converterDicas(s5);

  return {
    apresentacao,
    condicoes: converterFluxo1(s2),
    fluxo2: converterTabelaFluxo2(s3),
    multiIndicacao: converterMulti(s4),
    monitoramento,
    armadilhas
  };
}

/* ------------------------------------------------------------------ */
/* 3) Guias em texto (RENAME e CEAF): árvore de seções e blocos        */
/* ------------------------------------------------------------------ */

export function converterGuiaTexto(texto, { id }) {
  const linhas = texto.split('\n');
  const guia = { id, titulo: '', subtitulo: '', secoes: [] };
  let secao = null;
  let tabela = null;
  let lista = null;
  let paragrafo = [];

  const novaSecao = (titulo, nivel) => {
    fecharTudo();
    secao = { id: `${id}-${guia.secoes.length + 1}-${slug(titulo)}`, titulo: semMarcacao(titulo), nivel, blocos: [] };
    guia.secoes.push(secao);
  };
  const garantirSecao = () => {
    if (!secao) novaSecao('Introdução', 2);
  };
  const fecharParagrafo = () => {
    if (paragrafo.length) {
      garantirSecao();
      secao.blocos.push({ t: 'p', x: limpar(paragrafo.join(' ')) });
      paragrafo = [];
    }
  };
  const fecharLista = () => {
    if (lista) {
      garantirSecao();
      secao.blocos.push({ t: 'ul', itens: lista.itens });
      lista = null;
    }
  };
  const fecharTabela = () => {
    if (tabela) {
      garantirSecao();
      secao.blocos.push({ t: 'tabela', cab: tabela.cab, linhas: tabela.linhas });
      tabela = null;
    }
  };
  function fecharTudo() {
    fecharParagrafo();
    fecharLista();
    fecharTabela();
  }

  for (const linha of linhas) {
    if (/^# /.test(linha) && !guia.titulo) {
      guia.titulo = semMarcacao(linha.replace(/^# /, ''));
      continue;
    }
    const h = linha.match(/^(#{2,4})\s+(.*)$/);
    if (h) {
      novaSecao(h[2], h[1].length);
      continue;
    }
    if (/^---+\s*$/.test(linha)) {
      fecharTudo();
      continue;
    }
    if (/^\|/.test(linha)) {
      fecharParagrafo();
      fecharLista();
      const cel = linha.split('|').slice(1, -1).map((c) => semMarcacao(c));
      if (cel.every((c) => /^:?-{2,}:?$/.test(c))) continue; // separador
      if (!tabela) tabela = { cab: cel, linhas: [] };
      else tabela.linhas.push(cel);
      continue;
    }
    const item = linha.match(/^(\s*)(?:[*-]|\d+\.)\s+(.*)$/);
    if (item) {
      fecharParagrafo();
      fecharTabela();
      if (!lista) lista = { itens: [] };
      const nivel = Math.floor(item[1].length / 2);
      const novo = { x: limpar(item[2]), filhos: [] };
      if (nivel === 0 || !lista.itens.length) lista.itens.push(novo);
      else {
        // desce até o nível necessário (suporta até 3 níveis)
        let alvo = lista.itens[lista.itens.length - 1];
        for (let n = 1; n < nivel && alvo.filhos.length; n++) alvo = alvo.filhos[alvo.filhos.length - 1];
        alvo.filhos.push(novo);
      }
      continue;
    }
    if (!linha.trim()) {
      fecharParagrafo();
      continue;
    }
    if (/^\*[^*].*\*$/.test(linha.trim()) && !guia.subtitulo && !secao) {
      guia.subtitulo = semMarcacao(linha);
      continue;
    }
    fecharLista();
    fecharTabela();
    paragrafo.push(linha.trim());
  }
  fecharTudo();
  return guia;
}

/* Fitoterápicos: "1. **Alcachofra (*Cynara scolymus* L.):** Cápsula... Indicada para ..." */
export function extrairFitoterapicos(guia) {
  const sec = guia.secoes.find((s) => /FITOTER/i.test(s.titulo));
  if (!sec) return [];
  const itens = [];
  for (const b of sec.blocos) {
    if (b.t !== 'ul') continue;
    for (const it of b.itens) {
      const m = it.x.match(/^\*\*(.+?)\s*\((.+?)\):\*\*\s*(.*)$/);
      if (!m) continue;
      const resto = m[3];
      const partes = resto.split(/\.\s+/);
      itens.push({
        nome: semMarcacao(m[1]),
        cientifico: semMarcacao(m[2]),
        formas: partes[0]?.replace(/\.$/, '') || '',
        indicacao: partes.slice(1).join('. ').replace(/\.$/, '')
      });
    }
  }
  return itens;
}

/* ------------------------------------------------------------------ */
/* escrita dos módulos                                                 */
/* ------------------------------------------------------------------ */

function escreverModulo(arquivo, cabecalho, exportacoes) {
  const corpo = Object.entries(exportacoes)
    .map(([nome, valor]) => `export const ${nome} = ${JSON.stringify(valor, null, 1)};\n`)
    .join('\n');
  const conteudo = `/**\n * ${arquivo}\n${cabecalho.map((l) => ` * ${l}`).join('\n')}\n *\n * ARQUIVO GERADO por tools/converter-guias.mjs a partir de fontes/*.txt.\n * Não edite à mão: altere o .txt de origem e rode  node tools/converter-guias.mjs\n */\n\n${corpo}`;
  fs.writeFileSync(path.join(ROOT, arquivo), conteudo, 'utf8');
}

function main() {
  const map = converterMapeamento162(ler('mapeamento-162-remume.txt'));
  const bi = converterBidirecional(ler('guia-farmacoterapia-bidirecional.txt'));
  const rename = converterGuiaTexto(ler('guia-rename-2024.txt'), { id: 'rename' });
  const ceaf = converterGuiaTexto(ler('guia-ceaf-sc.txt'), { id: 'ceaf' });
  const fitos = extrairFitoterapicos(rename);

  escreverModulo('data/guia-remume.js', ['Mapeamento clínico dos 162 itens da REMUME Tubarão/SC (fármaco → doenças, fluxo inverso).'], {
    GUIA_REMUME: map.itens,
    CRITERIOS_INTEGRACAO_CEAF: map.criterios
  });
  escreverModulo('data/farmacoterapia-bidirecional.js', ['Guia de Farmacoterapia Bidirecional para UBS (condições, medicamento → diagnóstico, multi-indicação, monitorização).'], {
    CONDICOES_FLUXO1: bi.condicoes,
    FLUXO2_MEDICAMENTO_DIAGNOSTICO: bi.fluxo2,
    MULTI_INDICACAO: bi.multiIndicacao,
    MONITORAMENTO: bi.monitoramento,
    ARMADILHAS_PRESCRICAO: bi.armadilhas
  });
  escreverModulo('data/guias-texto.js', ['Guias de leitura: RENAME 2024 (CBAF, CESAF, fitoterápicos, insumos, AWaRe) e CEAF/SC (PCDT e CID-10).'], {
    GUIA_RENAME: rename,
    GUIA_CEAF: ceaf,
    FITOTERAPICOS_RENAME: fitos
  });

  console.log('REMUME 162       :', map.itens.length, 'itens |', map.criterios.length, 'grupos de critérios');
  console.log('Fluxo 1 condições:', bi.condicoes.length, `(CBAF ${bi.condicoes.filter((c) => c.grupo === 'CBAF').length}, ESP ${bi.condicoes.filter((c) => c.grupo === 'ESPECIALIZADO').length}, EMERG ${bi.condicoes.filter((c) => c.grupo === 'EMERGENCIA').length})`);
  console.log('Fluxo 2 linhas   :', bi.fluxo2.length, '| multi-indicação:', bi.multiIndicacao.length);
  console.log('Monitorização    :', bi.monitoramento.length, '| armadilhas:', bi.armadilhas.length);
  console.log('Guia RENAME      :', rename.secoes.length, 'seções | fitoterápicos:', fitos.length);
  console.log('Guia CEAF        :', ceaf.secoes.length, 'seções');
}

if (import.meta.url === `file://${process.argv[1]}` || process.argv[1]?.endsWith('converter-guias.mjs')) main();
