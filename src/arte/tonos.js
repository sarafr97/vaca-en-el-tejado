// Colores de los cultivos especiales. Un tono recibe un color y un punto (la pieza mide más o menos 1) y devuelve el color nuevo.
// Lo usan los modelos 3D (tres/plantas.js) y los dibujos de la mochila (arte/alimentos.js).
import { ARCO, RAROS } from '../datos/especiales.js';
import { aclarar, limitar, mezclar, oscurecer } from '../nucleo/util.js';

const claro = h => (parseInt(h.slice(1, 3), 16) * 0.3 + parseInt(h.slice(3, 5), 16) * 0.59 + parseInt(h.slice(5, 7), 16) * 0.11) / 255;
const rampa = (...p) => h => { const t = limitar((claro(h) - 0.3) / 0.62, 0, 1) * (p.length - 1), i = Math.min(p.length - 2, Math.floor(t)); return mezclar(p[i], p[i + 1], t - i); };
const tinte = (k, h) => { const l = claro(h) - 0.6; return l > 0 ? aclarar(k, l * 1.3) : oscurecer(k, -l * 0.9); };
const ola = (x, y, z) => Math.sin(x * 9.1 + Math.sin(y * 6.3 + 1) * 1.7 + z * 5.2) + Math.sin(y * 8.3 + z * 7.1 + Math.sin(x * 5.7) * 1.9);
const RAMPAS = { oro: rampa('#a8690f', '#e8a925', '#ffd75e', '#fff6bf'), cristal: rampa('#6fb2d9', '#a9def2', '#dcf7ff', '#ffffff'), luna: rampa('#7283d4', '#a9b9ff', '#dbe4ff', '#ffffff') };
/** clase: "raro" o una mutación. */
export function tono(clase, cultivo) {
  if (RAMPAS[clase]) return RAMPAS[clase]; if (clase === 'cara') return h => h;
  if (clase === 'vaca') return (h, x, y, z = 0) => tinte(ola(x * 0.8 + 0.3, y * 0.8, z * 0.8) > 0.62 ? '#4a3b45' : '#fffaf2', h);
  if (clase === 'galaxia') return (h, x, y, z = 0) => { const t = ola(x * 0.6, y * 0.6, z * 0.6) / 4 + 0.5; return mezclar(tinte(t < 0.5 ? mezclar('#2c2a6b', '#6b43b5', t * 2) : mezclar('#6b43b5', '#e069b8', t * 2 - 1), h), '#241c4d', 0.12); };
  const R = RAROS[cultivo]; if (R.arco) return (h, x, y) => tinte(ARCO[((Math.floor(y * 9 + x * 3) % 6) + 6) % 6], h);
  if (R.k2) return (h, x, y, z) => tinte(Math.sin(Math.atan2(z || 0, x) * 6 + (z == null ? x * 34 : 0)) > 0.25 ? R.k2 : R.k, h); return h => tinte(R.k, h);
}
