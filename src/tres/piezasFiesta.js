// Piezas sueltas de las fiestas: ramas con flores, calabazas, barriles, abetos, adornos, regalos y muñecos de nieve.
// Las usan el decorado de la plaza (tres/fiestas.js) y los muebles (tres/muebles.js).
import * as T from '../../lib/three.module.min.js';
import { G, aclarar, azarCon, mezclar, oscurecer } from './obra.js';

const VERDE = '#86bd77', FLORES = ['#f59db0', '#ffd766', '#fffaf0', '#c3a4e0'];
/** Una flor pequeña mirando hacia +z. */
export function florecita(o, x, y, z, s, k, centro = '#ffe08a') { o.en({ x, y, z, s }, () => { for (let i = 0; i < 5; i++) o.pon(G.bola(6), k, { x: Math.cos(i * 1.257) * 0.62, y: Math.sin(i * 1.257) * 0.62, sx: 0.5, sy: 0.5, sz: 0.24 }, 0); o.pon(G.bola(6), centro, { z: 0.16, s: 0.36 }, 0); }); }
/** Rama tupida a lo largo de un camino: punto(t) devuelve [x, y, z] para t de 0 a 1. k: color principal de las flores, o null si solo lleva hojas. */
export function matas(o, n, punto, tam, k, verde = VERDE) {
  const r = azarCon(n), K = k ? [k, aclarar(k, 0.45), ...FLORES.filter(f => f !== k).slice(0, 2)] : []; for (let i = 0; i < n; i++) {
    const [x, y, z] = punto(i / (n - 1)), a = r() * 6.28, b = r() * 6.28, q = tam * (0.3 + r() * 0.6), X = x + Math.cos(a) * q, Y = y + Math.sin(a) * q, Z = z + Math.sin(b) * q;
    o.pon(G.bola(6), r() > 0.5 ? verde : r() > 0.5 ? aclarar(verde, 0.18) : oscurecer(verde, 0.12), { x: X, y: Y, z: Z, rx: a, ry: b, sx: tam * 0.42, sy: tam * 0.95, sz: tam * 0.36 }, 0.2); if (k && i % 2 === 0) florecita(o, x + Math.cos(b) * tam * 0.6, y + Math.sin(b) * tam * 0.6, z + tam * 0.85 * (i % 4 ? 1 : 0.6), tam * (0.5 + r() * 0.35), K[(i / 2) % K.length]);
  }
}
export function calabaza(o, x, y, z, s, k = '#f0914b') { o.en({ x, y, z }, () => { for (let i = 0; i < 10; i++) { const a = i * 0.6283; o.pon(G.bola(12), i % 2 ? k : aclarar(k, 0.1), { x: Math.sin(a) * s * 0.5, z: Math.cos(a) * s * 0.5, ry: a, sx: s * 0.4, sy: s * 0.72, sz: s * 0.48 }, 0.3); } o.pon(G.tubo(0.12, 0.2, 0.5, 7), '#7d9a5a', { y: s * 0.8, rz: 0.25, s }); }); }
export function barril(o, x, z, s = 1, k = '#c08a58', tumbado = false) { o.en({ x, z, y: tumbado ? 0.31 * s : 0, s, rx: tumbado ? Math.PI / 2 : 0 }, () => { const y0 = tumbado ? -0.42 : 0; o.pon(G.torno([[0, 0], [0.27, 0], [0.32, 0.2], [0.34, 0.42], [0.32, 0.64], [0.27, 0.84], [0.24, 0.84], [0.24, 0.79], [0, 0.79]], 26), (x, y, z) => (Math.sin(Math.atan2(x, z) * 13) > 0.94 ? oscurecer(k, 0.3) : y > 0.7 && Math.hypot(x, z) < 0.25 ? aclarar(k, 0.3) : k), { y: y0 }, 0.25); for (const [y, r] of [[0.1, 0.302], [0.3, 0.335], [0.54, 0.335], [0.74, 0.302]]) o.pon(G.aro(r, 0.016, 26), '#6d6480', { y: y0 + y, rx: Math.PI / 2, sz: 2 }, 0); }); }
export function racimo(o, x, y, z, s, k = '#8a5fa8') { for (let i = 0; i < 15; i++) { const f = Math.floor(i / 4), a = i * 1.7 + f, q = (0.5 - f * 0.12) * s; o.pon(G.bola(7), i % 3 ? k : aclarar(k, 0.2), { x: x + Math.cos(a) * q, y: y - f * 0.36 * s, z: z + Math.sin(a) * q, s: 0.3 * s }, 0.1); } o.pon(G.bola(7), '#86a85c', { x, y: y + 0.4 * s, z, sx: 0.6 * s, sy: 0.12 * s, sz: 0.5 * s }, 0); }

