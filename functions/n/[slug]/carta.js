// /n/<slug>/carta → la carta del negocio (SSR: se ve completa sin esperar JS). Estilo carta impresa:
// categorías numeradas, el plato estrella con foto grande, los demás con foto redonda y "nombre ······ precio".
// public/assets/carta.js agrega pestañas que siguen el scroll, la hoja de detalle y "Elige por mí".
import { rpc, esc, html, redirigir, paginaError, fotoSegura, modeloSeguro } from '../../../lib/util.js';
import { paquete } from '../../../lib/sectores.js';
import { inicioPagina, firma, icono, fondoVivo } from '../../../lib/portal.js';

const pesos = (n) => '$' + new Intl.NumberFormat('es-CO').format(n || 0);
// Sello "3D" en los platos que se pueden ver en 3D (y en tu mesa)
const sello3d = (p) => (modeloSeguro(p.modelo_url) ? '<span class="pt-sello3d">3D</span>' : '');
const mayuscula = (s) => String(s || '').charAt(0).toUpperCase() + String(s || '').slice(1);

function estrella(p) {
  const foto = fotoSegura(p.foto_url);
  return `<button type="button" class="pt-prod pt-estrella pt-revela${p.agotado ? ' agotado' : ''}" data-id="${esc(p.id)}">${sello3d(p)}
    ${foto ? `<img src="${esc(foto)}" alt="${esc(p.nombre)}" width="600" height="375" loading="lazy" decoding="async">` : '<span class="pt-sin-foto"></span>'}
    <div class="pt-tx"><span class="pt-sello">La de la casa</span><b>${esc(p.nombre)}</b>
    ${p.agotado ? '<span class="pt-agotado">Agotado hoy</span>' : p.descripcion ? `<small>${esc(p.descripcion)}</small>` : ''}
    <span class="pt-precio">${p.precio > 0 ? pesos(p.precio) : ''}</span></div></button>`;
}

function plato(p) {
  const foto = fotoSegura(p.foto_url);
  return `<button type="button" class="pt-prod pt-revela${p.agotado ? ' agotado' : ''}" data-id="${esc(p.id)}">${sello3d(p)}
    ${foto ? `<img class="pt-foto" src="${esc(foto)}" alt="" width="84" height="84" loading="lazy" decoding="async">` : '<span class="pt-foto"></span>'}
    <div class="pt-tx"><div class="pt-linea"><b>${esc(p.nombre)}</b><i></i><span class="pt-precio">${p.precio > 0 ? pesos(p.precio) : ''}</span></div>
    ${p.agotado ? '<span class="pt-agotado">Agotado hoy</span>' : p.descripcion ? `<small>${esc(p.descripcion)}</small>` : ''}</div></button>`;
}

