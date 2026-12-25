// Casas, fuente, puesto, farolas, bancos y guirnaldas.
import * as T from '../../lib/three.module.min.js';
import { G, Obra, aclarar, azarCon, material, mezclar, oscurecer } from './obra.js';
import { MARCO } from './letras.js';

const MADERA = '#c99b72', PIEDRA = '#e3d9cf', HIERRO = '#6d6480', VERDES = ['#7fae7a', '#97c98a', '#6a9f70'];
const arco = (w, h) => { const f = new T.Shape(), r = w / 2; f.moveTo(-r, 0); f.lineTo(r, 0); f.lineTo(r, h - r); f.absarc(0, h - r, r, 0, Math.PI); f.lineTo(-r, 0); return f; };

function ventana(o, luz, x, y, w, h, s, e, r) {
  o.en({ x, y }, () => {
    o.pon(G.caja(w + 0.2, h + 0.2, 0.12, 0.04), '#fffaf0', { z: 0.01 }); luz.base = o.base; luz.pon(G.caja(w, h, 0.03, 0), '#ffffff', { z: 0.075 }, 0);
    o.pon(G.caja(0.05, h, 0.04, 0.015), '#fffaf0', { z: 0.1 }, 0); if (!s.escaparate) o.pon(G.caja(w, 0.05, 0.04, 0.015), '#fffaf0', { z: 0.1 }, 0);
    o.pon(G.caja(w + 0.34, 0.09, 0.24, 0.03), PIEDRA, { y: -h / 2 - 0.13, z: 0.06 });
    if (!s.escaparate) for (const l of [-1, 1]) o.en({ x: l * (w / 2 + 0.27), z: 0.07, ry: -l * 0.16 }, () => { o.pon(G.caja(0.34, h + 0.16, 0.06, 0.025), s.postigo, {}); for (let i = 0; i < 6; i++) o.pon(G.caja(0.24, 0.05, 0.04, 0.012), aclarar(s.postigo, 0.22), { y: -h / 2 + 0.08 + i * (h - 0.16) / 5, z: 0.035, rx: 0.5 }); });
    if (s.flores) { o.pon(G.caja(w + 0.24, 0.2, 0.24, 0.05), '#cf8f72', { y: -h / 2 - 0.24, z: 0.2 }); for (let i = 0; i < 9; i++) { const X = -w / 2 + i * w / 8; o.pon(G.bola(8), e.nieve ? '#ffffff' : i % 2 ? '#8dbf8a' : '#a6d294', { x: X, y: -h / 2 - 0.12, z: 0.2 + (i % 2) * 0.05, s: 0.09 }); if (!e.nieve) o.pon(G.bola(7), e.flores[i % e.flores.length], { x: X + 0.02, y: -h / 2 - 0.02 - (i % 3) * 0.05, z: 0.25 + (i % 2) * 0.06, s: 0.052 }, 0.1); } }
  });
}

