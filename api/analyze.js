const PROMPTS = {
  meal: `Analise a foto desta refeição (foco em dieta Animal-Based / alimentos naturais, tabela TACO brasileira).
Retorne APENAS um JSON válido sem markdown no formato:
{
  "slot": "Café da manhã" | "Almoço" | "Jantar" | "Lanche",
  "items": [
    { "name": "Nome curto em PT-BR", "g": 200, "kcal": 400, "p": 45, "f": 22, "c": 0 }
  ]
}
Regras: valores numéricos inteiros realistas para a porção estimada na foto. Se não houver comida visível, retorne {"items":[]}.`,

  receipt: `Extraia os alimentos e preços desta nota fiscal brasileira (mercado ou açougue).
Retorne APENAS um JSON válido sem markdown no formato:
{
  "store": "Nome do estabelecimento",
  "total": 100.50,
  "items": [
    { "name": "Nome limpo do alimento", "price": 46.90, "unit": "kg", "qty": 1.2 }
  ]
}
Regras: unit deve ser um de "kg", "un", "cx", "pote", "L". price é o preço unitário (por kg/un/etc). Se não conseguir ler, retorne {"store":"","total":0,"items":[]}.`,

  scale: `Leia o peso exibido no visor desta balança.
Retorne APENAS um JSON válido sem markdown no formato:
{ "weight": 82.4 }
Regras: weight deve ser número em kg com 1 casa decimal. Se não conseguir ler o número, retorne {"weight":null}.`
};

function parseJsonSafe(raw) {
  if (!raw) return null;
  const cleaned = String(raw).replace(/\`\`\`json\s*/gi, '').replace(/\`\`\`\s*/g, '').trim();
  try { return JSON.parse(cleaned); } catch {}
  const match = cleaned.match(/\{[\s\S]*\}/);
  if (match) {
    try { return JSON.parse(match[0]); } catch {}
  }
  return null;
}

module.exports = async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  if (req.method === 'GET') {
    const serverProvider = process.env.GEMINI_API_KEY
      ? 'gemini'
      : (process.env.OPENAI_API_KEY ? 'openai' : null);
    return res.status(200).json({ ok: true, serverConfigured: !!serverProvider, provider: serverProvider });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { mode, imageBase64, mimeType = 'image/jpeg', provider, apiKey } = body;

    if (!PROMPTS[mode]) {
      return res.status(400).json({ error: 'Modo inválido.' });
    }
    if (!imageBase64) {
      return res.status(400).json({ error: 'Imagem ausente.' });
    }

    const chosenProvider = provider || (apiKey ? 'gemini' : (process.env.GEMINI_API_KEY ? 'gemini' : 'openai'));
    const key = apiKey || (chosenProvider === 'gemini' ? process.env.GEMINI_API_KEY : process.env.OPENAI_API_KEY);

    if (!key) {
      return res.status(400).json({
        error: 'Nenhuma chave de IA configurada. Adicione uma chave Gemini ou OpenAI em Perfis > IA por Foto (ou nas variáveis da Vercel).'
      });
    }

    let text = '';

    if (chosenProvider === 'gemini') {
      const endpoint = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=' + encodeURIComponent(key);
      const r = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: PROMPTS[mode] },
              { inline_data: { mime_type: mimeType, data: imageBase64 } }
            ]
          }],
          generationConfig: { temperature: 0.2, responseMimeType: 'application/json' }
        })
      });
      const data = await r.json();
      if (!r.ok) {
        return res.status(r.status).json({ error: data?.error?.message || 'Erro ao consultar Gemini.' });
      }
      text = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    } else if (chosenProvider === 'openai') {
      const r = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer ' + key
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          temperature: 0.2,
          response_format: { type: 'json_object' },
          messages: [{
            role: 'user',
            content: [
              { type: 'text', text: PROMPTS[mode] },
              { type: 'image_url', image_url: { url: 'data:' + mimeType + ';base64,' + imageBase64 } }
            ]
          }]
        })
      });
      const data = await r.json();
      if (!r.ok) {
        return res.status(r.status).json({ error: data?.error?.message || 'Erro ao consultar OpenAI.' });
      }
      text = data?.choices?.[0]?.message?.content || '';
    } else {
      return res.status(400).json({ error: 'Provedor de IA não suportado.' });
    }

    const parsed = parseJsonSafe(text);
    if (!parsed) {
      return res.status(502).json({ error: 'A IA respondeu em formato inesperado. Tente novamente.' });
    }

    return res.status(200).json({ ok: true, result: parsed });
  } catch (err) {
    return res.status(500).json({ error: err?.message || 'Erro interno ao analisar imagem.' });
  }
};
