# Progreso

Bitácora de sesiones. Claude Code agrega una entrada al cerrar cada sesión (`/cerrar-sesion`).
Formato: fecha · fase · qué quedó hecho · pruebas · qué sigue · pendientes/pedidos sin hacer.

## 2026-11-19 · Fase 0 (hecha en Claude.ai)
- Hecho: links dinámicos `/t/`, registro de toques NFC/QR, página del negocio, clics, `/inactivo`,
  panel `/admin` (negocios, tags por lotes, impresión de QR, estadísticas), `/stats?k=` para el dueño.
- Pruebas: `test:sql` 10 OK · `test:e2e` 9 OK.
- Primera maqueta descartada por saturada; aprobada la **dirección simple** (`docs/DISENO.md`, `docs/diseno/maqueta.png`).
- Producto **versátil**: motor común + paquetes por sector (café, gimnasio, servicios) + servicios activables.
- Nombre provisional: **Sello**. Kit impreso en `docs/kit/`, kit de ventas en `docs/ventas/`.
- Sigue: Fase 0.5 de `docs/ROADMAP.md` (motor versátil + diseño simple). Orden: 0.5 → 3 → G → 1 → 2 → 4.

## 2026-11-19 (tarde) · Definición final antes de la jornada de Claude Code
- Nombre provisional **Nef**; identidad en `docs/marca/` (tablero, logos, fuentes).
- Producto consolidado en `docs/PRODUCTO.md`; plan del día en `docs/PLAN.md` (Fases 1 → 8).
- Gimnasios: la entrada **se importa** de su sistema (torniquete/huella), no se registra con NFC.
- Estadísticas definidas (nivel 1 automático, nivel 2 estudio en R). Caja sin conexión.
- Sigue: Fase 1 de `docs/PLAN.md`.

## 2026-11-20 · Listo para cualquier modelo + landing (hecho en Claude.ai)
- **Landing `/` hecha** (`public/index.html`): las 8 secciones de `GUIA-WEB.md`, celular primero, precios en un
  objeto `PRECIOS` (hoy "Te lo cotizamos"), WhatsApp desde `CONTACTO_WHATSAPP`, "Tócalo tú" aparece solo cuando
  exista `/n/demo-cafe` (Fase 7). Pendiente de Jacobo: foto real del sticker para la portada.
- **Interfaz armada**: `public/assets/portal.css` (portales y caja, 3 temas) y `nef-ui.css` (admin/panel),
  catálogo visual en `docs/diseno/componentes.html/.png`, reglas y pantalla por pantalla en `docs/UI.md`.
- **Modo para cualquier modelo**: `AGENTS.md` (+ `GEMINI.md`), tarjetas en `docs/tareas/` (fases 1–8),
  verificador `npm run verificar` (secretos, dependencias, SQL idempotente, RLS, search_path, pruebas que no bajan,
  rama). Guía para Jacobo: `docs/ARRANCAR-CON-OTRO-MODELO.md`.
- Assets copiados a `public/assets/` (tokens, fuentes, logos, capturas en WebP).
- Pruebas: test:sql 10 OK · test:e2e 10 OK (nuevo caso de la landing) · verificar OK.
- Sigue: tarjeta 1.1 de `docs/tareas/fase-1.md`.

## 2026-11-21 · Jornada de Claude Code en local (sin repo remoto ni Cloudflare)
Plan: Fase 1 → 2 → 3 → 4… según `docs/PLAN.md`. Todo en local: `git init` con rama `desarrollo`, mock de Supabase
(`npm run mock`) + `wrangler pages dev` (`npm run dev`). Cada fase cierra con `npm run verificar -- --e2e` en verde.

### Fase 1 · Cimientos — hecha
- **BD**: `_ahora()`, tablas `empresas` y `accesos` (RLS + política admin), `negocios.empresa_id/sector/servicios/ubicacion_etiqueta`,
  migración que crea una empresa por negocio. `negocio_publico` trae sector/servicios/ubicación. RPC nueva `tag_publico`.
