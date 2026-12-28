// Las cuatro zonas de la comarca: viñedo, sierra con su cantera, salinas con flamencos y dehesa. Y los pasos que llevan a ellas.
import * as T from '../../lib/three.module.min.js';
import { G, Obra, aclarar, azarCon, material, mezclar, oscurecer } from './obra.js';
import { CALADO, HOJA, copias } from './zonas.js';
import { BALSAS, CANTERA, PENAS, VINAS } from '../datos/zonas.js';

const VIGA = '#a97c5b', MADERA = '#c99b72', CLARA = '#e3bd93', HIERRO = '#6d6480', PIEDRAS = ['#dccdc2', '#cfc0b8', '#e6dacd', '#d8c4ba'], ROCA = ['#bdb6be', '#a9a3ae', '#cdc6c8'], BLANCO = ['#fbf6f1', '#efe6e0', '#f6efe9', '#e4dad6'];
const pick = (l, r) => l[Math.floor(r() * l.length)], nevada = (e, k, q) => (e.nieve ? mezclar(k, '#ffffff', q) : k);
/** Un peñasco de varias piedras, con nieve arriba en invierno. */
function penasco(o, x, z, s, e, r, k = ROCA) {
  for (const [a, b, h, q] of [[0, 0, 0.55, 1], [-0.75, 0.2, 0.3, 0.62], [0.72, 0.28, 0.34, 0.68], [0.1, 0.62, 0.2, 0.5], [-0.2, -0.5, 0.42, 0.7]]) { const c = pick(k, r); o.pon(new T.IcosahedronGeometry(1, 1), (_, y) => (y > 0.45 ? nevada(e, aclarar(c, 0.12), 0.85) : y < -0.2 ? oscurecer(c, 0.12) : c), { x: x + a * s, y: h * s, z: z + b * s, sx: s * q * (0.8 + r() * 0.2), sy: s * q * (0.85 + r() * 0.4), sz: s * q * 0.78, ry: r() * 6, rz: (r() - 0.5) * 0.4 }, 0.12); }
}

