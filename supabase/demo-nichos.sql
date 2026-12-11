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

-- ---------- Veterinaria Huellitas ----------
insert into public.negocios (id, empresa_id, slug, nombre, descripcion, color, sector, servicios, ubicacion_etiqueta,
  resena_url, whatsapp, moneda_plural, moneda_singular, bienvenida, monedas_por_visita, tema)
values ('d0000000-0000-4000-8000-0000000000f2', 'd0000000-0000-4000-8000-000000000001', 'demo-veterinaria', 'Veterinaria Huellitas', 'Clínica de mascotas · demostración', '#F2765A', 'veterinaria',
  '{"base":true,"catalogo":true,"club":true,"estudio":false}', 'Cedritos', 'https://www.google.com/maps', '3224731560',
  'monedas', 'moneda', 50, 50, 'veterinaria')
on conflict (id) do update set slug = excluded.slug, nombre = excluded.nombre, descripcion = excluded.descripcion, color = excluded.color,
  sector = excluded.sector, servicios = excluded.servicios, ubicacion_etiqueta = excluded.ubicacion_etiqueta, tema = excluded.tema, activo = true;
update public.negocios set pin_caja_hash = extensions.crypt('1234', extensions.gen_salt('bf')) where id = 'd0000000-0000-4000-8000-0000000000f2' and pin_caja_hash is null;
insert into public.tags (id, codigo, negocio_id, nombre) values ('d0000000-0000-4000-8000-0000f2600001', 'demoveterinaria', 'd0000000-0000-4000-8000-0000000000f2', 'Recepción') on conflict (id) do nothing;
insert into public.categorias (id, negocio_id, nombre, orden) values
  ('d0000000-0000-4000-8000-0000f2200001', 'd0000000-0000-4000-8000-0000000000f2', 'Consulta y salud', 1),
  ('d0000000-0000-4000-8000-0000f2200002', 'd0000000-0000-4000-8000-0000000000f2', 'Baño y peluquería', 2),
  ('d0000000-0000-4000-8000-0000f2200003', 'd0000000-0000-4000-8000-0000000000f2', 'Tienda', 3)
on conflict (id) do update set nombre = excluded.nombre, orden = excluded.orden;
insert into public.productos (id, negocio_id, categoria_id, tipo, nombre, descripcion, precio, etiquetas, destacado, agotado, orden, foto_url) values
  ('d0000000-0000-4000-8000-0000f2100001', 'd0000000-0000-4000-8000-0000000000f2', 'd0000000-0000-4000-8000-0000f2200001', 'servicio', 'Consulta general', 'Revisión completa, peso y recomendaciones. Con cita o por turno.', 45000, '{}', true, false, 1, '/assets/demo/veterinaria/consulta.svg'),
  ('d0000000-0000-4000-8000-0000f2100002', 'd0000000-0000-4000-8000-0000000000f2', 'd0000000-0000-4000-8000-0000f2200001', 'servicio', 'Vacuna', 'Triple, rabia o la que le toque según su carné.', 38000, '{}', true, false, 2, '/assets/demo/veterinaria/vacuna.svg'),
  ('d0000000-0000-4000-8000-0000f2100003', 'd0000000-0000-4000-8000-0000000000f2', 'd0000000-0000-4000-8000-0000f2200001', 'servicio', 'Desparasitación', 'Interna y externa, según su peso.', 25000, '{}', false, false, 3, '/assets/demo/veterinaria/desparasitacion.svg'),
  ('d0000000-0000-4000-8000-0000f2100004', 'd0000000-0000-4000-8000-0000000000f2', 'd0000000-0000-4000-8000-0000f2200002', 'servicio', 'Baño medicado', 'Champú según su piel, secado y perfume suave.', 40000, '{}', true, false, 1, '/assets/demo/veterinaria/bano.svg'),
  ('d0000000-0000-4000-8000-0000f2100005', 'd0000000-0000-4000-8000-0000000000f2', 'd0000000-0000-4000-8000-0000f2200002', 'servicio', 'Peluquería canina', 'Corte a tijera o máquina, uñas y oídos.', 55000, '{}', false, false, 2, '/assets/demo/veterinaria/peluqueria.svg'),
  ('d0000000-0000-4000-8000-0000f2100006', 'd0000000-0000-4000-8000-0000000000f2', 'd0000000-0000-4000-8000-0000f2200003', 'servicio', 'Concentrado 2 kg', null, 48000, '{}', false, false, 1, null),
  ('d0000000-0000-4000-8000-0000f2100007', 'd0000000-0000-4000-8000-0000000000f2', 'd0000000-0000-4000-8000-0000f2200003', 'servicio', 'Snacks dentales', null, 15000, '{}', false, false, 2, null),
  ('d0000000-0000-4000-8000-0000f2100008', 'd0000000-0000-4000-8000-0000000000f2', 'd0000000-0000-4000-8000-0000f2200003', 'servicio', 'Collar antipulgas', null, 32000, '{}', false, false, 3, null)
