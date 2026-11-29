// MovieKu — Cloudflare Worker
// Melayani static assets dan proxy API untuk bypass CORS ke provider stream

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Accept',
};

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...JSON_HEADERS, ...CORS_HEADERS },
  });
}

// Daftar domain provider yang diizinkan untuk di-proxy
// Mencegah penyalahgunaan endpoint sebagai open proxy
const ALLOWED_PROXY_HOSTS = new Set([
  'webstreamr.hayd.uk',
  'raw.githubusercontent.com',
  'api.comet.bzh',
  'comet.elfhosted.com',
  'stremio.elfhosted.com',
  'torrentio.strem.fun',
  'api.strem.io',
  'v3-cinemeta.strem.io',
  'streams.vidsrc.to',
  'vidsrc.to',
  'vidsrc.me',
  'vidsrc.xyz',
  'vidsrc.icu',
  '2embed.cc',
  'multiembed.mov',
  'embed.su',
]);

// Proxy satu request ke provider eksternal agar menghindari CORS di browser
// GET /api/proxy?url=<encoded-url>
async function proxyRequest(request) {
  if (request.method !== 'GET') return json({ error: 'Metode tidak didukung.' }, 405);

  const reqUrl = new URL(request.url);
  const target = reqUrl.searchParams.get('url');
  if (!target) return json({ error: 'Parameter url diperlukan.' }, 400);

  let targetUrl;
  try {
    targetUrl = new URL(decodeURIComponent(target));
  } catch {
    return json({ error: 'URL tidak valid.' }, 400);
  }

  if (targetUrl.protocol !== 'https:') {
    return json({ error: 'Hanya HTTPS yang diizinkan.' }, 400);
  }

  if (!ALLOWED_PROXY_HOSTS.has(targetUrl.hostname.toLowerCase())) {
    return json({ error: `Domain tidak diizinkan: ${targetUrl.hostname}` }, 403);
  }

  try {
    const upstream = await fetch(targetUrl.toString(), {
      headers: {
        'Accept': 'application/json, text/html, */*',
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36',
        'Accept-Language': 'en-US,en;q=0.9',
        'Cache-Control': 'no-cache',
      },
      redirect: 'follow',
    });

    const contentType = upstream.headers.get('content-type') || 'application/octet-stream';
    const body = await upstream.arrayBuffer();

    return new Response(body, {
      status: upstream.status,
      headers: {
        'Content-Type': contentType,
        ...CORS_HEADERS,
        'Cache-Control': 'no-store',
      },
    });
  } catch (err) {
    return json({ error: `Gagal mengambil data dari provider: ${err.message}` }, 502);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Handle OPTIONS preflight untuk CORS
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    // Proxy endpoint untuk provider yang memerlukan bypass CORS
    if (url.pathname === '/api/proxy') return proxyRequest(request);

    if (url.pathname.startsWith('/api/')) return json({ error: 'Endpoint API tidak ditemukan.' }, 404);

    return env.ASSETS.fetch(request);
  },
};
