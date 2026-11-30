// Paquete del sector "gimnasio": textos, botones, tema y palabras. El motor no escribe nada de un sector.
export default {
  "sector": "gimnasio",
  "nombre": "Gimnasio",
  "tema": "energia",
  "instalable": true,
  "palabras": {
    "lugar": "máquina",
    "catalogo": "clases",
    "item": "clase",
    "visita": "entrada",
    "primera": "tu primera llegada"
  },
  "como_gano": [["lugar", "Llega", "y entrena como siempre"], ["qr", "Escanea", "el QR de la recepción"], ["estrella", "Canjea", "tu premio en la recepción"]],
  "botones": [
    {
      "servicio": "catalogo",
      "id": "clases",
      "texto": "Clases de hoy",
      "icono": "calendario",
      "ruta": "/n/{slug}/clases",
      "detalle": "Hoy y toda la semana"
    },
    {
      "servicio": "club",
      "id": "monedas",
      "texto": "Mis entrenamientos",
      "icono": "racha",
      "ruta": "/n/{slug}/club",
      "detalle": "Tu racha y tus premios"
    },
    {
      "servicio": "base",
      "id": "resena",
      "texto": "Déjanos tu reseña",
      "icono": "estrella",
      "ruta": "/c/{slug}/resena",
      "requiere": "resena_url",
      "detalle": "Cuéntale a otros cómo te fue"
    }
  ],
  "baldosa_extra": {
    "texto": "Encuentra tu máquina",
    "detalle": "Nuevo",
    "icono": "lugar",
    "ruta": "/n/{slug}/recorrido"
  },
  "monedas": {
    "modo": "asistencia",
    "plural": "monedas",
    "singular": "moneda"
  },
  "en_riesgo_dias": 10,
  "estadisticas": [
    "visitas_portal",
    "activos",
    "abandono",
    "en_riesgo",
    "inscritos",
    "frecuencia",
    "conversion_resena",
    "uso_maquinas"
  ]
};
