// Gemini 호출 공통 코드. 파일 이름이 _로 시작해서 Vercel이 따로 함수로 만들지 않는다.

const MODELS = [process.env.GEMINI_MODEL, 'gemini-flash-latest', 'gemini-2.5-flash'].filter(Boolean);

function kstToday() {
  return new Date(Date.now() + 9 * 3600 * 1000).toISOString().slice(0, 10);
}

function parseJSON(text) {
  try { return JSON.parse(text); } catch (_) { /* try to cut out the value */ }
  const starts = [text.indexOf('['), text.indexOf('{')].filter(i => i >= 0);
  if (!starts.length) return null;
  const a = Math.min(...starts);
  const b = Math.max(text.lastIndexOf(']'), text.lastIndexOf('}'));
  if (b <= a) return null;
  try { return JSON.parse(text.slice(a, b + 1)); } catch (_) { return null; }
}

// returns { ok: true, value, model } or { ok: false, status, error }
async function askGemini(parts, { maxTokens = 4096 } = {}) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) return { ok: false, status: 503, error: 'ai_unavailable' };
  for (const model of MODELS) {
    let r, j;
    try {
      r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
        body: JSON.stringify({
          contents: [{ role: 'user', parts }],
          generationConfig: { temperature: 0.1, responseMimeType: 'application/json', maxOutputTokens: maxTokens }
        })
      });
      j = await r.json().catch(() => ({}));
    } catch (_) {
      return { ok: false, status: 502, error: 'upstream' };
    }
    if (r.status === 404) continue; // 모델 이름이 바뀐 경우 다음 후보로
    if (r.status === 429) return { ok: false, status: 429, error: 'rate_limited' };
    if (r.status === 403) return { ok: false, status: 503, error: 'ai_unavailable' };
    if (r.status === 400) return { ok: false, status: 502, error: 'bad_request' };
    if (r.status >= 500) return { ok: false, status: 502, error: 'upstream' };
    const out = (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('');
    const value = parseJSON(out);
    if (value == null) return { ok: false, status: 502, error: 'invalid_json' };
    return { ok: true, value, model };
  }
  return { ok: false, status: 503, error: 'ai_unavailable' };
}

module.exports = { askGemini, kstToday };
