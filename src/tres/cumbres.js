// Las montañas del fondo, detrás de la sierra. Aparte, porque las usa el terreno.
import * as T from '../../lib/three.module.min.js';
import { azarCon, mezclar } from './obra.js';

/** Las cumbres del fondo, detrás de la sierra. No se llega: son paisaje. */
export function cumbres(o, e) {
  const r = azarCon(97); for (const [x, z, s, h] of [[118, -44, 13, 17], [124, -24, 14, 22], [118, -7, 11, 15], [126, 8, 15, 21], [117, 24, 10, 12], [118, -70, 14, 19], [116, -92, 14, 20], [94, -100, 14, 17], [70, -104, 13, 14]]) for (let i = 0; i < 3; i++) { const q = i ? 0.5 + r() * 0.25 : 1, H = h * q; o.pon(new T.ConeGeometry(1, 1, 9, 5), (a, y, b) => { const t = y + 0.5 + Math.sin(a * 9 + b * 7) * 0.06; return t > (e.nieve ? 0.35 : 0.68) ? '#ffffff' : t > 0.34 ? mezclar('#a9a3b4', '#c6c0c8', 0.5 + 0.5 * Math.sin(a * 13 + y * 20)) : mezclar('#8fa08c', e.hierbaOscura, 0.45); }, { x: x + (i ? (r() - 0.5) * s * 1.7 : 0), y: H / 2 - 1, z: z + (i ? (r() - 0.5) * s * 1.7 : 0), sx: s * q, sy: H, sz: s * q, ry: r() * 6 }, 0); }
}
