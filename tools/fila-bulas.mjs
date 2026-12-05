#!/usr/bin/env node
/**
 * tools/fila-bulas.mjs
 * Gera a FILA DE TRABALHO das bulas que ainda não existem no app, em lotes por classe,
 * já com o contexto dos guias (indicações, fluxo inverso) para alimentar a IA que escreve as fichas.
 *
 * Uso:  node tools/fila-bulas.mjs
 * Saída: fontes/fila-bulas.json  +  resumo no terminal
 *
 * Prioridade 1 = itens da REMUME Tubarão (o que a UBS realmente dispensa)
 * Prioridade 2 = itens do componente Básico da RENAME fora da REMUME
 * Prioridade 3 = demais (CESAF/CEAF/hospitalares) — consulta pela aba Listas e bula ANVISA
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { obterIndice } from '../js/farmaco-index.js';
import { categoriaDaClasse } from '../data/enriquecer-bulario.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TAMANHO_LOTE = 8;

const I = obterIndice();
const pendentes = [...I.entidades.values()].filter((e) => e.tipo === 'medicamento' && !e.bulario.length);

function prioridade(e) {
  if (e.remume.length) return 1;
  if (e.rename.some((r) => /b[aá]sico/i.test(r.c || ''))) return 2;
  return 3;
}

function classeDe(e) {
  return e.fluxo2[0]?.classe || e.multi[0]?.classe || e.rename[0]?.g || '';
}

/** Agrupa lotes por categoria ampla, para os lotes terem o tamanho certo. */
function categoriaDe(e) {
  const porClasse = categoriaDaClasse(classeDe(e));
  if (porClasse !== 'Outros') return porClasse;
  // tenta pelas indicações dos guias e pela primeira doença ligada
  const area = [...e.condicoes.keys()].map((id) => I.vocab.get(id)?.area).find(Boolean);
  const mapa = {
    'Cardiovascular': 'Cardiovascular',
    'Endócrino e Metabólico': 'Endócrino e Metabólico',
    'Respiratório e Alergia': 'Respiratório',
    'Infecções e Parasitoses': 'Antimicrobianos e Antiparasitários',
    'Gastrointestinal': 'Gastrointestinal',
    'Saúde Mental': 'Saúde Mental e Neurologia',
    'Neurologia': 'Saúde Mental e Neurologia',
    'Dor e Osteomuscular': 'Analgesia e Anti-inflamatórios',
    'Saúde da Mulher e Urologia': 'Saúde da Mulher e Hormônios',
    'Pele e Olhos': 'Dermatológicos'
  };
  return mapa[area] || 'Outros / a classificar';
}

const itens = pendentes
  .map((e) => ({
    chave: e.chave,
    nome: e.nome,
    prioridade: prioridade(e),
    categoria: categoriaDe(e),
    classe: classeDe(e),
    apresentacoesRemume: e.remume.map((r) => `#${r.n} ${r.d}`),
    apresentacoesRename: e.rename.slice(0, 4).map((r) => `${r.d}${r.f ? ` — ${r.f}` : ''}`),
    indicacoesDoGuia: e.mapeamento.map((m) => m.indicacoes).filter(Boolean),
    fluxoInverso: e.mapeamento.map((m) => m.fluxoInverso).filter(Boolean),
    doencasLigadas: [...e.condicoes.keys()].map((id) => I.vocab.get(id)?.nome).filter(Boolean),
    monitoramento: e.monitoramento.map((m) => `${m.alvo}: ${m.texto}`)
  }))
  .sort((a, b) => a.prioridade - b.prioridade || a.categoria.localeCompare(b.categoria, 'pt-BR') || a.nome.localeCompare(b.nome, 'pt-BR'));

const lotes = [];
for (const prio of [1, 2, 3]) {
  const grupo = itens.filter((i) => i.prioridade === prio);
  const porClasse = new Map();
  for (const i of grupo) {
    if (!porClasse.has(i.categoria)) porClasse.set(i.categoria, []);
    porClasse.get(i.categoria).push(i);
  }
  for (const [classe, lista] of porClasse) {
    for (let k = 0; k < lista.length; k += TAMANHO_LOTE) {
      lotes.push({ lote: lotes.length + 1, prioridade: prio, categoria: classe, itens: lista.slice(k, k + TAMANHO_LOTE) });
    }
  }
}

const saida = {
  geradoEm: new Date().toISOString(),
  totalPendentes: itens.length,
  fichasProntas: [...I.entidades.values()].filter((e) => e.bulario.length).length,
  porPrioridade: { 1: itens.filter((i) => i.prioridade === 1).length, 2: itens.filter((i) => i.prioridade === 2).length, 3: itens.filter((i) => i.prioridade === 3).length },
  lotes
};
fs.writeFileSync(path.join(ROOT, 'fontes/fila-bulas.json'), JSON.stringify(saida, null, 1), 'utf8');

console.log(`Fichas prontas no bulário : ${saida.fichasProntas} princípios ativos`);
console.log(`Bulas pendentes           : ${saida.totalPendentes}`);
console.log(`  Prioridade 1 (REMUME)   : ${saida.porPrioridade[1]}`);
console.log(`  Prioridade 2 (RENAME básico fora da REMUME): ${saida.porPrioridade[2]}`);
console.log(`  Prioridade 3 (demais)   : ${saida.porPrioridade[3]}`);
console.log(`Lotes gerados             : ${lotes.length} (até ${TAMANHO_LOTE} itens cada) -> fontes/fila-bulas.json`);
console.log('\nPrimeiros lotes (prioridade 1):');
for (const l of lotes.filter((x) => x.prioridade === 1).slice(0, 6)) console.log(`  Lote ${String(l.lote).padStart(2)} • ${l.categoria} • ${l.itens.map((i) => i.nome).join(', ')}`);
