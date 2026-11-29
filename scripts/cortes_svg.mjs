// Ilustraciones de los cortes para la demo de barbería (28/11/2026). Sin fotos: un retrato plano, sobrio, con el corte
// como protagonista. Salen en public/assets/demo/cortes/*.svg. Uso: node scripts/cortes_svg.mjs
import fs from 'node:fs';
fs.mkdirSync('public/assets/demo/cortes', { recursive: true });

const PIEL = '#C98B62', PIEL_SOMBRA = '#B07450', PELO = '#1E1A17', FONDO = '#F3EEE6', CAMISA = '#14161C';
const base = (fondoCirculo, pelo, extra = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="600" height="600">
<rect width="400" height="400" fill="${FONDO}"/>
<circle cx="200" cy="205" r="150" fill="${fondoCirculo}"/>
<path d="M200 380c-78 0-132-26-150-62 18-44 70-62 150-62s132 18 150 62c-18 36-72 62-150 62z" fill="${CAMISA}"/>
<path d="M170 262h60v36c-8 14-52 14-60 0z" fill="${PIEL_SOMBRA}"/>
<ellipse cx="200" cy="190" rx="62" ry="76" fill="${PIEL}"/>
<ellipse cx="137" cy="196" rx="11" ry="17" fill="${PIEL_SOMBRA}"/><ellipse cx="263" cy="196" rx="11" ry="17" fill="${PIEL_SOMBRA}"/>
${extra}
${pelo}
<path d="M180 214q20 12 40 0" stroke="${PIEL_SOMBRA}" stroke-width="4" fill="none" stroke-linecap="round"/>
</svg>`;

const CORTES = {
  // Fade: arriba corto con volumen, los lados se desvanecen (bandas cada vez más claras)
  fade: base('#D9C3A5', `<path d="M140 168c0-52 26-74 60-74s60 22 60 74c-6-18-14-30-26-36-22 10-48 10-68 0-12 6-20 18-26 36z" fill="${PELO}"/>
<path d="M139 172c2-14 6-24 12-30v34c-6-1-10-2-12-4zM261 172c-2-14-6-24-12-30v34c6-1 10-2 12-4z" fill="${PELO}" opacity=".55"/>`),
  // Pompadour: copete alto hacia atrás
  pompadour: base('#C9B6D8', `<path d="M138 170c-4-58 22-96 74-100 40-3 60 26 52 56-4 16-10 30-4 46-8-22-24-30-48-30-26 0-48 8-60 28z" fill="${PELO}"/>
<path d="M150 98c20-24 64-30 88-10" stroke="#3A332D" stroke-width="5" fill="none" stroke-linecap="round"/>`),
  // Militar (buzz): casi al ras
  militar: base('#B9D3C6', `<path d="M139 176c0-50 26-76 61-76s61 26 61 76c-8-26-30-40-61-40s-53 14-61 40z" fill="${PELO}" opacity=".7"/>`),
  // Cresta: franja alta al centro, lados rapados
  cresta: base('#F0B9A4', `<path d="M184 150c-6-44 2-74 16-90 14 16 22 46 16 90-10-6-22-6-32 0z" fill="${PELO}"/>
<path d="M140 176c2-30 14-50 34-60M260 176c-2-30-14-50-34-60" stroke="${PELO}" stroke-width="6" opacity=".35" fill="none"/>`),
  // Barba perfilada con corte clásico de lado
  barba: base('#E8CF8E', `<path d="M138 172c-2-50 24-80 62-80 40 0 64 30 62 78-12-24-40-38-78-36-20 2-36 14-46 38z" fill="${PELO}"/>
<path d="M150 124l46-8" stroke="${FONDO}" stroke-width="4" opacity=".5"/>`,
    `<path d="M140 200c4 40 28 66 60 66s56-26 60-66c-8 18-22 26-36 26h-48c-14 0-28-8-36-26z" fill="${PELO}"/>
<path d="M176 222q24-10 48 0" stroke="${PELO}" stroke-width="10" stroke-linecap="round" fill="none"/>`),
  // Bob: melena a la mandíbula con capul
  bob: base('#BFD7EA', `<path d="M128 214c-8-82 20-128 72-128s80 46 72 128c-6 18-18 26-30 26 6-30 2-62-8-86-24 10-60 10-86 0-10 24-14 56-8 86-12 0-24-8-12-26z" fill="#5A3624"/>
<path d="M150 136c26 14 74 14 100 0" stroke="#7A4C33" stroke-width="6" fill="none" stroke-linecap="round"/>`),
};
const NOMBRES = {};
for (const [k, svg] of Object.entries(CORTES)) { fs.writeFileSync(`public/assets/demo/cortes/${k}.svg`, svg); NOMBRES[k] = `/assets/demo/cortes/${k}.svg`; }
console.log('ok', Object.keys(CORTES).join(', '));