on conflict (id) do update set nombre = excluded.nombre, descripcion = excluded.descripcion, precio = excluded.precio, destacado = excluded.destacado,
  orden = excluded.orden, foto_url = excluded.foto_url, categoria_id = excluded.categoria_id;
insert into public.premios (id, negocio_id, nombre, valor_pesos, orden) values
  ('d0000000-0000-4000-8000-0000f2300001', 'd0000000-0000-4000-8000-0000000000f2', 'Corte de uñas gratis', 10000, 1),
  ('d0000000-0000-4000-8000-0000f2300002', 'd0000000-0000-4000-8000-0000000000f2', 'Desparasitación gratis', 25000, 2),
  ('d0000000-0000-4000-8000-0000f2300003', 'd0000000-0000-4000-8000-0000000000f2', 'Un baño por cuenta de la casa', 40000, 3)
on conflict (id) do nothing;
-- Turnos de ejemplo de HOY (se renuevan en cada carga): así la caja y la fila se ven con movimiento
delete from public.turnos where negocio_id = 'd0000000-0000-4000-8000-0000000000f2' and token like 'demo%';
insert into public.turnos (negocio_id, numero, nombre, detalle, etapa, token, creado, actualizado) values
  ('d0000000-0000-4000-8000-0000000000f2', 1, 'Toby', 'Vacuna', 2, 'demof21' || md5('demo-veterinaria' || 0), public._ahora() - interval '48 minutes', public._ahora()),
  ('d0000000-0000-4000-8000-0000000000f2', 2, 'Luna', 'Consulta', 1, 'demof22' || md5('demo-veterinaria' || 1), public._ahora() - interval '36 minutes', public._ahora()),
  ('d0000000-0000-4000-8000-0000000000f2', 3, 'Max', 'Baño', 0, 'demof23' || md5('demo-veterinaria' || 2), public._ahora() - interval '24 minutes', public._ahora()),
  ('d0000000-0000-4000-8000-0000000000f2', 4, null, 'Consulta', 0, 'demof24' || md5('demo-veterinaria' || 3), public._ahora() - interval '12 minutes', public._ahora());

-- ---------- Salón Canela ----------
insert into public.negocios (id, empresa_id, slug, nombre, descripcion, color, sector, servicios, ubicacion_etiqueta,
  resena_url, whatsapp, moneda_plural, moneda_singular, bienvenida, monedas_por_visita, tema)
values ('d0000000-0000-4000-8000-0000000000f3', 'd0000000-0000-4000-8000-000000000001', 'demo-belleza', 'Salón Canela', 'Uñas y belleza · demostración', '#C2185B', 'belleza',
  '{"base":true,"catalogo":true,"club":true,"estudio":false}', 'Usaquén', 'https://www.google.com/maps', '3224731560',
  'monedas', 'moneda', 50, 50, 'belleza')
on conflict (id) do update set slug = excluded.slug, nombre = excluded.nombre, descripcion = excluded.descripcion, color = excluded.color,
  sector = excluded.sector, servicios = excluded.servicios, ubicacion_etiqueta = excluded.ubicacion_etiqueta, tema = excluded.tema, activo = true;
update public.negocios set pin_caja_hash = extensions.crypt('1234', extensions.gen_salt('bf')) where id = 'd0000000-0000-4000-8000-0000000000f3' and pin_caja_hash is null;
insert into public.tags (id, codigo, negocio_id, nombre) values ('d0000000-0000-4000-8000-0000f3600001', 'demobelleza', 'd0000000-0000-4000-8000-0000000000f3', 'Puesto 2') on conflict (id) do nothing;
insert into public.categorias (id, negocio_id, nombre, orden) values
  ('d0000000-0000-4000-8000-0000f3200001', 'd0000000-0000-4000-8000-0000000000f3', 'Diseños de uñas', 1),
  ('d0000000-0000-4000-8000-0000f3200002', 'd0000000-0000-4000-8000-0000000000f3', 'Manos y pies', 2),
  ('d0000000-0000-4000-8000-0000f3200003', 'd0000000-0000-4000-8000-0000000000f3', 'Pestañas y cejas', 3)
