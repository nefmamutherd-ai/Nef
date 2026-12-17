// Carta: aparición al hacer scroll, pestañas que siguen el scroll, hoja de detalle y "Elige por mí" (tragamonedas).
// Datos → textContent. Girar NO da monedas ni premios (regla 2): solo sugiere un plato.
// El resultado se decide ANTES de animar; la animación solo lo muestra.
import { rpc, hoja } from '/assets/nef-rpc.js';
import { elegir, candidatos } from '/assets/elegir.js';

document.documentElement.classList.add('con-js');
const raiz = document.getElementById('carta');
const slug = raiz.dataset.slug;
const tag = raiz.dataset.tag || null;
const $ = (id) => document.getElementById(id);
const productos = JSON.parse($('datos-carta').textContent || '[]');
const porId = new Map(productos.map((p) => [p.id, p]));
const pesos = (n) => '$' + new Intl.NumberFormat('es-CO').format(n || 0);
const evento = (tipo, producto = null) => rpc('registrar_evento_carta', { p_slug: slug, p_tipo: tipo, p_producto: producto, p_tag: tag }).catch(() => {});

evento('ver_carta');

// ── Aparecer al hacer scroll (escalonado dentro de cada tanda) ─────────────────────
const porRevelar = [...document.querySelectorAll('.pt-revela')];
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((ents) => {
    ents.filter((e) => e.isIntersecting).forEach((e, i) => {
      e.target.style.transitionDelay = `${i * 70}ms`;
      e.target.classList.add('visible');
      io.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -8% 0px' });
  porRevelar.forEach((el) => io.observe(el));
} else porRevelar.forEach((el) => el.classList.add('visible'));

// ── Pestañas: tocar → ir a la sección; hacer scroll → se marca la visible ──────────
const pestanas = [...document.querySelectorAll('.pt-pestanas [data-cat]')];
const marcar = (cat) => pestanas.forEach((b) => {
  const activa = b.dataset.cat === cat;
  b.setAttribute('aria-selected', String(activa));
  if (activa) b.scrollIntoView({ block: 'nearest', inline: 'nearest' });
});
let saltando = false;
pestanas.forEach((b) => b.addEventListener('click', () => {
  saltando = true;
  marcar(b.dataset.cat);
  $('cat-' + b.dataset.cat).scrollIntoView({ behavior: 'smooth', block: 'start' });
  setTimeout(() => (saltando = false), 800);
}));
if (pestanas.length && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entradas) => {
    if (saltando) return;
    const visible = entradas.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
    if (visible) marcar(visible.target.dataset.cat);
  }, { rootMargin: '-130px 0px -55% 0px' });
  document.querySelectorAll('.pt-seccion').forEach((s) => io.observe(s));
}

// ── Hoja de detalle (cierra con fondo, Escape, "Cerrar" y el botón atrás del celular) ──
const detalle = hoja($('hoja-detalle'));
let conHistoria = false;
// ── Vista 3D y realidad aumentada: si el plato tiene modelo, la hoja abre directo en 3D (la foto se ve mientras carga) ──
// "Verlo en tu mesa" (realidad aumentada) APAGADO por ahora (Jacobo, 27/11/2026: "próximamente"); el 3D girable sigue.
// Para volver a prenderlo: true (el código de iPhone y Android sigue aquí abajo).
const RA_ACTIVA = false;
let visor = null;
const cargarVisor = () => (visor ||= import('/assets/vendor/model-viewer/model-viewer.min.js'));
const VISTA = { inclinacion: 62, min: 35, max: 80 }; // grados desde arriba: nunca se ve el plato por debajo
async function abrir3d(p) {
  const caja = $('d-3d');
  // Pantalla de carga: la foto borrosa de fondo + "Cargando tu plato"; el 3D entra con un fundido cuando está listo
  caja.textContent = '';
  caja.classList.remove('listo');
  const carga = document.createElement('div');
  carga.className = 'pt-3d-carga';
  if (p.foto_url) carga.style.setProperty('--fondo', `url("${encodeURI(p.foto_url)}")`);
  const anim = document.createElement('i'); anim.className = 'pt-3d-giro';
  const txt = document.createElement('span'); txt.textContent = 'Cargando tu plato…';
  carga.append(anim, txt);
  caja.append(carga);
  caja.hidden = false;
  $('d-foto').hidden = true;
  const volverAFoto = () => { if (abierto !== p) return; caja.hidden = true; caja.textContent = ''; $('d-foto').hidden = !p.foto_url; };
  try { await cargarVisor(); } catch { volverAFoto(); return; } // sin red: se queda la foto
  if (abierto !== p) return; // cambiaron de plato mientras cargaba
  const mv = document.createElement('model-viewer');
  const attrs = {
    src: p.modelo_url, alt: `${p.nombre} en 3D`, 'camera-controls': '', 'auto-rotate': '',
    'auto-rotate-delay': '2500', 'rotation-per-second': '20deg', 'camera-orbit': `20deg ${VISTA.inclinacion}deg auto`,
    'min-camera-orbit': `auto ${VISTA.min}deg auto`, 'max-camera-orbit': `auto ${VISTA.max}deg auto`,
    'touch-action': 'none', 'disable-pan': '', 'interpolation-decay': '120',
    'shadow-intensity': '1', 'shadow-softness': '0.9', 'environment-image': 'neutral', exposure: '1.05', 'interaction-prompt': 'none',
  };
  // iPhone: realidad aumentada propia del teléfono (Quick Look), la abre el mismo visor
  // Platos "solo 3D" (carpeta /solo3d/, p. ej. los de alto detalle): se giran, pero sin "Verlo en tu mesa"
  const soloTresD = !RA_ACTIVA || (p.modelo_url || '').includes('/solo3d/');
  if (ES_IPHONE && !soloTresD) Object.assign(attrs, { ar: '', 'ar-modes': 'quick-look', 'ar-scale': 'fixed', 'ar-placement': 'floor' });
  for (const [k, v] of Object.entries(attrs)) mv.setAttribute(k, v);
  mv.addEventListener('load', () => { caja.classList.add('listo'); mostrarDedo(caja, mv); }, { once: true });
  mv.addEventListener('error', volverAFoto, { once: true });
  // Al soltarlo, vuelve solo a la inclinación de siempre (conserva hacia dónde lo giraron de lado)
  // Al soltarlo (o después de hacer zoom), a los 2 s vuelve solo a la vista de siempre: misma inclinación, sin zoom
  // (conserva hacia dónde lo giraron de lado). Jacobo, 27/11: "que se devuelva a su posición original".
  let vuelta = null, tocando = false;
  const volver = () => {
    clearTimeout(vuelta);
    vuelta = setTimeout(() => {
      if (tocando) return;
      const o = mv.getCameraOrbit && mv.getCameraOrbit();
      if (o) mv.cameraOrbit = `${o.theta}rad ${VISTA.inclinacion}deg auto`;
      mv.fieldOfView = 'auto';
    }, 2000);
  };
  mv.addEventListener('pointerdown', () => { tocando = true; clearTimeout(vuelta); });
  const suelta = () => { tocando = false; volver(); };
  mv.addEventListener('pointerup', suelta);
  mv.addEventListener('pointercancel', suelta);
  // Zoom con dos dedos o con la rueda del mouse también vuelve
  mv.addEventListener('camera-change', (e) => { if (e.detail && e.detail.source === 'user-interaction' && !tocando) volver(); });
  caja.prepend(mv);
  if ((ES_IPHONE || ES_ANDROID) && !soloTresD) {
    const ar = document.createElement('button');
    ar.type = 'button'; ar.className = 'pt-ar'; ar.textContent = 'Verlo en tu mesa';
    ar.addEventListener('click', () => verEnMesa(p, mv));
    caja.append(ar);
  }
  evento('ver_3d', p.id);
}
// Dedito que muestra que el plato se puede girar: va y viene; se va con el primer toque o a los 6 s
function mostrarDedo(caja, mv) {
  const d = document.createElement('div');
  d.className = 'pt-dedo'; d.setAttribute('aria-hidden', 'true');
  d.innerHTML = '<svg viewBox="0 0 64 64" width="52" height="52"><path d="M26 30V12a4 4 0 0 1 8 0v14l10 2.4a5 5 0 0 1 3.8 5.7L46 46c-.6 4-4 7-8 7H32a8 8 0 0 1-6.4-3.2L17 38.6a3.6 3.6 0 0 1 5.4-4.8z" fill="#fff" stroke="#1D1B18" stroke-width="2.6" stroke-linejoin="round"/></svg>';
  caja.append(d);
  const quitar = () => { d.classList.add('fuera'); setTimeout(() => d.remove(), 400); };
  mv.addEventListener('pointerdown', quitar, { once: true });
  setTimeout(quitar, 6000);
}
let abierto = null;

const ES_IPHONE = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const ES_ANDROID = /Android/i.test(navigator.userAgent);
// Revisión oficial de Apple: el navegador sabe abrir AR Quick Look (falso en iPhones viejos y en el navegador de Instagram/Facebook)
const QUICK_LOOK = (() => { try { return document.createElement('a').relList.supports('ar'); } catch { return false; } })();
// En algunos navegadores la pregunta nunca responde: a los 2 s se toma como "no"
const soportaXR = async () => {
  if (!navigator.xr) return false;
  try {
    return !!(await Promise.race([navigator.xr.isSessionSupported('immersive-ar'), new Promise((r) => setTimeout(() => r(false), 2000))]));
  } catch { return false; }
};

// ¿Ya tiene la realidad aumentada de Google instalada? Se pregunta una vez al cargar para que el toque sea inmediato
const xrListo = ES_ANDROID ? soportaXR() : Promise.resolve(false);

// La app de Google (Scene Viewer): estable, con su propia guía en la cámara; el plato se arrastra y se gira con los dedos.
// (La cámara dentro de Chrome con WebXR — mesa-xr.js — se trababa y cerraba Chrome en el celular de prueba: se deja sin usar.)
// Si el celular no puede, Chrome vuelve aquí con #ra-no-compatible-<id> y sale el aviso.
// Este celular ya mostró que no puede (Jacobo, 27/11: "comenzó otra vez a intentarlo"): se recuerda y el botón muestra
// el aviso directo. Si la app de Google devuelve a la carta en menos de 4 s, también es que falló (a veces vuelve sin
// el #ra-no-compatible). El aviso trae "Intentar de nuevo" por si luego instala lo que faltaba.
const RA_NO = 'nef_ra_no_compatible';
const raGuardar = (v) => { try { v ? localStorage.setItem(RA_NO, '1') : localStorage.removeItem(RA_NO); } catch { /* sin almacenamiento */ } };
const raNoPuede = () => { try { return localStorage.getItem(RA_NO) === '1'; } catch { return false; } };
let raSalio = 0, raPlato = null;
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState !== 'visible' || !raSalio) return;
  const rapido = Date.now() - raSalio < 4000;
  raSalio = 0;
  if (rapido) { raGuardar(true); avisoNoCompatible(raPlato); }
});

