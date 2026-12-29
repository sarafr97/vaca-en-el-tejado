// Modelos de los animales. Cada uno tiene cuerpo, cabeza, patas y cola que se mueven, y varias posturas.
// Miran hacia +z. "Bicho" sirve para todos; las diferencias están en MODELOS.
import * as T from '../../lib/three.module.min.js';
import { G, Obra, aclarar, material, mezclar, oscurecer, ruido, suave, sombraLigera } from './obra.js';

const V1 = new T.Vector3(), V2 = new T.Vector3(), V3 = new T.Vector3(), MAT = material(), TINTA = '#3d2f3d', ROSA = '#f0a3a0';
/** Color según el dibujo del pelo. e: tamaño de las manchas; n: para que cada parte salga distinta. */
const pelo = (V, { e = 1.7, n = 0, tripa = 0.45, umbral = 0.56 } = {}) => (x, y, z) => {
  let k = V.a; if (V.dibujo === 'manchas') k = ruido(x * e + 7 + n * 3.1, (z + y * 0.8) * e + 3 + n * 1.7) > umbral ? V.c : V.a;
  if (V.dibujo === 'rayas') { const s = Math.sin(z * 11 + Math.abs(x) * 2.2 + n); k = y > -0.15 && s > 0.45 ? V.c : V.a; }
  return tripa ? mezclar(k, V.b, suave(-0.35, -0.75, y) * tripa * 2) : k;
};
const ojosEn = (o, sep, y, z, s, { giro = 0.35, alto = 1.25 } = {}) => { for (const l of [-1, 1]) { o.pon(G.bola(14), TINTA, { x: l * sep, y, z, ry: l * giro, sx: s, sy: s * alto, sz: s * 0.6 }, 0); o.pon(G.bola(8), '#ffffff', { x: l * sep + s * 0.32, y: y + s * 0.5, z: z + s * 0.5, s: s * 0.32 }, 0); } };
const cejas = (o, k, sep, y, z, s) => { for (const l of [-1, 1]) o.pon(G.capsula(0.009, s), k, { x: l * sep, y, z, rz: Math.PI / 2 - l * 0.25 }, 0); };
const hocico = (o, y, z, s, k = '#4a3a44') => { o.pon(G.bola(12), k, { y, z, sx: s, sy: s * 0.72, sz: s * 0.7 }, 0); o.pon(G.bola(6), '#ffffff', { x: s * 0.3, y: y + s * 0.35, z: z + s * 0.5, s: s * 0.2 }, 0); };
const boca = (o, y, z, r, k = '#7a4a52') => { for (const l of [-1, 1]) o.pon(G.aro(r, 0.007, 10, Math.PI, 5), k, { x: l * r, y, z, rz: Math.PI }, 0); };
const pata = (k, r, h, pie, sp = 1.2) => o => { o.pon(G.capsula(r, h), k, { y: -h / 2 - r * 0.3 }, 0.12); o.pon(G.bola(12), pie, { y: -h - r * 0.55, z: r * 0.35, sx: r * sp, sy: r * 0.75, sz: r * sp * 1.25 }, 0.2); };

// Accesorios. q: { y, z, r, rx } del cuello dentro del cuerpo; f: sitio de la flor en la cabeza
function accesorio(o, a, q) {
  if (!a.tipo || ['nada', 'flor'].includes(a.tipo)) return; const k = a.color, osc = oscurecer(k, 0.16);
  o.en({ y: q.y, z: q.z, rx: q.rx ?? 0.5 }, () => {
    if (a.tipo === 'collar') { o.pon(G.aro(q.r, q.r * 0.15, 30), k, { rx: Math.PI / 2, sz: 1.35 }, 0); o.pon(G.bola(12), '#ffd76a', { y: -q.r * 0.25, z: q.r * 1.06, s: q.r * 0.24 }, 0.1); o.pon(G.caja(q.r * 0.3, q.r * 0.05, q.r * 0.05, 0), '#a87a2f', { y: -q.r * 0.33, z: q.r * 1.28 }, 0); }
    if (a.tipo === 'panuelo') { o.pon(G.aro(q.r, q.r * 0.2, 30), k, { rx: Math.PI / 2, sz: 1.1 }, 0); const t = new T.Shape(); t.moveTo(-q.r * 0.95, 0); t.quadraticCurveTo(0, q.r * 0.18, q.r * 0.95, 0); t.lineTo(0, -q.r * 1.15); o.pon(G.losa(t, q.r * 0.06, q.r * 0.05), k, { y: q.r * 0.02, z: q.r * 1.12, rx: -0.3 }, 0.15); for (const [x, y] of [[-0.4, -0.18], [0, -0.2], [0.4, -0.18], [-0.18, -0.5], [0.2, -0.52]]) o.pon(G.bola(8), a.color === '#fffaf2' ? '#e8607c' : '#fffaf2', { x: x * q.r, y: y * q.r, z: q.r * (1.25 - y * 0.3), sx: q.r * 0.085, sy: q.r * 0.085, sz: q.r * 0.03 }, 0); }
    if (a.tipo === 'lazo') { o.pon(G.aro(q.r, q.r * 0.11, 30), k, { rx: Math.PI / 2 }, 0); o.en({ y: -q.r * 0.05, z: q.r * 1.14 }, () => { for (const l of [-1, 1]) { o.pon(G.bola(14), k, { x: l * q.r * 0.42, rz: l * 0.3, sx: q.r * 0.44, sy: q.r * 0.32, sz: q.r * 0.17 }, 0.25); o.pon(G.capsula(q.r * 0.07, q.r * 0.3), osc, { x: l * q.r * 0.2, y: -q.r * 0.34, rz: l * 0.4 }, 0); } o.pon(G.bola(10), osc, { s: q.r * 0.17 }, 0); }); }
  });
}
function florEn(o, a, f) { if (a?.tipo !== 'flor') return; o.en({ ...f, orden: 'YXZ' }, () => { for (let i = 0; i < 5; i++) o.pon(G.bola(10), a.color, { x: Math.cos(i * 1.257) * 0.042, z: Math.sin(i * 1.257) * 0.042, sx: 0.036, sy: 0.016, sz: 0.036 }, 0); o.pon(G.bola(8), a.color === '#f6d15c' ? '#f08f5c' : '#ffd76a', { y: 0.014, s: 0.026 }, 0); }); }

