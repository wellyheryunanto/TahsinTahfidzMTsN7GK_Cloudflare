export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === '/api' || url.pathname.startsWith('/api/')) {
      return handleApi(request, env);
    }

    // Selain /api → layani file statis dari folder public/
    return env.ASSETS.fetch(request);
  }
};

async function handleApi(request, env) {
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS'
  };
  if (request.method === 'OPTIONS') return new Response(null, { headers: cors });

  let body;
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: 'Body harus JSON' }, 400, cors);
  }

  try {
    if (body.fn === 'ping') {
      const res = await fetch(
        env.SUPABASE_URL + '/rest/v1/guru?select=id_guru&limit=1',
        { headers: sbHeaders(env) }
      );
      const rows = await res.json();
      return json({ ok: true, data: { db: 'tersambung', contoh: rows } }, 200, cors);
    }
    return json({ ok: false, error: 'Fungsi tidak dikenal: ' + body.fn }, 404, cors);
  } catch (e) {
    return json({ ok: false, error: e.message }, 500, cors);
  }
}

function sbHeaders(env) {
  const key = env.SUPABASE_KEY;
  const h = { apikey: key, 'Content-Type': 'application/json' };
  if (key.startsWith('eyJ')) h.Authorization = 'Bearer ' + key;
  return h;
}

const json = (obj, status, headers) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { 'Content-Type': 'application/json', ...headers }
  });