function abrirGoogle(p) {
  raSalio = Date.now(); raPlato = p;
  const glb = new URL(p.modelo_url, location.href).href;
  const regreso = `${location.origin}${location.pathname}#ra-no-compatible-${p.id}`;
  location.href = `intent://arvr.google.com/scene-viewer/1.0?file=${encodeURIComponent(glb)}&mode=ar_preferred&title=${encodeURIComponent(p.nombre)}`
    + `#Intent;scheme=https;package=com.google.android.googlequicksearchbox;action=android.intent.action.VIEW;S.browser_fallback_url=${encodeURIComponent(regreso)};end;`;
}

// "Verlo en tu mesa": iPhone → Quick Look; Android → app de Google (si aún no tiene el servicio, antes un aviso de que puede pedirlo)
async function verEnMesa(p, mv) {
  evento('ver_ar', p.id);
  // iPhone: Quick Look viene con el teléfono (trae su propia guía). Si no puede (iPhone viejo, o navegador de Instagram/Facebook), se dice claro.
  if (ES_IPHONE) { if (QUICK_LOOK) mv.activateAR(); else avisoIphone(); return; }
  if (raNoPuede()) { avisoNoCompatible(p); return; }
  if (await xrListo) { abrirGoogle(p); return; }
  necesitaApp(() => abrirGoogle(p));
}

