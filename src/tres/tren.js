// Modelos del tren: vía, andenes, puentes, taller, locomotora y vagones. La locomotora mira hacia +z.
import * as T from '../../lib/three.module.min.js';
import { G, Obra, aclarar, azarCon, material, mezclar, oscurecer } from './obra.js';
import { CALADO } from './zonas.js';
import { banco, farola } from './cosas.js';
import { ANDEN, anden, COLORES_TREN, enS, ESTACIONES_TREN, LARGO, PUENTES_VIA, TALLER_TREN, VIA } from '../datos/tren.js';

const VIGA = '#a97c5b', MADERA = '#c99b72', CLARA = '#e3bd93', HIERRO = '#6d6480', OSCURO = '#4d4658', RAIL = '#9c97ab', LATON = '#e0b45a', TRAVIESA = ['#8a6650', '#94705a', '#7d5c48'], PIEDRAS = ['#dccdc2', '#cfc0b8', '#e6dacd', '#d8c4ba'];
const pick = (l, r) => l[Math.floor(r() * l.length)], nevada = (e, k, q) => (e.nieve ? mezclar(k, '#ffffff', q) : k);
export const ALTO_RAIL = 0.17;

// ---------- La vía ----------
/** Perfil llevado a lo largo de la vía: puntos [lado, alto] de una sección. */
function perfil(a, b, seccion) {
  const p = [], n = [], ix = [], N = VIA.length; for (let i = a; i <= b; i++) { const c = VIA[((i % N) + N) % N], d = VIA[(((i + 1) % N) + N) % N], q = VIA[(((i - 1) % N) + N) % N], l = Math.hypot(d[0] - q[0], d[1] - q[1]), u = [(d[1] - q[1]) / l, -(d[0] - q[0]) / l];
    seccion.forEach(([s, y], j) => { p.push(c[0] - 24 + u[0] * s, y, c[1] - 21 + u[1] * s); const v = seccion[Math.min(seccion.length - 1, j + 1)], w = seccion[Math.max(0, j - 1)], ds = v[0] - w[0], dy = v[1] - w[1], m = Math.hypot(ds, dy) || 1; n.push(-dy / m * u[0], ds / m, -dy / m * u[1]); }); }
  const k = seccion.length; for (let i = 0; i < b - a; i++) for (let j = 0; j < k - 1; j++) { const o = i * k + j; ix.push(o, o + k, o + 1, o + 1, o + k, o + k + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setIndex(ix); return g;
}
const sobrePuente = (x, y) => PUENTES_VIA.some(([a, b, w, h]) => x > a - 0.3 && x < a + w + 0.3 && y > b - 0.3 && y < b + h + 0.3);
/** Vía entre dos puntos, en trozos: así solo se dibuja lo que cae en pantalla. s0 puede ser negativo. */
export function via(s0, s1, e) {
  const g = new T.Group(), PASO = LARGO / VIA.length, a0 = Math.floor(s0 / PASO), b0 = Math.ceil(s1 / PASO), TROZO = 44, mat = material(), r = azarCon(61), grava = nevada(e, '#c9bdb3', 0.7);
  for (let a = a0; a < b0; a += TROZO) { const b = Math.min(b0, a + TROZO), o = new Obra(); o.pon(perfil(a, b, [[-0.98, 0.012], [-0.74, 0.07], [0.74, 0.07], [0.98, 0.012]]), (x, y, z) => mezclar(grava, oscurecer(grava, 0.16), 0.5 + 0.5 * Math.sin(x * 23 + z * 31)), {}, 0);
    for (const l of [-0.42, 0.42]) o.pon(perfil(a, b, [[l - 0.045, 0.1], [l - 0.036, ALTO_RAIL], [l + 0.036, ALTO_RAIL], [l + 0.045, 0.1]]), (x, y) => (y > 0.15 ? '#d3d0dc' : RAIL), {}, 0);
    for (let i = a; i < b; i++) { const [x, y] = enS((i + 0.5) * PASO), [p, q] = enS((i + 0.9) * PASO); o.pon(G.caja(1.28, 0.07, 0.19, 0), nevada(e, pick(TRAVIESA, r), 0.25), { x: x - 24, y: 0.09, z: y - 21, ry: Math.atan2(p - x, q - y) }, 0.1); if (i % 2) for (const l of [-1, 1]) o.pon(G.caja(0.12, 0.05, 0.1, 0), pick(PIEDRAS, r), { x: x - 24 + (r() - 0.5) * 0.3 + l * 0.84 * Math.cos(Math.atan2(p - x, q - y)), y: 0.05, z: y - 21 - l * 0.84 * Math.sin(Math.atan2(p - x, q - y)), ry: r() * 6 }, 0); }
    const m = o.malla(mat, { da: false }); m.receiveShadow = true; g.add(m); }
  return g;
}
/** Estacas con cinta por donde irá la vía. */
export function estacas(o, s0, s1) { for (let s = s0; s < s1; s += 5) { const [x, y] = enS(s); o.en({ x: x - 24, z: y - 21, rz: Math.sin(s) * 0.08 }, () => { o.pon(G.caja(0.07, 0.6, 0.07, 0.015), CLARA, { y: 0.28 }); o.pon(G.caja(0.09, 0.09, 0.09, 0.01), '#e8605a', { y: 0.55 }, 0); o.pon(G.caja(0.22, 0.09, 0.015, 0), '#e8605a', { x: 0.13, y: 0.5, rz: -0.3 }, 0); }); } }
/** Los dos puentes sobre el río. */
export function puentes(e) {
  const o = new Obra(), PASO = LARGO / VIA.length; let ini = null; for (let i = 0; i <= VIA.length; i++) { const p = VIA[i % VIA.length], si = i < VIA.length && sobrePuente(...p); if (si && ini == null) ini = i; else if (!si && ini != null) {
    const a = ini, b = i - 1; ini = null; o.pon(perfil(a, b, [[-1.12, -0.06], [-1.12, 0.09], [1.12, 0.09], [1.12, -0.06]]), MADERA, {}, 0); for (let k = a; k < b; k++) { const [x, y] = enS((k + 0.5) * PASO), [p1, q1] = enS((k + 0.9) * PASO), ry = Math.atan2(p1 - x, q1 - y); for (const f of [-0.12, 0.12]) o.pon(G.caja(2.3, 0.08, 0.21, 0.02), nevada(e, k % 2 ? MADERA : CLARA, 0.4), { x: x - 24 + Math.sin(ry) * f, y: 0.05, z: y - 21 + Math.cos(ry) * f, ry }); }
    const n = Math.round((b - a) / 4), alto = t => 0.45 + Math.sin(t * Math.PI) * 1.05, punto = (t, l) => { const s = (a + (b - a) * t) * PASO, [x, y] = enS(s), [p1, q1] = enS(s + 0.2), L = Math.hypot(p1 - x, q1 - y); return [x - 24 + (q1 - y) / L * l * 1.16, y - 21 - (p1 - x) / L * l * 1.16]; }, barra = (A, B, w, k) => { const v = new T.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]), L = v.length(), q = new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize()), 'YXZ'); o.pon(G.caja(w, 1, w, 0), k, { x: (A[0] + B[0]) / 2, y: (A[1] + B[1]) / 2, z: (A[2] + B[2]) / 2, rx: q.x, ry: q.y, rz: q.z, sy: L }, 0.1); };
    for (const l of [-1, 1]) for (let k = 0; k < n * 2; k++) { const t = k / (n * 2), u = (k + 1) / (n * 2), A = punto(t, l), B = punto(u, l); barra([A[0], alto(t), A[1]], [B[0], alto(u), B[1]], 0.12, '#7f93b5'); barra([A[0], 0.05, A[1]], [B[0], 0.05, B[1]], 0.13, '#7f93b5'); if (k) barra([A[0], 0.05, A[1]], [A[0], alto(t), A[1]], 0.07, '#95a7c6'); barra(k % 2 ? [A[0], 0.05, A[1]] : [A[0], alto(t), A[1]], k % 2 ? [B[0], alto(u), B[1]] : [B[0], 0.05, B[1]], 0.05, '#95a7c6'); }
    for (const t of [0.03, 0.5, 0.97]) for (const l of [-0.8, 0.8]) { const [x, z] = punto(t, l); o.pon(G.tubo(0.2, 0.24, 1.3, 10), PIEDRAS[1], { x, y: -0.68, z }, 0.2); } } }
  return o;
}
/** Paso a nivel: tablas entre los raíles y un aspa a cada lado. */
export function pasoNivel(o, x, y, s, e) { const [p, q] = enS(s + 0.4), [a, b] = enS(s), ry = Math.atan2(p - a, q - b); o.en({ x: x - 24, z: y - 21, ry }, () => { for (const l of [-0.78, -0.2, 0.2, 0.78]) o.pon(G.caja(l * l > 0.1 ? 0.5 : 0.32, 0.1, 2, 0.02), nevada(e, MADERA, 0.4), { x: l, y: 0.115 }); for (const l of [-1, 1]) o.en({ x: l * 1.5, z: l * 1.35 }, () => { o.pon(G.tubo(0.05, 0.055, 1.75, 8), '#fffaf2', { y: 0.87 }); for (const y of [0.35, 0.95]) o.pon(G.tubo(0.054, 0.054, 0.25, 8), '#d9534f', { y }, 0); for (const g of [-0.55, 0.55]) { o.pon(G.caja(0.95, 0.15, 0.04, 0.02), '#fffaf2', { y: 1.72, z: 0.04 + g * 0.03, rz: g, ry: 0 }, 0); for (const u of [-0.38, 0.38]) o.pon(G.caja(0.17, 0.155, 0.045, 0.01), '#d9534f', { x: Math.cos(g) * u, y: 1.72 + Math.sin(g) * u, z: 0.04 + g * 0.03, rz: g }, 0); } }); }); }

