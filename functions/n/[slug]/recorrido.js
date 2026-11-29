// /n/<slug>/recorrido → "Encuentra tu máquina" (Jacobo, 27/11/2026): el PLANO del piso visto desde arriba, como el piso
// real por el que uno camina: entrada con "Estás aquí", recepción, vestidores y zonas. Al elegir una máquina (en el
// plano o con el buscador) se dibuja la ruta desde la entrada y se dice dónde queda ("al fondo a la izquierda, en la
// zona de pierna · unos 18 pasos"); "Ver cómo se usa" abre su página (la misma del NFC o QR pegado en la máquina).
// Por ahora el plano es el de la demostración: el de cada gimnasio se dibuja con ellos. Colores: los de la piel.
import { rpc, esc, html, redirigir, paginaError, fotoSegura } from '../../../lib/util.js';
import { inicioPagina, firma, icono } from '../../../lib/portal.js';

// Piso de 30 × 20 m (1 unidad = 1 m), como un gimnasio grande (29/11/2026, Jacobo: "bien distribuido, como en un gym
// grande"). Pasillo central desde la entrada (abajo, x = 12,5): a la izquierda pierna, cardio y la sala de clases; a la
// derecha pecho y espalda, peso libre, estiramiento y la zona funcional.
const PISO = { ancho: 30, alto: 20, entrada: [12.5, 20] };
const ZONAS = [
  { nombre: 'Zona de pierna', x: 0.6, y: 0.6, w: 11, h: 7 },
  { nombre: 'Cardio', x: 0.6, y: 8.4, w: 11, h: 5 },
  { nombre: 'Pecho y espalda', x: 13.6, y: 0.6, w: 10.2, h: 7 },
  { nombre: 'Peso libre', x: 13.6, y: 8.4, w: 10.2, h: 5.6 },
  { nombre: 'Estiramiento', x: 24.6, y: 5.4, w: 4.8, h: 8.6 },
  { nombre: 'Zona funcional', x: 18, y: 14.8, w: 11.4, h: 4.6 },
];
const SALAS = [
  { nombre: 'Vestidores', x: 24.4, y: 0, w: 5.6, h: 4.6 },
  { nombre: 'Sala de clases', x: 0.6, y: 14.2, w: 7, h: 5.2 },
  { nombre: 'Recepción', x: 8.4, y: 16.8, w: 3.4, h: 2.6 },
  { nombre: 'Hidratación', x: 13.8, y: 16.8, w: 3.4, h: 2.6 },
];
// Muebles de ambiente (no se tocan): para que se lea como un gimnasio de verdad
const MUEBLES = [
  ...[0, 1, 2, 3].map((k) => ({ x: 1.4 + k * 1.5, y: 16.4, w: 1.1, h: 2.2, forma: 'colchoneta' })),
  ...[0, 1, 2].map((k) => ({ x: 25.4, y: 6.6 + k * 2.4, w: 3.2, h: 1.4, forma: 'colchoneta' })),
  ...[0, 1, 2, 3, 4].map((k) => ({ x: 19 + k * 2, y: 16.6, r: 0.45, forma: 'pesa' })),
  { x: 25.2, y: 0.6, w: 4.2, h: 0.8, forma: 'casillero' },
  { x: 25.2, y: 3.2, w: 4.2, h: 0.8, forma: 'casillero' },
];
// Puestos del plano; cada máquina del gimnasio cae en uno por su nombre (el orden es el de los números)
const PUESTOS = [
  { clave: /prensa/i, x: 1.4, y: 2, w: 2.6, h: 3.6, zona: 'Zona de pierna' },
  { clave: /extensi/i, x: 4.8, y: 2.2, w: 2, h: 2, zona: 'Zona de pierna' },
  { clave: /smith/i, x: 7.8, y: 2, w: 2.6, h: 2.6, zona: 'Zona de pierna' },
  { clave: /femoral/i, x: 4.8, y: 5.2, w: 2, h: 1.6, zona: 'Zona de pierna' },
  { clave: /abduct/i, x: 7.9, y: 5.4, w: 2.2, h: 1.5, zona: 'Zona de pierna' },
  { clave: /press/i, x: 14.4, y: 2.2, w: 2, h: 2.4, zona: 'Pecho y espalda' },
  { clave: /jal[oó]n/i, x: 17.2, y: 2.2, w: 2, h: 2.4, zona: 'Pecho y espalda' },
  { clave: /remo/i, x: 20, y: 2.2, w: 1.8, h: 2.4, zona: 'Pecho y espalda' },
  { clave: /polea/i, x: 14.4, y: 5.4, w: 4.2, h: 1.4, zona: 'Pecho y espalda' },
  { clave: /apertura|pec deck/i, x: 19.8, y: 5.2, w: 2, h: 1.8, zona: 'Pecho y espalda' },
  { clave: /banco/i, x: 14.4, y: 9.8, w: 2.6, h: 1.2, zona: 'Peso libre' },
  { clave: /rack de sentadilla/i, x: 18.6, y: 9.6, w: 2.6, h: 2.2, zona: 'Peso libre' },
  { clave: /mancuern/i, x: 14.2, y: 12.2, w: 6, h: 1.1, zona: 'Peso libre' },
  { clave: /caminad|cardio/i, x: 1.4, y: 9.8, w: 1.2, h: 2.6, zona: 'Cardio', extra: [[3, 9.8], [4.6, 9.8]] },
  { clave: /bici/i, x: 6.6, y: 10.2, w: 1.1, h: 2, zona: 'Cardio', extra: [[8, 10.2]] },
  { clave: /el[ií]ptic/i, x: 9.6, y: 9.8, w: 1.3, h: 2.6, zona: 'Cardio' },
];