export const PONER_COMARCA = {
  lagar(o, x, z) { // tina de pisar uva y su prensa
    o.en({ x, z: z - 0.5 }, () => { for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283; o.pon(G.caja(0.22, 0.62, 0.07, 0.02), i % 3 ? MADERA : CLARA, { x: Math.sin(a) * 0.86, y: 0.36, z: Math.cos(a) * 0.86, ry: a }); } for (const y of [0.18, 0.56]) o.pon(G.aro(0.9, 0.025, 30), HIERRO, { y, rx: Math.PI / 2 }, 0); o.pon(G.tubo(0.82, 0.82, 0.04, 26), '#7f4f94', { y: 0.5 }, 0); for (let i = 0; i < 40; i++) { const a = i * 2.4, q = Math.sqrt(i / 40) * 0.76; o.pon(G.bola(7), i % 3 ? '#8a5fa8' : '#b086c9', { x: Math.cos(a) * q, y: 0.53, z: Math.sin(a) * q, s: 0.05 }, 0); }
      for (const l of [-1, 1]) o.pon(G.caja(0.1, 1.5, 0.1, 0.03), VIGA, { x: l * 1.05, y: 0.75 }); o.pon(G.caja(2.3, 0.12, 0.14, 0.03), VIGA, { y: 1.48 }); for (const l of [-0.3, 0.35]) o.pon(G.tubo(0.012, 0.012, 0.5, 5), '#efe0c2', { x: l, y: 1.22 }, 0); });
  },
  toneles(o, x, z) { for (const [a, b, y] of [[-0.66, 0, 0.4], [0.16, 0.02, 0.4], [0.98, 0, 0.4], [-0.25, 0, 1.06], [0.57, 0, 1.06]]) o.en({ x: x + a - 0.16, y, z: z - 0.42 + b, rx: Math.PI / 2 }, () => { o.pon(G.torno([[0, -0.45], [0.28, -0.45], [0.38, 0], [0.28, 0.45], [0, 0.45]], 18), (q, h) => (Math.abs(h) > 0.44 ? CLARA : MADERA), {}, 0.2); for (const h of [-0.3, 0.3]) o.pon(G.aro(0.335, 0.022, 18), HIERRO, { y: h, rx: Math.PI / 2 }, 0); o.pon(G.tubo(0.035, 0.035, 0.06, 8), VIGA, { y: 0.47, z: 0.14 }, 0); }); },
  grua(o, x, z) { o.en({ x, z: z - 0.3 }, () => { o.pon(G.caja(0.9, 0.16, 0.9, 0.04), VIGA, { y: 0.08 }); o.pon(G.caja(0.2, 3.3, 0.2, 0.04), VIGA, { y: 1.7 }); for (const l of [-1, 1]) o.pon(G.caja(0.09, 1.3, 0.09, 0.02), MADERA, { x: l * 0.3, y: 0.62, rz: l * 0.42 }); o.pon(G.caja(2.9, 0.16, 0.16, 0.03), MADERA, { x: -1, y: 3.2, rz: -0.12 }); o.pon(G.caja(1.5, 0.08, 0.08, 0.02), VIGA, { x: -0.5, y: 2.75, rz: -0.75 }); o.pon(G.aro(0.16, 0.04, 14), HIERRO, { x: -2.3, y: 3.2 }); o.pon(G.tubo(0.018, 0.018, 1.7, 5), '#efe0c2', { x: -2.3, y: 2.3 }, 0); o.pon(G.caja(0.7, 0.46, 0.55, 0.04), BLANCO[0], { x: -2.3, y: 1.24, ry: 0.4 }); o.pon(G.caja(0.74, 0.03, 0.04, 0), '#efe0c2', { x: -2.3, y: 1.48, ry: 0.4 }, 0); }); },
  telescopio(o, x, z) { o.en({ x, z: z - 0.15 }, () => { for (let i = 0; i < 3; i++) o.pon(G.tubo(0.025, 0.03, 1.05, 7), VIGA, { x: Math.sin(i * 2.09) * 0.2, y: 0.5, z: Math.cos(i * 2.09) * 0.2, rx: -Math.cos(i * 2.09) * 0.4, rz: Math.sin(i * 2.09) * 0.4 }); o.en({ y: 1.12, rx: -0.12, ry: -1.9 }, () => { o.pon(G.tubo(0.085, 0.06, 0.8, 14), '#d9a94f', { rx: Math.PI / 2 }); o.pon(G.tubo(0.1, 0.1, 0.12, 14), HIERRO, { z: 0.42, rx: Math.PI / 2 }); o.pon(G.tubo(0.05, 0.06, 0.12, 12), HIERRO, { z: -0.44, rx: Math.PI / 2 }); }); }); },
  hito(o, x, z, e, r) { [0.3, 0.25, 0.2, 0.16, 0.11, 0.07].reduce((y, s, i) => { o.pon(G.bola(10), nevada(e, pick(ROCA, r), i > 3 ? 0.8 : 0), { x: x + (r() - 0.5) * 0.06, y: y + s * 0.45, z: z - 0.2 + (r() - 0.5) * 0.05, sx: s * 1.1, sy: s * 0.5, sz: s, ry: r() * 6 }, 0.1); return y + s * 0.8; }, 0); },
  salero(o, x, z) { for (const [a, b, s] of [[-0.55, -0.35, 0.62], [0.5, -0.45, 0.72], [0, 0.05, 0.45]]) { o.pon(new T.ConeGeometry(1, 1, 22, 4), (q, y, w) => mezclar('#ffffff', '#e3dbe8', 0.5 + 0.5 * Math.sin(q * 9 + w * 7 + y * 5)), { x: x + a, y: s * 0.52, z: z + b, sx: s, sy: s * 1.05, sz: s }, 0.1); } o.en({ x: x + 1.05, z: z + 0.1, rz: -0.3 }, () => { o.pon(G.tubo(0.025, 0.025, 1.1, 7), VIGA, { y: 0.6 }); o.pon(G.caja(0.36, 0.3, 0.04, 0.02), MADERA, { y: 0.14 }); }); },
  caseta(o, x, z, e, r) {
    o.en({ x, z: z - 0.85 }, () => { for (let i = 0; i < 11; i++) o.pon(G.caja(0.19, 1.7, 1.5, 0.02), i % 2 ? '#fffaf0' : '#8fc1dd', { x: -0.95 + i * 0.19, y: 0.85 }); for (const l of [-1, 1]) o.pon(G.caja(1.35, 0.1, 1.9, 0.03), nevada(e, '#e79a78', 0.8), { x: l * 0.56, y: 1.98, rz: -l * 0.5 }); o.pon(G.caja(1.6, 0.5, 1.4, 0.02), '#fffaf0', { y: 1.78, s: 0.92 }); o.pon(G.caja(0.62, 1.25, 0.05, 0.02), '#e79a78', { y: 0.65, z: 0.78 }); o.pon(G.bola(7), '#ffe09a', { x: 0.22, y: 0.65, z: 0.82, s: 0.035 }, 0); for (const [a, g] of [[-0.75, 0.12], [-0.9, 0.2]]) { o.pon(G.tubo(0.022, 0.022, 1.3, 6), VIGA, { x: a, y: 0.66, z: 0.86, rx: -0.12, rz: g }); } o.pon(G.aro(0.13, 0.035, 14), '#e8c987', { x: 0.66, y: 1.2, z: 0.79 }, 0); });
  },
  chozo(o, x, z, e, r) { // piedra redonda y cubierta de paja
    o.en({ x, z: z - 1.05 }, () => { for (let j = 0; j < 4; j++) for (let i = 0; i < 20; i++) { const a = (i + j % 2 / 2) / 20 * 6.283; if (j < 4 && Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < 0.36) continue; o.pon(G.caja(0.38, 0.3, 0.26, 0.07), pick(PIEDRAS, r), { x: Math.sin(a) * 1.12, y: 0.15 + j * 0.29, z: Math.cos(a) * 1.12, ry: a }, 0.1); } o.pon(G.tubo(1.04, 1.04, 1.14, 20), '#7d6a62', { y: 0.57 }, 0); o.pon(G.caja(0.74, 0.12, 0.3, 0.03), VIGA, { y: 1.14, z: 1.1 }); o.pon(G.caja(0.62, 1.02, 0.06, 0.02), '#8a6a52', { y: 0.52, z: 1.08 });
      for (let j = 0; j < 6; j++) { const t = j / 6, q = 1.42 * (1 - t) + 0.05, n = Math.max(7, Math.round(q * 15)); for (let i = 0; i < n; i++) { const a = (i + j % 2 / 2) / n * 6.283; o.pon(G.caja(1, 0.09, 0.56, 0.03), nevada(e, pick(['#e0bf78', '#d3ad62', '#eccf90'], r), j > 1 ? 0.85 : 0.2), { x: Math.sin(a) * q * 0.9, y: 1.22 + t * 1.3, z: Math.cos(a) * q * 0.9, ry: a, rx: 0.78, sx: q * 6.7 / n }, 0.15); } } o.pon(G.bola(10), '#c99d55', { y: 2.55, sx: 0.16, sy: 0.2, sz: 0.16 }, 0.1); });
  },
  abrevadero(o, x, z, e) { o.en({ x, z: z - 0.28 }, () => { for (const l of [-1, 1]) { o.pon(G.caja(2, 0.42, 0.13, 0.04), PIEDRAS[0], { y: 0.21, z: l * 0.3 }); o.pon(G.caja(0.13, 0.42, 0.7, 0.04), PIEDRAS[1], { x: l * 0.96, y: 0.21 }); } o.pon(G.caja(1.84, 0.02, 0.5, 0), mezclar(e.agua, '#5fb0cc', 0.4), { y: 0.34 }, 0); o.pon(G.caja(0.24, 0.95, 0.24, 0.05), PIEDRAS[2], { x: -0.8, y: 0.47, z: -0.45 }); o.pon(G.tubo(0.03, 0.03, 0.3, 7), HIERRO, { x: -0.8, y: 0.78, z: -0.25, rx: Math.PI / 2 }); }); },
  corchos(o, x, z, e, r) { for (let j = 0; j < 5; j++) for (let i = 0; i < 3 - (j > 3); i++) o.pon(G.caja(0.66, 0.11, 0.62, 0.045), (a, y) => mezclar('#b98a62', '#8a6248', 0.5 + 0.5 * Math.sin(a * 23 + y * 40)), { x: x - 0.68 + i * 0.68 + (j % 2) * 0.05 + (j > 3) * 0.3, y: 0.08 + j * 0.125, z: z - 0.38 + (r() - 0.5) * 0.1, ry: (r() - 0.5) * 0.2, rz: (r() - 0.5) * 0.06 }, 0.1); },
};