// ---------- Letreros ----------
const rotulos = new Map();
export function letrero(texto, w, h, { fondo = '#fffaf2', color = '#4f6d8a', borde = null } = {}) {
  const k = [texto, w, h, fondo, color].join('|'); if (!rotulos.has(k)) { const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext('2d'), H = c.height, t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const pinta = () => { x.fillStyle = fondo; x.fillRect(0, 0, 512, H); if (borde) { x.strokeStyle = borde; x.lineWidth = 10; x.strokeRect(9, 9, 494, H - 18); } x.fillStyle = color; x.textAlign = 'center'; x.textBaseline = 'middle'; let n = Math.round(H * 0.7); do { x.font = `700 ${n}px Baloo, Nunito, sans-serif`; n -= 3; } while (x.measureText(texto).width > 460 && n > 14); x.fillText(texto, 256, H * 0.54); t.needsUpdate = true; }; pinta(); document.fonts?.ready?.then(pinta); rotulos.set(k, new T.MeshLambertMaterial({ map: t })); }
  return new T.Mesh(new T.PlaneGeometry(w, h), rotulos.get(k));
}

// ---------- Estaciones ----------
/** Andén de una estación. El grupo queda colocado; hacia -z, la vía. */
export function estacion(E, e, lamparas) {
  const g = new T.Group(), o = new Obra(), luz = new Obra(), r = azarCon(E.id.length * 13), [a, b, w, h] = anden(E), L = ANDEN.largo, F = ANDEN.fondo, grande = E.id === 'pueblo'; g.position.set(a + w / 2 - 24, 0, b + h / 2 - 21); g.rotation.y = E.lado === 'sur' ? 0 : E.lado === 'este' ? Math.PI / 2 : -Math.PI / 2;
  o.pon(G.caja(L, 0.24, F, 0.03), PIEDRAS[1], { y: 0.08 }, 0.2); for (let i = 0; i < 20; i++) o.pon(G.caja(L / 20 - 0.02, 0.05, F - 0.3, 0.01), nevada(e, i % 3 ? MADERA : CLARA, 0.5), { x: -L / 2 + (i + 0.5) * L / 20, y: 0.205, z: 0.12 }); o.pon(G.caja(L, 0.06, 0.24, 0.01), '#fffaf2', { y: 0.2, z: -F / 2 + 0.13 }, 0); for (let i = 0; i < 16; i++) o.pon(G.caja(0.22, 0.012, 0.08, 0), '#e8b84f', { x: -L / 2 + 0.3 + i * (L - 0.6) / 15, y: 0.235, z: -F / 2 + 0.2 }, 0);
  for (const l of [-1, 1]) { o.en({ x: l * (L / 2 + 0.24) }, () => { o.pon(G.caja(0.5, 0.12, F, 0.02), PIEDRAS[2], { y: 0.05 }); }); farola(o, luz, l * (L / 2 - 0.25), F / 2 - 0.22); }
  // Marquesina de madera con dientes de sierra
  const M = grande ? 4.6 : 2.6, alto = 2.15; for (const x of grande ? [-2.1, 0, 2.1] : [-1.1, 1.1]) { o.pon(G.caja(0.13, alto, 0.13, 0.02), '#5f93a8', { x, y: 0.2 + alto / 2, z: F / 2 - 0.24 }); for (const l of [-1, 1]) o.pon(G.caja(0.07, 0.62, 0.07, 0.01), '#5f93a8', { x: x + l * 0.22, y: alto - 0.02, z: F / 2 - 0.24, rz: -l * 0.8 }); o.pon(G.caja(0.07, 0.8, 0.07, 0.01), '#5f93a8', { x, y: alto - 0.02, z: F / 2 - 0.5, rx: -0.85 }); }
  for (let i = 0, n = Math.round(M / 0.24); i < n; i++) o.pon(G.caja(M / n - 0.012, 0.07, 1.55, 0.02), nevada(e, i % 2 ? '#fffaf2' : '#78b0c2', 0.8), { x: -M / 2 + (i + 0.5) * M / n, y: alto + 0.36, z: 0.02, rx: 0.13 }); for (let i = 0, n = Math.round(M / 0.24); i < n; i++) o.pon(G.disco(14), i % 2 ? '#fffaf2' : '#78b0c2', { x: -M / 2 + (i + 0.5) * M / n, y: alto + 0.27, z: -0.77, rx: Math.PI / 2, s: M / n / 2 }, 0);
  banco(o, 0, F / 2 - 0.3, Math.PI); if (grande) { banco(o, -1.7, F / 2 - 0.3, Math.PI); banco(o, 1.7, F / 2 - 0.3, Math.PI); }
  if (grande) { o.en({ x: 3.1, z: F / 2 - 0.3 }, () => { o.pon(G.tubo(0.05, 0.06, 2.2, 8), HIERRO, { y: 1.3 }); o.pon(G.tubo(0.28, 0.28, 0.12, 24), HIERRO, { y: 2.5, rx: Math.PI / 2 }); for (const l of [-1, 1]) { o.pon(G.disco(24), '#fffaf2', { y: 2.5, z: l * 0.065, rx: l * Math.PI / 2, s: 0.23 }, 0); o.pon(G.caja(0.02, 0.15, 0.01, 0), OSCURO, { y: 2.56, z: l * 0.075 }, 0); o.pon(G.caja(0.02, 0.11, 0.01, 0), OSCURO, { x: 0.045, y: 2.48, z: l * 0.075, rz: 1.9 }, 0); } }); }
  o.en({ x: grande ? -3.1 : -2.2, z: F / 2 - 0.3 }, () => { for (const [a, k] of [[0, '#b98a5e'], [0.42, '#8f6a52']]) { o.pon(G.caja(0.38, 0.28, 0.22, 0.04), k, { x: a, y: 0.37 }); o.pon(G.aro(0.07, 0.015, 10, Math.PI), OSCURO, { x: a, y: 0.51 }, 0); } o.pon(G.caja(0.3, 0.2, 0.2, 0.04), '#d98a78', { x: 0.04, y: 0.61, ry: 0.2 }); });
  // Nombre, por las dos caras
  const X = grande ? -3.5 : 2.5; for (const l of [-0.62, 0.62]) o.pon(G.caja(0.07, 1.5, 0.07, 0.01), HIERRO, { x: X + l * 1.35, y: 0.95, z: F / 2 - 0.08 }); o.pon(G.caja(1.8, 0.46, 0.05, 0.02), '#4f6d8a', { x: X, y: 1.5, z: F / 2 - 0.08 }); for (const l of [-1, 1]) { const m = letrero(E.corto, 1.68, 0.36, { borde: '#4f6d8a' }); m.position.set(X, 1.5, F / 2 - 0.08 + l * 0.03); if (l < 0) m.rotation.y = Math.PI; g.add(m); }
  if (r() < 2) for (const l of [-1, 1]) o.en({ x: l * (L / 2 - 0.85), z: F / 2 - 0.2 }, () => { o.pon(G.torno([[0, 0], [0.15, 0], [0.19, 0.26], [0.15, 0.28], [0, 0.26]], 14), '#d67c56', { y: 0.22 }); for (let i = 0; i < 16; i++) o.pon(G.bola(6), i % 3 ? '#8fb07a' : pick(['#f4a3b5', '#fff3e4', '#e8788f', '#f4c25e'], r), { x: (r() - 0.5) * 0.32, y: 0.55 + r() * 0.22, z: (r() - 0.5) * 0.28, s: i % 3 ? 0.075 : 0.05 }, 0); });
  g.add(o.malla(CALADO)); if (luz.i.length) g.add(luz.malla(lamparas, { da: false })); return g;
}
/** Cajas que llegan cada mañana en el vagón de carga. */
export function cajas() { const o = new Obra(); for (const [x, y, z, s, ry] of [[-0.3, 0, 0, 0.5, 0.1], [0.32, 0, 0.05, 0.56, -0.15], [0, 0.5, 0, 0.44, 0.35]]) o.en({ x, y: y + s / 2, z, ry }, () => { o.pon(G.caja(s, s, s, 0.02), CLARA, {}); for (const l of [-1, 1]) for (const [w, h, a, b] of [[s, 0.07, 0, s / 2 - 0.035], [s, 0.07, 0, -s / 2 + 0.035], [0.07, s, s / 2 - 0.035, 0], [0.07, s, -s / 2 + 0.035, 0]]) { o.pon(G.caja(w, h, 0.03, 0.005), VIGA, { x: a, y: b, z: l * s / 2 }, 0); o.pon(G.caja(0.03, h, w, 0.005), VIGA, { x: l * s / 2, y: b, z: a }, 0); } }); return o; }