// "Al fondo a la izquierda, en la zona de pierna" + pasos desde la entrada (por el pasillo central)
function indicaciones(p) {
  const cx = p.x + p.w / 2, frente = p.y + p.h + 0.5;
  const pas = PISO.entrada[0];
  const lado = cx < pas - 1 ? 'a la izquierda' : cx > pas + 1 ? 'a la derecha' : 'al frente';
  const fondo = frente < 8 ? 'Al fondo' : frente < 15 ? 'En la mitad' : 'Cerca de la entrada';
  const metros = (PISO.entrada[1] - frente) + Math.abs(cx - pas);
  return { texto: `${fondo} ${lado}, en la zona de ${p.zona.replace(/^Zona de /, '').toLowerCase()}`, pasos: Math.max(4, Math.round(metros / 0.75)),
    ruta: [[pas, PISO.entrada[1] - 0.2], [pas, frente], [cx, frente]] };
}

const E = 10; // escala del dibujo: 1 m = 10 unidades del SVG
const VB = { x: -6, y: -6, w: PISO.ancho * E + 12, h: PISO.alto * E + 30 };
// Posición en % dentro del SVG (para los bloques del modo 3D, que van encima del plano)
const pct = (v, eje) => (eje === 'x' ? ((v * E - VB.x) / VB.w) * 100 : ((v * E - VB.y) / VB.h) * 100).toFixed(3) + '%';
const tam = (v, eje) => ((v * E) / (eje === 'x' ? VB.w : VB.h) * 100).toFixed(3) + '%';

