// /n/demo-cafe/panel → panel del dueño DE EJEMPLO (16/12/2026, comentarios sobre el demo): de solo lectura y con datos
// inventados pero creíbles, para que quien prueba el demo vea "así lo ves tú". No toca la base: los datos viven aquí.
// Solo existe para demo-cafe; cualquier otro slug vuelve a su portal. El panel real es /panel (con cuenta).
import { esc, html, redirigir } from '../../../lib/util.js';
import { redesNef } from '../../../lib/portal.js';

const NEF_WA = '573224731560';
const wa = (texto) => `https://wa.me/${NEF_WA}?text=${encodeURIComponent(texto)}`;

// Semana de ejemplo (lunes a domingo). Visitas = toques/escaneos en las mesas.
const DIAS = [['Lun', 48], ['Mar', 52], ['Mié', 57], ['Jue', 61], ['Vie', 74], ['Sáb', 71], ['Dom', 49]];
const NUEVOS = 38;
const VOLVIERON = 117;
// Del club, llevan más tiempo del que suelen tardar en volver (nombres inventados)
const SE_FUERON = [
  { nombre: 'Andrea M.', ultima: 'hace 26 días', suele: 'venía cada semana', sellos: 5 },
  { nombre: 'Julián R.', ultima: 'hace 31 días', suele: 'venía 2 veces por semana', sellos: 6 },
  { nombre: 'Paola G.', ultima: 'hace 23 días', suele: 'venía cada 10 días', sellos: 2 },
  { nombre: 'Camilo T.', ultima: 'hace 40 días', suele: 'venía cada semana', sellos: 7 },
];
const VISTOS = [['Capuchino', 184], ['Desayuno cafetero', 151], ['Torta de chocolate', 132], ['Huevos rancheros', 97], ['Malteada de fresa', 88]];
const CANJES = [['Café de la casa', 12], ['Chocolate con almojábana', 5], ['Torta de chocolate', 3], ['Capuchino con galleta', 1]];
const RESENAS = { abrieron: 23, delClub: 19 };

