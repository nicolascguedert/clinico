# Pasta `fontes/`

Material de origem do projeto (não é carregado pelo app).

| Arquivo | O que é | Gera |
|---|---|---|
| `mapeamento-162-remume.txt` | Fármaco → doenças dos 162 itens da REMUME de Tubarão | `data/guia-remume.js` |
| `guia-farmacoterapia-bidirecional.txt` | Doença → remédios, remédio → diagnósticos, múltiplas indicações, monitorização | `data/farmacoterapia-bidirecional.js` |
| `guia-rename-2024.txt` | CBAF, CESAF, fitoterápicos, insumos, AWaRe | `data/guias-texto.js` |
| `guia-ceaf-sc.txt` | CEAF/SC: medicamentos, PCDT e CID-10 | `data/guias-texto.js` |
| `fila-bulas.json` | Fila de bulas pendentes, em lotes (gerado) | — |
| `PROMPT-bulas.md` | Roteiro e prompts para preencher as bulas | — |
| `lotes/` | Lotes de bulas escritos pela IA, antes da importação | `data/bulario-lotes.js` |

Se você atualizar um dos `.txt`, rode `node tools/converter-guias.mjs` e publique os `data/*.js` gerados.
