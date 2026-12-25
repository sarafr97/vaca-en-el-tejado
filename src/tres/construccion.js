// Las casas que construye quien juega, pieza a pieza: suelos, paredes, huecos, adornos y tejados.
// Origen: la esquina de arriba a la izquierda de la parcela. Una casilla mide 1.
import * as T from '../../lib/three.module.min.js';
import { G, Obra, aclarar, azarCon, material, mezclar, oscurecer } from './obra.js';
import { MATES } from './casas.js';
import { PISOS, MUROS, HUECOS, TEJADOS, ALTO_MURO as H, PENDIENTE } from '../datos/construir.js';
import { partes } from '../nucleo/obras.js';
import { baranda } from './muebles.js';

const VIGA = '#a97c5b', PIEDRA = '#ddd0c4', HIERRO = '#6d6480', VERDES = ['#7fae7a', '#97c98a', '#6a9f70'], PIEDRAS = ['#dccdc2', '#cfc0b8', '#e6dacd', '#d8c4ba'];
export const PISO = 0.1; // altura a la que queda el suelo
const azarDe = k => { let n = 7; for (const c of k) n = n * 31 + c.charCodeAt(0) | 0; return azarCon(n); };

// ---------- Suelos ----------
let enAlto = false; // mientras se modela una planta de arriba
function piso(o, v, k) {
  const [x, y] = partes(k), c = v.c || PISOS[v.t].color, r = azarDe(k); if (enAlto) o.pon(G.caja(1, 0.13, 1, 0), VIGA, { x: x + 0.5, y: -0.05, z: y + 0.5 }, 0.1); o.pon(G.caja(1, 0.07, 1, 0), oscurecer(PIEDRA, 0.15), { x: x + 0.5, y: 0.02, z: y + 0.5 }, 0);
  if (v.t === 'tablas') for (let i = 0; i < 4; i++) { const t = 0.3 + r() * 0.4; for (const [a, w] of [[t / 2, t], [(1 + t) / 2, 1 - t]]) o.pon(G.caja(1, 0.06, 0.24, 0.012), r() > 0.5 ? aclarar(c, r() * 0.2) : oscurecer(c, r() * 0.1), { x: x + a, y: PISO - 0.03, z: y + 0.125 + i * 0.25, sx: w - 0.012 }, 0); }
  else for (let i = 0; i < 4; i++) o.pon(G.caja(0.475, 0.06, 0.475, 0.03), r() > 0.5 ? aclarar(c, r() * 0.25) : oscurecer(c, r() * 0.09), { x: x + 0.25 + (i % 2) * 0.5, y: PISO - 0.03, z: y + 0.25 + (i >> 1) * 0.5 }, 0.1);
}

// ---------- Paredes ----------
/** Rellena un trozo de pared, de x0 a x1 y de y0 a y1, con su material. */
function lienzo(o, t, c, x0, x1, y0, y1, r) {
  const w = x1 - x0, h = y1 - y0, x = (x0 + x1) / 2; if (w < 0.02 || h < 0.02) return;
  if (t === 'madera') { const P = 0.275; for (let i = Math.floor(y0 / P + 0.01); i * P < y1 - 0.01; i++) { const a = Math.max(y0, i * P), b = Math.min(y1, (i + 1) * P), q = (i * 7 % 5) / 5; o.pon(G.caja(1, 1, 0.13, 0), i % 2 ? aclarar(c, 0.06 + q * 0.1) : oscurecer(c, 0.03 + q * 0.06), { x, y: (a + b) / 2, sx: w, sy: b - a - 0.012 }, 0.35); } o.pon(G.caja(1, 1, 0.09, 0), oscurecer(c, 0.35), { x, y: (y0 + y1) / 2, sx: w, sy: h }, 0); }
  else if (t === 'cal') { o.pon(G.caja(1, 1, 0.16, 0), (a, b) => mezclar(oscurecer(c, 0.08), c, Math.min(1, (y0 + (b + 0.5) * h) / 1.2)), { x, y: (y0 + y1) / 2, sx: w, sy: h }, 0); if (y0 < 0.05 && !enAlto) for (let a = x0; a < x1 - 0.03;) { const n = Math.min(x1 - a, 0.26 + r() * 0.2), q = 0.26 + r() * 0.08; o.pon(G.caja(1, 1, 1, 0.12), PIEDRAS[Math.floor(r() * 4)], { x: a + n / 2, y: q / 2, sx: n - 0.015, sy: q, sz: 0.24 }); a += n; } if (w > 0.8 && h > 1.5) for (let i = 0; i < 3; i++) for (const l of [-1, 1]) o.pon(G.caja(0.16, 0.07, 0.012, 0.004), r() > 0.5 ? aclarar(c, 0.6) : oscurecer(c, 0.07), { x: x + (r() - 0.5) * 0.7, y: 0.6 + r() * 1.3, z: l * 0.082, sx: 0.7 + r() * 0.8 }, 0); }
  else { o.pon(G.caja(1, 1, 0.13, 0), oscurecer(c, 0.3), { x, y: (y0 + y1) / 2, sx: w, sy: h }, 0); const P = 0.275; for (let i = Math.floor(y0 / P + 0.01); i * P < y1 - 0.01; i++) { const a = Math.max(y0, i * P), b = Math.min(y1, (i + 1) * P); for (let p = x0 - (i % 2) * 0.12; p < x1 - 0.02;) { const n = 0.24 + r() * 0.22, u = Math.max(p, x0), v = Math.min(p + n, x1); p += n; if (v - u < 0.04) continue; const q = r(); o.pon(G.caja(1, 1, 1, 0.13), q > 0.6 ? aclarar(c, q * 0.3) : oscurecer(c, 0.02 + q * 0.16), { x: (u + v) / 2, y: (a + b) / 2, sx: v - u - 0.018, sy: b - a - 0.018, sz: 0.19 + r() * 0.03 }, 0.3); } } }
}
const bocadillo = (w, y0, y1) => { const f = new T.Shape(), a = w / 2; f.moveTo(-a, y0); f.absarc(0, y0, a, Math.PI, 0, true); f.lineTo(a, y1); f.lineTo(-a, y1); f.lineTo(-a, y0); return f; };