- **Antispam**: cookie anónima `nef_d` en `/t/` (HttpOnly, 1 año); `resolver_toque` ignora el mismo dispositivo+tag por 30 min.
- **Paquetes de sector**: `lib/sectores/cafe.json`, `gimnasio.json` y `lib/sectores.js` (`paquete`, `botonesPortal`).
- **Portal** `/n/<slug>` rehecho con `portal.css`: tema por sector, máx. 3 botones según servicios, enlaces de texto,
  WiFi en hoja inferior, firma "Hecho con nef".
- **/inactivo** y **/admin** con la marca Nef; el admin elige sector, servicios (Catálogo, Club, Estudio) y ubicación.
- Pruebas: test:sql **17 OK** (7 nuevas) · test:e2e **15 OK** (5 nuevas) · verificar ✓.
- Capturas revisadas (390×844 y 1280): `portal-cafe-movil.png`, `portal-gym-movil.png`, `portal-cafe-wifi.png`,
  `portal-cafe-escritorio.png`, `inactivo-movil.png`, `admin-escritorio.png`, `admin-negocio-form.png`, `admin-movil.png`.
- Revisión de seguridad: tablas nuevas con RLS y prueba de anon; RPC con `search_path`; nada privado en RPC públicas;
  todo escapado; la cookie no guarda IP ni datos personales.
- Pendiente: `git push origin desarrollo` (no existe el remoto). Aviso viejo del verificador en `stats.js` (innerHTML): se rehace en la Fase 4.

### Fase 2 · Club de monedas + caja sin conexión — hecha
- **BD**: reglas del club en `negocios` (devolución 3/5/8, modo visita/valor, monedas por visita, bienvenida, horas entre visitas,
  nombres de moneda, `pin_caja_hash`); tablas `clientes`, `membresias`, `premios`, `movimientos`, `operaciones_caja`,
  `sesiones_caja`, `intentos_pin` (todas con RLS). Destino de tag `club`.
- **RPC**: `club_publico`, `club_registrar` (bienvenida pendiente), `club_tarjeta` (sin teléfono), `fijar_pin_caja` (solo admin),
  `caja_entrar` (bloqueo 10/hora, sesión 12 h), `caja_buscar`, `caja_visita` y `caja_canje` (idempotentes por `op_id`),
  vencimiento a 12 meses (`_vencer_membresia`, `vencer_monedas`).
- **Pantallas**: `/n/<slug>/club` (inscripción → tarjeta con anillo, un aviso, "Mostrar mi código" con QR, premios),
  `/n/<slug>/datos` (Ley 1581 + Ley 1480, plantilla), `/caja/<slug>` (PIN → número → Sumar/Canjear, cola sin conexión en IndexedDB),
  admin con club, PIN y premios (costo en monedas calculado).
- Pruebas: test:sql **37 OK** (20 nuevas) · test:e2e **19 OK** (4 nuevas, incluida la caja con la red cortada) · verificar ✓.
- Capturas revisadas: `club-registro.png`, `club-tarjeta.png`, `club-codigo.png`, `club-datos.png`, `caja-ficha.png`,
  `caja-sin-conexion.png`, `admin-club-premios.png`.
- Seguridad: tablas con RLS y prueba de anon; PIN con bcrypt y nunca expuesto; teléfono nunca en tarjeta ni caja; internas con
  `revoke`; prueba de que ninguna RPC pública crea monedas salvo la caja con sesión.
- Pendiente: "¿Cambiaste de celular?" (recuperar la tarjeta) no está; hoy se recupera inscribiéndose otra vez con el mismo nombre.

### 2026-11-22 · Repositorio
- Jacobo creó el repo: `https://github.com/nefmamutherd-ai/Nef.git`. Rama `desarrollo` subida (base + fases 1 y 2). No hay `main` todavía: Jacobo hace el merge.
- Entorno local: todo lo temporal en D (`d:\Nef provisional\_local`); demo para mirar en `http://localhost:4000` (admin con cualquier correo y `clave123`, PIN de caja `1234`).

