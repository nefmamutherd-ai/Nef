// Paquete del sector "belleza" (salones de uñas y belleza, 10/12/2026). El motor no escribe nada de un sector.
// Lo propio: "Elige tu diseño" (diseños de uñas ilustrados; aquí "Elige por mí" sí sirve: sugiere un diseño), el club
// ("la sexta manicure va por la casa") y la cita por WhatsApp (Nef no hace reservas: abre el chat del salón).
// Sus clientas vuelven cada 2 o 3 semanas: "quién dejó de venir" es justo lo que más les sirve.
export default {
  "sector": "belleza",
  "nombre": "Salón de uñas y belleza",
  "tema": "belleza",
  "palabras": {
    "lugar": "puesto",
    "catalogo": "diseños y servicios",
    "item": "diseño",
    "visita": "visita",
    "primera": "tu primera visita"
  },
  "como_gano": [["esmalte", "Ven a consentirte", "manos, pies o pestañas"], ["qr", "Muestra tu código", "o escanea el QR de la caja"], ["estrella", "Canjea", "tu manicure gratis cuando te alcance"]],
  "botones": [
    { "servicio": "catalogo", "id": "carta", "texto": "Elige tu diseño", "icono": "esmalte", "ruta": "/n/{slug}/carta", "requiere": "tiene_carta", "detalle": "Mira los diseños y sus precios" },
    { "servicio": "club", "id": "monedas", "texto": "Mis visitas", "icono": "regalo", "ruta": "/n/{slug}/club", "detalle": "La sexta manicure va por la casa" },
    { "servicio": "base", "id": "whatsapp", "texto": "Pide tu cita", "icono": "whatsapp", "ruta": "/c/{slug}/whatsapp", "requiere": "whatsapp", "detalle": "Te respondemos por WhatsApp" }
  ],
  "monedas": { "modo": "visita", "plural": "monedas", "singular": "moneda" },
  "en_riesgo_dias": 30,
  "estadisticas": ["visitas_portal", "inscritos", "frecuencia", "recencia", "retorno_30", "en_riesgo", "conversion_resena", "devolucion_real"]
};