export async function onRequestGet({ params, request, env }) {
  const url = new URL(request.url);
  const slug = String(params.slug || '').toLowerCase();
  const t = (url.searchParams.get('t') || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 16);
  let n, c, pop;
  try {
    [n, c, pop] = await Promise.all([rpc(env, 'negocio_publico', { p_slug: slug }), rpc(env, 'carta_publica', { p_slug: slug }),
      rpc(env, 'carta_populares', { p_slug: slug })]);
  } catch (e) {
    console.error(e);
    return paginaError(env);
  }
  if (!n) return redirigir(new URL('/inactivo', url).href);
  const secciones = [...((c && c.categorias) || [])];
  if (c && c.otros && c.otros.length) secciones.push({ id: 'otros', nombre: 'Otros', productos: c.otros });
  if (!secciones.length) return redirigir(new URL(`/n/${encodeURIComponent(n.slug)}`, url).href);

  const titulo = mayuscula(paquete(n.sector).palabras.catalogo);
  // Pedidos desde la mesa (02/12/2026, provisional hasta Tino Restaurante): servicio contratado + paquete del sector;
  // solo se pide con la mesa del punto (?t=). Sin mesa, un aviso de cómo pedir.
  const pz = paquete(n.sector).pedidos;
  const conPedidos = !!(pz && n.servicios && n.servicios.pedidos);
  const pedir = conPedidos && t;
  const todos = secciones.flatMap((s) => s.productos.map((p) => ({ ...p, seccion: s.id })));
  // "Elige por mí" pregunta primero qué se le antoja (Jacobo, 27/11/2026: a quien va a desayunar no se le sugiere un plato
  // fuerte). Las opciones son las secciones de la carta que tienen algo disponible con precio, más "Sorpréndeme".
  const antojos = secciones.filter((s) => s.productos.some((p) => !p.agotado && p.precio > 0));
  // Datos para la hoja y "Elige por mí" (JSON seguro dentro de <script>)
  const datos = JSON.stringify(todos.map((p) => ({ ...p, foto_url: fotoSegura(p.foto_url), modelo_url: modeloSeguro(p.modelo_url) }))).replace(/</g, '\\u003c');
  // En cada categoría, el primer plato destacado (y disponible) va con foto grande
  const cuerpo = (s) => {
    const i = s.productos.findIndex((p) => p.destacado && !p.agotado);
    return s.productos.map((p, k) => (k === i ? estrella(p) : plato(p))).join('');
  };

  // "Lo más pedido": carrusel con fotos grandes (solo si hay al menos 2 con foto)
  const populares = (pop || []).filter((p) => fotoSegura(p.foto_url));
  const carrusel = populares.length >= 2 ? `<section class="pt-populares pt-entra" aria-label="Los favoritos">
    <h2 class="pt-versalitas">Los favoritos</h2>
    <div class="pt-carrusel">${populares.map((p) => `<button type="button" class="pt-pop" data-id="${esc(p.id)}">
      <img src="${esc(fotoSegura(p.foto_url))}" alt="" width="300" height="300" decoding="async"><b>${esc(p.nombre)}</b><span class="pt-precio">${p.precio > 0 ? pesos(p.precio) : ''}</span></button>`).join('')}</div>
  </section>` : '';

  return html(`${inicioPagina(n, { titulo: `${titulo} · ${n.nombre}`, extraHead: '<script src="/api/config"></script>' })}
${fondoVivo(n.sector, n.tema)}
<main class="pt-pagina" id="carta" data-slug="${esc(n.slug)}" data-tag="${esc(t)}">
  <header class="pt-carta-cabeza pt-entra">
    <a class="pt-volver" href="/n/${encodeURIComponent(n.slug)}${t ? `?t=${esc(t)}` : ''}" aria-label="Volver">${icono('volver')}</a>
    <span class="pt-versalitas">${esc(n.nombre)}</span>
    <h1>${esc(titulo)}</h1>
    <div class="pt-filete" aria-hidden="true"><i></i></div>
    <button type="button" class="pt-elige" id="elige"${paquete(n.sector).elige_por_mi === false ? ' hidden' : ''}>${icono('dado')}Elige por mí</button>
    <label class="pt-buscar">${icono('buscar')}<input id="buscar" type="search" placeholder="Busca un ${esc(paquete(n.sector).palabras.item)}" aria-label="Busca un ${esc(paquete(n.sector).palabras.item)}" autocomplete="off"></label>
  </header>
  <div class="pt-vacio" id="sin-resultados" hidden><b>No encontramos ese plato</b>Prueba con otra palabra.</div>
  ${carrusel}
  ${secciones.length > 1 ? `<div class="pt-fija"><nav class="pt-pestanas" role="tablist">${secciones.map((s, i) =>
    `<button type="button" role="tab" data-cat="${esc(s.id)}" aria-selected="${i === 0}">${esc(s.nombre)}</button>`).join('')}</nav></div>` : ''}
  ${secciones.map((s, i) => `<section class="pt-seccion" id="cat-${esc(s.id)}" data-cat="${esc(s.id)}">
    <h2 class="pt-categoria"><small>${String(i + 1).padStart(2, '0')}</small>${esc(s.nombre)}</h2>${cuerpo(s)}</section>`).join('')}

  <div class="pt-fondo" hidden></div>
  <div class="pt-hoja" id="hoja-detalle" role="dialog" aria-label="Detalle" hidden>
    <button type="button" class="pt-hoja-x" data-cerrar aria-label="Cerrar"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg></button>
    <div class="pt-vista" id="d-vista">
      <img class="pt-foto-grande" id="d-foto" alt="" hidden>
      <div class="pt-3d" id="d-3d" hidden></div>
    </div>
    <h2 id="d-nombre"></h2>
    <span class="pt-precio" id="d-precio"></span>
    <span class="pt-agotado" id="d-agotado" hidden>Agotado hoy</span>
    <p id="d-desc"></p>
    ${pedir ? `<div class="pt-agregar" id="d-agregar" hidden>
      <div class="pt-cant grande"><button type="button" id="d-menos" aria-label="Uno menos">−</button><span id="d-cant" aria-live="polite">1</span><button type="button" id="d-mas" aria-label="Uno más">+</button></div>
      <input id="d-nota" maxlength="60" placeholder="Nota (opcional): sin cebolla…" aria-label="Nota para este plato">
      <button type="button" class="pt-accion marca" id="d-agregar-btn">${esc(pz.agregar)}</button>
    </div>` : ''}
    <button type="button" class="pt-link" data-cerrar>Cerrar</button>
  </div>

  <div class="pt-fondo" hidden></div>
  <div class="pt-hoja" id="hoja-elige" role="dialog" aria-label="Elige por mí" hidden>
    <div class="pt-elige-cabeza"><h2 id="e-titulo">¿Qué se te antoja?</h2>
      <button type="button" class="pt-sonido" id="e-sonido" aria-pressed="true">${icono('sonido')}<span>Con sonido</span></button></div>
    <div class="pt-antojos" id="e-pregunta">${antojos.map((s) => `<button type="button" class="pt-antojo" data-seccion="${esc(s.id)}">${esc(s.nombre)}</button>`).join('')}<button type="button" class="pt-antojo sorpresa" data-seccion="sorpresa">Sorpréndeme</button></div>
    <div id="giro" hidden>
      <div class="pt-maquina" id="maquina">
        <div class="pt-marquesina" aria-hidden="true">La suerte de la casa</div>
        <div class="pt-luces" aria-hidden="true"><i style="--k:0"></i><i style="--k:1"></i><i style="--k:2"></i><i style="--k:3"></i><i style="--k:4"></i><i style="--k:5"></i><i style="--k:6"></i><i style="--k:7"></i><i style="--k:8"></i><i style="--k:9"></i><i style="--k:10"></i></div>
        <div class="pt-gabinete">
          <span class="pt-flecha" aria-hidden="true"></span><span class="pt-flecha der" aria-hidden="true"></span>
          <div class="pt-ruleta"><div class="pt-rollo" id="rollo"></div><div class="pt-ventana" aria-hidden="true"></div></div>
          <div class="pt-estampa" aria-hidden="true">Para ti</div>
        </div>
        <div class="pt-luces abajo" aria-hidden="true"><i style="--k:0"></i><i style="--k:1"></i><i style="--k:2"></i><i style="--k:3"></i><i style="--k:4"></i><i style="--k:5"></i><i style="--k:6"></i><i style="--k:7"></i><i style="--k:8"></i><i style="--k:9"></i><i style="--k:10"></i></div>
        <div class="pt-bandeja" aria-hidden="true"><span>1 giro · gratis</span><i></i><span>Solo sugiere</span></div>
        <button type="button" class="pt-palanca" id="palanca" aria-label="Bajar la palanca para girar"><span class="pt-palanca-base"></span><i></i><s></s><b></b></button><span class="pt-palanca-pista" aria-hidden="true">Baja la palanca</span>
        <div class="pt-confeti" id="confeti" aria-hidden="true"></div>
      </div>
      <button type="button" class="pt-link" id="g-girar" hidden>o toca aquí para girar</button>
      <div class="pt-resultado" id="g-resultado" hidden>
        <span class="pt-precio" id="g-precio"></span>
        <button type="button" class="pt-ver-plato" id="g-ver">Ver el plato ›</button>
        <p class="pt-frase" id="g-frase" hidden></p>
      </div>
      <div class="pt-dos" id="g-acciones" hidden>
        <button type="button" class="pt-accion marca" id="lo-pido">Lo pido</button>
        <button type="button" class="pt-accion" id="otra-vez">Otra vez</button>
      </div>
      <button type="button" class="pt-link" id="g-cambiar" hidden>Se me antoja otra cosa</button>
    </div>
    <div class="pt-vacio" id="g-vacio" hidden><b>Hoy no hay platos disponibles</b>Vuelve a intentarlo más tarde.</div>
    <button type="button" class="pt-link" data-cerrar>Cerrar</button>
  </div>
  ${pedir ? `<div id="pedido-zona">
    <a class="pt-pedido-ver" id="pedido-ver" href="#" hidden>${icono('reloj')}Ver cómo va mi pedido</a>
    <button type="button" class="pt-pedido-barra" id="pedido-barra" hidden><span><b>Tu pedido</b><small id="pb-cant"></small></span><strong id="pb-total"></strong></button>
    <div class="pt-fondo" hidden></div>
    <div class="pt-hoja" id="hoja-pedido" role="dialog" aria-labelledby="ph-tit" hidden>
      <h2 id="ph-tit">Tu pedido</h2>
      <ul class="pt-pedido-lista" id="ph-lista"></ul>
      <label class="pt-campo"><span>Nota para la cocina (opcional)</span><input id="ph-nota" maxlength="140" placeholder="Ej.: traer todo junto"></label>
      <div class="pt-pedido-total"><span>Total aproximado</span><b id="ph-total"></b></div>
      <p class="pt-error" id="ph-error" role="alert" hidden></p>
      <button type="button" class="pt-accion marca" id="ph-enviar">Enviar pedido</button>
      <p class="pt-frase pt-pedido-paga">${esc(pz.paga)}</p>
      <button type="button" class="pt-link" data-cerrar>Seguir viendo la carta</button>
    </div>
    <div class="pt-toast" id="toast-pedido" role="status"></div>
  </div>` : conPedidos ? `<p class="pt-pedido-sinmesa">${esc(pz.sin_mesa)}</p>` : ''}
  <script type="application/json" id="datos-carta">${datos}</script>
  ${firma(n.slug)}
</main>
<script type="module" src="/assets/carta.js"></script>
${pedir ? '<script type="module" src="/assets/pedido-carta.js"></script>' : ''}
</body></html>`);
}