// Cada modelo: hombro [y, z] = punto donde se apoya el cuerpo; patas [x, y, z]; todo respecto al suelo
const MODELOS = {
  perro: {
    alto: 0.66, hombro: [0.27, 0.13], patas: [[-0.085, 0.25, 0.13], [0.085, 0.25, 0.13], [-0.09, 0.25, -0.17], [0.09, 0.25, -0.17]], cabeza: [0.17, 0.1], cola: [0.06, -0.34], cuello: { y: 0.09, z: 0.055, r: 0.125, rx: 0.55 },
    cuerpo(o, V) { const p = pelo(V, { n: 1 }); o.pon(G.bola(28), p, { z: -0.13, sx: 0.155, sy: 0.15, sz: 0.27 }, 0.1); o.pon(G.bola(22), p, { y: 0.02, z: 0.02, sx: 0.158, sy: 0.17, sz: 0.16 }, 0); o.pon(G.bola(18), V.b, { y: 0.0, z: 0.085, sx: 0.115, sy: 0.14, sz: 0.1 }, 0); o.pon(G.bola(20), p, { y: 0.005, z: -0.27, sx: 0.15, sy: 0.155, sz: 0.14 }, 0); },
    pata: (V, i) => pata(V.dibujo === 'manchas' && i === 1 ? V.c : V.a, 0.05, 0.13, V.b),
    cara(o, V) {
      const p = pelo(V, { n: 4, tripa: 0, e: 1.3, umbral: 0.6 }); o.pon(G.bola(30), (x, y, z) => (z > 0.55 && Math.abs(x) < 0.2 - y * 0.12 ? V.b : p(x, y, z)), { y: 0.1, z: 0.05, sx: 0.2, sy: 0.185, sz: 0.18 }, 0.08);
      o.pon(G.bola(20), V.b, { y: 0.045, z: 0.2, sx: 0.105, sy: 0.08, sz: 0.1 }, 0); hocico(o, 0.095, 0.285, 0.04); boca(o, 0.045, 0.292, 0.026); o.pon(G.bola(10), '#f08a92', { y: 0.008, z: 0.262, rx: 0.5, sx: 0.03, sy: 0.042, sz: 0.012 }, 0);
      for (const l of [-1, 1]) o.en({ x: l * 0.165, y: 0.2, z: 0.01, rz: l * 0.32, ry: l * 0.1 }, () => { o.pon(G.bola(16), V.c, { y: -0.095, x: l * 0.025, sx: 0.045, sy: 0.13, sz: 0.085 }, 0.25); }); cejas(o, V.c, 0.08, 0.2, 0.198, 0.032);
    }, ojos: (o, V) => { if (['negro', 'chocolate'].includes(V.id)) for (const l of [-1, 1]) o.pon(G.bola(12), V.b, { x: l * 0.088, y: 0, z: 0.202, ry: l * 0.35, sx: 0.036, sy: 0.044, sz: 0.012 }, 0); ojosEn(o, 0.088, 0, 0.208, 0.027); }, ojosY: 0.13, flor: { x: -0.12, y: 0.255, z: 0.09, rx: 0.5, rz: 0.5 },
    colas(o, V) { for (let i = 0; i < 6; i++) { const t = i / 5; o.pon(G.bola(10), t > 0.75 ? V.b : V.dibujo === 'manchas' ? V.c : V.a, { y: t * 0.19, z: -0.02 - Math.sin(t * 2.4) * 0.07, s: 0.043 - Math.abs(t - 0.45) * 0.022 }, 0); } },
  },
  gato: {
    alto: 0.58, hombro: [0.21, 0.1], patas: [[-0.06, 0.19, 0.11], [0.06, 0.19, 0.11], [-0.065, 0.19, -0.14], [0.065, 0.19, -0.14]], cabeza: [0.14, 0.085], cola: [0.04, -0.28], cuello: { y: 0.075, z: 0.045, r: 0.095, rx: 0.5 },
    cuerpo(o, V) { const p = pelo(V, { n: 2 }); o.pon(G.bola(30), p, { z: -0.1, sx: 0.115, sy: 0.115, sz: 0.23 }, 0.1); o.pon(G.bola(20), p, { y: 0.02, z: 0.02, sx: 0.115, sy: 0.13, sz: 0.12 }, 0); o.pon(G.bola(18), V.b, { y: 0.0, z: 0.062, sx: 0.085, sy: 0.11, sz: 0.075 }, 0); o.pon(G.bola(20), p, { y: 0.0, z: -0.22, sx: 0.122, sy: 0.125, sz: 0.12 }, 0); },
    pata: (V, i) => pata(V.id === 'siames' ? V.c : V.a, 0.038, 0.1, V.id === 'siames' ? V.c : V.b, 1.15),
    cara(o, V) {
      const p = pelo(V, { n: 6, tripa: 0, e: 1.4 }), si = V.id === 'siames'; o.pon(G.bola(32), (x, y, z) => (si ? mezclar(V.a, V.c, suave(0.62, 0.95, z - Math.abs(y) * 0.1) * 0.75) : V.dibujo === 'rayas' ? (y > 0.42 && z > -0.2 && Math.abs(Math.sin(x * 11)) > 0.72 || (Math.abs(x) > 0.72 && Math.sin(y * 13) > 0.35) ? V.c : z > 0.62 && y < 0 ? mezclar(V.a, V.b, 0.8) : V.a) : p(x, y, z)), { y: 0.09, z: 0.035, sx: 0.185, sy: 0.155, sz: 0.155 }, 0.06);
      for (const l of [-1, 1]) o.pon(G.bola(14), si ? mezclar(V.b, V.c, 0.35) : V.b, { x: l * 0.034, y: 0.042, z: 0.168, sx: 0.043, sy: 0.034, sz: 0.035 }, 0); hocico(o, 0.072, 0.198, 0.017, '#e58a8d'); boca(o, 0.052, 0.203, 0.016);
      for (const l of [-1, 1]) { o.en({ x: l * 0.115, y: 0.2, z: 0.02, rz: -l * 0.32, rx: -0.05 }, () => { const cono = new T.ConeGeometry(0.066, 0.13, 14, 4); o.pon(cono, si || V.dibujo === 'manchas' && l > 0 ? V.c : V.a, { y: 0.03, sz: 0.55 }, 0); o.pon(cono, ROSA, { y: 0.022, z: 0.014, sx: 0.62, sy: 0.75, sz: 0.5 }, 0); }); for (let i = 0; i < 3; i++) o.pon(G.capsula(0.0028, 0.11), V.id === 'negro' ? '#d9d0dc' : '#8d7a80', { x: l * 0.125, y: 0.05 - i * 0.017, z: 0.155 - i * 0.004, rz: Math.PI / 2 + l * (0.16 - i * 0.16), ry: l * 0.45 }, 0); }
    }, ojos: (o, V) => { for (const l of [-1, 1]) o.pon(G.bola(14), V.id === 'siames' ? '#8fc6e8' : V.id === 'negro' ? '#f4d35e' : '#a9cf7a', { x: l * 0.078, y: 0, z: 0.166, ry: l * 0.42, sx: 0.034, sy: 0.038, sz: 0.018 }, 0); for (const l of [-1, 1]) { o.pon(G.bola(12), TINTA, { x: l * 0.08, y: 0, z: 0.178, ry: l * 0.42, sx: 0.02, sy: 0.031, sz: 0.012 }, 0); o.pon(G.bola(6), '#ffffff', { x: l * 0.08 + 0.009, y: 0.014, z: 0.189, s: 0.008 }, 0); } }, ojosY: 0.105, flor: { x: -0.05, y: 0.235, z: 0.08, rx: 0.5, rz: 0.2 },
    colas(o, V) { for (let i = 0; i < 12; i++) { const t = i / 11, raya = V.dibujo === 'rayas' && i % 3 === 2 || V.id === 'siames' || V.dibujo === 'manchas' && t > 0.5; o.pon(G.bola(10), raya ? V.c : V.a, { y: t * 0.3, z: -Math.sin(t * 3.1) * 0.09 - t * 0.03, s: 0.033 - t * 0.006 }, 0); } },
  },
  conejo: {
    alto: 0.6, hombro: [0.15, 0.07], patas: [[-0.055, 0.11, 0.11], [0.055, 0.11, 0.11], [-0.085, 0.1, -0.1], [0.085, 0.1, -0.1]], cabeza: [0.1, 0.07], cola: [0.02, -0.255], cuello: { y: 0.045, z: 0.05, r: 0.092, rx: 0.75 },
    cuerpo(o, V) { const p = pelo(V, { n: 3 }); o.pon(G.bola(30), p, { y: 0.02, z: -0.1, sx: 0.13, sy: 0.135, sz: 0.175 }, 0.1); o.pon(G.bola(20), p, { y: 0, z: 0.03, sx: 0.105, sy: 0.115, sz: 0.11 }, 0); o.pon(G.bola(18), V.b, { y: -0.015, z: 0.065, sx: 0.08, sy: 0.09, sz: 0.075 }, 0); },
    pata: (V, i) => (i < 2 ? pata(V.a, 0.03, 0.045, V.b, 1.15) : o => { o.pon(G.bola(16), V.a, { y: -0.01, z: 0.02, sx: 0.05, sy: 0.085, sz: 0.095 }, 0.1); o.pon(G.bola(14), V.b, { y: -0.08, z: 0.05, sx: 0.036, sy: 0.024, sz: 0.085 }, 0.1); }),
    cara(o, V) {
      const p = pelo(V, { n: 5, tripa: 0, e: 1.6, umbral: 0.6 }); o.pon(G.bola(30), p, { y: 0.09, z: 0.045, sx: 0.15, sy: 0.14, sz: 0.145 }, 0.06); for (const l of [-1, 1]) { o.pon(G.bola(14), V.b, { x: l * 0.034, y: 0.048, z: 0.165, sx: 0.045, sy: 0.038, sz: 0.036 }, 0); o.pon(G.bola(10), mezclar(V.a, '#f0807f', 0.35), { x: l * 0.105, y: 0.05, z: 0.13, ry: l * 0.7, sx: 0.028, sy: 0.018, sz: 0.008 }, 0); } hocico(o, 0.078, 0.198, 0.018, '#e58a8d'); boca(o, 0.056, 0.203, 0.013); o.pon(G.caja(0.022, 0.024, 0.008, 0.004), '#ffffff', { y: 0.026, z: 0.192 }, 0);
      for (const l of [-1, 1]) o.en({ x: l * 0.06, y: 0.2, z: 0, rz: -l * 0.2, rx: -0.14 }, () => { o.pon(G.bola(18), V.dibujo === 'manchas' || l > 0 && V.id === 'arena' ? V.c : V.a, { y: 0.12, sx: 0.042, sy: 0.155, sz: 0.026 }, 0.1); o.pon(G.bola(14), ROSA, { y: 0.12, z: 0.014, sx: 0.024, sy: 0.12, sz: 0.017 }, 0); });
    }, ojos: o => ojosEn(o, 0.082, 0, 0.158, 0.024, { giro: 0.5 }), ojosY: 0.115, flor: { x: -0.115, y: 0.2, z: 0.07, rx: 0.4, rz: 0.7 },
    colas(o, V) { o.pon(G.bola(14), aclarar(V.b, 0.3), { y: 0.02, z: -0.01, s: 0.055 }, 0.1); for (let i = 0; i < 9; i++) o.pon(G.bola(8), '#ffffff', { x: Math.cos(i * 2.4) * 0.035, y: 0.02 + Math.sin(i * 2.4) * 0.035, z: -0.03 + (i % 3) * 0.015, s: 0.026 }, 0.1); },
  },
  zorro: {
    alto: 0.62, hombro: [0.25, 0.12], patas: [[-0.07, 0.23, 0.12], [0.07, 0.23, 0.12], [-0.075, 0.23, -0.17], [0.075, 0.23, -0.17]], cabeza: [0.15, 0.1], cola: [0.03, -0.32],
    cuerpo(o, V) { const p = pelo(V, { n: 1 }); o.pon(G.bola(28), p, { z: -0.12, sx: 0.125, sy: 0.125, sz: 0.25 }, 0.1); o.pon(G.bola(20), V.a, { y: 0.02, z: 0.02, sx: 0.125, sy: 0.14, sz: 0.13 }, 0); o.pon(G.bola(18), V.b, { y: 0.01, z: 0.07, sx: 0.09, sy: 0.12, sz: 0.085 }, 0); },
    pata: V => pata(V.a, 0.038, 0.13, V.c, 1.15),
    cara(o, V) {
      o.pon(G.bola(30), (x, y, z) => (y < -0.05 && Math.abs(x) > 0.18 || y < -0.45 ? V.b : V.a), { y: 0.09, z: 0.04, sx: 0.185, sy: 0.14, sz: 0.15 }, 0.05); o.pon(new T.ConeGeometry(0.085, 0.2, 16), (x, y, z) => (z > 0.01 ? V.a : V.b), { y: 0.055, z: 0.21, rx: Math.PI / 2 }, 0); o.pon(G.bola(12), TINTA, { y: 0.062, z: 0.305, s: 0.026 }, 0);
      for (const l of [-1, 1]) o.en({ x: l * 0.115, y: 0.2, z: 0.01, rz: -l * 0.28 }, () => { const c = new T.ConeGeometry(0.066, 0.17, 14, 4); o.pon(c, (x, y) => (y > 0.03 ? V.c : V.a), { y: 0.04, sz: 0.55 }, 0); o.pon(c, V.b, { y: 0.026, z: 0.016, sx: 0.58, sy: 0.68, sz: 0.5 }, 0); });
    }, ojos: o => ojosEn(o, 0.088, 0, 0.165, 0.021, { giro: 0.5 }), ojosY: 0.105,
    colas(o, V) { for (let i = 0; i < 9; i++) { const t = i / 8; o.pon(G.bola(12), t > 0.72 ? V.b : V.a, { y: t * 0.12 - Math.sin(t * 3) * 0.03, z: -t * 0.32, s: 0.035 + Math.sin(Math.min(1, t * 1.15) * Math.PI) * 0.055 }, 0.1); } },
  },
  gallina: {
    alto: 0.55, hombro: [0.24, 0.02], patas: [[-0.055, 0.14, 0], [0.055, 0.14, 0]], cabeza: [0.1, 0.1], cola: [0.06, -0.13], alas: [0.135, 0.02, 0],
    cuerpo(o, V) {
      const k = (x, y, z) => mezclar(V.a, V.b, suave(0.1, -0.9, y) * 0.9 + (Math.sin(z * 14 + y * 9) > 0.6 ? 0.15 : 0)); o.pon(G.bola(28), k, { z: -0.02, sx: 0.14, sy: 0.135, sz: 0.175, rx: -0.15 }, 0.1); o.pon(G.bola(20), k, { y: 0.05, z: 0.08, sx: 0.095, sy: 0.12, sz: 0.095, rx: 0.3 }, 0);
      for (let i = 0; i < 26; i++) { const a = -0.9 + (i % 7) * 0.3, f = Math.floor(i / 7); o.pon(G.bola(8), i % 2 ? V.b : aclarar(V.a, 0.12), { x: Math.sin(a) * (0.1 + f * 0.012), y: 0.07 - f * 0.045, z: 0.08 + Math.cos(a) * 0.088 - f * 0.012, rx: 0.5, sx: 0.026, sy: 0.034, sz: 0.014 }, 0.2); }
    },
    pata: () => o => { o.pon(G.tubo(0.013, 0.013, 0.12, 7), '#eba248', { y: -0.06 }, 0); for (const a of [-0.5, 0, 0.5, Math.PI]) o.pon(G.capsula(0.011, 0.045), '#eba248', { x: Math.sin(a) * 0.03, y: -0.127, z: Math.cos(a) * 0.03, rx: Math.PI / 2, ry: a, orden: 'YXZ' }, 0); },
    cara(o, V) { o.pon(G.bola(22), V.a, { y: 0.075, z: 0.02, sx: 0.088, sy: 0.095, sz: 0.088 }, 0.05); o.pon(G.bola(14), V.a, { y: 0, z: 0.0, sx: 0.08, sy: 0.075, sz: 0.075 }, 0); o.pon(new T.ConeGeometry(0.028, 0.07, 10), '#f2ab3c', { y: 0.068, z: 0.13, rx: Math.PI / 2 }, 0); for (const [y, z, s] of [[0.175, 0.055, 0.026], [0.195, 0.02, 0.033], [0.18, -0.02, 0.028]]) o.pon(G.bola(10), '#e8574f', { y, z, sx: s * 0.6, sy: s * 1.2, sz: s }, 0); for (const l of [-1, 1]) { o.pon(G.bola(8), '#e8574f', { x: l * 0.013, y: 0.02, z: 0.108, sx: 0.014, sy: 0.03, sz: 0.013 }, 0); o.pon(G.bola(10), mezclar(V.a, '#f0605a', 0.55), { x: l * 0.073, y: 0.05, z: 0.055, ry: l * 1, sx: 0.022, sy: 0.018, sz: 0.008 }, 0); } },
    ojos: o => ojosEn(o, 0.055, 0, 0.083, 0.016, { giro: 0.7 }), ojosY: 0.095,
    colas(o, V) { for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.24; o.en({ rz: -a, rx: -0.75 + Math.abs(i - 3) * 0.05 }, () => o.pon(G.bola(12), i % 2 ? V.c : mezclar(V.a, V.c, 0.5), { y: 0.075, z: -0.01, sx: 0.028, sy: 0.1, sz: 0.018 }, 0.2)); } },
    ala(o, V, l) { o.pon(G.bola(18), mezclar(V.a, V.c, 0.25), { y: -0.05, z: -0.03, sx: 0.03, sy: 0.075, sz: 0.115, rx: -0.2 }, 0.1); for (let i = 0; i < 4; i++) o.pon(G.bola(10), V.c, { x: l * 0.012, y: -0.055 - i * 0.012, z: -0.1 + i * 0.03, rx: -0.5, sx: 0.02, sy: 0.03, sz: 0.06 }, 0); },
  },
  oveja: {
    alto: 0.88, nuca: [0.085, 0.02], hombro: [0.45, 0.16], patas: [[-0.12, 0.29, 0.15], [0.12, 0.29, 0.15], [-0.12, 0.29, -0.2], [0.12, 0.29, -0.2]], cabeza: [0.06, 0.2], cola: [0.04, -0.52], cuello: { y: 0.04, z: 0.17, r: 0.15, rx: 0.8 },
    cuerpo(o, V, sinLana) {
      const k = sinLana ? mezclar(V.b, '#ffe4d4', 0.65) : V.a; o.pon(G.bola(24), k, { z: -0.17, sx: sinLana ? 0.2 : 0.25, sy: sinLana ? 0.19 : 0.23, sz: sinLana ? 0.33 : 0.36 }, 0.1); if (sinLana) { for (let i = 0; i < 40; i++) { const u = 1 - (i + 0.5) / 20, a = i * 2.4, q = Math.sqrt(1 - u * u); o.pon(G.bola(6), V.a, { x: Math.cos(a) * q * 0.195, y: u * 0.185, z: -0.17 + Math.sin(a) * q * 0.32, s: 0.038 }, 0.1); } return; }
      const n = 105; for (let i = 0; i < n; i++) { const u = 1 - (i + 0.5) / n * 2, a = i * 2.39996, q = Math.sqrt(1 - u * u), s = 0.075 + (i * 7 % 5) * 0.007; o.pon(G.bola(9), u > 0.2 ? aclarar(V.a, 0.25) : i % 3 ? V.a : oscurecer(V.a, 0.05), { x: Math.cos(a) * q * 0.245, y: u * 0.225, z: -0.17 + Math.sin(a) * q * 0.355, s }, 0.3); }
    },
    pata: V => o => { o.pon(G.capsula(0.045, 0.17), V.b, { y: -0.11 }, 0.15); o.pon(G.bola(12), oscurecer(V.c, 0.3), { y: -0.245, z: 0.01, sx: 0.055, sy: 0.045, sz: 0.065 }, 0); },
    cara(o, V) {
      o.pon(G.bola(26), V.b, { y: 0.06, z: 0.09, sx: 0.13, sy: 0.15, sz: 0.145, rx: 0.25 }, 0.06); o.pon(G.bola(18), mezclar(V.b, '#ffe6dc', 0.3), { y: 0.0, z: 0.18, sx: 0.088, sy: 0.07, sz: 0.075 }, 0); for (const l of [-1, 1]) o.pon(G.bola(6), oscurecer(V.b, 0.45), { x: l * 0.024, y: 0.026, z: 0.246, sx: 0.009, sy: 0.006, sz: 0.006 }, 0); boca(o, -0.012, 0.25, 0.018, oscurecer(V.b, 0.5));
      for (const l of [-1, 1]) o.en({ x: l * 0.12, y: 0.13, z: 0.05, rz: -l * 1.25 }, () => { o.pon(G.bola(14), V.c, { y: 0.07, sx: 0.04, sy: 0.085, sz: 0.024 }, 0); o.pon(G.bola(10), ROSA, { y: 0.07, z: 0.012, sx: 0.022, sy: 0.06, sz: 0.016 }, 0); }); for (let i = 0; i < 15; i++) { const a = i * 2.4, q = Math.sqrt(i / 15) * 0.1; o.pon(G.bola(10), aclarar(V.a, i % 2 ? 0.25 : 0.05), { x: Math.cos(a) * q, y: 0.225 - q * 0.5, z: 0.06 + Math.sin(a) * q * 0.9, s: 0.05 }, 0.2); }
    }, ojos: (o, V) => { for (const l of [-1, 1]) if (V.id !== 'blanca') o.pon(G.bola(12), '#fff6ea', { x: l * 0.08, y: 0, z: 0.184, ry: l * 0.5, sx: 0.031, sy: 0.037, sz: 0.014 }, 0); ojosEn(o, 0.08, 0, 0.19, 0.023, { giro: 0.5 }); }, ojosY: 0.09, flor: { x: -0.1, y: 0.22, z: 0.12, rx: 0.6, rz: 0.5 },
    colas(o, V) { for (let i = 0; i < 4; i++) o.pon(G.bola(10), V.a, { y: -i * 0.04, z: -0.02, s: 0.052 - i * 0.005 }, 0.15); },
  },
  vaca: {
    alto: 1.2, nuca: [0.14, 0.02], hombro: [0.62, 0.24], patas: [[-0.17, 0.42, 0.22], [0.17, 0.42, 0.22], [-0.17, 0.42, -0.34], [0.17, 0.42, -0.34]], cabeza: [0.1, 0.22], cola: [0.1, -0.79], cuello: { y: 0.05, z: 0.17, r: 0.2, rx: 0.85 },
    cuerpo(o, V) {
      const p = pelo(V, { n: 2, e: 1.25, tripa: 0, umbral: 0.5 }), P = (x, y, z) => p(x, y, z * 1.6); o.pon(G.bola(40), P, { z: -0.28, sx: 0.29, sy: 0.27, sz: 0.5 }, 0.08); o.pon(G.bola(30), (x, y, z) => p(x, y, z + 0.9), { y: 0.02, z: 0, sx: 0.27, sy: 0.27, sz: 0.25 }, 0.05); o.pon(G.bola(30), (x, y, z) => p(x, y, z - 1.2), { y: 0.01, z: -0.56, sx: 0.28, sy: 0.265, sz: 0.24 }, 0.05);
      o.pon(G.bola(16), '#f7b9b4', { y: -0.24, z: -0.5, sx: 0.13, sy: 0.09, sz: 0.14 }, 0); for (const [x, z] of [[-0.05, -0.46], [0.05, -0.46], [-0.05, -0.56], [0.05, -0.56]]) o.pon(G.capsula(0.016, 0.03), '#ee9c9c', { x, y: -0.33, z }, 0);
      o.pon(G.aro(0.2, 0.024, 30), '#c9705c', { y: 0.05, z: 0.17, rx: Math.PI / 2 + 0.85 }, 0); o.pon(G.torno([[0.055, 0], [0.045, 0.02], [0.04, 0.06], [0.02, 0.08], [0, 0.082]], 14), '#ffd76a', { y: -0.15, z: 0.29 }, 0); o.pon(G.bola(8), '#a87a2f', { y: -0.15, z: 0.29, s: 0.017 }, 0);
    },
    pata: (V, i) => o => { o.pon(G.capsula(0.072, 0.24), V.dibujo === 'manchas' && i % 3 === 0 ? V.c : V.a, { y: -0.15 }, 0.12); o.pon(G.tubo(0.075, 0.09, 0.09, 14), '#75606a', { y: -0.375 }, 0); },
    cara(o, V) {
      const m = V.dibujo === 'manchas'; o.pon(G.bola(30), (x, y, z) => (m && Math.abs(x) > 0.3 - y * 0.06 && y > -0.35 ? V.c : V.a), { y: 0.13, z: 0.1, sx: 0.185, sy: 0.2, sz: 0.18 }, 0.06); o.pon(G.bola(24), V.b, { y: 0.015, z: 0.215, sx: 0.155, sy: 0.105, sz: 0.11 }, 0.05); for (const l of [-1, 1]) o.pon(G.bola(10), oscurecer(V.b, 0.35), { x: l * 0.058, y: 0.045, z: 0.31, ry: l * 0.3, sx: 0.02, sy: 0.026, sz: 0.012 }, 0); o.pon(G.aro(0.055, 0.008, 14, Math.PI * 0.8, 6), oscurecer(V.b, 0.4), { y: 0.02, z: 0.312, rz: Math.PI * 1.1, rx: 0.3, orden: 'YXZ' }, 0);
      for (const l of [-1, 1]) { o.en({ x: l * 0.165, y: 0.235, z: 0.06, rz: -l * 1.45 }, () => { o.pon(G.bola(16), m ? V.c : oscurecer(V.a, 0.06), { y: 0.085, sx: 0.062, sy: 0.11, sz: 0.032 }, 0); o.pon(G.bola(12), ROSA, { y: 0.085, z: 0.016, sx: 0.036, sy: 0.08, sz: 0.022 }, 0); }); o.pon(new T.ConeGeometry(0.036, 0.13, 12), (x, y) => mezclar('#fff3da', '#c9a77f', suave(-0.02, 0.06, y)), { x: l * 0.1, y: 0.35, z: 0.06, rz: -l * 0.35 }, 0); } for (let i = 0; i < 9; i++) o.pon(G.bola(10), m ? V.a : aclarar(V.a, 0.2), { x: Math.cos(i * 2.4) * 0.05, y: 0.325 - (i % 3) * 0.012, z: 0.11 + Math.sin(i * 2.4) * 0.05, s: 0.045 }, 0.1);
    }, ojos: (o, V) => { for (const l of [-1, 1]) if (V.dibujo === 'manchas' && V.id === 'manchada' || V.id === 'chocolate') o.pon(G.bola(12), '#fff6ea', { x: l * 0.1, y: 0, z: 0.24, ry: l * 0.4, sx: 0.037, sy: 0.046, sz: 0.014 }, 0); ojosEn(o, 0.1, 0, 0.245, 0.029, { giro: 0.4 }); for (const l of [-1, 1]) for (let i = 0; i < 3; i++) o.pon(G.capsula(0.004, 0.022), TINTA, { x: l * (0.108 + i * 0.012), y: 0.036 - i * 0.007, z: 0.247 - i * 0.01, rz: -l * (0.4 + i * 0.3) }, 0); }, ojosY: 0.18, flor: { x: -0.13, y: 0.315, z: 0.17, rx: 0.7, rz: 0.4 },
    colas(o, V) { o.pon(G.capsula(0.02, 0.36), V.a, { y: -0.2, z: -0.035, rx: 0.12 }, 0); for (let i = 0; i < 4; i++) o.pon(G.bola(10), V.dibujo === 'manchas' ? V.c : oscurecer(V.a, 0.25), { x: Math.cos(i * 1.6) * 0.018, y: -0.42 - (i % 2) * 0.03, z: -0.06 + Math.sin(i * 1.6) * 0.018, sx: 0.034, sy: 0.06, sz: 0.034 }, 0.2); },
  },
};
export const altoDe = tipo => MODELOS[tipo]?.alto || 1;

