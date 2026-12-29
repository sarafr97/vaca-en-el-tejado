// Árboles y arbustos: bolas suaves cubiertas de hojas sueltas, que se mecen con el viento.
import * as T from '../../lib/three.module.min.js';
import { G, Obra, aclarar, azarCon, material, mezclar, oscurecer, copaLigera } from './obra.js';
import { LLANOS, orilla3, alRio, altura, flor, libreDeTodo, trocear } from './terreno.js';

function copa(o, bolas, color, r, { hojas = 80, tam = 0.1, nieve = false } = {}) {
  const y0 = Math.min(...bolas.map(b => b[1] - b[3])), y1 = Math.max(...bolas.map(b => b[1] + b[3])), tono = y => { const t = (y - y0) / (y1 - y0); return t > 0.5 ? aclarar(color, (t - 0.5) * 0.6) : oscurecer(color, (0.5 - t) * 0.5); };
  for (const [x, y, z, a] of bolas) {
    o.pon(G.bola(hojas < 60 ? 8 : 12), (px, py) => tono(y + py * a), { x, y, z, sx: a * 0.95, sy: a * 0.88, sz: a * 0.95 }, 0);
    for (let i = 0; i < hojas * a / 0.6; i++) {
      const v = r() * 2 - 1, g = r() * 6.283, q = Math.sqrt(1 - v * v), nx = q * Math.cos(g), nz = q * Math.sin(g), R = a * (0.94 + r() * 0.14), X = x + nx * R, Y = y + v * R * 0.92, Z = z + nz * R;
      if (bolas.some(b => b[0] !== x && Math.hypot(X - b[0], Y - b[1], Z - b[2]) < b[3] * 0.85)) continue;
      const c = nieve && v > 0.05 + r() * 0.3 ? '#ffffff' : mezclar(tono(Y), r() > 0.5 ? '#fffbe0' : oscurecer(color, 0.25), r() * 0.16);
      o.hoja(X, Y, Z, nx + (r() - 0.5) * 0.45, v + 0.25 + (r() - 0.5) * 0.45, nz + (r() - 0.5) * 0.45, tam * (0.8 + r() * 0.6), c, r() * 6);
    }
  }
}
const tronco = (o, h, a, k = '#a97f64') => { o.pon(G.torno([[a * 1.7, 0], [a * 1.15, h * 0.12], [a * 0.85, h * 0.5], [a * 0.75, h], [0, h]], 10), k, {}, 0.5); for (let i = 0; i < 4; i++) o.pon(G.bola(6), oscurecer(k, 0.12), { x: Math.cos(i * 1.7) * a * 1.4, z: Math.sin(i * 1.7) * a * 1.4, y: 0.03, sx: a * 0.9, sy: 0.07, sz: a * 0.9 }); };
const rama = (o, x, y, z, rx, rz, l, a) => o.pon(G.tubo(0.6, 1, 1, 7), '#a97f64', { x, y, z, rx, rz, sx: a, sy: l, sz: a });