### Fase 3 · Paquete gimnasio — hecha
- **BD**: `socios`, `entradas`, `importaciones`, `festivos` (2026–2027, revisar), `categorias`, `productos` (máquina/clase/plato/servicio),
  `negocios.mapeo_csv/en_riesgo_dias`, tags con destinos `producto` y `entrada` (+ `producto_id`).
- **RPC**: `importar_entradas` (no duplica, cuenta inválidas), métricas `metrica_activos`, `metrica_abandono_mensual`, `metrica_en_riesgo`,
  `metrica_horas_pico`, `metrica_racha` (internas), `puede_escribir` y `proxima_hora_permitida` (Ley 2300), `producto_publico`, `clases_hoy`,
  `maquinas_publicas`, `registrar_entrada_nfc`. `stats_admin`/`stats_token` con bloque `gimnasio`.
- **Datos de prueba**: `tests/fixtures/generar_entradas.mjs` (LCG semilla 42) → `entradas.csv`, 200 socios, 5.780 entradas; los valores
  esperados están en el encabezado y las pruebas SQL los verifican exactos (160 activos, 40 en riesgo, abandono oct 60/180, rachas, horas pico).
- **Pantallas**: `/n/<slug>/p/<id>` (ficha de máquina: video sin autoplay, YouTube con nocookie, 3 pasos), `/n/<slug>/clases` (clases de hoy),
  `/n/<slug>/entrada` (check + racha de 8 semanas), admin: pestañas **Entradas** (importador CSV) y **Catálogo**, "En riesgo" en Estadísticas.
- Pruebas: test:sql **48 OK** (11 nuevas) · test:e2e **24 OK** (5 nuevas) · verificar ✓.
- Capturas revisadas: `admin-importar.png`, `admin-importar-ok.png`, `admin-en-riesgo.png`, `admin-catalogo.png`, `maquina-ficha.png`,
  `clases-hoy.png`, `entrada-movil.png`. Bug encontrado y arreglado: los enlaces `a.pt-accion` heredaban el color del texto (botón vacío en tema oscuro); hay prueba.
- Seguridad: tablas nuevas con RLS (prueba de anon), métricas internas con `revoke`, teléfonos solo en `stats_admin`, importar solo admin.

### Fase 4 · Estadísticas nivel 1 + soporte del estudio — hecha
- **BD**: `metricas_diarias` + métricas que faltaban (`metrica_visitas_portal`, `_clics_resena`, `_inscritos`, `_visitas`, `_frecuencia`,
  `_retorno_30`, `_recencia`, `_devolucion_real`, `_uso_maquinas`), `_metricas_dia`, `recalcular_metricas`, `recalcular_todo`,
  `admin_recalcular`, `_nivel1` (guardado + hoy en vivo), `exportar_estudio` (anónimo), `informes` + `informe_ruta`/`informe_existe`.
- `supabase/cron.sql` (pg_cron 2:00 a. m. Bogotá; se corre a mano) y `supabase/storage.sql` (bucket privado `informes`).
- **Pantallas**: `stats.js` rehecho con `nef-ui.css` (cada número con su "?" y la definición exacta; qué números ve cada sector sale del paquete),
  `/stats?k=` rehecho con la marca Nef + "Informes del estudio", admin con "Exportar para el estudio", "Recalcular" y subida de PDF.
  `/api/informe` (URL firmada de 1 hora) y `/api/sectores`.
- **Estudio**: `docs/ESTUDIO.md` (secciones, prueba por pregunta, mínimos de datos) y `estudio/plantilla.R` (probado con R 4.6.1).
- Pruebas: test:sql **54 OK** (6 nuevas) · test:e2e **29 OK** (5 nuevas) · verificar ✓ (y sin avisos).
- Capturas revisadas: `stats-dueno-movil.png`, `stats-dueno-escritorio.png`, `admin-estudio.png`.
- Seguridad: anon no lee `metricas_diarias` ni llama recalcular/exportar/métricas (prueba); la exportación no trae nombres ni teléfonos
  (prueba SQL y e2e sobre los archivos descargados); un token de otro negocio no abre el informe (prueba SQL y e2e).
