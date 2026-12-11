// Paquete del sector "veterinaria" (veterinarias y clínicas de mascotas, 10/12/2026). El motor no escribe nada de un sector.
// Lo propio: "Tu turno" en la sala de espera (En la sala → En consulta → ¡Lista para ir a casa!), el club para el dueño de
// la mascota (el baño gratis) y "Servicios y precios" (consulta, vacunas, baño, peluquería…) con ilustraciones propias.
export default {
  "sector": "veterinaria",
  "nombre": "Veterinaria",
  "tema": "veterinaria",
  "palabras": {
    "lugar": "consultorio",
    "catalogo": "servicios",
    "item": "servicio",
    "visita": "visita",
    "primera": "tu primera visita"
  },
  "como_gano": [["huella", "Ven con tu mascota", "a consulta, vacunas o baño"], ["qr", "Muestra tu código", "o escanea el QR de la caja"], ["estrella", "Canjea", "un baño gratis cuando te alcance"]],
  "botones": [
    { "servicio": "base", "id": "turno", "texto": "Tomar turno", "icono": "reloj", "ruta": "/n/{slug}/turno", "detalle": "Te avisamos cuando sea su turno" },
    { "servicio": "club", "id": "monedas", "texto": "Club de mascotas", "icono": "regalo", "ruta": "/n/{slug}/club", "detalle": "El baño de la sexta visita va por la casa" },
    { "servicio": "base", "id": "resena", "texto": "Déjanos tu reseña", "icono": "estrella", "ruta": "/c/{slug}/resena", "requiere": "resena_url", "detalle": "Cuéntale a otros cómo les fue" }
  ],
  "baldosa_extra": { "texto": "Servicios y precios", "detalle": "Con fotos", "icono": "huella", "ruta": "/n/{slug}/carta" },
  "elige_por_mi": false,
  "turnos": {
    "titulo": "Tu turno",
    "tomar": "Tomar turno",
    "pide_detalle": "¿Cómo se llama tu mascota?",
    "ejemplo_detalle": "Luna, gata",
    "etapas": ["En la sala", "En consulta", "¡Lista para ir a casa!"],
    "aviso": "¡Es su turno! Pasa con tu mascota al consultorio.",
    "minutos_por_turno": 20,
    "juego": { "titulo": "¡Arriba, Pelusa!", "forma": "perrito" }
  },
  "monedas": { "modo": "visita", "plural": "monedas", "singular": "moneda" },
  "en_riesgo_dias": 75,
  "estadisticas": ["visitas_portal", "inscritos", "frecuencia", "recencia", "retorno_30", "en_riesgo", "conversion_resena", "devolucion_real"]
};
