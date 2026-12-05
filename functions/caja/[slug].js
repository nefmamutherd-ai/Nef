// /caja/<slug> → caja del negocio (PIN → sesión de 12 h → buscar cliente → Sumar / Canjear).
// SSR mínimo con el tema del negocio; public/assets/caja.js hace el resto (también sin conexión).
import { rpc, esc, html, redirigir, paginaError } from '../../lib/util.js';
import { inicioPagina, icono } from '../../lib/portal.js';
import { paquete } from '../../lib/sectores.js';

export async function onRequestGet({ params, request, env }) {
  const url = new URL(request.url);
  const slug = String(params.slug || '').toLowerCase();
  let n;
  try {
    n = await rpc(env, 'negocio_publico', { p_slug: slug });
  } catch (e) {
    console.error(e);
    return paginaError(env);
  }
  if (!n) return redirigir(new URL('/inactivo', url).href);
  const nombre = esc(n.nombre);
  // Turnos en vivo (barberías y lavaderos, 28/11/2026): el empleado pasa cada turno a la siguiente etapa (caja-turnos.js)
  const tz = paquete(n.sector).turnos;
  // Pedidos desde la mesa (02/12/2026, provisional hasta Tino Restaurante): la caja los recibe, acepta y marca cobrados
  const conPedidos = !!(paquete(n.sector).pedidos && n.servicios && n.servicios.pedidos);
  const pedidos = conPedidos ? `<div class="pt-fondo" hidden></div>
  <div class="pt-hoja" id="hoja-pedidos" role="dialog" aria-label="Pedidos de las mesas" hidden>
    <h2>Pedidos de las mesas</h2>
    <p class="pt-ayuda-caja">Acepta cada pedido antes de pasarlo a cocina. Se cobra en tu caja de siempre; "Cobrado" suma las monedas si es del club.</p>
    <div id="lista-pedidos"></div>
    <button type="button" class="pt-link" data-cerrar>Cerrar</button>
  </div>
  <script type="module" src="/assets/caja-pedidos.js"></script>` : '';
  const turnos = tz ? `<div class="pt-fondo" hidden></div>
  <div class="pt-hoja" id="hoja-turnos" role="dialog" aria-label="Turnos de hoy" data-etapas="${esc(JSON.stringify(tz.etapas))}" hidden>
    <h2>Turnos de hoy</h2>
    <div id="lista-turnos"></div>
    <button type="button" class="pt-link" data-cerrar>Cerrar</button>
  </div>
  <script type="module" src="/assets/caja-turnos.js"></script>` : '';

  return html(`${inicioPagina(n, { titulo: `Caja · ${n.nombre}`, extraHead: '<meta name="robots" content="noindex"><script src="/api/config"></script><script src="/assets/qrcode.js"></script>' })}
<main class="pt-pagina" id="caja" data-slug="${esc(n.slug)}">
  <div class="pt-sin-conexion" id="sin-conexion" hidden></div>

  <section id="pantalla-pin" hidden>
    <div class="pt-caja-titulo"><small>Caja · ${nombre}</small><h1>PIN de la caja</h1></div>
    <form class="pt-form" id="form-pin" novalidate>
      <div class="pt-campo"><label for="pin">Escribe el PIN</label>
        <input id="pin" type="password" inputmode="numeric" autocomplete="off" pattern="[0-9]*" minlength="4" maxlength="6" required></div>
      <div class="pt-aviso alerta" id="pin-error" hidden></div>
      <button type="submit" class="pt-accion">Entrar</button>
    </form>
  </section>

  <section id="pantalla-buscar" hidden>
    <div class="pt-caja-titulo"><small>Caja · ${nombre}</small><h1>¿Cuál es tu número?</h1></div>
    <form id="form-buscar" novalidate>
      <label class="pt-caja-numero">${icono('buscar')}
        <input id="dato" type="tel" inputmode="tel" autocomplete="off" placeholder="300 123 4567" aria-label="Celular del cliente">
      </label>
    </form>
    <div id="escanear-bloque" hidden>
      <div class="pt-o">o</div>
      <button type="button" class="pt-escanear" id="escanear">${icono('qr')}Escanear su código</button>
    </div>
    <button type="button" class="pt-escanear" id="cobrar-qr" hidden>${icono('qr')}Cobrar con QR</button>
    ${tz ? `<button type="button" class="pt-escanear pt-turnos-btn" id="turnos-btn">${icono('reloj')}Turnos de hoy</button>` : ''}
    ${conPedidos ? `<button type="button" class="pt-escanear pt-pedidos-btn" id="pedidos-btn">${icono('carta')}Pedidos de las mesas<b class="pt-insignia" id="pedidos-nuevos" hidden></b></button>` : ''}
    <button type="button" class="pt-escanear" id="modo-rapido">${icono('racha')}Modo rápido (hora pico)</button>
    <div class="pt-vacio" id="buscar-vacio" hidden></div>

    <div class="pt-cliente" id="ficha" hidden>
      <b id="f-nombre"></b>
      <div class="pt-mon" id="f-mon"><data id="f-saldo">0</data> <span id="f-plural"></span></div>
      <span class="pt-aviso" id="f-aviso" hidden></span>
      <div class="pt-campo" id="f-valor-campo" hidden><label for="f-valor">Valor de la compra</label>
        <input id="f-valor" type="text" inputmode="numeric" autocomplete="off" placeholder="$ 0"></div>
      <div class="pt-dos">
        <button type="button" class="pt-sumar" id="sumar">+ Sumar</button>
        <button type="button" class="pt-canjear" id="canjear">Canjear</button>
      </div>
      <button type="button" class="pt-link" id="recuperar">Recuperar su tarjeta en su celular</button>
    </div>
    <button type="button" class="pt-link" id="salir">Cerrar la caja</button>
  </section>

  <div class="pt-fondo" hidden></div>
  <div class="pt-hoja" id="hoja-recuperar" role="dialog" aria-labelledby="recuperar-tit" hidden>
    <h2 id="recuperar-tit">Que lo escanee con su celular</h2>
    <div class="pt-qr" id="recuperar-codigo"></div>
    <p class="pt-ayuda-caja">Con la cámara de su celular le aparece su tarjeta con todas sus ${esc(n.moneda_plural || 'monedas')}. Muéstralo solo a la persona dueña de la tarjeta.</p>
    <button type="button" class="pt-link" data-cerrar>Cerrar</button>
  </div>
  <div class="pt-fondo" hidden></div>
  <div class="pt-hoja" id="hoja-canje" role="dialog" aria-label="Canjear" hidden>
    <h2>Canjear</h2>
    <div id="lista-canje"></div>
    <button type="button" class="pt-accion" id="confirmar-canje" hidden></button>
    <button type="button" class="pt-link" data-cerrar>Cancelar</button>
  </div>
  <div class="pt-fondo" hidden></div>
  <div class="pt-hoja" id="hoja-escaner" role="dialog" aria-label="Escanear" hidden>
    <h2>Escanear su código</h2>
    <video id="video" playsinline muted class="pt-foto-grande"></video>
    <button type="button" class="pt-link" data-cerrar>Cancelar</button>
  </div>
  <div class="pt-fondo" hidden></div>
  <div class="pt-hoja" id="hoja-compra" role="dialog" aria-label="Cobrar con QR" hidden>
    <div id="compra-elegir">
      <h2>¿Qué compró?</h2>
      <p class="pt-ayuda-caja">Toca cada producto (otra vez para sumar uno más). El cliente escanea el QR y gana sus ${esc(n.moneda_plural || 'monedas')}.</p>
      <div class="pt-compra-lista" id="compra-lista"></div>
      <div class="pt-compra-total"><span>Total</span><b id="compra-total">$ 0</b></div>
      <button type="button" class="pt-accion" id="compra-generar" disabled>Generar QR</button>
      <button type="button" class="pt-link" id="compra-limpiar">Empezar de nuevo</button>
    </div>
    <div id="compra-qr" hidden>
      <h2 id="compra-titulo">Que lo escanee con su celular</h2>
      <div class="pt-qr" id="compra-codigo"></div>
      <p class="pt-compra-resumen" id="compra-resumen"></p>
      <p class="pt-ayuda-caja" id="compra-vence"></p>
      <button type="button" class="pt-accion" id="compra-otra" hidden>Nueva compra</button>
    </div>
    <button type="button" class="pt-link" data-cerrar>Cerrar</button>
  </div>
  <div class="pt-fondo" hidden></div>
  <div class="pt-hoja" id="hoja-rapido" role="dialog" aria-label="Modo rápido" hidden>
    <h2>Que lo escanee con su celular</h2>
    <div class="pt-qr pt-qr-rapido" id="rapido-codigo"></div>
    <p class="pt-compra-resumen" id="rapido-resumen"></p>
    <p class="pt-ayuda-caja">El código cambia cada 30 segundos. Cada cliente suma una vez y vuelve a sumar en su próxima visita.</p>
    <button type="button" class="pt-link" data-cerrar>Cerrar</button>
  </div>
  ${turnos}
  ${pedidos}
  <div class="pt-toast" id="toast" role="status"></div>
</main>
<script type="module" src="/assets/caja.js"></script>
</body></html>`);
}
