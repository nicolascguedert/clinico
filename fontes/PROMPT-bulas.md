# Kit de prompts — preencher as bulas em lotes

O app já mostra a bula resumida de **44 medicamentos**. Para os demais (fila em `fontes/fila-bulas.json`), a ficha aparece
como "Bula completa ainda não cadastrada" + botão para a bula oficial da ANVISA. Este roteiro serve para preencher a fila
**com segurança**, em lotes pequenos, com revisão sua antes de virar "conferido".

> A IA pode errar dose, contraindicação e frequência de efeito adverso. Por isso toda ficha entra como **rascunho**
> e só passa a "conferido" quando você registra a revisão em `data/conferidos.js`.

## Fluxo (5 passos)

1. `node tools/fila-bulas.mjs` — gera/atualiza `fontes/fila-bulas.json` (lotes de até 8 medicamentos, por categoria).
2. Abra o lote 1 do arquivo, copie o bloco `itens` e cole no **Prompt 1** abaixo, na outra IA.
3. Salve a resposta (somente o JSON) em `fontes/lotes/lote-01.json`.
4. `node tools/importar-lote-bulas.mjs` — valida tudo. Se houver ERRO, nada é gravado: devolva a lista de erros à IA e peça a correção.
5. `node tools/validar.mjs` e publique. Depois da sua revisão, registre o id em `data/conferidos.js`.

## Prompt 1 — escrever o lote (cole no início da conversa)

```
Você vai escrever fichas clínicas (bula resumida) de medicamentos do SUS para uma UBS de Santa Catarina,
em português do Brasil, para uso por médico da Atenção Primária.

REGRAS OBRIGATÓRIAS
1. Responda SOMENTE com um array JSON válido. Nenhum texto antes ou depois. Sem comentários. Sem ```.
2. Uma ficha para CADA apresentação listada em "apresentacoesRemume" (um id por concentração/forma).
3. Se você não souber um dado com segurança, escreva "nao_informado". NUNCA invente dose, intervalo, porcentagem ou contraindicação.
4. Porcentagens de efeitos adversos: use as categorias da bula (muito comum >10%, comum 1–10%, incomum, raro) pela escolha do
   campo (muitoComuns / comuns / graves). Só escreva número entre parênteses se a bula trouxer esse número.
5. "fontes": obrigatório. Cite a bula do fabricante (ANVISA), PCDT do Ministério da Saúde, RENAME/REMUME ou protocolo — o que realmente usou.
6. Posologia pediátrica só se houver dose pediátrica estabelecida; caso contrário, omita o campo.
7. Texto de várias linhas deve ser UMA string (sem quebra de linha real). Use ";" para separar ideias.
8. Para psicotrópicos/entorpecentes (Portaria 344/98), registre em orientacoesPaciente o tipo de receituário exigido, se tiver certeza.
9. Nada de nomes comerciais. Use a denominação comum brasileira (DCB).
10. Use o contexto de "indicacoesDoGuia", "doencasLigadas" e "monitoramento" que eu enviar — ele vem dos guias oficiais do projeto.

FORMATO DE CADA FICHA (todos os campos abaixo são obrigatórios, exceto os marcados como opcional).
Os comentários após // são só explicação: NÃO os inclua na resposta.
{
  "id": "losartana-50",                          // dcb-minusculo + hífen + concentração, sem acento
  "nome": "Losartana Potássica",
  "concentracao": "50 mg",
  "forma": "Comprimido",
  "via": "Uso Oral",
  "classe": "Anti-hipertensivo (BRA)",
  "lista": "REMUME",                             // REMUME | RENAME | CEAF
  "posologiaAdulto": "50 mg 1x/dia (máx. 100 mg/dia em 1 ou 2 tomadas).",
  "posologiaPediatrica": "...",                  // opcional
  "posologiaPorIndicacao": [                     // opcional, mas desejável quando a dose muda conforme a doença
    { "indicacao": "HAS", "posologia": "50 mg 1x/dia", "duracao": "uso contínuo" }
  ],
  "ajusteRenalHepatico": "Sem ajuste inicial na DRC; monitorar creatinina e K+ em 2–4 semanas. ...",
  "gestacaoLactacao": "Contraindicado na gestação (risco fetal grave no 2º e 3º trimestres). Evitar na lactação.",
  "contraindicacoes": ["Gestação", "Estenose bilateral de artéria renal"],
  "contraindicacoesRelativas": ["..."],          // opcional (cautela)
  "efeitosAdversos": {
    "muitoComuns": [],
    "comuns": ["Tontura", "Hipotensão", "Hipercalemia"],
    "graves": ["Angioedema"]
  },
  "orientacoesPaciente": ["Tomar todos os dias no mesmo horário."],
  "receitaPadraoEsus": { "quantidade": "60 comprimidos", "posologia": "Tomar 01 (um) comprimido por via oral de 12 em 12 horas, uso contínuo." },
  "fontes": ["Bula Losartana — ANVISA", "RENAME 2024"]
}

LOTE A PREENCHER (JSON do arquivo fontes/fila-bulas.json):
<cole aqui o bloco "itens" do lote>
```

## Prompt 2 — corrigir os erros do importador

```
O validador rejeitou o lote. Corrija APENAS os problemas abaixo e devolva o array JSON COMPLETO de novo
(mesmas regras: somente JSON, "nao_informado" quando não souber, sem inventar).

ERROS:
<cole aqui a lista que o importador mostrou>
```

## Prompt 3 — auditoria cruzada (opcional, recomendado)

Abra uma conversa NOVA (ou outra IA) e envie o lote pronto:

```
Você é revisor farmacêutico. Para cada ficha do JSON abaixo, aponte SOMENTE o que está errado ou duvidoso:
dose fora do usual, contraindicação ausente ou incorreta, interação importante omitida, efeito adverso grave faltando.
Responda em lista, por id. Se estiver tudo coerente, diga "sem objeções". Não reescreva o JSON.

<cole o lote>
```

## Checklist de revisão humana antes de marcar como conferido

- [ ] Dose adulto e pediátrica batem com a bula oficial (Bulário Eletrônico da ANVISA) ou PCDT.
- [ ] Contraindicações absolutas estão completas (gestação, insuficiência renal/hepática, alergias).
- [ ] Ajuste renal/hepático coerente com a TFG usada na UBS.
- [ ] Efeitos graves incluem os sinais de alerta que o paciente deve reconhecer.
- [ ] Quantidade e posologia da receita padrão batem com a apresentação da REMUME.

Depois, acrescente em `data/conferidos.js`:

```js
'captopril-25': { por: 'Dr(a). Nome (CRM/SC 00000)', em: '2026-12-10', fonte: 'Bula Captopril — ANVISA' },
```