// ---------- El viñedo ----------
function cepa(o, e) {
  const r = azarCon(41); o.pon(G.torno([[0.07, 0], [0.045, 0.2], [0.05, 0.5], [0, 0.52]], 8), '#8f6a52', { rz: 0.08 }, 0.2); for (const l of [-1, 1]) o.pon(G.tubo(0.022, 0.035, 0.42, 6), '#8f6a52', { x: l * 0.18, y: 0.58, rz: -l * 1.25 }, 0.1); if (e.nieve) return;
  const k = { primavera: ['#a5cc78', '#8dbb6a'], verano: ['#7fae5c', '#94c06c'], otono: ['#d9973f', '#c4633f'] }[e.id] || ['#8dbb6a', '#7fae5c']; for (let i = 0; i < 46; i++) o.hoja((r() - 0.5) * 0.92, 0.5 + r() * 0.5, (r() - 0.5) * 0.34, (r() - 0.5), 0.6, r() - 0.3, 0.13 + r() * 0.05, mezclar(k[i % 2], '#fffbe0', r() * 0.18), r() * 6);
  if (e.id !== 'primavera') for (const [x, z] of [[-0.28, 0.16], [0.05, 0.18], [0.32, 0.13]]) for (let i = 0; i < 10; i++) { const f = Math.floor(i / 4); o.pon(G.bola(5), i % 3 ? '#7f559c' : '#a377c2', { x: x + Math.cos(i * 1.7) * (0.045 - f * 0.012), y: 0.56 - f * 0.05, z: z + Math.sin(i * 1.7) * 0.035, s: 0.034 }, 0); }
}
export function vinedo(e) {
  const g = new T.Group(), c = new Obra(), o = new Obra(), l = [], r = azarCon(71); cepa(c, e); for (const y of VINAS.hileras) { for (let x = VINAS.x + 0.5; x < VINAS.x + VINAS.ancho; x += 0.92) l.push([x - 24, y - 21, (r() - 0.5) * 0.3 + (r() > 0.5 ? 3.14 : 0), 0.95 + r() * 0.2]); for (let x = 0; x <= VINAS.ancho + 0.01; x += VINAS.ancho / 4) o.pon(G.caja(0.09, 1.15, 0.09, 0.02), VIGA, { x: VINAS.x + x - 24, y: 0.57, z: y - 21 }); for (const h of [0.62, 0.98]) o.pon(G.caja(VINAS.ancho, 0.016, 0.016, 0), '#cbb9a0', { x: VINAS.x + VINAS.ancho / 2 - 24, y: h, z: y - 21 }, 0); }
  g.add(copias(c.geometria(), l, HOJA, true), o.malla(CALADO)); return g;
}