// ---------- Navidad ----------
const pisosDe = (alto, radio, n, y0) => Array.from({ length: n }, (_, j) => { const h = alto - y0, dy = h / (n + 0.75); return { y: y0 + j * dy, r: radio * (1 - j / (n + 0.55)), h: dy * 1.75 }; });
/** Radio de un abeto a una altura: lo usan los adornos para quedar por fuera. */
export const radioA = (y, alto, radio, n, y0) => pisosDe(alto, radio, n, y0).reduce((m, p) => (y >= p.y && y < p.y + p.h ? Math.max(m, p.r * (1 - (y - p.y) / p.h) ** 0.85) : m), 0.02);
/** Abeto por pisos, con el borde de cada uno ondulado. nieve: de 0 a 1. */
export function abeto(o, alto, radio, k, n = 5, y0 = 0.4, nieve = 0) {
  pisosDe(alto, radio, n, y0).forEach((p, j) => {
    const g = new T.LatheGeometry([[0, 0.12], [0.62, 0.05], [1, 0], [0.97, 0.05], [0.72, 0.26], [0.48, 0.5], [0.24, 0.77], [0, 1]].map(q => new T.Vector2(q[0], q[1])), 44), a = g.attributes.position, puntas = 13 - j;
    for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), q = Math.hypot(x, z), an = Math.atan2(x, z), w = Math.cos(an * puntas + j * 1.3) * q * q; a.setXYZ(i, x * p.r * (1 + w * 0.1), p.y + y * p.h - w * p.h * 0.13, z * p.r * (1 + w * 0.1)); } g.computeVertexNormals();
    o.pon(g, (x, y, z) => { const t = (y - p.y) / p.h, an = Math.atan2(x, z), q = 0.5 + 0.5 * Math.sin(an * 31 + y * 26); return nieve && q * 0.4 + t * 0.5 + Math.cos(an * puntas + j * 1.3) * 0.18 > 1.02 - nieve * 0.62 ? '#f7fbfb' : mezclar(oscurecer(k, 0.22), aclarar(k, 0.1), t * 0.55 + q * 0.4); }, {}, 0);
  });
}
/** Un adorno colgado, mirando hacia fuera. */
export function adorno(o, tipo, s) {
  const bola = k => { o.pon(G.bola(14), k, { s }, 0.1); o.pon(G.bola(6), '#ffffff', { x: -s * 0.35, y: s * 0.4, z: s * 0.78, s: s * 0.2 }, 0); o.pon(G.tubo(0.3, 0.3, 0.3, 8), '#f2d272', { y: s * 1.05, s }, 0); };
  ({ bola: () => bola('#d9435a'), dorada: () => bola('#f0bf4a'), azul: () => bola('#6fa6dc'),
    campana: () => { o.pon(G.torno([[0, 1.1], [0.35, 1], [0.55, 0.3], [0.7, -0.5], [1, -0.85], [0.9, -0.95], [0, -0.8]].reverse(), 18), '#f2c14e', { s }, 0.2); o.pon(G.bola(8), '#b98a3a', { y: -s, s: s * 0.28 }, 0); },
    galleta: () => { const K = '#c98a4d'; o.pon(G.bola(10), K, { y: s * 0.75, sx: s * 0.52, sy: s * 0.5, sz: s * 0.2 }, 0); o.pon(G.bola(10), K, { y: -s * 0.1, sx: s * 0.5, sy: s * 0.72, sz: s * 0.2 }, 0); for (const l of [-1, 1]) { o.pon(G.bola(8), K, { x: l * s * 0.55, y: s * 0.12, sx: s * 0.45, sy: s * 0.24, sz: s * 0.18, rz: l * 0.4 }, 0); o.pon(G.bola(8), K, { x: l * s * 0.35, y: -s * 0.8, sx: s * 0.26, sy: s * 0.42, sz: s * 0.18, rz: l * 0.3 }, 0); o.pon(G.bola(6), '#fffaf2', { x: l * s * 0.18, y: s * 0.82, z: s * 0.2, s: s * 0.09 }, 0); } for (const y of [0.1, -0.25]) o.pon(G.bola(6), '#d9435a', { y: s * y, z: s * 0.2, s: s * 0.11 }, 0); },
    lazo: () => { for (const l of [-1, 1]) { o.pon(G.bola(10), '#d9435a', { x: l * s * 0.75, y: s * 0.15, rz: l * 0.35, sx: s * 0.75, sy: s * 0.5, sz: s * 0.25 }, 0.2); o.pon(G.caja(0.42, 1.2, 0.12, 0.05), '#d9435a', { x: l * s * 0.36, y: -s * 0.75, rz: l * 0.3, s }); } o.pon(G.bola(8), '#b9304a', { z: s * 0.15, s: s * 0.32 }, 0); },
    copo: () => { for (let i = 0; i < 3; i++) o.en({ rz: i * 1.047 }, () => { o.pon(G.capsula(0.11, 1.8), '#eef9ff', { s }, 0); for (const l of [-1, 1]) for (const q of [-1, 1]) o.pon(G.capsula(0.09, 0.4), '#d3effb', { y: l * s * 0.72, x: q * s * 0.2, rz: -q * l * 0.8, s }, 0); }); },
    caramelo: () => { for (let i = 0; i < 9; i++) { const a = Math.max(0, i - 5) * 0.95; o.pon(G.bola(8), i % 2 ? '#d9435a' : '#fffaf2', i < 6 ? { y: s * (-1 + i * 0.34), s: s * 0.27 } : { x: s * 0.38 * (1 - Math.cos(a)), y: s * (0.7 + Math.sin(a) * 0.42), s: s * 0.27 }, 0); } },
  }[tipo] || (() => bola('#d9435a')))();
}
export const TIPOS_ADORNO = ['bola', 'dorada', 'campana', 'azul', 'galleta', 'bola', 'lazo', 'dorada', 'copo', 'caramelo'];
/** Reparte bombillas (en luz) y adornos (en o) por un abeto, y le pone la estrella. */
export function adornosDe(o, luz, alto, radio, y0, bombillas, n, r, { tipos = TIPOS_ADORNO, color = i => ['#ffd98a', '#ff9d9d', '#9ddcff', '#b6f0a8'][i % 4], s = 0.055, pisos = 5, frente = null } = {}) {
  const en = (i, tot, fuera) => { const y = y0 + (alto - y0) * (0.05 + 0.8 * ((frente == null ? i * 0.618 : i * 0.7549 + 0.35) % 1) ** 1.25), a = frente == null ? i * 2.39996 + 0.4 : frente + ((i * 0.5698 + 0.5) % 1 - 0.5) * 4.6; return { y, a, q: radioA(y, alto, radio, pisos, y0) * fuera }; };
  for (let i = 0; i < bombillas; i++) { const v = i / bombillas, y = y0 + (alto - y0) * (0.03 + v * 0.86), a = v * 6.283 * (pisos + 0.5), q = radioA(y, alto, radio, pisos, y0) * 1.03; luz.pon(G.bola(7), color(i), { x: Math.sin(a) * q, y, z: Math.cos(a) * q, s: s * 0.62 }, 0); }
  for (let i = 0; i < n; i++) { const p = en(i, n, 1.02); o.en({ x: Math.sin(p.a) * p.q, y: p.y, z: Math.cos(p.a) * p.q, ry: p.a }, () => adorno(o, tipos[i % tipos.length], s)); }
  luz.en({ y: alto + s * 1.3 }, () => estrella(luz, s * 2.6));
}
export function estrella(o, s, k = '#ffdf7a') { const f = new T.Shape(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5, q = i % 2 ? s * 0.46 : s; f[i ? 'lineTo' : 'moveTo'](Math.sin(a) * q, Math.cos(a) * q); } o.pon(G.losa(f, s * 0.22, s * 0.08), k, { z: -s * 0.11 }, 0); }
export function regalo(o, x, z, s, k, lazo, ry = 0) { o.en({ x, z, ry, s }, () => { o.pon(G.caja(0.42, 0.32, 0.36, 0.03), k, { y: 0.16 }, 0.15); o.pon(G.caja(0.45, 0.08, 0.39, 0.025), aclarar(k, 0.12), { y: 0.33 }, 0); o.pon(G.caja(0.08, 0.385, 0.4, 0.01), lazo, { y: 0.186 }, 0); o.pon(G.caja(0.46, 0.385, 0.08, 0.01), lazo, { y: 0.186 }, 0); for (const l of [-1, 1]) o.pon(G.bola(10), lazo, { x: l * 0.08, y: 0.42, rz: l * 0.5, sx: 0.1, sy: 0.055, sz: 0.045 }, 0.2); o.pon(G.bola(8), lazo, { y: 0.4, s: 0.035 }, 0); }); }
/** Muñeco de nieve. v: aspecto (0 a 4). */
export function muneco(o, s = 1, v = 0, bufanda) {
  const N = '#fbfdff', K = bufanda || ['#e2604f', '#6fae9e', '#f2c14e', '#8a7fb0', '#6fa6cc'][v % 5]; o.en({ s }, () => {
    o.pon(G.bola(22), N, { y: 0.36, sx: 0.46, sy: 0.4, sz: 0.44 }, 0.18); o.pon(G.bola(20), N, { y: 0.88, sx: 0.34, sy: 0.31, sz: 0.33 }, 0.15); o.pon(G.bola(20), N, { y: 1.31, sx: 0.27, sy: 0.255, sz: 0.26 }, 0.12);
    for (const l of [-1, 1]) { o.pon(G.bola(8), '#4b3a4a', { x: l * 0.09, y: 1.37, z: 0.24, s: 0.03 }, 0); o.pon(G.bola(8), '#f7b6b0', { x: l * 0.15, y: 1.28, z: 0.215, sx: 0.04, sy: 0.025, sz: 0.015 }, 0); o.en({ x: l * 0.3, y: 0.95, rz: -l * 0.95 }, () => { o.pon(G.tubo(0.014, 0.02, 0.42, 6), '#9a7048', { y: 0.2 }); o.pon(G.tubo(0.009, 0.012, 0.13, 5), '#9a7048', { x: 0.04, y: 0.36, rz: -0.8 }); }); }
    o.pon(new T.ConeGeometry(0.035, 0.2, 10), '#f0914b', { y: 1.3, z: 0.33, rx: Math.PI / 2 }, 0); for (let i = 0; i < 5; i++) o.pon(G.bola(6), '#4b3a4a', { x: (i - 2) * 0.045, y: 1.205 + Math.abs(i - 2) * 0.013, z: 0.243, s: 0.013 }, 0); for (const y of [0.98, 0.84, 0.5]) o.pon(G.bola(8), '#4b3a4a', { y, z: y > 0.6 ? 0.325 : 0.425, s: 0.03 }, 0);
    o.pon(G.aro(0.23, 0.06, 26), K, { y: 1.1, rx: Math.PI / 2, sz: 0.85 }, 0); o.pon(G.caja(0.13, 0.32, 0.05, 0.02), K, { x: 0.14, y: 0.93, z: 0.3, rz: 0.15, rx: -0.1 }); o.pon(G.caja(0.132, 0.05, 0.055, 0.02), aclarar(K, 0.5), { x: 0.16, y: 0.82, z: 0.315, rz: 0.15, rx: -0.1 }, 0);
    if (v % 5 === 1) { o.pon(G.tubo(0.32, 0.32, 0.03, 22), '#5a4668', { y: 1.5 }); o.pon(G.tubo(0.2, 0.21, 0.28, 20), '#5a4668', { y: 1.64 }); o.pon(G.tubo(0.216, 0.216, 0.06, 20), K, { y: 1.55 }, 0); } else if (v % 5 === 2) { o.pon(G.torno([[0.27, 1.4], [0.25, 1.52], [0.16, 1.6], [0, 1.63]], 22), '#f7dda3', {}, 0.1); o.pon(G.tubo(0.44, 0.44, 0.025, 26), '#f0d08f', { y: 1.42 }, 0); }
    else if (v % 5 === 3) for (const l of [-1, 1]) { o.pon(G.capsula(0.018, 0.2), '#a5744c', { x: l * 0.13, y: 1.62, rz: -l * 0.35 }); o.pon(G.capsula(0.014, 0.09), '#a5744c', { x: l * 0.21, y: 1.66, rz: -l * 1 }); } else { o.pon(G.torno([[0.255, 1.41], [0.25, 1.5], [0.17, 1.6], [0, 1.65]], 24), K, {}, 0.1); o.pon(G.aro(0.245, 0.045, 24), aclarar(K, 0.55), { y: 1.42, rx: Math.PI / 2 }, 0); o.pon(G.bola(10), aclarar(K, 0.55), { y: 1.68, s: 0.07 }, 0); }
  });
}
export function monton(o, x, z) { o.en({ x, z }, () => { for (const [a, b, s] of [[0, 0, 1], [0.38, 0.12, 0.62], [-0.36, 0.16, 0.56], [0.1, 0.32, 0.5]]) o.pon(G.bola(16), '#fbfdff', { x: a, z: b, y: 0.06, sx: 0.5 * s, sy: 0.42 * s, sz: 0.44 * s }, 0.16); }); }
