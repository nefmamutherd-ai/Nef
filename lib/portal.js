// Piezas compartidas de las páginas de los portales (portal, club, datos, caja). SSR en las Functions.
import { esc, colorSeguro } from './util.js';
import { paquete } from './sectores.js';

// Pieles del portal (data-tema). neon e industrial: para gimnasios (27/11/2026)
export const TEMAS = ['calido', 'limpio', 'noche', 'energia', 'neon', 'industrial', 'trattoria', 'barberia', 'lavadero', 'veterinaria', 'belleza', 'especialidad'];
const COLOR_POR_DEFECTO = '#1f1f1f'; // el negocio no eligió color: se usa el acento del tema del sector

// Texto blanco o negro según qué tan claro sea el color de la marca
export function textoSobre(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.6 ? '#111111' : '#ffffff';
}

// <!doctype> … <body class="pt"> con el tema del sector y el color del negocio (docs/UI.md §3)
// Intro de marca (28/11/2026, Jacobo: "la animación del logo de Nef y luego el menú; que la gente vea siempre el mismo
// intro y lo asocie"): el logo completo de Nef se arma (círculo que se dibuja, el punto, las letras "nef"), la cortina
// oscura se cierra hacia el centro y el portal entra por partes. Sale en cada visita al portal de un negocio (llegue por
// chip, QR o link), una vez por visita: al moverse dentro del mismo negocio no se repite. Nunca con "reducir movimiento";
// sin JavaScript no aparece. Dura ≈ 1,7 s.
const LOGO_INTRO = `<svg class="pt-intro-logo" viewBox="0 0 341 126" width="248" height="92" aria-hidden="true"><circle class="pt-intro-aro" cx="50" cy="70" r="42.32" fill="none" stroke="#FF6B35" stroke-width="7.36"/><circle class="pt-llegada-pupila" cx="50" cy="70" r="18.86" fill="#FF6B35"/><g fill="#F5F1EA"><path class="pt-intro-letra" transform="translate(124.00 106) scale(0.13 -0.13)" d="M66 0V318V525H184L183 368H203Q216 425 240.0 463.0Q264 501 300.5 520.0Q337 539 387 539Q478 539 525.5 475.0Q573 411 573 274V0H428V258Q428 342 403.5 380.5Q379 419 332 419Q292 419 265.0 394.0Q238 369 224.5 328.5Q211 288 210 238V0Z"/><path class="pt-intro-letra" transform="translate(206.03 106) scale(0.13 -0.13)" d="M310 -14Q245 -14 194.5 4.0Q144 22 109.0 56.0Q74 90 55.5 140.0Q37 190 37 253Q37 315 54.5 367.5Q72 420 106.0 458.5Q140 497 189.0 518.0Q238 539 300 539Q360 539 407.0 519.5Q454 500 485.5 461.0Q517 422 531.5 365.5Q546 309 542 236L130 232V311L459 314L408 274Q415 327 401.0 361.0Q387 395 360.5 411.0Q334 427 302 427Q264 427 235.0 407.0Q206 387 190.0 348.5Q174 310 174 256Q174 171 211.5 131.0Q249 91 310 91Q338 91 357.5 98.5Q377 106 389.5 118.0Q402 130 409.5 145.0Q417 160 422 175L547 148Q538 111 520.5 81.5Q503 52 474.0 30.5Q445 9 404.5 -2.5Q364 -14 310 -14Z"/><path class="pt-intro-letra" transform="translate(281.56 106) scale(0.13 -0.13)" d="M106 0V336H23V442L163 436V455Q128 463 105.5 480.5Q83 498 73.0 523.0Q63 548 63 576Q63 619 85.0 650.5Q107 682 147.0 699.5Q187 717 241 717Q287 717 324.5 705.5Q362 694 385 677L376 547Q352 564 322.0 575.0Q292 586 265 586Q235 586 215.5 570.0Q196 554 196 518Q196 493 206.5 478.5Q217 464 232.5 457.5Q248 451 263 449H383V336H246V0Z"/></g></svg>`;
const llegada = (slug) => `<div class="pt-llegada" id="pt-llegada" hidden aria-hidden="true">${LOGO_INTRO}</div>
<script>(function(){try{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var k='nef_intro_${esc(slug || '')}';if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');var d=document.getElementById('pt-llegada');d.hidden=false;document.documentElement.classList.add('pt-llegando');setTimeout(function(){d.remove();},1900);setTimeout(function(){document.documentElement.classList.remove('pt-llegando');},3200);}catch(e){}})();</script>`;