function muro(p, v, k, e, dir) {
  const { o, luz, verde } = p, [d, x, y] = partes(k), r = azarDe(k), c = v.c || MUROS[v.t].color, donde = d === 'h' ? { x: x + 0.5, z: y } : { x, z: y + 0.5, ry: Math.PI / 2 };
  o.en(donde, () => {
    if (v.t === 'valla') { for (let i = 0; i < 4; i++) o.pon(G.caja(0.13, 0.74, 0.07, 0.035), c, { x: -0.375 + i * 0.25, y: 0.37 }); for (const q of [0.24, 0.52]) o.pon(G.caja(1, 0.09, 0.05, 0.02), oscurecer(c, 0.08), { y: q, z: -0.05 }); return; }
    const m = v.p || HUECOS[v.h]?.color;
    if (!v.h) lienzo(o, v.t, c, -0.5, 0.5, 0, H, r);
    else if (v.h === 'ventana') {
      const w = 0.66, a = 0.82, b = 1.68; lienzo(o, v.t, c, -0.5, -w / 2, 0, H, r); lienzo(o, v.t, c, w / 2, 0.5, 0, H, r); lienzo(o, v.t, c, -w / 2, w / 2, 0, a, r); lienzo(o, v.t, c, -w / 2, w / 2, b, H, r);
      luz.base = o.base; luz.pon(G.caja(w, b - a, 0.05, 0), '#ffffff', { y: (a + b) / 2 }, 0); for (const l of [-1, 1]) { o.pon(G.caja(0.07, b - a + 0.1, 0.24, 0.02), '#fffaf0', { x: l * w / 2, y: (a + b) / 2 }, 0); o.pon(G.caja(w + 0.12, 0.07, l > 0 ? 0.24 : 0.3, 0.02), l > 0 ? '#fffaf0' : PIEDRA, { y: l > 0 ? b : a }, 0); }
      o.pon(G.caja(0.04, b - a, 0.09, 0), '#fffaf0', { y: (a + b) / 2 }, 0); o.pon(G.caja(w, 0.04, 0.09, 0), '#fffaf0', { y: (a + b) / 2 + 0.05 }, 0);
      for (const l of [-1, 1]) o.en({ x: l * (w / 2 + 0.1), y: (a + b) / 2, z: dir * 0.13, ry: -l * dir * 0.18 }, () => { o.pon(G.caja(0.19, b - a + 0.08, 0.045, 0.02), m, {}); for (let i = 0; i < 5; i++) o.pon(G.caja(0.13, 0.05, 0.03, 0.01), aclarar(m, 0.22), { y: -0.32 + i * 0.16, z: dir * 0.022, rx: dir * 0.5 }, 0); });
    } else {
      const w = 0.8, q = v.h === 'arco' ? 1.42 : 1.36; lienzo(o, v.t, c, -0.5, -w / 2, 0, H, r); lienzo(o, v.t, c, w / 2, 0.5, 0, H, r); const cal = v.t === 'cal' ? c : v.t === 'madera' ? aclarar(c, 0.06) : oscurecer(c, 0.06);
      o.pon(G.losa(bocadillo(w, q, H), 0.15), cal, { z: -0.075 }, 0); const K = v.h === 'arco' ? PIEDRA : '#fffaf0'; for (const l of [-1, 1]) o.pon(G.caja(0.09, q, 0.24, 0.025), K, { x: l * w / 2, y: q / 2 }, 0.2); o.pon(G.aro(w / 2, 0.045, 20, Math.PI), K, { y: q, sz: 2.6 }, 0); o.pon(G.caja(w + 0.1, 0.05, 0.36, 0.015), PIEDRA, { y: PISO - 0.02 }, 0);
      if (v.h === 'puerta') o.pon(G.caja(w, 0.035, 0.4, 0.01), mezclar(m, '#fff0dc', 0.45), { y: PISO - 0.03, z: dir * 0.36 }, 0);
    }
    o.pon(G.caja(1.02, 0.1, 0.22, 0.02), v.t === 'piedra' ? PIEDRA : VIGA, { y: H - 0.03 }, 0);
    // Adornos: siempre hacia fuera
    const F = e.flores;
    if (v.a === 'jardinera') { o.pon(G.caja(0.84, 0.19, 0.23, 0.05), '#cf8f72', { y: 0.68, z: dir * 0.21 }); for (let i = 0; i < 9; i++) { const X = -0.35 + i * 0.0875, Z = dir * (0.2 + (i % 2) * 0.05); o.pon(G.bola(8), e.nieve ? '#ffffff' : i % 2 ? '#8dbf8a' : '#a6d294', { x: X, y: 0.79, z: Z, s: 0.085 }); if (!e.nieve) o.pon(G.bola(7), F[i % F.length], { x: X + 0.02, y: 0.88 - (i % 3) * 0.045, z: Z + dir * 0.05, s: 0.05 }, 0.1); } }
    if (v.a === 'farol') { o.pon(G.caja(0.05, 0.05, 0.26, 0.02), HIERRO, { y: 1.72, z: dir * 0.2 }); luz.base = o.base; luz.pon(G.caja(0.15, 0.21, 0.15, 0.03), '#ffffff', { y: 1.52, z: dir * 0.3 }, 0); o.pon(G.tubo(0.02, 0.15, 0.1, 6), HIERRO, { y: 1.68, z: dir * 0.3 }); o.pon(G.caja(0.17, 0.03, 0.17, 0.01), HIERRO, { y: 1.4, z: dir * 0.3 }); }
    if (v.a === 'toldo') for (let i = 0; i < 5; i++) { const a = 0.21, X = -0.42 + i * a, q = i % 2 ? '#fff6ea' : v.p || '#f08f7c'; o.pon(G.caja(a, 0.04, 0.74, 0.01), q, { x: X, y: 1.98, z: dir * 0.42, rx: dir * 0.4 }, 0); o.pon(G.tubo(a / 2, a / 2, 0.035, 12), q, { x: X, y: 1.83, z: dir * 0.76, rx: Math.PI / 2 }, 0.1); }
    if (v.a === 'hiedra') { verde.base = o.base; for (let i = 0; i < 130; i++) { const t = r(), Y = 0.1 + t * 2, X = (r() - 0.5) * (1 - t * 0.35), q = e.nieve ? ['#a9c4b4', '#ffffff'][i % 2] : VERDES[i % 3]; verde.hoja(X, Y, dir * (0.12 + r() * 0.05), 0, 0.4, dir, 0.1, q, r() * 6); if (i % 13 === 0 && !e.nieve) verde.pon(G.bola(6), F[i % F.length], { x: X, y: Y, z: dir * 0.17, s: 0.045 }, 0); } }
  });
}
/** Hoja de la puerta, con el gozne en el origen: así puede abrirse. */
export function hojaPuerta(color) {
  const o = new Obra(), f = new T.Shape(), a = 0.37; f.moveTo(0, 0); f.lineTo(a * 2, 0); f.lineTo(a * 2, 1.36); f.absarc(a, 1.36, a, 0, Math.PI); f.lineTo(0, 0);
  o.pon(G.losa(f, 0.05, 0.012), color, { z: -0.025 }, 0.25); for (const l of [-1, 1]) { for (const x of [0.2, 0.37, 0.54]) o.pon(G.caja(0.02, 1.3, 0.01, 0), oscurecer(color, 0.28), { x, y: 0.72, z: l * 0.04 }, 0); for (const y of [0.35, 1.2]) o.pon(G.caja(0.5, 0.06, 0.02, 0.008), HIERRO, { x: 0.27, y, z: l * 0.042 }, 0); o.pon(G.bola(8), '#ffe09a', { x: 0.64, y: 0.8, z: l * 0.065, s: 0.045 }, 0); } return o;
}
/** Postes en las esquinas y donde acaba una pared: tapan las juntas. */
function postes(o, ob) {
  const v = new Map(), mete = (k, d, m) => { if (!v.has(k)) v.set(k, {}); v.get(k)[d] = m; };
  for (const [k, m] of Object.entries(ob.muro)) { if (MUROS[m.t].baja) continue; const [d, x, y] = partes(k); if (d === 'h') { mete(`${x},${y}`, 'e', m); mete(`${x + 1},${y}`, 'o', m); } else { mete(`${x},${y}`, 's', m); mete(`${x},${y + 1}`, 'n', m); } }
  for (const [k, q] of v) {
    const [x, y] = partes(k), l = Object.values(q); if (l.length === 2 && ((q.e && q.o) || (q.n && q.s)) && l[0].t === l[1].t && (l[0].c || 0) === (l[1].c || 0)) continue; const m = l.find(m => m.t === 'piedra') || l[0], c = m.c || MUROS[m.t].color;
    if (m.t === 'madera') o.pon(G.caja(0.22, H + 0.03, 0.22, 0.03), oscurecer(c, 0.16), { x, y: H / 2, z: y }, 0.3);
    else { o.pon(G.caja(0.19, H, 0.19, 0.02), m.t === 'cal' ? c : oscurecer(c, 0.2), { x, y: H / 2, z: y }, 0); for (let i = 0; i < 7; i++) if (m.t === 'piedra' || i < 6) o.pon(G.caja(i % 2 ? 0.25 : 0.32, 0.29, i % 2 ? 0.32 : 0.25, 0.05), m.t === 'cal' ? PIEDRAS[(i + x + y) % 4] : aclarar(c, (i * 3 % 4) * 0.07), { x, y: 0.16 + i * 0.31, z: y }, 0.2); }
  } return v;
}

