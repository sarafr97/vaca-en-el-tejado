// Mapa de choques y búsqueda de caminos (A*) para moverse con el ratón.
import { CELDA, MUNDO_W, MUNDO_H, MUNDO_X, MUNDO_Y } from '../config.js';
// Cada lugar (el pueblo o un interior) tiene su propia rejilla de choques
export const nuevaRejilla = (x0, y0, w, h) => ({ x0, y0, C: Math.ceil(w / CELDA), F: Math.ceil(h / CELDA), ocupado: new Uint8Array(Math.ceil(w / CELDA) * Math.ceil(h / CELDA)) });
export const PUEBLO = nuevaRejilla(MUNDO_X, MUNDO_Y, MUNDO_W - MUNDO_X, MUNDO_H - MUNDO_Y);
/** Lo que tapan las obras sueltas va en una capa aparte: así, al cambiarlas, no se borra nada de lo que hay en el mapa. */
PUEBLO.obras = new Uint8Array(PUEBLO.ocupado.length);
/** Los límites que tenía el mapa antes de abrirlo. Solo mientras se siembra: así las rocas y las vetas salen en los sitios de siempre. Después se quita. */
PUEBLO.viejo = new Uint8Array(PUEBLO.ocupado.length);
export const LIMITES_VIEJOS = { ...PUEBLO, ocupado: PUEBLO.viejo };
export const OBRAS_SUELTAS = { ...PUEBLO, ocupado: PUEBLO.obras };
/** Por dónde puede ir la barca: el mar de la playa y el lago. */
export const AGUA = nuevaRejilla(MUNDO_X, MUNDO_Y, MUNDO_W - MUNDO_X, MUNDO_H - MUNDO_Y); AGUA.ocupado.fill(1);
/** La planta de arriba de las casas construidas: fuera de ella no se puede pisar. */
export const ALTA = nuevaRejilla(MUNDO_X, MUNDO_Y, MUNDO_W - MUNDO_X, MUNDO_H - MUNDO_Y); ALTA.ocupado.fill(1);
let R = PUEBLO;
export const usarRejilla = r => { R = r; };
/** Hace cuentas en la rejilla del pueblo aunque quien juega esté en un interior. */
export const enPueblo = f => conRejilla(PUEBLO, f);
export function conRejilla(r, f) { const antes = R; R = r; try { return f(); } finally { R = antes; } }

export function bloquear(x, y, w, h, valor = 1, r = R) { // rectángulo en unidades del mundo
  const { C, F, ocupado } = r; x -= r.x0; y -= r.y0;
  for (let f = Math.floor(y / CELDA); f < F && f * CELDA < y + h; f++) for (let c = Math.floor(x / CELDA); c < C && c * CELDA < x + w; c++) {
    const mx = Math.min(x + w, (c + 1) * CELDA) - Math.max(x, c * CELDA), my = Math.min(y + h, (f + 1) * CELDA) - Math.max(y, f * CELDA);
    if (c >= 0 && f >= 0 && mx > 4 && my > 3) ocupado[f * C + c] = valor;
  }
}
const libreCelda = (c, f) => c >= 0 && f >= 0 && c < R.C && f < R.F && !R.ocupado[f * R.C + c] && !(R.obras && R.obras[f * R.C + c]);
/** ¿Cabe un personaje con los pies en este punto? */
export const libre = (x, y) => [[-6, -5], [6, -5], [-6, 1], [6, 1]].every(([a, b]) => libreCelda(Math.floor((x + a - R.x0) / CELDA), Math.floor((y + b - R.y0) / CELDA)));

