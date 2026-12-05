// Caja › "Pedidos de las mesas" (02/12/2026, provisional hasta Tino Restaurante). La tablet de la caja y el celular del
// mesero (con el mismo PIN) ven los pedidos en vivo: suena y se marca cuando llega uno nuevo, y vuelve a sonar cada 30 s
// mientras alguno lleve más de un minuto sin aceptar. Agrupados POR MESA, con la cuenta de la mesa y "Cobrar mesa".
// Flujo corto (05/12/2026): Aceptar → Está listo → Cobrado ("Cobrado" cierra el pedido; "Entregado" es opcional).
// "Cobrado" (se cobró en la caja de siempre) suma las monedas si es del club.
import { rpc, hoja, pesos } from '/assets/nef-rpc.js';

const raiz = document.getElementById('hoja-pedidos');
if (raiz) {
  const slug = document.getElementById('caja').dataset.slug;
  const h = hoja(raiz);
  const lista = document.getElementById('lista-pedidos');
  const insignia = document.getElementById('pedidos-nuevos');
  const sesion = () => { try { return (JSON.parse(localStorage.getItem('nef_caja_' + slug) || 'null') || {}).sesion; } catch (e) { return null; } };
  const vistos = new Set();
  let primera = true;
  const ESTADO = { nuevo: 'Nuevo', aceptado: 'En preparación', listo: 'Listo', entregado: 'Entregado', cancelado: 'Cancelado' };
  const SIGUE = { nuevo: ['aceptado', 'Aceptar'], aceptado: ['listo', 'Está listo'], listo: ['entregado', 'Entregado'] };
  const cobrable = (d) => ['aceptado', 'listo', 'entregado'].includes(d.estado) && !d.cobrado;
  const cerrado = (d) => d.estado === 'cancelado' || (d.estado === 'entregado' && d.cobrado);
  let ultimoAviso = 0;

  function toast(m) { const t = document.getElementById('toast'); if (!t) return; t.textContent = m; t.classList.add('visible'); setTimeout(() => t.classList.remove('visible'), 2600); }
  function avisar() {
    try { navigator.vibrate && navigator.vibrate([150, 80, 150]); } catch (e) { /* nada */ }
    try { new Audio('/assets/sonidos/premio.mp3').play().catch(() => {}); } catch (e) { /* nada */ }
  }
  async function accion(fn, args) {
    const r = await rpc(fn, { p_sesion: sesion(), ...args }).catch(() => null);
    if (!r || r.error) toast(r && r.error === 'sesion' ? 'Entra otra vez con el PIN' : 'No se pudo: revisa la señal e intenta de nuevo');
    return r;
  }

  function tarjeta(d, enMesa = false) {
    const el = document.createElement('article');
    el.className = 'pt-pedido-caja ' + d.estado + (d.cobrado ? ' cobrado' : '');
    const cab = document.createElement('div'); cab.className = 'pt-pedido-cab';
    const b = document.createElement('b'); b.textContent = (enMesa ? 'Pedido' : d.mesa + ' ·') + ' #' + d.numero;
    const sm = document.createElement('small'); sm.textContent = [ESTADO[d.estado], d.hora, d.minutos >= 1 ? 'hace ' + d.minutos + ' min' : 'ahora', d.club ? 'Club ✓' : '', d.cobrado ? 'Cobrado ✓' : ''].filter(Boolean).join(' · ');
    cab.append(b, sm);
    const ul = document.createElement('ul');
    for (const i of d.items || []) {
      const li = document.createElement('li');
      const n = document.createElement('b'); n.textContent = i.cantidad + ' × ' + i.nombre; li.append(n);
      if (i.nota) { const s = document.createElement('small'); s.textContent = i.nota; li.append(s); }
      ul.append(li);
    }
    el.append(cab, ul);
    if (d.nota) { const p = document.createElement('p'); p.className = 'pt-pedido-nota'; p.textContent = 'Nota: ' + d.nota; el.append(p); }
    if (d.estado === 'cancelado' && d.motivo) { const p = document.createElement('p'); p.className = 'pt-pedido-nota'; p.textContent = 'Cancelado: ' + d.motivo; el.append(p); }
    const tot = document.createElement('div'); tot.className = 'pt-pedido-total'; tot.innerHTML = '<span>Total aproximado</span><b></b>'; tot.querySelector('b').textContent = pesos(d.total);
    el.append(tot);
    const acc = document.createElement('div'); acc.className = 'pt-dos';
    if (SIGUE[d.estado]) {
      const [est, txt] = SIGUE[d.estado];
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = est === 'entregado' ? 'pt-accion' : 'pt-accion marca'; btn.textContent = txt;
      btn.addEventListener('click', async () => { btn.disabled = true; await accion('caja_pedido_estado', { p_pedido: d.id, p_estado: est }); pintar(); });
      acc.append(btn);
    }
    if (['aceptado', 'listo', 'entregado'].includes(d.estado) && !d.cobrado) {
      const btn = document.createElement('button'); btn.type = 'button'; btn.className = d.estado === 'aceptado' ? 'pt-accion' : 'pt-accion marca'; btn.textContent = 'Cobrado';
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        const r = await accion('caja_pedido_cobrar', { p_pedido: d.id });
        if (r && r.visita && r.visita.ok) toast(r.visita.monedas ? `Cobrado · +${r.visita.monedas} monedas al cliente` : 'Cobrado · visita sumada');
        else if (r && r.ok) toast('Cobrado');
        pintar();
      });
      acc.append(btn);
    }
    if (acc.children.length) el.append(acc);
    if (['nuevo', 'aceptado', 'listo'].includes(d.estado)) {
      const x = document.createElement('button'); x.type = 'button'; x.className = 'pt-link'; x.textContent = 'Cancelar pedido';
      x.addEventListener('click', () => {
        // Confirmación dentro de la tarjeta (sin ventanas del navegador): motivo opcional y "Sí, cancelar"
        x.hidden = true;
        const caja = document.createElement('div'); caja.className = 'pt-pedido-cancelar';
        const inp = document.createElement('input'); inp.maxLength = 80; inp.placeholder = 'Motivo (opcional): se acabó, mesa equivocada…';
        const si = document.createElement('button'); si.type = 'button'; si.className = 'pt-accion'; si.textContent = 'Sí, cancelar';
        const no = document.createElement('button'); no.type = 'button'; no.className = 'pt-link'; no.textContent = 'No';
        si.addEventListener('click', async () => { si.disabled = true; await accion('caja_pedido_estado', { p_pedido: d.id, p_estado: 'cancelado', p_motivo: inp.value.trim() }); pintar(); });
        no.addEventListener('click', () => { caja.remove(); x.hidden = false; });
        caja.append(inp, si);
        // Pedido de broma: cancelar y bloquear ese celular por hoy (cancela también sus otros pedidos sin aceptar)
        if (d.bloqueable) {
          const bl = document.createElement('button'); bl.type = 'button'; bl.className = 'pt-accion pt-bloquear'; bl.textContent = 'Cancelar y bloquear este celular (hoy)';
          bl.addEventListener('click', async () => {
            bl.disabled = true;
            const r = await accion('caja_pedido_bloquear', { p_pedido: d.id });
            if (r && r.ok) toast(r.cancelados > 1 ? `Celular bloqueado por hoy · ${r.cancelados} pedidos cancelados` : 'Celular bloqueado por hoy');
            pintar();
          });
          caja.append(bl);
        }
        caja.append(no); el.append(caja); inp.focus();
      });
      el.append(x);
    }
    return el;
  }

  // "Cobrar mesa": todos los pedidos por cobrar de esa mesa de un toque (cada uno suma las monedas de su cliente del club)
  async function cobrarMesa(mesa, pedidos, btn) {
    btn.disabled = true;
    let monedas = 0, n = 0;
    for (const d of pedidos) {
      const r = await accion('caja_pedido_cobrar', { p_pedido: d.id });
      if (r && r.ok) { n++; if (r.visita && r.visita.monedas) monedas += r.visita.monedas; }
    }
    toast(`${mesa}: ${n} ${n === 1 ? 'pedido cobrado' : 'pedidos cobrados'}${monedas ? ` · +${monedas} monedas del club` : ''}`);
    pintar();
  }

  let ocupado = false;
  async function pintar() {
    if (ocupado) return;
    ocupado = true;
    const r = await rpc('caja_pedidos', { p_sesion: sesion() }).catch(() => null);
    ocupado = false;
    if (!r || r.error) { if (!raiz.hidden) lista.textContent = r && r.error === 'sesion' ? 'Entra con el PIN para ver los pedidos.' : 'Sin señal: se vuelve a intentar solo.'; return; }
    const nuevos = r.pedidos.filter((d) => d.estado === 'nuevo');
    insignia.hidden = !nuevos.length;
    insignia.textContent = nuevos.length;
    const llegaron = nuevos.filter((d) => !vistos.has(d.id));
    nuevos.forEach((d) => vistos.add(d.id));
    if (llegaron.length && !primera) { avisar(); ultimoAviso = Date.now(); toast(llegaron.length === 1 ? `Pedido nuevo: ${llegaron[0].mesa}` : `${llegaron.length} pedidos nuevos`); }
    // Si alguno lleva más de un minuto sin aceptar, vuelve a sonar cada 30 s (la cajera puede estar atendiendo a alguien)
    const olvidados = nuevos.filter((d) => d.minutos >= 1);
    if (olvidados.length && !primera && Date.now() - ultimoAviso > 30000) { avisar(); ultimoAviso = Date.now(); toast(olvidados.length === 1 ? `${olvidados[0].mesa} espera que aceptes su pedido` : `${olvidados.length} pedidos esperan que los aceptes`); }
    primera = false;
    if (raiz.hidden) return;
    // No repintar mientras escriben el motivo de una cancelación
    if (lista.querySelector('.pt-pedido-cancelar input:focus')) return;
    lista.textContent = '';
    if (r.hoy) {
      const res = document.createElement('p'); res.className = 'pt-pedidos-hoy';
      res.textContent = `Hoy: ${r.hoy.pedidos} ${r.hoy.pedidos === 1 ? 'pedido' : 'pedidos'} · ${pesos(r.hoy.cobrado)} cobrados`;
      lista.append(res);
    }
    const vivos = r.pedidos.filter((d) => !cerrado(d));
    if (!vivos.length) {
      const v = document.createElement('p'); v.className = 'pt-vacio';
      const b = document.createElement('b'); b.textContent = 'No hay pedidos pendientes';
      v.append(b, 'Cuando una mesa pida desde la carta, aparece aquí y suena.'); lista.append(v);
    }
    // Agrupados por mesa, en el orden en que llegaron (los nuevos primero, como los trae la caja)
    const mesas = new Map();
    for (const d of vivos) { if (!mesas.has(d.mesa)) mesas.set(d.mesa, []); mesas.get(d.mesa).push(d); }
    for (const [mesa, ds] of mesas) {
      const grupo = document.createElement('section'); grupo.className = 'pt-mesa-grupo';
      const cab = document.createElement('div'); cab.className = 'pt-mesa-cab';
      const b = document.createElement('b'); b.textContent = mesa;
      const porCobrar = ds.filter(cobrable);
      const tot = porCobrar.reduce((t, d) => t + d.total, 0);
      const sm = document.createElement('small');
      sm.textContent = [ds.length === 1 ? '1 pedido' : `${ds.length} pedidos`, porCobrar.length ? `${pesos(tot)} por cobrar` : ''].filter(Boolean).join(' · ');
      cab.append(b, sm);
      if (porCobrar.length > 1) {
        const cm = document.createElement('button'); cm.type = 'button'; cm.className = 'pt-accion marca pt-cobrar-mesa';
        cm.textContent = `Cobrar mesa · ${pesos(tot)}`;
        cm.addEventListener('click', () => cobrarMesa(mesa, porCobrar, cm));
        cab.append(cm);
      }
      grupo.append(cab);
      for (const d of ds) grupo.append(tarjeta(d, true));
      lista.append(grupo);
    }
    // Lo terminado hace poco, plegado (por si se equivocaron y quieren revisar)
    const hechos = r.pedidos.filter(cerrado);
    if (hechos.length) {
      const det = document.createElement('details'); det.className = 'pt-pedidos-hechos';
      const su = document.createElement('summary'); su.textContent = `Terminados hace poco (${hechos.length})`;
      det.append(su);
      for (const d of hechos) det.append(tarjeta(d));
      lista.append(det);
    }
  }
  document.getElementById('pedidos-btn').addEventListener('click', () => { h.abrir(); pintar(); });
  pintar();
  setInterval(() => { if (!document.hidden && sesion()) pintar(); }, 6000);
}