- Para Jacobo: correr `supabase/cron.sql` y `supabase/storage.sql` en Supabase después de `esquema.sql`.

### Fase 5 · Carta del café + "Elige por mí" — hecha
- **BD**: `eventos_carta`, etiquetas permitidas en `productos`, `carta_publica` (una llamada, destacados primero, agotados al final),
  `registrar_evento_carta`, `negocio_publico.tiene_carta`. Bucket público `fotos` en `storage.sql`.
- **Pantallas**: `/n/<slug>/carta` (SSR: barra con "Elige por mí", pestañas que siguen el scroll, platos con foto, agotado en gris,
  hoja de detalle), "Elige por mí" (antojos → resultado decidido antes → rollo ≤ 2,2 s → "Lo pido"/"Otra vez").
  Admin › Catálogo: categorías, plato con foto (WebP 1000×1000 en el navegador), etiquetas, destacado y "Agotado hoy" de un toque.
- Pruebas: test:sql **58 OK** (4 nuevas, incluida la de 10.000 tiradas con semilla) · test:e2e **32 OK** (3 nuevas) · verificar ✓.
- Capturas revisadas: `carta-movil.png`, `carta-detalle.png`, `elige-por-mi.png`, `admin-plato.png`, `admin-carta.png`.
- Seguridad: anon no lee `eventos_carta`; el evento ignora productos de otro negocio; girar no crea movimientos (e2e lo verifica).

### Fase 6 · Hora dorada, racha y niveles — hecha
- Hora dorada (franjas por negocio, monedas × 2), racha semanal con comodín y bono a las 4 semanas, niveles por total ganado,
  un solo aviso en la tarjeta (prioridad bienvenida → hora dorada → premio → racha → te faltan). Ver commit `3229012`.

### 2026-11-23 · Diseño (pedido de Jacobo) + investigación de competencia
- Portal, carta y club con estilo de carta impresa (no "estilo IA"); "Elige por mí" como tragamonedas; landing con más movimiento,
  también con "reducir movimiento" activo (decisión de Jacobo).
- Competencia investigada en `docs/COMPETENCIA.md`. Aplicado: carrusel **"Lo más pedido"** con fotos grandes (`carta_populares`),
  **camino de premios** en el club (cada premio es una parada), **pieles por negocio** (`negocios.tema`: cálido, limpio, noche, energía;
  nueva piel "noche"), elegibles en el admin ("Estilo del portal").
- Fotos de los 12 platos de la demo: renders 3D en Blender (Cycles), script en `scripts/platos_blender.py`, WebP 600×600 en
  `public/assets/demo/`. Las ilustraciones SVG quedan de respaldo. Croissant, natas y changua son los renders más flojos.

### Fase 7 · Vender y cobrar — hecha
- **Demo**: `supabase/demo.sql` (demo-cafe y demo-gym); "Tócalo tú" aparece solo si existe la demo (e2e).
- **Mensualidades**: `empresas.vence`, `dias_gracia` (5 por defecto), `_negocio_habilitado` (vencido + gracia → `resolver_toque` y
  `negocio_publico` dan inactivo), `mensualidades_admin`, `registrar_pago` (suma meses; si estaba vencido, desde hoy).
  Todo negocio nuevo recibe su empresa (trigger). Admin › **Mensualidades**: pagado hasta, gracia, estado y "Registrar pago · 1 mes".
- **Legal**: `docs/legal/` (términos del club, política de datos, contrato de transmisión, contrato de servicio), marcadas
  "PLANTILLA — revisar con abogado".
