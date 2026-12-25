// Modelos de la cueva: suelo, paredes de roca, lago, cristales que dan luz, setas y la vagoneta.
import * as T from '../../lib/three.module.min.js';
import { G, Obra, azarCon, material, mezclar, ruido } from './obra.js';
import { setaLuna } from './cosas.js';
import { CRISTALES, PLANO_CUEVA as P, SALIDA_CUEVA } from '../datos/cueva.js';

const W = P[0].length, F = P.length, en = (x, y) => P[y]?.[x] ?? '#', roca = (x, y) => en(x, y) === '#';
const K = ['#8d80a8', '#9a8db3', '#7f7399', '#a397ba'];
function lienzoSuelo() {
  const k = 48, l = document.createElement('canvas'); l.width = W * k; l.height = F * k; const c = l.getContext('2d'), r = azarCon(3); c.fillStyle = '#6f6488'; c.fillRect(0, 0, l.width, l.height);
  for (let i = 0; i < 260; i++) { const x = r() * l.width, y = r() * l.height, a = (0.5 + r() * 1.6) * k, g = c.createRadialGradient(x, y, 0, x, y, a), q = r() > 0.5 ? '#8a7ea6' : '#5b5077'; g.addColorStop(0, q + '88'); g.addColorStop(1, q + '00'); c.fillStyle = g; c.fillRect(x - a, y - a, a * 2, a * 2); }
  for (let i = 0; i < 900; i++) { c.fillStyle = r() > 0.5 ? '#a89dc055' : '#4a406566'; c.beginPath(); c.ellipse(r() * l.width, r() * l.height, 1 + r() * 5, 1 + r() * 3, r() * 3, 0, 7); c.fill(); }
  // Orilla clara del lago y fondo
  for (const [e, q] of [[0.62, '#b7a9d255'], [0.42, '#c8bce088'], [0.16, '#2f4a86']]) { c.fillStyle = q; for (let y = 0; y < F; y++) for (let x = 0; x < W; x++) if (en(x, y) === '~') { c.beginPath(); c.arc((x + 0.5) * k, (y + 0.5) * k, (0.55 + e) * k, 0, 7); c.fill(); } }
  c.strokeStyle = '#b79f8f66'; c.lineWidth = 1.1 * k; c.lineCap = 'round'; c.beginPath(); c.moveTo((SALIDA_CUEVA.x + 0.5) * k, F * k); c.quadraticCurveTo(13 * k, 11 * k, 12 * k, 8.4 * k); c.stroke();
  const t = new T.CanvasTexture(l); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t;
}
/** Todo lo que no cambia. Devuelve el grupo, con lo que se anima en userData. */
export function crearCueva() {
  const g = new T.Group(), r = azarCon(8), o = new Obra(), brillo = new Obra(), suelo = new T.Mesh(new T.PlaneGeometry(W, F).rotateX(-Math.PI / 2), new T.MeshLambertMaterial({ map: lienzoSuelo() })); suelo.position.set(W / 2, 0, F / 2); suelo.receiveShadow = true; g.add(suelo);
  const nego = new T.Mesh(new T.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#1a1530' })); nego.position.set(W / 2, -0.3, F / 2); g.add(nego);
  const piedra = (x, y, z, s, alto) => { const q = K[Math.floor(r() * 4)]; o.pon(new T.IcosahedronGeometry(1, 1), (a, b, c) => mezclar(q, b > 0.4 ? '#b9add0' : '#5a4f78', b > 0.4 ? 0.35 : Math.max(0, -b) * 0.6 + (Math.sin(a * 6 + c * 5) > 0.6 ? 0.2 : 0)), { x, y, z, sx: s * (0.9 + r() * 0.25), sy: alto, sz: s * (0.85 + r() * 0.25), ry: r() * 6, rz: (r() - 0.5) * 0.3 }, 0.35); };
  for (let y = -1; y <= F; y++) for (let x = -1; x <= W; x++) {
    if (!roca(x, y) || y >= F && Math.abs(x - SALIDA_CUEVA.x) < 2) continue; const cerca = n => { for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) if (!roca(x + a, y + b)) return true; return false; }; if (!cerca(2)) continue;
    const sur = !roca(x, y - 1) || !roca(x, y - 2), norte = !roca(x, y + 1) || !roca(x, y + 2), h = norte ? 1.15 + ruido(x * 0.7, y * 0.7) * 0.8 : sur ? 0.45 + ruido(x, y) * 0.35 : 1 + ruido(x * 0.6, y * 0.6) * 0.8;
    piedra(x + 0.5 + (r() - 0.5) * 0.2, h * 0.35, y + 0.5 + (r() - 0.5) * 0.2, norte ? 0.8 : 0.7, h); if (norte && r() > 0.45) piedra(x + 0.3 + r() * 0.4, h + 0.3, y + 0.2, 0.5, 0.6 + r() * 0.5);
  }
  // Estalagmitas
  for (const [x, y, h] of [[4.6, 3.2, 0.8], [5, 3.5, 0.45], [10.8, 4.4, 0.6], [15.4, 9.6, 0.7], [12.4, 9.6, 0.5], [2.6, 6.4, 0.7], [16.4, 12.6, 0.55], [19, 7.6, 0.6], [10.3, 11.4, 0.4]]) o.pon(new T.ConeGeometry(0.24, h, 9), (a, b) => mezclar('#7d7199', '#cbbfe0', b / h + 0.5), { x, y: h / 2, z: y, rz: (r() - 0.5) * 0.12 }, 0.2);
  for (const [x, y, s, k] of CRISTALES) brillo.en({ x, z: y, s }, () => { for (const [a, b, h, rx, rz] of [[0, 0, 0.95, 0, 0.05], [-0.18, 0.05, 0.62, 0.15, 0.42], [0.2, 0.04, 0.7, 0.05, -0.4], [0.03, 0.2, 0.42, 0.5, -0.05], [-0.08, -0.14, 0.75, -0.25, 0.15], [0.32, 0.12, 0.32, 0.3, -0.7], [-0.32, 0.1, 0.3, 0.3, 0.8]]) brillo.en({ x: a, z: b, rx, rz }, () => { brillo.pon(G.tubo(0.075, 0.1, h, 6), (p, q) => mezclar(k, '#ffffff', q > 0 ? 0.35 : 0.05), { y: h / 2 }, 0); brillo.pon(new T.ConeGeometry(0.075, 0.15, 6), mezclar(k, '#ffffff', 0.65), { y: h + 0.075 }, 0); }); });
  for (const [x, y] of [[4.7, 7.8], [10.9, 5.2], [6, 4.5], [20.4, 5.2], [2, 11.8], [15.2, 11.8], [8.6, 3.2], [18.4, 9.9]]) { setaLuna(brillo, x, y, 1.1); setaLuna(brillo, x + 0.24, y + 0.12, 0.7, '#b8a6f2'); setaLuna(brillo, x - 0.16, y + 0.2, 0.5); }
  // Raíles y vagoneta cargada
  for (const l of [-0.36, 0.36]) o.pon(G.caja(0.06, 0.05, 4.6, 0.01), '#6d6480', { x: 13.5 + l, y: 0.05, z: 13.6 }); for (let i = 0; i < 9; i++) o.pon(G.caja(1.05, 0.05, 0.17, 0.02), '#8f6a50', { x: 13.5, y: 0.02, z: 11.5 + i * 0.52, ry: (r() - 0.5) * 0.08 });
  o.en({ x: 15.6, z: 12.1, ry: 0.5, rz: 0.05 }, () => { o.pon(G.caja(0.95, 0.5, 0.7, 0.06), '#8f7a72', { y: 0.45 }, 0.2); o.pon(G.caja(1.05, 0.08, 0.8, 0.03), '#6d6480', { y: 0.7 }); for (const a of [-0.3, 0.3]) for (const b of [-0.3, 0.3]) o.pon(G.tubo(0.13, 0.13, 0.07, 14), '#5a5270', { x: a, y: 0.13, z: b, rx: Math.PI / 2 }); }); brillo.en({ x: 15.6, y: 0.72, z: 12.1, ry: 0.5 }, () => { for (let i = 0; i < 9; i++) brillo.pon(new T.OctahedronGeometry(0.13), ['#b08cf0', '#8fb8ff', '#d9c6ff'][i % 3], { x: (i % 3 - 1) * 0.24, y: 0.03 + (i % 2) * 0.08, z: (Math.floor(i / 3) - 1) * 0.18, ry: i, rx: i }, 0); });
  // Luz del día que entra por la boca
  const mb = new T.MeshLambertMaterial({ vertexColors: true, emissive: '#8d7bff', emissiveIntensity: 0.55 }), luz = new T.Mesh(new T.CircleGeometry(1, 30).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#ffe9b8', transparent: true, opacity: 0.32, depthWrite: false })); luz.scale.set(1.5, 1, 1.4); luz.position.set(13.5, 0.03, 15.2); g.add(luz);
  g.add(o.malla(material({ calado: true })), brillo.malla(mb));
  // Lago
  const agua = new Obra(); for (let y = 0; y < F; y++) for (let x = 0; x < W; x++) if (en(x, y) === '~') agua.pon(G.disco(20), '#ffffff', { x: x + 0.5, z: y + 0.5, y: 0, s: 0.83 }, 0);
  const lago = agua.malla(material({ color: '#4f78c8', emissive: '#3d6fb8', emissiveIntensity: 0.3, agua: { clara: { value: new T.Color('#a9c8ff') }, escala: 0.9, ritmo: 0.5 } }), { da: false }); lago.position.y = 0.035; g.add(lago);
  // Lucecitas que flotan
  const n = 46, pos = new Float32Array(n * 3), base = Array.from({ length: n }, () => [2 + r() * 18, 0.5 + r() * 1.8, 2 + r() * 11, r() * 6]), pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); const pts = new T.Points(pg, new T.PointsMaterial({ color: '#cfe4ff', size: 0.075, transparent: true, opacity: 0.85, blending: T.AdditiveBlending, depthWrite: false })); pts.frustumCulled = false; g.add(pts);
  g.userData.tic = t => { base.forEach(([x, y, z, f], i) => { pos[i * 3] = x + Math.sin(t * 0.3 + f) * 0.7; pos[i * 3 + 1] = y + Math.sin(t * 0.7 + f * 2) * 0.25; pos[i * 3 + 2] = z + Math.cos(t * 0.25 + f) * 0.6; }); pg.attributes.position.needsUpdate = true; mb.emissiveIntensity = 0.5 + Math.sin(t * 0.9) * 0.1; };
  return g;
}
