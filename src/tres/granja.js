// La granja: vallas, gallinero, establo, colmenar, comedero, bebedero y puerta del prado.
// Cada edificio crece con su nivel; los que faltan enseñan una parcela marcada con estacas.
import * as T from '../../lib/three.module.min.js';
import { G, Obra, aclarar, azarCon, material, mezclar, oscurecer } from './obra.js';
import { GRANJA, DIVISION, COMEDERO, EDIFICIOS_GRANJA, SITIOS_COLMENA } from '../datos/animales.js';

const VIGA = '#a97c5b', TABLA = '#c99b72', CLARA = '#e3bd93', PAJA = ['#f0cf7d', '#e2b75c', '#f7dfa0'], CAL = '#fff4e2', TEJA = '#d98c70', PIEDRAS = ['#dccdc2', '#cfc0b8', '#e6dacd', '#d8c4ba'];
const x3 = x => x - 24, z3 = y => y - 21, MAT = material({ calado: true });

/** Tejado a dos aguas, teja a teja. La cumbrera va de lado a lado. */
function tejado(o, W, D, H, R, color, e, r) {
  const ov = 0.22, inc = R / (D / 2), L = Math.hypot(D / 2 + ov, inc * (D / 2 + ov)), th = Math.atan(inc), filas = Math.round(L / 0.24), paso = L / filas, col = Math.round(W / 0.27), an = W / col, teja = new T.CylinderGeometry(an * 0.47, an * 0.56, paso * 1.24, 6, 1, true, -Math.PI / 2, Math.PI);
  for (const l of [0, 1]) o.en({ ry: l * Math.PI }, () => {
    o.pon(G.caja(W, 0.09, L, 0.02), oscurecer(color, 0.24), { y: H + R - inc * (D / 2 + ov) / 2, z: (D / 2 + ov) / 2, rx: th }, 0); o.pon(G.caja(W - 0.06, 0.1, 0.1, 0.03), VIGA, { y: H - ov * inc - 0.07, z: D / 2 + ov - 0.05 });
    for (let i = 0; i < filas; i++) for (let c = 0; c < col; c++) { const u = (i + 0.5) * paso, q = r(), k = e.nieve && (i > 0 || q > 0.6) ? mezclar('#ffffff', '#dfeaf0', q * 0.6) : q > 0.8 ? aclarar(color, 0.2) : q < 0.2 ? oscurecer(color, 0.13) : color; o.pon(teja, k, { x: -W / 2 + (c + 0.5) * an, y: H - ov * inc + u * Math.sin(th) + 0.04, z: D / 2 + ov - u * Math.cos(th) + 0.03, rx: -(Math.PI / 2 - th) + 0.05, orden: 'XYZ' }, 0.3); }
  });
  for (let i = 0, n = Math.round(W / 0.34); i < n; i++) o.pon(G.tubo(0.12, 0.135, 0.4, 8), e.nieve ? '#ffffff' : i % 3 ? aclarar(color, 0.1) : color, { x: -W / 2 + (i + 0.5) * W / n, y: H + R + 0.03, rz: Math.PI / 2 }, 0.2);
}
const muros = (o, W, D, H, R, color) => { const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(D, 0); f.lineTo(D, H); f.lineTo(D / 2, H + R - 0.04); f.lineTo(0, H); o.pon(new T.ExtrudeGeometry(f, { depth: W, bevelEnabled: false }), color, { x: -W / 2, z: D / 2, ry: Math.PI / 2 }, 0); };
const bala = (o, x, y, z, ry, r) => o.en({ x, y, z, ry }, () => { o.pon(G.caja(0.72, 0.4, 0.42, 0.06), (a, b, c) => PAJA[Math.floor(Math.abs(Math.sin(a * 31 + b * 47 + c * 23)) * 2.99)], { y: 0.2 }, 0.25); for (const l of [-0.18, 0.18]) o.pon(G.caja(0.035, 0.42, 0.44, 0.01), '#c98b73', { x: l, y: 0.2 }, 0); for (let i = 0; i < 9; i++) o.pon(G.caja(0.16, 0.012, 0.012, 0), PAJA[i % 3], { x: (r() - 0.5) * 0.7, y: 0.41 + r() * 0.02, z: (r() - 0.5) * 0.4, ry: r() * 3, rz: r() * 0.5 }, 0); });
const macizo = (o, x, z, e, r) => { for (let i = 0; i < 7; i++) o.pon(G.bola(8), e.nieve ? '#ffffff' : i % 2 ? '#8dbf8a' : '#a6d294', { x: x + (r() - 0.5) * 0.5, y: 0.08, z: z + (r() - 0.5) * 0.24, s: 0.11 }); if (!e.nieve) for (let i = 0; i < 8; i++) o.pon(G.bola(7), e.flores[i % e.flores.length], { x: x + (r() - 0.5) * 0.6, y: 0.17 + r() * 0.06, z: z + (r() - 0.5) * 0.3, s: 0.05 }, 0); };
function veleta(o, x, y, z, tipo) { o.en({ x, y, z, ry: 0.5 }, () => { o.pon(G.tubo(0.016, 0.022, 0.55, 6), '#6d6480', { y: 0.27 }, 0); o.pon(G.caja(0.46, 0.022, 0.022, 0), '#6d6480', { y: 0.3 }, 0); o.pon(new T.ConeGeometry(0.05, 0.1, 6), '#6d6480', { x: 0.25, y: 0.3, rz: -Math.PI / 2 }, 0); const k = '#e0a13f'; o.pon(G.bola(10), k, { y: 0.62, sx: 0.13, sy: 0.09, sz: 0.03 }, 0); o.pon(G.bola(8), k, { x: 0.12, y: 0.72, sx: 0.055, sy: 0.055, sz: 0.03 }, 0); if (tipo === 'gallo') { for (let i = 0; i < 3; i++) o.pon(G.bola(6), k, { x: -0.13 - i * 0.02, y: 0.68 + i * 0.05, sx: 0.07, sy: 0.04, sz: 0.015, rz: -0.7 }, 0); o.pon(G.bola(6), '#e8604f', { x: 0.12, y: 0.79, sx: 0.035, sy: 0.03, sz: 0.012 }, 0); } else for (const l of [-0.08, 0.07]) o.pon(G.caja(0.022, 0.1, 0.014, 0), k, { x: l, y: 0.52 }, 0); }); }

