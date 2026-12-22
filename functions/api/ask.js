// Cloudflare Pages Function: POST /api/ask {q} -> {answer}
// Needs the secret GROQ_API_KEY. Needs a KV binding LIMITS for the daily limits (it refuses to run without it). Optional: GROQ_MODEL.
const PER_VISITOR = 5, PER_DAY = 300;
const SYSTEM = 'You are Hearly, a friendly Windows assistant that explains things out loud. ' +
  'Answer the question in 2 or 3 short, plain spoken sentences, under 60 words. No lists, no markdown, no emoji. ' +
  'On this website you cannot see the person\'s screen; if the question depends on their screen, give a short general answer ' +
  'and mention that the Hearly app would look at their screen to answer exactly.';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
});

async function allowed(env, ip) {
  const day = new Date().toISOString().slice(0, 10);
  const kv = env.LIMITS, kIp = `ip:${day}:${ip}`, kAll = `all:${day}`;
  const [a, b] = await Promise.all([kv.get(kIp), kv.get(kAll)]);
  const nIp = +a || 0, nAll = +b || 0;
  if (nIp >= PER_VISITOR || nAll >= PER_DAY) return false;
  await Promise.all([kv.put(kIp, String(nIp + 1), { expirationTtl: 172800 }), kv.put(kAll, String(nAll + 1), { expirationTtl: 172800 })]);
  return true;
}

export async function onRequestPost({ request, env }) {
  const origin = request.headers.get('origin');
  if (origin && origin !== new URL(request.url).origin) return json({ error: 'origin' }, 403);
  if (!env.GROQ_API_KEY || !env.LIMITS) return json({ error: 'not_configured' }, 503);
  let q = '';
  try { q = String((await request.json()).q || '').trim().slice(0, 300); } catch { return json({ error: 'bad_request' }, 400); }
  if (q.length < 2) return json({ error: 'empty' }, 400);
  if (!(await allowed(env, request.headers.get('cf-connecting-ip') || 'unknown'))) return json({ error: 'limit' }, 429);
  const r = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: { authorization: `Bearer ${env.GROQ_API_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify({ model: env.GROQ_MODEL || 'llama-3.3-70b-versatile', max_tokens: 160, temperature: 0.4,
      messages: [{ role: 'system', content: SYSTEM }, { role: 'user', content: q }] }),
  });
  if (!r.ok) return json({ error: 'upstream' }, 502);
  const data = await r.json();
  const answer = (data.choices?.[0]?.message?.content || '').replace(/[*#_`]/g, '').trim();
  return answer ? json({ answer }) : json({ error: 'upstream' }, 502);
}
export const onRequest = () => json({ error: 'method' }, 405);
