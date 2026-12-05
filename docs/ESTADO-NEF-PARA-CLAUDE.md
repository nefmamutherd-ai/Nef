# Estado de Nef — para ponerte al día (5 de diciembre de 2026)

> Escrito por el Claude que trabaja el código de Nef con Jacobo (Claude Code), para el Claude con el que Jacobo habla de
> Nef en el chat. Resume qué existe hoy, qué se decidió y qué falta. Tú no ves el código: si algo no cuadra con lo que
> Jacobo te cuente, gana lo que él diga.

## 1. Qué es Nef
- **Nef hace que los clientes vuelvan.** Un punto (chip NFC + QR) en la mesa, la entrada o la máquina; el cliente acerca
  el celular, entra al portal del negocio, y el negocio lo conoce, lo premia y lo recupera cuando deja de venir.
- Producto de **Mamut Herd** (Jacobo López). Nichos: **restaurantes y cafés**, **gimnasios**, **peluquerías/barberías** y
  **lavaderos de motos**.
- **Tino** es otro producto de Mamut Herd (control de caja y equipo para negocios con varios puntos de venta). Se está
  haciendo **Tino Restaurante**, que más adelante reemplazará los pedidos de Nef (ver §4).
- Reglas que nunca se rompen: reseñas sin premio; el azar nunca decide un premio; autorización de datos (Ley 1581);
  monedas solo desde la caja; Nef no toca la plata del negocio.

## 2. Dónde está
- Sitio: **nef-73r.pages.dev** (Cloudflare). Hoy publica la rama `desarrollo` y usa la **base de datos de pruebas**.
- La **base de datos de producción ya está creada y cargada** (tablas, permisos, demos), pero **todavía no se usa**.
- **Pendiente antes del primer cliente que pague:** crear la rama `main` en GitHub, que Cloudflare publique `main` con la
  base de producción, y crear de nuevo las cuentas (admin y dueños). Son unos 5 minutos de Jacobo.
- **Seguridad:** las contraseñas de las dos bases quedaron escritas en un chat: hay que **cambiarlas**.
- Demos (no salen en Google): Café Luna (café), **Los Fuertes** (restaurante real, prospecto, con su logo y su carta),
  Forja Gym, **REPS** (gimnasio real, prospecto), Barbería El Poste y Lavadero La Espuma. En todas, el botón de WhatsApp
  abre el WhatsApp de Nef (322 473 1560) con "me gustó la demo de … y quiero más información".

## 3. Lo que hay hoy (lo más reciente primero)
- **Pedidos desde la mesa** (restaurantes, extra; ver §4).
- **Precios por nicho** en la página principal: una pestaña por nicho, con su color y "Estás viendo: precios para…".
- **"Nuestra historia":** el dueño escribe en su panel un párrafo y una foto opcionales; salen en su portada.
- **Juego mientras esperas el turno** (barbería y lavadero): un juego original de saltar de plataforma en plataforma
  ("Gotita al cielo" en el lavadero, "¡Arriba, Bigotes!" en la barbería). Sin premios.
- **Recuperar la tarjeta del club:** si el cliente escribe su nombre distinto (tildes, apodo, segundo nombre) igual la
  recupera; si no, la caja se la devuelve con un QR. Nunca solo con el número de celular.
- **Tarjeta Nef:** una tarjeta para todos los negocios Nef del cliente (cada negocio con sus propias monedas), perfil
  (nombre, correo y cumpleaños dan monedas extra) y **Explorador Nef** (3 visitas en 3 negocios = bono en cada uno).
  "Próximamente" en Google/Apple Wallet.
- **Gimnasios:**
  - "Encuentra tu máquina": plano en 2D y 3D por piso; el 3D gira e inclina con el dedo.
  - **REPS:** plano del piso 3 de la sede Suba, modelos 3D nuevos (fondos, cruce de poleas, remo, bici de spinning) y
    su horario real de clases.
  - Máquinas de varios usos (las poleas) preguntan **"¿Qué quieres trabajar?"** y muestran un ejercicio por grupo
    muscular, cada uno con su video.
  - "Mis entrenamientos" con una llama de racha animada.
- **Otros:**
  - Cada estilo de negocio tiene su fondo animado.
  - Modo rápido para hora pico (QR que cambia cada 30 s).
  - Aviso "No olvides guardar" en el panel.
  - Turnos en vivo en barbería y lavadero.
  - Animación de la marca Nef al entrar.

## 4. Pedidos desde la mesa (lo último; provisional hasta Tino Restaurante)
- **Por qué:** Los Fuertes preguntó si se podía pedir desde la carta. Jacobo dijo que sí, como servicio aparte.
- **Cómo funciona:**
  - El cliente escanea el QR (o acerca el celular al chip) de su mesa, abre la carta, agrega platos con cantidad y nota,
    y envía. Ve en su celular cómo va: Recibido → En preparación → Listo → Entregado.
  - **La caja** (tablet de la caja y celular del mesero, con el PIN) recibe el pedido con sonido. Los pedidos salen
    agrupados por mesa, con "Cobrar mesa". El flujo normal es **Aceptar → Está listo → Cobrado**; "Cobrado" cierra el
    pedido y suma las monedas si el cliente es del club.