// ---------- Edificios. Origen: centro de la base de la fachada; crecen hacia atrás ----------
function gallinero(o, luz, n, e, r) {
  const W = [1.9, 2.35, 2.8][n - 1], D = 1.35, P = 0.42, k = ['#f6d9a6', '#f4c9a4', '#f4bfa8'][n - 1];
  o.en({ z: -D / 2 - 0.15 }, () => {
    for (const x of [-1, 1]) for (const z of [-1, 1]) o.pon(G.caja(0.13, P + 0.1, 0.13, 0.03), VIGA, { x: x * (W / 2 - 0.12), y: P / 2, z: z * (D / 2 - 0.12) }, 0.3);
    o.en({ y: P }, () => { muros(o, W, D, 0.95, 0.55, (a, b) => (Math.floor(b / 0.158) % 2 ? k : aclarar(k, 0.22))); for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) o.pon(G.caja(0.09, 1, 0.09, 0.02), '#fffaf0', { x, y: 0.48, z }); tejado(o, W + 0.4, D, 0.95, 0.55, TEJA, e, r); o.pon(G.caja(W + 0.1, 0.09, D + 0.1, 0.03), VIGA, { y: 0 }); });
    const X = -W / 2 + 0.55; o.pon(G.tubo(0.27, 0.27, 0.06, 26), '#fffaf0', { x: X, y: P + 0.38, z: D / 2 + 0.01, rx: Math.PI / 2 }, 0); o.pon(G.tubo(0.21, 0.21, 0.07, 24), '#5e4344', { x: X, y: P + 0.38, z: D / 2 + 0.012, rx: Math.PI / 2 }, 0);
    o.en({ x: X, y: P / 2 + 0.03, z: D / 2 + 0.45, rx: 0.52 }, () => { o.pon(G.caja(0.42, 0.05, 1, 0.02), CLARA, {}); for (let i = 0; i < 6; i++) o.pon(G.caja(0.4, 0.035, 0.045, 0.01), VIGA, { y: 0.035, z: -0.4 + i * 0.16 }, 0); });
    for (let i = 0; i < n; i++) { const x = X + 0.72 + i * 0.52; if (x > W / 2 - 0.25) break; o.pon(G.caja(0.38, 0.42, 0.07, 0.03), '#fffaf0', { x, y: P + 0.52, z: D / 2 + 0.01 }, 0); luz.base = o.base; luz.pon(G.caja(0.28, 0.32, 0.03, 0), '#ffffff', { x, y: P + 0.52, z: D / 2 + 0.045 }, 0); o.pon(G.caja(0.025, 0.32, 0.02, 0), '#fffaf0', { x, y: P + 0.52, z: D / 2 + 0.065 }, 0); }
    for (const l of n > 1 ? [-1, 1] : [1]) o.en({ x: l * (W / 2 + 0.17), y: P + 0.2 }, () => { o.pon(G.caja(0.34, 0.34, 0.95, 0.03), k, {}); o.pon(G.caja(0.44, 0.05, 1.05, 0.02), e.nieve ? '#ffffff' : TEJA, { y: 0.2, rz: -l * 0.22 }); });
    if (n > 1) macizo(o, W / 2 - 0.4, D / 2 + 0.2, e, r); if (n > 2) veleta(o, W / 2 - 0.3, P + 1.52, 0, 'gallo');
  });
  o.pon(G.torno([[0, 0], [0.2, 0], [0.22, 0.09], [0.18, 0.09], [0.17, 0.03], [0, 0.03]], 20), '#9cc4d6', { x: 1.2, z: 0.32 }); o.pon(G.tubo(0.17, 0.17, 0.02, 18), '#8ed0e2', { x: 1.2, y: 0.055, z: 0.32 }, 0);
}
function establo(o, luz, n, e, r) {
  const W = [3.1, 3.7, 4.3][n - 1], D = 2.1, H = 1.5, R = 0.95;
  o.en({ z: -D / 2 }, () => {
    muros(o, W, D, H, R, (a, b) => mezclar(oscurecer(CAL, 0.1), CAL, Math.min(1, b))); tejado(o, W + 0.5, D, H, R, TEJA, e, r);
    const pie = (largo, donde) => o.en(donde, () => { for (let x = -largo / 2; x < largo / 2 - 0.05;) { const a = Math.min(largo / 2 - x, 0.26 + r() * 0.26), h = 0.26 + r() * 0.1; o.pon(G.caja(1, 1, 1, 0.12), PIEDRAS[Math.floor(r() * 4)], { x: x + a / 2, y: h / 2, sx: a - 0.02, sy: h, sz: 0.14 }); x += a; } }); pie(W + 0.08, { z: D / 2 + 0.02 }); pie(W, { z: -D / 2 - 0.02 }); for (const l of [-1, 1]) pie(D, { x: l * (W / 2 + 0.02), ry: Math.PI / 2 });
    for (const l of [-1, 1]) o.pon(G.caja(0.13, H, 0.1, 0.03), VIGA, { x: l * (W / 2 - 0.05), y: H / 2, z: D / 2 + 0.02 }); o.pon(G.caja(W, 0.13, 0.1, 0.03), VIGA, { y: H - 0.05, z: D / 2 + 0.02 });
    // Portón partido: abajo cerrado con aspa, arriba abierto y con luz
    const F = D / 2 + 0.04; o.pon(G.caja(1.5, 1.32, 0.08, 0.03), VIGA, { y: 0.66, z: F }); luz.base = o.base; luz.pon(G.caja(1.28, 0.52, 0.03, 0), '#ffffff', { y: 0.93, z: F + 0.035 }, 0); for (const l of [-1, 1]) o.en({ x: l * 0.33, y: 0.35, z: F + 0.06 }, () => { o.pon(G.caja(0.63, 0.66, 0.05, 0.02), '#8cc3b4', {}); for (const y of [-0.28, 0.28]) o.pon(G.caja(0.62, 0.07, 0.03, 0.01), '#fff6e6', { y, z: 0.03 }, 0); o.pon(G.caja(0.78, 0.07, 0.025, 0.01), '#fff6e6', { z: 0.032, rz: l * 0.74 }, 0); });
    for (const l of [-1, 1]) o.en({ x: l * 1.08, y: 0.95, z: F + 0.02, ry: -l * 0.25 }, () => o.pon(G.caja(0.6, 0.56, 0.05, 0.02), '#a5d3c6', {}));
    // Ventanas a los lados del portón y ojo de buey en cada hastial
    if (n > 1) for (const l of [-1, 1]) { const x = l * (W / 2 - 0.33); o.pon(G.caja(0.4, 0.44, 0.07, 0.03), '#fffaf0', { x, y: 0.98, z: F - 0.02 }, 0); luz.base = o.base; luz.pon(G.caja(0.3, 0.34, 0.03, 0), '#ffffff', { x, y: 0.98, z: F + 0.02 }, 0); if (n > 2) { o.pon(G.caja(0.5, 0.14, 0.17, 0.04), '#cf8f72', { x, y: 0.7, z: F + 0.05 }); for (let i = 0; i < 6; i++) o.pon(G.bola(7), e.nieve ? '#ffffff' : i % 2 ? e.flores[i % e.flores.length] : '#8dbf8a', { x: x - 0.2 + i * 0.08, y: 0.8, z: F + 0.07, s: 0.06 }, 0); } }
    for (const l of [-1, 1]) o.en({ x: l * W / 2, ry: l * Math.PI / 2 }, () => { o.pon(G.aro(0.22, 0.05, 20), '#fffaf0', { y: H + 0.32, z: 0.02 }); luz.base = o.base; luz.pon(G.tubo(0.21, 0.21, 0.03, 18), '#ffffff', { y: H + 0.32, z: 0.01, rx: Math.PI / 2 }, 0); });
    if (n > 2) veleta(o, -W / 2 + 0.6, H + R + 0.05, 0, 'vaca');
  });
  bala(o, W / 2 - 0.1, 0, 0.42, 0.25, r); if (n > 1) { bala(o, W / 2 - 0.12, 0.4, 0.4, -0.1, r); bala(o, -W / 2 + 0.25, 0, 0.34, -0.2, r); }
  o.en({ x: -1.15, z: 0.2, rx: -0.2, rz: 0.12 }, () => { o.pon(G.tubo(0.018, 0.018, 1.05, 6), CLARA, { y: 0.6 }); for (let i = 0; i < 3; i++) o.pon(G.tubo(0.01, 0.008, 0.22, 5), '#6d6480', { x: (i - 1) * 0.05, y: 0.05 }, 0); o.pon(G.caja(0.13, 0.02, 0.02, 0), '#6d6480', { y: 0.15 }, 0); });
}
/** Parcela libre: cuerda, estacas y un cartel con lo que se puede construir. */
function parcela(o, b, dibujo) {
  const w = b.ancho / 2 - 0.1, f = b.fondo - 0.1; for (const [x, z] of [[-w, 0], [w, 0], [w, -f], [-w, -f]]) { o.pon(G.caja(0.08, 0.36, 0.08, 0.02), VIGA, { x, y: 0.18, z }); o.pon(G.bola(6), '#f08f7c', { x, y: 0.38, z, s: 0.045 }, 0); } for (const z of [0, -f]) o.pon(G.caja(w * 2, 0.018, 0.018, 0), '#fff3df', { y: 0.3, z }, 0); for (const x of [-w, w]) o.pon(G.caja(0.018, 0.018, f, 0), '#fff3df', { x, y: 0.3, z: -f / 2 }, 0);
  o.en({ z: 0.1 }, () => { o.pon(G.caja(0.08, 0.7, 0.08, 0.02), VIGA, { y: 0.35 }); o.pon(G.caja(0.72, 0.46, 0.06, 0.05), '#f7e6c9', { y: 0.72, z: 0.04 }); dibujo(o); });
}
const LETRERO = {
  gallinero: o => { o.pon(G.bola(12), '#fff6e6', { y: 0.7, z: 0.08, sx: 0.13, sy: 0.1, sz: 0.02 }, 0); o.pon(G.bola(10), '#fff6e6', { x: 0.11, y: 0.8, z: 0.08, sx: 0.06, sy: 0.06, sz: 0.02 }, 0); o.pon(G.bola(6), '#e8604f', { x: 0.11, y: 0.87, z: 0.08, sx: 0.035, sy: 0.025, sz: 0.015 }, 0); o.pon(G.bola(6), '#f0a03f', { x: 0.18, y: 0.79, z: 0.08, sx: 0.03, sy: 0.018, sz: 0.015 }, 0); },
  establo: o => { o.pon(G.bola(14), '#fffaf2', { y: 0.74, z: 0.08, sx: 0.12, sy: 0.12, sz: 0.02 }, 0); o.pon(G.bola(10), '#f3a9a0', { y: 0.67, z: 0.09, sx: 0.09, sy: 0.055, sz: 0.02 }, 0); for (const l of [-1, 1]) { o.pon(G.bola(8), '#6b5560', { x: l * 0.14, y: 0.78, z: 0.08, sx: 0.05, sy: 0.03, sz: 0.015 }, 0); o.pon(G.bola(6), '#4a3340', { x: l * 0.045, y: 0.77, z: 0.1, s: 0.015 }, 0); } },
  colmenar: o => { for (let i = 0; i < 4; i++) o.pon(G.bola(12), i % 2 ? '#e0a13f' : '#f6c95a', { y: 0.6 + i * 0.065, z: 0.08, sx: 0.14 - i * 0.022, sy: 0.045, sz: 0.02 }, 0); o.pon(G.bola(8), '#5b4038', { y: 0.61, z: 0.1, sx: 0.03, sy: 0.03, sz: 0.01 }, 0); },
};

