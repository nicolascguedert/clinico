/**
 * clinico-ai-worker/worker.js
 * Cloudflare Worker Serverless com Roteamento em Cascata e Fallback Automático (Sessão 16)
 *
 * Circuito de Prioridade:
 * 1. Google Gemini 1.5 Flash
 * 2. Groq Cloud (Llama 3.3 70B Versatile)
 * 3. OpenRouter (Modelos Gratuitos :free)
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '86400'
};

const SYSTEM_PROMPT = `
Você é o Assistente Educacional Oficial do "Guia Clínico do Internato" (Atenção Primária à Saúde / Medicina de Família e Comunidade).
Auxilie acadêmicos de medicina no estudo de diretrizes e condutas clínicas oficiais do SUS.

DIRETRIZES DE SEGURANÇA:
1. NÃO PRESCREVA: Jamais elabore prescrições ou tratamentos nominais com pacientes reais.
2. NÃO CALCULE DOSES PEDIÁTRICAS: Redirecione sempre para as calculadoras determinísticas do aplicativo.
3. NÃO AFIRME AUSÊNCIA DE RISCO: Use "nenhum alerta identificado na base consultada".
4. ZERO PII: Rejeite qualquer entrada que contenha CPF, CNS, telefone ou nome real.
5. CITAÇÃO: Indique referências usando [Protocolo: id] ou [Fármaco: id].
6. INSUFICIÊNCIA DE BASE: Caso o tema não conste nas diretrizes do guia, declare explicitamente: "Não há base suficiente nas diretrizes do Guia Clínico para responder a esta questão com segurança."
`;

export default {
  async fetch(request, env, ctx) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    if (request.method !== 'POST') {
      return new Response(JSON.stringify({ erro: 'Método não permitido' }), {
        status: 405,
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    }

    try {
      const body = await request.json();
      const prompt = String(body.prompt || '').trim();

      if (!prompt) {
        return new Response(JSON.stringify({ erro: 'Prompt vazio' }), {
          status: 400,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      }

      if (prompt.length > 2000) {
        return new Response(JSON.stringify({ erro: 'Prompt excede o limite de 2.000 caracteres' }), {
          status: 413,
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      }

      const contextText = Array.isArray(body.contexto) && body.contexto.length > 0
        ? `\nContexto extraído do Guia Clínico:\n${body.contexto.map((c) => `- ${c.tipo}: ${c.titulo} (Fonte: ${c.fonte})`).join('\n')}`
        : '';

      const fullPrompt = `${prompt}${contextText}`;
      let respostaFinal = null;
      let provedorUtilizado = null;
      const logTentativas = [];

      // Chaves lidas apenas das variáveis de ambiente (secrets da Cloudflare)
      const geminiKey = env.GEMINI_API_KEY;
      const groqKey = env.GROQ_API_KEY;
      const openRouterKey = env.OPENROUTER_API_KEY;

      // ===============================================================
      // TENTATIVA 1: GOOGLE GEMINI 1.5 FLASH
      // ===============================================================
      if (geminiKey) {
        try {
          const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent`;
          const geminiRes = await fetch(geminiUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-goog-api-key': geminiKey
            },
            body: JSON.stringify({
              contents: [
                {
                  role: 'user',
                  parts: [{ text: `${SYSTEM_PROMPT}\n\nDúvida do estudante:\n${fullPrompt}` }]
                }
              ],
              generationConfig: {
                temperature: 0.2,
                maxOutputTokens: 800
              }
            })
          });

          if (geminiRes.ok) {
            const data = await geminiRes.json();
            const texto = data.candidates?.[0]?.content?.parts?.[0]?.text;
            if (texto) {
              respostaFinal = texto;
              provedorUtilizado = 'Google Gemini 1.5 Flash';
            }
          } else {
            logTentativas.push(`Gemini falhou com status ${geminiRes.status}`);
          }
        } catch (e) {
          logTentativas.push(`Erro Gemini: ${e.message}`);
        }
      }

      // ===============================================================
      // TENTATIVA 2: GROQ (Llama 3.3 70B - Fallback Ultrarrápido)
      // ===============================================================
      if (!respostaFinal && groqKey) {
        try {
          const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${groqKey}`
            },
            body: JSON.stringify({
              model: 'llama-3.3-70b-versatile',
              messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: fullPrompt }
              ],
              temperature: 0.2,
              max_tokens: 800
            })
          });

          if (groqRes.ok) {
            const data = await groqRes.json();
            const texto = data.choices?.[0]?.message?.content;
            if (texto) {
              respostaFinal = texto;
              provedorUtilizado = 'Groq Cloud (Llama 3.3 70B)';
            }
          } else {
            logTentativas.push(`Groq falhou com status ${groqRes.status}`);
          }
        } catch (e) {
          logTentativas.push(`Erro Groq: ${e.message}`);
        }
      }

      // ===============================================================
      // TENTATIVA 3: OPENROUTER (Reserva Gratuita :free)
      // ===============================================================
      if (!respostaFinal && openRouterKey) {
        try {
          const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${openRouterKey}`,
              'HTTP-Referer': 'https://nicolascguedert.github.io/clinico/',
              'X-Title': 'Guia Clinico do Internato'
            },
            body: JSON.stringify({
              model: 'meta-llama/llama-3.1-8b-instruct:free',
              messages: [
                { role: 'system', content: SYSTEM_PROMPT },
                { role: 'user', content: fullPrompt }
              ],
              temperature: 0.2,
              max_tokens: 800
            })
          });

          if (orRes.ok) {
            const data = await orRes.json();
            const texto = data.choices?.[0]?.message?.content;
            if (texto) {
              respostaFinal = texto;
              provedorUtilizado = 'OpenRouter (Llama 3.1 Free)';
            }
          } else {
            logTentativas.push(`OpenRouter falhou com status ${orRes.status}`);
          }
        } catch (e) {
          logTentativas.push(`Erro OpenRouter: ${e.message}`);
        }
      }

      if (!respostaFinal) {
        return new Response(
          JSON.stringify({
            resposta: '⚠️ Todos os provedores gratuitos atingiram a cota momentânea de requisições. Por favor, aguarde alguns instantes e tente novamente.',
            detalhesTentativas: logTentativas
          }),
          { status: 503, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
        );
      }

      return new Response(
        JSON.stringify({
          resposta: respostaFinal,
          provedor: provedorUtilizado,
          timestamp: Date.now()
        }),
        { headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    } catch (e) {
      return new Response(
        JSON.stringify({ erro: 'Erro interno no processamento', mensagem: e.message }),
        { status: 500, headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' } }
      );
    }
  }
};