- Pruebas: test:sql **70 OK** · test:e2e **34 OK** · verificar ✓.
- Capturas revisadas: `panel_mensualidades.png`, carta con "Lo más pedido", club con camino de premios, piel noche.
- Seguridad: anon no llama `registrar_pago` ni `mensualidades_admin`; un logueado que no es admin recibe "no autorizado";
  `_negocio_habilitado` y `_estado_pago` revocadas al público.

### Fase 8 · Panel del dueño — hecha
- **Acceso por empresa**: tabla `accesos` (usuario ↔ empresa, rol dueño/gerente), `es_mi_negocio(p_negocio)` y políticas
  `dueno_*` en productos, categorías y premios (leer/escribir), tags e informes (solo leer), empresas y accesos (solo lo suyo).
  La tabla `negocios` **no** se abre al dueño (tiene notas, token y hash del PIN): la ve por `panel_negocios()`.
  `stats_dueno` (con "en riesgo" y teléfonos, porque son sus clientes), `fijar_pin_caja`, `importar_entradas` y `admin_recalcular`
  aceptan admin o dueño de ese negocio. Membresías y clientes siguen cerrados (los ve solo por las estadísticas).
- **Admin por correo**: `admins_correos`; al **confirmar** la cuenta con un correo de la lista, queda como admin (trigger).
- **`/panel`**: crear cuenta / entrar, "tu cuenta está lista" mientras no tenga acceso, selector de sede (solo con 2+ sedes),
  pestañas Resumen, Clientes (en riesgo + importar entradas si es gimnasio), Catálogo, Club (premios, devolución real, PIN) e
  Informes (PDF con URL firmada de 1 hora). Módulos compartidos con el admin en `public/assets/panel/`.
- **Admin › Dueños**: dar acceso por correo (la persona primero crea su cuenta en /panel) y quitarlo.
- **`/stats?k=`** sigue funcionando y muestra "Ahora entras por /panel". Interruptor `links_stats_viejos` (ver DECISIONES).
- Guía para grabar chips: `docs/kit/GRABAR-NFC.md`.
- Pruebas: test:sql **81 OK** (11 de aislamiento, una por tabla) · test:e2e **39 OK** (dos dueños en dos navegadores, también
  por la API con la sesión de cada uno) · verificar ✓. El e2e ahora guarda `tests/capturas/fallo-*.png` si un caso falla.
- Capturas revisadas: `panel_dueno_resumen_movil.png`, `panel_dueno_catalogo_movil.png`, `panel_dueno_club_movil.png`
  (premios pasaron de tabla a lista: en 390 px no se leían), `panel_dueno_sin_acceso_movil.png`, `panel_admin_duenos.png`.
- Aplicado en el Supabase real (2026-11-23): esquema.sql + storage.sql + correo de admin (archivo privado en `_local`, no en el repo). Comprobado: RLS en todas las tablas, anon sin `panel_negocios`, interruptor encendido.
- Pedidos de Jacobo para después: tarjeta del club más llamativa (las 50 monedas de bienvenida no se notaron), QR de compra
  desde la caja (productos → monedas), mejorar los renders de croissant, natas y changua, realidad aumentada de platos.

### 2026-11-23 (noche) · Pedidos de Jacobo después de la Fase 8
- **Tarjeta del club viva**: "+50 de regalo" en el aro con tramo que palpita, frase "con eso ya te alcanza para…", monedas que
  caen y "+N" al ganar (también al inscribirse), brillo cuando alcanza un premio, siguiente parada que llama. Mientras el
  código está abierto, la tarjeta se actualiza sola cuando el cajero suma (cada 3 s, máx. 5 min).
- **Guía paso a paso en /panel** (sale sola la primera vez; botón "Guía" para repetirla). Explica dónde marcar "Agotado hoy".
- **Ver la contraseña** al iniciar sesión (/panel y /admin). **"Entrar"** en el menú de la portada → /panel.
- Página de datos: plazos corregidos (consultas 10 días hábiles, reclamos 15).
- Ojo: la prueba "importar entradas" a veces pasa los 2 min en el Supabase simulado cuando el PC está cargado (recalcular es lento
  en pglite); repetirla pasa. No es un problema de producción.