// ---------- La sierra ----------
export function sierra(e) {
  const g = new T.Group(), o = new Obra(), r = azarCon(83), { x, y, ancho: W, fondo: D } = CANTERA;
  // Cantera: tres escalones de bloques, con vetas y marcas de cuña
  o.en({ x: x - 24, z: y - 21 }, () => { for (const [z, h, w] of [[0.2, 3.6, W], [1.9, 2.4, W * 0.92], [3.6, 1.2, W * 0.8]]) for (let a = -w / 2, i = 0; a < w / 2 - 0.1; i++) { const l = Math.min(w / 2 - a, 1.1 + r() * 0.9), q = h * (0.88 + r() * 0.16), k = pick(BLANCO, r); o.pon(G.caja(1, 1, 1, 0.03), (px, py) => (py > 0.46 ? nevada(e, '#ffffff', 0.9) : Math.abs(Math.sin(px * 7 + py * 9 + i)) < 0.09 ? '#b9adba' : k), { x: a + l / 2, y: q / 2, z: z + 0.85 + (r() - 0.5) * 0.12, sx: l - 0.03, sy: q, sz: 1.7 }, 0.06); for (let n = 0; n < 2; n++) o.pon(G.caja(0.02, q * 0.8, 0.02, 0), '#cbbfc6', { x: a + l * (0.3 + n * 0.35), y: q * 0.5, z: z + 1.71 }, 0); a += l; }
    for (const [a, b, g1, s] of [[-3.6, 6, 0.4, 0.62], [-2.7, 6.3, 1.2, 0.5], [2.4, 6.1, -0.3, 0.56]]) o.pon(G.caja(1.2, 0.8, 0.9, 0.04), pick(BLANCO, r), { x: a, y: 0.4 * s, z: b, ry: g1, s }); });
  for (const [a, b, s] of PENAS) penasco(o, a - 24, b - 21 - 0.2, s, e, r); g.add(o.malla(CALADO)); return g;
}