- **Nef recibe y muestra el pedido.** El restaurante cobra y factura en su caja y su programa de siempre. Nef no manda
  nada a cocina ni a impresora, y no factura.
- **Seguridad:** aceptar en la caja es obligatorio; precios y "Agotado hoy" salen de la base; solo se pide si el celular
  tocó el punto de esa mesa en la última hora; 1 pedido por minuto y máximo 3 sin aceptar por celular; máximo 6
  abiertos por mesa; la caja puede **bloquear un celular por el día** (pedidos de broma). Un QR impreso no se puede
  verificar (una foto da el mismo link); la verificación de verdad serían chips NFC firmados (NTAG 424), que quedaron
  para después.
- **Base de datos:** cada pedido pesa menos de 1 KB (≈ 4,5 MB al mes en un restaurante de 12 mesas). Se guardan 13 meses
  y se borran solos. La lista de la caja trae solo lo pendiente (máximo medido: unos 7 KB por revisión).
- **Precio:** **+$35.000 al mes** sobre el plan de restaurante.
- **Decidido con Jacobo:** sin piloto gratis para Los Fuertes; su programa de facturación no importa por ahora; los pasos
  se quedan como están hasta saber qué prefieren.
- **Para mostrarlo:** en un celular `nef-73r.pages.dev/t/demofuertes` (Mesa 5); en otro, `nef-73r.pages.dev/caja/demo-los-fuertes`
  con PIN 1234 → "Pedidos de las mesas".
- **Para usarlo de verdad en Los Fuertes:** pasar Nef a producción (§2), crear su negocio real con el servicio de
  pedidos, 12 chips/QR (uno por mesa, bien numerados) y la tablet de la caja **siempre con la página abierta, la pantalla
  encendida y el volumen arriba**.

## 5. Precios (fuente de verdad: `docs/ventas/precios.md` en el repo)
| Nicho | Mensual | Instalación |
|---|---|---|
| Restaurantes y cafés | Plan Portal $55.000 · **Plan Club $95.000** | $250.000 (10 puntos, carta montada, 5 platos en 3D) |
| Gimnasios | Primera sede $95.000 · cada sede adicional $70.000 | $250.000 por sede (hasta 25 máquinas) |
| Peluquerías/barberías y lavaderos | Plan Turnos $45.000 · **Plan Club $75.000** | $150.000 (5 puntos) |

- Anual: pagas 10 meses. Sin permanencia.
- **Fundadores (3 cupos):** instalación a **$150.000** en restaurantes y gimnasios (primera sede). Antes era $120.000;
  cambió el 1 de diciembre. Barberías y lavaderos todavía no tienen oferta de fundador.
- **Extras:** punto adicional $15.000; plato en 3D $40.000 (5 por $150.000); estudio trimestral $150.000 (el primero
  gratis con Club); **pedidos desde la mesa +$35.000/mes**.
- Referencia de la competencia (para Tino Restaurante): un restaurante paga en la práctica $120.000–$250.000 al mes por
  un POS con mesas y facturación (Fudo, Loggro, Siigo, Toteat, Alegra, Vendty). Está en el repo de Tino,
  `docs/NEGOCIO/precios-competencia-restaurantes.md`.

## 6. Lo que falta
**De Jacobo:**
1. Cambiar las contraseñas de las dos bases de datos.
2. Pasar a producción (`main` + base de producción) antes del primer cliente que pague.
3. Decidir si hay precio de fundador para barberías y lavaderos.

**De REPS:**
4. El dibujo del piso 2 (para las pestañas de pisos).
5. Los videos de cada ejercicio de las poleas.
6. Marca y modelo de su huellero, si quieren que las llegadas se cuenten solas.
7. Si autorizan, los nombres de los instructores.

**De Los Fuertes:**
8. Si compran: su link de reseñas de Google y fotos reales; si no, quitar su demo.

**Para después (anotado, sin construir):**
- **Plano 2.5D de las mesas en la caja:** cada mesa pintada por estado; tocar una mesa abre sus pedidos. Unos 2 días.
- Chips NFC firmados para exigir el toque físico al pedir.
- Tarjeta Nef en Google/Apple Wallet.
- Quitar de la página principal las tarjetas temporales de REPS y Los Fuertes cuando ya no se necesiten.

## 7. Cómo trabaja Jacobo (para hablar con él)
- Escribe rápido y en confianza ("sjsjs" es risa). Todo en **español de Colombia**, frases cortas.
- Quiere que el trabajo avance de corrido y que se anote cada pedido apenas lo hace.
- Le importa mucho que nada "se vea IA": diseños con personalidad propia, nada genérico.
- **Su PC se traba con pruebas pesadas** (11,5 GB de RAM, a veces corre otros proyectos): las pruebas se hacen livianas.
