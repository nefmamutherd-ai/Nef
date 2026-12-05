# Propuesta: pedidos desde la mesa (para pensar, definir y probar)

> Para el Claude que trabaja Nef con Jacobo. Lo escribió el Claude que trabaja **Tino** (otro producto de
> Mamut Herd) el 2 dic 2026, después de hablarlo con Jacobo. **Es una propuesta, no una decisión**: léela
> contra `docs/PRODUCTO.md` (que manda), defínela con Jacobo, ajústala, y solo entonces pásala a `PLAN.md`,
> `DECISIONES.md` y una tarjeta en `docs/tareas/`. No se construye nada de esto sin que Jacobo lo apruebe.

## 1. De dónde sale
Jacobo estaba a punto de cerrar **Los Fuertes** (restaurante, 1 sede, unas 12 mesas). Le preguntaron:
**"¿Y también se pueden hacer pedidos?"**. Lo que quieren: que el cliente pida **desde la carta de Nef**, en
su mesa, y que el pedido **aparezca en el panel de Nef**.

Datos que dio Jacobo:
- Tienen **caja y programa para facturar** propios.
- **1 sede**, **~12 mesas**.

La duda de Jacobo: *"Nef es de fidelización, no de eso"*. ¿Va en Nef, en Tino o en un producto nuevo?

## 2. Recomendación: en Nef, como servicio aparte, sin cobrar ni facturar
**Va en Nef**, como un servicio que se vende y se activa por separado (igual que Catálogo o Club), sin
volverlo un sistema de caja.

- **Por qué cabe en Nef:** el punto en la mesa (chip NFC + QR) y la carta ya existen. Pedir es un paso más
  del mismo recorrido del cliente, no otro producto.
- **Por qué le suma a la fidelización** (así no traiciona el "Nef hace que los clientes vuelvan"):
  - Nef sabe **qué pide cada cliente** → "Lo de siempre", "Para ti", platos favoritos, mejor estudio.
  - Al cobrar, las **monedas se suman solas** si el cliente está en el Club (sin decir el número en caja).
  - Menos espera en la mesa → mejor experiencia → más reseñas en el mejor momento.
- **El límite que mantiene la identidad de Nef:** Nef **recibe y muestra** el pedido. La **caja y el
  programa de facturación del restaurante cobran y facturan** como siempre. Nef no cobra en línea, no
  factura, no imprime comandas, no maneja inventario.
- **Por qué no en Tino:** Tino es para controlar la plata y el equipo de negocios con varios puntos de
  venta (conciliación, cuadre de caja, ventas por persona). Los Fuertes tiene una sede y ya tiene caja: no lo
  necesita. Más adelante, Tino podría recibir los pedidos de Nef para un restaurante con varias sedes que sí
  quiera control de caja, pero eso es otro proyecto y no hace falta para cerrar esta venta.

## 3. Cómo funcionaría (primera versión, propuesta)
1. **Cliente, en la carta de Nef de su mesa:** "Agregar" en cada plato, cantidad, nota opcional
   ("sin cebolla"). Ve su pedido, toca "Enviar". **La mesa la pone el chip/QR de esa mesa**: no la escribe.
2. **Panel de Nef → "Pedidos":** pantalla en vivo con aviso sonoro: mesa, hora, platos, notas y total
   aproximado (con los precios de la carta).
3. **Estados**, los cambia el personal: **nuevo → aceptado → listo → entregado** (o **cancelado**, con
   motivo). **Ningún pedido sigue sin que alguien lo acepte** (evita bromas o pedidos falsos).
4. **El cliente ve el estado** en su celular: "Recibido", "En preparación", "Listo".
5. **Se cobra en la caja de siempre.** El personal marca **"Cobrado"**; si el cliente está en el Club, gana
   sus monedas por ese pedido.
6. Lo marcado **"Agotado hoy"** (ya existe) no se puede pedir.

**Fuera de la primera versión:** pago en línea, facturación, impresión de comandas, pantalla de cocina
aparte, domicilios, dividir la cuenta, cambiar de mesa. Se agregan solo si los clientes los piden.

## 4. Lo que hay que definir con Jacobo (antes de construir)
1. **¿Quién mira los pedidos?** Tablet/computador en la caja, o el celular del mesero (afecta el diseño
   del panel y el aviso sonoro).
2. **¿Aceptar cada pedido antes de cocina?** Recomendado: sí. ¿Se puede desactivar por negocio?
3. **¿Se puede pedir sin estar inscrito en el Club?** Propuesta: sí (no ponerle fricción), pero si está
   inscrito, el pedido queda a su nombre y suma monedas.
4. **¿Varias personas en la misma mesa pidiendo a la vez?** Propuesta: cada celular manda su pedido y el
   panel los agrupa por mesa.