// Android sin "Servicios de Google Play para RA": se dice claro que hace falta y se ofrece instalarla.
// (Sin el servicio, la app de Google abría una pantalla blanca y devolvía a la carta sin explicar nada.)
const PLAY_ARCORE = 'https://play.google.com/store/apps/details?id=com.google.ar.core';
function necesitaApp(intentar) {
  const capa = document.createElement('div');
  capa.className = 'pt-guia';
  capa.setAttribute('role', 'dialog');
  capa.innerHTML = `<div class="pt-guia-tarjeta"><div class="pt-guia-icono azul" aria-hidden="true">i</div>
    <h2>Necesitas una app de Google</h2>
    <p class="pt-guia-texto">Para ver el plato en tu mesa, tu celular necesita <b>"Servicios de Google Play para RA"</b>. Es gratis y se instala una sola vez. Si tu celular no es compatible, Google Play te lo dirá.</p>
    <a class="pt-accion" data-instalar target="_blank" rel="noopener">Instalarla</a>
    <button type="button" class="pt-link" data-sig>Ya la tengo, intentar</button>
    <button type="button" class="pt-link" data-salir>Ahora no</button></div>`;
  capa.querySelector('[data-instalar]').href = PLAY_ARCORE;
  capa.querySelector('[data-instalar]').addEventListener('click', () => capa.remove());
  capa.querySelector('[data-sig]').addEventListener('click', () => { capa.remove(); intentar(); });
  capa.querySelector('[data-salir]').addEventListener('click', () => capa.remove());
  document.body.append(capa);
}