- Pendiente legal (decide Jacobo): los textos siguen marcados "Plantilla — revisar con abogado"; faltan NIT, dirección y correo
  de cada negocio en su página de datos, y la política de privacidad / términos propios de Nef (cuentas del panel, portada).
- **Legal listo para vender (decisión de Jacobo, sin abogado)**: /privacidad y /terminos (enlazadas en la portada y al crear cuenta en
  /panel, con casilla obligatoria), página de datos de cada negocio completa (Decreto 1377 art. 13) y sin etiqueta "Plantilla",
  datos legales del negocio en Admin › Negocio, casilla del club explícita (club + WhatsApp). Contratos de `docs/legal` con los datos
  de Jacobo. Pruebas: sql 82 · e2e 39 · verificar ✓.

### PENDIENTE PARA EL 24/11 (pedidos de Jacobo al cerrar la noche del 23)
1. **AR "Verlo en tu mesa" falla en Android** ("Chrome está fallando", varias veces). Revisar: orden `ar-modes="scene-viewer webxr quick-look"`,
   URL absoluta y tipo `model/gltf-binary` del .glb en Cloudflare, tamaño del modelo, Google Play Services para AR. Probar en celular real.
2. **Vista 3D**: limitar el giro para que no se vea el plato por debajo (`min-camera-orbit`/`max-camera-orbit`, ángulo vertical ~35°–80°)
   y que vuelva solo a su posición al soltarlo.
3. **Gesto vertical en 3D mueve la hoja/página** en vez del plato: cambiar `touch-action` del visor (hoy `pan-y`).
4. **Al abrir un plato con modelo, mostrar el 3D de una vez** (sin tocar "Girar en 3D"; la foto como póster mientras carga).
5. **Renders más realistas** (lo máximo que permita este PC): Cycles con más muestras, HDRI de `D:/Herramientas/assets-polyhaven`,
   mejores materiales; rehacer croissant, natas y changua. Volver a exportar fotos (.webp) y modelos (.glb).
6. QR de compra desde la caja (productos → monedas).
7. Jacobo debe cambiar la contraseña de la base de datos de Supabase.
8. Pregunta de Jacobo: cómo se hace el 3D de platos reales → fotogrametría (ver respuesta en la conversación; documentar en docs/kit).

### 2026-11-24 · Pendientes de la noche anterior
- 3D: abre directo en la hoja del plato, giro limitado (35°–80°) que vuelve solo, deslizar gira el plato (no la página),
  AR con Scene Viewer primero (WebXR hacía caer Chrome). **Falta confirmar AR en un Android real.**
- Admin y panel: campo "Modelo 3D (.glb)" en el plato. Guía de fotogrametría: `docs/kit/PLATOS-3D.md`.
- Renders con HDRI de estudio y mesa de roble (Poly Haven, CC0) en `D:/Herramientas/assets-polyhaven`; este PC (i5-4300M, sin GPU útil)
  tarda ~4,5 min por plato a 720 px / 96 muestras. La luz mejoró; los modelos de comida (croissant, natas, changua, espuma) siguen
  pidiendo geometría y texturas nuevas.
- **QR de compra**: la caja marca productos → QR de un solo uso (10 min) → el cliente lo abre y gana (con inscripción si es nuevo);
  la caja dice "¡Listo!". Pruebas: sql 86 · e2e 41 · verificar ✓.

