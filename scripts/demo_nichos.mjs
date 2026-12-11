// Genera supabase/demo-nichos.sql: demos de los nichos nuevos (28/11/2026). Datos inventados, solo estos negocios.
//   /n/demo-barberia  → Barbería El Poste (peluquería/barbería): "Tu turno" + "Elige tu corte" (ilustraciones propias)
//   /n/demo-lavadero  → Lavadero La Espuma (lavadero de motos): "¿Cómo va mi moto?" + servicios y "mientras esperas"
//   /n/demo-veterinaria → Veterinaria Huellitas (10/12/2026): turno en la sala de espera + servicios ilustrados + club
//   /n/demo-belleza   → Salón Canela (uñas y belleza, 10/12/2026): "Elige tu diseño" + club + cita por WhatsApp
// Uso: node scripts/demo_nichos.mjs
import fs from 'node:fs';
const E = 'd0000000-0000-4000-8000-000000000001';
const q = (s) => (s == null ? 'null' : `'${String(s).replace(/'/g, "''")}'`);
let sql = `-- =====================================================================
--  DEMOS de los nichos nuevos (28/11/2026): Barbería El Poste y Lavadero La Espuma. Datos de ejemplo.
--  Generado por scripts/demo_nichos.mjs (no editar a mano). Idempotente. Caja con PIN 1234.
-- =====================================================================
`;

