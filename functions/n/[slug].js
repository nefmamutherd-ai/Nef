// /n/<slug> → portal del negocio (SSR). Se arma en el servidor para que cargue al instante después del toque.
// Estructura: docs/UI.md §3 · Componentes: public/assets/portal.css · Textos y botones: lib/sectores/*.json
import { rpc, esc, urlDeBoton, html, redirigir, paginaError, urlSegura, fotoSegura } from '../../lib/util.js';
import { paquete, botonesPortal } from '../../lib/sectores.js';
import { inicioPagina, firma, icono, fondoVivo, TEMAS } from '../../lib/portal.js';

const mayuscula = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);
// "Instalar" (27/11/2026, Jacobo: para gimnasios, por los horarios): botoncito en la esquina de arriba. En Android/Chrome
// abre el instalador del sistema; en iPhone (Safari no tiene ese instalador) muestra los 2 pasos de "Agregar a inicio".
// Ya instalada (se abre como app) o en un navegador que no puede, no aparece.
const instalar = (n) => `<button type="button" class="pt-instalar" id="instalar" hidden aria-label="Instalar ${esc(n.nombre)} en tu celular">${icono('descargar')}<span>Instalar</span></button>
<div class="pt-fondo" id="fondo-instalar" hidden></div>
<div class="pt-hoja" id="hoja-instalar" role="dialog" aria-labelledby="t-instalar" hidden>
  <h2 id="t-instalar">Tenlo como app</h2>
  <p class="pt-frase">Así abres ${esc(n.nombre)} de un toque, con tus clases y tu racha.</p>
  <ol class="pt-pasos"><li><span>Toca <b>Compartir</b> ${icono('compartir')} abajo en Safari.</span></li><li><span>Elige <b>Agregar a inicio</b> y luego <b>Agregar</b>.</span></li></ol>
  <button type="button" class="pt-link" data-cerrar>Listo</button>
</div>
<script type="module">
  import { hoja } from '/assets/nef-rpc.js';
  const b = document.getElementById('instalar');
  const app = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent);
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
  let aviso = null;
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); aviso = e; if (!app) b.hidden = false; });
  window.addEventListener('appinstalled', () => { b.hidden = true; });
  if (!app && iphone) b.hidden = false;
  const h = hoja(document.getElementById('hoja-instalar'));
  b.addEventListener('click', async () => {
    if (aviso) { aviso.prompt(); const r = await aviso.userChoice; if (r && r.outcome === 'accepted') b.hidden = true; aviso = null; return; }
    h.abrir();
  });
</script>`;

const iniciales = (nombre) =>
  String(nombre || '?').trim().split(/\s+/).slice(0, 2).map((p) => p.charAt(0)).join('').toUpperCase() || '?';

