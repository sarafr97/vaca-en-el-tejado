// La tapia que marca el final del mapa: piedra seca al oeste, al norte y al este. Es el único límite, y se ve.
import { azarCon, G, Obra } from './obra.js';
import { LINDE } from '../datos/zonas.js';

const PIEDRAS = ['#d8ccc0', '#c9bcb2', '#e3d8cb', '#bfb4b0', '#d3c3b0'], TRAMO = 12;
/** Un trozo de tapia de largo L, a lo largo de x, con piedras sueltas y losas arriba. */
function trozo(o, L, e, r) {
  const n = Math.round(L / 0.75); for (let i = 0; i < n; i++) { const x = (i + 0.5) * L / n; for (let j = 0; j < 2; j++) o.pon(G.caja(L / n * (0.94 + r() * 0.1), 0.36, 0.5 - j * 0.06, 0.09), PIEDRAS[Math.floor(r() * 5)], { x: x + (j ? L / n / 2 : 0), y: 0.17 + j * 0.33, ry: (r() - 0.5) * 0.1 }, 0.3); if (i % 2 === 0) o.pon(G.caja(L / n * 2, 0.11, 0.54, 0.04), e.nieve ? '#ffffff' : PIEDRAS[2], { x: x + L / n / 2, y: 0.74, rz: (r() - 0.5) * 0.03 }, 0); }
}
/** Devuelve una malla por tramo, para dibujar solo los que se ven. fin(z): hasta dónde llega al sur, según la x. */
export function tapia(e, mat, fin) {
  const r = azarCon(811), l = [], X0 = LINDE.x0 - 24.3, X1 = LINDE.x1 - 23.7, Z0 = LINDE.y0 - 21.3, pon = (x, z, L, ry) => { const o = new Obra(); o.en({ x, z, ry }, () => trozo(o, L, e, r)); const m = o.malla(mat, { da: false }); m.geometry.computeBoundingSphere(); m.userData.lejos = 44; l.push(m); };
  for (let x = X0; x < X1 - 0.1; x += TRAMO) pon(x, Z0, Math.min(TRAMO, X1 - x), 0);
  for (const x of [X0, X1]) for (let z = Z0, f = fin(x); z < f - 0.1; z += TRAMO) pon(x, z, Math.min(TRAMO, f - z), -Math.PI / 2);
  return l;
}
