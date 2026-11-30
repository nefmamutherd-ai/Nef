// /tarjeta → "Tu tarjeta Nef" (30/11/2026): una tarjeta personalizable con el nombre del cliente y TODOS sus negocios Nef
// de este celular, cada uno con sus monedas (no se mezclan). Solo muestra las tarjetas guardadas en este celular: no se
// busca a nadie por su número (eso dejaría ver dónde compra otra persona). public/assets/tarjeta-nef.js hace el resto.
import { html } from '../lib/util.js';
import { inicioPagina, firma } from '../lib/portal.js';

const ESTILOS = [['mandarina', 'Mandarina'], ['noche', 'Noche'], ['salvia', 'Salvia'], ['oceano', 'Océano'], ['papel', 'Papel']];

export async function onRequestGet() {
  const n = { nombre: 'Tu tarjeta Nef', slug: 'tarjeta-nef', tema: 'limpio', sector: 'cafe' };
  return html(`${inicioPagina(n, { titulo: 'Tu tarjeta Nef', extraHead: '<meta name="robots" content="noindex"><script src="/api/config"></script>' })}
<main class="pt-pagina tn-pagina" id="tarjeta-nef">
  <h1 class="tn-titulo">Tu tarjeta Nef</h1>
  <div class="tn-tarjeta" id="tn-tarjeta" data-estilo="mandarina">
    <div class="tn-trama" aria-hidden="true"></div>
    <img class="tn-logo" src="/assets/marca/logo-nef-sobre-oscuro.svg" alt="nef" width="84" height="31">
    <svg class="tn-chip" viewBox="0 0 50 38" aria-hidden="true"><defs><linearGradient id="tn-oro" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F6E3A8"/><stop offset=".45" stop-color="#D8B465"/><stop offset="1" stop-color="#A9823A"/></linearGradient></defs><rect x="1" y="1" width="48" height="36" rx="6" fill="url(#tn-oro)" stroke="#8C6A2B" stroke-width=".8"/><path d="M1 13h15m18 0h15M1 25h15m18 0h15M16 1v11.5a6 6 0 0 0 0 13V37M34 1v11.5a6 6 0 0 1 0 13V37M16 12.5h18M16 25.5h18" fill="none" stroke="#8C6A2B" stroke-width=".9"/></svg>
    <svg class="tn-nfc" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5a9 9 0 0 1 0 13M11.5 3.5a12.5 12.5 0 0 1 0 17M4.5 8a5 5 0 0 1 0 8" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>
    <b class="tn-nombre" id="tn-nombre">Tu nombre</b>
    <div class="tn-pie"><small class="tn-resumen" id="tn-resumen">Únete al club de un negocio Nef</small><small class="tn-desde">Socio desde <b>2026</b></small></div>
  </div>
  <div class="tn-estilos" role="radiogroup" aria-label="Estilo de tu tarjeta">
    ${ESTILOS.map(([k, t]) => `<button type="button" role="radio" class="tn-estilo" data-estilo="${k}" aria-label="${t}" aria-checked="false"><i></i></button>`).join('')}
  </div>
  <section class="tn-explorador" id="tn-explorador" hidden>
    <div class="tn-exp-cab"><b id="tn-exp-tit">Explorador Nef</b><span id="tn-exp-cuenta"></span></div>
    <div class="tn-exp-pasos" aria-hidden="true"><i></i><i></i><i></i></div>
    <p id="tn-exp-tx">Visita 3 negocios Nef al menos 3 veces cada uno y ganas un bono de monedas en cada uno.</p>
  </section>
  <h2 class="pt-versalitas tn-sub">Tus negocios</h2>
  <div class="tn-negocios" id="tn-negocios" aria-busy="true"></div>
  <div class="tn-vacio" id="tn-vacio" hidden>
    <b>Aún no hay tarjetas en este celular</b>
    <p>Acerca tu celular al punto de un negocio Nef (o escanea su QR) y únete a su club. Si ya eras del club, entra con tu nombre y tu número y la recuperas.</p>
  </div>
  <p class="tn-nota">Cada negocio tiene sus propias monedas y sus propios premios. Tu perfil (nombre, correo y cumpleaños) te sirve en todos.</p>
  ${firma()}
</main>
<script type="module" src="/assets/tarjeta-nef.js"></script>
</body></html>`);
}