const hechas = new Map(), MASA = { perro: 1, gato: 1, conejo: 1 };
/** Un animal en el mundo. pose: 'pie', 'sentado', 'dormido' o 'come'. */
export class Bicho {
  constructor(tipo, V, { acc = { tipo: 'nada' }, escala = 1, sinLana = false } = {}) {
    const M = this.M = MODELOS[tipo], clave = [tipo, V.id, acc?.tipo, acc?.color, sinLana].join(); this.tipo = tipo; this.escala = escala; this.g = new T.Group(); this.g.scale.setScalar(escala); this.x = this.z = this.giro = this.anda = this.fase = 0; this.alto = 0; this.pose = 'pie'; this.s = this.d = this.c = 0; this.salto = 0; this.azar = Math.random() * 9; this.parpadeo = 1 + Math.random() * 3; this.alegre = 0; this.triste = 0; let n = 0;
    if (!hechas.has(clave)) { hechas.set(clave, []); if (hechas.size > 70) { const [k, l] = hechas.entries().next().value; hechas.delete(k); l.forEach(g => g.dispose()); } } const lista = hechas.get(clave);
    const pieza = (f, padre, x = 0, y = 0, z = 0) => { if (!lista[n]) { const o = new Obra(); f(o); lista[n] = o.geometria(); } const m = new T.Mesh(lista[n++], MAT); m.castShadow = m.receiveShadow = true; sombraLigera(m); m.position.set(x, y, z); padre.add(m); return m; };
    this.cuerpo = new T.Group(); this.cuerpo.position.set(0, M.hombro[0], M.hombro[1]); this.g.add(this.cuerpo);
    pieza(o => { M.cuerpo(o, V, sinLana); if (M.cuello && acc) accesorio(o, acc, M.cuello); }, this.cuerpo); this.patas = M.patas.map((p, i) => { const m = pieza(M.pata(V, i), this.g, ...p); m.rotation.order = 'YXZ'; return m; });
    this.cabeza = new T.Group(); this.cabeza.position.set(0, ...M.cabeza); this.cuerpo.add(this.cabeza); pieza(o => { M.cara(o, V); if (M.flor) florEn(o, acc, M.flor); }, this.cabeza); this.ojos = pieza(o => M.ojos(o, V), this.cabeza, 0, M.ojosY); this.ojos.castShadow = false;
    if (M.nuca) this.nuca = pieza(o => o.pon(G.bola(18), tipo === 'vaca' ? V.a : V.b, { sx: M.nuca[0], sy: M.nuca[0] }, 0), this.cuerpo);
    this.cola = pieza(o => M.colas(o, V), this.cuerpo, 0, ...M.cola); if (M.ala) this.alas = [-1, 1].map(l => pieza(o => M.ala(o, V, l), this.cuerpo, l * M.alas[0], M.alas[1], M.alas[2]));
  }
  tic(dt, t) {
    const M = this.M, v = Math.min(1, this.anda), k = Math.min(1, dt * 7), ave = M.patas.length === 2, liebre = this.tipo === 'conejo', q = t + this.azar;
    this.s += ((this.pose === 'sentado' ? 1 : 0) - this.s) * k; this.d += ((this.pose === 'dormido' ? 1 : 0) - this.d) * k; this.c += ((this.pose === 'come' ? 1 : 0) - this.c) * k; this.alegre = Math.max(0, this.alegre - dt); const { s, d, c } = this, feliz = Math.min(1, this.alegre * 2);
    this.fase += dt * (ave ? 15 : liebre ? 11 : this.tipo === 'vaca' ? 7 : 12) * Math.min(1.6, this.anda); const f = this.fase, sen = Math.sin(f) * v, bote = liebre ? Math.max(0, Math.sin(f)) * v * 0.14 : Math.abs(Math.cos(f)) * v * 0.018, L = M.patas[0][1];
    const largo = MASA[this.tipo] ? 1 : 0.6; this.patas.forEach((p, i) => {
      const [x, y, z] = M.patas[i], atras = i > 1, paso = liebre ? (atras ? -sen : sen) * 0.7 : (ave ? (i ? -sen : sen) : (i === 0 || i === 3 ? sen : -sen)) * 0.62;
      p.rotation.x = paso * (1 - s) * (1 - d) + (atras && !liebre ? -s * 1.15 : 0) + d * (ave ? 0 : atras ? -1.45 : liebre ? -1 : -1.5); p.position.set(x * (1 + (atras ? s * 0.35 : 0) + d * 0.25), y + bote - (ave ? d * L * 0.8 : liebre ? d * 0.02 : d * (L - 0.05) * 0.97) - (atras && !liebre ? s * L * 0.56 : 0), z + (atras ? s * 0.06 : 0) - (ave ? 0 : d * 0.03));
    });
    const resp = Math.sin(q * (d > 0.5 ? 1.3 : 2.4)) * 0.012, C = this.cuerpo, baja = ave ? L * 0.82 : liebre ? 0.03 : (L - 0.07) * 0.92; C.position.set(0, M.hombro[0] + bote - d * baja + (liebre ? s * 0.05 : 0) - (ave ? s * L * 0.7 : 0), M.hombro[1]); C.rotation.x = (ave || liebre ? -0.35 : -0.62) * s * (ave ? 0 : 1) + (liebre ? Math.cos(f) * v * 0.2 : 0) + (ave ? c * 0.5 : 0); C.rotation.z = Math.sin(f) * v * (ave ? 0.09 : 0.025); C.scale.set(1 + resp, 1 + resp * 1.4, 1);
    const H = this.cabeza, mira = v > 0.1 || c > 0.3 || d > 0.3 ? 0 : Math.sin(q * 0.45) * Math.max(0, Math.sin(q * 0.17)) * 0.7; H.rotation.y = mira * (1 - feliz) + d * (ave ? 1.2 : 0.35); H.rotation.x = -C.rotation.x * (ave ? 0.2 : 0.8) + c * (ave ? 0.9 : 0.62 * largo + 0.25) + d * 0.25 + this.triste * 0.32 * (1 - c) + Math.sin(q * 1.7) * 0.02 + (c > 0.5 ? Math.sin(t * 7 + this.azar) * 0.07 : 0); H.rotation.z = feliz * Math.sin(t * 6) * 0.12;
    H.position.set(0, M.cabeza[0] - c * (ave ? 0.09 : L * 0.72 + (M.hombro[0] - L) * 0.45) - d * (ave ? 0.05 : M.cabeza[0] * 0.55) + (ave ? Math.sin(f * 2) * 0.012 * v : 0), M.cabeza[1] + c * (ave ? 0.05 : L * 0.4) + (ave ? Math.cos(f * 2) * 0.025 * v : 0));
    if (this.nuca) { const N = this.nuca, a = V1.set(0, M.nuca[1], 0.08), b = V2.copy(H.position).add(V3.set(0, 0.07, 0.03)); N.position.copy(a).add(b).multiplyScalar(0.5); N.scale.z = a.distanceTo(b) * 0.5 + M.nuca[0] * 0.8; N.rotation.x = -Math.atan2(b.y - a.y, b.z - a.z); }
    const W = this.cola; if (this.tipo === 'perro') { W.rotation.z = Math.sin(t * (feliz ? 22 : 9)) * (0.25 + feliz * 0.5) * (1 - d) * (1 - this.triste * 0.8); W.rotation.x = d * -1.1 - s * 0.2 - this.triste * 0.8; } else if (this.tipo === 'gato') { W.rotation.z = Math.sin(q * 1.4) * 0.28 + d * 1.2; W.rotation.x = -0.45 - s * 0.75 - d * 0.7; } else if (this.tipo === 'vaca') W.rotation.z = Math.sin(q * 1.9) * 0.25 * Math.max(0, Math.sin(q * 0.6)); else if (this.tipo !== 'gallina') W.rotation.z = feliz * Math.sin(t * 20) * 0.4;
    this.alas?.forEach((w, i) => { w.rotation.z = (i ? 1 : -1) * (feliz * (0.6 + Math.sin(t * 26) * 0.55) + 0.02); });
    this.parpadeo -= dt; if (this.parpadeo < 0) this.parpadeo = 2 + Math.random() * 4; this.ojos.scale.y = d > 0.5 || (feliz > 0.3 && this.tipo !== 'gallina') ? 0.14 : this.parpadeo < 0.13 ? 0.14 : 1 - this.triste * 0.25;
    let g = this.giro - this.g.rotation.y; g = Math.atan2(Math.sin(g), Math.cos(g)); this.g.rotation.y += g * Math.min(1, dt * 9); this.g.position.set(this.x, this.alto + this.salto, this.z);
  }
  quitar() { this.g.removeFromParent(); }
}

