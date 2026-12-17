// Tarjeta de sellos en la portada (16/12/2026). El servidor la pinta para quien aún no es del club; si en este celular
// hay una tarjeta guardada (la misma llave que usa club.js), se llena con sus visitas y su nivel de verdad.
// Solo MUESTRA: las monedas las suma la caja. Datos de la base → siempre textContent.
const raiz = document.getElementById('sellos');
if (raiz) {
  const slug = raiz.dataset.slug;
  const mpv = Number(raiz.dataset.mpv) || 0;
  const meta = Number(raiz.dataset.meta) || 0;
  const total = Math.ceil(meta / mpv);
  const CLAVE = 'nef_club_' + slug;
  let token = null;
  try { token = localStorage.getItem(CLAVE); } catch { /* sin almacenamiento */ }
  if (!token) { const m = document.cookie.match(new RegExp('(?:^|; )' + CLAVE + '=([^;]*)')); if (m) token = decodeURIComponent(m[1]); }

  const pintar = (hechas, nivel, alcanza) => {
    const n = Math.max(0, Math.min(total, hechas));
    raiz.querySelectorAll('.pt-sellos-fila li').forEach((li, i) => li.classList.toggle('lleno', i < n));
    if (nivel) raiz.querySelector('[data-nivel]').textContent = nivel;
    raiz.querySelector('[data-cuenta]').textContent = `${n} de ${total} visitas`;
    raiz.querySelector('[data-falta]').textContent = alcanza
      ? 'Ya te alcanza. Pídelo en la caja.'
      : `Te faltan ${total - n} para tu ${raiz.dataset.premio}`;
    const nota = raiz.querySelector('[data-nota]');
    if (nota) nota.textContent = 'Tu tarjeta · toca para verla';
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
        const saldo = Number(t.saldo) || 0;
        pintar(Math.floor(saldo / mpv), t.nivel && t.nivel.nombre, saldo >= meta);
      } catch { /* sin señal: se queda la que pintó el servidor */ }
    };
    document.head.appendChild(s);
  }
}
