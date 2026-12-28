// Muebles de los oficios nuevos en 3D: mirando hacia delante (+z) y centrados en las casillas que ocupan.
import { G, aclarar, oscurecer } from './obra.js';

const oso = (o, x, y, z, e = 1, k = '#d9a273') => o.en({ x, y, z, s: e }, () => {
  o.pon(G.bola(14), k, { y: 0.13, sx: 0.12, sy: 0.13, sz: 0.1 }); o.pon(G.bola(10), aclarar(k, 0.45), { y: 0.13, z: 0.05, sx: 0.075, sy: 0.085, sz: 0.06 }, 0); o.pon(G.bola(14), k, { y: 0.33, sx: 0.11, sy: 0.1, sz: 0.1 }); o.pon(G.bola(8), aclarar(k, 0.45), { y: 0.31, z: 0.085, sx: 0.05, sy: 0.038, sz: 0.035 }, 0); o.pon(G.bola(6), '#4b3a4a', { y: 0.325, z: 0.118, s: 0.013 }, 0);
  for (const s of [-1, 1]) { o.pon(G.bola(8), k, { x: s * 0.08, y: 0.42, s: 0.042 }); o.pon(G.bola(6), '#4b3a4a', { x: s * 0.042, y: 0.355, z: 0.092, s: 0.013 }, 0); o.pon(G.bola(8), k, { x: s * 0.12, y: 0.17, z: 0.05, sx: 0.045, sy: 0.075, sz: 0.045, rz: s * 0.6 }); o.pon(G.bola(8), k, { x: s * 0.08, y: 0.035, z: 0.1, sx: 0.05, sy: 0.05, sz: 0.07 }); } o.pon(G.bola(6), '#e8607c', { y: 0.235, z: 0.1, sx: 0.05, sy: 0.022, sz: 0.02 }, 0);
});
const peonza = (o, x, y, z, k, e = 1) => o.en({ x, y, z, s: e, rz: 0.35 }, () => { o.pon(G.torno([[0, 0], [0.02, 0.02], [0.11, 0.12], [0.1, 0.17], [0.03, 0.2], [0.02, 0.27], [0, 0.27]], 14), (_, q) => (q > 0.1 && q < 0.15 ? '#fffaf2' : k)); });
/** Un armazón de baldas contra la pared; poner(fila, altura): lo que va en cada una. */
function baldas(o, k, poner) {
  const h = 1.86; for (const x of [-0.93, 0.93]) o.pon(G.caja(0.09, h, 0.5, 0.03), k, { x, y: h / 2, z: -0.2 }, 0.2); o.pon(G.caja(1.9, h, 0.04, 0.01), aclarar(k, 0.3), { y: h / 2, z: -0.43 }); o.pon(G.caja(2, 0.08, 0.56, 0.03), aclarar(k, 0.12), { y: h, z: -0.2 }, 0);
  for (let n = 0; n < 4; n++) { const y = 0.12 + n * 0.44; o.pon(G.caja(1.82, 0.06, 0.48, 0.02), k, { y, z: -0.2 }, 0); poner(n, y + 0.03); }
}
const JARRO = [[0, 0], [0.09, 0], [0.13, 0.1], [0.06, 0.22], [0.08, 0.27], [0.06, 0.27]], CUENCO = [[0, 0], [0.06, 0], [0.14, 0.11], [0.12, 0.11], [0, 0.03]], FRASCO = [[0, 0], [0.08, 0], [0.09, 0.03], [0.085, 0.14], [0.035, 0.18], [0.03, 0.22]];
export const MUEBLES_OFICIOS = {
  /** Vitrina de mostrador con cristal: helados y dulces a la vista. */
  vitrina(o, k, luz) {
    o.pon(G.caja(1.92, 0.5, 0.84, 0.05), k, { y: 0.3 }, 0.3); for (let i = 0; i < 6; i++) o.pon(G.caja(0.15, 0.4, 0.02, 0.01), '#fffaf2', { x: -0.8 + i * 0.32, y: 0.3, z: 0.42 }, 0); o.pon(G.caja(1.84, 0.05, 0.78, 0.02), '#f5eee8', { y: 0.57 }, 0);
    ['#f59db0', '#fbe3a4', '#8a5a42', '#b4d08a', '#a592d0', '#fffaf2'].forEach((c, i) => { const x = -0.72 + i * 0.288; o.pon(G.caja(0.26, 0.07, 0.36, 0.02), '#c3d3dd', { x, y: 0.62, z: 0.14 }, 0); for (let j = 0; j < 4; j++) o.pon(G.bola(8), c, { x: x + (j % 2 ? 0.05 : -0.05), y: 0.665, z: 0.06 + Math.floor(j / 2) * 0.15, sx: 0.075, sy: 0.05, sz: 0.09 }); });
    for (let i = 0; i < 5; i++) { const x = -0.7 + i * 0.35; o.pon(G.tubo(0.075, 0.055, 0.09, 12), '#f4a89a', { x, y: 0.885, z: -0.22 }); o.pon(G.bola(8), i % 2 ? '#fff0f4' : '#f7c6d3', { x, y: 0.95, z: -0.22, sx: 0.085, sy: 0.06, sz: 0.085 }); o.pon(G.bola(6), '#e2435a', { x, y: 1.01, z: -0.22, s: 0.026 }, 0); } o.pon(G.caja(1.84, 0.03, 0.3, 0.01), '#dcebf2', { y: 0.83, z: -0.22 }, 0);
    for (const x of [-0.93, 0.93]) { o.pon(G.caja(0.04, 0.62, 0.04, 0.01), aclarar(k, 0.3), { x, y: 0.86, z: 0.38 }, 0); o.pon(G.caja(0.04, 0.62, 0.04, 0.01), aclarar(k, 0.3), { x, y: 0.86, z: -0.38 }, 0); } o.pon(G.caja(1.94, 0.05, 0.84, 0.02), aclarar(k, 0.3), { y: 1.18 }, 0); luz.pon(G.caja(1.7, 0.03, 0.06, 0.01), '#ffe6b0', { y: 1.14, z: 0.3 }, 0);
  },
  juguetes(o, k) {
    baldas(o, k, (n, y) => {
      if (n === 0) { for (let i = 0; i < 3; i++) { const c = ['#e8806f', '#8fc1dd', '#ffdf98'][i], x = -0.55 + i * 0.55; o.pon(G.caja(0.42, 0.12, 0.2, 0.04), c, { x, y: y + 0.12, z: -0.16 }); o.pon(G.caja(0.2, 0.1, 0.18, 0.03), aclarar(c, 0.4), { x: x - 0.02, y: y + 0.22, z: -0.16 }); for (const a of [-0.12, 0.12]) o.pon(G.tubo(0.055, 0.055, 0.03, 12), '#4b3a4a', { x: x + a, y: y + 0.055, z: -0.05, rx: Math.PI / 2 }, 0); } }
      else if (n === 1) { oso(o, -0.6, y, -0.16, 0.8); oso(o, 0, y, -0.16, 0.8, '#f3d2a8'); oso(o, 0.6, y, -0.16, 0.8, '#b79ad3'); }
      else if (n === 2) { ['#e8607c', '#6fae9e', '#ffd76a', '#8fc1dd', '#b79ad3'].forEach((c, i) => peonza(o, -0.7 + i * 0.36, y, -0.15, c)); }
      else for (let i = 0; i < 9; i++) o.pon(G.caja(0.13, 0.13, 0.13, 0.02), ['#e8806f', '#ffdf98', '#8fc1dd', '#a9d6bd'][i % 4], { x: -0.62 + (i % 5) * 0.31 + (i > 4 ? 0.12 : 0), y: y + 0.065 + (i > 4 ? 0.13 : 0), z: -0.16, ry: i * 0.5 });
    });
  },
  cacharros(o, k) {
    const K = ['#d08c66', '#6fa9c4', '#e9a15f', '#8fb58a', '#f2e2cc', '#c97f86'];
    baldas(o, k, (n, y) => { for (let i = 0; i < 5; i++) { const x = -0.7 + i * 0.35, c = K[(i * 2 + n) % 6]; if (n === 3 || (i + n) % 2) o.pon(G.torno(CUENCO, 16), c, { x, y, z: -0.16, s: 1.05 }, 0.2); else o.pon(G.torno(JARRO, 16), (_, q) => (Math.abs(q - 0.1) < 0.018 ? '#fffaf2' : c), { x, y, z: -0.17, s: n === 1 ? 1.25 : 1.05 }, 0.2); } });
  },
  frascos(o, k) {
    const K = ['#f7a9c0', '#ffd9a0', '#b79ad3', '#a9d6bd', '#8fc1dd', '#f6e28a'];
    baldas(o, k, (n, y) => { for (let i = 0; i < 6; i++) { const x = -0.74 + i * 0.295, c = K[(i + n * 2) % 6], e = 0.9 + ((i * 3 + n) % 3) * 0.16; if (n === 0 && i % 2) { o.pon(G.bola(10), '#cdb8e6', { x, y: y + 0.09, z: -0.16, sx: 0.09, sy: 0.1, sz: 0.08 }); o.pon(G.bola(8), '#8a7fb0', { x, y: y + 0.19, z: -0.16, sx: 0.05, sy: 0.035, sz: 0.05 }, 0); } else { o.pon(G.torno(FRASCO, 12), (_, q) => (q > 0.15 ? '#eef6fa' : c), { x, y, z: -0.16, s: e }, 0.15); o.pon(G.bola(8), '#ffd479', { x, y: y + 0.24 * e, z: -0.16, s: 0.04 * e }, 0); } } });
  },
  caballito(o, k) {
    for (const x of [-0.17, 0.17]) o.pon(G.aro(0.62, 0.035, 20, 1.5), oscurecer('#d3a578', 0.1), { x, y: 0.66, ry: Math.PI / 2, rz: -Math.PI / 2 - 0.75, orden: 'YXZ' }); for (const x of [-0.16, 0.16]) for (const z of [-0.2, 0.2]) o.pon(G.tubo(0.05, 0.04, 0.42, 8), k, { x, y: 0.28, z, rx: z * -0.5 });
    o.pon(G.bola(16), k, { y: 0.56, sx: 0.2, sy: 0.19, sz: 0.34 }); o.pon(G.capsula(0.105, 0.22), k, { y: 0.76, z: 0.3, rx: 0.5 }); o.pon(G.capsula(0.09, 0.14), k, { y: 0.94, z: 0.44, rx: 1.75 }); for (let i = 0; i < 6; i++) o.pon(G.bola(8), '#6d4c41', { y: 1.03 - i * 0.075, z: 0.3 - i * 0.03, s: 0.06 }); for (const s of [-1, 1]) { o.pon(G.bola(6), k, { x: s * 0.06, y: 1.06, z: 0.36, sx: 0.03, sy: 0.06, sz: 0.03 }); o.pon(G.bola(6), '#4b3a4a', { x: s * 0.085, y: 0.97, z: 0.45, s: 0.018 }, 0); }
    o.pon(G.bola(12), '#e8806f', { y: 0.72, z: -0.02, sx: 0.17, sy: 0.06, sz: 0.2 }); o.pon(G.capsula(0.045, 0.2), '#6d4c41', { y: 0.52, z: -0.38, rx: -0.5 }); o.pon(G.tubo(0.022, 0.022, 0.42, 8), '#d3a578', { y: 0.86, z: 0.33, rz: Math.PI / 2 });
  },
  torno(o, k) {
    for (const x of [-0.8, 0.8]) for (const z of [-0.32, 0.32]) o.pon(G.tubo(0.05, 0.045, 0.62, 8), oscurecer(k, 0.15), { x, y: 0.31, z }); o.pon(G.caja(1.8, 0.08, 0.84, 0.03), k, { y: 0.64 }, 0); o.pon(G.tubo(0.05, 0.05, 0.5, 8), '#8f9db1', { x: -0.3, y: 0.36 }); o.pon(G.tubo(0.34, 0.34, 0.07, 24), oscurecer(k, 0.25), { x: -0.3, y: 0.14 }); o.pon(G.tubo(0.27, 0.27, 0.05, 24), '#c3b0a0', { x: -0.3, y: 0.71 }, 0);
    o.pon(G.torno([[0, 0], [0.1, 0], [0.17, 0.13], [0.09, 0.27], [0.11, 0.33], [0.09, 0.33], [0.07, 0.26]], 20), (_, y) => (Math.sin(y * 90) > 0.6 ? '#c17c56' : '#d08c66'), { x: -0.3, y: 0.735 }, 0.2); o.pon(G.bola(12), '#c17c56', { x: 0.36, y: 0.75, z: -0.12, sx: 0.17, sy: 0.12, sz: 0.15 }); o.pon(G.torno(CUENCO, 14), '#8fc1dd', { x: 0.62, y: 0.68, z: 0.18 }); o.pon(G.tubo(0.09, 0.09, 0.01, 14), '#bfe3ef', { x: 0.62, y: 0.76, z: 0.18 }, 0); for (let i = 0; i < 3; i++) o.pon(G.tubo(0.012, 0.012, 0.24, 6), '#e6bd8d', { x: 0.28 + i * 0.05, y: 0.7, z: 0.24, rz: Math.PI / 2, ry: 0.5 + i * 0.2 });
  },
};
