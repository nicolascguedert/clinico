#!/usr/bin/env node
/**
 * tools/importar-lote-bulas.mjs
 * Valida e importa lotes de bulas (fichas clínicas) escritos pela IA.
 *
 *   1) Salve cada lote como JSON (um array de fichas) em  fontes/lotes/lote-01.json, lote-02.json...
 *   2) Rode:   node tools/importar-lote-bulas.mjs
 *   3) O script valida TUDO. Se houver ERRO, nada é gravado. Se passar, gera data/bulario-lotes.js.
 *
 * Opções:  --dir <pasta-de-lotes>   --out <arquivo-de-saída>   (úteis para testes)
 *
 * Regras que protegem o app:
 *  - status é SEMPRE gravado como "rascunho" (só você troca para "conferido", depois de revisar).
 *  - ids únicos e sem colisão com o bulário existente.
 *  - campos obrigatórios presentes, listas não vazias, tipos corretos.
 *  - todo item precisa citar ao menos uma fonte (bula ANVISA, PCDT, protocolo...).
 *  - campos desconhecidos são descartados (com aviso).
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const args = process.argv.slice(2);
const argVal = (nome, padrao) => {
  const i = args.indexOf(nome);
  return i >= 0 && args[i + 1] ? path.resolve(args[i + 1]) : padrao;
};
const DIR = argVal('--dir', path.join(ROOT, 'fontes/lotes'));
const OUT = argVal('--out', path.join(ROOT, 'data/bulario-lotes.js'));

const TEXTO_OBRIGATORIO = ['id', 'nome', 'concentracao', 'forma', 'via', 'classe', 'lista', 'posologiaAdulto', 'ajusteRenalHepatico', 'gestacaoLactacao'];
const OPCIONAIS = ['posologiaPediatrica', 'posologiaPorIndicacao', 'formulacoes', 'contraindicacoesRelativas', 'ativo', 'moduloClasse'];
const PERMITIDOS = new Set([...TEXTO_OBRIGATORIO, ...OPCIONAIS, 'contraindicacoes', 'efeitosAdversos', 'orientacoesPaciente', 'receitaPadraoEsus', 'fontes', 'status']);
const LISTAS_OK = ['REMUME', 'RENAME', 'CEAF'];

const erros = [];
const avisos = [];
const erro = (arq, id, msg) => erros.push(`${path.basename(arq)} • ${id || '(sem id)'}: ${msg}`);
const aviso = (arq, id, msg) => avisos.push(`${path.basename(arq)} • ${id || '(sem id)'}: ${msg}`);

const ehTexto = (v) => typeof v === 'string' && v.trim().length > 0;
const ehListaTexto = (v) => Array.isArray(v) && v.length > 0 && v.every(ehTexto);

function validarFicha(f, arq, idsVistos, idsExistentes) {
  const id = f?.id;
  if (!f || typeof f !== 'object' || Array.isArray(f)) return erro(arq, id, 'a ficha precisa ser um objeto JSON.');

  for (const campo of TEXTO_OBRIGATORIO) if (!ehTexto(f[campo])) erro(arq, id, `campo obrigatório ausente ou vazio: "${campo}".`);

  if (ehTexto(f.id)) {
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(f.id)) erro(arq, id, 'id deve estar em minúsculas, sem acento, com hífens (ex.: "captopril-25").');
    if (idsVistos.has(f.id)) erro(arq, id, 'id repetido em outro lote/ficha.');
    if (idsExistentes.has(f.id)) erro(arq, id, 'id já existe no bulário original.');
    idsVistos.add(f.id);
  }
  if (ehTexto(f.lista) && !LISTAS_OK.includes(f.lista)) erro(arq, id, `"lista" deve ser uma de: ${LISTAS_OK.join(', ')}.`);

  if (!ehListaTexto(f.contraindicacoes)) erro(arq, id, '"contraindicacoes" deve ser uma lista de textos com ao menos 1 item.');
  if (!ehListaTexto(f.orientacoesPaciente)) erro(arq, id, '"orientacoesPaciente" deve ser uma lista de textos com ao menos 1 item.');
  if (!ehListaTexto(f.fontes)) erro(arq, id, '"fontes" é obrigatório: liste de onde veio a informação (bula ANVISA, PCDT, protocolo municipal...).');

  const ef = f.efeitosAdversos;
  if (!ef || typeof ef !== 'object' || Array.isArray(ef)) {
    erro(arq, id, '"efeitosAdversos" deve ser objeto { muitoComuns: [], comuns: [], graves: [] }.');
  } else {
    for (const k of ['muitoComuns', 'comuns', 'graves']) {
      if (!Array.isArray(ef[k]) || !ef[k].every(ehTexto)) erro(arq, id, `efeitosAdversos.${k} deve ser uma lista de textos (pode ser vazia).`);
    }
    if (![...(ef.muitoComuns || []), ...(ef.comuns || []), ...(ef.graves || [])].length) erro(arq, id, 'informe ao menos um efeito adverso.');
  }

  const r = f.receitaPadraoEsus;
  if (!r || !ehTexto(r.quantidade) || !ehTexto(r.posologia)) erro(arq, id, '"receitaPadraoEsus" precisa de { quantidade, posologia } em texto.');

  if (f.posologiaPorIndicacao !== undefined) {
    if (!Array.isArray(f.posologiaPorIndicacao) || !f.posologiaPorIndicacao.every((p) => ehTexto(p?.indicacao) && ehTexto(p?.posologia))) {
      erro(arq, id, '"posologiaPorIndicacao" deve ser lista de { indicacao, posologia, duracao? }.');
    }
  }
  if (f.formulacoes !== undefined && !Array.isArray(f.formulacoes)) erro(arq, id, '"formulacoes" deve ser uma lista.');
  if (f.contraindicacoesRelativas !== undefined && !ehListaTexto(f.contraindicacoesRelativas)) erro(arq, id, '"contraindicacoesRelativas" deve ser lista de textos.');
  if (f.posologiaPediatrica !== undefined && !ehTexto(f.posologiaPediatrica)) erro(arq, id, '"posologiaPediatrica" deve ser texto.');

  // Excesso de "nao_informado" em campos centrais indica ficha pouco útil
  const textoCentral = [f.posologiaAdulto, f.ajusteRenalHepatico, f.gestacaoLactacao].filter(ehTexto);
  const naoInformado = textoCentral.filter((t) => /nao_informado|não informado/i.test(t)).length;
  if (naoInformado >= 2) aviso(arq, id, 'vários campos centrais estão como "nao_informado" — ficha pouco útil; complete antes de publicar.');

  for (const chave of Object.keys(f)) if (!PERMITIDOS.has(chave)) aviso(arq, id, `campo desconhecido descartado: "${chave}".`);
}

async function main() {
  if (!fs.existsSync(DIR)) {
    console.log(`Pasta de lotes não encontrada: ${DIR}\nCrie-a e salve os lotes (.json) nela.`);
    process.exit(0);
  }
  const arquivos = fs.readdirSync(DIR).filter((n) => /\.json$/i.test(n)).sort();

  const orig = await import(pathToFileURL(path.join(ROOT, 'data/bulario-ubs.js')).href);
  const idsExistentes = new Set((orig.BULARIO_UBS || []).map((m) => m.id));
  const idsVistos = new Set();
  const fichas = [];

  for (const nome of arquivos) {
    const arq = path.join(DIR, nome);
    let dados;
    try {
      dados = JSON.parse(fs.readFileSync(arq, 'utf8'));
    } catch (e) {
      erro(arq, '', `JSON inválido (${e.message}). Dica: cole o lote num validador de JSON e corrija aspas/vírgulas.`);
      continue;
    }
    if (!Array.isArray(dados)) {
      erro(arq, '', 'o arquivo deve conter um ARRAY de fichas: [ {...}, {...} ].');
      continue;
    }
    for (const ficha of dados) {
      validarFicha(ficha, arq, idsVistos, idsExistentes);
      if (ficha && typeof ficha === 'object') {
        const limpa = Object.fromEntries(Object.entries(ficha).filter(([k]) => PERMITIDOS.has(k)));
        limpa.status = 'rascunho'; // sempre: só você promove a "conferido" depois de revisar
        fichas.push(limpa);
      }
    }
  }

  console.log(`Arquivos lidos : ${arquivos.length}`);
  console.log(`Fichas lidas   : ${fichas.length}`);
  if (avisos.length) {
    console.log(`\nAvisos (${avisos.length}):`);
    avisos.slice(0, 40).forEach((a) => console.log('  • ' + a));
  }
  if (erros.length) {
    console.log(`\nERROS (${erros.length}) — nada foi gravado:`);
    erros.slice(0, 80).forEach((e) => console.log('  ✗ ' + e));
    process.exit(1);
  }

  const corpo = `/**
 * data/bulario-lotes.js
 * Fichas clínicas (bulas resumidas) adicionadas em lotes.
 *
 * ARQUIVO GERADO por tools/importar-lote-bulas.mjs a partir de fontes/lotes/*.json.
 * Não edite à mão. Fluxo: ver fontes/PROMPT-bulas.md
 * Todas entram como "rascunho" até revisão humana.
 */

export const BULARIO_LOTES = ${JSON.stringify(fichas, null, 1)};
`;
  fs.writeFileSync(OUT, corpo, 'utf8');
  console.log(`\n✔ ${fichas.length} ficha(s) gravada(s) em ${path.relative(ROOT, OUT)}.`);
  console.log('  Próximo passo: node tools/validar.mjs  e depois publique.');
}

main();
