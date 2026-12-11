// Juego mientras esperas el turno (30/11/2026, Jacobo). Juego ORIGINAL de saltar hacia arriba: el personaje rebota solo de
// plataforma en plataforma y tú lo mueves a los lados (toca la mitad izquierda o derecha, o usa las flechas). Si se cae,
// se acaba. Cada negocio con lo suyo: una gota sobre nubes de espuma (lavadero), una bolita con bigote sobre peines
// (barbería). NO da premios (regla 2: el azar nunca decide un premio): solo un récord en este celular.
// La página del turno lo detiene sola cuando te toca.
const G = 1500;          // gravedad (px/s²)
const SALTO = -640;      // rebote normal
const RESORTE = -1050;   // rebote del resorte
const VEL = 290;         // velocidad de lado
const R = 15;            // radio del personaje

export function montarJuego({ campo, boton, info, forma = 'gota', clave }) {
  const lienzo = document.createElement('canvas');
  lienzo.className = 'pt-juego-lienzo';
  lienzo.setAttribute('aria-hidden', 'true');
  campo.prepend(lienzo);
  const g = lienzo.getContext('2d');
  const cs = getComputedStyle(campo);
  const MARCA = cs.getPropertyValue('--marca').trim() || '#0E7C8C';
  const TINTA = cs.getPropertyValue('--tinta').trim() || '#1C1C1C';
  let W = 300, H = 360;
  let p, plats, camY, inicioY, alto, activo = false, cuadro = 0, ultimo = 0, dir = 0, teclas = { izq: false, der: false };

  const record = () => { try { return +localStorage.getItem(clave) || 0; } catch { return 0; } };
  const guardarRecord = (n) => { try { localStorage.setItem(clave, String(n)); } catch { /* sin almacenamiento */ } };

  function medir() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = campo.clientWidth || 300; H = campo.clientHeight || 360;
    lienzo.width = Math.round(W * dpr); lienzo.height = Math.round(H * dpr);
    lienzo.style.width = W + 'px'; lienzo.style.height = H + 'px';
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  // ── Mundo ──
  function nuevaPlataforma(y) {
    const dificultad = Math.min(1, alto / 600);
    const w = 70 - dificultad * 18;
    const r = Math.random();
    let tipo = 'normal';
    if (r < 0.08 + dificultad * 0.06) tipo = 'resorte';
    else if (r < 0.2 + dificultad * 0.18) tipo = 'movil';
    else if (r < 0.3 + dificultad * 0.15) tipo = 'fragil';
    return { x: Math.random() * (W - w), y, w, tipo, dx: tipo === 'movil' ? (Math.random() < 0.5 ? -1 : 1) * (50 + dificultad * 70) : 0, roto: 0 };
  }
  function reiniciar() {
    medir();
    alto = 0;
    plats = [{ x: W / 2 - 40, y: H - 30, w: 80, tipo: 'normal', dx: 0, roto: 0 }];
    let y = H - 30;
    while (y > -H) { y -= 52 + Math.random() * 38; plats.push(nuevaPlataforma(y)); }
    p = { x: W / 2, y: H - 30 - R, vx: 0, vy: SALTO, aplasta: 0 };
    camY = 0; inicioY = p.y;
  }

  // ── Dibujo ──
  function redondo(x, y, w, h, r) { g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h); }
  function plataforma(q) {
    const y = q.y - camY;
    if (y < -20 || y > H + 20) return;
    g.save();
    if (q.roto) g.globalAlpha = Math.max(0, 1 - q.roto * 3);
    if (forma === 'perrito') {
      // Hueso: barra con dos bolitas en cada punta
      g.fillStyle = q.tipo === 'movil' ? MARCA : '#FFFFFF';
      g.strokeStyle = q.tipo === 'fragil' ? 'rgba(0,0,0,.25)' : TINTA;
      g.lineWidth = 2;
      if (q.tipo === 'fragil') g.setLineDash([4, 4]);
      redondo(q.x + 6, y - 4, q.w - 12, 8, 4); g.fill(); g.stroke();
      for (const [cx, dy] of [[q.x + 6, -4], [q.x + 6, 4], [q.x + q.w - 6, -4], [q.x + q.w - 6, 4]]) { g.beginPath(); g.arc(cx, y + dy, 5, 0, Math.PI * 2); g.fill(); g.stroke(); }
    } else if (forma === 'gota') {
      // Nube de espuma: burbujas juntas
      g.fillStyle = q.tipo === 'movil' ? MARCA : '#FFFFFF';
      g.strokeStyle = q.tipo === 'fragil' ? 'rgba(0,0,0,.25)' : MARCA;
      g.lineWidth = 2;
      if (q.tipo === 'fragil') g.setLineDash([4, 4]);
      const n = Math.max(3, Math.round(q.w / 16));
      for (let k = 0; k < n; k++) {
        const cx = q.x + 8 + (k * (q.w - 16)) / (n - 1), rr = 8 + (k % 2) * 3;
        g.beginPath(); g.arc(cx, y + 2, rr, 0, Math.PI * 2); g.fill(); g.stroke();
      }
    } else {
      // Peine: lomo y dientes
      g.fillStyle = q.tipo === 'movil' ? MARCA : TINTA;
      if (q.tipo === 'fragil') g.globalAlpha *= 0.45;
      redondo(q.x, y - 4, q.w, 8, 4); g.fill();
      for (let x = q.x + 4; x < q.x + q.w - 3; x += 5) g.fillRect(x, y + 3, 2, 7);
    }
    if (q.tipo === 'resorte') {
      const sx = q.x + q.w / 2;
      g.setLineDash([]); g.strokeStyle = '#F2B705'; g.lineWidth = 2.5;
      g.beginPath(); g.moveTo(sx - 7, y - 4);
      for (let k = 1; k <= 4; k++) g.lineTo(sx + (k % 2 ? 7 : -7), y - 4 - k * 4);
      g.stroke();
      g.fillStyle = '#F2B705'; redondo(sx - 9, y - 23, 18, 4, 2); g.fill();
    }
    g.restore();
  }
  function personaje() {
    const x = p.x, y = p.y - camY;
    const s = 1 + p.aplasta * 0.25;
    g.save();
    g.translate(x, y);
    g.scale(s, 1 / s);
    g.fillStyle = MARCA;
    if (forma === 'gota') {
      g.beginPath();
      g.moveTo(0, -R * 1.55);
      g.bezierCurveTo(R * 0.9, -R * 0.4, R, R * 0.2, R, R * 0.35);
      g.arc(0, R * 0.35, R, 0, Math.PI);
      g.bezierCurveTo(-R, R * 0.2, -R * 0.9, -R * 0.4, 0, -R * 1.55);
      g.fill();
      g.fillStyle = 'rgba(255,255,255,.75)';
      g.beginPath(); g.ellipse(-R * 0.4, -R * 0.15, R * 0.18, R * 0.32, -0.4, 0, Math.PI * 2); g.fill();
    } else if (forma === 'perrito') {
      // Cabeza de perrito con orejas caídas
      g.beginPath(); g.ellipse(-R * 0.85, -R * 0.1, R * 0.38, R * 0.7, 0.35, 0, Math.PI * 2); g.ellipse(R * 0.85, -R * 0.1, R * 0.38, R * 0.7, -0.35, 0, Math.PI * 2); g.fillStyle = TINTA; g.fill();
      g.fillStyle = MARCA; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.ellipse(0, R * 0.42, R * 0.45, R * 0.32, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = TINTA; g.beginPath(); g.ellipse(0, R * 0.3, R * 0.16, R * 0.11, 0, 0, Math.PI * 2); g.fill();
    } else {
      g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.fill();
      // Bigote
      g.fillStyle = '#FFFFFF';
      g.beginPath();
      g.moveTo(0, R * 0.28);
      g.bezierCurveTo(-R * 0.35, R * 0.05, -R * 0.75, R * 0.15, -R * 0.9, R * 0.5);
      g.bezierCurveTo(-R * 0.55, R * 0.45, -R * 0.25, R * 0.55, 0, R * 0.42);
      g.bezierCurveTo(R * 0.25, R * 0.55, R * 0.55, R * 0.45, R * 0.9, R * 0.5);
      g.bezierCurveTo(R * 0.75, R * 0.15, R * 0.35, R * 0.05, 0, R * 0.28);
      g.fill();
    }
    // Ojos: miran hacia donde se mueve
    const mira = Math.max(-1, Math.min(1, p.vx / VEL)) * 2;
    g.fillStyle = '#FFFFFF';
    g.beginPath(); g.arc(-R * 0.35, -R * 0.2, 4, 0, Math.PI * 2); g.arc(R * 0.35, -R * 0.2, 4, 0, Math.PI * 2); g.fill();
    g.fillStyle = TINTA;
    g.beginPath(); g.arc(-R * 0.35 + mira, -R * 0.2 + 1, 2, 0, Math.PI * 2); g.arc(R * 0.35 + mira, -R * 0.2 + 1, 2, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function dibujar() {
    g.clearRect(0, 0, W, H);
    for (const q of plats) plataforma(q);
    personaje();
  }

  // ── Bucle ──
  function paso(t) {
    if (!activo) return;
    const dt = Math.min(0.033, (t - ultimo) / 1000 || 0.016);
    ultimo = t;
    const d = teclas.izq && !teclas.der ? -1 : teclas.der && !teclas.izq ? 1 : dir;
    p.vx += (d * VEL - p.vx) * Math.min(1, dt * 10);
    p.x += p.vx * dt;
    if (p.x < -R) p.x = W + R; else if (p.x > W + R) p.x = -R;
    const antes = p.y;
    p.vy += G * dt;
    p.y += p.vy * dt;
    p.aplasta = Math.max(0, p.aplasta - dt * 4);
    for (const q of plats) {
      if (q.dx) { q.x += q.dx * dt; if (q.x < 0 || q.x + q.w > W) { q.dx = -q.dx; q.x = Math.max(0, Math.min(W - q.w, q.x)); } }
      if (q.roto) { q.roto += dt; continue; }
      if (p.vy > 0 && antes + R <= q.y + 2 && p.y + R >= q.y - 2 && p.x > q.x - R * 0.7 && p.x < q.x + q.w + R * 0.7) {
        p.y = q.y - R;
        p.vy = q.tipo === 'resorte' ? RESORTE : SALTO;
        p.aplasta = 1;
        if (q.tipo === 'fragil') q.roto = 0.001;
        try { if (q.tipo === 'resorte' && navigator.vibrate) navigator.vibrate(15); } catch { /* nada */ }
      }
    }
    // La cámara solo sube
    if (p.y - camY < H * 0.42) camY = p.y - H * 0.42;
    alto = Math.max(alto, Math.round((inicioY - p.y) / 10));
    plats = plats.filter((q) => q.y - camY < H + 30 && q.roto < 0.4);
    let arriba = Math.min(...plats.map((q) => q.y));
    while (arriba > camY - 60) { arriba -= 52 + Math.random() * (38 + Math.min(40, alto / 15)); plats.push(nuevaPlataforma(arriba)); }
    info.textContent = `${alto} m`;
    dibujar();
    if (p.y - R > camY + H + 10) return terminar();
    cuadro = requestAnimationFrame(paso);
  }

  // ── Controles: tocar la mitad izquierda o derecha (mantener), o flechas del teclado ──
  const lado = (e) => { const r = campo.getBoundingClientRect(); return e.clientX - r.left < r.width / 2 ? -1 : 1; };
  campo.addEventListener('pointerdown', (e) => { if (!activo) return; e.preventDefault(); dir = lado(e); try { campo.setPointerCapture(e.pointerId); } catch { /* nada */ } });
  campo.addEventListener('pointermove', (e) => { if (activo && e.buttons) dir = lado(e); });
  const soltar = () => { dir = 0; };
  campo.addEventListener('pointerup', soltar);
  campo.addEventListener('pointercancel', soltar);
  const teclado = (v) => (e) => {
    if (!activo) return;
    if (e.key === 'ArrowLeft') { teclas.izq = v; e.preventDefault(); }
    if (e.key === 'ArrowRight') { teclas.der = v; e.preventDefault(); }
  };
  window.addEventListener('keydown', teclado(true));
  window.addEventListener('keyup', teclado(false));

  function empezar() {
    reiniciar();
    activo = true; dir = 0; teclas = { izq: false, der: false };
    boton.hidden = true;
    campo.classList.add('jugando');
    ultimo = performance.now();
    cuadro = requestAnimationFrame(paso);
  }
  function terminar() {
    if (!activo) return;
    activo = false;
    cancelAnimationFrame(cuadro);
    campo.classList.remove('jugando');
    const r = record();
    if (alto > r) { guardarRecord(alto); info.textContent = `¡Nuevo récord: ${alto} m!`; } else info.textContent = `${alto} m · Tu récord: ${r} m`;
    boton.textContent = 'Jugar otra vez';
    boton.hidden = false;
  }

  // Escena quieta de fondo antes de jugar
  reiniciar(); p.vy = 0; dibujar();
  info.textContent = record() ? `Tu récord: ${record()} m` : 'Toca a los lados para moverte';
  window.addEventListener('resize', () => { if (!activo) { reiniciar(); p.vy = 0; dibujar(); } });
  boton.addEventListener('click', empezar);
  return { parar: terminar };
}
