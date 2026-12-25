// Lo que el pueblo levanta: pasos a las zonas nuevas, faro, cueva, empedrado y solares.
import * as T from '../../lib/three.module.min.js';
import { G, azarCon, material, mezclar } from './obra.js';
import { roca, trocear } from './terreno.js';
import { cuerdas } from './construccion.js';

const VIGA = '#a97c5b', MADERA = '#c99b72', CLARA = '#e3bd93', HIERRO = '#6d6480';
const leno = (o, x, y, z, l, a, ry = 0, rz = Math.PI / 2, k = '#a97f64') => o.en({ x, y, z, ry }, () => o.en({ rz }, () => { o.pon(G.tubo(a, a * 1.12, l, 12), k, {}, 0.25); for (const s of [-1, 1]) { o.pon(G.tubo(a * 0.86, a * 0.86, 0.02, 12), '#ecd0a6', { y: s * (l / 2 + 0.005) }, 0); o.pon(G.tubo(a * 0.45, a * 0.45, 0.02, 10), '#cda97e', { y: s * (l / 2 + 0.012) }, 0); } }));
const farolillo = (o, luz, x, y, z) => { o.pon(G.caja(0.02, 0.2, 0.02, 0), HIERRO, { x, y: y + 0.2, z }, 0); luz.base = o.base; luz.pon(G.caja(0.15, 0.2, 0.15, 0.03), '#ffffff', { x, y, z }, 0); o.pon(G.tubo(0.02, 0.14, 0.09, 6), HIERRO, { x, y: y + 0.14, z }); o.pon(G.caja(0.17, 0.03, 0.17, 0.01), HIERRO, { x, y: y - 0.11, z }); };