export async function onRequestGet({ params, request }) {
  const slug = String(params.slug || '').toLowerCase();
  if (slug !== 'demo-cafe') return redirigir(new URL(`/n/${encodeURIComponent(slug)}`, request.url).href);

  const visitas = DIAS.reduce((s, [, v]) => s + v, 0);
  const max = Math.max(...DIAS.map(([, v]) => v));
  const pctVolvieron = Math.round((VOLVIERON / (NUEVOS + VOLVIERON)) * 100);
  const maxVisto = VISTOS[0][1];
  const canjes = CANJES.reduce((s, [, v]) => s + v, 0);

  const mensaje = (p) => `Hola ${p.nombre.split(' ')[0]}, hace rato no te vemos por Café Luna. Tu tarjeta va en ${p.sellos} de 8 sellos. Cuando quieras, aquí está tu mesa.`;

  return html(`<!doctype html><html lang="es"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Panel de ejemplo · Café Luna · Nef</title>
<link rel="icon" href="/assets/marca/icono-app-nef.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="stylesheet" href="/assets/nef-ui.css">
</head>
<body class="nef">
<div class="n-franja-demo" role="note"><span>Panel de ejemplo · datos inventados</span><nav><a href="/n/demo-cafe">Volver al demo</a><a href="/">Volver a Nef</a></nav></div>
<header class="n-barra"><img class="n-logo" src="/assets/marca/logo-nef.svg" alt="nef" width="70" height="26"><span class="n-espacio"></span><span class="n-negocio">Café Luna</span></header>
<main class="n-contenido">
  <div class="n-encabezado"><div><p class="n-etiqueta">Esta semana</p><h1>Así va Café Luna</h1><p>Lo que ve el dueño en su celular o computador. Solo lectura.</p></div></div>

  <section class="n-kpis" aria-label="Resumen de la semana">
    <div class="n-kpi destacado"><small>Visitas</small><div class="n-num">${visitas}</div><div class="n-cambio sube">+9% que la semana pasada</div></div>
    <div class="n-kpi"><small>Clientes nuevos</small><div class="n-num">${NUEVOS}</div><div class="n-cambio">primera vez en el club</div></div>
    <div class="n-kpi"><small>Volvieron</small><div class="n-num">${VOLVIERON}</div><div class="n-cambio">ya habían venido</div></div>
    <div class="n-kpi"><small>Premios canjeados</small><div class="n-num">${canjes}</div><div class="n-cambio">en la caja</div></div>
  </section>

  <div class="n-rejilla dos">
    <section class="n-tarjeta">
      <h2>Visitas por día</h2><p>El viernes es tu día más fuerte.</p>
      <div class="n-barras" role="img" aria-label="Visitas por día: ${DIAS.map(([d, v]) => `${d} ${v}`).join(', ')}">
        ${DIAS.map(([d, v]) => `<div${v === max ? ' class="destacada"' : ''}><span>${v}</span><i style="--v:${(v / max).toFixed(2)}"></i><span>${d}</span></div>`).join('')}
      </div>
    </section>

    <section class="n-tarjeta">
      <h2>Nuevos y de siempre</h2><p>De cada 10 clientes, ${Math.round(pctVolvieron / 10)} ya habían venido.</p>
      <div class="n-reparto" role="img" aria-label="${NUEVOS} nuevos y ${VOLVIERON} que volvieron"><i style="--p:${100 - pctVolvieron}%"></i></div>
      <div class="n-leyenda-dos"><span><b>${NUEVOS}</b> nuevos</span><span><b>${VOLVIERON}</b> volvieron</span></div>
    </section>

    <section class="n-tarjeta">
      <h2>Dejaron de venir</h2><p>Del club, llevan más tiempo del que suelen tardar. Tú decides a quién escribirle.</p>
      <ul class="n-lista">
        ${SE_FUERON.map((p) => `<li><div class="n-principal"><b>${esc(p.nombre)}</b><span>${esc(p.ultima)} · ${esc(p.suele)}</span></div>
          <details class="n-wa-ej"><summary class="n-btn chico n-wa">WhatsApp</summary><div class="n-wa-msj"><small>Mensaje listo (en tu panel real se abre tu WhatsApp con este texto):</small><p>${esc(mensaje(p))}</p></div></details></li>`).join('')}
      </ul>
    </section>

    <section class="n-tarjeta">
      <h2>Lo más visto de la carta</h2><p>Platos que más abrieron esta semana.</p>
      <ol class="n-horiz">
        ${VISTOS.map(([nom, v]) => `<li><span>${esc(nom)}</span><i style="--v:${(v / maxVisto).toFixed(2)}"></i><b>${v}</b></li>`).join('')}
      </ol>
    </section>

    <section class="n-tarjeta">
      <h2>Premios canjeados</h2><p>Se canjean en la caja con las monedas de sus visitas.</p>
      <ul class="n-lista">
        ${CANJES.map(([nom, v]) => `<li><div class="n-principal"><b>${esc(nom)}</b></div><b class="n-num n-cuenta">${v}</b></li>`).join('')}
      </ul>
    </section>

    <section class="n-tarjeta">
      <h2>Reseñas</h2><p>Cuántos abrieron "Déjanos tu reseña". Nadie gana nada por reseñar.</p>
      <div class="n-fila">
        <div class="n-kpi"><small>Abrieron reseñas</small><div class="n-num">${RESENAS.abrieron}</div></div>
        <div class="n-kpi"><small>De ellos, del club</small><div class="n-num">${RESENAS.delClub}</div></div>
      </div>
    </section>
  </div>

  <section class="n-tarjeta n-cierre">
    <h2>¿Lo quieres para tu negocio?</h2>
    <p>Instalamos los puntos NFC y QR y te dejamos el panel listo.</p>
    <div class="n-fila-botones"><a class="n-btn principal" href="${esc(wa('Hola Nef, vi el panel de ejemplo de Café Luna y quiero más información.'))}">Escríbenos por WhatsApp</a><a class="n-btn secundario" href="/n/demo-cafe">Volver al demo</a></div>
  </section>
</main>
<footer class="n-pie">${redesNef()}</footer>
</body></html>`);
}