// ---------- Tejado: cada casilla sube según lo lejos que esté del borde, así sale a cuatro aguas con cualquier planta ----------
function alturas(celdas) {
  const S = new Set(celdas), q = celdas.map(partes), x0 = Math.min(...q.map(c => c[0])) - 1, x1 = Math.max(...q.map(c => c[0])) + 1, y0 = Math.min(...q.map(c => c[1])) - 1, y1 = Math.max(...q.map(c => c[1])) + 1, fuera = [];
  for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) if (!S.has(`${x},${y}`)) fuera.push([x, y]); const memo = new Map();
  /** Altura sobre la pared en un punto de la media cuadrícula (i, j en medias casillas). */
  return (i, j) => { const k = i * 1000 + j; if (!memo.has(k)) { let m = 99; const x = i / 2, y = j / 2; for (const [a, b] of fuera) { const d = Math.max(a - x, x - a - 1, b - y, y - b - 1, 0); if (d < m) m = d; } memo.set(k, m * PENDIENTE); } return memo.get(k); };
}
function cara(o, a, b, c, color) { // triángulo visto por los dos lados
  const n = new T.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]).cross(new T.Vector3(c[0] - a[0], c[1] - a[1], c[2] - a[2])).normalize(); if (n.y < 0) { [b, c] = [c, b]; n.negate(); } const q = new T.Color(color);
  for (const s of [1, -1]) { const i = o.p.length / 3; for (const v of [a, b, c]) { o.p.push(v[0], v[1] - (s < 0 ? 0.05 : 0), v[2]); o.n.push(n.x * s, n.y * s, n.z * s); o.c.push(q.r, q.g, q.b); } o.i.push(i, i + (s > 0 ? 1 : 2), i + (s > 0 ? 2 : 1)); }
}
const TEJA = new T.CylinderGeometry(0.118, 0.14, 0.31, 7, 1, true, -Math.PI / 2, Math.PI), VUELO = 0.3;
function inclinado(o, ob, celdas, muros, e, encima) {
  const S = new Set([...celdas, ...Object.keys(encima?.suelo || {})]), h = alturas([...celdas, ...Object.keys(encima?.techo || {})]), r = azarCon(celdas.length * 13), hay = (x, y) => S.has(`${x},${y}`), plano = (x, y) => ob.techo[`${x},${y}`]?.t === 'azotea', de = (x, y) => ob.techo[`${x},${y}`];
  const una = (v, x, y, z, ax, az, th) => { // teja o tablilla que cae hacia (ax, az)
    const c = v.c || TEJADOS[v.t].color, q = r(), k = e.nieve && q > 0.12 ? mezclar('#ffffff', '#dfeaf0', q * 0.6) : q > 0.8 ? aclarar(c, 0.2) : q < 0.2 ? oscurecer(c, 0.13) : c, ry = Math.atan2(ax, az);
    o.en({ x, y: H + y, z, ry }, () => (v.t === 'teja' ? o.pon(TEJA, k, { y: 0.05, rx: -(Math.PI / 2 - th) + 0.05, rz: (r() - 0.5) * 0.03, orden: 'XYZ' }, 0.34, true) : o.pon(G.caja(0.235, 0.035, 0.32, 0.01), k, { y: 0.05 + q * 0.012, rx: th + 0.07 }, 0.2)));
  };
  const TH = Math.atan(PENDIENTE), base = v => oscurecer(v.c || TEJADOS[v.t].color, 0.24);
  const cumbre = (x0, y0, z0, x1, y1, z1, v) => { const L = Math.hypot(x1 - x0, y1 - y0, z1 - z0), n = Math.max(1, Math.round(L / 0.27)), c = v.c || TEJADOS[v.t].color, ry = Math.atan2(x1 - x0, z1 - z0), rx = -Math.asin((y1 - y0) / L); for (let i = 0; i < n; i++) { const t = (i + 0.5) / n; o.pon(G.tubo(0.095, 0.115, 0.32, 8), e.nieve ? '#ffffff' : v.t === 'teja' ? (i % 3 ? aclarar(c, 0.1) : c) : oscurecer(c, 0.12), { x: x0 + (x1 - x0) * t, y: H + 0.05 + y0 + (y1 - y0) * t, z: z0 + (z1 - z0) * t, ry, rx: rx + Math.PI / 2 }, 0.2); } };
  for (const k of celdas) {
    const [X, Y] = partes(k), v = ob.techo[k];
    for (let u = 0; u < 4; u++) {
      const i = X * 2 + (u & 1), j = Y * 2 + (u >> 1), a = h(i, j), b = h(i + 1, j), c = h(i, j + 1), d = h(i + 1, j + 1), P = (di, dj, q) => [(i + di) / 2, H + q, (j + dj) / 2], A = P(0, 0, a), B = P(1, 0, b), C = P(0, 1, c), D = P(1, 1, d), diag = Math.abs(b - c) < 0.01; // la diagonal por la que se dobla
      if (diag) { cara(o, A, B, D, base(v)); cara(o, A, D, C, base(v)); } else { cara(o, A, B, C, base(v)); cara(o, B, D, C, base(v)); }
      for (const p of [0.25, 0.75]) for (const q of [0.25, 0.75]) { // dos por dos en cada cuarto de casilla
        let gx, gz; if (diag) { if (p > q || (p === q && (p > 0.5))) { gx = b - a; gz = d - b; } else { gx = d - c; gz = c - a; } } else if (p + q <= 1) { gx = b - a; gz = c - a; } else { gx = d - c; gz = d - b; }
        const y = diag ? (p >= q ? a + (b - a) * p + (d - b) * q : a + (c - a) * q + (d - c) * p) : p + q <= 1 ? a + (b - a) * p + (c - a) * q : d + (c - d) * (1 - p) + (b - d) * (1 - q), g = Math.hypot(gx, gz); una(v, (i + p) / 2, y, (j + q) / 2, g ? -gx / g : 0, g ? -gz / g : 1, g ? Math.atan(g * 2) : 0);
      }
      const m = (a + d) / 2, n = (b + c) / 2; if (diag && m > n + 0.01) cumbre(A[0], a, A[2], D[0], d, D[2], v); else if (!diag && n > m + 0.01) cumbre(B[0], b, B[2], C[0], c, C[2], v);
      // Cumbreras rectas: donde las dos vertientes bajan
      const sube = h(i, j - 1), sube2 = h(i + 1, j - 1); if (Math.abs(a - b) < 0.01 && a > (sube + sube2) / 2 + 0.01 && a > (c + d) / 2 + 0.01) cumbre(A[0], a, A[2], B[0], b, B[2], v);
      const izq = h(i - 1, j), izq2 = h(i - 1, j + 1); if (Math.abs(a - c) < 0.01 && a > (izq + izq2) / 2 + 0.01 && a > (b + d) / 2 + 0.01) cumbre(A[0], a, A[2], C[0], c, C[2], v);
    }
    // Alero
    const cae = -VUELO * PENDIENTE; for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      if (hay(X + dx, Y + dz) || plano(X + dx, Y + dz)) continue; const cx = X + 0.5 + dx * 0.5, cz = Y + 0.5 + dz * 0.5, px = dz ? 1 : 0, pz = dx ? 1 : 0, p = (s, f) => [cx + px * s * 0.5 + dx * f, H + (f ? cae : 0), cz + pz * s * 0.5 + dz * f];
      cara(o, p(-1, 0), p(1, 0), p(1, VUELO), base(v)); cara(o, p(-1, 0), p(1, VUELO), p(-1, VUELO), base(v)); for (let i = 0; i < 4; i++) { const s = -0.375 + i * 0.25; una(v, cx + px * s + dx * 0.17, -0.17 * PENDIENTE, cz + pz * s + dz * 0.17, dx, dz, TH); }
      o.pon(G.caja(dz ? 1 : 0.07, 0.09, dz ? 0.07 : 1, 0.02), '#b98a69', { x: cx + dx * (VUELO - 0.03), y: H + cae - 0.05, z: cz + dz * (VUELO - 0.03) }, 0);
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { // esquinas
      if (hay(X + sx, Y) || hay(X, Y + sz) || hay(X + sx, Y + sz)) continue; const x = X + 0.5 + sx * 0.5, z = Y + 0.5 + sz * 0.5; if (plano(X + sx, Y) || plano(X, Y + sz)) continue;
      cara(o, [x, H, z], [x + sx * VUELO, H + cae, z], [x + sx * VUELO, H + cae, z + sz * VUELO], base(v)); cara(o, [x, H, z], [x + sx * VUELO, H + cae, z + sz * VUELO], [x, H + cae, z + sz * VUELO], base(v)); cumbre(x, 0, z, x + sx * VUELO, cae, z + sz * VUELO, v);
      for (const [a, b] of [[sx, 0], [0, sz]]) o.pon(G.caja(a ? 0.07 : VUELO, 0.09, a ? VUELO : 0.07, 0.02), '#b98a69', { x: x + (a ? sx * (VUELO - 0.03) : sx * VUELO / 2), y: H + cae - 0.05, z: z + (a ? sz * VUELO / 2 : sz * (VUELO - 0.03)) }, 0);
      if (!muros.has(`${X + (sx > 0 ? 1 : 0)},${Y + (sz > 0 ? 1 : 0)}`)) o.pon(G.caja(0.15, H, 0.15, 0.03), VIGA, { x, y: H / 2, z }, 0.3);
    }
  } return h;
}
function azotea(o, ob, k, muros, e, encima) {
  const [X, Y] = partes(k), v = ob.techo[k], c = v.c || TEJADOS.azotea.color, r = azarDe(k); o.pon(G.caja(1, 0.14, 1, 0), oscurecer(c, 0.12), { x: X + 0.5, y: H + 0.07, z: Y + 0.5 }, 0); for (let i = 0; i < 4; i++) o.pon(G.caja(0.48, 0.04, 0.48, 0.02), e.nieve ? '#ffffff' : r() > 0.5 ? '#e2a283' : '#d99476', { x: X + 0.25 + (i % 2) * 0.5, y: H + 0.15, z: Y + 0.25 + (i >> 1) * 0.5 }, 0);
  for (const [dx, dz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { if (ob.techo[`${X + dx},${Y + dz}`] || encima?.suelo[`${X + dx},${Y + dz}`]) continue; const x = X + 0.5 + dx * 0.47, z = Y + 0.5 + dz * 0.47; o.pon(G.caja(dz ? 1.1 : 0.17, 0.5, dz ? 0.17 : 1.1, 0.02), c, { x, y: H + 0.25, z }, 0.1); o.pon(G.caja(dz ? 1.16 : 0.25, 0.07, dz ? 0.25 : 1.16, 0.03), e.nieve ? '#ffffff' : '#e08e6c', { x, y: H + 0.53, z }, 0); }
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) if (!ob.techo[`${X + sx},${Y}`] && !ob.techo[`${X},${Y + sz}`] && !muros.has(`${X + (sx > 0 ? 1 : 0)},${Y + (sz > 0 ? 1 : 0)}`)) o.pon(G.caja(0.16, H, 0.16, 0.03), VIGA, { x: X + 0.5 + sx * 0.46, y: H / 2, z: Y + 0.5 + sz * 0.46 }, 0.3);
}

/** Hacia qué lado de una pared está la calle: 1 o -1 en el eje z de la pieza. */
export function haciaFuera(ob, k) { const [d, x, y] = partes(k), dentro = (a, b) => (ob.suelo[`${a},${b}`] ? 2 : 0) + (ob.techo[`${a},${b}`] ? 1 : 0); return d === 'h' ? (dentro(x, y) > dentro(x, y - 1) ? -1 : 1) : dentro(x, y) > dentro(x - 1, y) ? -1 : 1; }
/** Una planta de una obra en 3D. Devuelve el cuerpo, el tejado aparte (para esconderlo) y las puertas. alta: es la de arriba; encima: la que tiene encima; escalera: { tramo, sube, c } del hueco por el que se llega. */
export function modelar(ob, e, mLuz, { mate = MATES.casa, hoja = MATES.hiedra, sueltas = false, ref = ob, alta = false, encima = null, escalera = null } = {}) {
  enAlto = alta;
  const p = { o: new Obra(), luz: new Obra(), verde: new Obra() }, techo = new Obra(), g = new T.Group(), cuerpo = new T.Group(), gt = new T.Group(), puertas = [];
  const hueco = escalera ? escalera.tramo.slice(0, 2).map(String) : []; for (const [k, v] of Object.entries(ob.suelo)) if (!hueco.includes(k)) piso(p.o, v, k);
  if (escalera) { const [a, b] = escalera.tramo, [dx, dy] = escalera.sube; baranda(p.o, escalera.c, (a[0] + b[0]) / 2 + 0.5, (a[1] + b[1]) / 2 + 0.5, dx, dy, dy ? 1 : 0, dx ? 1 : 0, PISO); }
  for (const [k, v] of Object.entries(ob.muro)) { const dir = haciaFuera(ref, k); muro(p, v, k, e, dir); if (v.h === 'puerta') { const [d, x, y] = partes(k), m = hojaPuerta(v.p || HUECOS.puerta.color).malla(mate); m.position.set(d === 'h' ? x + 0.13 : x, PISO - 0.02, d === 'h' ? y : y + 0.87); const giro = d === 'h' ? 0 : Math.PI / 2; m.rotation.y = giro; g.add(m); puertas.push({ m, giro, abre: dir, x: d === 'h' ? x + 0.5 : x, z: d === 'h' ? y : y + 0.5, a: 0 }); } }
  const muros = sueltas ? new Map() : postes(p.o, ob), cel = Object.keys(ob.techo).filter(k => ob.techo[k].t !== 'azotea'), alto = cel.length ? inclinado(techo, ob, cel, muros.size ? muros : { has: () => sueltas }, e, encima) : null, humo = [];
  for (const k of Object.keys(ob.techo)) { const v = ob.techo[k]; if (v.t === 'azotea') azotea(techo, ob, k, sueltas ? { has: () => true } : muros, e, encima); if (v.a === 'chimenea') { const [x, y] = partes(k), y0 = H + (v.t === 'azotea' ? 0.1 : alto(x * 2 + 1, y * 2 + 1) - 0.35); techo.en({ x: x + 0.5, y: y0, z: y + 0.5 }, () => { for (let i = 0; i < 5; i++) for (const [a, b] of [[-1, 0], [1, 0], [0, 1], [0, -1]]) techo.pon(G.caja(a ? 0.14 : 0.3, 0.24, a ? 0.3 : 0.14, 0.04), PIEDRAS[(i * 3 + a + b + 4) % 4], { x: a * 0.2, y: 0.12 + i * 0.25, z: b * 0.2 }, 0.2); techo.pon(G.caja(0.46, 1.24, 0.46, 0), '#bfb0a8', { y: 0.62 }, 0); techo.pon(G.caja(0.68, 0.12, 0.68, 0.04), '#e08e6c', { y: 1.28 }); techo.pon(G.tubo(0.13, 0.16, 0.26, 10), '#c9826a', { y: 1.46 }); }); humo.push([x + 0.5, y0 + 1.65, y + 0.5]); } }
  if (p.o.i.length) cuerpo.add(p.o.malla(mate)); if (p.luz.i.length) cuerpo.add(p.luz.malla(mLuz, { da: false })); if (p.verde.i.length) cuerpo.add(p.verde.malla(hoja, { da: false })); if (techo.i.length) gt.add(techo.malla(mate)); g.add(cuerpo, gt); return { g, cuerpo, techo: gt, puertas, humo };
}

/** Las dos plantas juntas, para miniaturas y para el plano. */
export function modelarCasa(ob, e, mLuz, o = {}) { const m = modelar(ob, e, mLuz, { ...o, encima: o.ref?.alta || ob.alta }); if (ob.alta) { const a = modelar(ob.alta, e, mLuz, { ...o, ref: o.ref?.alta || ob.alta, alta: true }); a.g.position.y = H; m.g.add(a.g); } return m; }

// ---------- La parcela: cuerda, estacas y el cartel de obra ----------
export function cartelObra(o, x, z) { o.en({ x, z, ry: 0.12 }, () => { for (const l of [-0.32, 0.32]) o.pon(G.caja(0.09, 0.85, 0.09, 0.025), VIGA, { x: l, y: 0.42 }); o.pon(G.caja(1.1, 0.66, 0.07, 0.06), oscurecer('#c99b72', 0.1), { y: 0.92 }); o.pon(G.caja(0.98, 0.54, 0.03, 0.04), '#fff6e6', { y: 0.92, z: 0.035 }, 0); const f = new T.Shape(); f.moveTo(-0.26, 0); f.lineTo(0, 0.19); f.lineTo(0.26, 0); o.pon(G.losa(f, 0.02), '#e08e6c', { x: -0.17, y: 0.94, z: 0.045 }, 0); o.pon(G.caja(0.36, 0.2, 0.02, 0), '#f3cfae', { x: -0.17, y: 0.84, z: 0.055 }, 0); o.pon(G.caja(0.1, 0.14, 0.02, 0), '#6fae9e', { x: -0.17, y: 0.81, z: 0.065 }, 0); o.en({ x: 0.27, y: 0.92, z: 0.06, rz: -0.5 }, () => { o.pon(G.caja(0.045, 0.34, 0.03, 0.01), '#a9764f', { y: -0.04 }, 0); o.pon(G.caja(0.2, 0.09, 0.04, 0.015), HIERRO, { y: 0.13 }, 0); }); }); }
export function cuerdas(o, w, d) {
  for (const [x, z] of [[0, 0], [w, 0], [0, d], [w, d]]) { o.pon(G.caja(0.09, 0.42, 0.09, 0.02), '#e3bd93', { x, y: 0.2, z }); o.pon(G.caja(0.1, 0.07, 0.1, 0.02), '#e8806f', { x, y: 0.38, z }, 0); } for (const z of [0, d]) o.pon(G.caja(w, 0.016, 0.016, 0), '#fffaf0', { x: w / 2, y: 0.3, z }, 0); for (const x of [0, w]) o.pon(G.caja(0.016, 0.016, d, 0), '#fffaf0', { x, y: 0.3, z: d / 2 }, 0);
}

// ---------- Rocas, vetas, tocones y herramientas ----------
const penasco = (o, x, y, z, s, k, r) => o.pon(new T.IcosahedronGeometry(1, 1), (a, b, c) => (Math.sin(a * 9 + c * 7) * Math.sin(b * 8 + a * 3) > 0.62 ? aclarar(k, 0.2) : k), { x, y, z, sx: s * (0.85 + r() * 0.3), sy: s * (0.7 + r() * 0.25), sz: s * (0.8 + r() * 0.25), ry: r() * 6, rz: r() * 0.5 }, 0.4);
export function veta(tipo, n = 0, e = {}) {
  const o = new Obra(), r = azarCon(n * 17 + tipo.length), nieve = k => (e.nieve ? mezclar(k, '#ffffff', 0.35) : k);
  if (tipo === 'arcilla') { for (const [x, z, s] of [[0, 0, 0.42], [-0.34, 0.1, 0.27], [0.33, 0.13, 0.29], [0.05, 0.28, 0.24]]) o.pon(G.bola(14), (a, b, c) => mezclar('#c4704f', '#e09a74', 0.5 + 0.5 * Math.sin(b * 9 + a * 2)), { x, y: s * 0.3, z, sx: s, sy: s * 0.85, sz: s * 0.9, ry: r() * 6 }, 0.25); for (let i = 0; i < 7; i++) o.pon(G.bola(7), '#d2835f', { x: Math.cos(i * 0.9) * 0.55, y: 0.02, z: 0.08 + Math.sin(i * 0.9) * 0.4, s: 0.05 + r() * 0.04 }); return o; }
  const k = nieve({ piedra: '#c3bcc2', hierro: '#9d8f95', cuarzo: '#b3abc0', amatista: '#8f84ac', fosil: '#c2ad97' }[tipo]); for (const [x, z, s] of [[0, 0, 0.42], [-0.36, 0.1, 0.27], [0.35, 0.12, 0.3], [0.04, 0.3, 0.2]]) penasco(o, x, s * 0.45, z, s, k, r);
  if (tipo === 'hierro') for (let i = 0; i < 13; i++) { const a = i * 2.4, v = 0.25 + (i % 5) * 0.16, q = Math.sqrt(1 - v * v); o.pon(new T.IcosahedronGeometry(1, 0), i % 3 ? '#e0874a' : '#f6b26b', { x: Math.cos(a) * q * 0.4, y: 0.2 + v * 0.32, z: Math.sin(a) * q * 0.4, s: 0.05 + r() * 0.04, ry: a }, 0); }
  if (tipo === 'fosil') for (const [x, y, z, s, rx] of [[0, 0.36, 0.33, 1, -0.5], [-0.38, 0.2, 0.3, 0.6, -0.4], [0.4, 0.24, 0.32, 0.65, -0.45]]) o.en({ x, y, z, rx, s }, () => { for (let i = 0; i < 26; i++) { const a = i * 0.5, q = 0.02 + i * 0.0068; o.pon(G.bola(6), i % 2 ? '#fff0d6' : '#e6cda6', { x: Math.cos(a) * q, y: Math.sin(a) * q, s: 0.02 + i * 0.0013 }, 0); } });
  if (tipo === 'cuarzo' || tipo === 'amatista') for (const [x, z, h, a, b] of [[0, 0.02, 0.62, 0, 0.1], [-0.17, 0.08, 0.44, 0.2, 0.45], [0.18, 0.05, 0.5, 0.1, -0.4], [0.02, 0.24, 0.34, 0.6, 0.05], [-0.36, 0.16, 0.3, 0.3, 0.5], [0.37, 0.18, 0.32, 0.4, -0.4]]) o.en({ x, y: 0.26, z, rx: a, rz: b }, () => { const am = tipo === 'amatista', q = r() > 0.5 ? am ? '#9a62e0' : '#d9c2f0' : am ? '#b98cf2' : '#bfe0f2'; o.pon(G.tubo(0.075, 0.09, h, 6), q, { y: h / 2 }, 0.35); o.pon(new T.ConeGeometry(0.075, 0.13, 6), '#f6efff', { y: h + 0.065 }, 0); });
  return o;
}
export function tocon() { const o = new Obra(); o.pon(G.torno([[0.3, 0], [0.22, 0.08], [0.18, 0.26], [0, 0.26]], 12), '#a97f64', {}, 0.5); o.pon(G.tubo(0.17, 0.17, 0.02, 14), '#ecd0a6', { y: 0.265 }, 0); o.pon(G.aro(0.1, 0.008, 16), '#cda97e', { y: 0.277, rx: Math.PI / 2 }, 0); o.pon(G.aro(0.05, 0.007, 14), '#cda97e', { y: 0.277, rx: Math.PI / 2 }, 0); for (let i = 0; i < 4; i++) o.pon(G.bola(6), '#97755d', { x: Math.cos(i * 1.7) * 0.24, z: Math.sin(i * 1.7) * 0.24, y: 0.03, sx: 0.13, sy: 0.07, sz: 0.13 }); return o; }
/** Hacha o pico, para la mano. El mango sale hacia +z. */
export function herramienta(tipo, nivel) {
  const o = new Obra(), k = nivel > 1 ? '#c9d3de' : '#a9a2ac', f = nivel > 1 ? '#eef4f8' : '#d5d0d4'; o.pon(G.tubo(0.022, 0.028, 0.62, 8), nivel > 1 ? '#c98a5a' : '#b98a62', { z: 0.2, rx: Math.PI / 2 });
  if (tipo === 'hacha') { o.pon(G.caja(0.055, 0.13, 0.12, 0.02), k, { z: 0.45 }); const s = new T.Shape(); s.moveTo(0, -0.055); s.lineTo(0.13, -0.13); s.quadraticCurveTo(0.18, 0, 0.13, 0.13); s.lineTo(0, 0.055); o.pon(G.losa(s, 0.03, 0.006), (x) => (x > 0.12 ? f : k), { x: 0.015, y: -0.03, z: 0.45, rz: -Math.PI / 2, ry: -Math.PI / 2 }, 0); }
  else for (const l of [-1, 1]) o.pon(new T.ConeGeometry(0.045, 0.3, 7), (x, y) => (y > 0.05 ? f : k), { y: l * 0.15, z: 0.46 - 0.03, rx: l > 0 ? -0.22 : Math.PI + 0.22 }, 0);
  return o;
}
export const MAT_VETA = material();
/** Material translúcido para enseñar una pieza antes de ponerla. */
export const FANTASMA = { bien: new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.72, emissive: '#3f6f3a', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: T.DoubleSide }), mal: new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.6, emissive: '#a02a20', polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, side: T.DoubleSide }), plano: new T.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.3, emissive: '#5a86a8', depthWrite: false, side: T.DoubleSide }) };
