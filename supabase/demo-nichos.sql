-- =====================================================================
--  DEMOS de los nichos nuevos (28/11/2026): Barbería El Poste y Lavadero La Espuma. Datos de ejemplo.
--  Generado por scripts/demo_nichos.mjs (no editar a mano). Idempotente. Caja con PIN 1234.
-- =====================================================================

-- ---------- Barbería El Poste ----------
insert into public.negocios (id, empresa_id, slug, nombre, descripcion, color, sector, servicios, ubicacion_etiqueta,
  resena_url, whatsapp, moneda_plural, moneda_singular, bienvenida, monedas_por_visita, tema)
values ('d0000000-0000-4000-8000-0000000000b1', 'd0000000-0000-4000-8000-000000000001', 'demo-barberia', 'Barbería El Poste', 'Cortes y barba · demostración', '#C8312B', 'peluqueria',
  '{"base":true,"catalogo":true,"club":true,"estudio":false}', 'Chapinero', 'https://www.google.com/maps', '3224731560',
  'monedas', 'moneda', 50, 50, 'barberia')
on conflict (id) do update set slug = excluded.slug, nombre = excluded.nombre, descripcion = excluded.descripcion, color = excluded.color,
  sector = excluded.sector, servicios = excluded.servicios, ubicacion_etiqueta = excluded.ubicacion_etiqueta, tema = excluded.tema, activo = true;
update public.negocios set pin_caja_hash = extensions.crypt('1234', extensions.gen_salt('bf')) where id = 'd0000000-0000-4000-8000-0000000000b1' and pin_caja_hash is null;
insert into public.tags (id, codigo, negocio_id, nombre) values ('d0000000-0000-4000-8000-0000b1600001', 'demobarberia', 'd0000000-0000-4000-8000-0000000000b1', 'Silla 2') on conflict (id) do nothing;
insert into public.categorias (id, negocio_id, nombre, orden) values
  ('d0000000-0000-4000-8000-0000b1200001', 'd0000000-0000-4000-8000-0000000000b1', 'Cortes', 1),
  ('d0000000-0000-4000-8000-0000b1200002', 'd0000000-0000-4000-8000-0000000000b1', 'Barba', 2),
  ('d0000000-0000-4000-8000-0000b1200003', 'd0000000-0000-4000-8000-0000000000b1', 'Extras', 3)