on conflict (id) do update set nombre = excluded.nombre, orden = excluded.orden;
insert into public.productos (id, negocio_id, categoria_id, tipo, nombre, descripcion, precio, etiquetas, destacado, agotado, orden, foto_url) values
  ('d0000000-0000-4000-8000-0000f3100001', 'd0000000-0000-4000-8000-0000000000f3', 'd0000000-0000-4000-8000-0000f3200001', 'servicio', 'Francesa', 'La clásica: base natural y punta blanca. Nunca falla.', 35000, '{}', true, false, 1, '/assets/demo/belleza/francesa.svg'),
  ('d0000000-0000-4000-8000-0000f3100002', 'd0000000-0000-4000-8000-0000000000f3', 'd0000000-0000-4000-8000-0000f3200001', 'servicio', 'Nude elegante', 'Tono piel, brillo suave. Para todos los días.', 32000, '{}', false, false, 2, '/assets/demo/belleza/nude.svg'),
  ('d0000000-0000-4000-8000-0000f3100003', 'd0000000-0000-4000-8000-0000000000f3', 'd0000000-0000-4000-8000-0000f3200001', 'servicio', 'Glitter', 'Brillo en todas las uñas o solo en una.', 40000, '{}', true, false, 3, '/assets/demo/belleza/glitter.svg'),
  ('d0000000-0000-4000-8000-0000f3100004', 'd0000000-0000-4000-8000-0000000000f3', 'd0000000-0000-4000-8000-0000f3200001', 'servicio', 'Flores pintadas a mano', 'Florecitas sobre blanco, pintadas una por una.', 48000, '{}', false, false, 4, '/assets/demo/belleza/flores.svg'),
  ('d0000000-0000-4000-8000-0000f3100005', 'd0000000-0000-4000-8000-0000000000f3', 'd0000000-0000-4000-8000-0000f3200001', 'servicio', 'Degradado', 'De rosa a lila, en semipermanente.', 45000, '{}', false, false, 5, '/assets/demo/belleza/ombre.svg'),
  ('d0000000-0000-4000-8000-0000f3100006', 'd0000000-0000-4000-8000-0000000000f3', 'd0000000-0000-4000-8000-0000f3200001', 'servicio', 'Rojo clásico', 'Rojo intenso en semipermanente, dura tres semanas.', 33000, '{}', false, false, 6, '/assets/demo/belleza/rojo.svg'),
  ('d0000000-0000-4000-8000-0000f3100007', 'd0000000-0000-4000-8000-0000000000f3', 'd0000000-0000-4000-8000-0000f3200002', 'servicio', 'Manicure tradicional', null, 22000, '{}', false, false, 1, null),
  ('d0000000-0000-4000-8000-0000f3100008', 'd0000000-0000-4000-8000-0000000000f3', 'd0000000-0000-4000-8000-0000f3200002', 'servicio', 'Pedicure spa', 'Exfoliación, masaje y esmalte.', 38000, '{}', false, false, 2, null),
  ('d0000000-0000-4000-8000-0000f3100009', 'd0000000-0000-4000-8000-0000000000f3', 'd0000000-0000-4000-8000-0000f3200002', 'servicio', 'Retiro de semipermanente', null, 12000, '{}', false, false, 3, null),
  ('d0000000-0000-4000-8000-0000f3100010', 'd0000000-0000-4000-8000-0000000000f3', 'd0000000-0000-4000-8000-0000f3200003', 'servicio', 'Lifting de pestañas', null, 70000, '{}', false, false, 1, null),
  ('d0000000-0000-4000-8000-0000f3100011', 'd0000000-0000-4000-8000-0000000000f3', 'd0000000-0000-4000-8000-0000f3200003', 'servicio', 'Diseño de cejas', null, 25000, '{}', false, false, 2, null)
on conflict (id) do update set nombre = excluded.nombre, descripcion = excluded.descripcion, precio = excluded.precio, destacado = excluded.destacado,
  orden = excluded.orden, foto_url = excluded.foto_url, categoria_id = excluded.categoria_id;
insert into public.premios (id, negocio_id, nombre, valor_pesos, orden) values
  ('d0000000-0000-4000-8000-0000f3300001', 'd0000000-0000-4000-8000-0000000000f3', 'Retiro de semipermanente gratis', 12000, 1),
  ('d0000000-0000-4000-8000-0000f3300002', 'd0000000-0000-4000-8000-0000000000f3', 'Diseño de cejas gratis', 25000, 2),
  ('d0000000-0000-4000-8000-0000f3300003', 'd0000000-0000-4000-8000-0000000000f3', 'Una manicure por cuenta de la casa', 32000, 3)
on conflict (id) do nothing;
