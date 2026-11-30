// "No olvides guardar" (30/11/2026, Jacobo: "estaba activado pero me tocó darle a Guardar; debería haber un aviso").
// En los formularios del panel: apenas se cambia algo aparece el aviso junto al botón de guardar y el botón se resalta;
// al guardar se quita. Si se intenta cerrar o salir de la página con cambios sin guardar, el navegador pregunta.
const pendientes = new Set();

const boton = (f) => f.querySelector('button[type=submit], button:not([type])');
const vigilado = (f) => !!f && f.matches('form.n-form') && f.id !== 'form-login' && f.getAttribute('method') !== 'dialog' && !f.closest('dialog');

function aviso(f) {
  let a = f.querySelector('.n-sin-guardar');
  if (!a) {
    const b = boton(f);
    a = document.createElement('p');
    a.className = 'n-aviso aviso n-sin-guardar';
    a.setAttribute('role', 'status');
    a.textContent = `Tienes cambios sin guardar. No olvides tocar "${b ? b.textContent.trim() : 'Guardar'}".`;
    if (b) b.before(a); else f.append(a);
  }
  return a;
}

function marcar(e) {
  const f = e.target && e.target.form;
  if (!vigilado(f)) return;
  pendientes.add(f);
  aviso(f).hidden = false;
  const b = boton(f);
  if (b) b.classList.add('n-pendiente');
}

function limpiar(f) {
  pendientes.delete(f);
  const a = f.querySelector('.n-sin-guardar');
  if (a) a.hidden = true;
  const b = boton(f);
  if (b) b.classList.remove('n-pendiente');
}

document.addEventListener('input', marcar, true);
document.addEventListener('change', marcar, true);
document.addEventListener('submit', (e) => { if (pendientes.has(e.target)) limpiar(e.target); }, true);
window.addEventListener('beforeunload', (e) => {
  if ([...pendientes].some((f) => f.isConnected)) { e.preventDefault(); e.returnValue = ''; }
});
