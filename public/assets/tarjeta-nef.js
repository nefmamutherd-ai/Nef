// "Tu tarjeta Nef" (30/11/2026): junta las tarjetas del club guardadas en ESTE celular (localStorage y la cookie de
// respaldo "nef_club_<slug>") y muestra cada negocio con sus monedas. El estilo de la tarjeta se guarda en el celular.
import { rpc, numero } from '/assets/nef-rpc.js';

const $ = (id) => document.getElementById(id);
const PREFIJO = 'nef_club_';
const CLAVE_ESTILO = 'nef_tarjeta_estilo';

function tarjetasDelCelular() {
  const mapa = new Map();
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith(PREFIJO) && !k.endsWith('_meta')) { const v = localStorage.getItem(k); if (v) mapa.set(k.slice(PREFIJO.length), v); }
    }
  } catch (e) { /* sin almacenamiento */ }
  for (const parte of document.cookie.split('; ')) {
    const i = parte.indexOf('=');
    const k = parte.slice(0, i);
    if (k.startsWith(PREFIJO) && !mapa.has(k.slice(PREFIJO.length))) mapa.set(k.slice(PREFIJO.length), decodeURIComponent(parte.slice(i + 1)));
  }
  return [...mapa].filter(([slug, token]) => /^[a-z0-9-]{2,60}$/.test(slug) && /^[a-z0-9]{16,64}$/i.test(token));
}

function ponerEstilo(e) {
  $('tn-tarjeta').dataset.estilo = e;
  document.querySelectorAll('.tn-estilo').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.estilo === e)));
  try { localStorage.setItem(CLAVE_ESTILO, e); } catch (err) { /* nada */ }
}
document.querySelectorAll('.tn-estilo').forEach((b) => b.addEventListener('click', () => ponerEstilo(b.dataset.estilo)));
let guardado = null; try { guardado = localStorage.getItem(CLAVE_ESTILO); } catch (e) { /* nada */ }
ponerEstilo(['mandarina', 'noche', 'salvia', 'oceano', 'papel'].includes(guardado) ? guardado : 'mandarina');

async function cargar() {
  const lista = tarjetasDelCelular();
  const caja = $('tn-negocios');
  const datos = (await Promise.all(lista.map(async ([slug, token]) => {
    try { const p = await rpc('club_perfil', { p_slug: slug, p_token: token }); return p ? { slug, ...p } : null; } catch (e) { return null; }
  }))).filter(Boolean);
  caja.removeAttribute('aria-busy');
  if (!datos.length) { $('tn-vacio').hidden = false; caja.hidden = true; return; }
  const conNombre = datos.find((d) => d.nombre);
  if (conNombre) $('tn-nombre').textContent = conNombre.nombre;
  $('tn-resumen').textContent = datos.length === 1 ? 'Socio de 1 negocio Nef' : `Socio de ${datos.length} negocios Nef`;
  // Explorador Nef: 3 visitas en 3 negocios Nef → bono en cada uno (lo paga cada negocio en sus monedas)
  const n3 = Math.min(3, Math.max(...datos.map((d) => Number(d.negocios_3) || 0)));
  const explorador = datos.some((d) => d.explorador);
  const ex = $('tn-explorador'); ex.hidden = false; ex.classList.toggle('logrado', explorador);
  ex.querySelectorAll('.tn-exp-pasos i').forEach((i, k) => i.classList.toggle('hecho', k < n3));
  $('tn-exp-cuenta').textContent = explorador ? '✓ Logrado' : `${n3} de 3`;
  $('tn-exp-tx').textContent = explorador ? 'Ganaste tu bono en cada negocio: se suma en tu próxima visita. ¡Sigue explorando!' : 'Visita 3 negocios Nef al menos 3 veces cada uno y ganas un bono de monedas en cada uno.';
  caja.textContent = '';
  for (const d of datos.sort((a, b) => b.saldo - a.saldo)) {
    const a = document.createElement('a');
    a.className = 'tn-negocio';
    a.href = '/n/' + encodeURIComponent(d.slug) + '/club';
    const tx = document.createElement('span');
    const b = document.createElement('b'); b.textContent = d.negocio;
    const sm = document.createElement('small'); sm.textContent = d.completo ? 'Perfil completo' : `Completa tu perfil: +${d.bono} monedas`;
    tx.append(b, sm);
    const saldo = document.createElement('span'); saldo.className = 'tn-saldo';
    const num = document.createElement('b'); num.textContent = numero(d.saldo);
    const pal = document.createElement('small'); pal.textContent = d.saldo === 1 ? 'moneda' : 'monedas';
    saldo.append(num, pal);
    a.append(tx, saldo);
    caja.append(a);
  }
}
cargar();