/** El taller: grúa, banco con planos y los montones de lo que se va juntando. */
export function taller(o, e, parte) {
  const r = azarCon(77); o.en({ x: TALLER_TREN.x - 24, z: TALLER_TREN.y - 21 }, () => {
    for (const l of [-1, 1]) o.pon(G.caja(0.14, 2.3, 0.14, 0.02), VIGA, { x: l * 1.25, y: 1.15, z: -0.5 }); for (const l of [-1, 1]) o.pon(G.caja(0.12, 1.9, 0.12, 0.02), VIGA, { x: l * 1.25, y: 0.95, z: 0.55 }); for (let i = 0; i < 12; i++) o.pon(G.caja(0.24, 0.06, 1.5, 0.02), nevada(e, i % 2 ? '#e79a78' : '#f3b795', 0.85), { x: -1.4 + i * 0.255, y: 2.2, z: 0.02, rx: 0.36 });
    o.pon(G.caja(1.9, 0.09, 0.7, 0.03), MADERA, { y: 0.78, z: -0.05 }); for (const x of [-0.82, 0.82]) for (const z of [-0.3, 0.2]) o.pon(G.caja(0.1, 0.76, 0.1, 0.02), VIGA, { x, y: 0.38, z }); o.pon(G.caja(1, 0.012, 0.52, 0), '#6fa3cf', { x: -0.2, y: 0.83, z: -0.03, ry: 0.08 }, 0); for (const [x, w] of [[-0.44, 0.3], [-0.05, 0.36]]) { o.pon(G.caja(w, 0.004, 0.1, 0), '#ffffff', { x, y: 0.838, z: -0.05, ry: 0.08 }, 0); for (const l of [-0.1, 0.08]) o.pon(G.aro(0.045, 0.008, 14), '#ffffff', { x: x + l, y: 0.838, z: 0.05, rx: Math.PI / 2 }, 0); }
    o.en({ x: 0.62, y: 0.83, ry: 0.7 }, () => { o.pon(G.caja(0.3, 0.05, 0.06, 0.01), VIGA, { y: 0.03 }); o.pon(G.caja(0.09, 0.09, 0.16, 0.02), HIERRO, { x: 0.15, y: 0.04 }); }); o.pon(G.aro(0.13, 0.035, 14, 5), HIERRO, { x: 0.35, y: 0.84, z: -0.25, rx: Math.PI / 2 }, 0);
    // Ruedas, raíles y tablas que van apareciendo
    for (const [x, z, s] of [[-1.72, 0.1, 0.42], [-1.86, 0.34, 0.34]]) o.en({ x, y: s, z, rz: 0.1, ry: 1.25 }, () => aroRueda(o, s)); const n = Math.round(parte * 10); for (let i = 0; i < 3 + n; i++) o.pon(G.caja(1.5, 0.08, 0.16, 0.01), pick([MADERA, CLARA, VIGA], r), { x: 0.1 + (r() - 0.5) * 0.2, y: 0.08 + Math.floor(i / 4) * 0.09, z: 0.62 + (i % 4) * 0.18 }); for (let i = 0; i < n; i++) o.pon(G.caja(0.07, 0.09, 1.3, 0.01), RAIL, { x: 1.66 + (i % 3) * 0.12, y: 0.06 + Math.floor(i / 3) * 0.1, z: 0.1 });
  });
}