export function inicioPagina(n, { titulo, extraHead = '' } = {}) {
  const pq = paquete(n && n.sector);
  // La piel del portal: la que eligió el negocio o, si no eligió, la de su sector
  const tema = TEMAS.includes(n && n.tema) ? n.tema : pq.tema;
  const color = colorSeguro(n && n.color);
  const propio = color.toLowerCase() !== COLOR_POR_DEFECTO;
  return `<!doctype html><html lang="es" data-tema="${esc(tema)}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(titulo || (n && n.nombre) || '')}</title>
<link rel="icon" href="/assets/marca/icono-app-nef.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="48x48">
${/^demo-/.test((n && n.slug) || '') ? '<meta name="robots" content="noindex">' : ''}
${propio ? `<meta name="theme-color" content="${color}">` : ''}
${pq.instalable && n && n.slug ? `<link rel="manifest" href="/n/${encodeURIComponent(n.slug)}/app.webmanifest"><link rel="apple-touch-icon" href="/assets/marca/icono-app-nef.png"><meta name="apple-mobile-web-app-title" content="${esc(n.nombre)}">` : ''}
<link rel="stylesheet" href="/assets/tokens.css"><link rel="stylesheet" href="/assets/portal.css"><script type="module" src="/assets/arrastre.js"></script>
${propio ? `<style>:root{--marca:${color};--sobre-marca:${textoSobre(color)}}</style>` : ''}
${extraHead}
</head><body class="pt">${llegada(n && n.slug)}`;
}

// Redes y contacto de Nef (19/12/2026): Instagram, WhatsApp y correo con íconos de trazo del color del texto.
// Van en las páginas de Nef y en los DEMOS; en el portal de un negocio real no (es su página, no la de Nef).
export const redesNef = () =>
  '<nav class="nef-redes" aria-label="Contacto de Nef"><a href="https://www.instagram.com/nef.oficiall/" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="3.8"/><circle cx="17.2" cy="6.8" r=".4"/></svg><span>@nef.oficiall</span></a><a class="wa" href="https://wa.me/573224731560" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5.2 19.2l1-3.3a7.6 7.6 0 1 1 2.9 2.6z"/><path d="M9.6 9.2c.2 2.3 2.2 4.3 4.6 4.8l.9-1.1 1.6.7-.4 1.4c-3.6.3-7.4-3.5-7.2-7l1.4-.4.7 1.6z"/></svg><span>322 473 1560</span></a><a href="mailto:nef.mamutherd@gmail.com"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7.5 7.5 5.5 7.5-5.5"/></svg><span>nef.mamutherd@gmail.com</span></a></nav>';

export const firma = (slug = '') => /^demo-/.test(slug)
  ? `<footer class="pt-firma con-redes"><a href="/">Hecho con <img src="/assets/marca/logo-nef-una-tinta.svg" alt="nef" width="38" height="14"></a>${redesNef()}</footer>`
  : `<footer class="pt-firma"><a href="/">Hecho con <img src="/assets/marca/logo-nef-una-tinta.svg" alt="nef" width="38" height="14"></a></footer>`;

