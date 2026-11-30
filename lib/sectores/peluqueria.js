// Paquete del sector "peluqueria" (peluquerías y barberías, 28/11/2026). El motor no escribe nada de un sector.
// Lo propio: "Tu turno" (fila virtual: el cliente escanea al llegar, ve cuántos van antes y el celular le avisa) y
// "Elige tu corte" (el catálogo de cortes con fotos, para mostrárselo al barbero).
export default {
  "sector": "peluqueria",
  "nombre": "Peluquería / barbería",
  "tema": "barberia",
  "palabras": {
    "lugar": "silla",
    "catalogo": "cortes y servicios",
    "item": "servicio",
    "visita": "corte",
    "primera": "tu primer corte"
  },
  "como_gano": [["tijeras", "Córtate", "con tu barbero de siempre"], ["qr", "Muestra tu código", "o escanea el QR de la caja"], ["estrella", "Canjea", "tu corte gratis cuando te alcance"]],
  "botones": [
    { "servicio": "base", "id": "turno", "texto": "Tomar turno", "icono": "reloj", "ruta": "/n/{slug}/turno", "detalle": "Mira cuántos van antes que tú" },
    { "servicio": "club", "id": "monedas", "texto": "Mis cortes", "icono": "regalo", "ruta": "/n/{slug}/club", "detalle": "El sexto, por cuenta de la casa" },
    { "servicio": "base", "id": "resena", "texto": "Déjanos tu reseña", "icono": "estrella", "ruta": "/c/{slug}/resena", "requiere": "resena_url", "detalle": "Cuéntale a otros cómo te quedó" }
  ],
  "baldosa_extra": { "texto": "Elige tu corte", "detalle": "Fotos", "icono": "tijeras", "ruta": "/n/{slug}/carta" },
  "turnos": {
    "titulo": "Tu turno",
    "tomar": "Tomar turno",
    "pide_detalle": "¿Qué te vas a hacer? (opcional)",
    "ejemplo_detalle": "Corte y barba",
    "etapas": ["En la fila", "¡Te toca!"],
    "aviso": "¡Es tu turno! Pasa a la silla.",
    "minutos_por_turno": 25,
    "juego": { "titulo": "Atrapa las tijeras", "forma": "tijeras" }
  },
  "monedas": { "modo": "visita", "plural": "monedas", "singular": "moneda" },
  "en_riesgo_dias": 35,
  "estadisticas": ["visitas_portal", "inscritos", "frecuencia", "recencia", "retorno_30", "en_riesgo", "conversion_resena", "devolucion_real"]
};