on conflict (id) do update set nombre = excluded.nombre, orden = excluded.orden;
insert into public.productos (id, negocio_id, categoria_id, tipo, nombre, descripcion, precio, etiquetas, destacado, agotado, orden, foto_url) values
  ('d0000000-0000-4000-8000-0000b1100001', 'd0000000-0000-4000-8000-0000000000b1', 'd0000000-0000-4000-8000-0000b1200001', 'servicio', 'Fade', 'Degradado a máquina en los lados, volumen arriba. El que más piden.', 25000, '{}', true, false, 1, '/assets/demo/cortes/fade.svg'),
  ('d0000000-0000-4000-8000-0000b1100002', 'd0000000-0000-4000-8000-0000000000b1', 'd0000000-0000-4000-8000-0000b1200001', 'servicio', 'Corte y barba', 'Tu corte más la barba perfilada a navaja, con toalla caliente.', 38000, '{}', true, false, 2, '/assets/demo/cortes/barba.svg'),
  ('d0000000-0000-4000-8000-0000b1100003', 'd0000000-0000-4000-8000-0000000000b1', 'd0000000-0000-4000-8000-0000b1200001', 'servicio', 'Pompadour', 'Copete alto hacia atrás, con cera mate de la casa.', 30000, '{}', false, false, 3, '/assets/demo/cortes/pompadour.svg'),
  ('d0000000-0000-4000-8000-0000b1100004', 'd0000000-0000-4000-8000-0000000000b1', 'd0000000-0000-4000-8000-0000b1200001', 'servicio', 'Cresta', 'La franja del centro larga y los lados rapados.', 28000, '{}', false, false, 4, '/assets/demo/cortes/cresta.svg'),
  ('d0000000-0000-4000-8000-0000b1100005', 'd0000000-0000-4000-8000-0000000000b1', 'd0000000-0000-4000-8000-0000b1200001', 'servicio', 'Militar', 'Al ras, parejo. Rápido y fresco.', 18000, '{}', false, false, 5, '/assets/demo/cortes/militar.svg'),
  ('d0000000-0000-4000-8000-0000b1100006', 'd0000000-0000-4000-8000-0000000000b1', 'd0000000-0000-4000-8000-0000b1200001', 'servicio', 'Bob (dama)', 'Melena a la mandíbula, con capul o sin él.', 35000, '{}', false, false, 6, '/assets/demo/cortes/bob.svg'),
  ('d0000000-0000-4000-8000-0000b1100007', 'd0000000-0000-4000-8000-0000000000b1', 'd0000000-0000-4000-8000-0000b1200002', 'servicio', 'Perfilado de barba', 'Contornos a navaja y aceite para barba.', 15000, '{}', false, false, 1, null),
  ('d0000000-0000-4000-8000-0000b1100008', 'd0000000-0000-4000-8000-0000000000b1', 'd0000000-0000-4000-8000-0000b1200002', 'servicio', 'Afeitado clásico', 'Con toalla caliente, espuma y navaja.', 20000, '{}', false, false, 2, null),
  ('d0000000-0000-4000-8000-0000b1100009', 'd0000000-0000-4000-8000-0000000000b1', 'd0000000-0000-4000-8000-0000b1200003', 'servicio', 'Cejas', null, 8000, '{}', false, false, 1, null),
  ('d0000000-0000-4000-8000-0000b1100010', 'd0000000-0000-4000-8000-0000000000b1', 'd0000000-0000-4000-8000-0000b1200003', 'servicio', 'Lavado y masaje capilar', null, 10000, '{}', false, false, 2, null),
  ('d0000000-0000-4000-8000-0000b1100011', 'd0000000-0000-4000-8000-0000000000b1', 'd0000000-0000-4000-8000-0000b1200003', 'servicio', 'Diseño o rayitas', 'Líneas a navaja en los lados.', 6000, '{}', false, false, 3, null)
on conflict (id) do update set nombre = excluded.nombre, descripcion = excluded.descripcion, precio = excluded.precio, destacado = excluded.destacado,
  orden = excluded.orden, foto_url = excluded.foto_url, categoria_id = excluded.categoria_id;
insert into public.premios (id, negocio_id, nombre, valor_pesos, orden) values
  ('d0000000-0000-4000-8000-0000b1300001', 'd0000000-0000-4000-8000-0000000000b1', 'Cejas gratis', 8000, 1),
  ('d0000000-0000-4000-8000-0000b1300002', 'd0000000-0000-4000-8000-0000000000b1', 'Lavado y masaje capilar', 10000, 2),
  ('d0000000-0000-4000-8000-0000b1300003', 'd0000000-0000-4000-8000-0000000000b1', 'Perfilado de barba', 15000, 3),
  ('d0000000-0000-4000-8000-0000b1300004', 'd0000000-0000-4000-8000-0000000000b1', 'Un corte por cuenta de la casa', 25000, 4)
on conflict (id) do nothing;
-- Turnos de ejemplo de HOY (se renuevan en cada carga): así la caja y la fila se ven con movimiento
delete from public.turnos where negocio_id = 'd0000000-0000-4000-8000-0000000000b1' and token like 'demo%';
insert into public.turnos (negocio_id, numero, nombre, detalle, etapa, token, creado, actualizado) values
  ('d0000000-0000-4000-8000-0000000000b1', 1, 'Andrés', 'Fade', 1, 'demob11' || md5('demo-barberia' || 0), public._ahora() - interval '48 minutes', public._ahora()),
  ('d0000000-0000-4000-8000-0000000000b1', 2, 'Camilo', 'Corte y barba', 0, 'demob12' || md5('demo-barberia' || 1), public._ahora() - interval '36 minutes', public._ahora()),
  ('d0000000-0000-4000-8000-0000000000b1', 3, null, 'Perfilado', 0, 'demob13' || md5('demo-barberia' || 2), public._ahora() - interval '24 minutes', public._ahora()),
  ('d0000000-0000-4000-8000-0000000000b1', 4, 'Sara', 'Bob', 0, 'demob14' || md5('demo-barberia' || 3), public._ahora() - interval '12 minutes', public._ahora());

