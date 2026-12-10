// Paquete del sector "lavadero" (lavaderos de motos, 28/11/2026). El motor no escribe nada de un sector.
// Lo propio: "¿Cómo va mi moto?" (el estado en vivo: Recibida → Lavando → Secando → Lista, con aviso cuando está lista)
// y los servicios con precio (lavado, desengrase, polichado, cadena) + "mientras esperas".
export default {
  "sector": "lavadero",
  "nombre": "Lavadero de motos",
  "tema": "lavadero",
  "palabras": {
    "lugar": "bahía",
    "catalogo": "servicios",
    "item": "servicio",
    "visita": "lavada",
    "primera": "tu primera lavada"
  },
  "como_gano": [["gota", "Lava tu moto", "con nosotros"], ["qr", "Muestra tu código", "o escanea el QR de la caja"], ["estrella", "Canjea", "tu lavada gratis cuando te alcance"]],
  "botones": [
    { "servicio": "base", "id": "turno", "texto": "¿Cómo va mi moto?", "icono": "gota", "ruta": "/n/{slug}/turno", "detalle": "Te avisamos cuando esté lista" },
    { "servicio": "club", "id": "monedas", "texto": "Mis lavadas", "icono": "regalo", "ruta": "/n/{slug}/club", "detalle": "La quinta, gratis" },
    { "servicio": "base", "id": "resena", "texto": "Déjanos tu reseña", "icono": "estrella", "ruta": "/c/{slug}/resena", "requiere": "resena_url", "detalle": "Cuéntale a otros cómo quedó" }
  ],
  "baldosa_extra": { "texto": "Servicios y precios", "detalle": "Y mientras esperas", "icono": "lista", "ruta": "/n/{slug}/carta" },
  "elige_por_mi": false,
  "turnos": {
    "titulo": "¿Cómo va mi moto?",
    "tomar": "Registrar mi moto",
    "pide_detalle": "Placa de la moto",
    "ejemplo_detalle": "ABC12D",
    "etapas": ["Recibida", "Lavando", "Secando", "¡Lista para recoger!"],
    "aviso": "¡Tu moto está lista! Pasa a recogerla.",
    "minutos_por_turno": 20,
    "juego": { "titulo": "Gotita al cielo", "forma": "gota" }
  },
  "monedas": { "modo": "visita", "plural": "monedas", "singular": "moneda" },
  "en_riesgo_dias": 30,
  "estadisticas": ["visitas_portal", "inscritos", "frecuencia", "recencia", "retorno_30", "en_riesgo", "conversion_resena", "devolucion_real"]
};