const NEGOCIOS = [
  {
    id: 'd0000000-0000-4000-8000-0000000000b1', pre: 'b1', slug: 'demo-barberia', nombre: 'Barbería El Poste', sector: 'peluqueria', tema: 'barberia',
    color: '#C8312B', descripcion: 'Cortes y barba · demostración', ubicacion: 'Chapinero', tag: 'demobarberia', lugar: 'Silla 2',
    carta: [
      ['Cortes', [
        ['Fade', 'Degradado a máquina en los lados, volumen arriba. El que más piden.', 25000, true, '/assets/demo/cortes/fade.svg'],
        ['Corte y barba', 'Tu corte más la barba perfilada a navaja, con toalla caliente.', 38000, true, '/assets/demo/cortes/barba.svg'],
        ['Pompadour', 'Copete alto hacia atrás, con cera mate de la casa.', 30000, false, '/assets/demo/cortes/pompadour.svg'],
        ['Cresta', 'La franja del centro larga y los lados rapados.', 28000, false, '/assets/demo/cortes/cresta.svg'],
        ['Militar', 'Al ras, parejo. Rápido y fresco.', 18000, false, '/assets/demo/cortes/militar.svg'],
        ['Bob (dama)', 'Melena a la mandíbula, con capul o sin él.', 35000, false, '/assets/demo/cortes/bob.svg'],
      ]],
      ['Barba', [
        ['Perfilado de barba', 'Contornos a navaja y aceite para barba.', 15000],
        ['Afeitado clásico', 'Con toalla caliente, espuma y navaja.', 20000],
      ]],
      ['Extras', [
        ['Cejas', null, 8000], ['Lavado y masaje capilar', null, 10000], ['Diseño o rayitas', 'Líneas a navaja en los lados.', 6000],
      ]],
    ],
    premios: [['Cejas gratis', 8000], ['Lavado y masaje capilar', 10000], ['Perfilado de barba', 15000], ['Un corte por cuenta de la casa', 25000]],
    turnos: [['Andrés', 'Fade', 1], ['Camilo', 'Corte y barba', 0], [null, 'Perfilado', 0], ['Sara', 'Bob', 0]],
  },
  {
    id: 'd0000000-0000-4000-8000-0000000000e1', pre: 'e1', slug: 'demo-lavadero', nombre: 'Lavadero La Espuma', sector: 'lavadero', tema: 'lavadero',
    color: '#0E7C8C', descripcion: 'Lavado de motos · demostración', ubicacion: 'Kennedy', tag: 'demolavadero', lugar: 'Bahía 1',
    carta: [
      ['Lavado', [
        ['Lavado sencillo', 'Espuma activa, enjuague a presión y secado con aire.', 12000],
        ['Lavado full con desengrase', 'Motor, rines y cadena desengrasados; secado y brillo.', 22000],
        ['Lavado de motor', 'Desengrase del motor sin tocar lo eléctrico.', 15000],
      ]],
      ['Cuidado', [
        ['Lubricación de cadena', 'Limpieza y lubricante de la cadena.', 8000],
        ['Polichado y brillo', 'Pule el tanque y las cachas; quita rayones finos.', 35000],
        ['Hidratación de plásticos', 'Los plásticos negros quedan como nuevos.', 10000],
        ['Protector cerámico', 'Brillo y protección por 3 meses.', 60000],
      ]],
      ['Mientras esperas', [
        ['Tinto', null, 2500], ['Gaseosa', null, 4000], ['Agua', null, 3000], ['Empanada', null, 3500],
      ]],
    ],
    premios: [['Lubricación de cadena gratis', 8000], ['Lavado sencillo gratis', 12000], ['Lavado full gratis', 22000]],
    turnos: [['Diego', 'ABC12D', 2], ['Laura', 'XYZ98E', 1], [null, 'KLM34F', 0]],
  },
  {
    id: 'd0000000-0000-4000-8000-0000000000f2', pre: 'f2', slug: 'demo-veterinaria', nombre: 'Veterinaria Huellitas', sector: 'veterinaria', tema: 'veterinaria',
    color: '#F2765A', descripcion: 'Clínica de mascotas · demostración', ubicacion: 'Cedritos', tag: 'demoveterinaria', lugar: 'Recepción',
    carta: [
      ['Consulta y salud', [
        ['Consulta general', 'Revisión completa, peso y recomendaciones. Con cita o por turno.', 45000, true, '/assets/demo/veterinaria/consulta.svg'],
        ['Vacuna', 'Triple, rabia o la que le toque según su carné.', 38000, true, '/assets/demo/veterinaria/vacuna.svg'],
        ['Desparasitación', 'Interna y externa, según su peso.', 25000, false, '/assets/demo/veterinaria/desparasitacion.svg'],
      ]],
      ['Baño y peluquería', [
        ['Baño medicado', 'Champú según su piel, secado y perfume suave.', 40000, true, '/assets/demo/veterinaria/bano.svg'],
        ['Peluquería canina', 'Corte a tijera o máquina, uñas y oídos.', 55000, false, '/assets/demo/veterinaria/peluqueria.svg'],
      ]],
      ['Tienda', [
        ['Concentrado 2 kg', null, 48000], ['Snacks dentales', null, 15000], ['Collar antipulgas', null, 32000],
      ]],
    ],
    premios: [['Corte de uñas gratis', 10000], ['Desparasitación gratis', 25000], ['Un baño por cuenta de la casa', 40000]],
    turnos: [['Toby', 'Vacuna', 2], ['Luna', 'Consulta', 1], ['Max', 'Baño', 0], [null, 'Consulta', 0]],
  },
  {
    id: 'd0000000-0000-4000-8000-0000000000f3', pre: 'f3', slug: 'demo-belleza', nombre: 'Salón Canela', sector: 'belleza', tema: 'belleza',
    color: '#C2185B', descripcion: 'Uñas y belleza · demostración', ubicacion: 'Usaquén', tag: 'demobelleza', lugar: 'Puesto 2',
    carta: [
      ['Diseños de uñas', [
        ['Francesa', 'La clásica: base natural y punta blanca. Nunca falla.', 35000, true, '/assets/demo/belleza/francesa.svg'],
        ['Nude elegante', 'Tono piel, brillo suave. Para todos los días.', 32000, false, '/assets/demo/belleza/nude.svg'],
        ['Glitter', 'Brillo en todas las uñas o solo en una.', 40000, true, '/assets/demo/belleza/glitter.svg'],
        ['Flores pintadas a mano', 'Florecitas sobre blanco, pintadas una por una.', 48000, false, '/assets/demo/belleza/flores.svg'],
        ['Degradado', 'De rosa a lila, en semipermanente.', 45000, false, '/assets/demo/belleza/ombre.svg'],
        ['Rojo clásico', 'Rojo intenso en semipermanente, dura tres semanas.', 33000, false, '/assets/demo/belleza/rojo.svg'],
      ]],
      ['Manos y pies', [
        ['Manicure tradicional', null, 22000], ['Pedicure spa', 'Exfoliación, masaje y esmalte.', 38000], ['Retiro de semipermanente', null, 12000],
      ]],
      ['Pestañas y cejas', [
        ['Lifting de pestañas', null, 70000], ['Diseño de cejas', null, 25000],
      ]],
    ],
    premios: [['Retiro de semipermanente gratis', 12000], ['Diseño de cejas gratis', 25000], ['Una manicure por cuenta de la casa', 32000]],
    turnos: [],
  },
];