export async function onRequestGet({ params, request, env }) {
  const url = new URL(request.url);
  const slug = String(params.slug || '').toLowerCase();
  const t = (url.searchParams.get('t') || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16);

  let n, nombreTag = null;
  try {
    [n, nombreTag] = await Promise.all([
      rpc(env, 'negocio_publico', { p_slug: slug }),
      t ? rpc(env, 'tag_publico', { p_slug: slug, p_codigo: t }) : null,
    ]);
  } catch (e) {
    console.error(e);
    return paginaError(env);
  }
  if (!n) return redirigir(new URL('/inactivo', url).href);
  // Vista previa del admin: cambia solo la ropa (tema) y el color, nunca datos
  const vista = url.searchParams.get('vista');
  const colorVista = url.searchParams.get('color');
  if (TEMAS.includes(vista)) n = { ...n, tema: vista };
  if (/^#[0-9a-f]{6}$/i.test(colorVista || '')) n = { ...n, color: colorVista };
  const conCarta = !!(n.servicios && n.servicios.catalogo && n.tiene_carta);
  let pop = [];
  if (conCarta) { try { pop = (await rpc(env, 'carta_populares', { p_slug: slug })) || []; } catch { pop = []; } }

  const pq = paquete(n.sector);
  const q = t ? `?t=${t}` : '';
  const href = (b) => `/c/${encodeURIComponent(n.slug)}/${b}${q}`;
  const conTag = (ruta) => (ruta.startsWith('/c/') ? ruta + q : ruta);

  // Botones grandes (máximo 3, el primero principal)
  const botones = botonesPortal(n).map((b, i) =>
    `<a class="pt-boton${i === 0 ? ' principal' : ''}" href="${esc(conTag(b.ruta))}" data-boton="${esc(b.id)}" data-icono="${esc(b.icono)}">` +
    `<i class="pt-ico">${icono(b.icono)}</i><span>${esc(b.texto)}</span>${b.detalle ? `<em>${esc(b.detalle)}</em>` : ''}${icono('flecha', ' pt-flecha')}</a>`
  );

  // Enlaces de texto (lo secundario). Todos pasan por /c/<slug>/<boton> para contar el clic.
  const enlaces = [];
  const hayCatalogo = botonesPortal(n).some((b) => b.servicio === 'catalogo');
  if (urlDeBoton(n, 'menu') && !hayCatalogo) enlaces.push(`<a href="${href('menu')}">${esc(mayuscula(pq.palabras.catalogo))}</a>`);
  if (n.wifi_nombre) {
    enlaces.push(`<details id="wifi"><summary>WiFi</summary>
      <div class="pt-fondo" data-cerrar></div>
      <div class="pt-hoja" role="dialog" aria-label="WiFi">
        <h2>Conéctate al WiFi</h2>
        <div class="pt-dato"><small>Red</small><b>${esc(n.wifi_nombre)}</b></div>
        ${n.wifi_clave
          ? `<div class="pt-dato"><small>Clave</small><b id="clave">${esc(n.wifi_clave)}</b></div>
             <button type="button" class="pt-accion" id="copiar">Copiar clave</button>`
          : `<div class="pt-dato"><small>Clave</small><b>Red abierta, sin clave</b></div>`}
        <button type="button" class="pt-link" data-cerrar>Cerrar</button>
      </div></details>`);
  }
  if (urlDeBoton(n, 'whatsapp')) enlaces.push(`<a href="${href('whatsapp')}">WhatsApp</a>`);
  if (urlDeBoton(n, 'instagram')) enlaces.push(`<a href="${href('instagram')}">Instagram</a>`);
  (Array.isArray(n.links) ? n.links : []).forEach((l, i) => {
    if (l && l.titulo && urlSegura(l.url)) enlaces.push(`<a href="${href('link' + i)}">${esc(l.titulo)}</a>`);
  });

  // Logo: link https o archivo del propio sitio (/assets/…, el de las demos)
  const logo = fotoSegura(n.logo_url)
    ? `<div class="pt-logo con-imagen"><img src="${esc(fotoSegura(n.logo_url))}" alt=""></div>`
    : `<div class="pt-logo" aria-hidden="true">${esc(iniciales(n.nombre))}</div>`;
  const lugar = nombreTag || n.ubicacion_etiqueta || '';
  const carta = `/n/${encodeURIComponent(n.slug)}/carta${q}`;
  // "Elige por mí" en la portada (pedido de Jacobo): abre la tragamonedas de la carta de una
  // "Elige por mí" se puede apagar por sector (10/12/2026: el lavadero no lo usa)
  const elige = conCarta && pq.elige_por_mi !== false ? `<a class="pt-baldosa pt-baldosa-elige" href="${esc(carta)}#elige"><i class="pt-dado">${icono('dado')}</i><span>Elige por mí</span><em>Que la suerte decida</em></a>` : '';
  // Baldosa extra del paquete del sector (gimnasio: "Plano del gimnasio")
  const bx = pq.baldosa_extra;
  const extra = bx ? `<a class="pt-baldosa pt-baldosa-extra" href="${esc(bx.ruta.replace('{slug}', encodeURIComponent(n.slug)))}"><i class="pt-dado">${icono(bx.icono)}</i><span>${esc(bx.texto)}</span>${bx.detalle ? `<em>${esc(bx.detalle)}</em>` : ''}</a>` : '';
  const fotos = (pop || []).filter((p) => fotoSegura(p.foto_url)).slice(0, 8);
  const populares = fotos.length >= 2 ? `<section class="pt-populares pt-entra" aria-label="Los favoritos"><h2 class="pt-versalitas">Los favoritos</h2>
    <div class="pt-carrusel">${fotos.map((p) => `<a class="pt-pop" href="${esc(carta)}"><img src="${esc(fotoSegura(p.foto_url))}" alt="" width="300" height="300" loading="lazy" decoding="async"><b>${esc(p.nombre)}</b></a>`).join('')}</div></section>` : '';
  const deco = fondoVivo(n.sector, n.tema);
  // "Nuestra historia" (30/11/2026): opcional, la escribe el dueño en su panel (pestaña Catálogo). Vacía = no sale.
  const hi = n.historia && typeof n.historia.texto === 'string' && n.historia.texto.trim() ? n.historia : null;
  const fotoHi = hi && fotoSegura(hi.foto);
  const historia = hi ? `<section class="pt-historia pt-entra" aria-labelledby="pt-historia-tit">${fotoHi ? `<img class="pt-historia-foto" src="${esc(fotoHi)}" alt="" width="96" height="96" loading="lazy" decoding="async">` : ''}
    <div><h2 class="pt-versalitas" id="pt-historia-tit">Nuestra historia</h2><p>${esc(hi.texto.trim())}</p></div></section>` : '';

  return html(`${inicioPagina(n, { extraHead: n.descripcion ? `<meta name="description" content="${esc(n.descripcion)}">` : '' })}
${deco}
<main class="pt-pagina pt-inicio">
  <header class="pt-cabeza pt-portada pt-entra">${logo}<h1>${esc(n.nombre)}</h1>${lugar ? `<p class="pt-versalitas pt-lugar">${esc(lugar)}</p>` : ''}<div class="pt-filete" aria-hidden="true"><i></i></div>${n.descripcion ? `<p class="pt-versalitas">${esc(n.descripcion)}</p>` : ''}</header>
  ${botones.length || elige || extra ? `<div class="pt-botones pt-entra">${botones.join('')}${elige}${extra}</div>` : ''}
  ${populares}
  ${historia}
  ${enlaces.length ? `<nav class="pt-enlaces pt-puntos">${enlaces.join('')}</nav>` : ''}
  ${firma()}
</main>
${pq.instalable ? instalar(n) : ''}
<script>
  (function () {
    var w = document.getElementById('wifi');
    if (!w) return;
    var hoja = w.querySelector('.pt-hoja'), fondo = w.querySelector('.pt-fondo'), avisado = false;
    function abrir() {
      requestAnimationFrame(function () { requestAnimationFrame(function () { hoja.classList.add('abierta'); fondo.classList.add('abierta'); }); });
      if (!avisado) { avisado = true; try { navigator.sendBeacon(${JSON.stringify(href('wifi'))}); } catch (e) {} }
    }
    function cerrar() {
      hoja.classList.remove('abierta'); fondo.classList.remove('abierta');
      setTimeout(function () { w.open = false; }, 300);
    }
    w.addEventListener('toggle', function () { if (w.open) abrir(); });
    w.querySelectorAll('[data-cerrar]').forEach(function (b) { b.addEventListener('click', cerrar); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && w.open) cerrar(); });
    if (location.hash === '#wifi') w.open = true;
    var b = document.getElementById('copiar');
    if (b) b.addEventListener('click', function () {
      var c = document.getElementById('clave').textContent;
      (navigator.clipboard ? navigator.clipboard.writeText(c) : Promise.reject()).then(function () { b.textContent = '¡Copiada!'; }, function () {
        var r = document.createRange(); r.selectNodeContents(document.getElementById('clave'));
        var s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selecciónala y cópiala';
      });
    });
  })();
</script>
</body></html>`);
}