function casa(o, luz, hiedra, b, e) {
  const { w, d, s } = b, alta = (s.pisos || 1) > 1, H = (s.ala ? 2.15 : 2.35) + (alta ? 2.05 : 0), R = s.ala ? 1.3 : 1.75, r = azarCon(Math.round(w * 97 + b.semilla)), ov = 0.36, inc = R / (d / 2);
  o.en({}, () => {
    // Muros con hastial, zócalo de piedra y esquinas
    const f = new T.Shape(); f.moveTo(0, 0); f.lineTo(d, 0); f.lineTo(d, H); f.lineTo(d / 2, H + R - 0.06); f.lineTo(0, H);
    o.pon(new T.ExtrudeGeometry(f, { depth: w, bevelEnabled: false }), (x, y) => mezclar(oscurecer(s.pared, 0.1), s.pared, Math.min(1, y / 1.3)), { x: -w / 2, ry: Math.PI / 2 }, 0);
    for (let i = 0; i < 16; i++) { const y = 0.6 + r() * 1.6, x = (r() - 0.5) * (w - 0.8); o.pon(G.caja(0.2 + r() * 0.3, 0.07 + r() * 0.08, 0.02, 0.01), r() > 0.5 ? aclarar(s.pared, 0.6) : oscurecer(s.pared, 0.07), { x, y, z: 0.002 }, 0); }
    const piedras = (largo, donde) => o.en(donde, () => { for (let x = -largo / 2; x < largo / 2 - 0.05;) { const a = Math.min(largo / 2 - x, 0.3 + r() * 0.3), h = 0.3 + r() * 0.1; o.pon(G.caja(1, 1, 1, 0.12), ['#dccdc2', '#cfc0b8', '#e6dacd', '#d8c4ba'][Math.floor(r() * 4)], { x: x + a / 2, y: h / 2, sx: a - 0.02, sy: h, sz: 0.16 }); x += a; } });
    piedras(w + 0.1, { z: 0.03 }); piedras(w + 0.1, { z: -d - 0.03 }); piedras(d, { x: w / 2 + 0.03, z: -d / 2, ry: Math.PI / 2 }); piedras(d, { x: -w / 2 - 0.03, z: -d / 2, ry: Math.PI / 2 });
    for (const l of [-1, 1]) for (let i = 0; i < Math.round((H - 0.6) / 0.35); i++) o.pon(G.caja(i % 2 ? 0.24 : 0.34, 0.3, 0.1, 0.04), i % 2 ? '#eadfd2' : '#ddd0c4', { x: l * (w / 2 - (i % 2 ? 0.1 : 0.15)), y: 0.56 + i * 0.35, z: 0.02 });
    // Tejado, teja a teja
    const L = Math.hypot(d / 2 + ov, inc * (d / 2 + ov)), th = Math.atan(inc), fi = -(Math.PI / 2 - th), filas = 8, paso = L / filas, W = w + 0.7, col = Math.round(W / 0.33), an = W / col;
    const teja = new T.CylinderGeometry(an * 0.47, an * 0.56, paso * 1.22, 7, 1, true, -Math.PI / 2, Math.PI);
    for (const l of [0, 1]) o.en({ z: -d / 2, ry: l * Math.PI }, () => {
      o.pon(G.caja(W, 0.12, L, 0.03), oscurecer(s.tejado, 0.22), { y: H + R - inc * (d / 2 + ov) / 2, z: (d / 2 + ov) / 2, rx: th }, 0); o.pon(G.caja(W - 0.1, 0.13, 0.13, 0.04), '#b98a69', { y: H - ov * inc - 0.12, z: d / 2 + ov - 0.06 });
      for (let i = 0; i < filas; i++) for (let c = 0; c < col; c++) {
        const u = (i + 0.5) * paso, q = r(), nieve = e.nieve && (i > 1 + (c * 7 % 3) * 0.6 || q > 0.75), k = nieve ? mezclar('#ffffff', '#dfeaf0', q * 0.6) : q > 0.8 ? aclarar(s.tejado, 0.2) : q < 0.2 ? oscurecer(s.tejado, 0.13) : mezclar(s.tejado, '#ffe2c4', q * 0.12);
        o.pon(teja, k, { x: -W / 2 + (c + 0.5) * an, y: H - ov * inc + u * Math.sin(th) + 0.055, z: d / 2 + ov - u * Math.cos(th) + 0.04, rx: fi + 0.05, rz: (r() - 0.5) * 0.03, orden: 'XYZ' }, 0.34, true);
      }
      for (let c = 0; c < col; c++) { const x = -W / 2 + (c + 0.5) * an; o.pon(new T.CircleGeometry(an * 0.5, 8, 0, Math.PI), oscurecer(s.tejado, 0.4), { x, y: H - ov * inc + 0.05, z: d / 2 + ov + 0.045 }, 0); }
    });
    for (let i = 0, n = Math.round(W / 0.42); i < n; i++) o.pon(G.tubo(0.17, 0.19, 0.5, 10), e.nieve ? '#ffffff' : i % 3 ? aclarar(s.tejado, 0.1) : s.tejado, { x: -W / 2 + (i + 0.5) * W / n, y: H + R + 0.02, z: -d / 2, rz: Math.PI / 2 }, 0.2);
    // Chimenea
    if (s.chimenea) o.en({ x: w / 2 - 1.1, y: H + R - 0.75, z: -d / 2 + 0.55 }, () => { o.pon(G.caja(0.55, 1.5, 0.55, 0.05), mezclar(s.pared, '#ffffff', 0.2), { y: 0.35 }, 0.3); o.pon(G.caja(0.74, 0.14, 0.74, 0.05), s.tejado, { y: 1.12 }); o.pon(G.tubo(0.15, 0.18, 0.28, 10), '#c9826a', { y: 1.3 }); });
    if (alta) { o.pon(G.caja(w + 0.12, 0.1, 0.1, 0.03), '#e3d5c8', { y: 2.3, z: 0.03 }, 0); for (const l of s.ala ? [0] : [-1, 0, 1]) ventana(o, luz, l * (w / 2 - 1.12), 3.36, 0.78, 0.86, s, e, r); }
    // Puerta
    if (!s.ala) { o.pon(G.losa(arco(1.24, 1.82), 0.08, 0.02), '#ddd0c4', { z: 0 }); o.pon(G.losa(arco(0.96, 1.66), 0.05, 0.015), s.puerta, { z: 0.07 }); for (const x of [-0.24, 0, 0.24]) o.pon(G.caja(0.025, 0.85, 0.02, 0), oscurecer(s.puerta, 0.3), { x, y: 0.5, z: 0.14 }, 0);
    luz.base = o.base; luz.pon(G.losa(arco(0.5, 0.5), 0.02), '#ffffff', { y: 0.98, z: 0.125 }, 0); o.pon(G.caja(0.04, 0.5, 0.03, 0), s.puerta, { y: 1.23, z: 0.15 }, 0); o.pon(G.bola(8), '#ffe09a', { x: 0.34, y: 0.72, z: 0.17, s: 0.05 });
    o.pon(G.caja(1.5, 0.14, 0.6, 0.05), PIEDRA, { y: 0.05, z: 0.32 }); o.pon(G.caja(0.9, 0.03, 0.34, 0.01), mezclar(s.puerta, '#fff0dc', 0.45), { y: 0.135, z: 0.34 }, 0);
    for (const l of [1]) { o.pon(G.caja(0.06, 0.05, 0.24, 0.02), HIERRO, { x: l * 0.84, y: 1.72, z: 0.12 }); luz.base = o.base; luz.pon(G.caja(0.14, 0.2, 0.14, 0.03), '#ffffff', { x: l * 0.84, y: 1.55, z: 0.22 }, 0); o.pon(G.tubo(0.02, 0.14, 0.1, 6), HIERRO, { x: l * 0.84, y: 1.7, z: 0.22 }); } }
    // Ventanas de delante, de los lados y del desván
    if (s.escaparate) for (const l of [-1, 1]) { ventana(o, luz, l * (w / 2 - 1.18), 1.2, 1.5, 1, s, e, r); o.pon(G.caja(1.5, 0.06, 0.3, 0.02), MADERA, { x: l * (w / 2 - 1.18), y: 0.7, z: 0.14 }); }
    else for (const l of s.ala ? [0] : [-1, 1]) ventana(o, luz, l * (w / 2 - 1.12), 1.32, 0.78, 0.86, s, e, r);
    for (const l of s.ala ? [s.ala] : [-1, 1]) o.en({ x: l * w / 2, z: -d / 2, ry: l * Math.PI / 2 }, () => { for (const y of alta ? [1.36, 3.4] : [1.36]) ventana(o, luz, 0, y, 0.78, 0.82, { ...s, escaparate: false, flores: false }, e, r); o.pon(G.aro(0.24, 0.05, 20), '#fffaf0', { y: H + 0.62, z: 0.02 }); luz.base = o.base; luz.pon(G.tubo(0.23, 0.23, 0.04, 18), '#ffffff', { y: H + 0.62, z: 0.01, rx: Math.PI / 2 }, 0); });
    // Toldo de rayas
    if (s.toldo) { const n = 11, a = (w - 0.5) / n; for (let i = 0; i < n; i++) { const k = i % 2 ? '#fff6ea' : s.toldo === true ? s.postigo : s.toldo, x = -w / 2 + 0.25 + (i + 0.5) * a; o.pon(G.caja(a, 0.04, 1.02, 0.01), k, { x, y: 2.02, z: 0.5, rx: 0.42 }, 0); o.pon(G.tubo(a / 2, a / 2, 0.035, 14), k, { x, y: 1.81, z: 0.97, rx: Math.PI / 2 }, 0.1); } }
    if (s.escaparate) o.pon(G.caja(MARCO.w + 0.18, MARCO.h + 0.16, 0.09, 0.06), MADERA, { y: MARCO.y, z: MARCO.z - 0.05, rx: MARCO.rx });
    // Insignias junto a la puerta: una maceta en el vivero, una huella en el refugio
    if (['flor', 'huella'].includes(s.letrero)) o.en({ y: 0.44, z: 0.24 }, () => { // colgada por delante del alero: más abajo la cortarían las tejas
      for (const x of [-0.38, 0.38]) o.pon(G.caja(0.07, 0.5, 0.07, 0.02), MADERA, { x, y: 1.8, z: 0.24 }); o.pon(G.caja(1.22, 0.68, 0.08, 0.12), MADERA, { y: 2.2, z: 0.28 }); o.pon(G.caja(1.1, 0.56, 0.1, 0.12), '#fff6e6', { y: 2.2, z: 0.3 });
      if (s.letrero === 'flor') { o.pon(G.tubo(0.1, 0.07, 0.13, 12), '#d98f72', { y: 2.06, z: 0.36 }, 0); for (const [x, y, a] of [[-0.09, 2.23, 0.6], [0.09, 2.25, -0.6], [0, 2.31, 0]]) o.pon(G.bola(8), '#6aa67c', { x, y, z: 0.36, rz: a, sx: 0.045, sy: 0.11, sz: 0.02 }, 0); }
      else { o.pon(G.bola(10), '#d98f72', { y: 2.12, z: 0.36, sx: 0.13, sy: 0.1, sz: 0.03 }, 0); [[-0.16, 2.23], [-0.06, 2.31], [0.06, 2.31], [0.16, 2.23]].forEach(([x, y]) => o.pon(G.bola(8), '#d98f72', { x, y, z: 0.36, sx: 0.045, sy: 0.06, sz: 0.03 }, 0)); }
    });
    // Torre del reloj
    if (s.reloj) o.en({ y: H + 0.5, z: -0.62 }, () => { o.pon(G.caja(1.5, 2.5, 1.3, 0.05), s.pared, { y: 0.85 }, 0.2); o.pon(G.caja(1.66, 0.12, 1.46, 0.04), PIEDRA, { y: 2.1 }); const t = new T.ConeGeometry(1.28, 1.15, 4, 1); o.pon(t.toNonIndexed(), e.nieve ? '#ffffff' : s.tejado, { y: 2.72, ry: Math.PI / 4, sz: 0.94 }, 0.3); o.pon(G.bola(10), '#ffd98c', { y: 3.36, s: 0.1 }); o.pon(G.tubo(0.52, 0.52, 0.08, 28), '#cbb6a8', { y: 1.3, z: 0.65, rx: Math.PI / 2 }); luz.base = o.base; o.pon(G.tubo(0.44, 0.44, 0.08, 28), '#fffdf6', { y: 1.3, z: 0.68, rx: Math.PI / 2 }, 0); for (let i = 0; i < 12; i++) o.pon(G.bola(6), HIERRO, { x: Math.sin(i * 0.5236) * 0.36, y: 1.3 + Math.cos(i * 0.5236) * 0.36, z: 0.72, sx: 0.022, sy: 0.022, sz: 0.01 }, 0); });
    // Hiedra
    if ((s.chimenea || s.flores) && !s.ala) { hiedra.base = o.base; for (let i = 0; i < 230; i++) { const t = r(), y = 0.1 + t * 2.1, x = -w / 2 + r() * (0.62 - t * 0.35) - 0.03, dl = r() > 0.6; const c = e.nieve ? ['#a9c4b4', '#ffffff'][i % 2] : VERDES[i % 3]; if (dl) hiedra.hoja(-w / 2 - 0.05, y, -r() * (0.8 - t * 0.4), -1, 0.4, 0.2, 0.095, c, r() * 6); else hiedra.hoja(x, y, 0.06 + r() * 0.05, 0, 0.4, 1, 0.095, c, r() * 6); if (i % 16 === 0 && !e.nieve) hiedra.pon(G.bola(6), e.flores[i % e.flores.length], { x, y, z: 0.12, s: 0.045 }, 0); } }
  });
}