// ---------- Las salinas ----------
export function salinas(e) {
  const g = new T.Group(), o = new Obra(), r = azarCon(59); for (const b of BALSAS) { const X = b.x - 24 + b.ancho / 2, Z = b.y - 21 + b.alto / 2; for (const l of [-1, 1]) { o.pon(G.caja(b.ancho + 0.1, 0.12, 0.13, 0.03), MADERA, { x: X, y: 0.03, z: Z + l * b.alto / 2 }); o.pon(G.caja(0.13, 0.12, b.alto, 0.03), MADERA, { x: X + l * b.ancho / 2, y: 0.03, z: Z }); } for (let i = 0; i < 26; i++) { const lado = r() > 0.5, a = (r() - 0.5) * (b.ancho - 0.3), c = (r() - 0.5) * (b.alto - 0.3); o.pon(G.bola(6), '#ffffff', { x: X + (lado ? a : Math.sign(a) * (b.ancho / 2 - 0.12)), y: 0.03, z: Z + (lado ? Math.sign(c) * (b.alto / 2 - 0.12) : c), sx: 0.07 + r() * 0.12, sy: 0.035, sz: 0.06 + r() * 0.07 }, 0.1); } } g.add(o.malla(CALADO));
  // El agua, quieta y de color
  const a = new Obra(); for (const b of BALSAS) a.pon(new T.PlaneGeometry(b.ancho - 0.1, b.alto - 0.1).rotateX(-Math.PI / 2), b.rosa ? '#f3b3c4' : mezclar(e.agua, '#bfe9ea', 0.55), { x: b.x - 24 + b.ancho / 2, y: 0.035, z: b.y - 21 + b.alto / 2 }, 0); g.add(a.malla(material({ hojas: true, agua: { clara: { value: new T.Color('#ffffff') }, escala: 0.6, ritmo: 0.35 } }), { da: false })); return g;
}
/** Un flamenco. alto: con la cabeza en alto o bebiendo. */
export function flamenco(bebe) {
  const o = new Obra(), R = '#f59db2', C = '#fbc2cf'; for (const [x, z, rx, y, l] of [[-0.045, 0, 0, 0.29, 0.58], [0.05, 0.03, 0, 0.42, 0.32]]) o.pon(G.tubo(0.011, 0.013, l, 5), '#ee7f95', { x, y, z, rx }); o.pon(G.bola(6), '#ee7f95', { x: 0.05, y: 0.27, z: 0.03, s: 0.022 }, 0); o.pon(G.tubo(0.01, 0.011, 0.2, 5), '#ee7f95', { x: 0.05, y: 0.3, z: -0.05, rx: 1 }, 0);
  o.pon(G.bola(16), (a, y) => (y > 0.2 ? C : R), { y: 0.68, sx: 0.12, sy: 0.12, sz: 0.2, rx: -0.12 }, 0.1); for (const l of [-1, 1]) o.pon(G.bola(10), l ? '#f7aebf' : R, { x: l * 0.095, y: 0.7, z: -0.05, sx: 0.035, sy: 0.085, sz: 0.17, rx: -0.2 }, 0); o.pon(new T.ConeGeometry(0.06, 0.16, 7), '#e8879c', { y: 0.68, z: -0.24, rx: -1.7 }, 0);
  const cuello = bebe ? [[0.15, 0.74], [0.27, 0.72], [0.35, 0.56], [0.37, 0.36], [0.35, 0.2]] : [[0.16, 0.74], [0.25, 0.82], [0.23, 0.95], [0.17, 1.07], [0.2, 1.2]]; for (let i = 0; i < 16; i++) { const t = i / 15 * 4, j = Math.min(3, Math.floor(t)), f = t - j, a = cuello[j], b = cuello[j + 1]; o.pon(G.bola(8), C, { y: a[1] + (b[1] - a[1]) * f, z: a[0] + (b[0] - a[0]) * f, s: 0.036 }, 0.1); }
  const [hz, hy] = cuello[4]; o.en({ y: hy, z: hz, rx: bebe ? 2 : 0.2 }, () => { o.pon(G.bola(10), R, { z: 0.02, sx: 0.045, sy: 0.045, sz: 0.062 }, 0.1); o.pon(new T.ConeGeometry(0.03, 0.12, 7), (_, y) => (y > 0 ? '#4d3f4a' : '#fff2e6'), { y: -0.03, z: 0.1, rx: 2.3 }, 0); for (const l of [-1, 1]) o.pon(G.bola(5), '#3d2f3d', { x: l * 0.038, y: 0.012, z: 0.035, s: 0.01 }, 0); }); return o;
}

