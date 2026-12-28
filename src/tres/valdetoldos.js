// Lo que hay en la calle de Valdetoldos: la fuente pequeña, los banderines, el carrito y los faroles.
import { G, aclarar, mezclar } from './obra.js';

const VIGA = '#a97c5b', MADERA = '#c99b72', HIERRO = '#6d6480', TELAS = ['#f4a89a', '#ffd76a', '#8fc1dd', '#a9d6bd', '#b79ad3'];
const nevado = (e, k, q = 0.85) => (e.nieve ? mezclar(k, '#ffffff', q) : k);

export const PONER_TOLDOS = {
  fuentecilla(o, luz, x, z, e) {
    o.en({ x, z: z - 0.9 }, () => {
      o.pon(G.torno([[0.98, 0], [1.02, 0.08], [0.92, 0.14], [0.92, 0.36], [1.02, 0.42], [1, 0.5], [0.86, 0.48], [0.82, 0.2], [0, 0.2]], 32), '#e6dcd2', {}, 0.4);
      for (let i = 0; i < 16; i++) o.pon(G.caja(0.3, 0.18, 0.05, 0.04), TELAS[i % 5], { x: Math.sin(i * 0.3927) * 0.93, z: Math.cos(i * 0.3927) * 0.93, y: 0.25, ry: i * 0.3927 }, 0.2);
      o.pon(G.tubo(0.83, 0.83, 0.02, 28), mezclar(e.agua, '#7fd0e6', 0.5), { y: 0.4 }, 0); o.pon(G.torno([[0.16, 0.2], [0.13, 0.5], [0.1, 0.95], [0.34, 1.08], [0.38, 1.16], [0.1, 1.12], [0, 1.12]], 20), '#e6dcd2', {}, 0.3); o.pon(G.tubo(0.33, 0.33, 0.02, 20), mezclar(e.agua, '#9fe0ee', 0.6), { y: 1.13 }, 0);
      o.pon(G.bola(12), '#f0c25e', { y: 1.27, s: 0.1 }); for (let i = 0; i < 4; i++) { const a = i * 1.571 + 0.5; o.pon(G.tubo(0.014, 0.022, 0.5, 5), mezclar(e.agua, '#dff6fb', 0.7), { x: Math.cos(a) * 0.46, y: 0.78, z: Math.sin(a) * 0.46, rz: -Math.cos(a) * 0.35, rx: Math.sin(a) * 0.35 }, 0); }
    });
  },
  banderines(o, luz, x, z) {
    o.en({ x, z }, () => { for (const l of [-1, 1]) { o.pon(G.tubo(0.05, 0.07, 2.9, 8), VIGA, { x: l * 2.1, y: 1.45 }); o.pon(G.bola(8), '#f0c25e', { x: l * 2.1, y: 2.95, s: 0.09 }); }
      for (let i = 0; i < 14; i++) { const t = (i + 0.5) / 14, q = -2.1 + t * 4.2, y = 2.82 - Math.sin(t * Math.PI) * 0.38, y1 = 2.82 - Math.sin((t + 0.036) * Math.PI) * 0.38, y0 = 2.82 - Math.sin((t - 0.036) * Math.PI) * 0.38; o.pon(G.caja(0.31, 0.018, 0.018, 0), '#efe0c2', { x: q, y, rz: Math.atan2(y1 - y0, 0.3) }, 0); o.pon(G.tubo(0.001, 0.12, 0.26, 3), TELAS[i % 5], { x: q, y: y - 0.14, rx: Math.PI, sz: 0.12 }, 0); } });
  },
  carrito(o, luz, x, z, e, r) {
    o.en({ x, z: z - 0.4 }, () => {
      o.pon(G.caja(1.2, 0.34, 0.62, 0.04), '#8cc3b4', { y: 0.55 }); o.pon(G.caja(1.28, 0.06, 0.7, 0.02), aclarar('#8cc3b4', 0.4), { y: 0.73 }); for (const l of [-1, 1]) { o.pon(G.aro(0.27, 0.035, 20), VIGA, { x: 0.3, y: 0.28, z: l * 0.36 }); for (let i = 0; i < 3; i++) o.pon(G.caja(0.03, 0.5, 0.03, 0), MADERA, { x: 0.3, y: 0.28, z: l * 0.36, rz: i * 1.05 }, 0); o.pon(G.caja(0.06, 0.4, 0.06, 0.02), VIGA, { x: -0.5, y: 0.2, z: l * 0.24 }); o.pon(G.tubo(0.025, 0.025, 0.7, 6), MADERA, { x: -0.86, y: 0.66, z: l * 0.24, rz: 1.35 }); }
      for (let i = 0; i < 9; i++) { const a = -0.48 + (i % 5) * 0.24 + (i > 4 ? 0.12 : 0), b = i > 4 ? -0.14 : 0.14, k = TELAS[(i * 3) % 5]; o.pon(G.tubo(0.09, 0.07, 0.16, 10), '#d98f72', { x: a, y: 0.83, z: b }); o.pon(G.bola(8), nevado(e, '#8dbf8a'), { x: a, y: 0.97, z: b, s: 0.11 }); for (let j = 0; j < 4; j++) o.pon(G.bola(6), k, { x: a + (r() - 0.5) * 0.16, y: 1.05 + r() * 0.05, z: b + (r() - 0.5) * 0.16, s: 0.042 }, 0); }
    });
  },
  farolillo(o, luz, x, z) {
    o.en({ x, z: z - 0.15 }, () => { o.pon(G.tubo(0.12, 0.17, 0.16, 12), HIERRO, { y: 0.08 }); o.pon(G.tubo(0.035, 0.05, 2.1, 8), HIERRO, { y: 1.1 }); o.pon(G.caja(1, 0.04, 0.04, 0.01), HIERRO, { y: 2.08 });
      for (const [i, l] of [[0, -1], [1, 1]]) { luz.base = o.base; o.pon(G.tubo(0.008, 0.008, 0.14, 4), HIERRO, { x: l * 0.44, y: 2 }, 0); luz.pon(G.bola(12), ['#ffd9a0', '#ffc4b0'][i], { x: l * 0.44, y: 1.8, sx: 0.14, sy: 0.16, sz: 0.14 }, 0); for (const y of [1.65, 1.95]) o.pon(G.tubo(0.06, 0.06, 0.03, 10), VIGA, { x: l * 0.44, y }, 0); } });
  },
};