// Íconos de trazo (docs/UI.md §5)
const ICONOS = {
  lista: '<path d="M4 5h16M4 12h16M4 19h10"/>',
  monedas: '<circle cx="12" cy="12" r="8"/>',
  regalo: '<rect x="4" y="9" width="16" height="11" rx="2"/><path d="M4 13h16M12 9v11"/><path d="M12 9C10.5 5.5 7 5 7 7.2 7 8.6 9.5 9 12 9zM12 9c1.5-3.5 5-4 5-1.8C17 8.6 14.5 9 12 9z"/>',
  estrella: '<path d="m12 4 2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.2 7 19l1.2-5.6L4 9.6 9.6 9z"/>',
  calendario: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16"/>',
  reproducir: '<path d="m8 5 11 7-11 7z"/>',
  flecha: '<path d="m9 6 6 6-6 6"/>',
  volver: '<path d="m15 6-6 6 6 6"/>',
  herramienta: '<path d="M14.5 5.5a4 4 0 0 0 4.9 4.9L11 18.8a2 2 0 0 1-2.8-2.8l8.4-8.4"/><path d="M14.5 5.5 17 3l4 4-2.5 2.5"/>',
  buscar: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4-4"/>',
  qr: '<rect x="4" y="4" width="6" height="6"/><rect x="14" y="4" width="6" height="6"/><rect x="4" y="14" width="6" height="6"/><path d="M14 14h2v2h-2zM18 18h2v2h-2z"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  cerrar: '<path d="M6 6l12 12M18 6 6 18"/>',
  wifi: '<path d="M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01"/>',
  whatsapp: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9.5 9.5c.3 2 2 3.8 4 4.2"/>',
  instagram: '<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M17 7h.01"/>',
  enlace: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  reloj: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  gota: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5"/>',
  huella: '<circle cx="7" cy="9" r="1.8"/><circle cx="11" cy="6.5" r="1.8"/><circle cx="15.5" cy="7.5" r="1.8"/><circle cx="18" cy="11.5" r="1.6"/><path d="M8 15.5c0-2.6 2-4.5 4.3-4.5s4.2 2 4.2 4.5c0 2.2-1.7 3.5-4.2 3.5S8 17.7 8 15.5z"/>',
  esmalte: '<path d="M10 3h4v5h-4zM8 8h8l1 3v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8z"/><path d="M9.5 14h5"/>',
  tijeras: '<circle cx="6" cy="7" r="2.6"/><circle cx="6" cy="17" r="2.6"/><path d="M8.2 8.4 19 17M8.2 15.6 19 7"/>',
  lugar: '<path d="M12 21s-7-6.1-7-11.5a7 7 0 0 1 14 0C19 14.9 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
  dado: '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 9h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01"/>',
  descargar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  compartir: '<path d="M12 15V4M8 8l4-4 4 4"/><path d="M6 11H5v9h14v-9h-1"/>',
  sonido: '<path d="M11 5 6 9H3v6h3l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
  racha: '<path d="M12 22c4 0 7-3 7-7 0-5-5-7-5-12-3 2-5 5-5 8-1-1-2-2-2-4-2 2-2 5-2 8 0 4 3 7 7 7z"/>',
  carta: '<path d="M5 4h14v16H5z"/><path d="M9 8h6M9 12h6M9 16h4"/>',
  dulce: '<path d="M4 13h16l-2 7H6z"/><path d="M6 13a6 6 0 0 1 12 0"/><path d="M12 4v3"/>',
  salado: '<path d="M3 12h18"/><path d="M5 12a7 7 0 0 0 14 0"/><path d="M9 8c0-2 1-3 3-4M14 8c0-1.5.6-2.5 2-3"/>',
  bebida: '<path d="M5 8h12v6a5 5 0 0 1-5 5h-2a5 5 0 0 1-5-5z"/><path d="M17 10h1.5a2.5 2.5 0 0 1 0 5H17"/><path d="M9 3v2M13 3v2"/>',
  sorpresa: '<path d="m12 3 2.2 4.6 5 .7-3.6 3.5.9 5L12 14.4 7.5 16.8l.9-5L4.8 8.3l5-.7z"/><path d="M5 20h.01M19 20h.01M12 21h.01"/>',
};
export const icono = (k, clase = '') =>
  `<svg class="pt-icono${clase}" viewBox="0 0 24 24" aria-hidden="true">${ICONOS[k] || ''}</svg>`;