### 2026-11-25 · Realidad aumentada guiada y diseño C "Fiesta"
- "Verlo en tu mesa": revisa compatibilidad → cámara con guía dentro (celular 3D de líneas azules) → círculo para elegir el sitio → "Listo" → plato quieto a tamaño real (WebXR + ARCore). Sin ARCore: app de Google avisando "Servicios de Google Play para RA"; si no puede: "No es compatible con tu celular". La carta de atrás ya no se mueve al girar el plato; el 3D entra con pantalla de carga y fundido. **Falta confirmar en un Android real la cámara con el círculo.**
- Diseño C (elegido por Jacobo) en el tema cálido (restaurantes y cafés): blanco/lila/azul noche/amarillo, títulos Bricolage; club con racha 🔥 y baldosas (Ver la carta / Elige por mí); carta con buscador, rejilla 2 columnas y sello 3D; "Elige por mí" gira de una sobre toda la carta, con sonido (se puede apagar). Demo café en coral #ff5a36 (aplicado en Supabase).
- QR de compra probado en la base real (caja con PIN 1234 → QR con el valor de la carta). Guía: `docs/kit/PRUEBA-QR.md`.
- Pendiente: información/receta del plato bajo el 3D; renders de platos de restaurante; croissant nuevo sin subir (espera visto bueno).

### 2026-11-26 (noche) · Gimnasio estilo REPS, máquinas animadas, plano del gimnasio, 3 platos nuevos
- **Tema de gimnasios** negro + morado eléctrico, títulos en mayúsculas gruesas (estilo REPS). **Demo para REPS**:
  https://nef-73r.pages.dev/n/demo-reps (noindex, "Demostración de Nef para REPS", sin su logo). NFC de máquina de la demo:
  `/t/demorepsprensa`. Recepción: `/t/demoreps`. PIN de caja 1234.
- **5 máquinas en 3D** estilo artístico, **animadas** como si alguien las usara (sin muñeco, a pedido de Jacobo). En la página de
  la máquina: video del gimnasio si existe; si no, el 3D animado + pasos + "Entrena con el tutorial".
- **Plano del gimnasio** (`/n/<slug>/recorrido`): piso 3D con las máquinas moviéndose, buscador, la cámara vuela a la máquina y
  "Ver cómo se usa". El piso es el de la demo; el real de cada gimnasio se arma con ellos.
- **Platos nuevos** en la carta demo: Hamburguesa de la casa (nueva categoría "Platos fuertes"), Desayuno cafetero, Malteada de
  fresa ("Bebidas frías"); foto + 3D, sin "Verlo en tu mesa".
- Revisado en el sitio de pruebas con un navegador de celular (capturas en `_local/capturas/noche-*`). Pruebas: sql 94 ✓.
- Pendiente: Jacobo debe cambiar la contraseña de la base de datos; croissant nuevo sin subir (espera visto bueno);
  torniquete más adelante; plano real por gimnasio.

### Para el 27/11 (pedido de Jacobo al ver la demo de REPS en el celular)
1. Rediseño del gimnasio: más diseño y color, el morado exacto de REPS y su estilo neón; hoy hay demasiado negro
   (fondo, botones y apartados). "Se ve muy sencillo".
2. "Mis entrenamientos" se sale de la baldosa: revisar en el celular (390 y 360 px).
3. Plano del gimnasio: que parezca el piso real por el que uno camina, con "Estás aquí" y dónde queda cada máquina
   (no hace falta llenarlo).
4. Link de Google Maps de demo-reps → el de REPS de verdad.
5. Cargar el horario real de REPS (Jacobo manda la foto).
6. Forja Gym también, con sus propios colores y su propia estética (distinta de REPS) y los mismos arreglos.
   Usar las skills de diseño para que no se vea genérico.