// ---------- La dehesa ----------
/** Un cerdo de la dehesa. Las patas, aparte, para que ande. */
export function cerdo(k = '#5f5360', k2 = '#7d6f7c') {
  const g = new T.Group(), o = new Obra(); o.pon(G.bola(18), (x, y) => (y < -0.5 ? k2 : k), { y: 0.36, sx: 0.22, sy: 0.2, sz: 0.36 }); o.pon(G.bola(14), k, { y: 0.42, z: 0.34, sx: 0.15, sy: 0.15, sz: 0.16 }); o.pon(G.tubo(0.062, 0.07, 0.1, 12), '#c98f94', { y: 0.38, z: 0.5, rx: Math.PI / 2 }, 0); for (const l of [-1, 1]) { o.pon(G.bola(5), '#4d3036', { x: l * 0.024, y: 0.385, z: 0.553, s: 0.011 }, 0); o.pon(G.bola(6), '#fffaf6', { x: l * 0.085, y: 0.48, z: 0.45, s: 0.022 }, 0); o.pon(G.bola(5), '#2d2230', { x: l * 0.088, y: 0.48, z: 0.468, s: 0.013 }, 0); o.pon(G.bola(8), k2, { x: l * 0.11, y: 0.55, z: 0.37, rx: 0.7, rz: l * -0.4, sx: 0.065, sy: 0.022, sz: 0.095 }); } for (let i = 0; i < 9; i++) o.pon(G.bola(5), k2, { x: Math.cos(i * 0.9) * 0.035, y: 0.44 + Math.sin(i * 0.9) * 0.035, z: -0.35 - i * 0.012, s: 0.016 }, 0);
  g.add(o.malla(CALADO)); g.userData.patas = [[-0.12, 0.2], [0.12, 0.2], [-0.12, -0.2], [0.12, -0.2]].map(([x, z]) => { const p = new Obra(); p.pon(G.capsula(0.045, 0.12), k, { y: -0.08 }); p.pon(G.tubo(0.045, 0.048, 0.05, 9), '#3f3540', { y: -0.18 }, 0); const m = p.malla(CALADO); m.position.set(x, 0.21, z); g.add(m); return m; }); return g;
}