function avisoIphone() {
  const dentroDeApp = /Instagram|FBAN|FBAV|FB_IAB|Line\/|TikTok/i.test(navigator.userAgent);
  const capa = document.createElement('div');
  capa.className = 'pt-guia';
  capa.setAttribute('role', 'alertdialog');
  capa.innerHTML = '<div class="pt-guia-tarjeta"><div class="pt-guia-icono azul" aria-hidden="true">i</div><h2></h2><p class="pt-guia-texto"></p><button type="button" class="pt-accion">Entendido</button></div>';
  capa.querySelector('h2').textContent = dentroDeApp ? 'Ábrelo en Safari' : 'Tu iPhone no puede mostrarlo en la mesa';
  capa.querySelector('.pt-guia-texto').textContent = dentroDeApp
    ? 'Desde Instagram o Facebook no se puede ver el plato en tu mesa. Toca los tres puntos y elige "Abrir en Safari" (o "Abrir en el navegador").'
    : 'Se necesita un iPhone 6s o más nuevo con iOS al día. Puedes seguir viéndolo en 3D: gíralo con el dedo.';
  capa.querySelector('button').addEventListener('click', () => capa.remove());
  document.body.append(capa);
}

function avisoNoCompatible(p) {
  if (document.querySelector('.pt-guia')) return; // un aviso a la vez
  const capa = document.createElement('div');
  capa.className = 'pt-guia';
  capa.setAttribute('role', 'alertdialog');
  capa.innerHTML = `<div class="pt-guia-tarjeta"><div class="pt-guia-icono" aria-hidden="true">!</div>
    <h2>No es compatible con tu celular</h2>
    <p class="pt-guia-texto">Tu celular no puede mostrar platos en tu mesa. Puedes seguir viéndolo en 3D: gíralo con el dedo.</p>
    <button type="button" class="pt-accion" data-ok>Entendido</button>
    <button type="button" class="pt-link" data-otra>Intentar de nuevo</button></div>`;
  capa.querySelector('[data-ok]').addEventListener('click', () => capa.remove());
  capa.querySelector('[data-otra]').addEventListener('click', () => { capa.remove(); raGuardar(false); if (p && p.modelo_url) abrirGoogle(p); });
  document.body.append(capa);
}
// Volvió de la app de Google porque el celular no puede → aviso claro, con el plato abierto en 3D
function revisarCompatible() {
  const m = /^#ra-no-compatible-(.+)$/.exec(location.hash);
  if (!m) return;
  history.replaceState(history.state, '', location.pathname + location.search);
  const p = porId.get(m[1]);
  raSalio = 0; raGuardar(true);
  if (p && $('hoja-detalle').hidden) abrirDetalle(p);
  avisoNoCompatible(p);
}
window.addEventListener('hashchange', revisarCompatible);

function abrirDetalle(p) {
  abierto = p;
  const foto = $('d-foto');
  foto.hidden = !p.foto_url;
  if (p.foto_url) { foto.src = p.foto_url; foto.alt = p.nombre; }
  $('d-3d').hidden = true;
  $('d-3d').textContent = '';
  if (p.modelo_url) abrir3d(p);
  $('d-nombre').textContent = p.nombre;
  $('d-precio').textContent = p.precio > 0 ? pesos(p.precio) : '';
  $('d-agotado').hidden = !p.agotado;
  $('d-desc').textContent = p.descripcion || '';
  detalle.abrir();
  document.dispatchEvent(new CustomEvent('nef:detalle', { detail: p })); // pedidos desde la mesa (pedido-carta.js)
  history.pushState({ hoja: 'detalle' }, '');
  conHistoria = true;
  evento('ver_producto', p.id);
}
document.querySelectorAll('.pt-prod[data-id], .pt-pop[data-id]').forEach((b) => b.addEventListener('click', () => {
  const p = porId.get(b.dataset.id);
  if (p) abrirDetalle(p);
}));
window.addEventListener('popstate', () => { if (!$('hoja-detalle').hidden) { conHistoria = false; detalle.cerrar(); } });
const cerrarDetalle = () => { if (conHistoria) { conHistoria = false; history.back(); } };
$('hoja-detalle').querySelectorAll('[data-cerrar]').forEach((b) => b.addEventListener('click', cerrarDetalle));
$('hoja-detalle').previousElementSibling.addEventListener('click', cerrarDetalle);
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('hoja-detalle').hidden) cerrarDetalle(); });