/** Punto libre más cercano: evita quedarse atrapado al cargar o dentro de un objeto. */
export function cercaLibre(x, y) {
  if (libre(x, y)) return [x, y];
  for (let r = 8; r < 800; r += 8) for (let a = 0; a < 16; a++) { const p = [x + Math.cos(a * Math.PI / 8) * r, y + Math.sin(a * Math.PI / 8) * r]; if (libre(...p)) return p; }
  return [x, y];
}
const recto = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5); for (let i = 0; i <= n; i++) if (!libre(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };

/** Camino hasta el destino o, si no se puede llegar, hasta el punto más próximo. */
export function buscarRuta(x0, y0, x1, y1) {
  const { C, F } = R, cel = (x, y) => [Math.max(0, Math.min(C - 1, Math.floor((x - R.x0) / CELDA))), Math.max(0, Math.min(F - 1, Math.floor((y - R.y0 - 2) / CELDA)))];
  const [ic, jf] = cel(x0, y0), [gc, gf] = cel(x1, y1), ini = jf * C + ic, h = (c, f) => { const a = Math.abs(c - gc), b = Math.abs(f - gf); return Math.max(a, b) + 0.414 * Math.min(a, b); };
  const g = new Float32Array(C * F).fill(Infinity), de = new Int32Array(C * F).fill(-1), monton = [[h(ic, jf), ini]];
  const mete = e => { let i = monton.push(e) - 1; while (i && monton[(i - 1) >> 1][0] > monton[i][0]) { const p = (i - 1) >> 1; [monton[p], monton[i]] = [monton[i], monton[p]]; i = p; } };
  const saca = () => { const r = monton[0], u = monton.pop(); if (monton.length) { monton[0] = u; for (let i = 0; ;) { let m = i; for (const k of [2 * i + 1, 2 * i + 2]) if (k < monton.length && monton[k][0] < monton[m][0]) m = k; if (m === i) break; [monton[m], monton[i]] = [monton[i], monton[m]]; i = m; } } return r; };
  g[ini] = 0; let mejor = ini, hm = h(ic, jf);
  while (monton.length) {
    const [fv, n] = saca(), c = n % C, f = (n - c) / C, hh = h(c, f);
    if (fv > g[n] + hh + 0.01) continue;
    if (hh < hm) { hm = hh; mejor = n; } if (hh === 0) break;
    for (let dc = -1; dc <= 1; dc++) for (let df = -1; df <= 1; df++) {
      if (!dc && !df || !libreCelda(c + dc, f + df) || (dc && df && !(libreCelda(c + dc, f) && libreCelda(c, f + df)))) continue;
      const m = (f + df) * C + c + dc, k = g[n] + (dc && df ? 1.414 : 1);
      if (k < g[m] - 0.001) { g[m] = k; de[m] = n; mete([k + h(c + dc, f + df), m]); }
    }
  }
  const pts = []; for (let n = mejor; n !== ini && n >= 0; n = de[n]) pts.unshift([R.x0 + (n % C + 0.5) * CELDA, R.y0 + (Math.floor(n / C) + 0.5) * CELDA + 2]);
  if (hm === 0 && libre(x1, y1)) { if (pts.length) pts.pop(); pts.push([x1, y1]); }
  // Endereza el camino saltando puntos con paso libre
  const sal = []; let a = [x0, y0], i = 0;
  while (i < pts.length) { let j = i; for (let k = Math.min(pts.length - 1, i + 40); k > i; k--) if (recto(a, pts[k])) { j = k; break; } a = pts[j]; sal.push(a); i = j + 1; }
  return sal;
}
/** Función que dice si a un punto del pueblo se puede llegar andando desde x,y. */
export function alcanzables(x, y) {
  const { C, F, ocupado, viejo, x0, y0 } = PUEBLO, visto = new Uint8Array(C * F), cola = [Math.floor((y - y0) / CELDA) * C + Math.floor((x - x0) / CELDA)]; visto[cola[0]] = 1;
  while (cola.length) { const n = cola.pop(), c = n % C; for (const m of [c && n - 1, c < C - 1 && n + 1, n - C, n + C]) if (m > 0 && m < C * F && !visto[m] && !ocupado[m] && !viejo?.[m]) { visto[m] = 1; cola.push(m); } }
  const bien = (c, f) => c > 0 && f > 0 && c < C - 1 && f < F - 1 && visto[f * C + c]; return (a, b) => { const c = Math.floor((a - x0) / CELDA), f = Math.floor((b - y0) / CELDA); return [-1, 0, 1].every(i => [-1, 0, 1].every(k => bien(c + i, f + k))); };
}
