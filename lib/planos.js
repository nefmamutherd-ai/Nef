// Planos de "Encuentra tu máquina" por negocio y por piso (30/11/2026). Son DATOS de cada gimnasio (no lógica): el motor
// (functions/n/[slug]/recorrido.js) los dibuja en 2D y en 3D con el mismo diseño y el caminito.
// Medidas en metros. entrada: dónde está "Estás aquí". puestos: cada máquina del gimnasio cae en uno por su nombre (clave);
// el orden de los puestos es el de los números. ventanas y espejos: líneas sobre las paredes.

// Gimnasio grande de la demostración (Forja): 30 × 20 m, pasillo central desde la entrada
const GRANDE = {
  nombre: 'Piso principal',
  piso: { ancho: 30, alto: 20, entrada: [12.5, 20] },
  zonas: [
    { nombre: 'Zona de pierna', x: 0.6, y: 0.6, w: 11, h: 7 },
    { nombre: 'Cardio', x: 0.6, y: 8.4, w: 11, h: 5 },
    { nombre: 'Pecho y espalda', x: 13.6, y: 0.6, w: 10.2, h: 7 },
    { nombre: 'Peso libre', x: 13.6, y: 8.4, w: 10.2, h: 5.6 },
    { nombre: 'Estiramiento', x: 24.6, y: 5.4, w: 4.8, h: 8.6 },
    { nombre: 'Zona funcional', x: 18, y: 14.8, w: 11.4, h: 4.6 },
  ],
  salas: [
    { nombre: 'Vestidores', x: 24.4, y: 0, w: 5.6, h: 4.6 },
    { nombre: 'Sala de clases', x: 0.6, y: 14.2, w: 7, h: 5.2 },
    { nombre: 'Recepción', x: 8.4, y: 16.8, w: 3.4, h: 2.6 },
    { nombre: 'Hidratación', x: 13.8, y: 16.8, w: 3.4, h: 2.6 },
  ],
  muebles: [
    ...[0, 1, 2, 3].map((k) => ({ x: 1.4 + k * 1.5, y: 16.4, w: 1.1, h: 2.2, forma: 'colchoneta' })),
    ...[0, 1, 2].map((k) => ({ x: 25.4, y: 6.6 + k * 2.4, w: 3.2, h: 1.4, forma: 'colchoneta' })),
    ...[0, 1, 2, 3, 4].map((k) => ({ x: 19 + k * 2, y: 16.6, r: 0.45, forma: 'pesa' })),
    { x: 25.2, y: 0.6, w: 4.2, h: 0.8, forma: 'casillero' },
    { x: 25.2, y: 3.2, w: 4.2, h: 0.8, forma: 'casillero' },
  ],
  puestos: [
    { clave: /prensa/i, x: 1.4, y: 2, w: 2.6, h: 3.6, zona: 'Zona de pierna' },
    { clave: /extensi/i, x: 4.8, y: 2.2, w: 2, h: 2, zona: 'Zona de pierna' },
    { clave: /smith/i, x: 7.8, y: 2, w: 2.6, h: 2.6, zona: 'Zona de pierna' },
    { clave: /femoral/i, x: 4.8, y: 5.2, w: 2, h: 1.6, zona: 'Zona de pierna' },
    { clave: /abduct/i, x: 7.9, y: 5.4, w: 2.2, h: 1.5, zona: 'Zona de pierna' },
    { clave: /press/i, x: 14.4, y: 2.2, w: 2, h: 2.4, zona: 'Pecho y espalda' },
    { clave: /jal[oó]n/i, x: 17.2, y: 2.2, w: 2, h: 2.4, zona: 'Pecho y espalda' },
    { clave: /remo/i, x: 20, y: 2.2, w: 1.8, h: 2.4, zona: 'Pecho y espalda' },
    { clave: /polea/i, x: 14.4, y: 5.4, w: 4.2, h: 1.4, zona: 'Pecho y espalda' },
    { clave: /apertura|pec deck/i, x: 19.8, y: 5.2, w: 2, h: 1.8, zona: 'Pecho y espalda' },
    { clave: /banco/i, x: 14.4, y: 9.8, w: 2.6, h: 1.2, zona: 'Peso libre' },
    { clave: /rack de sentadilla/i, x: 18.6, y: 9.6, w: 2.6, h: 2.2, zona: 'Peso libre' },
    { clave: /mancuern/i, x: 14.2, y: 12.2, w: 6, h: 1.1, zona: 'Peso libre' },
    { clave: /caminad|cardio/i, x: 1.4, y: 9.8, w: 1.2, h: 2.6, zona: 'Cardio', extra: [[3, 9.8], [4.6, 9.8]] },
    { clave: /bici/i, x: 6.6, y: 10.2, w: 1.1, h: 2, zona: 'Cardio', extra: [[8, 10.2]] },
    { clave: /el[ií]ptic/i, x: 9.6, y: 9.8, w: 1.3, h: 2.6, zona: 'Cardio' },
  ],
};