const TIPOS = {
  olivo(o, e, r) { // tronco retorcido y copa plateada
    for (const [x, z, rz, h] of [[-0.1, 0, 0.22, 1.1], [0.12, 0.05, -0.26, 1], [0, -0.08, 0.05, 1.2]]) o.pon(G.torno([[0.24, 0], [0.16, 0.2], [0.13, h * 0.5], [0.1, h], [0, h]], 8), (a, b) => mezclar('#9d8a78', '#7d6a5c', 0.5 + 0.5 * Math.sin(b * 14 + a * 20)), { x, z, rz, ry: x * 9 }, 0.35); rama(o, -0.32, 1.12, 0, 0, 0.9, 0.7, 0.06); rama(o, 0.34, 1.05, 0.05, 0, -0.9, 0.7, 0.06);
    const b = [[0, 1.85, 0, 0.58], [-0.62, 1.55, 0.1, 0.5], [0.62, 1.5, 0, 0.52], [0.05, 1.45, 0.5, 0.46], [0, 1.5, -0.5, 0.48]]; copa(o, b, e.nieve ? '#b9cbb9' : '#9db58a', r, { hojas: 190, tam: 0.066, nieve: e.nieve });
    if (['otono', 'invierno'].includes(e.id)) b.forEach(([x, y, z, a]) => { for (let i = 0; i < 6; i++) { const g = r() * 6.28; o.pon(G.bola(6), i % 2 ? '#5b4a66' : '#6f8a4a', { x: x + Math.cos(g) * a * 0.95, y: y + (r() - 0.6) * a, z: z + Math.sin(g) * a * 0.95, sx: 0.035, sy: 0.05, sz: 0.035 }, 0); } });
  },
  alcornoque(o, e, r) { // tronco rojo, desnudo hasta la cruz, y copa ancha y oscura. El corcho va aparte (veta, en construccion.js)
    o.pon(G.torno([[0.36, 0], [0.25, 0.14], [0.21, 0.5], [0.2, 1.2], [0.24, 1.38], [0, 1.4]], 14), (a, b) => mezclar('#b8613f', '#d08258', 0.5 + 0.5 * Math.sin(b * 11 + a * 14)), {}, 0.4); for (const [x, z, rx, rz, l] of [[-0.3, 0, 0, 0.75, 1], [0.32, 0.05, 0, -0.7, 1.05], [0, 0.26, 0.6, 0.1, 0.8]]) o.pon(G.tubo(0.6, 1, 1, 8), '#8f7564', { x, y: 1.6, z, rx, rz, sx: 0.1, sy: l, sz: 0.1 }, 0.4);
    copa(o, [[0, 2.55, 0, 0.78], [-0.92, 2.15, 0.1, 0.66], [0.95, 2.2, 0, 0.68], [0.1, 2.15, 0.75, 0.62], [-0.05, 2.2, -0.75, 0.64]], e.nieve ? '#9db8a4' : '#6f9668', r, { hojas: 135, tam: 0.082, nieve: e.nieve });
  },
  sauce(o, e, r) { // ramas que caen hasta casi el suelo
    tronco(o, 1.9, 0.17, '#8f7a63'); const k = e.nieve ? '#b5cbb4' : e.id === 'otono' ? '#d9bd6a' : '#a5c878'; copa(o, [[0, 2.6, 0, 0.85], [-0.6, 2.35, 0.1, 0.6], [0.6, 2.35, 0, 0.62], [0, 2.3, 0.6, 0.58], [0, 2.3, -0.6, 0.6]], k, r, { hojas: 120, tam: 0.085, nieve: e.nieve });
    for (let i = 0; i < 46; i++) { const a = i * 2.4, R = 0.75 + r() * 0.6, x = Math.cos(a) * R, z = Math.sin(a) * R, y0 = 2.75 - R * 0.55, l = 1.1 + r() * 0.9; for (let j = 0; j < 15; j++) { const t = j / 15; o.hoja(x * (1 + t * 0.16) + (r() - 0.5) * 0.06, y0 - t * l, z * (1 + t * 0.16) + (r() - 0.5) * 0.06, Math.cos(a), 0.3, Math.sin(a), 0.075, mezclar(k, r() > 0.5 ? '#eaf5c0' : '#5f8a5c', r() * 0.4), 1.57 + (r() - 0.5) * 0.7); } }
  },
  palmera(o, e, r) {
    let x = 0; for (let i = 0; i < 9; i++) { x = 0.035 * i * i * 0.35; o.pon(G.torno([[0.16 - i * 0.007, 0], [0.13 - i * 0.006, 0.36], [0, 0.36]], 10), i % 2 ? '#b08d6a' : '#bf9b76', { x, y: i * 0.34, rz: -0.05 - i * 0.012 }, 0.3); }
    const Y = 3.1; for (let i = 0; i < 10; i++) { const a = i * 0.628 + r() * 0.2, l = 1.35 + r() * 0.3, cae = 0.75 + r() * 0.5, c = i % 2 ? '#7fb56e' : '#6aa463'; for (let j = 0; j < 13; j++) { const t = (j + 0.5) / 13, d = t * l, y = Y + 0.42 * Math.sin(t * 2.2) - t * t * cae, px = x + Math.cos(a) * d, pz = Math.sin(a) * d; o.pon(G.caja(0.13, 0.025, 0.035, 0), oscurecer(c, 0.15), { x: px, y, z: pz, ry: -a, rz: 0.6 - t * 1.6 }, 0); for (const s of [-1, 1]) { const w = 0.3 * Math.sin((t * 0.85 + 0.12) * 3.14) + 0.05; o.pon(G.caja(1, 0.012, 0.085, 0), mezclar(c, e.nieve ? '#ffffff' : '#d9eda0', t * 0.3 + (e.nieve ? 0.2 : 0)), { x: px - Math.sin(a) * s * w * 0.55 + Math.cos(a) * 0.08, y: y - w * 0.22, z: pz + Math.cos(a) * s * w * 0.55 + Math.sin(a) * 0.08, ry: -a - s * 1.15, rz: -0.35, sx: w * 1.15 }, 0); } } }
    for (let i = 0; i < 5; i++) o.pon(G.bola(9), '#a9764f', { x: x + Math.cos(i * 1.26) * 0.15, y: Y - 0.06, z: Math.sin(i * 1.26) * 0.15, s: 0.1 }, 0.3);
  },
  roble(o, e, r, det = 1) { tronco(o, 1.5, 0.15); if (det === 1) { rama(o, -0.24, 1.35, 0.05, 0, 0.7, 0.8, 0.07); rama(o, 0.24, 1.45, 0, 0, -0.7, 0.8, 0.07); } copa(o, [[0, 2.75, 0, 0.8], [-0.62, 2.05, 0.2, 0.66], [0.62, 2.1, 0.1, 0.68], [0.05, 2.0, 0.6, 0.6], [0, 2.1, -0.6, 0.66]], e.copas[Math.floor(r() * 2)], r, { hojas: (det === 1 ? 150 : 45), tam: det === 1 ? 0.095 : 0.17, nieve: e.nieve }); },
  almendro(o, e, r) { // tronco oscuro y copa redonda, en flor desde el invierno
    tronco(o, 1, 0.12, '#7d6358'); rama(o, -0.18, 1.02, 0, 0, 0.75, 0.7, 0.05); rama(o, 0.18, 1, 0.05, 0, -0.75, 0.7, 0.05); const flor = ['invierno', 'primavera'].includes(e.id), b = [[0, 1.98, 0, 0.64], [-0.56, 1.52, 0.1, 0.52], [0.56, 1.5, 0.05, 0.54], [0, 1.46, 0.46, 0.48], [0, 1.52, -0.46, 0.52]]; copa(o, b, flor ? (e.id === 'invierno' ? '#fbe3ec' : '#f6bdd0') : e.id === 'otono' ? '#d9b765' : '#a3bf78', r, { hojas: 200, tam: 0.07 });
    if (e.id === 'verano' || e.id === 'otono') b.forEach(([x, y, z, a]) => { for (let i = 0; i < 5; i++) { const g = r() * 6.28; o.pon(G.bola(6), '#b98a5e', { x: x + Math.cos(g) * a * 0.96, y: y + (r() - 0.6) * a, z: z + Math.sin(g) * a * 0.96, sx: 0.045, sy: 0.07, sz: 0.045 }, 0); } });
  },
  frutal(o, e, r) { tronco(o, 1.1, 0.11); rama(o, -0.16, 1.05, 0, 0, 0.7, 0.6, 0.05); rama(o, 0.16, 1.05, 0.05, 0, -0.7, 0.6, 0.05); const b = [[0, 2.02, 0, 0.62], [-0.48, 1.5, 0.12, 0.5], [0.48, 1.52, 0.06, 0.52], [0, 1.44, 0.42, 0.47], [0, 1.5, -0.42, 0.5]]; copa(o, b, e.id === 'primavera' ? '#f7b7c9' : e.copas[1], r, { hojas: 230, tam: 0.066, nieve: e.nieve }); if (['verano', 'otono'].includes(e.id)) b.forEach(([x, y, z, a]) => { for (let i = 0; i < 4; i++) { const g = r() * 6.28; o.pon(G.bola(8), e.id === 'verano' ? '#f58a4e' : '#ffd76a', { x: x + Math.cos(g) * a * 0.92, y: y + (r() - 0.5) * a, z: z + Math.sin(g) * a * 0.92, s: 0.085 }); } }); },
  pino(o, e, r, det = 1) { tronco(o, 2.6, 0.13, '#b0846a'); if (det === 1) { rama(o, -0.35, 2.35, 0, 0, 0.9, 1, 0.06); rama(o, 0.35, 2.45, 0, 0, -0.9, 1, 0.06); } copa(o, [[0, 3.3, 0, 0.72], [-0.8, 2.95, 0.1, 0.58], [0.8, 3, 0.05, 0.6], [0, 2.95, 0.7, 0.56], [0, 2.95, -0.7, 0.56]], mezclar(e.nieve ? '#8fb3a3' : '#64a077', e.copas[2], 0.3), r, { hojas: (det === 1 ? 130 : 40), tam: det === 1 ? 0.092 : 0.17, nieve: e.nieve }); },
  cipres(o, e, r) {
    tronco(o, 0.4, 0.09); const k = e.nieve ? '#83a999' : '#5f9a76', P = [[0.02, 0.25], [0.32, 0.45], [0.42, 0.95], [0.38, 1.7], [0.26, 2.6], [0.12, 3.3], [0, 3.65]];
    o.pon(G.torno(P, 14), (x, y) => mezclar(oscurecer(k, 0.25), aclarar(k, 0.12), y / 3.6), {}, 0);
    for (let i = 0; i < 520; i++) { const y = 0.4 + r() * 3.15, j = P.findIndex(p => p[1] >= y), a = P[j - 1], b = P[j], R = (a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])) * 1.03, g = r() * 6.28, nx = Math.cos(g), nz = Math.sin(g); o.hoja(nx * R, y, nz * R, nx, 0.7, nz, 0.085 + r() * 0.03, e.nieve && r() > 0.55 ? '#ffffff' : mezclar(k, r() > 0.5 ? '#d8efb8' : '#2f5f52', r() * 0.35), r() * 6); }
  },
  abeto(o, e, r, det = 1) {
    tronco(o, 0.9, 0.14, '#97705a'); const k = e.nieve ? '#86ac9f' : '#4f8f74', n = det === 1 ? 5 : 3; for (let i = 0; i < n; i++) { const t = i / n, y = 0.75 + t * 2.9, R = 1.02 * (1 - t * 0.78), h = 1.25 - t * 0.35; o.pon(new T.ConeGeometry(R, h, 11), (a, b) => mezclar(oscurecer(k, 0.28), aclarar(k, 0.12), b / h + 0.5), { x: (r() - 0.5) * 0.05, y: y + h / 2 - 0.15, z: (r() - 0.5) * 0.05, ry: r() * 3 }, 0); if (det === 1) for (let j = 0; j < 90 - i * 12; j++) { const a = r() * 6.28, q = r() ** 0.6, X = Math.cos(a) * R * q * 1.02, Z = Math.sin(a) * R * q * 1.02; o.hoja(X, y - 0.13 + (1 - q) * h, Z, Math.cos(a), 0.6, Math.sin(a), 0.1 + r() * 0.05, e.nieve && r() > 0.5 ? '#ffffff' : mezclar(k, r() > 0.5 ? '#bfe3b0' : '#2c5f55', r() * 0.35), r() * 6); } }
  },
  arbusto(o, e, r) { const b = [[-0.3, 0.28, 0, 0.33], [0.3, 0.28, 0.04, 0.34], [0, 0.42, -0.02, 0.4], [0.02, 0.26, 0.26, 0.3]]; copa(o, b, e.copas[Math.floor(r() * 3)], r, { hojas: 170, tam: 0.05, nieve: e.nieve }); if (e.nieve) return; const q = e.flores[Math.floor(r() * e.flores.length)]; b.forEach(([x, y, z, a]) => { for (let i = 0; i < 5; i++) { const g = r() * 6.28, v = 0.1 + r() * 0.8, w = Math.sqrt(1 - v * v); o.en({ x: x + Math.cos(g) * a * w, y: y + v * a * 0.95, z: z + Math.sin(g) * a * w }, () => { for (let j = 0; j < 5; j++) o.pon(G.bola(6), q, { x: Math.cos(j * 1.257) * 0.038, z: Math.sin(j * 1.257) * 0.038, sx: 0.034, sy: 0.022, sz: 0.034 }, 0); o.pon(G.bola(6), '#fff0b0', { y: 0.015, s: 0.022 }, 0); }); } }); },
};