// ── Elige por mí ─────────────────────────────────────────────────────────────────
const elige = hoja($('hoja-elige'));
const antojo = 'sorpresa'; // dentro de la sección elegida, cualquier plato disponible: el negocio no tiene que etiquetar nada
let seccion = 'sorpresa'; // la sección que eligió el cliente en "¿Qué se te antoja?" ('sorpresa' = toda la carta)
const deSeccion = () => (seccion === 'sorpresa' ? productos : productos.filter((p) => p.seccion === seccion));
function preguntar() {
  $('e-titulo').textContent = '¿Qué se te antoja?';
  $('e-pregunta').hidden = false; $('giro').hidden = true; $('g-vacio').hidden = true;
}
let elegido = null;

// Sonido de tragamonedas (WebAudio, sin archivos): palanca, clics que se frenan y melodía de premio.
// Se puede apagar con el botón de la hoja; el celular recuerda la elección.
const CLAVE_SONIDO = 'nef_sonido';
let conSonido = (() => { try { return localStorage.getItem(CLAVE_SONIDO) !== 'no'; } catch { return true; } })();
let audio = null;
function tono(frec, dur, tipo = 'square', vol = 0.06, despues = 0) {
  if (!conSonido) return;
  try {
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    audio ||= new A();
    if (audio.state === 'suspended') audio.resume();
    const t = audio.currentTime + despues;
    const o = audio.createOscillator();
    const g = audio.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(frec, t);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(audio.destination);
    o.start(t);
    o.stop(t + dur + 0.02);
  } catch { /* sin audio: sigue en silencio */ }
}
const sonidoPalanca = () => { tono(220, 0.12, 'sawtooth', 0.05); tono(140, 0.2, 'sawtooth', 0.045, 0.07); };
// Palanca de verdad (16/12/2026): trinquete mientras baja y un golpe seco al tocar fondo
const sonidoTrinquete = () => tono(1900 + Math.random() * 300, 0.018, 'square', 0.022);
const sonidoGolpe = () => { tono(95, 0.2, 'sine', 0.16); tono(62, 0.28, 'triangle', 0.1, 0.01); tono(420, 0.05, 'square', 0.03); };
const sonidoClic = () => tono(1300 + Math.random() * 250, 0.03, 'square', 0.035);
// Premio: el sonido que eligió Jacobo (docs/kit, 8-bit blast de Pixabay/Freesound, uso libre); si no carga, la melodía sintetizada
let audioPremio = null;
const sonidoPremio = () => {
  if (!conSonido) return;
  try {
    audioPremio ||= new Audio('/assets/sonidos/premio.mp3');
    audioPremio.currentTime = 0;
    audioPremio.volume = 0.7;
    audioPremio.play().catch(() => [523, 659, 784, 1047].forEach((f, i) => tono(f, 0.14, 'triangle', 0.09, i * 0.11)));
  } catch { /* sin audio */ }
};
function pintarSonido() {
  const b = $('e-sonido');
  b.setAttribute('aria-pressed', String(conSonido));
  b.querySelector('span').textContent = conSonido ? 'Con sonido' : 'Sin sonido';
  b.classList.toggle('apagado', !conSonido);
}
$('e-sonido').addEventListener('click', () => {
  conSonido = !conSonido;
  try { localStorage.setItem(CLAVE_SONIDO, conSonido ? 'si' : 'no'); } catch { /* nada */ }
  pintarSonido();
});
pintarSonido();
$('elige').addEventListener('click', () => { if (conSonido && !audioPremio) { audioPremio = new Audio('/assets/sonidos/premio.mp3'); audioPremio.preload = 'auto'; } elige.abrir(); preguntar(); });

function fila(p) {
  const d = document.createElement('div');
  if (p.foto_url) { const img = document.createElement('img'); img.src = p.foto_url; img.alt = ''; d.append(img); }
  else { const s = document.createElement('span'); s.className = 'pt-sin-foto'; d.append(s); }
  const t = document.createElement('span');
  t.textContent = p.nombre;
  d.append(t);
  d.dataset.precio = p.precio > 0 ? pesos(p.precio) : ''; // se pinta con CSS (::after): el texto de la fila sigue siendo solo el nombre
  return d;
}

function confeti() {
  const c = $('confeti');
  c.textContent = '';
  const colores = ['var(--marca)', 'var(--oro)', 'var(--tinta)', 'var(--ok)', 'var(--papel-hondo)'];
  for (let k = 0; k < 28; k++) {
    const i = document.createElement('i');
    const ang = (Math.PI * 2 * k) / 28 + Math.random() * 0.3;
    const dist = 90 + Math.random() * 120;
    i.style.setProperty('--x', `${Math.cos(ang) * dist}px`);
    i.style.setProperty('--y', `${Math.sin(ang) * dist - 40}px`);
    i.style.setProperty('--r', `${Math.round(Math.random() * 720 - 360)}deg`);
    i.style.background = colores[k % colores.length];
    i.style.animationDelay = `${Math.random() * 80}ms`;
    c.append(i);
  }
}

