// Saldo del club en la portada (16/12/2026; antes eran sellos). El servidor la pinta para quien aún no es del club; si en
// este celular hay una tarjeta guardada (la misma llave que usa club.js), se llena con su saldo y su nivel de verdad.
// Solo MUESTRA: las monedas las suma la caja. Datos de la base → siempre textContent.
const raiz = document.getElementById('sellos');
if (raiz) {
  const slug = raiz.dataset.slug;
  const mpv = Number(raiz.dataset.mpv) || 0;
  const meta = Number(raiz.dataset.meta) || 0;
  const unidad = (k) => (k === 1 ? raiz.dataset.singular : raiz.dataset.plural);
  const CLAVE = 'nef_club_' + slug;
  let token = null;
  try { token = localStorage.getItem(CLAVE); } catch { /* sin almacenamiento */ }
  if (!token) { const m = document.cookie.match(new RegExp('(?:^|; )' + CLAVE + '=([^;]*)')); if (m) token = decodeURIComponent(m[1]); }

  const pintar = (saldo, nivel) => {
    const s = Math.max(0, saldo);
    raiz.querySelector('[data-saldo]').textContent = s;
    raiz.querySelector('[data-unidad]').textContent = unidad(s);
    const barra = raiz.querySelector('.pt-saldo-barra');
    barra.setAttribute('aria-valuenow', String(Math.min(s, meta)));
    barra.firstElementChild.style.width = Math.min(100, Math.round((s / meta) * 100)) + '%';
    const nv = raiz.querySelector('[data-nivel]');
    if (nivel && nv) nv.textContent = nivel;
    const falta = meta - s;
    const visitas = mpv > 0 ? Math.ceil(falta / mpv) : 0;
    raiz.querySelector('[data-falta]').textContent = falta <= 0
      ? 'Ya te alcanza. Pídelo en la caja.'
      : `Te faltan ${falta} ${unidad(falta)} para tu ${raiz.dataset.premio}` + (visitas ? ` (${visitas === 1 ? '1 visita' : visitas + ' visitas'})` : '');
    const nota = raiz.querySelector('[data-nota]');
    if (nota) nota.textContent = 'Tu saldo · toca para ver tu tarjeta';
    raiz.classList.remove('ejemplo');
  };

  if (token) {
    const s = document.createElement('script');
    s.src = '/api/config';
    s.onload = async () => {
      try {
        const { rpc } = await import('/assets/nef-rpc.js');
        const t = await rpc('club_tarjeta', { p_slug: slug, p_token: token });
        if (!t || t.error) return; // tarjeta vencida o de otro celular: se queda la de invitación
        pintar(Number(t.saldo) || 0, t.nivel && t.nivel.nombre);
      } catch { /* sin señal: se queda la que pintó el servidor */ }
    };
    document.head.appendChild(s);
  }
}