// Fondo vivo (tema cálido): manchas de color que se mueven y dibujos de comida flotando. Solo decoración (aria-hidden).
// Va antes del <main> en la portada, la carta y el club; el CSS solo lo muestra en el tema cálido.
// Fondo vivo por estilo (30/11/2026, Jacobo: "Café Luna tiene las animaciones, ¿y los demás?"): dibujitos que flotan con
// los objetos de cada negocio y partículas propias de cada piel (burbujas en el lavadero, chispas en la forja, destellos neón).
const TRATTORIA = ['<path d="M9 21V11M6 3v5a3 3 0 0 0 6 0V3M9 3v5"/><path d="M5 12c3 1 5 1 8 0s4-1 6 0"/>',
  '<path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15zM5 19l8-8"/>',
  '<path d="M12 3 3 20h18zM12 3v3M9 13h.01M14 15h.01M11 17h.01"/>',
  '<circle cx="12" cy="13" r="7"/><path d="M12 6c-1-2-3-2-4-1M12 6c1-2 3-2 4-1M12 6v2"/>',
  '<path d="M12 21V8M12 8c-2-1-3-3-3-5 2 0 3 2 3 5zM12 8c2-1 3-3 3-5-2 0-3 2-3 5zM12 13c-2-1-3-3-3-5M12 13c2-1 3-3 3-5M12 18c-2-1-3-3-3-5M12 18c2-1 3-3 3-5"/>',
  '<path d="M4 11h16a8 8 0 0 1-16 0zM9 7c0-1.5 1-2.5 2-3M13 7c0-1.5 1-2.5 2-3"/>'];
const BARBERIA = ['<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M8 16 19 4M16 16 5 4"/>',
  '<path d="M3 8h18v3H3zM5 11v6M8 11v6M11 11v6M14 11v6M17 11v6M20 11v6"/>',
  '<path d="M3 15 15 3l3 3L6 18zM15 9l5 5-3 3"/>',
  '<path d="M2 13c2-3 5-3 7-1 1-1 2-2 3-2s2 1 3 2c2-2 5-2 7 1-3 1-6 1-10-1-4 2-7 2-10 1z"/>',
  '<path d="M9 2h6v20H9zM9 6l6 4M9 12l6 4M9 18l6 4"/>',
  '<path d="M7 21V9a5 5 0 0 1 10 0v12M7 13h10"/>'];
const VETERINARIA = ['<circle cx="7" cy="9" r="1.8"/><circle cx="11" cy="6.5" r="1.8"/><circle cx="15.5" cy="7.5" r="1.8"/><circle cx="18" cy="11.5" r="1.6"/><path d="M8 15.5c0-2.6 2-4.5 4.3-4.5s4.2 2 4.2 4.5c0 2.2-1.7 3.5-4.2 3.5S8 17.7 8 15.5z"/>',
  '<path d="M6.5 8.5a2 2 0 1 1 3-2.6l5 5a2 2 0 1 1 2.6 3 2 2 0 1 1-3 2.6l-5-5a2 2 0 1 1-2.6-3z"/>',
  '<circle cx="12" cy="12" r="7"/><path d="M5.5 10c3 1 9 1 13 0M6 14.5c3 1 9 1 12 0"/>',
  '<path d="M12 20s-7-4.4-7-9.5A3.8 3.8 0 0 1 12 8a3.8 3.8 0 0 1 7 2.5C19 15.6 12 20 12 20z"/>',
  '<path d="M4 11c2-4 5-6 8-6s6 2 8 6c-2 4-5 6-8 6s-6-2-8-6z"/><circle cx="12" cy="11" r="2.5"/>',
  '<circle cx="7" cy="9" r="1.8"/><circle cx="11" cy="6.5" r="1.8"/><circle cx="15.5" cy="7.5" r="1.8"/><circle cx="18" cy="11.5" r="1.6"/><path d="M8 15.5c0-2.6 2-4.5 4.3-4.5s4.2 2 4.2 4.5c0 2.2-1.7 3.5-4.2 3.5S8 17.7 8 15.5z"/>'];