// ---------- Locomotora y vagones ----------
function aroRueda(o, s, k = '#c9563f') { o.pon(G.tubo(1, 1, 0.09, 26), OSCURO, { rx: Math.PI / 2, sx: s, sz: s }, 0); o.pon(G.tubo(0.84, 0.84, 0.1, 24), k, { rx: Math.PI / 2, sx: s, sz: s }, 0); for (let i = 0; i < 6; i++) o.pon(G.caja(1.5, 0.12, 0.115, 0), oscurecer(k, 0.25), { rz: i * Math.PI / 6, sx: s, sy: s }, 0); o.pon(G.tubo(0.24, 0.24, 0.16, 12), LATON, { rx: Math.PI / 2, sx: s, sz: s }, 0); }
const MATE = CALADO, geosR = new Map();
function rueda(s, k) { const c = `${s}${k}`; if (!geosR.has(c)) { const o = new Obra(); aroRueda(o, s, k); geosR.set(c, o.geometria()); } const m = new T.Mesh(geosR.get(c), MATE); m.rotation.y = Math.PI / 2; m.castShadow = true; m.userData.s = s; const g = new T.Group(); g.add(m); g.userData.r = m; return g; }
const ponRuedas = (g, k, l) => { g.userData.ruedas = []; for (const [z, s] of l) for (const x of [-0.44, 0.44]) { const q = rueda(s, k); q.position.set(x, ALTO_RAIL + s, z); g.add(q); g.userData.ruedas.push(q.userData.r); } };
/** fase: 1 chasis y ruedas, 2 con caldera, 3 entera. */
export function locomotora(fase, color, nombre) {
  const g = new T.Group(), o = new Obra(), [, K, L] = COLORES_TREN[color] || COLORES_TREN[0], N = '#4a4458'; ponRuedas(g, K, [[-0.95, 0.36], [-0.1, 0.36], [0.98, 0.25]]);
  o.pon(G.caja(0.72, 0.16, 3, 0.03), N, { y: 0.66 }); o.pon(G.caja(1.16, 0.07, 3.02, 0.02), K, { y: 0.77 }); for (const z of [1.5, -1.5]) { o.pon(G.caja(1.14, 0.24, 0.1, 0.02), '#d9534f', { y: 0.62, z }); for (const x of [-0.36, 0.36]) { o.pon(G.tubo(0.045, 0.045, 0.16, 8), HIERRO, { x, y: 0.62, z: z * 1.07, rx: Math.PI / 2 }, 0); o.pon(G.tubo(0.1, 0.1, 0.03, 12), HIERRO, { x, y: 0.62, z: z * 1.12, rx: Math.PI / 2 }, 0); } }
  for (let i = 0; i < 7; i++) o.pon(G.caja(0.06, 0.4, 0.05, 0.01), i % 2 ? LATON : HIERRO, { x: (i - 3) * 0.16, y: 0.38, z: 1.6 - Math.abs(i - 3) * 0.06, rx: -0.35 }); for (const x of [-0.5, 0.5]) { o.pon(G.tubo(0.13, 0.13, 0.42, 14), HIERRO, { x, y: 0.6, z: 1.02, rx: Math.PI / 2 }); }
  g.userData.bielas = [-0.53, 0.53].map(x => { const b = new Obra(); b.pon(G.caja(0.05, 0.08, 1.02, 0.02), '#cfcbd9', {}); const m = b.malla(MATE); m.position.set(x, 0, -0.52); g.add(m); return m; });
  if (fase > 1) {
    o.pon(G.tubo(0.44, 0.44, 1.7, 28), K, { y: 1.2, z: 0.42, rx: Math.PI / 2 }, 0.2); for (const z of [-0.2, 0.3, 0.8]) o.pon(G.aro(0.445, 0.022, 28), LATON, { y: 1.2, z }, 0); o.pon(G.tubo(0.46, 0.46, 0.34, 28), N, { y: 1.2, z: 1.38, rx: Math.PI / 2 }, 0.2); o.pon(G.tubo(0.36, 0.36, 0.05, 24), oscurecer(N, 0.2), { y: 1.2, z: 1.57, rx: Math.PI / 2 }, 0); o.pon(G.aro(0.36, 0.02, 24), LATON, { y: 1.2, z: 1.59 }, 0); o.pon(G.caja(0.3, 0.04, 0.03, 0.01), LATON, { y: 1.2, z: 1.61 }, 0);
    for (const l of [-1, 1]) { o.pon(G.bola(10), '#fffaf2', { x: l * 0.14, y: 1.29, z: 1.59, sx: 0.065, sy: 0.08, sz: 0.03 }, 0); o.pon(G.bola(8), '#3d3546', { x: l * 0.135, y: 1.285, z: 1.615, sx: 0.034, sy: 0.044, sz: 0.02 }, 0); } o.pon(G.aro(0.1, 0.018, 14, Math.PI), '#fffaf2', { y: 1.1, z: 1.615, rz: Math.PI }, 0); // sí, sonríe
    o.pon(G.torno([[0.15, 0], [0.13, 0.08], [0.12, 0.42], [0.2, 0.58], [0.21, 0.66], [0.15, 0.66], [0.12, 0.5], [0, 0.5]], 20), N, { y: 1.58, z: 1.2 }, 0.2); o.pon(G.aro(0.2, 0.025, 20), LATON, { y: 2.18, z: 1.2, rx: Math.PI / 2 }, 0); o.pon(G.torno([[0.2, 0], [0.19, 0.14], [0.12, 0.26], [0, 0.3]], 20), LATON, { y: 1.6, z: 0.55 }, 0.2); o.pon(G.torno([[0.14, 0], [0.13, 0.12], [0.07, 0.2], [0, 0.22]], 18), K, { y: 1.6, z: 0.05 }, 0.2); o.pon(G.tubo(0.025, 0.03, 0.22, 8), LATON, { x: 0.12, y: 1.72, z: 0.02 }, 0); o.pon(G.bola(8), LATON, { x: 0.12, y: 1.85, z: 0.02, s: 0.045 }, 0);
    for (const x of [-0.47, 0.47]) o.pon(G.tubo(0.016, 0.016, 1.8, 6), LATON, { x, y: 1.42, z: 0.5, rx: Math.PI / 2 }, 0); o.en({ y: 1.78, z: 1.52 }, () => { o.pon(G.tubo(0.11, 0.13, 0.16, 16), LATON, { rx: Math.PI / 2 }); o.pon(G.disco(16), '#fff3c4', { z: 0.085, rx: Math.PI / 2, s: 0.1 }, 0); });
  }
  if (fase > 2) {
    for (const x of [-0.54, 0.54]) { o.pon(G.caja(0.07, 0.72, 1.1, 0.02), K, { x, y: 1.14, z: -0.96 }); o.pon(G.caja(0.09, 0.07, 1.14, 0.02), L, { x, y: 1.52, z: -0.96 }); for (const z of [-1.48, -0.44]) o.pon(G.caja(0.09, 1.62, 0.09, 0.02), K, { x, y: 1.6, z }); } o.pon(G.caja(1.08, 0.8, 0.07, 0.02), K, { y: 1.14, z: -0.44 }); for (const x of [-0.36, 0.36]) o.pon(G.aro(0.16, 0.03, 18), LATON, { x, y: 1.86, z: -0.42 }, 0); o.pon(G.caja(1.08, 0.5, 0.07, 0.02), K, { y: 1.02, z: -1.48 });
    for (let i = 0; i < 9; i++) { const a = -0.72 + i * 0.18, y = 2.56 - a * a * 0.42; o.pon(G.caja(0.2, 0.06, 1.46, 0.02), i % 2 ? L : aclarar(L, 0.3), { x: a, y, z: -0.96, rz: -a * 0.72 }); } o.pon(G.caja(0.7, 0.34, 0.24, 0.02), N, { y: 0.98, z: -1.66 }); for (let i = 0; i < 12; i++) o.pon(new T.DodecahedronGeometry(1), ['#3f3947', '#4e4757'][i % 2], { x: -0.28 + (i % 6) * 0.11, y: 1.18, z: -1.7 + Math.floor(i / 6) * 0.1, s: 0.07, ry: i }, 0);
    for (const l of [-1, 1]) { const m = letrero(nombre, 0.94, 0.26, { fondo: '#4a4458', color: '#ffe3a1', borde: '#e0b45a' }); m.position.set(l * 0.582, 1.16, -0.96); m.rotation.y = l * Math.PI / 2; g.add(m); }
  }
  g.add(o.malla(MATE)); g.userData.largo = 3.3; return g;
}
export function vagon(tipo, color) {
  const g = new T.Group(), o = new Obra(), [, K, L] = COLORES_TREN[color] || COLORES_TREN[0], N = '#4a4458', W = 1.16, D = 2.8; ponRuedas(g, K, [[-0.92, 0.23], [0.92, 0.23]]);
  o.pon(G.caja(0.7, 0.14, D, 0.03), N, { y: 0.52 }); o.pon(G.caja(W, 0.08, D, 0.02), MADERA, { y: 0.62 }); for (const z of [-1, 1]) o.pon(G.caja(0.14, 0.08, 0.34, 0.02), HIERRO, { y: 0.52, z: z * (D / 2 + 0.12) });
  if (tipo === 'carga') { for (const x of [-1, 1]) for (const y of [0.78, 0.98]) o.pon(G.caja(0.06, 0.17, D, 0.02), y > 0.8 ? K : aclarar(K, 0.12), { x: x * W / 2, y }); for (const z of [-1, 1]) for (const y of [0.78, 0.98]) o.pon(G.caja(W, 0.17, 0.06, 0.02), y > 0.8 ? K : aclarar(K, 0.12), { y, z: z * D / 2 }); const r = azarCon(5); for (let i = 0; i < 46; i++) o.pon(new T.DodecahedronGeometry(1), pick(['#3f3947', '#4e4757', '#5a5263'], r), { x: (r() - 0.5) * 0.95, y: 0.96 + r() * 0.14, z: 0.25 + r() * 0.95, s: 0.1 + r() * 0.05, ry: r() * 6 }, 0); for (const [x, z, s, a] of [[-0.24, -0.9, 0.5, 0.1], [0.3, -0.75, 0.42, -0.2], [-0.1, -0.35, 0.36, 0.4]]) o.en({ x, y: 0.67 + s / 2, z, ry: a }, () => { o.pon(G.caja(s, s, s, 0.02), CLARA, {}); for (const l of [-1, 1]) { o.pon(G.caja(s + 0.02, 0.07, s + 0.02, 0.01), VIGA, { y: l * s * 0.38 }, 0); } }); o.pon(G.bola(12), '#d8c19a', { x: 0.32, y: 0.86, z: -1.18, sx: 0.2, sy: 0.24, sz: 0.17 }); }
  else {
    for (const x of [-1, 1]) { for (const [y, h, k] of [[0.8, 0.28, K], [1, 0.12, L]]) o.pon(G.caja(0.06, h, D, 0.02), k, { x: x * W / 2, y }); o.pon(G.caja(0.09, 0.05, D + 0.04, 0.02), LATON, { x: x * W / 2, y: 1.09 }); } for (const z of [-1, 1]) for (const x of [-0.42, 0.42]) o.pon(G.caja(0.34, 0.46, 0.06, 0.02), K, { x, y: 0.88, z: z * D / 2 });
    for (const z of [-0.95, 0.95]) o.en({ z, ry: z < 0 ? 0 : Math.PI }, () => { for (let i = 0; i < 3; i++) o.pon(G.caja(1, 0.05, 0.14, 0.02), CLARA, { y: 0.92, z: -0.14 + i * 0.16 }); for (const y of [1.06, 1.2, 1.34]) o.pon(G.caja(1, 0.1, 0.05, 0.02), CLARA, { y, z: -0.24, rx: -0.1 }); for (const x of [-0.44, 0.44]) o.pon(G.caja(0.06, 0.3, 0.4, 0.01), VIGA, { x, y: 0.77 }); });
    const P = 2.42; for (const x of [-1, 1]) for (const z of [-D / 2 + 0.05, 0, D / 2 - 0.05]) o.pon(G.caja(0.07, P - 1.05, 0.07, 0.01), tipo === 'mirador' ? LATON : L, { x: x * W / 2, y: 1.05 + (P - 1.05) / 2, z });
    if (tipo === 'mirador') { const v = new Obra(); for (const z of [-D / 2 + 0.05, -0.68, 0, 0.68, D / 2 - 0.05]) o.pon(G.aro(W / 2, 0.028, 20, Math.PI), LATON, { y: P, z }, 0); for (const a of [0, 0.5, 1]) o.pon(G.caja(0.05, 0.05, D, 0.01), LATON, { x: Math.cos(a * Math.PI) * W / 2, y: P + Math.sin(a * Math.PI) * W / 2, z: 0 }, 0); v.pon(new T.CylinderGeometry(W / 2 - 0.01, W / 2 - 0.01, D, 22, 1, true, -Math.PI / 2, Math.PI).rotateX(-Math.PI / 2), '#cfeaf6', { y: P }, 0); const m = v.malla(new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.28, side: T.DoubleSide, depthWrite: false, emissive: '#5f8fa8', emissiveIntensity: 0.3 }), { da: false }); g.add(m); for (let i = 0; i < 7; i++) { o.pon(G.bola(7), ['#ffe09a', '#f4a3b5', '#a9d6e6'][i % 3], { x: W / 2 + 0.03, y: 2.3 + Math.abs(i - 3) * 0.02, z: -1.2 + i * 0.4, s: 0.05 }, 0); } }
    else for (let i = 0; i < 9; i++) { const a = -0.72 + i * 0.18, y = P + 0.18 - a * a * 0.36; o.pon(G.caja(0.2, 0.06, D + 0.3, 0.02), i % 2 ? L : aclarar(L, 0.3), { x: a, y, rz: -a * 0.66 }); }
  }
  g.add(o.malla(MATE)); g.userData.largo = 3.15; return g;
}
let nube; const vaho = () => nube ??= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); for (const [a, b, s] of [[32, 34, 22], [20, 38, 14], [44, 38, 14], [32, 22, 15]]) { const g = x.createRadialGradient(a, b, s * 0.35, a, b, s); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); } return new T.CanvasTexture(c); })();
export const bocanada = () => { const s = new T.Sprite(new T.SpriteMaterial({ map: vaho(), transparent: true, opacity: 0, depthWrite: false })); s.visible = false; return s; };
export { ESTACIONES_TREN };