## 2026-11-27 (tarde) · "En mantenimiento" para máquinas + landing
- **En mantenimiento** (pedido de Jacobo, con su "dale"): interruptor de un toque en el catálogo (panel y /admin) y fecha
  opcional "Vuelve el…" en la ficha. Aviso arriba en `/n/<slug>/p/<id>` (video y pasos debajo; sin "Entrena con el
  tutorial" ni monedas), gris en "Encuentra tu máquina" y apagada en el plano. Demo: el remo sentado de Forja.
  Pruebas: SQL (dueño, gerente y admin sí; otra empresa, usuario sin acceso y visitante no; solo máquinas; el público ve
  solo los dos campos) y e2e (el interruptor muestra y quita el aviso). `npm run verificar -- --e2e`: ✓.
- Arreglo de paso: guardar una máquina desde el formulario ya no le borra el modelo 3D.
- Hallazgo: "Agotado hoy" no se quita solo al día siguiente (nunca tuvo reinicio). Se le contó a Jacobo.
- Landing: el teléfono de la portada, las burbujas y los tres pasos alternan café y gimnasio; la cinta de rubros no se
  puede seleccionar. Carta: la franja de categorías ya no esconde la primera en el celular.
- Pendiente (pedido de Jacobo): **rediseño de Forja Gym** ("se ve genérico"), con las skills de diseño y referentes.

## 2026-11-27 (noche) · Demo para Los Fuertes Pizzas y Pastas (rama demo/los-fuertes)
- Carta completa transcrita de su PDF: 118 productos en 11 secciones; lo dudoso en `docs/ventas/los-fuertes/REVISAR-los-fuertes.md`.
- Tema nuevo "trattoria" con su identidad (colores, letras y marco de su carta). Inicio con "Demo preparado para Los Fuertes",
  WhatsApp 310 872 8707 y "Cómo llegar · Cra 92 #157-65". Link de reseñas: falta el real (va uno de ejemplo).
- Club con 7 premios de su carta; 2 agotados de ejemplo (Ossobuco, Spaghetti marinero); 9 clientes inventados, 5 en riesgo.
- Renders 3D nuevos: pizza y pasta (scripts/platos_blender.py) + la hamburguesa que ya existía.
- Pendiente: link real de reseñas; confirmar los puntos de REVISAR con el restaurante.

## 2026-12-16 · Comentarios sobre el demo de Café Luna y la landing (rama `mejoras-cafe-landing`)
- Hecho, por número del pedido:
  1. Las fotos de los favoritos ya no esperan a que deslices, y cada plato muestra su precio.
  2. Tema de café de especialidad.
  3. Wordmark con luna.
  4. Foto del local arriba.
  5. Tarjeta de sellos con niveles Tinto, Latte y Origen.
  6. La reseña queda lejos del regalo.
  7. "Elige por mí" baja a una fila secundaria.
  8. Franja de demo.
  9. Panel de ejemplo en `/n/demo-cafe/panel`.
  10. "Así lo ves tú".
  11. Sección del fundador, con iniciales mientras llega la foto.
  12. El dato sobre las apps, con fuente.
  13. Textos recortados.

  Detalle en DECISIONES (16/12).
- No hecho, y por qué:
  - El "83%" no se usó porque no tiene fuente; en su lugar va el dato de AppsFlyer.
  - La foto del fundador la tiene que mandar Jacobo.
  - El estilo exacto de la tarjeta de Instagram: no está en el repo.
  - La "Oferta fundadores" sigue en la página: es un descuento y lo decide Jacobo.
- Bases de datos: NO migradas todavía, porque `desarrollo` está en vivo y comparte la base de pruebas. Al hacer el
  merge hay que correr `esquema.sql` y `demo.sql` en las dos bases.

## 2026-12-19 · Rediseño del sitio público: "Acerca el celular." (rama `rediseno-landing`, NO está en vivo)
- **Hecho:**
  - Inicio nuevo.
  - 6 páginas por negocio con su demo y sus precios.
  - Menú Inicio · Gimnasios · Otros negocios · WhatsApp.
  - Pie con redes y Mamut Herd, y un solo botón flotante de WhatsApp.
  - El portal del gimnasio muestra primero las máquinas y el mapa.
  - La landing anterior está en /antiguo.
  - Se tomaron capturas nuevas del gimnasio y del café para el sitio.
  - Detalle en DECISIONES (19/12).
- **Para el merge:** no hay que migrar la base de datos; son archivos estáticos y el paquete del gimnasio.
- **Pendiente de Jacobo:**
  - El precio de las veterinarias.
  - Si la instalación del gimnasio tiene tope de máquinas.
  - Su foto para el crédito.
  - Si el WhatsApp legal (320…) se unifica con el de ventas.