const BELLEZA = ['<path d="M10 3h4v5h-4zM8 8h8l1 3v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8z"/>',
  '<path d="M12 3l1.8 5.4L19 10l-5.2 1.6L12 17l-1.8-5.4L5 10l5.2-1.6z"/>',
  '<circle cx="12" cy="12" r="2.5"/><path d="M12 4a3 3 0 0 1 0 5.5M12 20a3 3 0 0 1 0-5.5M4 12a3 3 0 0 1 5.5 0M20 12a3 3 0 0 1-5.5 0"/>',
  '<path d="M9 4h6v4H9zM8 8h8v12H8z"/><path d="M11 12h2"/>',
  '<path d="M12 3l1.2 3.6L17 8l-3.8 1.4L12 13l-1.2-3.6L7 8l3.8-1.4z"/><path d="M18 14l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
  '<path d="M6 20c0-6 3-11 6-14 3 3 6 8 6 14z"/><path d="M12 6v14"/>'];
const PARTES = [[6, 12, 1], [17, 64, .7], [27, 30, 1.2], [38, 80, .8], [49, 18, 1], [58, 55, 1.4], [67, 88, .9], [76, 38, 1.1], [86, 70, .75], [94, 22, 1.3]];

export function fondoVivo(sector = 'cafe', tema = '') {
  // Café de especialidad (16/12/2026): papel liso, sin manchas ni íconos flotando; lo que decora es la foto del local.
  if (tema === 'especialidad') return '';
  const GYM = ['<path d="M6 8v8M18 8v8M3 10v4M21 10v4M6 12h12"/>',
    '<path d="M9 3h6M10 3v3l-2 3v11h8V9l-2-3V3"/>',
    '<circle cx="12" cy="13" r="7"/><path d="M12 13V9M10 3h4M12 3v3"/>',
    '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    '<path d="M4 15c3-1 4-5 8-5s5 4 8 5M7 19h10"/>',
    '<path d="M12 21s-7-4.6-9.3-9C1 8.6 3 5 6.5 5c2 0 3.4 1.1 5.5 3.2C14.1 6.1 15.5 5 17.5 5 21 5 23 8.6 21.3 12 19 16.4 12 21 12 21z"/>'];
  const DOODLES = ['<path d="M5 9h11v5a5 5 0 0 1-5 5H10a5 5 0 0 1-5-5zM16 11h1.5a2.5 2.5 0 0 1 0 5H16M9 3c0 2 2 2 2 4"/>',
    '<path d="M3 15c2-6 6-9 9-9s7 3 9 9c-3 2-6 2-9 2s-6 0-9-2zM8 8l2 8M16 8l-2 8M12 6v11"/>',
    '<path d="M7 3v8a2 2 0 0 0 4 0V3M9 13v8M17 3c-2 0-3 3-3 7h3v11"/>',
    '<path d="M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.5 6.7 19.4l1.2-6L3.4 9.3l6-.7z"/>',
    '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9.5 10h4a1.5 1.5 0 0 1 0 3h-3a1.5 1.5 0 0 0 0 3h4"/>',
    '<path d="M4 14a8 8 0 0 0 16 0zM8 10c0-2 1-3 2-4M12 10c0-2 1-4 3-5"/>'];
  return `<div class="pt-deco" aria-hidden="true"><i class="pt-mancha uno"></i><i class="pt-mancha dos"></i><i class="pt-mancha tres"></i>${
    (tema === 'trattoria' ? TRATTORIA : tema === 'barberia' ? BARBERIA : tema === 'veterinaria' ? VETERINARIA : tema === 'belleza' ? BELLEZA : sector === 'gimnasio' ? GYM : DOODLES).map((d, k) => `<svg class="pt-doodle d${k}" viewBox="0 0 24 24">${d}</svg>`).join('')}${
    PARTES.map(([x, y, e], k) => `<i class="pt-part" style="--k:${k};--x:${x}%;--y:${y}%;--e:${e}"></i>`).join('')}</div>`;
}
