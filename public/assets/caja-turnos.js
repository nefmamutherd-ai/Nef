// Caja › "Turnos de hoy" (barberías y lavaderos, 28/11/2026): la lista de turnos del día y un botón por turno para
// pasarlo a la siguiente etapa o terminarlo. Usa la sesión de la caja (PIN) que guarda caja.js.
import { rpc, hoja } from '/assets/nef-rpc.js';

const raiz = document.getElementById('hoja-turnos');
if (raiz) {
  const ETAPAS = JSON.parse(raiz.dataset.etapas || '[]');
  const slug = document.getElementById('caja').dataset.slug;
  const h = hoja(raiz);
  const lista = document.getElementById('lista-turnos');
  const sesion = () => { try { return (JSON.parse(localStorage.getItem('nef_caja_' + slug) || 'null') || {}).sesion; } catch (e) { return null; } };

  async function pintar() {
    const r = await rpc('caja_turnos', { p_sesion: sesion() }).catch(() => null);
    if (!r || r.error) { lista.textContent = 'Entra con el PIN para ver los turnos.'; return; }
    lista.textContent = '';
    if (!r.turnos.length) {
      const v = document.createElement('p'); v.className = 'pt-vacio';
      const b = document.createElement('b'); b.textContent = 'Aún no hay turnos hoy';
      v.append(b, 'Cuando un cliente tome turno, aparece aquí.'); lista.append(v); return;
    }
    for (const t of r.turnos) {
      const fila = document.createElement('div'); fila.className = 'pt-turno-fila' + (t.terminado ? ' fin' : '');
      const tx = document.createElement('div');
      const b = document.createElement('b'); b.textContent = '#' + t.numero + (t.nombre ? ' · ' + t.nombre : '');
      const sm = document.createElement('small'); sm.textContent = [t.detalle, t.terminado ? 'Terminado' : ETAPAS[t.etapa], t.club ? 'Club ✓' : ''].filter(Boolean).join(' · ');
      tx.append(b, sm); fila.append(tx);
      if (!t.terminado) {
        const ult = t.etapa >= ETAPAS.length - 1;
        const btn = document.createElement('button'); btn.type = 'button'; btn.className = 'pt-accion marca';
        btn.textContent = ult ? 'Terminar' : 'Pasar a: ' + ETAPAS[t.etapa + 1];
        btn.addEventListener('click', async () => {
          btn.disabled = true;
          const r = await rpc('caja_turno_etapa', { p_sesion: sesion(), p_turno: t.id, p_etapa: ult ? t.etapa : t.etapa + 1, p_terminado: ult }).catch(() => null);
          // Con tarjeta del club, terminar suma su visita: se avisa en la caja
          const toast = document.getElementById('toast');
          if (ult && r && r.visita && toast) { toast.textContent = r.visita.monedas ? `Visita sumada: +${r.visita.monedas} monedas` : 'Turno terminado'; toast.classList.add('visible'); setTimeout(() => toast.classList.remove('visible'), 2600); }
          pintar();
        });
        fila.append(btn);
      }
      lista.append(fila);
    }
  }
  document.getElementById('turnos-btn').addEventListener('click', () => { h.abrir(); pintar(); });
  setInterval(() => { if (!raiz.hidden) pintar(); }, 10000);
}