/** Cuerda con estacas que separa el pueblo de las dunas. */
export function lindeDunas(o) {
  const r = azarCon(41); for (const [a, b] of [[-22, -1.45], [1.7, 18.6]]) { const n = Math.round((b - a) / 1.5); for (let i = 0; i <= n; i++) { const x = a + (b - a) * i / n; o.pon(G.tubo(0.05, 0.065, 0.75, 8), i % 2 ? CLARA : MADERA, { x, y: 0.34, z: 22.85, rz: (r() - 0.5) * 0.12 }); if (i < n) { const L = (b - a) / n; for (let j = 0; j < 6; j++) { const t = (j + 0.5) / 6, y = 0.6 - Math.sin(t * Math.PI) * 0.16; o.pon(G.tubo(0.018, 0.018, 1, 5), '#f3e4cc', { x: x + t * L, y, z: 22.85, rz: Math.PI / 2 - Math.cos(t * Math.PI) * 0.33, sy: L / 6 * 1.08 }, 0); } } } }
}
export function pasoPlaya(o, luz, abierto, e, r) {
  o.en({ x: 0.1, z: 22.8 }, () => {
    if (!abierto) { leno(o, -0.4, 0.3, 0.1, 3.2, 0.27, 0.12); leno(o, 0.5, 0.26, -0.45, 2.6, 0.23, -0.25); leno(o, 0.05, 0.78, -0.12, 2.9, 0.24, 0.05); for (let i = 0; i < 9; i++) o.pon(G.bola(9), mezclar('#f3dfb4', '#dcc08c', r()), { x: -1.6 + i * 0.4, y: 0.02, z: 0.5 + r() * 0.3, sx: 0.45, sy: 0.2, sz: 0.35 }, 0.1); return; }
    for (const l of [-1, 1]) { o.pon(G.tubo(0.1, 0.13, 2.7, 10), '#d9c3a6', { x: l * 1.42, y: 1.35, rz: l * 0.03 }, 0.4); o.pon(G.bola(10), '#f6ead6', { x: l * 1.46, y: 2.74, s: 0.14 }); for (let i = 0; i < 5; i++) o.pon(G.aro(0.125, 0.022, 14), '#f3e4cc', { x: l * 1.42, y: 0.55 + i * 0.045, rx: Math.PI / 2 }, 0); farolillo(o, luz, l * 1.42 - l * 0.27, 1.75, 0.05); }
    o.pon(G.tubo(0.085, 0.1, 3.3, 10), '#d9c3a6', { y: 2.45, rz: Math.PI / 2 - 0.02 }, 0.2); o.pon(G.caja(1.7, 0.52, 0.08, 0.08), '#8fc4d4', { y: 2.02, z: 0.07 }); o.pon(G.caja(1.56, 0.4, 0.03, 0.06), '#fffaf0', { y: 2.02, z: 0.115 }, 0);
    for (let i = 0; i < 3; i++) o.pon(G.aro(0.13, 0.024, 14, Math.PI), '#6fb0c8', { x: -0.42 + i * 0.26, y: 1.97, z: 0.14 }, 0); for (let i = 0; i < 5; i++) o.en({ x: 0.52, y: 2.02, z: 0.14, rz: i * 1.257 }, () => o.pon(G.bola(8), '#f59a7c', { y: 0.075, sx: 0.036, sy: 0.085, sz: 0.022 }, 0)); for (const x of [-0.7, 0.7]) o.pon(G.caja(0.02, 0.22, 0.02, 0), '#c9b394', { x, y: 2.34, z: 0.07 }, 0);
    // Pasarela de tablas sobre la arena
    for (let i = 0; i < 26; i++) o.pon(G.caja(1.9 + (i % 3) * 0.08, 0.07, 0.25, 0.02), i % 4 ? i % 3 ? '#dcc3a0' : '#cdb08a' : '#e8d4b4', { x: (r() - 0.5) * 0.08, y: 0.05, z: 0.5 + i * 0.29, ry: (r() - 0.5) * 0.04 }); for (const x of [-0.75, 0.75]) o.pon(G.caja(0.1, 0.06, 7.5, 0.02), '#b99a75', { x, y: 0.01, z: 4.1 });
    for (let i = 0; i < 9; i++) { const s = new T.Shape(); s.moveTo(-0.1, 0); s.lineTo(0.1, 0); s.lineTo(0, -0.2); o.pon(G.losa(s, 0.01), ['#ffd76a', '#f4a08f', '#8fd0b0', '#8fc1dd'][i % 4], { x: -1.2 + i * 0.3, y: 2.42 - Math.sin(i / 8 * Math.PI) * 0.1, z: 0.12 }, 0); }
  });
}
export function pasoBosque(o, luz, abierto, e, r) {
  o.en({ x: 35.75, z: 2.1 }, () => {
    if (!abierto) { for (const [x, z, s] of [[0, -0.9, 0.7], [0.1, 0.1, 0.85], [-0.1, 1.1, 0.72], [-0.7, 0.55, 0.45], [0.6, -0.4, 0.5]]) roca(o, x, z, s, e, r); leno(o, -0.35, 0.95, 0.1, 3.4, 0.2, Math.PI / 2 + 0.15, Math.PI / 2 - 0.1); return; }
    for (const l of [-1, 1]) { o.en({ z: l * 1.55 }, () => { roca(o, 0, 0.1 * l, 0.42, e, r); for (let i = 0; i < 3; i++) o.pon(G.tubo(0.06, 0.09, 1.5, 8), i % 2 ? '#97755d' : '#a97f64', { x: (i - 1) * 0.1, y: 0.75, z: (i % 2) * 0.1, rz: (i - 1) * 0.08 }, 0.3); }); farolillo(o, luz, -0.05, 1.62, l * 1.05); }
    // Arco de ramas entrelazadas con hojas
    for (let c = 0; c < 3; c++) for (let i = 0; i < 12; i++) { const a = Math.PI * (i + 0.5) / 12, y = 1.35 + Math.sin(a) * (1.05 + c * 0.05), z = Math.cos(a) * 1.55; o.pon(G.tubo(0.05, 0.06, 0.46, 7), ['#a97f64', '#97755d', '#b98d70'][c], { x: (c - 1) * 0.1 + Math.sin(i * 1.3 + c * 2) * 0.05, y, z, rx: -Math.atan2(Math.cos(a) * 1.05, Math.sin(a) * 1.55) + Math.PI / 2 }, 0.1); }
    for (let i = 0; i < 260; i++) { const a = Math.PI * r(), q = 1 + (r() - 0.5) * 0.24; o.hoja((r() - 0.5) * 0.5, 1.35 + Math.sin(a) * 1.15 * q, Math.cos(a) * 1.6 * q, (r() - 0.5), 0.6, (r() - 0.5), 0.09 + r() * 0.05, e.nieve && r() > 0.5 ? '#ffffff' : mezclar(e.copas[2], r() > 0.5 ? '#d8efb8' : '#3f7a63', r() * 0.5), r() * 6); }
  });
}
/** La boca de la cueva, en una ladera de roca. */
export function bocaCueva(o, luz, abierta, e, r) {
  const K = ['#b9afba', '#c7bdc4', '#a79daf', '#cfc6c8'], piedra = (x, y, z, s) => o.pon(new T.IcosahedronGeometry(1, 1), (a, b) => mezclar(K[Math.floor(Math.abs(a * 7 + b * 3)) % 4], e.nieve && b > 0.35 ? '#ffffff' : '#93a58d', b > 0.45 ? 0.65 : 0.08), { x, y, z, sx: s * (0.9 + r() * 0.3), sy: s * (0.75 + r() * 0.35), sz: s * (0.8 + r() * 0.2), ry: r() * 6, rz: (r() - 0.5) * 0.5 }, 0.4);
  o.en({ x: 48, z: -16.3 }, () => {
    for (let i = 0; i < 46; i++) { const a = Math.PI * (i / 45), R = 2.3 + (i % 3) * 0.55, x = Math.cos(a) * R * 1.25, y = Math.sin(a) * R * 0.95; if (Math.abs(x) < 1.75 && y < 2.75) continue; piedra(x, y, -0.7 - (i % 3) * 0.75, 0.62 + r() * 0.35); } for (const [x, y] of [[-0.9, 3], [0, 3.15], [0.9, 3], [-1.5, 2.8], [1.5, 2.8]]) piedra(x, y, -0.75, 0.5); for (let i = 0; i < 16; i++) piedra(-3.6 + i * 0.48, 1.4 + Math.sin(i / 15 * Math.PI) * 1.6, -2.8 - r(), 1.1 + r() * 0.4); for (const [x, z, s] of [[-2.6, 0.5, 0.45], [2.5, 0.6, 0.5], [-3.3, -0.2, 0.7], [3.2, 0, 0.72]]) piedra(x, s * 0.4, z, s);
    const f = new T.Shape(); f.moveTo(-1.35, 0); f.lineTo(1.35, 0); f.lineTo(1.35, 1.3); f.absarc(0, 1.3, 1.35, 0, Math.PI); o.pon(new T.ShapeGeometry(f, 20), (x, y) => mezclar('#2b2342', '#5a4a86', Math.max(0, 1 - Math.hypot(x, y - 0.8) / 1.6) * (abierta ? 0.8 : 0)), { z: -0.75 }, 0);
    if (!abierta) { for (const [x, y, z, s] of [[-0.7, 0.35, -0.1, 0.6], [0.65, 0.4, -0.05, 0.65], [0, 0.3, 0.2, 0.55], [-0.35, 1.15, -0.25, 0.55], [0.5, 1.25, -0.3, 0.5], [0, 1.9, -0.45, 0.5], [-0.95, 1.3, -0.4, 0.4]]) piedra(x, y, z, s); return; }
    for (const l of [-1, 1]) { o.pon(G.caja(0.26, 2.3, 0.28, 0.04), VIGA, { x: l * 1.2, y: 1.15, z: -0.25 }, 0.35); o.pon(G.caja(0.16, 0.75, 0.16, 0.03), MADERA, { x: l * 0.95, y: 2.02, z: -0.22, rz: l * 0.8 }); farolillo(o, luz, l * 1.2, 1.62, 0.1); o.pon(G.caja(0.14, 0.05, 0.3, 0.01), HIERRO, { x: l * 1.2, y: 1.86, z: 0 }); }
    o.pon(G.caja(3.1, 0.3, 0.36, 0.05), VIGA, { y: 2.42, z: -0.08 }, 0.1); for (const l of [-0.42, 0.42]) o.pon(G.caja(0.07, 0.05, 2.2, 0.01), HIERRO, { x: l, y: 0.05, z: 0.35 }); for (let i = 0; i < 4; i++) o.pon(G.caja(1.2, 0.05, 0.18, 0.02), VIGA, { y: 0.02, z: -0.45 + i * 0.55 });
    for (const [x, z, h, k] of [[-1.75, 0.3, 0.6, '#b59be6'], [-1.95, 0.45, 0.4, '#cdb8f2'], [1.8, 0.35, 0.5, '#a9b8f0']]) o.pon(G.tubo(0.02, 0.1, h, 6), k, { x, y: h / 2, z, rz: x * 0.12 }, 0.2);
  });
}
/** Faro: apagado y descascarillado, o recién pintado. Devuelve además la linterna que gira. */
export function faro(o, luz, x, z, vivo, e, r) {
  o.en({ x, z }, () => {
    const R = y => 1.02 - y * 0.075, B = vivo ? '#fffaf2' : '#ddd3ca', F = vivo ? '#e8705c' : '#c79a8d';
    for (let i = 0; i < 14; i++) { const a = i * 0.449; roca(o, Math.cos(a) * 1.35, Math.sin(a) * 1.15, 0.2 + r() * 0.14, e, r); } o.pon(G.tubo(1.22, 1.32, 0.35, 28), '#d3c7c0', { y: 0.17 }, 0.3);
    for (let i = 0; i < 6; i++) { const y = 0.35 + i * 0.75; o.pon(new T.CylinderGeometry(R(y + 0.75), R(y), 0.75, 30, 3), (a, b, c) => (!vivo && Math.sin(a * 9 + i) * Math.sin(b * 11 + c * 7) > 0.55 ? '#b9a698' : i % 2 ? F : B), { y: y + 0.375 }, 0.08); }
    o.pon(G.losa((() => { const f = new T.Shape(); f.moveTo(-0.34, 0); f.lineTo(0.34, 0); f.lineTo(0.34, 0.85); f.absarc(0, 0.85, 0.34, 0, Math.PI); return f; })(), 0.14, 0.02), vivo ? '#6f8fc4' : '#8f8290', { y: 0.35, z: 0.93 }); o.pon(G.caja(1, 0.16, 0.5, 0.04), '#e0d5cb', { y: 0.26, z: 1.25 }); o.pon(G.caja(1.3, 0.14, 0.7, 0.04), '#d3c7c0', { y: 0.1, z: 1.45 });
    for (const [y, a] of [[2.2, 0], [3.5, 0.4]]) o.en({ ry: a, y }, () => { luz.base = o.base; o.pon(G.caja(0.42, 0.56, 0.1, 0.03), '#fffaf0', { z: R(y) - 0.02 }); (vivo ? luz : o).pon(G.caja(0.28, 0.42, 0.04, 0), vivo ? '#ffffff' : '#6d6076', { z: R(y) + 0.04 }, 0); });
    const h = 4.85; o.pon(G.tubo(0.98, 0.78, 0.16, 26), vivo ? '#5d5a72' : '#8f8894', { y: h + 0.08 }); for (let i = 0; i < 14; i++) o.pon(G.tubo(0.02, 0.02, 0.4, 5), HIERRO, { x: Math.cos(i * 0.449) * 0.9, y: h + 0.35, z: Math.sin(i * 0.449) * 0.9 }, 0); if (vivo) o.pon(G.aro(0.9, 0.024, 30), HIERRO, { y: h + 0.55, rx: Math.PI / 2 }, 0);
    luz.base = o.base; (vivo ? luz : o).pon(G.tubo(0.46, 0.46, 0.72, 16), vivo ? '#ffffff' : '#7a7083', { y: h + 0.55 }, 0); for (let i = 0; i < 8; i++) o.pon(G.caja(0.04, 0.74, 0.04, 0), HIERRO, { x: Math.cos(i * 0.785) * 0.47, y: h + 0.55, z: Math.sin(i * 0.785) * 0.47 }, 0);
    o.pon(G.torno([[0.62, 0], [0.56, 0.1], [0.3, 0.42], [0.06, 0.55], [0.05, 0.8], [0, 0.82]], 22), vivo ? '#e8705c' : '#b08a80', { y: h + 0.92 }, 0.2); o.pon(G.bola(10), vivo ? '#ffd98c' : '#a59a9a', { y: h + 1.78, s: 0.09 });
  });
}
/** Dos haces de luz que giran de noche. */
export function hacesFaro() {
  const g = new T.Group(), l = document.createElement('canvas'); l.width = 128; l.height = 32; const c = l.getContext('2d'), q = c.createLinearGradient(0, 0, 128, 0); q.addColorStop(0, 'rgba(255,236,180,.75)'); q.addColorStop(1, 'rgba(255,236,180,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 32); c.globalCompositeOperation = 'destination-in'; const v = c.createLinearGradient(0, 0, 0, 32); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(0.5, 'rgba(0,0,0,1)'); v.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = v; c.fillRect(0, 0, 128, 32);
  const m = new T.MeshBasicMaterial({ map: new T.CanvasTexture(l), transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, opacity: 0, fog: false });
  for (const s of [0, Math.PI]) for (const rx of [0, Math.PI / 2, Math.PI / 4, -Math.PI / 4]) { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.Float32BufferAttribute([0.3, 0.16, 0, 0.3, -0.16, 0, 26, 2.3, 0, 26, -2.3, 0], 3)); geo.setAttribute('uv', new T.Float32BufferAttribute([0, 1, 0, 0, 1, 1, 1, 0], 2)); geo.setIndex([0, 1, 2, 2, 1, 3]); geo.rotateX(rx); geo.rotateY(s); g.add(new T.Mesh(geo, m)); }
  g.userData.m = m; g.userData.suelta = () => { m.map.dispose(); m.dispose(); }; return g;
}
/** Solar con cuerdas y montones de lo que ya se ha aportado. t: de 0 a 1. */
export function solar(o, x, z, w, d, t, r) {
  o.en({ x: x - w / 2, z: z - d }, () => { cuerdas(o, w, d); });
  if (t <= 0) return; o.en({ x, z }, () => {
    for (let i = 0; i < Math.ceil(t * 10); i++) { const f = i < 4 ? 0 : i < 7 ? 1 : i < 9 ? 2 : 3, n = i - [0, 4, 7, 9][f]; leno(o, -w * 0.24, 0.13 + f * 0.22, -d * 0.62 + (n + f / 2) * 0.27, 1.5, 0.12, 0.04); }
    for (let i = 0; i < Math.ceil(t * 14); i++) o.pon(G.caja(0.34, 0.2, 0.24, 0.05), ['#dccdc2', '#cfc0b8', '#d98f72'][i % 3], { x: w * 0.12 + (i % 4) * 0.36, y: 0.1 + Math.floor(i / 8) * 0.2, z: -d * 0.35 - Math.floor(i % 8 / 4) * 0.3, ry: (r() - 0.5) * 0.3 });
  });
  if (t > 0.45) o.en({ x, z }, () => { for (const [a, b] of [[-1, -1], [1, -1], [-1, -0], [1, -0]]) o.pon(G.caja(0.14, 2, 0.14, 0.03), CLARA, { x: a * (w / 2 - 0.3), y: 1, z: b * (d - 0.5) - 0.25 }); for (const q of [-0.25, -d + 0.25]) o.pon(G.caja(w - 0.5, 0.13, 0.13, 0.03), MADERA, { y: 1.95, z: q }); });
}
/** Adoquines sobre los caminos del pueblo, por trozos. */
export function empedrado(sendas, libre, e) {
  const g = new T.Group(), r = azarCon(63), sitios = [], T0 = ['#e2d4c6', '#d6c7ba', '#ecdfd2', '#dccabf', '#cfc3bd'];
  for (const s of sendas) { let resto = 0; for (let i = 1; i < s.p.length; i++) { const [ax, az] = s.p[i - 1], [bx, bz] = s.p[i], L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L; for (; resto < L; resto += 0.43) { const fila = Math.round((resto + i * 7) / 0.43), n = Math.round(s.ancho / 0.46); for (let j = 0; j < n; j++) { const q = (j + 0.5 + (fila % 2 ? 0.25 : -0.25)) / n * s.ancho - s.ancho / 2 + (r() - 0.5) * 0.06, x = ax + ux * resto - uz * q, z = az + uz * resto + ux * q; if (Math.abs(q) > s.ancho / 2 + 0.05 || !libre(x, z) || sitios.some(([a, b]) => Math.abs(a - x) < 0.3 && Math.abs(b - z) < 0.3)) continue; sitios.push([x, z, Math.atan2(-uz, ux), r()]); } } resto -= L; } }
  const geo = G.bola(9).clone(), mat = material({ vertices: false }), t = new T.Object3D(), k = new T.Color();
  for (const l of trocear(sitios, q => q)) { const m = new T.InstancedMesh(geo, mat, l.length); l.forEach(([x, z, a, q], i) => { t.position.set(x, 0.012, z); t.rotation.y = a; t.scale.set(0.2 + q * 0.03, 0.05, 0.21); t.updateMatrix(); m.setMatrixAt(i, t.matrix); m.setColorAt(i, k.set(mezclar(T0[Math.floor(q * 5)], '#ffffff', e.nieve ? 0.4 : 0))); }); m.receiveShadow = true; m.computeBoundingSphere(); g.add(m); }
  return g;
}
