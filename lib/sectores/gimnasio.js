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
  // Rediseño "Acerca el celular." (19/12/2026): lo primero son el video de cada máquina y el mapa del gimnasio; las clases
  // (los gimnasios ya manejan sus horarios) y la reseña quedan abajo, como filas.
  "botones": [
    {
      "servicio": "base",
      "id": "maquinas",
      "texto": "Cómo se usa cada máquina",
      "icono": "reproducir",
      "ruta": "/n/{slug}/recorrido#maquinas",
      "detalle": "El video de cada una"
    },
    {
      "servicio": "base",
      "id": "mapa",
      "texto": "Encuentra tu máquina",
      "icono": "lugar",
      "ruta": "/n/{slug}/recorrido",
      "detalle": "El mapa del gimnasio"
    },
    {
      "servicio": "club",
      "id": "monedas",
      "texto": "Mis entrenamientos",
      "icono": "racha",
      "ruta": "/n/{slug}/club",
      "detalle": "Tu racha y tus premios"
    }
  ],
  "secundarios": [
    {
      "servicio": "catalogo",
      "id": "clases",
      "texto": "Clases de la semana",
      "icono": "calendario",
      "ruta": "/n/{slug}/clases",
      "detalle": "Horarios y cupos"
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
