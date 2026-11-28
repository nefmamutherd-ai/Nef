// /t/<codigo>      → lo que va grabado en el chip NFC
// /t/<codigo>?q    → lo que va en el código QR (así se distingue NFC vs QR en las estadísticas)
// Cookie anónima nef_d (uuid, sin datos personales): un toque por dispositivo y tag cada 30 min.
import { rpc, dispositivo, urlDeBoton, urlSegura, redirigir, paginaError } from '../../lib/util.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function leerCookie(request, nombre) {
  for (const parte of (request.headers.get('cookie') || '').split(';')) {
    const i = parte.indexOf('=');
    if (i > 0 && parte.slice(0, i).trim() === nombre) return parte.slice(i + 1).trim();
  }
  return null;
}

// Chip rápido (28/11/2026): el destino de cada chip se guarda 60 s en la caché del servidor de Cloudflare más cercano.
// Si ya está, se redirige de una (≈ 0,05 s) y el toque se registra por detrás (waitUntil), sin hacer esperar al cliente.
// Un cambio de destino en el admin tarda como mucho 1 minuto en verse.
const SEGUNDOS_CACHE = 60;
const llaveCache = (codigo) => new Request(`https://cache.nef.interno/t/${encodeURIComponent(codigo)}`);

export async function onRequestGet({ params, request, env, waitUntil }) {
  const url = new URL(request.url);
  const codigo = String(params.codigo || '').toLowerCase();
  const medio = url.searchParams.has('q') ? 'qr' : 'nfc';
  let disp = leerCookie(request, 'nef_d');
  if (!disp || !UUID.test(disp)) disp = crypto.randomUUID();
  const registrar = () => rpc(env, 'resolver_toque', {
    p_codigo: codigo,
    p_medio: medio,
    p_dispositivo: dispositivo(request.headers.get('user-agent')),
    p_dispositivo_id: disp,
  });
  // TOQUES_SIN_CACHE=1 (sitio local de pruebas): sin caché, para que apagar un negocio se vea al instante
  const cache = !env.TOQUES_SIN_CACHE && typeof caches !== 'undefined' && caches.default ? caches.default : null;

  let r = null;
  if (cache) {
    try { const guardado = await cache.match(llaveCache(codigo)); if (guardado) r = await guardado.json(); } catch (e) { r = null; }
  }
  if (r && r.estado === 'ok') {
    // De la caché: se redirige ya y el toque se cuenta por detrás
    const p = registrar().catch((e) => console.error(e));
    if (waitUntil) waitUntil(p);
  } else {
    try {
      r = await registrar();
    } catch (e) {
      console.error(e);
      return paginaError(env);
    }
    if (cache && r && r.estado === 'ok') {
      const guardar = cache.put(llaveCache(codigo), new Response(JSON.stringify(r), {
        headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${SEGUNDOS_CACHE}` },
      })).catch(() => {});
      if (waitUntil) waitUntil(guardar);
    }
  }

  let res;
  if (!r || r.estado !== 'ok') {
    res = redirigir(new URL('/inactivo', url).href);
  } else {
    const hub = new URL(`/n/${encodeURIComponent(r.slug)}`, url);
    hub.searchParams.set('t', codigo);

    const base = `/n/${encodeURIComponent(r.slug)}`;
    let destino = null;
    if (r.destino === 'url') destino = urlSegura(r.url);
    else if (r.destino === 'wifi') hub.hash = 'wifi';
    else if (r.destino === 'club') destino = new URL(`${base}/club`, url).href;
    else if (r.destino === 'entrada') destino = new URL(`${base}/entrada`, url).href;
    else if (r.destino === 'producto') destino = r.producto_id ? new URL(`${base}/p/${encodeURIComponent(r.producto_id)}`, url).href : null;
    else if (r.destino !== 'hub') destino = urlDeBoton(r, r.destino);

    // Si el destino directo no está configurado, cae a la página del negocio
    res = redirigir(destino || hub.href);
  }
  res = new Response(res.body, res);
  res.headers.append('Set-Cookie', `nef_d=${disp}; Max-Age=31536000; Path=/; HttpOnly; Secure; SameSite=Lax`);
  return res;
}