/** Alas de tu casa: una por cada habitación añadida a los lados. */
export const ALA = { ancho: 2.2, fondo: 2.9, atras: 0.35 };
/** Un edificio completo como grupo. Al cambiar la fachada se rehace solo este. */
export function crearCasa(b, s, e, mLuz) {
  const g = new T.Group(), o = new Obra(), luz = new Obra(), hoja = new Obra(), datos = { w: b.ancho, d: b.fondo, s, semilla: b.x }; casa(o, luz, hoja, datos, e); for (const [l, n] of [[-1, s.alaI], [1, s.alaD]]) if (n) o.en({ x: l * (b.ancho / 2 + ALA.ancho / 2 - 0.05), z: -ALA.atras }, () => casa(o, luz, hoja, { w: ALA.ancho, d: ALA.fondo, s: { ...s, pisos: n, ala: l, chimenea: false, toldo: false, escaparate: false }, semilla: b.x + l }, e));
  g.add(o.malla(MATES.casa), luz.malla(mLuz, { da: false })); if (hoja.i.length) g.add(hoja.malla(MATES.hiedra, { da: false }));
  g.position.set(b.x - 24, 0, b.y - 21); g.userData.chimenea = s.chimenea ? [g.position.x + b.ancho / 2 - 1.1, 4.9 + (s.pisos > 1 ? 2.05 : 0), g.position.z - b.fondo / 2 + 0.55] : null;
  if (s.reloj) g.userData.agujas = [[0.2, 0.05], [0.31, 0.035]].map(([l, a]) => { const m = new T.Mesh(new T.BoxGeometry(a, l, 0.02).translate(0, l / 2 - 0.02, 0), MATES.aguja); m.position.set(0, 4.15, 0.12); g.add(m); return m; });
  return g;
}
export const MATES = { casa: material({ calado: true }), hiedra: material({ calado: true, hojas: true }), aguja: new T.MeshLambertMaterial({ color: '#5a4668' }) };
