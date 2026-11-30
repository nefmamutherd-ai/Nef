// Juego corto mientras esperas el turno (30/11/2026, punto 10 de Jacobo). 30 segundos tocando lo que sube: burbujas en el
// lavadero, tijeras en la barbería. NO da premios (regla 2: el azar nunca decide un premio): solo un récord en este celular.
// La página del turno lo detiene sola cuando te toca.
const ICONOS = {
  tijeras: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16 19 4M16 16 5 4"/></svg>',
  burbuja: '',
};
const DURACION = 30;

export function montarJuego({ campo, boton, info, forma = 'burbuja', clave }) {
  let puntos = 0, fin = 0, reloj = null, salida = null, activo = false;
  const record = () => { try { return +localStorage.getItem(clave) || 0; } catch { return 0; } };
  const guardarRecord = (n) => { try { localStorage.setItem(clave, String(n)); } catch { /* sin almacenamiento */ } };
  info.textContent = record() ? `Tu récord: ${record()}` : `${DURACION} segundos`;

  function crear() {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'pt-juego-item ' + forma;
    b.tabIndex = -1;
    b.setAttribute('aria-label', 'Tocar');
    b.innerHTML = ICONOS[forma] || '';
    b.style.left = (4 + Math.random() * 78) + '%';
    b.style.setProperty('--tam', (0.8 + Math.random() * 0.55).toFixed(2));
    b.style.setProperty('--vaiven', (Math.random() * 40 - 20).toFixed(0) + 'px');
    // Cada vez más rápido: de ~3,4 s a ~1,9 s por recorrido
    const avance = 1 - Math.max(0, (fin - Date.now()) / (DURACION * 1000));
    b.style.animationDuration = (3.4 - avance * 1.5 + Math.random() * 0.6).toFixed(2) + 's';
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      if (!activo || b.classList.contains('pum')) return;
      puntos++;
      b.style.transform = getComputedStyle(b).transform; // revienta donde está
      b.classList.add('pum');
      pintar();
      try { navigator.vibrate && navigator.vibrate(12); } catch { /* nada */ }
      setTimeout(() => b.remove(), 260);
    });
    b.addEventListener('animationend', (e) => { if (e.animationName === 'pt-juego-sube') b.remove(); });
    campo.append(b);
  }
  function pintar() {
    const s = Math.max(0, Math.ceil((fin - Date.now()) / 1000));
    info.textContent = `${puntos} ${puntos === 1 ? 'punto' : 'puntos'} · ${s} s`;
    return s;
  }
  function tic() { if (pintar() <= 0) terminar(); else reloj = setTimeout(tic, 250); }
  function empezar() {
    activo = true; puntos = 0; fin = Date.now() + DURACION * 1000;
    boton.hidden = true;
    campo.classList.add('jugando');
    crear();
    salida = setInterval(crear, 480);
    tic();
  }
  function terminar() {
    if (!activo) return;
    activo = false;
    clearInterval(salida); clearTimeout(reloj);
    campo.querySelectorAll('.pt-juego-item').forEach((x) => x.remove());
    campo.classList.remove('jugando');
    const r = record();
    if (puntos > r) { guardarRecord(puntos); info.textContent = `¡Nuevo récord: ${puntos}!`; } else info.textContent = `${puntos} ${puntos === 1 ? 'punto' : 'puntos'} · Tu récord: ${r}`;
    boton.textContent = 'Jugar otra vez';
    boton.hidden = false;
  }
  boton.addEventListener('click', empezar);
  return { parar: terminar };
}
