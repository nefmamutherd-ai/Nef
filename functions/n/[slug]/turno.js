// /n/<slug>/turno → "Tu turno" (barbería) o "¿Cómo va mi moto?" (lavadero), 28/11/2026.
// El cliente toma su turno (o registra su moto) y ve en vivo su etapa y cuántos van antes; el celular le avisa cuando
// llega a la última etapa. Los textos y las etapas vienen del paquete del sector; el empleado avanza desde la caja.
import { rpc, esc, html, redirigir, paginaError } from '../../../lib/util.js';
import { inicioPagina, firma, icono } from '../../../lib/portal.js';
import { paquete } from '../../../lib/sectores.js';

export async function onRequestGet({ params, request, env }) {
  const url = new URL(request.url);
  const slug = String(params.slug || '').toLowerCase();
  let n;
  try { n = await rpc(env, 'negocio_publico', { p_slug: slug }); } catch (e) { console.error(e); return paginaError(env); }
  if (!n) return redirigir(new URL('/inactivo', url).href);
  const tz = paquete(n.sector).turnos;
  if (!tz) return redirigir(new URL(`/n/${encodeURIComponent(n.slug)}`, url).href);
  const t = url.searchParams.get('t');
  const config = JSON.stringify({ slug: n.slug, etapas: tz.etapas, aviso: tz.aviso, min: tz.minutos_por_turno, juego: tz.juego || null }).replace(/</g, '\\u003c');

  return html(`${inicioPagina(n, { titulo: `${tz.titulo} · ${n.nombre}`, extraHead: '<script src="/api/config"></script>' })}
<main class="pt-pagina pt-turno" id="turno">
  <div class="pt-barra"><a class="pt-volver" href="/n/${encodeURIComponent(n.slug)}${t ? `?t=${esc(t)}` : ''}" aria-label="Volver">${icono('volver')}</a><h1>${esc(tz.titulo)}</h1><span></span></div>

  <form class="pt-turno-tomar" id="tomar" hidden>
    <p class="pt-frase">Toma tu turno y sigue tranquilo: aquí ves cómo vas y el celular te avisa.</p>
    <label class="pt-campo"><span>Tu nombre</span><input name="nombre" maxlength="40" autocomplete="given-name" placeholder="Para llamarte"></label>
    <label class="pt-campo"><span>${esc(tz.pide_detalle)}</span><input name="detalle" maxlength="60" placeholder="${esc(tz.ejemplo_detalle)}"></label>
    <button type="submit" class="pt-accion marca">${esc(tz.tomar)}</button>
    <p class="pt-error" id="t-error" hidden></p>
  </form>

  <section class="pt-turno-vivo" id="vivo" hidden aria-live="polite">
    <div class="pt-turno-ficha">
      <small>Tu número</small>
      <b id="v-numero">—</b>
      <span id="v-detalle"></span>
    </div>
    <ol class="pt-etapas" id="v-etapas">${tz.etapas.map((e, i) => `<li data-etapa="${i}"><i></i><span>${esc(e)}</span></li>`).join('')}</ol>
    <p class="pt-turno-estado" id="v-estado"></p>
    ${tz.juego ? `<section class="pt-juego" id="v-juego" hidden aria-label="Juego mientras esperas">
      <div class="pt-juego-cab"><b>Mientras esperas: ${esc(tz.juego.titulo)}</b><span id="j-info"></span></div>
      <div class="pt-juego-campo" id="j-campo"><button type="button" class="pt-accion marca" id="j-jugar">Jugar</button></div>
      <p class="pt-juego-nota">Salta de plataforma en plataforma: toca a la izquierda o a la derecha para moverte. Solo para pasar el rato, no da premios. Si te toca, te avisamos y el juego se cierra solo.</p>
    </section>` : ''}
    <div class="pt-turno-listo" id="v-listo" hidden>${icono('estrella')}<b>${esc(tz.aviso)}</b></div>
    <div class="pt-turno-fin" id="v-fin" hidden>
      <b>¡Gracias por venir!</b>
      <p id="v-sumo" hidden>Tu visita ya sumó monedas en tu tarjeta.</p>
      ${n.resena_url ? `<a class="pt-accion marca" href="/c/${encodeURIComponent(n.slug)}/resena">¿Cómo te fue? Déjanos tu reseña</a>` : ''}
    </div>
    <a class="pt-turno-club" id="v-club" href="/n/${encodeURIComponent(n.slug)}/club" hidden>${icono('regalo')}<span><b>Mientras esperas, únete al club</b><small>Cada visita suma monedas para premios</small></span></a>
    <button type="button" class="pt-link" id="v-nuevo">Ya me atendieron · tomar otro turno</button>
  </section>
  ${firma(n.slug)}
</main>
<script type="module">
  import { rpc } from '/assets/nef-rpc.js';
  const C = ${config};
  const $ = (id) => document.getElementById(id);
  const CLAVE = 'nef_turno_' + C.slug;
  let avisado = false, reloj = null, juego = null;
  const leer = () => { try { const v = JSON.parse(localStorage.getItem(CLAVE) || 'null'); return v && v.dia === new Date().toDateString() ? v : null; } catch (e) { return null; } };
  const guardar = (v) => { try { localStorage.setItem(CLAVE, JSON.stringify(v)); } catch (e) { /* sin almacenamiento */ } };
  const borrar = () => { try { localStorage.removeItem(CLAVE); } catch (e) { /* nada */ } };

  function mostrarTomar() { $('tomar').hidden = false; $('vivo').hidden = true; clearInterval(reloj); }
  async function actualizar() {
    const g = leer(); if (!g) return mostrarTomar();
    let e; try { e = await rpc('turno_estado', { p_slug: C.slug, p_token: g.token }); } catch (err) { return; }
    if (!e) { borrar(); return mostrarTomar(); }
    $('tomar').hidden = true; $('vivo').hidden = false;
    $('v-numero').textContent = '#' + e.numero;
    $('v-detalle').textContent = [e.nombre, e.detalle].filter(Boolean).join(' · ');
    const ultima = C.etapas.length - 1, listo = e.etapa >= ultima || e.terminado;
    document.querySelectorAll('#v-etapas li').forEach((li) => {
      const k = +li.dataset.etapa;
      li.classList.toggle('hecha', k < e.etapa || listo);
      li.classList.toggle('ahora', k === e.etapa && !listo);
    });
    $('v-estado').textContent = listo ? '' : e.etapa === 0
      ? (e.delante ? \`Van \${e.delante} antes que tú · unos \${e.delante * C.min} minutos\` : 'Eres el siguiente. ¡Ya casi!')
      : C.etapas[e.etapa] + '…';
    $('v-listo').hidden = !listo || e.terminado;
    $('v-fin').hidden = !e.terminado; $('v-sumo').hidden = !(e.terminado && e.club);
    $('v-club').hidden = e.club || e.terminado;
    // Juego mientras espera: solo antes de que le toque; si le toca jugando, se cierra solo
    if ($('v-juego')) {
      const esperando = !listo && !e.terminado;
      $('v-juego').hidden = !esperando;
      if (esperando && !juego) juego = (await import('/assets/juego-espera.js')).montarJuego({ campo: $('j-campo'), boton: $('j-jugar'), info: $('j-info'), forma: C.juego.forma, clave: 'nef_juego_' + C.slug });
      if (!esperando && juego) juego.parar();
    }
    document.getElementById('turno').classList.toggle('listo', listo);
    if (listo && !avisado) {
      avisado = true;
      try { navigator.vibrate && navigator.vibrate([200, 100, 200, 100, 400]); } catch (err) { /* nada */ }
      try { new Audio('/assets/sonidos/premio.mp3').play().catch(() => {}); } catch (err) { /* nada */ }
    }
  }
  $('tomar').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = ev.target; f.querySelector('button').disabled = true; $('t-error').hidden = true;
    // Si ya tiene tarjeta del club en este negocio, el turno queda a su nombre (y al terminar suma su visita)
    let club = null; try { club = localStorage.getItem('nef_club_' + C.slug); } catch (err) { /* nada */ }
    let r; try { r = await rpc('turno_tomar', { p_slug: C.slug, p_nombre: f.nombre.value, p_detalle: f.detalle.value, p_club: club }); } catch (err) { r = null; }
    f.querySelector('button').disabled = false;
    if (!r || r.error) { $('t-error').textContent = r && r.error === 'lleno' ? 'Por hoy ya no hay más turnos.' : 'No se pudo tomar el turno. Intenta de nuevo.'; $('t-error').hidden = false; return; }
    guardar({ token: r.token, dia: new Date().toDateString() });
    avisado = false; actualizar(); clearInterval(reloj); reloj = setInterval(actualizar, 8000);
  });
  $('v-nuevo').addEventListener('click', () => { borrar(); avisado = false; mostrarTomar(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden) actualizar(); });
  if (leer()) { actualizar(); reloj = setInterval(actualizar, 8000); } else mostrarTomar();
</script>
</body></html>`);
}
