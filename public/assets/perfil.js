// Club › "Tu perfil" (tarjeta Nef, 30/11/2026): nombre, correo y cumpleaños. Completarlo da monedas extra en este
// negocio, una sola vez; quedan pendientes y se suman en la próxima visita en la caja (las monedas solo salen de la caja).
import { rpc, hoja } from '/assets/nef-rpc.js';

const raiz = document.getElementById('club');
const slug = raiz.dataset.slug;
const plural = raiz.dataset.plural || 'monedas';
const CLAVE = 'nef_club_' + slug;
const token = () => {
  let v = null; try { v = localStorage.getItem(CLAVE); } catch (e) { /* sin almacenamiento */ }
  if (v) return v;
  const m = document.cookie.match(new RegExp('(?:^|; )' + CLAVE + '=([^;]*)'));
  return m ? decodeURIComponent(m[1]) : null;
};
const $ = (id) => document.getElementById(id);
const h = hoja($('hoja-perfil'));
const f = $('form-perfil');
let perfil = null;

const ERRORES = { autorizacion: 'Marca la casilla de autorización para guardar.', nombre: 'Escribe tu nombre (mínimo 2 letras).',
  correo: 'Ese correo no parece válido.', cumpleanos: 'Revisa la fecha de tu cumpleaños.', token: 'No encontramos tu tarjeta. Vuelve a entrar al club.' };

function pintarBoton() {
  if (!perfil) return;
  $('t-perfil').hidden = false;
  if (perfil.bono_recibido) {
    $('t-perfil-tit').textContent = 'Tu perfil';
    $('t-perfil-sub').textContent = perfil.completo ? 'Completo · ya ganaste tu bono aquí' : 'Actualiza tus datos';
  } else {
    $('t-perfil-tit').textContent = 'Completa tu perfil';
    $('t-perfil-sub').textContent = `+${perfil.bono} ${plural} en tu próxima visita`;
  }
  $('perfil-ayuda').textContent = perfil.bono_recibido
    ? 'Tus datos sirven en todos los negocios Nef donde te inscribas.'
    : `Con tu correo y tu cumpleaños ganas ${perfil.bono} ${plural} aquí, que se suman en tu próxima visita. Te sirve en todos los negocios Nef.`;
}

async function cargar() {
  const t = token();
  if (!t) return;
  try { perfil = await rpc('club_perfil', { p_slug: slug, p_token: t }); } catch (e) { perfil = null; }
  if (!perfil) return;
  f.nombre.value = perfil.nombre || '';
  f.correo.value = perfil.correo || '';
  f.cumpleanos.value = perfil.cumpleanos || '';
  f.acepta.checked = !!perfil.completo;
  f.cumpleanos.max = new Date().toISOString().slice(0, 10);
  pintarBoton();
}

$('t-perfil').addEventListener('click', () => { $('perfil-error').hidden = true; h.abrir(); });
f.addEventListener('submit', async (e) => {
  e.preventDefault();
  const boton = f.querySelector('button[type=submit]');
  boton.disabled = true; $('perfil-error').hidden = true;
  let r = null;
  try {
    r = await rpc('club_perfil_guardar', { p_slug: slug, p_token: token(), p_nombre: f.nombre.value, p_correo: f.correo.value || null,
      p_cumpleanos: f.cumpleanos.value || null, p_acepta: f.acepta.checked });
  } catch (err) { r = { error: 'red' }; }
  boton.disabled = false;
  if (!r || r.error) { $('perfil-error').textContent = ERRORES[r && r.error] || 'No se pudo guardar. Revisa tu internet.'; $('perfil-error').hidden = false; return; }
  h.cerrar();
  const aviso = document.createElement('div');
  aviso.className = 'pt-toast visible';
  aviso.textContent = r.bono ? `¡Listo! Ganaste ${r.bono} ${plural}: se suman en tu próxima visita.` : 'Perfil guardado.';
  document.body.append(aviso);
  setTimeout(() => aviso.remove(), 3200);
  cargar();
});

// La tarjeta aparece cuando club.js termina de cargarla
const vigia = new MutationObserver(() => { if (!$('tarjeta').hidden && !perfil) cargar(); });
vigia.observe($('tarjeta'), { attributes: true, attributeFilter: ['hidden'] });
if (!$('tarjeta').hidden) cargar();