// ---------- Colmena: caja de colores con tejado, y sus abejas ----------
export function cuerpoColmena(o, V, nieve = false) {
  for (const [x, z] of [[-0.24, -0.2], [0.24, -0.2], [-0.24, 0.2], [0.24, 0.2]]) o.pon(G.caja(0.07, 0.24, 0.07, 0.02), '#a97c5b', { x, y: 0.1, z }); o.pon(G.caja(0.66, 0.06, 0.6, 0.02), '#c99b72', { y: 0.23 });
  for (let i = 0; i < 3; i++) { const k = i % 2 ? V.b : V.a, y = 0.38 + i * 0.25; o.pon(G.caja(0.58, 0.235, 0.5, 0.03), k, { y }, 0.12); o.pon(G.caja(0.2, 0.035, 0.03, 0.012), oscurecer(V.a, 0.3), { y: y + 0.04, z: 0.252 }, 0); } o.pon(G.caja(0.3, 0.05, 0.02, 0.01), '#5b4038', { y: 0.29, z: 0.252 }, 0); o.pon(G.caja(0.4, 0.025, 0.12, 0.01), '#c99b72', { y: 0.255, z: 0.3 }, 0);
  for (const l of [-1, 1]) o.pon(G.caja(0.42, 0.05, 0.64, 0.02), nieve ? '#ffffff' : V.c, { x: l * 0.18, y: 1.08, rz: -l * 0.42 }, 0.1); const t = new T.Shape(); t.moveTo(-0.29, 0); t.lineTo(0.29, 0); t.lineTo(0, 0.135); o.pon(G.losa(t, 0.5), V.a, { y: 1, z: -0.25 }, 0); o.pon(G.bola(10), '#fff6e6', { y: 1.05, z: 0.255, sx: 0.045, sy: 0.045, sz: 0.012 }, 0);
}
export function colmena(V, nieve = false) { const o = new Obra(); cuerpoColmena(o, V, nieve); const g = new T.Group(); g.add(o.malla(MAT)); return g;
}
let abeja; const ALA = new T.MeshLambertMaterial({ color: '#ffffff', transparent: true, opacity: 0.75, side: T.DoubleSide });
export function crearAbeja() {
  if (!abeja) { const o = new Obra(); o.pon(G.bola(12), (x, y, z) => (Math.sin(z * 7 + 0.6) > 0 ? '#ffce4f' : '#5b4038'), { sx: 0.034, sy: 0.032, sz: 0.046 }, 0); o.pon(G.bola(10), '#5b4038', { z: 0.044, s: 0.023 }, 0); for (const l of [-1, 1]) o.pon(G.bola(6), '#ffffff', { x: l * 0.012, y: 0.008, z: 0.063, s: 0.006 }, 0); abeja = { c: o.geometria(), a: new T.CircleGeometry(0.03, 10).rotateX(-Math.PI / 2).translate(0.03, 0, 0) }; }
  const g = new T.Group(), m = new T.Mesh(abeja.c, MAT); g.add(m); g.userData.alas = [0, Math.PI].map(r => { const w = new T.Mesh(abeja.a, ALA), e = new T.Group(); e.rotation.y = r; e.position.y = 0.026; e.add(w); g.add(e); return w; }); return g;
}