-- ---------- Lavadero La Espuma ----------
insert into public.negocios (id, empresa_id, slug, nombre, descripcion, color, sector, servicios, ubicacion_etiqueta,
  resena_url, whatsapp, moneda_plural, moneda_singular, bienvenida, monedas_por_visita, tema)
values ('d0000000-0000-4000-8000-0000000000e1', 'd0000000-0000-4000-8000-000000000001', 'demo-lavadero', 'Lavadero La Espuma', 'Lavado de motos · demostración', '#0E7C8C', 'lavadero',
  '{"base":true,"catalogo":true,"club":true,"estudio":false}', 'Kennedy', 'https://www.google.com/maps', '3224731560',
  'monedas', 'moneda', 50, 50, 'lavadero')
on conflict (id) do update set slug = excluded.slug, nombre = excluded.nombre, descripcion = excluded.descripcion, color = excluded.color,
  sector = excluded.sector, servicios = excluded.servicios, ubicacion_etiqueta = excluded.ubicacion_etiqueta, tema = excluded.tema, activo = true;
update public.negocios set pin_caja_hash = extensions.crypt('1234', extensions.gen_salt('bf')) where id = 'd0000000-0000-4000-8000-0000000000e1' and pin_caja_hash is null;
insert into public.tags (id, codigo, negocio_id, nombre) values ('d0000000-0000-4000-8000-0000e1600001', 'demolavadero', 'd0000000-0000-4000-8000-0000000000e1', 'Bahía 1') on conflict (id) do nothing;
insert into public.categorias (id, negocio_id, nombre, orden) values
  ('d0000000-0000-4000-8000-0000e1200001', 'd0000000-0000-4000-8000-0000000000e1', 'Lavado', 1),
  ('d0000000-0000-4000-8000-0000e1200002', 'd0000000-0000-4000-8000-0000000000e1', 'Cuidado', 2),
  ('d0000000-0000-4000-8000-0000e1200003', 'd0000000-0000-4000-8000-0000000000e1', 'Mientras esperas', 3)