5. **Precio del servicio** (como extra de los planes de restaurante) y si entra en la oferta de fundadores.
6. **Nombre en la carta y en el panel** ("Pedir desde la mesa" / "Pedidos").
7. **Datos personales:** si el pedido se asocia al celular del cliente, revisar que cumpla lo que ya dice
   `docs/legal/` (Ley 1581).

## 5. Riesgos que la definición tiene que cubrir
- **Pedidos falsos o desde fuera del local:** solo desde el chip/QR de la mesa, aceptación obligatoria,
  límite de pedidos abiertos por mesa, y quizá vencimiento del enlace de la mesa.
- **Tiempo real:** el panel debe enterarse al instante (suscripción en vivo o consulta frecuente) y no
  perder pedidos si se cae la señal un momento.
- **Hora pico:** la queja que mató el proyecto de Milagros fue que la app "se pegaba" con mala señal. El
  envío del pedido y el panel tienen que ser livianos y avisar claro si algo no se envió.
- **No duplicar:** un pedido reenviado (doble toque, mala señal) no puede entrar dos veces.
- **Seguridad por negocio:** un negocio nunca ve los pedidos de otro (revisar con `/revisar-seguridad`).
- **Lógica de sector:** lo propio de restaurantes va en `lib/sectores/*.js`, no en el motor (regla de Nef).

## 6. Cómo probarlo (para el criterio de "listo")
- Desde un celular, con el QR de la mesa 5 del negocio de demo: agregar 2 platos con nota → enviar → en el
  panel aparece "Mesa 5" con los 2 platos y la nota, con aviso.
- Aceptar → el celular muestra "En preparación". Listo → "Listo". Entregado → se cierra.
- Marcar "Cobrado" con un cliente del Club → sus monedas suben lo que diga la regla de monedas.
- Un plato "Agotado hoy" no se puede agregar.
- Enviar dos veces seguidas (doble toque) → un solo pedido.
- Otro negocio de prueba no ve ese pedido.
- La prueba e2e de Nef (`npm run verificar -- --e2e`) cubre el recorrido completo.

## 7. Tamaño estimado
Como la carta, las mesas (chips/QR) y el panel ya existen: **1 a 2 semanas** para la primera versión,
incluidas las pruebas. Es lo que sirve para cerrar Los Fuertes; lo demás (cocina, impresoras, domicilios,
pago en línea) se decide con clientes reales.

## 8. Definido con Jacobo (02/12/2026)
- **Es PROVISIONAL**: lo reemplazará **Tino Restaurante** (que Jacobo está terminando). Por eso la primera versión es lo
  mínimo: pedido desde la mesa → aceptar → listo → entregado → cobrado. Sin amarrarlo a nada más.
- **Quién lo ve:** la tablet de la caja **y** el celular del mesero (pocos empleados), la misma pantalla, entrando con
  el PIN de la caja (no con la cuenta del dueño). Se reutiliza lo del turno en vivo ("Turnos de hoy").
- **Se puede pedir sin ser del Club.** Si es del Club, al marcar "Cobrado" desde la caja suma su visita (regla 6).
- **Aceptar cada pedido es obligatorio** (evita bromas). Además, solo se pide si el celular tocó el chip/QR de la mesa
  hace poco (1 hora desde el 05/12). Ojo: una foto del QR sí da el mismo link; por eso aceptar en la caja
  es obligatorio, y desde el 05/12 hay límites por celular (1 por minuto, máx. 3 sin aceptar) y "bloquear este celular".
- **Precio aprobado:** extra de **+$35.000 al mes** sobre el plan de restaurante; sin costo extra de instalación (usa
  los chips de las mesas). Costo real para Nef: ≈ $2.000–$5.000 al mes por restaurante (consultas en vivo).
- **Pendiente:** (1) si Los Fuertes entra con piloto gratis de 2 meses (propuesto); (2) preguntarles con qué programa
  facturan y si el mesero escribe ahí cada pedido.
- **CONSTRUIDO el 02/12/2026** ("dale" de Jacobo): ver `docs/DECISIONES.md` (entrada "Pedidos desde la mesa: construido").
- Si se construye, cambiar el FAQ de la landing ("¿Mis clientes pueden pedir desde la mesa? No…").

## 9. Para después (anotado el 05/12/2026, Jacobo: "lo hacemos después")
- **Plano 2.5D de las mesas en la caja:** el local visto en diagonal (SVG + perspectiva CSS, como el plano de los
  gimnasios; liviano, sin 3D pesado), cada mesa pintada por estado (gris libre, rojo que palpita = nuevo, naranja = en
  preparación, verde = listo, azul = falta cobrar), globito con número de pedidos y total; tocar la mesa abre sus pedidos
  con "Cobrar mesa"; botón plano/lista. Ubicación de las mesas: cuadrícula automática y, en el panel, arrastrarlas a su
  lugar una vez (guardar x, y por tag). Usa la misma lista que ya trae la caja (sin consultas extra). ≈ 2 días.