/**
 * Todos los árboles y arbustos del pueblo, más el bosque que lo rodea.
 * lista: [{ tipo, x, z }]. Un modelo por tipo y muchas copias, repartidas por trozos del mapa.
 */
export function crearNaturaleza(e, lista) {
  const g = new T.Group(), r = azarCon(77), hoja = material({ hojas: true, calado: true, viento: 0.012 }), t = new T.Object3D(), arboles = new Map(); g.userData = { arboles, hoja };
  const plantar = (tipo, sitios, variantes, det, sombra) => {
    for (let v = 0; v < variantes; v++) {
      const mios = sitios.filter((_, i) => i % variantes === v); if (!mios.length) continue; const o = new Obra(); TIPOS[tipo](o, e, r, det); const geo = o.geometria();
      for (const grupo of trocear(mios, s => [s.x, s.z], 16)) { const m = new T.InstancedMesh(geo, hoja, grupo.length); grupo.forEach((s, i) => { t.position.set(s.x, altura(s.x, s.z) - 0.04, s.z); t.rotation.y = r() * 6.28; t.scale.setScalar(0.92 + r() * 0.3); t.updateMatrix(); m.setMatrixAt(i, t.matrix); if (s.clave) arboles.set(s.clave, { m, i, geo, base: t.matrix.clone() }); }); m.castShadow = sombra; copaLigera(m); m.computeBoundingSphere(); m.userData.lejos = 88; g.add(m); }
    }
  };
  for (const [tipo, n] of [['roble', 3], ['pino', 2], ['cipres', 1], ['frutal', 2], ['almendro', 2], ['arbusto', 3], ['abeto', 2], ['olivo', 2], ['sauce', 1], ['palmera', 2], ['alcornoque', 2]]) { const l = lista.filter(q => q.tipo === tipo); const lejos = q => q.x > 36 || q.z < -21 || q.x < -24; if (['olivo', 'almendro', 'sauce', 'palmera', 'alcornoque'].includes(tipo)) { plantar(tipo, l, n, 1, true); continue; } plantar(tipo, l.filter(q => !lejos(q)), n, 1, true); plantar(tipo, l.filter(lejos), n, tipo === 'abeto' ? 1 : 0.6, true); } // el bosque hondo es tupido: árboles más ligeros
  const borde = []; for (let i = 0; i < 12000 && borde.length < 620; i++) { const x = -84 + r() * 170, z = -98 + r() * 146; if (LLANOS.some(q => x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) || z > orilla3(x) - 5 || z > 24 && r() < 0.6) continue;
    if (alRio(x, z) < 3.4 || !libreDeTodo(x, z, 0.6) || borde.some(b => Math.hypot(b.x - x, b.z - z) < 2.1)) continue; borde.push({ x, z }); }
  // Y al este, detrás de la sierra y la dehesa
  { const q = azarCon(78), n = borde.length; for (let i = 0; i < 5000 && borde.length < n + 190; i++) { const x = 58 + q() * 72, z = -98 + q() * 144; if (LLANOS.some(k => x > k.x0 && x < k.x1 && z > k.z0 && z < k.z1) || z > orilla3(x) - 5 || borde.some(b => Math.hypot(b.x - x, b.z - z) < 2.3)) continue; borde.push({ x, z }); } }
  plantar('roble', borde.filter((_, i) => i % 5 < 3), 2, 0.4, false); plantar('pino', borde.filter((_, i) => i % 5 >= 3), 2, 0.4, false);
  const ab = new Obra(); TIPOS.roble(ab, e, azarCon(9), 1); const abuelo = copaLigera(ab.malla(hoja)); abuelo.name = 'abuelo'; g.add(abuelo); // el roble abuelo, tres veces más alto
  abuelo.position.set(46, -0.05, 11.2); abuelo.scale.set(3, 2.5, 3); for (const m of g.children) m.receiveShadow ||= false;
  return g;
}

/** Maceta con flores. */
export function maceta(o, x, z, e, r) {
  o.en({ x, z }, () => { o.pon(G.torno([[0, 0], [0.15, 0], [0.22, 0.32], [0.25, 0.33], [0.25, 0.41], [0.2, 0.41], [0.19, 0.36], [0, 0.36]], 18), '#dd9377', {}, 0.3); for (let i = 0; i < 9; i++) o.pon(G.bola(8), e.nieve ? '#b4cfbf' : ['#8dbf8a', '#a2cf92'][i % 2], { x: Math.cos(i * 2.4) * 0.13, z: Math.sin(i * 2.4) * 0.13, y: 0.46 + (i % 3) * 0.06, s: 0.1 }, 0.3); const q = e.flores[Math.floor(r() * e.flores.length)]; for (let i = 0; i < 6; i++) flor(o, Math.cos(i * 1.05) * 0.15, 0.45, Math.sin(i * 1.05) * 0.15, q, e, r, 1.15); });
}