on conflict (id) do update set nombre = excluded.nombre, orden = excluded.orden;
insert into public.productos (id, negocio_id, categoria_id, tipo, nombre, descripcion, precio, etiquetas, destacado, agotado, orden, foto_url) values
  ('d0000000-0000-4000-8000-0000e1100001', 'd0000000-0000-4000-8000-0000000000e1', 'd0000000-0000-4000-8000-0000e1200001', 'servicio', 'Lavado sencillo', 'Espuma activa, enjuague a presión y secado con aire.', 12000, '{}', false, false, 1, null),
  ('d0000000-0000-4000-8000-0000e1100002', 'd0000000-0000-4000-8000-0000000000e1', 'd0000000-0000-4000-8000-0000e1200001', 'servicio', 'Lavado full con desengrase', 'Motor, rines y cadena desengrasados; secado y brillo.', 22000, '{}', false, false, 2, null),
  ('d0000000-0000-4000-8000-0000e1100003', 'd0000000-0000-4000-8000-0000000000e1', 'd0000000-0000-4000-8000-0000e1200001', 'servicio', 'Lavado de motor', 'Desengrase del motor sin tocar lo eléctrico.', 15000, '{}', false, false, 3, null),
  ('d0000000-0000-4000-8000-0000e1100004', 'd0000000-0000-4000-8000-0000000000e1', 'd0000000-0000-4000-8000-0000e1200002', 'servicio', 'Lubricación de cadena', 'Limpieza y lubricante de la cadena.', 8000, '{}', false, false, 1, null),
  ('d0000000-0000-4000-8000-0000e1100005', 'd0000000-0000-4000-8000-0000000000e1', 'd0000000-0000-4000-8000-0000e1200002', 'servicio', 'Polichado y brillo', 'Pule el tanque y las cachas; quita rayones finos.', 35000, '{}', false, false, 2, null),
  ('d0000000-0000-4000-8000-0000e1100006', 'd0000000-0000-4000-8000-0000000000e1', 'd0000000-0000-4000-8000-0000e1200002', 'servicio', 'Hidratación de plásticos', 'Los plásticos negros quedan como nuevos.', 10000, '{}', false, false, 3, null),
  ('d0000000-0000-4000-8000-0000e1100007', 'd0000000-0000-4000-8000-0000000000e1', 'd0000000-0000-4000-8000-0000e1200002', 'servicio', 'Protector cerámico', 'Brillo y protección por 3 meses.', 60000, '{}', false, false, 4, null),
  ('d0000000-0000-4000-8000-0000e1100008', 'd0000000-0000-4000-8000-0000000000e1', 'd0000000-0000-4000-8000-0000e1200003', 'servicio', 'Tinto', null, 2500, '{}', false, false, 1, null),
  ('d0000000-0000-4000-8000-0000e1100009', 'd0000000-0000-4000-8000-0000000000e1', 'd0000000-0000-4000-8000-0000e1200003', 'servicio', 'Gaseosa', null, 4000, '{}', false, false, 2, null),
  ('d0000000-0000-4000-8000-0000e1100010', 'd0000000-0000-4000-8000-0000000000e1', 'd0000000-0000-4000-8000-0000e1200003', 'servicio', 'Agua', null, 3000, '{}', false, false, 3, null),
  ('d0000000-0000-4000-8000-0000e1100011', 'd0000000-0000-4000-8000-0000000000e1', 'd0000000-0000-4000-8000-0000e1200003', 'servicio', 'Empanada', null, 3500, '{}', false, false, 4, null)
on conflict (id) do update set nombre = excluded.nombre, descripcion = excluded.descripcion, precio = excluded.precio, destacado = excluded.destacado,
  orden = excluded.orden, foto_url = excluded.foto_url, categoria_id = excluded.categoria_id;
insert into public.premios (id, negocio_id, nombre, valor_pesos, orden) values
  ('d0000000-0000-4000-8000-0000e1300001', 'd0000000-0000-4000-8000-0000000000e1', 'Lubricación de cadena gratis', 8000, 1),
  ('d0000000-0000-4000-8000-0000e1300002', 'd0000000-0000-4000-8000-0000000000e1', 'Lavado sencillo gratis', 12000, 2),
  ('d0000000-0000-4000-8000-0000e1300003', 'd0000000-0000-4000-8000-0000000000e1', 'Lavado full gratis', 22000, 3)
on conflict (id) do nothing;
-- Turnos de ejemplo de HOY (se renuevan en cada carga): así la caja y la fila se ven con movimiento
delete from public.turnos where negocio_id = 'd0000000-0000-4000-8000-0000000000e1' and token like 'demo%';
insert into public.turnos (negocio_id, numero, nombre, detalle, etapa, token, creado, actualizado) values
  ('d0000000-0000-4000-8000-0000000000e1', 1, 'Diego', 'ABC12D', 2, 'demoe11' || md5('demo-lavadero' || 0), public._ahora() - interval '36 minutes', public._ahora()),
  ('d0000000-0000-4000-8000-0000000000e1', 2, 'Laura', 'XYZ98E', 1, 'demoe12' || md5('demo-lavadero' || 1), public._ahora() - interval '24 minutes', public._ahora()),
  ('d0000000-0000-4000-8000-0000000000e1', 3, null, 'KLM34F', 0, 'demoe13' || md5('demo-lavadero' || 2), public._ahora() - interval '12 minutes', public._ahora());