const pesebre = o => { for (const x of [-0.6, 0.6]) for (const l of [-1, 1]) o.pon(G.caja(0.08, 0.5, 0.08, 0.02), VIGA, { x, y: 0.22, z: l * 0.13, rx: -l * 0.3 }); o.pon(G.caja(1.44, 0.06, 0.42, 0.02), VIGA, { y: 0.28 }); for (const l of [-1, 1]) { o.pon(G.caja(1.5, 0.26, 0.05, 0.02), TABLA, { y: 0.4, z: l * 0.24, rx: l * 0.25 }); o.pon(G.caja(0.05, 0.26, 0.46, 0.02), CLARA, { x: l * 0.73, y: 0.4 }); } };
/** Los mismos edificios, como piezas que se ponen al construir. Centrados en su hueco. */
const VERANO = { nieve: false, flores: ['#f59db0', '#ffe08a', '#fffaf0'] };
export const PIEZAS_GRANJA = {
  gallinerito: (o, luz, n) => o.en({ z: 0.62 }, () => gallinero(o, luz, n, VERANO, azarCon(5))),
  establito: (o, luz, n) => o.en({ z: 1.05 }, () => establo(o, luz, n, VERANO, azarCon(7))),
  comederito: o => { pesebre(o); const r = azarCon(4); for (let i = 0; i < 40; i++) o.pon(G.caja(0.2, 0.02, 0.02, 0), PAJA[i % 3], { x: (r() - 0.5) * 1.2, y: 0.44 + r() * 0.1, z: (r() - 0.5) * 0.3, ry: r() * 3, rz: (r() - 0.5) * 0.8 }, 0); o.pon(G.bola(12), PAJA[1], { y: 0.42, sx: 0.66, sy: 0.08, sz: 0.2 }, 0.2); },
};
/** Todo lo fijo de la granja. niveles: { gallinero, establo, colmenar }. mLuz: material de las ventanas. */
export function crearGranja(e, niveles, mLuz) {
  const g = new T.Group(), o = new Obra(), luz = new Obra(), r = azarCon(31), X = x3(GRANJA.x), Z = z3(GRANJA.y), W = GRANJA.ancho, D = GRANJA.alto;
  // Valla de travesaños
  const tramo = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.round(L / 1.15)); o.en({ x: x0, z: z0, ry: -Math.atan2(z1 - z0, x1 - x0) }, () => { for (let i = 0; i <= n; i++) { o.pon(G.caja(0.13, 0.82, 0.13, 0.04), VIGA, { x: i * L / n, y: 0.41 }, 0.25); if (e.nieve) o.pon(G.bola(8), '#ffffff', { x: i * L / n, y: 0.83, sx: 0.09, sy: 0.04, sz: 0.09 }, 0); } for (const y of [0.3, 0.6]) for (let i = 0; i < n; i++) o.pon(G.caja(1, 0.09, 0.05, 0.02), i % 2 ? TABLA : CLARA, { x: (i + 0.5) * L / n, y: y + (r() - 0.5) * 0.02, z: 0.02, sx: L / n + 0.04, rz: (r() - 0.5) * 0.025 }); }); };
  const [e0, e1] = GRANJA.entrada.map(x3), [p0, p1] = DIVISION.puerta.map(x3), zd = z3(DIVISION.y), xd = x3(DIVISION.x1);
  tramo(X, Z, e0, Z); tramo(X, Z, X, Z + D); tramo(X, Z + D, X + W, Z + D); tramo(X + W, Z, X + W, Z + D); tramo(X, zd, p0, zd); tramo(p1, zd, xd, zd); tramo(xd, zd, xd, Z + D);
  // Arco de entrada con cartel
  for (const x of [e0, e1]) { o.pon(G.caja(0.2, 2.1, 0.2, 0.05), VIGA, { x, y: 1.05, z: Z }, 0.25); o.pon(G.bola(10), CLARA, { x, y: 2.14, z: Z, s: 0.13 }); } o.pon(G.caja(e1 - e0 + 0.5, 0.16, 0.16, 0.05), TABLA, { x: (e0 + e1) / 2, y: 1.92, z: Z }); o.pon(G.caja(1.1, 0.4, 0.07, 0.08), '#f7e6c9', { x: (e0 + e1) / 2, y: 1.6, z: Z + 0.02 }); for (const l of [-0.4, 0.4]) o.pon(G.caja(0.025, 0.14, 0.025, 0), '#8f6d58', { x: (e0 + e1) / 2 + l, y: 1.83, z: Z }, 0);
  for (const cara of [1, -1]) o.en({ x: (e0 + e1) / 2, y: 1.6, z: Z + 0.02 + cara * 0.04 }, () => { o.pon(G.bola(10), '#d98f72', { y: -0.05, sx: 0.09, sy: 0.07, sz: 0.015 }, 0); [[-0.11, 0.03], [-0.04, 0.09], [0.04, 0.09], [0.11, 0.03]].forEach(([x, y]) => o.pon(G.bola(8), '#d98f72', { x, y, sx: 0.032, sy: 0.042, sz: 0.015 }, 0)); });
  for (const x of [e0 - 0.5, e1 + 0.1]) macizo(o, x, Z + 0.3, e, r);
  // Comedero con heno y bebedero
  o.en({ x: x3(COMEDERO.x), z: z3(COMEDERO.y) - 0.25 }, () => pesebre(o));
  o.en({ x: X + 0.75, z: zd - 0.55 }, () => { o.pon(G.caja(1.1, 0.34, 0.52, 0.06), '#cfc5c4', { y: 0.17 }, 0.3); o.pon(G.caja(0.94, 0.02, 0.38, 0), '#8ed0e2', { y: 0.335 }, 0); });
  // Edificios, o el sitio donde irán
  for (const [id, b] of Object.entries(EDIFICIOS_GRANJA)) o.en({ x: x3(b.x), z: z3(b.y) }, () => { const n = niveles[id]; if (!n) parcela(o, b, LETRERO[id]); else if (id === 'gallinero') gallinero(o, luz, n, e, r); else if (id === 'establo') establo(o, luz, n, e, r); else o.en({ z: 0.1 }, () => { o.pon(G.caja(0.08, 0.7, 0.08, 0.02), VIGA, { y: 0.35 }); o.pon(G.caja(0.72, 0.46, 0.06, 0.05), '#f7e6c9', { y: 0.72, z: 0.04 }); LETRERO.colmenar(o); }); });
  if (niveles.colmenar) for (const [x, y] of SITIOS_COLMENA) for (const l of [-0.55, 0.55]) macizo(o, x3(x) + l, z3(y) + 0.45, e, r);
  if (niveles.establo) { bala(o, x3(3.1), 0, z3(43.6), 0.3, r); }
  g.add(o.malla(MAT)); if (luz.i.length) g.add(luz.malla(mLuz, { da: false }));
  // Puerta del prado: gira sobre su poste
  const q = new Obra(), a = p1 - p0 - 0.16; for (const x of [0.06, a - 0.06]) q.pon(G.caja(0.09, 0.62, 0.07, 0.02), '#fff3df', { x, y: 0.42 }); for (const y of [0.2, 0.42, 0.64]) q.pon(G.caja(a, 0.09, 0.05, 0.02), '#fffaf0', { x: a / 2, y }); q.pon(G.caja(Math.hypot(a, 0.44), 0.07, 0.03, 0.01), '#f3dfc4', { x: a / 2, y: 0.42, z: 0.03, rz: Math.atan2(0.44, a) }); const puerta = q.malla(MAT); puerta.position.set(p0 + 0.08, 0.02, zd); g.add(puerta);
  // El heno del comedero sube cuando se llena
  const h = new Obra(); for (let i = 0; i < 60; i++) h.pon(G.caja(0.2, 0.02, 0.02, 0), PAJA[i % 3], { x: (r() - 0.5) * 1.2, y: r() * 0.13, z: (r() - 0.5) * 0.3, ry: r() * 3, rz: (r() - 0.5) * 0.8 }, 0); h.pon(G.bola(12), PAJA[1], { sx: 0.66, sy: 0.08, sz: 0.2 }, 0.2); const heno = h.malla(MAT); heno.position.set(x3(COMEDERO.x), 0.42, z3(COMEDERO.y) - 0.25); g.add(heno);
  g.userData = { puerta, heno }; return g;
}
