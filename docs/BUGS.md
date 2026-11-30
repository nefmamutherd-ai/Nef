# Bugs

IDs consecutivos B-001, B-002… Estado: abierto · arreglado (con commit) · descartado.

| ID | Qué pasa | Cómo reproducir | Estado |
|---|---|---|---|
| — | (vacío) | | |
- 2026-11-23 · Hoja de la carta: al cerrar con Escape quedaban dos cierres programados (el de la hoja y el del "atrás"); si se abría otro plato
  rápido, el cierre viejo la escondía. La prueba e2e fallaba a veces. Arreglo: `hoja()` cancela el cierre pendiente al abrir (`nef-rpc.js`).
- 2026-11-23 · `tests/e2e.mjs` quedó con su contenido duplicado por un `String.replace` cuyo texto tenía `$'` (en JS inserta "lo que
  sigue a la coincidencia"). `verificar` contó esos 17 casos repetidos y subió `tests/minimo.json` a 56. Se restauró `e2e.mjs`
  desde git y `minimo.json` al valor del último commit (39): no se quitó ninguna prueba real. Lección: en scripts de parche, usar
  `replace(a, () => b)` o el editor, nunca un texto de reemplazo con `$`.

## 30/11/2026 · "Cerrar" de la hoja de la caja no cerraba (Los Fuertes, reportado por Jacobo)
- Causa: la animación de entrada de la marca (`html.pt-llegando .pt-pagina > *`) también animaba las hojas inferiores y el
  fondo; con `fill: both` la animación dejaba `transform` fijo y la hoja no se podía mover (ni cerrar), y mientras
  animaba quedaba corrida 34 px hacia abajo, con el botón fuera de la pantalla en monitores bajos.
- Arreglo: la entrada animada excluye `.pt-hoja`, `.pt-fondo`, `.pt-toast` y `dialog`; la clase `pt-llegando` se quita al
  terminar la intro (3,2 s). Probado: abrir "Cobrar con QR" en 1366×640 y cerrar con "Cerrar".