let giros = 0;
function girar() {
  elegido = elegir(deSeccion(), antojo); // ← decidido aquí, antes de animar
  $('maquina').classList.remove('lista'); $('g-girar').hidden = true;
  $('e-pregunta').hidden = true;
  $('g-cambiar').hidden = true;
  $('g-acciones').hidden = true;
  $('g-resultado').hidden = true;
  $('g-frase').hidden = true;
  if (!elegido) { $('g-vacio').hidden = false; $('giro').hidden = true; return; }
  $('g-vacio').hidden = true;
  $('giro').hidden = false;
  $('e-titulo').textContent = 'Girando…';
  evento('girar', elegido.id);

  // Rollo: muchos platos al azar del antojo y, al final, el elegido (queda en la ventana del centro)
  // Nunca el mismo plato en filas vecinas: si el antojo tiene pocas opciones, el rollo se rellena con el resto de la carta.
  const c = candidatos(deSeccion(), antojo);
  const pool = c.length >= 4 ? c : [...new Map([...c, ...candidatos(productos, 'sorpresa')].map((p) => [p.id, p])).values()];
  const sacar = (evitar) => {
    const ops = pool.filter((p) => !evitar.includes(p.id));
    const de = ops.length ? ops : pool;
    return de[Math.floor(Math.random() * de.length)];
  };
  const lista = [];
  for (let k = 0; k < 26; k++) lista.push(sacar([lista[k - 1]?.id, lista[k - 2]?.id, k >= 24 ? elegido.id : null]));
  lista.push(elegido, sacar([elegido.id, lista[25].id]));
  const rollo = $('rollo');
  rollo.textContent = '';
  lista.forEach((p, k) => { const f = fila(p); if (k === lista.length - 2) f.dataset.elegido = ''; rollo.append(f); });
  const maquina = $('maquina');
  maquina.classList.remove('gano', 'frenando');
  maquina.classList.add('girando');
  rollo.style.transition = 'none';
  rollo.style.transform = 'translateY(0)';
  const ALTO = 80;
  const destino = (lista.length - 2) * ALTO;
  const DURA = 3200;
  // Vibración en cada "clic" mientras frena (donde el celular lo permita)
  const inicio = performance.now();
  let ultimo = -1;
  const facil = (x) => 1 - Math.pow(1 - x, 4);
  const tic = (ahora) => {
    const x = Math.min(1, (ahora - inicio) / DURA);
    const fila = Math.floor((facil(x) * destino) / ALTO);
    if (fila !== ultimo) { ultimo = fila; sonidoClic(); if (x > 0.45 && navigator.vibrate) navigator.vibrate(8); }
    if (x > 0.62) maquina.classList.add('frenando'); // sin desenfoque al frenar, para leer los platos
    if (x < 1) requestAnimationFrame(tic);
  };
  if (!golpeReciente) sonidoPalanca();
  requestAnimationFrame(() => requestAnimationFrame(() => {
    rollo.style.transition = `transform ${DURA}ms cubic-bezier(.12,.75,.2,1.012)`;
    rollo.style.transform = `translateY(-${destino}px)`;
    requestAnimationFrame(tic);
  }));
  // Fin del giro: con transitionend y, por si no llega (celular cargado, pestaña en segundo plano), un respaldo por tiempo.
  // Solo cuenta el último giro y una sola vez.
  const mio = ++giros;
  let listo = false;
  const terminar = (e) => {
    if (e && e.target !== rollo) return;
    if (listo || mio !== giros) return;
    listo = true;
    rollo.removeEventListener('transitionend', terminar);
    rollo.style.transition = 'none';
    rollo.style.transform = `translateY(-${destino}px)`;
    maquina.classList.remove('girando');
    maquina.classList.add('gano');
    confeti();
    sonidoPremio();
    if (navigator.vibrate) navigator.vibrate([20, 40, 30]);
    $('e-titulo').textContent = '¡Esta es para ti!';
    $('g-precio').textContent = pesos(elegido.precio);
    $('g-resultado').hidden = false;
    $('g-acciones').hidden = false;
    $('g-cambiar').hidden = false;
  };
  rollo.addEventListener('transitionend', terminar);
  setTimeout(terminar, DURA + 700);
}
$('otra-vez').addEventListener('click', preparar);
$('g-girar').addEventListener('click', () => ($('maquina').classList.contains('lista') ? tirar() : girar()));
// La máquina lista: muestra unos platos de la sección y espera que bajen la palanca (28/11/2026, Jacobo: "si se puede
// bajar la palanca para jugar sería severo"). El resultado se sigue decidiendo en girar(), antes de animar.
function preparar() {
  const c = candidatos(deSeccion(), antojo);
  if (!c.length) { girar(); return; }
  $('e-pregunta').hidden = true; $('g-cambiar').hidden = false; $('g-acciones').hidden = true; $('g-resultado').hidden = true; $('g-frase').hidden = true;
  $('g-vacio').hidden = true; $('giro').hidden = false; $('g-girar').hidden = false;
  $('e-titulo').textContent = '¡Baja la palanca!';
  const rollo = $('rollo'); rollo.textContent = '';
  const tres = [...c].sort(() => Math.random() - 0.5).slice(0, 3); // tres distintos de la sección
  tres.forEach((p) => rollo.append(fila(p)));
  // Con tres, el rodillo se ve lleno como uno de verdad: uno arriba, uno en la línea y uno abajo
  rollo.style.transition = 'none'; rollo.style.transform = tres.length === 3 ? 'translateY(-80px)' : 'none';
  const maquina = $('maquina'); maquina.classList.remove('gano', 'frenando', 'girando'); maquina.classList.add('lista');
  palancaLista();
}
// Palanca de verdad (16/12/2026, Jacobo: "mira cómo baja la palanca, hazla más realista"). Gira sobre un eje al costado
// de la máquina y se viene hacia uno en perspectiva (la bola crece al acercarse). Sigue el dedo con trinquete; al tocar
// fondo da un golpe que sacude la máquina y arranca los rodillos; al soltarla vuelve con resorte. El resultado se sigue
// decidiendo en girar(): la palanca solo lo dispara.
let golpeReciente = false;
const { tirar, palancaLista } = (function () {
  const p = $('palanca');
  const brazo = p.querySelector('i');
  const bola = p.querySelector('b');
  const maquina = $('maquina');
  const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LARGO = 86, FOCO = 300; // largo del brazo y distancia de la "cámara" (px)
  let t = 0, modo = 'quieto', y0 = null, movio = false, muesca = 0, cuadro = 0;
  // t = 0 arriba (un poco echada hacia atrás), t = 1 abajo hacia uno; t < 0 = rebote hacia atrás
  const pose = (v) => {
    t = v;
    const a = (-12 + v * 182) * Math.PI / 180;
    const z = LARGO * Math.sin(a);
    const s = FOCO / (FOCO - z);
    const y = -LARGO * Math.cos(a) * s;
    brazo.style.transform = `scaleX(${(0.85 + 0.25 * s).toFixed(3)}) scaleY(${(-y / 100).toFixed(4)})`;
    bola.style.transform = `translateY(${y.toFixed(2)}px) scale(${(s * 0.92).toFixed(3)})`;
    p.classList.toggle('cerca', z > 0);
  };
  const animar = (desde, hasta, ms, curva, fin) => {
    cancelAnimationFrame(cuadro);
    const t0 = performance.now();
    const paso = (ahora) => {
      const x = Math.min(1, (ahora - t0) / ms);
      pose(desde + (hasta - desde) * curva(x));
      if (x < 1) cuadro = requestAnimationFrame(paso); else if (fin) fin();
    };
    cuadro = requestAnimationFrame(paso);
  };
  // Vuelta con resorte: se pasa un poco hacia atrás y se asienta
  const volver = () => {
    modo = 'sube';
    if (quieto) { pose(0); modo = 'quieto'; return; }
    const desde = t, t0 = performance.now();
    cancelAnimationFrame(cuadro);
    const paso = (ahora) => {
      const s = (ahora - t0) / 1000;
      const v = desde * Math.exp(-5.2 * s) * Math.cos(8.5 * s);
      pose(Math.max(-0.1, v));
      if (s < 1.1) cuadro = requestAnimationFrame(paso); else { pose(0); modo = 'quieto'; invitar(); }
    };
    cuadro = requestAnimationFrame(paso);
  };
  const golpe = () => {
    modo = 'golpe';
    sonidoGolpe();
    if (navigator.vibrate) navigator.vibrate(28);
    maquina.classList.remove('golpe'); void maquina.offsetWidth; maquina.classList.add('golpe');
    golpeReciente = true;
    maquina.classList.remove('lista'); $('g-girar').hidden = true;
    girar();
    golpeReciente = false;
    setTimeout(volver, quieto ? 0 : 110);
  };
  // Hasta el fondo: acelera como algo pesado que cae
  const tirar = () => {
    if (!maquina.classList.contains('lista') || modo === 'baja' || modo === 'golpe') return;
    modo = 'baja';
    if (quieto) { pose(1); golpe(); return; }
    const desde = t;
    animar(desde, 1, 120 + 200 * (1 - desde), (x) => x * x, golpe);
  };
  // Invitación: un tironcito cada tanto mientras espera
  const invitar = () => {
    if (quieto || modo !== 'quieto' || !maquina.classList.contains('lista')) return;
    const t0 = performance.now();
    const paso = (ahora) => {
      if (modo !== 'quieto' || !maquina.classList.contains('lista')) return;
      const c = ((ahora - t0) / 1600) % 1;
      pose(c < 0.35 ? 0.09 * Math.sin((c / 0.35) * Math.PI) : 0);
      cuadro = requestAnimationFrame(paso);
    };
    cancelAnimationFrame(cuadro);
    cuadro = requestAnimationFrame(paso);
  };
  const palancaLista = () => { cancelAnimationFrame(cuadro); modo = 'quieto'; pose(0); invitar(); };

  p.addEventListener('pointerdown', (e) => {
    if (!maquina.classList.contains('lista') || modo === 'baja' || modo === 'golpe') return;
    cancelAnimationFrame(cuadro);
    modo = 'arrastre'; y0 = e.clientY - t * 170; movio = false; muesca = Math.floor(t * 10);
    p.setPointerCapture(e.pointerId); p.classList.add('agarrada');
  });
  p.addEventListener('pointermove', (e) => {
    if (modo !== 'arrastre') return;
    const dy = e.clientY - y0;
    if (Math.abs(dy) > 4) movio = true;
    const v = Math.max(0, Math.min(1, dy / 170));
    pose(v);
    const m = Math.floor(v * 10);
    if (m > muesca) sonidoTrinquete();
    muesca = m;
    if (v >= 1) { y0 = null; p.classList.remove('agarrada'); golpe(); } // tocó fondo: dispara sin esperar a que suelte
  });
  const soltar = () => {
    if (modo !== 'arrastre') return;
    y0 = null; p.classList.remove('agarrada');
    if (t > 0.45) { modo = 'quieto'; tirar(); } else volver();
  };
  p.addEventListener('pointerup', soltar); p.addEventListener('pointercancel', soltar);
  // Teclado o un toque sin arrastrar: baja sola hasta el fondo
  p.addEventListener('click', () => { if (!movio) tirar(); movio = false; });
  pose(0);
  return { tirar, palancaLista };
})();
$('g-cambiar').addEventListener('click', preguntar);
$('e-pregunta').addEventListener('click', (e) => {
  const b = e.target.closest('[data-seccion]');
  if (!b) return;
  seccion = b.dataset.seccion;
  preparar();
});
// Curiosidad (Jacobo, 27/11): al salir el plato, tocarlo (en la ventana de la máquina o en "Ver el plato") lo abre con su foto y su 3D
function verElegido() {
  if (!elegido || !$('maquina').classList.contains('gano')) return;
  const p = elegido;
  elige.cerrar();
  setTimeout(() => abrirDetalle(p), 320);
}
$('g-ver').addEventListener('click', verElegido);
$('rollo').addEventListener('click', verElegido);
$('lo-pido').addEventListener('click', () => {
  if (!elegido) return;
  evento('ruleta_acepto', elegido.id);
  $('g-acciones').hidden = true;
  const f = $('g-frase');
  if (window.nefPedido) { window.nefPedido.agregar(elegido, 1); f.textContent = `Agregado a tu pedido: ${elegido.nombre}.`; }
  else f.textContent = `Pídele a quien te atiende: ${elegido.nombre}.`;
  f.hidden = false;
  confeti();
});

revisarCompatible();

// Desde la baldosa del club: /carta#elige gira de una
if (location.hash === '#elige') { history.replaceState(history.state, '', location.pathname + location.search); $('elige').click(); }

// ── Buscador: filtra por nombre y descripción, sin tildes; esconde categorías vacías ──
const sinTildes = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const buscador = $('buscar');
if (buscador) buscador.addEventListener('input', () => {
  const q = sinTildes(buscador.value.trim());
  let hay = 0;
  document.querySelectorAll('.pt-seccion').forEach((sec) => {
    let n = 0;
    sec.querySelectorAll('.pt-prod[data-id]').forEach((b) => {
      const p = porId.get(b.dataset.id);
      const ok = !q || (p && sinTildes(p.nombre + ' ' + (p.descripcion || '')).includes(q));
      b.hidden = !ok;
      if (ok) { n++; b.classList.add('visible'); }
    });
    sec.hidden = !n;
    hay += n;
  });
  document.querySelectorAll('.pt-populares, .pt-fija').forEach((x) => { x.hidden = !!q; });
  $('sin-resultados').hidden = hay > 0;
});