// ---------- Los pasos ----------
const PASO = { vinedo: [0.2, 48.25, Math.PI / 2], sierra: [82.6, 25.2, Math.PI / 2], salinas: [74.9, 43.7, 0], dehesa: [80.4, -9.3, Math.PI / 2], toldos: [-0.4, 2.7, Math.PI / 2] };
/** Dos pilares con un arco de madera y un farol; mientras está cerrado, rocas y troncos caídos. */
export function pasoComarca(o, luz, id, abierto, e, r) {
  const [x, y, ry] = PASO[id], piedra = id === 'sierra' ? ROCA : PIEDRAS; o.en({ x: x - 24, z: y - 21, ry }, () => {
    for (const l of [-1, 1]) { for (let j = 0; j < 5; j++) o.pon(G.caja(0.5 - j * 0.02, 0.3, 0.5 - j * 0.02, 0.07), pick(piedra, r), { x: l * 1.45, y: 0.15 + j * 0.29, ry: (r() - 0.5) * 0.2 }); o.pon(G.caja(0.56, 0.1, 0.56, 0.03), nevada(e, PIEDRAS[2], 0.9), { x: l * 1.45, y: 1.5 }); }
    if (!abierto) { if (id === 'sierra') { penasco(o, -0.5, 0, 0.62, e, r); penasco(o, 0.6, 0.15, 0.5, e, r); } else { for (const [a, b, h, g] of [[0, 0, 0.2, 0.12], [0.1, 0.34, 0.2, -0.15], [0, 0.15, 0.52, 0.3]]) { o.pon(G.tubo(0.17, 0.2, 2.5, 11), VIGA, { x: a, y: h, z: b, rz: Math.PI / 2, ry: g, orden: 'YXZ' }, 0.4); for (const l of [-1, 1]) o.pon(G.tubo(0.15, 0.15, 0.03, 11), '#ecd0a6', { x: a + l * 1.25 * Math.cos(g), y: h, z: b - l * 1.25 * Math.sin(g), rz: Math.PI / 2, ry: g, orden: 'YXZ' }, 0); } } return; }
    for (const l of [-1, 1]) o.pon(G.caja(0.13, 1.1, 0.13, 0.03), VIGA, { x: l * 1.45, y: 2.05 }); o.pon(G.caja(3.4, 0.15, 0.17, 0.03), MADERA, { y: 2.6 }); o.pon(G.caja(1.5, 0.4, 0.07, 0.04), CLARA, { y: 2.3 });
    luz.base = o.base; for (const l of [-1.05, 1.05]) { luz.pon(G.caja(0.15, 0.2, 0.15, 0.03), '#ffffff', { x: l, y: 2.3 }, 0); o.pon(G.tubo(0.02, 0.14, 0.09, 6), HIERRO, { x: l, y: 2.44 }); o.pon(G.caja(0.17, 0.03, 0.17, 0.01), HIERRO, { x: l, y: 2.19 }); }
  });
}
/** Lo que se lee en el arco de cada paso. */
export const PASOS_COMARCA = Object.keys(PASO);
