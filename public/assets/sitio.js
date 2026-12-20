// Sitio público de Nef (rediseño 19/12/2026): menú "Otros negocios" y el formulario "Otro, no está en la lista".
// Sin dependencias. El número de ventas es el mismo del pie y del botón flotante.
(function () {
  var WA = 'https://wa.me/573224731560';

  // Menú "Otros negocios": se cierra al tocar afuera o con Escape
  var otros = document.querySelector('.otros');
  if (otros) {
    document.addEventListener('click', function (e) { if (otros.open && !otros.contains(e.target)) otros.open = false; });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && otros.open) { otros.open = false; otros.querySelector('summary').focus(); }
    });
  }

  // "¿Qué negocio tienes?" → WhatsApp con el mensaje listo
  var form = document.getElementById('otro-form');
  if (form) {
    var campo = form.querySelector('input');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var que = campo.value.trim().replace(/\s+/g, ' ').slice(0, 120);
      if (!que) { campo.focus(); return; }
      var texto = 'Hola, tengo un negocio de: ' + que + '. Quiero saber si Nef me sirve.';
      window.open(WA + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    });
  }

  // Vercel Web Analytics (16/12/2026): solo en la copia de Vercel; en Cloudflare esa ruta no existe y no carga nada.
  if (location.hostname.endsWith('.vercel.app')) {
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    var s = document.createElement('script'); s.defer = true; s.src = '/_vercel/insights/script.js'; document.head.appendChild(s);
  }
})();
