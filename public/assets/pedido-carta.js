// Carta › pedidos desde la mesa (02/12/2026). PROVISIONAL hasta Tino Restaurante.
// "Agregar al pedido" en la hoja de cada plato, una barra "Tu pedido" abajo y la hoja para revisar y enviar. El pedido
// se guarda en ESTE celular mientras se arma (si se va la señal, no se pierde) y al enviarlo va a /n/<slug>/pedido.
// La mesa sale del punto (?t=). Precios y "Agotado hoy" los vuelve a revisar el servidor.
import { pesos, hoja } from '/assets/nef-rpc.js';

const raiz = document.getElementById('carta');
const zona = document.getElementById('pedido-zona');
if (raiz && zona) {
  const slug = raiz.dataset.slug, mesa = raiz.dataset.tag;
  const $ = (id) => document.getElementById(id);
  const platos = new Map(JSON.parse($('datos-carta').textContent).map((p) => [p.id, p]));
  const CLAVE = 'nef_pedido_' + slug;
  const leer = () => { try { const v = JSON.parse(localStorage.getItem(CLAVE) || 'null'); return v && v.mesa === mesa && Date.now() - v.cuando < 6 * 3600e3 ? v : null; } catch { return null; } };
  let carro = leer() || { mesa, items: [], nota: '', op: null, cuando: Date.now() };
  const guardar = () => { carro.cuando = Date.now(); try { localStorage.setItem(CLAVE, JSON.stringify(carro)); } catch { /* modo privado */ } };
  const hojaPedido = hoja($('hoja-pedido'));
  let actual = null, cant = 1;

  const total = () => carro.items.reduce((s, i) => s + (platos.get(i.id)?.precio || 0) * i.cantidad, 0);
  const unidades = () => carro.items.reduce((s, i) => s + i.cantidad, 0);
  const toast = (m) => { const t = $('toast-pedido'); t.textContent = m; t.classList.add('visible'); clearTimeout(toast.r); toast.r = setTimeout(() => t.classList.remove('visible'), 2400); };

  function agregar(p, cantidad = 1, nota = '') {
    if (!p || p.agotado) return;
    const ya = carro.items.find((i) => i.id === p.id && (i.nota || '') === (nota || ''));
    if (ya) ya.cantidad = Math.min(20, ya.cantidad + cantidad); else carro.items.push({ id: p.id, cantidad, nota });
    carro.op = null; // cambió el pedido: un envío nuevo
    guardar(); pintarBarra();
    toast(`Agregado: ${cantidad} × ${p.nombre}`);
  }
  window.nefPedido = { agregar }; // "Lo pido" de Elige por mí lo usa

  // ── En la hoja de cada plato ──
  document.addEventListener('nef:detalle', (e) => {
    actual = e.detail; cant = 1;
    const bloque = $('d-agregar');
    bloque.hidden = !actual || actual.agotado || !(actual.precio > 0);
    $('d-cant').textContent = '1'; $('d-nota').value = '';
  });
  $('d-menos').addEventListener('click', () => { cant = Math.max(1, cant - 1); $('d-cant').textContent = cant; });
  $('d-mas').addEventListener('click', () => { cant = Math.min(20, cant + 1); $('d-cant').textContent = cant; });
  $('d-agregar-btn').addEventListener('click', () => {
    if (!actual) return;
    agregar(actual, cant, $('d-nota').value.trim().slice(0, 60));
    const cerrar = document.querySelector('#hoja-detalle [data-cerrar]'); if (cerrar) cerrar.click();
  });

  // ── Barra "Tu pedido" ──
  function pintarBarra() {
    const n = unidades();
    $('pedido-barra').hidden = !n;
    $('pb-cant').textContent = n === 1 ? '1 plato' : `${n} platos`;
    $('pb-total').textContent = pesos(total());
  }
  $('pedido-barra').addEventListener('click', () => { pintarHoja(); hojaPedido.abrir(); });

  // ── Hoja: revisar y enviar ──
  function pintarHoja() {
    const ul = $('ph-lista'); ul.textContent = '';
    carro.items = carro.items.filter((i) => platos.has(i.id));
    for (const i of carro.items) {
      const p = platos.get(i.id);
      const li = document.createElement('li');
      const tx = document.createElement('div');
      const b = document.createElement('b'); b.textContent = p.nombre;
      const s = document.createElement('small'); s.textContent = [pesos(p.precio * i.cantidad), i.nota].filter(Boolean).join(' · ');
      tx.append(b, s);
      const ctl = document.createElement('div'); ctl.className = 'pt-cant';
      const m = document.createElement('button'); m.type = 'button'; m.textContent = '−'; m.setAttribute('aria-label', 'Uno menos');
      const c = document.createElement('span'); c.textContent = i.cantidad;
      const mas = document.createElement('button'); mas.type = 'button'; mas.textContent = '+'; mas.setAttribute('aria-label', 'Uno más');
      m.addEventListener('click', () => { i.cantidad -= 1; if (i.cantidad < 1) carro.items.splice(carro.items.indexOf(i), 1); carro.op = null; guardar(); pintarBarra(); pintarHoja(); });
      mas.addEventListener('click', () => { i.cantidad = Math.min(20, i.cantidad + 1); carro.op = null; guardar(); pintarBarra(); pintarHoja(); });
      ctl.append(m, c, mas);
      li.append(tx, ctl); ul.append(li);
    }
    $('ph-total').textContent = pesos(total());
    $('ph-nota').value = carro.nota || '';
    $('ph-error').hidden = true;
    $('ph-enviar').disabled = !carro.items.length;
    if (!carro.items.length) hojaPedido.cerrar();
  }
  $('ph-nota').addEventListener('input', (e) => { carro.nota = e.target.value.slice(0, 140); carro.op = null; guardar(); });

  const MENSAJES = {
    mesa_vieja: 'Para pedir, acerca tu celular al punto de tu mesa (o escanea su QR) otra vez. Tu pedido sigue aquí.',
    mesa: 'No reconocemos tu mesa. Acerca tu celular al punto de tu mesa otra vez.',
    muchos: 'Esta mesa ya tiene varios pedidos abiertos. Pídele a quien te atiende.',
    servicio: 'Este negocio no está recibiendo pedidos por aquí. Pídele a quien te atiende.',
    items: 'Revisa tu pedido: algo no está bien.',
    rapido: 'Espera un minuto antes de enviar otro pedido.',
    espera: 'Ya tienes 3 pedidos esperando que la caja los confirme. Espera un momento.',
    bloqueado: 'Por hoy no puedes pedir desde este celular. Pídele a quien te atiende.',
  };
  $('ph-enviar').addEventListener('click', async () => {
    const btn = $('ph-enviar'), err = $('ph-error');
    btn.disabled = true; err.hidden = true;
    btn.textContent = 'Enviando…';
    // El mismo "op" en cada reintento: si el primer envío sí llegó, no entra dos veces
    if (!carro.op) { carro.op = crypto.randomUUID(); guardar(); }
    let club = null; try { club = localStorage.getItem('nef_club_' + slug); } catch { /* nada */ }
    let r = null;
    try {
      const res = await fetch(`/n/${encodeURIComponent(slug)}/pedido`, { method: 'POST', headers: { 'content-type': 'application/json' }, credentials: 'same-origin',
        body: JSON.stringify({ t: mesa, items: carro.items, nota: carro.nota, op: carro.op, club }) });
      r = await res.json();
    } catch { r = { error: 'red' }; }
    btn.textContent = 'Enviar pedido'; btn.disabled = false;
    if (r && r.token) {
      try {
        const mios = JSON.parse(localStorage.getItem('nef_pedidos_' + slug) || '[]').filter((x) => Date.now() - x.cuando < 12 * 3600e3);
        mios.unshift({ token: r.token, cuando: Date.now() });
        localStorage.setItem('nef_pedidos_' + slug, JSON.stringify(mios.slice(0, 10)));
        localStorage.removeItem(CLAVE);
      } catch { /* nada */ }
      location.href = `/n/${encodeURIComponent(slug)}/pedido?p=${encodeURIComponent(r.token)}&t=${encodeURIComponent(mesa)}`;
      return;
    }
    if (r && r.error === 'agotado') err.textContent = `Se acabó por hoy: ${r.plato || 'un plato'}. Quítalo y vuelve a enviar.`;
    else if (r && r.error === 'red') err.textContent = 'No se pudo enviar. Revisa tu señal y vuelve a tocar "Enviar pedido": no se repite.';
    else err.textContent = MENSAJES[r && r.error] || 'No se pudo enviar. Intenta de nuevo.';
    err.hidden = false;
  });

  // ¿Ya pidió algo hoy? Un acceso a "Tus pedidos"
  try {
    const mios = JSON.parse(localStorage.getItem('nef_pedidos_' + slug) || '[]').filter((x) => Date.now() - x.cuando < 6 * 3600e3);
    if (mios.length) { const a = $('pedido-ver'); a.href = `/n/${encodeURIComponent(slug)}/pedido?p=${encodeURIComponent(mios[0].token)}&t=${encodeURIComponent(mesa)}`; a.hidden = false; }
  } catch { /* nada */ }
  pintarBarra();
}