function plano(lista) {
  const r = (o, cls, extra = '') => `<rect class="${cls}" x="${o.x * E}" y="${o.y * E}" width="${o.w * E}" height="${o.h * E}" rx="6"${extra}/>`;
  const zonas = ZONAS.map((z) => r(z, 'pl-zona') + `<text class="pl-zona-txt" x="${(z.x + 0.4) * E}" y="${(z.y + 0.9) * E}">${esc(z.nombre)}</text>`).join('');
  const salas = SALAS.map((z) => r(z, 'pl-sala') + `<text class="pl-sala-txt" x="${(z.x + z.w / 2) * E}" y="${(z.y + z.h / 2 + 0.25) * E}">${esc(z.nombre)}</text>`).join('');
  const muebles = MUEBLES.map((m) => (m.forma === 'pesa' ? `<circle class="pl-mueble" cx="${m.x * E}" cy="${m.y * E}" r="${m.r * E}"/>` : r(m, 'pl-mueble pl-' + m.forma))).join('');
  const maquinas = lista.filter((m) => m.puesto).map((m) => {
    const p = m.puesto, cx = (p.x + p.w / 2) * E, cy = (p.y + p.h / 2) * E;
    const piezas = [[p.x, p.y], ...(p.extra || [])].map(([x, y]) => r({ x, y, w: p.w, h: p.h }, 'pl-maq-forma')).join('');
    return `<g class="pl-maq${m.mantenimiento ? ' mant' : ''}" data-id="${esc(m.id)}" tabindex="0" role="button" aria-label="${esc(m.nombre)}${m.mantenimiento ? ' (en mantenimiento)' : ''}">${piezas}` +
      `<circle class="pl-num-fondo" cx="${cx}" cy="${cy}" r="6.2"/><text class="pl-num" x="${cx}" y="${cy + 2.4}">${m.num}</text></g>`;
  }).join('');
  // Modo 3D: cada máquina (y sus piezas repetidas) como un bloque con techo, frente y lado
  const bloques = lista.filter((m) => m.puesto).map((m) => {
    const p = m.puesto, alto = Math.round(Math.min(p.w, p.h) * 9 + 16);
    return [[p.x, p.y], ...(p.extra || [])].map(([x, y], k) => `<button type="button" class="pl-bloque${m.mantenimiento ? ' mant' : ''}" data-id="${esc(m.id)}" tabindex="-1" aria-hidden="true" style="--l:${pct(x, 'x')};--t:${pct(y, 'y')};--w:${tam(p.w, 'x')};--h:${tam(p.h, 'y')};--z:${alto}px"><i class="techo">${k === 0 ? m.num : ''}</i><i class="frente"></i><i class="lado"></i></button>`).join('');
  }).join('');
  const [ex, ey] = PISO.entrada;
  return `<div class="pl-escena" id="pl-escena"><div class="pl-mesa" id="pl-mesa">
  <svg class="pl-svg" viewBox="${VB.x} ${VB.y} ${VB.w} ${VB.h}" role="img" aria-label="Plano del gimnasio">
    <rect class="pl-piso" x="0" y="0" width="${PISO.ancho * E}" height="${PISO.alto * E}" rx="10"/>
    <path class="pl-pasillo" d="M${ex * E} ${ey * E - 4} V${0.8 * E}"/>
    ${zonas}${salas}${muebles}
    <path class="pl-muro" d="M${(ex - 1.2) * E} ${PISO.alto * E} H10 Q0 ${PISO.alto * E} 0 ${PISO.alto * E - 10} V10 Q0 0 10 0 H${PISO.ancho * E - 10} Q${PISO.ancho * E} 0 ${PISO.ancho * E} 10 V${PISO.alto * E - 10} Q${PISO.ancho * E} ${PISO.alto * E} ${PISO.ancho * E - 10} ${PISO.alto * E} H${(ex + 1.2) * E}"/>
    <path class="pl-ruta" id="pl-ruta" d=""/>
    ${maquinas}
    <g class="pl-aqui" transform="translate(${ex * E} ${ey * E + 4})"><circle class="pl-aqui-onda" r="7"/><circle class="pl-aqui-punto" r="5"/></g>
    <text class="pl-aqui-txt" x="${ex * E}" y="${ey * E + 20}">Estás aquí · Entrada</text>
  </svg>
  <div class="pl-bloques" aria-hidden="true">${bloques}</div>
  </div></div>`;
}

