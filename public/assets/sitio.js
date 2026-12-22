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

  // El ojo de Nef en el inicio: la pupila sigue el cursor (o el dedo); si nadie lo mueve, mira solo. Parpadea cada tanto.
  // Solo anima mientras la pupila se está moviendo (no deja un ciclo corriendo). Se mueve también con "reducir
  // movimiento" (20/12, Jacobo: "actívalo así se tengan las animaciones apagadas"): es pequeño y no desplaza nada.
  var ojo = document.querySelector('.ojo');
  if (ojo) {
    var pupila = ojo.querySelector('.ojo-pupila');
    var MAX = 15, x = 0, y = 0, tx = 0, ty = 0, ultimo = 0, corriendo = false;
    var paso = function () {
      x += (tx - x) * 0.14; y += (ty - y) * 0.14;
      pupila.setAttribute('transform', 'translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ')');
      if (Math.abs(tx - x) + Math.abs(ty - y) > 0.05) requestAnimationFrame(paso); else corriendo = false;
    };
    var mover = function () { if (!corriendo) { corriendo = true; requestAnimationFrame(paso); } };
    var mirar = function (e) {
      var r = ojo.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2), d = Math.hypot(dx, dy) || 1;
      var k = Math.min(1, d / (r.width * 1.5));
      tx = dx / d * MAX * k; ty = dy / d * MAX * k; ultimo = Date.now(); mover();
    };
    addEventListener('pointermove', mirar, { passive: true });
    addEventListener('pointerdown', mirar, { passive: true });
    setInterval(function () {
      if (document.hidden || Date.now() - ultimo < 2500) return;
      var a = Math.random() * Math.PI * 2, k = Math.random() < 0.25 ? 0 : 0.5 + Math.random() * 0.5;
      tx = Math.cos(a) * MAX * k; ty = Math.sin(a) * MAX * k; mover();
    }, 1700);
    var parpadear = function () {
      if (!document.hidden) { ojo.classList.add('parpadea'); setTimeout(function () { ojo.classList.remove('parpadea'); }, 140); }
      setTimeout(parpadear, 2800 + Math.random() * 3800);
    };
    setTimeout(parpadear, 1800);
  }

  // Vercel Web Analytics (16/12/2026): solo en la copia de Vercel; en Cloudflare esa ruta no existe y no carga nada.
  if (location.hostname.endsWith('.vercel.app')) {
    window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
    var s = document.createElement('script'); s.defer = true; s.src = '/_vercel/insights/script.js'; document.head.appendChild(s);
  }
})();