// REPS · sede Suba · 3er piso (dibujo a mano + fotos de Jacobo, 30/11/2026; 31 × 22 m aprox.). Se llega por las escaleras.
// Las máquinas llevan el número del dibujo: 1 fondos, 2 y 4 cruces de poleas con barra de dominadas, 3 jalón al pecho,
// 5 máquina de remo (por la foto; falta que REPS lo confirme). "Objeto" = accesorios (mancuernas ligeras, balones, tapetes).
const REPS_SUBA_3 = {
  nombre: 'Piso 3 · Suba',
  fuera: 'En otro piso',
  piso: { ancho: 31, alto: 22, entrada: [21, 22], entradaTxt: 'Escaleras', pasillo: 8.3 },
  zonas: [
    { nombre: 'Funcional y clases', x: 0.6, y: 0.6, w: 9.6, h: 11.8 },
    { nombre: 'Accesorios', x: 10.6, y: 0.6, w: 2.3, h: 7.2, vertical: true },
    { nombre: 'Máquinas', x: 13.6, y: 8.5, w: 17, h: 8.2 },
    { nombre: 'Bicicletas', x: 2.6, y: 13.2, w: 10.4, h: 3.4 },
  ],
  salas: [
    { nombre: 'Sala de ciclismo', x: 13.2, y: 0, w: 17.8, h: 8 },
    { nombre: 'Bar', x: 0, y: 18.6, w: 5.8, h: 3.4 },
    { nombre: 'Lockers y sauna', x: 5.9, y: 19.4, w: 7.2, h: 2.6 },   // la pared de lockers, con el sauna en la mitad
    { nombre: 'Baño', x: 13.2, y: 18, w: 5.2, h: 4 },
    { nombre: 'Escaleras', x: 18.4, y: 18, w: 5.2, h: 4 },
  ],
  muebles: [
    ...[0, 1, 2, 3].map((k) => ({ x: 11.6, y: 1.2 + k * 1.1, w: 1, h: 0.8, forma: 'colchoneta' })),   // tapetes y steps
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({ x: 14.4 + k * 2, y: 1.6, w: 1, h: 2, forma: 'colchoneta' })),
    ...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => ({ x: 14.4 + k * 2, y: 4.6, w: 1, h: 2, forma: 'colchoneta' })),
    { x: 6, y: 3.4, r: 0.35, forma: 'pesa' },                                                             // saco de boxeo
  ],
  ventanas: [[31, 9.6, 31, 17], [0.4, 0, 9.6, 0]],
  espejos: [[0, 9.6, 0, 14.6]],
  puestos: [
    { clave: /fondos/i, x: 28.2, y: 11.4, w: 2.2, h: 3.4, zona: 'Máquinas' },
    { clave: /cruce de poleas/i, x: 22.6, y: 9.3, w: 2.4, h: 5.6, zona: 'Máquinas' },
    { clave: /jal[oó]n/i, x: 18.5, y: 13.6, w: 2.2, h: 2.3, zona: 'Máquinas' },
    { clave: /cruce de poleas/i, x: 14.4, y: 9.8, w: 2.6, h: 6.2, zona: 'Máquinas' },
    { clave: /m[aá]quina de remo/i, x: 17.6, y: 8.5, w: 3.2, h: 0.7, zona: 'Máquinas' },
    { clave: /spinning/i, x: 3.4, y: 14, w: 1.1, h: 1.9, zona: 'Bicicletas', extra: [[5.2, 14], [7, 14], [8.8, 14], [10.6, 14]] },
    { clave: /accesorios/i, x: 11.3, y: 5.8, w: 1.4, h: 1.6, zona: 'Accesorios' },
  ],
};

const PLANOS = { 'demo-reps': [REPS_SUBA_3] };

// Los pisos del plano de un negocio (si no tiene uno propio, el de la demostración)
export function planosDe(slug) {
  return PLANOS[slug] || [GRANDE];
}