for (const n of NEGOCIOS) {
  const id = (t, k) => `d0000000-0000-4000-8000-0000${n.pre}${t}${String(k).padStart(5, '0')}`;
  sql += `
-- ---------- ${n.nombre} ----------
insert into public.negocios (id, empresa_id, slug, nombre, descripcion, color, sector, servicios, ubicacion_etiqueta,
  resena_url, whatsapp, moneda_plural, moneda_singular, bienvenida, monedas_por_visita, tema)
values (${q(n.id)}, ${q(E)}, ${q(n.slug)}, ${q(n.nombre)}, ${q(n.descripcion)}, ${q(n.color)}, ${q(n.sector)},
  '{"base":true,"catalogo":true,"club":true,"estudio":false}', ${q(n.ubicacion)}, 'https://www.google.com/maps', '3224731560',
  'monedas', 'moneda', 50, 50, ${q(n.tema)})
on conflict (id) do update set slug = excluded.slug, nombre = excluded.nombre, descripcion = excluded.descripcion, color = excluded.color,
  sector = excluded.sector, servicios = excluded.servicios, ubicacion_etiqueta = excluded.ubicacion_etiqueta, tema = excluded.tema, activo = true;
update public.negocios set pin_caja_hash = extensions.crypt('1234', extensions.gen_salt('bf')) where id = ${q(n.id)} and pin_caja_hash is null;
insert into public.tags (id, codigo, negocio_id, nombre) values (${q(id('6', 1))}, ${q(n.tag)}, ${q(n.id)}, ${q(n.lugar)}) on conflict (id) do nothing;
insert into public.categorias (id, negocio_id, nombre, orden) values
${n.carta.map(([c], i) => `  (${q(id('2', i + 1))}, ${q(n.id)}, ${q(c)}, ${i + 1})`).join(',\n')}
on conflict (id) do update set nombre = excluded.nombre, orden = excluded.orden;
`;
  const filas = []; let k = 0;
  n.carta.forEach(([, platos], c) => platos.forEach(([nom, desc, precio, dest, foto], j) => {
    k++;
    filas.push(`  (${q(id('1', k))}, ${q(n.id)}, ${q(id('2', c + 1))}, 'servicio', ${q(nom)}, ${q(desc)}, ${precio}, '{}', ${!!dest}, false, ${j + 1}, ${q(foto || null)})`);
  }));
  sql += `insert into public.productos (id, negocio_id, categoria_id, tipo, nombre, descripcion, precio, etiquetas, destacado, agotado, orden, foto_url) values
${filas.join(',\n')}
on conflict (id) do update set nombre = excluded.nombre, descripcion = excluded.descripcion, precio = excluded.precio, destacado = excluded.destacado,
  orden = excluded.orden, foto_url = excluded.foto_url, categoria_id = excluded.categoria_id;
insert into public.premios (id, negocio_id, nombre, valor_pesos, orden) values
${n.premios.map(([nom, v], i) => `  (${q(id('3', i + 1))}, ${q(n.id)}, ${q(nom)}, ${v}, ${i + 1})`).join(',\n')}
on conflict (id) do nothing;
` + (n.turnos.length ? `-- Turnos de ejemplo de HOY (se renuevan en cada carga): así la caja y la fila se ven con movimiento
delete from public.turnos where negocio_id = ${q(n.id)} and token like 'demo%';
insert into public.turnos (negocio_id, numero, nombre, detalle, etapa, token, creado, actualizado) values
${n.turnos.map(([nom, det, etapa], i) => `  (${q(n.id)}, ${i + 1}, ${q(nom)}, ${q(det)}, ${etapa}, 'demo${n.pre}${i + 1}' || md5(${q(n.slug)} || ${i}), public._ahora() - interval '${(n.turnos.length - i) * 12} minutes', public._ahora())`).join(',\n')};
` : '');
}
fs.writeFileSync('supabase/demo-nichos.sql', sql);
console.log('ok');