export async function onRequestGet({ params, request, env }) {
  const url = new URL(request.url);
  const slug = String(params.slug || '').toLowerCase();
  let n, maquinas;
  try {
    [n, maquinas] = await Promise.all([rpc(env, 'negocio_publico', { p_slug: slug }), rpc(env, 'maquinas_publicas', { p_slug: slug })]);
  } catch (e) {
    console.error(e);
    return paginaError(env);
  }
  if (!n) return redirigir(new URL('/inactivo', url).href);
  if (n.sector !== 'gimnasio') return redirigir(new URL(`/n/${encodeURIComponent(n.slug)}`, url).href);
  const s = encodeURIComponent(n.slug);
  const usados = new Set();
  let numero = 0;
  const lista = (maquinas || []).map((m) => {
    const puesto = PUESTOS.find((p) => !usados.has(p) && p.clave.test(m.nombre));
    if (puesto) usados.add(puesto);
    return { ...m, num: null, puesto, guia: puesto ? { ...indicaciones(puesto), foto: fotoSegura(m.foto_url) || null } : (fotoSegura(m.foto_url) ? { foto: fotoSegura(m.foto_url) } : null) };
  });
  // Números de corrido recorriendo el plano (zona de pierna, pecho y espalda, peso libre, cardio); la lista va en ese orden
  lista.sort((a, b) => (a.puesto ? PUESTOS.indexOf(a.puesto) : 99) - (b.puesto ? PUESTOS.indexOf(b.puesto) : 99));
  lista.forEach((m) => { if (m.puesto) m.num = ++numero; });
  const datos = Object.fromEntries(lista.map((m) => [m.id, m.guia]));
  const filas = lista.map((m) =>
    `<button type="button" class="pt-maq${m.mantenimiento ? ' agotado' : ''}" data-id="${esc(m.id)}" data-nombre="${esc(m.nombre.toLowerCase())}"${m.mantenimiento ? ' data-mant="1"' : ''}>` +
    `${m.num ? `<i class="pl-n">${m.num}</i>` : ''}<span><b>${esc(m.nombre)}</b><small>${esc(m.puesto ? m.puesto.zona : 'Pregunta en recepción')}</small>${m.mantenimiento ? '<span class="pt-agotado">En mantenimiento</span>' : ''}</span></button>`).join('');

  return html(`${inicioPagina(n, { titulo: `Encuentra tu máquina · ${n.nombre}` })}
<main class="pt-pagina pt-recorrido">
  <div class="pt-barra"><a class="pt-volver" href="/n/${s}" aria-label="Volver">${icono('volver')}</a><h1>Encuentra tu máquina</h1><span></span></div>
  <div class="pl-modos" role="group" aria-label="Ver el plano"><button type="button" data-modo="2d" aria-pressed="true">2D</button><button type="button" data-modo="3d" aria-pressed="false">3D</button></div>
  <div class="pl-marco" id="pl-marco">${plano(lista)}</div>
  <p class="pl-ayuda3d" id="pl-ayuda3d" hidden>Gíralo con el dedo · toca una máquina</p>
  <div class="pt-elegida" id="elegida" hidden aria-live="polite">
    <img class="pl-foto" id="el-foto" alt="" width="96" height="96" hidden>
    <div><small class="pt-versalitas" id="el-zona"></small><b id="el-nombre"></b><p class="pl-guia" id="el-guia"></p></div>
    <a class="pt-accion marca" id="el-ir" href="#">Ver cómo se usa</a>
  </div>
  <label class="pt-buscar pt-buscar-maq">${icono('buscar')}<input id="buscar" type="search" placeholder="Busca una máquina" autocomplete="off" enterkeyhint="search"></label>
  <div class="pt-maquinas" id="maquinas">${filas || '<p class="pt-vacio">Aún no hay máquinas en el plano.</p>'}</div>
  <p class="pt-nota-plano">En la máquina, acerca tu celular o escanea su QR para ver cómo se usa.</p>
  ${firma()}
</main>
<script type="module">
  const GUIA = ${JSON.stringify(datos).replace(/</g, '\\u003c')};
  const $ = (id) => document.getElementById(id);
  const ruta = $('pl-ruta');
  const sinTilde = (t) => t.normalize('NFD').replace(/[\\u0300-\\u036f]/g, '');
  function elegir(id, mover) {
    document.querySelectorAll('.pt-maq.activa, .pl-maq.activa, .pl-bloque.activa').forEach((x) => x.classList.remove('activa'));
    document.querySelectorAll('.pl-bloque[data-id="' + id + '"]').forEach((x) => x.classList.add('activa'));
    const fila = document.querySelector('.pt-maq[data-id="' + id + '"]');
    const enPlano = document.querySelector('.pl-maq[data-id="' + id + '"]');
    if (fila) fila.classList.add('activa');
    if (enPlano) enPlano.classList.add('activa');
    const g = GUIA[id];
    $('el-nombre').textContent = fila ? fila.querySelector('b').textContent : '';
    const enMapa = g && g.ruta;
    const mant = !!(fila && fila.dataset.mant);
    $('el-zona').textContent = mant ? 'En mantenimiento' : enMapa ? 'Está aquí' : 'No está en el plano';
    $('el-guia').textContent = enMapa ? g.texto + ' · unos ' + g.pasos + ' pasos desde la entrada.' : 'Pregunta en recepción dónde está.';
    const foto = $('el-foto');
    if (g && g.foto) { foto.src = g.foto; foto.hidden = false; foto.classList.remove('entra'); void foto.offsetWidth; foto.classList.add('entra'); } else foto.hidden = true;
    const tarjeta = $('elegida'); tarjeta.classList.remove('entra'); void tarjeta.offsetWidth; tarjeta.classList.add('entra');
    $('el-ir').href = '/n/${s}/p/' + encodeURIComponent(id);
    $('elegida').hidden = false;
    if (enMapa) {
      ruta.setAttribute('d', 'M' + g.ruta.map((p) => p[0] * 10 + ' ' + p[1] * 10).join(' L'));
      ruta.classList.remove('dibuja'); void ruta.getBBox(); ruta.classList.add('dibuja');
    } else ruta.setAttribute('d', '');
    if (mover) document.querySelector('.pl-marco').scrollIntoView({ behavior: 'smooth', block: 'start' });
    try { navigator.vibrate && navigator.vibrate(12); } catch (e) { /* nada */ }
  }
  document.querySelectorAll('.pt-maq').forEach((b) => b.addEventListener('click', () => elegir(b.dataset.id, true)));
  document.querySelectorAll('.pl-maq').forEach((g) => {
    g.addEventListener('click', () => elegir(g.dataset.id, false));
    g.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); elegir(g.dataset.id, false); } });
  });
  // Modo 2D / 3D: el mismo plano; en 3D se inclina como maqueta y se gira arrastrando
  const marco = $('pl-marco'), escena = $('pl-escena'), mesa = $('pl-mesa');
  document.querySelectorAll('.pl-modos button').forEach((b) => b.addEventListener('click', () => {
    const tres = b.dataset.modo === '3d';
    document.querySelectorAll('.pl-modos button').forEach((o) => o.setAttribute('aria-pressed', String(o === b)));
    marco.classList.toggle('tres', tres); $('pl-ayuda3d').hidden = !tres;
  }));
  document.querySelectorAll('.pl-bloque').forEach((b) => b.addEventListener('click', () => elegir(b.dataset.id, false)));
  let giro = -24, x0 = null, g0 = 0, movio = false;
  escena.addEventListener('pointerdown', (e) => { if (!marco.classList.contains('tres')) return; x0 = e.clientX; g0 = giro; movio = false; });
  window.addEventListener('pointermove', (e) => { if (x0 === null) return; const d = e.clientX - x0; if (Math.abs(d) > 4) movio = true; giro = Math.max(-80, Math.min(40, g0 + d * 0.35)); mesa.style.setProperty('--giro', giro + 'deg'); });
  window.addEventListener('pointerup', () => { x0 = null; });
  escena.addEventListener('click', (e) => { if (movio) { e.stopPropagation(); e.preventDefault(); movio = false; } }, true);

  $('buscar').addEventListener('input', (e) => {
    const q = sinTilde(e.target.value.trim().toLowerCase());
    const filas = [...document.querySelectorAll('.pt-maq')];
    filas.forEach((b) => { b.hidden = q && !sinTilde(b.dataset.nombre).includes(q); });
    const visibles = filas.filter((b) => !b.hidden);
    if (q && visibles.length === 1) elegir(visibles[0].dataset.id, true);
  });
</script>
</body></html>`);
}
