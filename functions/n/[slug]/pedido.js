// /n/<slug>/pedido (02/12/2026): pedidos desde la mesa. PROVISIONAL hasta Tino Restaurante.
// POST → recibe el pedido de la carta. La mesa la pone el punto (?t=, que viene del chip o QR) y solo se acepta si ESTE
//        celular tocó ese punto hace menos de 2 horas (cookie anónima nef_d que pone /t/). Precios y "Agotado hoy" los
//        revisa la base, nunca el celular. Doble toque = un solo pedido (op).
// GET  → "Tu pedido": cómo va (Recibido → En preparación → Listo → Entregado), en vivo. Se paga en la caja de siempre.
import { rpc, esc, html, redirigir, paginaError } from '../../../lib/util.js';
import { inicioPagina, firma, icono } from '../../../lib/portal.js';
import { paquete } from '../../../lib/sectores.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const leerCookie = (request, nombre) => {
  const m = (request.headers.get('cookie') || '').match(new RegExp('(?:^|;\\s*)' + nombre + '=([^;]+)'));
  return m ? decodeURIComponent(m[1]) : null;
};
const json = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

export async function onRequestPost({ params, request, env }) {
  const slug = String(params.slug || '').toLowerCase();
  let b;
  try { b = await request.json(); } catch (e) { return json({ error: 'items' }, 400); }
  const disp = leerCookie(request, 'nef_d');
  const t = String(b.t || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16);
  const op = String(b.op || '');
  if (!t || !UUID.test(op) || !Array.isArray(b.items)) return json({ error: 'items' }, 400);
  const items = b.items.slice(0, 30).map((i) => ({ id: String(i.id || ''), cantidad: Number(i.cantidad) || 0, nota: String(i.nota || '').slice(0, 60) }));
  const club = /^[a-z0-9]{16,64}$/i.test(String(b.club || '')) ? String(b.club) : null;
  try {
    const r = await rpc(env, 'pedido_enviar', {
      p_slug: slug, p_tag: t, p_dispositivo: disp && UUID.test(disp) ? disp : null, p_items: items,
      p_nota: String(b.nota || '').slice(0, 140), p_op: op, p_club: club,
    });
    return json(r || { error: 'servicio' });
  } catch (e) {
    console.error(e);
    return json({ error: 'red' }, 502);
  }
}

export async function onRequestGet({ params, request, env }) {
  const url = new URL(request.url);
  const slug = String(params.slug || '').toLowerCase();
  const token = String(url.searchParams.get('p') || '').replace(/[^a-z0-9]/gi, '').slice(0, 64);
  const t = String(url.searchParams.get('t') || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16);
  let n;
  try { n = await rpc(env, 'negocio_publico', { p_slug: slug }); } catch (e) { console.error(e); return paginaError(env); }
  if (!n) return redirigir(new URL('/inactivo', url).href);
  const pz = paquete(n.sector).pedidos;
  if (!pz || !token) return redirigir(new URL(`/n/${encodeURIComponent(n.slug)}`, url).href);
  const carta = `/n/${encodeURIComponent(n.slug)}/carta${t ? `?t=${esc(t)}` : ''}`;
  const C = JSON.stringify({ slug: n.slug, token, estados: pz.estados }).replace(/</g, '\\u003c');

  return html(`${inicioPagina(n, { titulo: `Tu pedido · ${n.nombre}`, extraHead: '<meta name="robots" content="noindex"><script src="/api/config"></script>' })}
<main class="pt-pagina pt-pedido" id="pedido">
  <div class="pt-barra"><a class="pt-volver" href="${carta}" aria-label="Volver a la carta">${icono('volver')}</a><h1>Tu pedido</h1><span></span></div>
  <div class="pt-turno-ficha pt-pedido-ficha" id="p-ficha" aria-live="polite">
    <small class="pt-versalitas" id="p-mesa"></small>
    <b id="p-numero">Cargando…</b>
    <span id="p-hora"></span>
  </div>
  <ol class="pt-etapas pt-pedido-etapas" id="p-etapas">${['nuevo', 'aceptado', 'listo', 'entregado'].map((e, i) => `<li data-etapa="${i}"><i></i><span>${esc(pz.estados[e])}</span></li>`).join('')}</ol>
  <p class="pt-turno-estado" id="p-estado"></p>
  <div class="pt-aviso alerta" id="p-cancelado" hidden></div>
  <ul class="pt-pedido-items" id="p-items"></ul>
  <div class="pt-pedido-total"><span>Total aproximado</span><b id="p-total"></b></div>
  <p class="pt-frase pt-pedido-paga">${esc(pz.paga)}</p>
  <a class="pt-accion marca" href="${carta}">Pedir algo más</a>
  ${firma(n.slug)}
</main>
<script type="module">
  import { rpc, pesos } from '/assets/nef-rpc.js';
  const C = ${C};
  const $ = (id) => document.getElementById(id);
  const ORDEN = ['nuevo', 'aceptado', 'listo', 'entregado'];
  let avisado = false, reloj = null;
  async function actualizar() {
    let e; try { e = await rpc('pedido_estado', { p_slug: C.slug, p_token: C.token }); } catch (err) { return; }
    if (!e) { $('p-numero').textContent = 'No encontramos este pedido'; clearInterval(reloj); return; }
    $('p-mesa').textContent = e.mesa; $('p-numero').textContent = 'Pedido #' + e.numero; $('p-hora').textContent = e.hora;
    const k = ORDEN.indexOf(e.estado), cancelado = e.estado === 'cancelado';
    document.querySelectorAll('#p-etapas li').forEach((li) => { const j = +li.dataset.etapa; li.classList.toggle('hecha', !cancelado && j < k); li.classList.toggle('ahora', !cancelado && j === k); });
    $('p-etapas').hidden = cancelado;
    $('p-estado').textContent = cancelado ? '' : C.estados['texto_' + e.estado] || '';
    $('p-cancelado').hidden = !cancelado; $('p-cancelado').textContent = cancelado ? 'Pedido cancelado: ' + (e.motivo || 'el restaurante no pudo atenderlo') : '';
    const ul = $('p-items'); ul.textContent = '';
    for (const i of e.items || []) {
      const li = document.createElement('li');
      const b = document.createElement('b'); b.textContent = i.cantidad + ' × ' + i.nombre; li.append(b);
      if (i.nota) { const s = document.createElement('small'); s.textContent = i.nota; li.append(s); }
      ul.append(li);
    }
    if (e.nota) { const li = document.createElement('li'); li.className = 'nota'; li.textContent = 'Nota: ' + e.nota; ul.append(li); }
    $('p-total').textContent = pesos(e.total);
    if (e.estado === 'listo' && !avisado) {
      avisado = true;
      try { navigator.vibrate && navigator.vibrate([200, 100, 200]); } catch (err) { /* nada */ }
      try { new Audio('/assets/sonidos/premio.mp3').play().catch(() => {}); } catch (err) { /* nada */ }
    }
    if (cancelado || e.estado === 'entregado') clearInterval(reloj);
  }
  actualizar(); reloj = setInterval(actualizar, 8000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) actualizar(); });
</script>
</body></html>`);
}
