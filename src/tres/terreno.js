// El suelo en 3D del pueblo, el bosque hondo y la playa: hierba, arena, mar, caminos, río, colinas, empedrado, puente, muelle, matas y flores.
import * as T from '../../lib/three.module.min.js';
import { G, Obra, azarCon, aclarar, limitar, material, mezclar, partir, ruido, suave } from './obra.js';
import { pantalla } from '../nucleo/pantalla.js';
import { CAMINOS, DECORACION, EDIFICIOS, HUERTA, MUELLE, PLAZA, PUENTE, RIO, orilla } from '../datos/mapa.js';
import { GRANJA, DIVISION } from '../datos/animales.js';
import { PARCELAS } from '../datos/construir.js';
import { enAnden, enVia, ESTACIONES_TREN, anden, PUENTES_VIA, VIA } from '../datos/tren.js';
import { cumbres } from './cumbres.js';
import { tapia } from './linde.js';
import { BALSAS, CANTERA, CASCADA, ISLA, ISLOTE, LAGO, LAVANDA, medidaIsla, medidaLago, MOSAICO, medidaPoza, MUELLES, PETANCA, POZAS, PUENTE_LAGO, PUENTE_NORTE, sueloZona, TEATRO, tierra, TRIGAL, VINAS } from '../datos/zonas.js';

const c2 = ([x, y]) => [x - 24, y - 21], RX = PLAZA.rx, RZ = PLAZA.ry, ANCHO = RIO.ancho;
/** Zonas llanas por las que se anda: el pueblo con el bosque hondo, y la playa. */
export const LLANOS = [{ x0: -24, x1: 58, z0: -21, z1: 23 }, { x0: -24, x1: 19.5, z0: 22, z1: 45 }, { x0: -23, x1: 56, z0: -49, z1: -20 }, { x0: -52.5, x1: -23, z0: -16, z1: 18 },
  { x0: 56, x1: 94, z0: -21, z1: 23 }, { x0: 56, x1: 94, z0: -49, z1: -20 }, { x0: 23, x1: 94, z0: 22, z1: 40 }, { x0: -52.5, x1: -23, z0: 18, z1: 40 }, { x0: -52.5, x1: -23, z0: -49, z1: -15 },
  { x0: -58.5, x1: 100, z0: -77.4, z1: -48 }, { x0: -58.5, x1: -52, z0: -77.4, z1: 40 }, { x0: 93, x1: 100, z0: -77.4, z1: 40 }], CX = 24, CZ = -27;
export const orilla3 = x => orilla(x + 24) - 21, MAR = -0.31;
const muestras = (p, n) => new T.CatmullRomCurve3(p.map(([x, z]) => new T.Vector3(x, 0, z)), false, 'catmullrom', 0.5).getSpacedPoints(n).map(v => [v.x, v.z]);
export const CAUCE = muestras([[39.4, -76], [40.4, -58], [41, -46], [42.6, -22], ...RIO.puntos, [45, 62], [42, 88]].map(c2), 270);
export const SENDAS = CAMINOS.map(k => ({ ancho: k.ancho, p: muestras((k.puntos[0][1] >= 46 ? [[24, 47.6], ...k.puntos] : k.puntos).map(c2), 44) }));
function distancia(x, z, pts) {
  let m = 1e9;
  for (let i = 1; i < pts.length; i++) { const ax = pts[i - 1][0], az = pts[i - 1][1], dx = pts[i][0] - ax, dz = pts[i][1] - az, t = limitar(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz), 0, 1), e = (x - ax - dx * t) ** 2 + (z - az - dz * t) ** 2; if (e < m) m = e; }
  return Math.sqrt(m);
}
export const alRio = (x, z) => distancia(x, z, CAUCE);
const H = { x: HUERTA.x - 24, z: HUERTA.y - 21, ancho: HUERTA.ancho, fondo: HUERTA.alto }, P = { x: PUENTE.x - 24, z: PUENTE.y - 21 }, Q = { x: MUELLE.x - 24, z: MUELLE.y - 21 };
const enRail = (x, z, m = 0) => enVia(x + 24, z + 21, 1.1 + m) || enAnden(x + 24, z + 21, 0.2 + m), enPoza = (x, z, m = 0) => z < -53 && medidaPoza(x + 24, z + 21) < 1.25 + m * 0.3;
const enPlaza = (x, z, m = 0) => (x / (RX + m)) ** 2 + (z / (RZ + m)) ** 2 < 1;
const enSenda = (x, z, m = 0) => SENDAS.some(s => distancia(x, z, s.p) < s.ancho / 2 + m);
const enHuerta = (x, z, m = 0) => x > H.x - m && x < H.x + H.ancho + m && z > H.z - m && z < H.z + H.fondo + m;
const enCasa = (x, z, m = 0) => EDIFICIOS.some(b => Math.abs(x + 24 - b.x) < b.ancho / 2 + m && z + 21 < b.y + m && z + 21 > b.y - b.fondo - m);
const J = { x: GRANJA.x - 24, z: GRANJA.y - 21, ancho: GRANJA.ancho, fondo: DIVISION.y - GRANJA.y }; // la parte de la granja sin hierba
const enCorral = (x, z, m = 0) => x > J.x - m && x < J.x + J.ancho + m && z > J.z - m && z < J.z + J.fondo + m;
const SOLARES = Object.values(PARCELAS).map(p => ({ x: p.x - 24, z: p.y - 21, ancho: p.ancho, fondo: p.fondo })), enSolar = (x, z, m) => SOLARES.some(s => x > s.x - m && x < s.x + s.ancho + m && z > s.z - m && z < s.z + s.fondo + m);
export const libreDeTodo = (x, z, m = 0) => !enSolar(x, z, Math.min(m, 0.1)) && !enCorral(x, z, m) && !enPlaza(x, z, m) && !enHuerta(x, z, m) && !enCasa(x, z, m) && alRio(x, z) > ANCHO / 2 + 0.35 + m && !enSenda(x, z, m) && !enRail(x, z, m) && !enPoza(x, z, m);

/** Altura del terreno: llano en el pueblo, hundido en el río y con colinas alrededor. */
export function altura(x, z) {
  const isla = medidaIsla(x + 24, z + 21); if (isla < 1.5) return -1.8 * suave(0.86, 1.22, isla); const lago = z < -20 ? medidaLago(x + 24, z + 21) : 9;
  const f = Math.min(...LLANOS.map(q => Math.hypot(Math.max(q.x0 - x, x - q.x1, 0), Math.max(q.z0 - z, z - q.z1, 0)))), d = alRio(x, z), s = z - orilla3(x);
  const monte = suave(0, 24, f) * (3 + ruido(x * 0.09 + 5, z * 0.09) * 5) * suave(2.5, 12, d) * (1 - suave(-12, 1, s)), cauce = 0.95 * (1 - suave(ANCHO / 2 - 0.5, ANCHO / 2 + 0.45, d));
  return monte - Math.max(cauce, lago < 1.1 ? 1.1 * (1 - suave(0.93, 1.03, lago)) : 0, s > -3 ? 0.32 * suave(-2.6, 0.1, s) + 1.5 * suave(0, 8, s) : 0);
}
/** Andenes que ya están construidos (mundo/Tren.js). */
export const ANDENES = new Set();
const L2 = { x: PUENTE_LAGO.x - 24, z: PUENTE_LAGO.y - 21 };
export const arcoPiedra = x => 0.06 + 0.75 * Math.max(0, Math.cos(limitar((x - L2.x) / PUENTE_LAGO.ancho, -0.5, 0.5) * Math.PI)) ** 0.9;
const arcoPuente = x => 0.05 + 0.42 * Math.max(0, Math.cos(limitar((x - P.x) / PUENTE.ancho, -0.5, 0.5) * Math.PI)) ** 0.8;
/** Altura a la que se pisa: puente, muelle, plaza o tierra. */
export function pisada(x, z) {
  if (z < -50 && Math.abs(x + 24 - PUENTE_NORTE.x) < PUENTE_NORTE.ancho / 2 && Math.abs(z + 21 - PUENTE_NORTE.y) < PUENTE_NORTE.alto / 2 + 0.2) return 0.14;
  for (const [a, b, w, h] of PUENTES_VIA) if (x + 24 > a && x + 24 < a + w && z + 21 > b && z + 21 < b + h && enVia(x + 24, z + 21, 1.2)) return 0.12;
  if (ANDENES.size) for (const E of ESTACIONES_TREN) if (ANDENES.has(E.id)) { const [a, b, w, h] = anden(E), X = x + 24, Y = z + 21, m = E.lado === 'sur' ? [0.45, 0] : [0, 0.45]; if (X > a - m[0] && X < a + w + m[0] && Y > b - m[1] && Y < b + h + m[1]) return X > a && X < a + w && Y > b && Y < b + h ? 0.22 : 0.11; }
  if (Math.abs(x - P.x) < PUENTE.ancho / 2 && Math.abs(z - P.z) < PUENTE.alto / 2) return arcoPuente(x) + 0.05;
  if (Math.abs(x - Q.x) < MUELLE.ancho / 2 && Math.abs(z - Q.z) < MUELLE.alto / 2) return 0.1;
  if (Math.abs(x - L2.x) < PUENTE_LAGO.ancho / 2 && Math.abs(z - L2.z) < PUENTE_LAGO.alto / 2) return arcoPiedra(x);
  for (const m of MUELLES) if (Math.abs(x + 24 - m.x) < m.ancho / 2 && Math.abs(z + 21 - m.y) < m.alto / 2) return Math.max(0.12, z > 22 ? altura(x, z) : 0);
  return enPlaza(x, z) ? 0.045 : z > 22 ? Math.min(0, altura(x, z)) : 0;
}

// Manchas de tono de la hierba, en coordenadas del mundo: así no se nota la junta entre las baldosas del suelo
const LW = 262, LF = 236; // lo que mide el suelo de lejos
let manchas; const lasManchas = () => manchas ??= (() => { const r = azarCon(7), l = []; for (let i = 0; i < 10000; i++) l.push([CX - LW / 2 + r() * LW, CZ - LF / 2 + r() * LF, 0.8 + r() * 3, r() > 0.5]); return l; })();
const bordeArena = x => 24.1 + ruido(x * 0.35, 3) * 1.7 + 5 * (1 - suave(-27.5, -24.5, x)); // en el viñedo, la hierba llega casi al agua
/** Pinta el color del suelo de un rectángulo del mundo. */
function pintura(e, x0, z0, w, h, k) {
  const l = document.createElement('canvas'); l.width = w * k; l.height = h * k; const c = l.getContext('2d'), r = azarCon(7), W = l.width, A = l.height, X = v => (v - x0) * k, Z = v => (v - z0) * k;
  c.fillStyle = e.hierba; c.fillRect(0, 0, W, A);
  // El bosque hondo es más oscuro y tiene hojas caídas
  const hondo = (x, z) => x > 36 && x < 60 && z > -22, conHondo = x0 + w > 33 && x0 < 62 && z0 + h > -20; if (conHondo) { const g = c.createLinearGradient(X(33), 0, X(39), 0), q = mezclar(e.hierbaOscura, '#2f6157', e.nieve ? 0.12 : 0.42); g.addColorStop(0, q + '00'); c.fillStyle = g; g.addColorStop(1, q + 'd0'); const g2 = c.createLinearGradient(X(57), 0, X(62), 0); g2.addColorStop(0, q + 'd0'); g2.addColorStop(1, q + '00'); const x1 = Math.round(X(57)), tira = (y, n) => { c.fillStyle = g; c.fillRect(X(33), y, x1 - X(33), n); c.fillStyle = g2; c.fillRect(x1, y, X(62) - x1, n); }, a = Math.round(Z(-22)), b = Math.round(Z(-16)); for (let y = a, s = Math.max(1, Math.round(k / 6)); y < b; y += s) { c.globalAlpha = (y - a) / (b - a); tira(y, Math.min(s, b - y)); } c.globalAlpha = 1; tira(b, A); } // al norte se aclara poco a poco: ya no hay nada que tape la junta
  for (const [mx, mz, ma, clara] of lasManchas()) { const x = X(mx), y = Z(mz), a = ma * k; if (x < -a || y < -a || x > W + a || y > A + a) continue; const g = c.createRadialGradient(x, y, 0, x, y, a), q = clara ? hondo(mx, mz) ? mezclar(e.hierba, e.hierbaOscura, 0.4) : e.hierbaClara : e.hierbaOscura; g.addColorStop(0, q + '66'); g.addColorStop(1, q + '00'); c.fillStyle = g; c.fillRect(x - a, y - a, a * 2, a * 2); }
  const linea = (p, a, q) => { c.strokeStyle = q; c.lineWidth = a * k; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Z(z))); c.stroke(); };
  linea(CAUCE, ANCHO + 1.5, mezclar(e.caminoBorde, e.hierba, 0.35)); linea(CAUCE, ANCHO + 0.7, e.caminoBorde); linea(CAUCE, ANCHO - 0.6, mezclar(e.agua, '#4d7f8c', 0.4));
  if (conHondo && k > 10) for (let i = 0; i < 2600; i++) { const x = 37.5 + r() * 21, z = -21 + r() * 44; c.fillStyle = [...e.copas, '#b98a5a'][Math.floor(r() * (e.copas.length + 1))] + '66'; c.beginPath(); c.ellipse(X(x), Z(z), (0.04 + r() * 0.09) * k, (0.03 + r() * 0.04) * k, r() * 3, 0, 7); c.fill(); }
  SENDAS.forEach(s => linea(s.p, s.ancho + 0.22, e.caminoBorde)); SENDAS.forEach(s => linea(s.p, s.ancho, e.camino)); SENDAS.forEach(s => linea(s.p, s.ancho * 0.45, aclarar(e.camino, 0.35)));
  SENDAS.forEach(s => s.p.forEach(([x, z]) => { for (let i = 0; i < 10; i++) { c.fillStyle = (r() > 0.5 ? e.caminoBorde : aclarar(e.camino, 0.6)) + 'aa'; c.beginPath(); c.ellipse(X(x + (r() - 0.5) * s.ancho * 0.9), Z(z + (r() - 0.5) * s.ancho * 0.9), (0.03 + r() * 0.06) * k, (0.025 + r() * 0.04) * k, 0, 0, 7); c.fill(); } }));
  if (z0 + h > 23) { // arena: con el borde deshecho, más oscura donde moja el mar
    const S = e.nieve ? '#eee3d8' : '#f3dfb4', M = '#dcbf92', bx = x => X(x); c.fillStyle = S; c.beginPath(); c.moveTo(bx(x0 - 1), A + 9); for (let x = x0 - 1; x <= x0 + w + 1; x += 0.5) c.lineTo(bx(x), Z(bordeArena(x))); c.lineTo(bx(x0 + w + 1), A + 9); c.fill();
    const q = azarCon(12); for (let i = 0; i < 900; i++) { const x = -90 + q() * 200, z = bordeArena(x) + (q() - 0.62) * 1.5, a = 0.15 + q() * 0.5, si = q() > 0.35; if (x < x0 - 1 || x > x0 + w + 1) continue; c.fillStyle = (si ? S : e.hierba) + (si ? 'cc' : '99'); c.beginPath(); c.ellipse(X(x), Z(z), a * k, a * 0.6 * k, 0, 0, 7); c.fill(); }
    for (let i = 0; i < 700; i++) { const x = -90 + q() * 200, z = 25 + q() * 18, a = 0.5 + q() * 1.6, si = q() > 0.5; if (x < x0 - 2 || x > x0 + w + 2 || z < bordeArena(x) + a) continue; const g = c.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), a * k); g.addColorStop(0, (si ? '#fff0cd' : '#e6cc9c') + '88'); g.addColorStop(1, (si ? '#fff0cd' : '#e6cc9c') + '00'); c.fillStyle = g; c.fillRect(X(x - a), Z(z - a), a * 2 * k, a * 2 * k); }
    if (k > 10) for (let i = 0; i < 5200; i++) { const x = x0 + q() * w, z = 24.5 + q() * 16; if (z < bordeArena(x)) continue; c.fillStyle = q() > 0.5 ? '#d3b27f77' : '#fffaf099'; c.beginPath(); c.ellipse(X(x), Z(z), (0.015 + q() * 0.035) * k, (0.012 + q() * 0.02) * k, 0, 0, 7); c.fill(); }
    const costa = []; for (let x = x0 - 3; x <= x0 + w + 3; x += 0.5) costa.push([x, orilla3(x)]); [[3, '33'], [2.2, '55'], [1.4, '88']].forEach(([a, o]) => linea(costa, a, M + o));
    c.fillStyle = mezclar(e.agua, '#4d9aa8', 0.35); c.beginPath(); c.moveTo(X(x0 - 3), A + 9); costa.forEach(([x, z]) => c.lineTo(X(x), Z(z + 0.5))); c.lineTo(X(x0 + w + 3), A + 9); c.fill();
    c.save(); c.beginPath(); costa.forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Z(z + 0.6))); c.lineTo(X(x0 + w + 3), Z(23.4)); c.lineTo(X(x0 - 3), Z(23.4)); c.clip(); linea(CAUCE, ANCHO + 1.1, M); linea(CAUCE, ANCHO - 0.6, mezclar(e.agua, '#4d7f8c', 0.4)); c.restore();
  }
  pintarZonas(c, e, { x0, z0, w, h, k, X, Z, linea }); pintarNorte(c, e, { x0, z0, w, h, k, X, Z });
  // Por donde va el tren: una explanada de tierra, con los andenes marcados
  { const p = VIA.map(c2); p.push(p[0]); c.save(); linea(p, 2.5, e.caminoBorde + '99'); linea(p, 2.1, mezclar(e.caminoBorde, e.camino, 0.45)); c.fillStyle = e.camino; for (const E of ESTACIONES_TREN) { const [a, b, an, al] = anden(E); c.beginPath(); c.roundRect(X(a - 24.3), Z(b - 21.2), (an + 0.6) * k, (al + 0.6) * k, 0.3 * k); c.fill(); } c.restore(); }
  c.fillStyle = e.nieve ? '#d6c4b4' : '#cda488'; c.beginPath(); c.roundRect(X(H.x), Z(H.z), H.ancho * k, H.fondo * k, 0.5 * k); c.fill();
  for (let i = 0; i < 260; i++) { c.fillStyle = r() > 0.5 ? '#b98d7044' : '#e6c8ac66'; c.beginPath(); c.ellipse(X(H.x + 0.2 + r() * (H.ancho - 0.4)), Z(H.z + 0.2 + r() * (H.fondo - 0.4)), (0.04 + r() * 0.1) * k, (0.03 + r() * 0.05) * k, 0, 0, 7); c.fill(); }
  // Corral: tierra pisada con briznas de paja
  c.fillStyle = e.nieve ? '#e3d8cd' : '#e2c9a4'; c.beginPath(); c.roundRect(X(J.x + 0.15), Z(J.z + 0.3), (J.ancho - 0.3) * k, (J.fondo - 0.25) * k, 0.7 * k); c.fill();
  for (let i = 0; i < 420; i++) { const x = J.x + 0.4 + r() * (J.ancho - 0.8), z = J.z + 0.5 + r() * (J.fondo - 0.8); c.fillStyle = r() > 0.5 ? '#c9a77e55' : '#f3e0bf77'; c.beginPath(); c.ellipse(X(x), Z(z), (0.05 + r() * 0.13) * k, (0.03 + r() * 0.06) * k, 0, 0, 7); c.fill(); if (i % 2) continue; const a = r() * 6; c.strokeStyle = r() > 0.5 ? '#eecb74' : '#d9ad57'; c.lineWidth = 0.022 * k; c.beginPath(); c.moveTo(X(x), Z(z)); c.lineTo(X(x + Math.cos(a) * 0.17), Z(z + Math.sin(a) * 0.12)); c.stroke(); }
  // Parcelas para construir: hierba recién segada, a franjas
  for (const s of SOLARES) { c.save(); c.beginPath(); c.roundRect(X(s.x - 0.12), Z(s.z - 0.12), (s.ancho + 0.24) * k, (s.fondo + 0.24) * k, 0.3 * k); c.clip(); for (let i = 0; i < s.ancho; i++) { c.fillStyle = (i % 2 ? e.hierbaClara : e.camino) + (i % 2 ? 'cc' : '66'); c.fillRect(X(s.x + i - 0.12), Z(s.z - 0.12), 1.13 * k, (s.fondo + 0.24) * k); } c.restore(); }
  // Sombra suave al pie de casas y árboles: asienta las cosas en el suelo
  const pie = (x, z, a, b, f) => { c.save(); c.translate(X(x), Z(z)); c.scale(a * k, b * k); const g = c.createRadialGradient(0, 0, 0.3, 0, 0, 1); g.addColorStop(0, `rgba(80,70,90,${f})`); g.addColorStop(1, 'rgba(80,70,90,0)'); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
  EDIFICIOS.filter(b => !b.obra).forEach(b => pie(b.x - 24, b.y - 21 - b.fondo / 2, b.ancho * 0.78, b.fondo * 0.86, 0.42));
  DECORACION.forEach(d => { if (['roble', 'frutal', 'arbusto', 'cipres'].includes(d.tipo)) pie(d.x - 24, d.y - 21, 1.1, 1, 0.26); });
  const t = new T.CanvasTexture(l); t.colorSpace = T.SRGBColorSpace; t.anisotropy = pantalla.movil ? 4 : 8; return t;
}
/** Lo propio de las zonas nuevas: campos, orilla del lago, tierra del olivar, mosaico y la isla. */
function pintarZonas(c, e, { x0, z0, w, h, k, X, Z, linea }) {
  const r = azarCon(58), toca = (a, b, an, al) => a < x0 + w && a + an > x0 && b < z0 + h && b + al > z0, caja = (q, m = 0) => [q.x - 24 - m, q.y - 21 - m, q.ancho + m * 2, q.alto + m * 2];
  const mota = (x, z, a, b, q) => { c.fillStyle = q; c.beginPath(); c.ellipse(X(x), Z(z), a * k, b * k, r() * 3, 0, 7); c.fill(); }, blando = (x, z, a, q, o) => { const g = c.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), a * k); g.addColorStop(0, q + o); g.addColorStop(1, q + '00'); c.fillStyle = g; c.fillRect(X(x - a), Z(z - a), a * 2 * k, a * 2 * k); };
  const contorno = (o, m, f) => { c.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, ux = Math.cos(a) * o.rx, uy = Math.sin(a) * o.ry, q = m / f(o.x + ux, o.y + uy); c[i ? 'lineTo' : 'moveTo'](X(o.x - 24 + ux * q), Z(o.y - 21 + uy * q)); } c.closePath(); };
  // El prado: hierba más clara y dos campos labrados
  if (toca(-22, -50, 39, 29)) {
    for (let i = 0; i < 90; i++) blando(-21 + r() * 37, -48 + r() * 26, 1.5 + r() * 3, i % 3 ? e.hierbaClara : e.nieve ? '#ffffff' : '#f2dc8c', i % 3 ? '66' : '3a');
    for (const [q, tierra, surco] of [[LAVANDA, e.nieve ? '#dcd2dc' : '#b9a3a0', e.nieve ? '#cfc4d4' : '#a08fa6'], [TRIGAL, e.nieve ? '#e6dccb' : '#d9bd83', e.nieve ? '#dacdb8' : '#c9a769']]) { const [a, b, an, al] = caja(q, 0.3); c.fillStyle = tierra; c.beginPath(); c.roundRect(X(a), Z(b), an * k, al * k, 0.7 * k); c.fill(); for (let z = b + 0.6; z < b + al - 0.2; z += 1) { c.fillStyle = surco; c.fillRect(X(a + 0.3), Z(z), (an - 0.6) * k, 0.34 * k); } }
  }
  // El lago: barro y arena en la orilla
  if (toca(24, -50, 32, 30)) {
    for (const [m, q] of [[1.2, mezclar(e.caminoBorde, e.hierba, 0.6)], [1.12, mezclar(e.caminoBorde, e.hierba, 0.25)], [1.06, e.nieve ? '#eee6dc' : '#ecd9b0'], [0.985, mezclar(e.agua, '#4d7f8c', 0.35)], [0.8, mezclar(e.agua, '#3b7090', 0.55)]]) { c.fillStyle = q; contorno(LAGO, m, medidaLago); c.fill(); }
    if (k > 10) for (let i = 0; i < 900; i++) { const a = r() * 6.28, q = 1 + r() * 0.1, ux = Math.cos(a) * LAGO.rx, uy = Math.sin(a) * LAGO.ry, f = q / medidaLago(LAGO.x + ux, LAGO.y + uy); mota(LAGO.x - 24 + ux * f, LAGO.y - 21 + uy * f, 0.03 + r() * 0.07, 0.025 + r() * 0.05, ['#fff8ea', '#c9b18a', '#b7aeb2', '#d9c7a0'][i % 4] + 'cc'); }
    c.fillStyle = e.hierba; c.beginPath(); c.arc(X(ISLOTE.x - 24), Z(ISLOTE.y - 21), ISLOTE.r * k, 0, 7); c.fill(); blando(CASCADA.x - 24, CASCADA.y - 20, 5, '#b7aeb2', 'aa');
  }
  // El olivar: tierra ocre y seca, y la villa romana
  if (toca(-53, -17, 30, 36)) {
    const O = e.nieve ? '#efe6dc' : '#dcb988'; for (let i = 0; i < 150; i++) { const x = -52 + r() * 27, z = -15.6 + r() * 33; blando(x, z, 1.6 + r() * 3, i % 4 ? O : e.hierbaClara, i % 4 ? '77' : '55'); }
    SENDAS.filter((_, i) => CAMINOS[i].seco).forEach(s => { linea(s.p, s.ancho + 0.2, e.caminoBorde); linea(s.p, s.ancho, e.camino); linea(s.p, s.ancho * 0.45, aclarar(e.camino, 0.35)); });
    if (k > 10) for (let i = 0; i < 1500; i++) mota(-52.5 + r() * 28, -16 + r() * 34, 0.025 + r() * 0.06, 0.02 + r() * 0.04, ['#c99f6e77', '#fff3dc88', '#b98d6466'][i % 3]);
    const tx = TEATRO.x - 24, tz = TEATRO.y - 21; c.fillStyle = e.nieve ? '#eee8e2' : '#e6d7bd'; c.beginPath(); c.arc(X(tx), Z(tz), TEATRO.r * 1.02 * k, 0, 7); c.fill(); for (let i = 0; i < 7; i++) { c.strokeStyle = '#cdb89a88'; c.lineWidth = 0.05 * k; c.beginPath(); c.arc(X(tx), Z(tz), (0.35 + i * 0.32) * k, 0, 7); c.stroke(); }
    const [a, b, an, al] = caja(MOSAICO, 0.7); c.fillStyle = e.nieve ? '#e9e1dc' : '#d8c5a8'; c.fillRect(X(a - an / 2 + 0.7), Z(b - al / 2 + 0.7), an * k, al * k);
  }
  // Valdetoldos: calles de tierra clara, la plaza empedrada y los solares limpios
  if (toca(-54, -51, 32, 38)) {
    const r = azarCon(306), P = e.nieve ? '#f1e8df' : '#ecdcc4'; for (let i = 0; i < 90; i++) blando(-51.5 + r() * 27, -48 + r() * 29, 1.6 + r() * 2.6, i % 3 ? e.hierbaClara : '#f2dc8c', i % 3 ? '66' : '2c');
    for (const b of EDIFICIOS) if (b.lejos) { const x = b.x - 24, z = b.y - 21; blando(x, z - b.fondo / 2, 3.6, e.caminoBorde, '66'); c.fillStyle = `${e.camino}cc`; c.beginPath(); c.roundRect(X(x - b.ancho / 2 - 0.2), Z(z - b.fondo - 0.1), (b.ancho + 0.4) * k, (b.fondo + 1.5) * k, 0.5 * k); c.fill(); }
    const calles = SENDAS.filter((_, i) => CAMINOS[i].calle); for (const [m, q] of [[0.3, e.caminoBorde], [0, P], [-0.9, aclarar(P, 0.35)]]) for (const s of calles.slice(1)) linea(s.p, s.ancho + m, q);
    const px = -38.1, pz = -28.1; c.fillStyle = e.caminoBorde; c.beginPath(); c.ellipse(X(px), Z(pz), 3.55 * k, 2.75 * k, 0, 0, 7); c.fill(); c.fillStyle = '#cdb79f'; c.beginPath(); c.ellipse(X(px), Z(pz), 3.4 * k, 2.6 * k, 0, 0, 7); c.fill();
    for (let j = 1; j < 9; j++) for (let i = 0, n = Math.round(j * 6.5); i < n; i++) { const a = (i + (j % 2) / 2) / n * 6.283, q = j * 0.39; c.fillStyle = ['#efe2d2', '#e6d6c5', '#f6d9cc', '#f3e8da', '#ead3c4'][Math.floor(r() * 5)]; c.beginPath(); c.ellipse(X(px + Math.cos(a) * q), Z(pz + Math.sin(a) * q * 0.77), 0.18 * k, 0.13 * k, a, 0, 7); c.fill(); }
    if (k > 10) for (const s of calles) for (const [x, z] of s.p) for (let i = 0; i < 9; i++) mota(x + (r() - 0.5) * s.ancho, z + (r() - 0.5) * s.ancho, 0.03 + r() * 0.07, 0.025 + r() * 0.05, ['#fff8ea', '#d9c0a0', '#e6d3bb'][i % 3] + 'bb');
  }
  // El viñedo: tierra ocre, con un surco por hilera
  if (toca(-54, 18, 32, 16)) {   // cada zona, con su azar: así casan las baldosas vecinas
    const r = azarCon(301), O = e.nieve ? '#efe6dc' : '#dcb988'; for (let i = 0; i < 70; i++) blando(-52 + r() * 28, 19 + r() * 11, 1.4 + r() * 2.4, i % 3 ? O : e.hierbaClara, i % 3 ? '88' : '55'); for (const y of VINAS.hileras) { c.fillStyle = e.nieve ? '#e3d6c9' : '#c99f74'; c.beginPath(); c.roundRect(X(VINAS.x - 24.3), Z(y - 21.42), (VINAS.ancho + 0.6) * k, 0.84 * k, 0.3 * k); c.fill(); c.fillStyle = '#b98d6466'; c.fillRect(X(VINAS.x - 24), Z(y - 21.1), VINAS.ancho * k, 0.2 * k); }
    SENDAS.filter((_, i) => CAMINOS[i].seco).forEach(s => { linea(s.p, s.ancho + 0.2, e.caminoBorde); linea(s.p, s.ancho, e.camino); linea(s.p, s.ancho * 0.45, aclarar(e.camino, 0.35)); }); if (k > 10) for (let i = 0; i < 700; i++) mota(-52 + r() * 28, 19 + r() * 11, 0.025 + r() * 0.06, 0.02 + r() * 0.04, ['#c99f6e77', '#fff3dc88', '#b98d6466'][i % 3]);
  }
  // La sierra: roca, gravilla y el suelo blanco de la cantera
  if (toca(56, -24, 41, 49)) {
    const r = azarCon(302);
    for (let i = 0; i < 190; i++) { const x = 59.5 + r() * 34, z = -20.5 + r() * 43; blando(x, z, 1.4 + r() * 2.8, i % 4 ? e.nieve ? '#f4f1f4' : '#bdb5b2' : e.hierbaClara, i % 4 ? '88' : '66'); }
    for (let i = 0; i < 26; i++) blando(CANTERA.x - 24 + (r() - 0.5) * 13, CANTERA.y - 21 + 3 + r() * 6, 1.4 + r() * 2, '#f6efe9', 'bb');
    if (k > 10) for (let i = 0; i < 1500; i++) mota(59.5 + r() * 34, -20 + r() * 43, 0.03 + r() * 0.09, 0.025 + r() * 0.06, ['#a9a3ae88', '#e6e0e0aa', '#8f8a9466', '#cdc4bfaa'][i % 4]);
    SENDAS.filter((_, i) => CAMINOS[i].monte && CAMINOS[i].puntos.some(p => p[0] > 84 && p[1] > 0)).forEach(s => { linea(s.p, s.ancho + 0.2, mezclar(e.caminoBorde, '#a9a3ae', 0.4)); linea(s.p, s.ancho, mezclar(e.camino, '#e0d8d4', 0.5)); });
  }
  // La dehesa: pasto dorado
  if (toca(54, -52, 43, 34)) {
    const r = azarCon(303), O = e.nieve ? '#f2ede4' : { primavera: '#cfd98a', otono: '#dcc07a' }[e.id] || '#e8cf86'; for (let i = 0; i < 150; i++) blando(58.5 + r() * 36, -48.5 + r() * 27, 1.6 + r() * 3, i % 5 ? O : e.hierbaClara, i % 5 ? '88' : '55'); if (k > 10) for (let i = 0; i < 900; i++) mota(59 + r() * 35, -48 + r() * 27, 0.02 + r() * 0.05, 0.015 + r() * 0.035, i % 2 ? '#c9a55c66' : '#fff3c488');
    SENDAS.filter((_, i) => CAMINOS[i].monte && CAMINOS[i].puntos.some(p => p[0] > 84 && p[1] < 0)).forEach(s => { linea(s.p, s.ancho + 0.2, e.caminoBorde); linea(s.p, s.ancho, e.camino); linea(s.p, s.ancho * 0.45, aclarar(e.camino, 0.35)); });
  }
  // Las salinas: costra de sal alrededor de las balsas
  if (toca(54, 23, 20, 9)) { const r = azarCon(304); for (let i = 0; i < 60; i++) { const b = BALSAS[i % BALSAS.length]; blando(b.x - 24 + r() * b.ancho, b.y - 21 + r() * b.alto, 0.8 + r() * 1.2, '#fffafc', 'aa'); } for (const b of BALSAS) { c.fillStyle = b.rosa ? '#eebccb' : '#cfe6e6'; c.fillRect(X(b.x - 24), Z(b.y - 21), b.ancho * k, b.alto * k); } }
  // La isla: arena, espuma en el borde y un poco de hierba en el centro
  if (toca(-20, 51, 24, 20)) {
    for (const [m, q] of [[1.5, mezclar(e.agua, '#6fc4cf', 0.5) + '66'], [1.3, mezclar(e.agua, '#8fd8d4', 0.6) + '88'], [1.14, '#cfe0c4aa'], [1.04, '#dcbf92'], [0.97, e.nieve ? '#f1e8df' : '#f6e3ba']]) { c.fillStyle = q; contorno(ISLA, m, medidaIsla); c.fill(); }
    for (let i = 0; i < 40; i++) { const a = r() * 6.28, q = Math.sqrt(r()) * 0.5; blando(ISLA.x - 24 + Math.cos(a) * ISLA.rx * q, ISLA.y - 21 + Math.sin(a) * ISLA.ry * q, 1.2 + r() * 1.6, i % 3 ? e.hierba : e.hierbaClara, 'aa'); }
    if (k > 10) for (let i = 0; i < 900; i++) { const a = r() * 6.28, q = 0.5 + r() * 0.45; mota(ISLA.x - 24 + Math.cos(a) * ISLA.rx * q, ISLA.y - 21 + Math.sin(a) * ISLA.ry * q, 0.02 + r() * 0.04, 0.015 + r() * 0.03, i % 2 ? '#d3b27f88' : '#fffaf0aa'); }
  }
}
/** El almendral, las termas y la mina. */
function pintarNorte(c, e, { x0, z0, w, h, k, X, Z }) {
  const toca = (a, b, an, al) => a < x0 + w && a + an > x0 && b < z0 + h && b + al > z0; if (z0 > -52) return;
  const r0 = azarCon(71), blando = (r, x, z, a, q, o) => { const g = c.createRadialGradient(X(x), Z(z), 0, X(x), Z(z), a * k); g.addColorStop(0, q + o); g.addColorStop(1, q + '00'); c.fillStyle = g; c.fillRect(X(x - a), Z(z - a), a * 2 * k, a * 2 * k); }, mota = (r, x, z, a, b, q) => { c.fillStyle = q; c.beginPath(); c.ellipse(X(x), Z(z), a * k, b * k, r() * 3, 0, 7); c.fill(); };
  if (toca(-59, -79, 74, 30)) { // el almendral: hierba clara y, cuando toca, una alfombra de pétalos
    const flor = ['invierno', 'primavera'].includes(e.id); for (let i = 0; i < 130; i++) blando(r0, -56 + r0() * 68, -76 + r0() * 24, 1.6 + r0() * 3, i % 3 ? e.hierbaClara : e.nieve ? '#ffffff' : '#f2dc8c', i % 3 ? '66' : '33');
    const r = azarCon(72); if (flor) for (let i = 0; i < 2600; i++) { const x = -48 + r() * 54, z = -75 + r() * 15; mota(r, x, z, 0.03 + r() * 0.05, 0.025 + r() * 0.03, i % 3 ? '#ffe3ec' : '#f7bcd0'); }
  }
  if (toca(19, -79, 40, 30)) { // las termas: tierra rojiza y cercos claros alrededor de cada poza
    const r = azarCon(73); for (let i = 0; i < 70; i++) blando(r, 21 + r() * 34, -76 + r() * 24, 1.4 + r() * 2.6, i % 3 ? e.hierbaOscura : '#c9b6a4', i % 3 ? '44' : '66');
    for (const p of POZAS) for (const [m, q] of [[1.75, '#d8b99a'], [1.5, '#e2c7ab'], [1.32, '#ead9c4'], [1.16, '#f3e8da']]) { c.fillStyle = q; c.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * Math.PI * 2, s = m * (1 + 0.05 * Math.sin(a * 5 + p.x) + 0.03 * Math.sin(a * 9)); c[i ? 'lineTo' : 'moveTo'](X(p.x - 24 + Math.cos(a) * p.rx * s), Z(p.y - 21 + Math.sin(a) * p.ry * s)); } c.fill(); }
  }
  if (toca(59, -79, 43, 30)) { // la mina: roca gris y polvo de carbón
    const r = azarCon(74); for (let i = 0; i < 150; i++) blando(r, 61 + r() * 38, -76 + r() * 25, 1.4 + r() * 2.8, i % 4 ? e.nieve ? '#f1eef1' : '#b5adab' : e.hierbaClara, i % 4 ? '88' : '55'); for (let i = 0; i < 26; i++) blando(r, 74 + r() * 14, -72 + r() * 9, 1 + r() * 1.8, '#5d5660', '66');
    if (k > 10) for (let i = 0; i < 1000; i++) mota(r, 62 + r() * 36, -76 + r() * 25, 0.03 + r() * 0.08, 0.025 + r() * 0.05, ['#6f687288', '#d9d2d2aa', '#8f8a9466'][i % 3]);
  }
  SENDAS.filter((_, i) => CAMINOS[i].nuevo).forEach(s => { for (const [a, q] of [[0.2, e.caminoBorde], [0, e.camino], [-s.ancho * 0.55, aclarar(e.camino, 0.35)]]) { c.strokeStyle = q; c.lineWidth = (s.ancho + a) * k; c.lineCap = c.lineJoin = 'round'; c.beginPath(); s.p.forEach(([x, z], i) => c[i ? 'lineTo' : 'moveTo'](X(x), Z(z))); c.stroke(); } });
}
const plano = (cx, cz, w, h, nx, nz, f) => { const g = new T.PlaneGeometry(w, h, nx, nz).rotateX(-Math.PI / 2).translate(cx, 0, cz), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, f(p.getX(i), p.getZ(i))); g.computeVertexNormals(); return g; };
// Lo que no cambia con la estación se calcula una vez
// Baldosas del suelo de cerca: [centro x, centro z, ancho, fondo, trozos en x, en z, píxeles por casilla]
const BALDOSAS = [[6, 1, 64, 48, 170, 128, 36], [49, 1, 22, 48, 58, 128, 30], [6, 34, 64, 18, 170, 48, 30],
  [-5, -38, 42, 30, 100, 78, 26], [38, -38, 44, 30, 116, 84, 26], [-41, 1, 30, 48, 76, 118, 26], [-8, 61, 28, 24, 92, 80, 28],
  [78, 1, 36, 48, 60, 80, 24], [78, -38, 36, 30, 60, 50, 24], [66, 33, 56, 16, 112, 40, 24], [-41, 33, 30, 16, 60, 40, 24], [-41, -38, 30, 30, 60, 50, 24],
  // El norte, y las tiras del este y el oeste por donde va el tren
  [-44, -67.5, 32, 29, 40, 36, 22], [-12, -67.5, 32, 29, 40, 36, 22], [20, -67.5, 32, 29, 80, 72, 24], [52, -67.5, 32, 29, 40, 36, 24], [85, -67.5, 34, 29, 42, 36, 22],
  [-58, -30, 4, 46, 8, 60, 22], [-58, 17, 4, 48, 8, 60, 22], [99, -30, 6, 46, 8, 60, 22], [99, 17, 6, 48, 8, 60, 22]];
const baldosaDe = (x, z) => BALDOSAS.some(([a, b, w, h]) => Math.abs(x - a) <= w / 2 && Math.abs(z - b) <= h / 2), enBaldosa = (x, z, m) => [[-m, -m], [m, -m], [-m, m], [m, m]].every(([a, b]) => baldosaDe(x + a, z + b));
let formas, matas, flores;
/** El mar: una cinta que sigue la orilla, clara en el borde y honda a lo lejos. */
function crearMar(e, clara) {
  const S = [-1.3, 0, 1.2, 3, 6, 11, 20, 45, 110], N = 90, p = [], n = [], c = [], q = [], cerca = new T.Color(mezclar(e.agua, '#4fb8d4', 0.35)), hondo = new T.Color(mezclar(e.agua, '#2f86b8', 0.75)), k = new T.Color();
  for (let i = 0; i <= N; i++) { const x = -130 + i * 310 / N; S.forEach((s, j) => { p.push(x, MAR, orilla3(x) + s); n.push(0, 1, 0); k.lerpColors(cerca, hondo, suave(0, 22, s)); c.push(k.r, k.g, k.b); if (i && j) { const a = i * S.length + j, b = a - S.length; q.push(b - 1, b, a - 1, a - 1, b, a); } }); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(q);
  const m = new T.Mesh(g, material({ hojas: true, agua: { clara, escala: 0.7, ritmo: 0.8 } })); m.receiveShadow = true; return m;
}
/** Espuma que va y viene. */
function crearOlas() {
  const l = document.createElement('canvas'); l.width = 512; l.height = 64; const c = l.getContext('2d'), r = azarCon(31); for (let i = 0; i < 420; i++) { const x = r() * 512, y = 40 - r() ** 2 * 34 + Math.sin(x / 512 * Math.PI * 6) * 6; for (const d of [-512, 0, 512]) { c.fillStyle = `rgba(255,255,255,${0.25 + r() * 0.6})`; c.beginPath(); c.ellipse(x + d, y, 5 + r() * 16, 2 + r() * 4, 0, 0, 7); c.fill(); } }
  const mapa = new T.CanvasTexture(l); mapa.wrapS = T.RepeatWrapping; mapa.colorSpace = T.SRGBColorSpace;
  return [0, 1, 2].map(i => { const p = [], u = [], q = [], N = 236; for (let j = 0; j <= N; j++) { const x = -34 + j * 0.56; for (const s of [-0.45, 0.45]) { p.push(x, 0, orilla3(x) + s); u.push(x / 7 + i * 0.37, s > 0 ? 1 : 0); } if (j) { const a = j * 2; q.push(a - 2, a - 1, a, a, a - 1, a + 1); } } const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setIndex(q); const m = new T.Mesh(g, new T.MeshLambertMaterial({ map: mapa, transparent: true, depthWrite: false, emissive: '#ffffff', emissiveIntensity: 0.12, side: T.DoubleSide })); g.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, v) => (v % 3 === 1 ? 1 : 0)), 3)); m.position.y = MAR + 0.02 + i * 0.006; m.userData.f = i / 3; return m; });
}

export function crearTerreno(e) {
  const g = new T.Group(), r = azarCon(21);
  formas ??= { cerca: BALDOSAS.map(b => plano(...b.slice(0, 6), altura)), lejos: plano(CX, CZ, LW, LF, 152, 110, (x, z) => altura(x, z) - (enBaldosa(x, z, 1.2) ? 1.4 : 0.05)) };
  const suelo = (geo, mapa, trozos) => { const m = new T.Mesh(geo, material({ vertices: false, map: mapa })); m.receiveShadow = true; if (!trozos) { g.add(m); return; } const l = partir(m, 16), b = { mapa, l }; l.forEach(q => { q.userData.lejos = 92; q.userData.baldosa = b; }); g.add(...l); };
  BALDOSAS.forEach(([a, b, w, h, , , k], i) => suelo(formas.cerca[i], pintura(e, a - w / 2, b - h / 2, w, h, pantalla.movil ? Math.round(k * 0.7) : k), true)); suelo(formas.lejos, pintura(e, CX - LW / 2, CZ - LF / 2, LW, LF, pantalla.movil ? 5 : 6));
  const lejos = new Obra(); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.28 + r() * 0.2, d = 104 + r() * 16, s = 13 + r() * 15, q = [r(), r()]; if (Math.sin(a) > 0.2 || Math.cos(a) > 0.75) continue; lejos.pon(G.bola(18), mezclar(e.copas[i % 3], e.hierba, 0.5), { x: CX + Math.cos(a) * d * 1.28, z: CZ - 4 + Math.sin(a) * d, y: -4, sx: s * 1.4, sy: s * (0.55 + q[0] * 0.4), sz: s }, 0); }
  cumbres(lejos, e); g.add(lejos.malla(material(), { da: false, recibe: false }));
  // Río
  const clara = { value: new T.Color(mezclar(e.aguaClara, '#ffffff', 0.45)) }, rp = [], ri = [], nn = [];
  CAUCE.forEach(([x, z], i) => { const a = CAUCE[Math.max(0, i - 1)], b = CAUCE[Math.min(CAUCE.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]), w = ANCHO / 2 + 0.3, nx = (b[1] - a[1]) / l * w, nz = -(b[0] - a[0]) / l * w; rp.push(x + nx, -0.3, z + nz, x - nx, -0.3, z - nz); nn.push(0, 1, 0, 0, 1, 0); if (i && z < orilla3(x) + 0.6) { const q = i * 2; ri.push(q - 2, q, q - 1, q - 1, q, q + 1); } });
  const rg = new T.BufferGeometry(); rg.setAttribute('position', new T.Float32BufferAttribute(rp, 3)); rg.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); rg.setIndex(ri);
  const rio = new T.Mesh(rg, material({ color: mezclar(e.agua, '#4fb8d4', 0.35), vertices: false, hojas: true, agua: { clara, escala: 1 } })); rio.receiveShadow = true; g.add(rio, crearMar(e, clara)); g.userData.olas = crearOlas(); g.add(...g.userData.olas);

  // Plaza empedrada, piedra a piedra
  const o = new Obra(), elip = new T.Shape(); elip.absellipse(0, 0, RX, RZ, 0, Math.PI * 2, false);
  o.pon(G.losa(elip, 0.05, 0.05), '#c9a883', { y: -0.05, rx: -Math.PI / 2, s: 1.015 }, 0); o.pon(G.losa(elip, 0.05, 0.02), '#dccab8', { y: 0.01, rx: -Math.PI / 2, s: 0.985 }, 0);
  const tonos = ['#efe2d2', '#e6d6c5', '#f6d9cc', '#f3e8da', '#ead3c4'];
  for (let f = -9; f <= 9; f++) for (let c = -10; c <= 10; c++) { const x = (c + (f & 1 ? 0.5 : 0)) * 0.76 + (r() - 0.5) * 0.07, z = f * 0.61 + (r() - 0.5) * 0.06; if (!enPlaza(x, z, -0.42) || Math.hypot(x, z - 0.2) < 1.7) continue; const q = tonos[Math.floor(r() * 5)]; o.pon(G.bola(12), e.nieve ? mezclar(q, '#ffffff', 0.4) : q, { x, y: 0.055, z, sx: 0.32 + r() * 0.045, sy: 0.055 + r() * 0.012, sz: 0.25 + r() * 0.03, ry: (r() - 0.5) * 0.4 }, 0.4); }
  // Piedrecitas al borde del camino y rocas en la orilla
  SENDAS.forEach(s => s.p.forEach(([x, z], i) => { const b = s.p[Math.min(s.p.length - 1, i + 1)], a = s.p[Math.max(0, i - 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; for (const d of [-1, 1]) { const u = s.ancho / 2 * (0.8 + r() * 0.3) * d, X = x + (b[1] - a[1]) / l * u + (r() - 0.5) * 0.7, Z = z - (b[0] - a[0]) / l * u + (r() - 0.5) * 0.7; if (enPlaza(X, Z, 0.2) || alRio(X, Z) < 2.6 || Z > 24) continue; o.pon(G.bola(7), mezclar(e.caminoBorde, '#efe6da', r()), { x: X, z: Z, y: 0.01, sx: 0.05 + r() * 0.07, sy: 0.035, sz: 0.05 + r() * 0.05 }); } }));
  CAUCE.forEach(([x, z], i) => { if (i % 2 || r() < 0.3 || z > 30 || Math.abs(z - P.z) < 2 || Math.abs(z - Q.z) < 1.6) return; const l = r() > 0.5 ? 1 : -1; roca(o, x + l * (ANCHO / 2 + 0.05), z, 0.14 + r() * 0.16, e, r, -0.22); });
  // Puente de tablas
  o.en({ x: P.x, z: P.z }, () => { const L = PUENTE.ancho, h = x => arcoPuente(x + P.x), w = PUENTE.alto; for (let i = 0; i < 24; i++) { const x = -L / 2 + 0.15 + i * (L - 0.3) / 23; o.pon(G.caja(0.27, 0.1, w, 0.03), i % 3 ? '#c99b72' : '#d8ad84', { x, y: h(x), rz: Math.atan2(h(x + 0.05) - h(x - 0.05), 0.1) }); } for (const l of [-1, 1]) for (let i = 0; i < 6; i++) { const x = -L / 2 + 0.3 + i * (L - 0.6) / 5, y = h(x); o.pon(G.caja(0.16, 0.95, 0.16, 0.05), '#a97c5b', { x, y: y + 0.35, z: l * w / 2 }); o.pon(G.bola(8), '#e3bd93', { x, y: y + 0.86, z: l * w / 2, s: 0.11 }); if (i < 5) { const x2 = x + (L - 0.6) / 5, yb = h(x2), q = Math.hypot(x2 - x, yb - y); for (const a of [0.38, 0.68]) o.pon(G.caja(1, 0.09, 0.08, 0.03), '#c99b72', { x: (x + x2) / 2, y: (y + yb) / 2 + a, z: l * w / 2, rz: Math.atan2(yb - y, x2 - x), sx: q }); } } });
  // Muelle
  o.en({ x: Q.x, z: Q.z }, () => { const L = MUELLE.ancho, w = MUELLE.alto; for (let i = 0; i < 13; i++) o.pon(G.caja(L / 13 - 0.03, 0.08, w, 0.025), i % 3 ? '#c99b72' : '#d8ad84', { x: -L / 2 + (i + 0.5) * L / 13, y: 0.05 }); for (const l of [-1, 1]) for (const x of [-0.2, 0.9, L / 2 - 0.1]) { o.pon(G.tubo(0.09, 0.1, 1.5, 9), '#a97c5b', { x, y: -0.3, z: l * w / 2 }, 0.4); o.pon(G.aro(0.1, 0.025, 12), '#efe0c2', { x, y: 0.3, z: l * w / 2, rx: Math.PI / 2 }); } });
  valla(o); const piedra = material({ calado: true }); g.add(...partir(o.malla(piedra)), ...tapia(e, piedra, x => orilla3(x) + 0.6));

  // Lago
  { const f = new T.Shape(); for (let i = 0; i <= 80; i++) { const a = i / 80 * Math.PI * 2, ux = Math.cos(a) * LAGO.rx, uy = Math.sin(a) * LAGO.ry, q = 1.05 / medidaLago(LAGO.x + ux, LAGO.y + uy); f[i ? 'lineTo' : 'moveTo'](ux * q, -uy * q); } const m = new T.Mesh(new T.ShapeGeometry(f, 4).rotateX(-Math.PI / 2), material({ color: mezclar(e.agua, '#3f9cc4', 0.5), vertices: false, hojas: true, agua: { clara, escala: 0.8, ritmo: 0.7 } })); m.position.set(LAGO.x - 24, -0.3, LAGO.y - 21); m.receiveShadow = true; g.add(m); }
  // Bajíos: el agua clara que rodea la isla
  { const p = [], c = [], q = [], k = new T.Color(mezclar(e.agua, '#9fe6dc', 0.75)), R = [[0.9, 0.95], [1.1, 0.75], [1.45, 0]]; for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, ux = Math.cos(a) * ISLA.rx, uy = Math.sin(a) * ISLA.ry, f = 1 / medidaIsla(ISLA.x + ux, ISLA.y + uy); R.forEach(([m, o], j) => { p.push(ISLA.x - 24 + ux * f * m, MAR + 0.015, ISLA.y - 21 + uy * f * m); c.push(k.r, k.g, k.b, o); if (i && j) { const v = i * 3 + j; q.push(v - 1, v - 3, v - 4, v - 1, v, v - 3); } }); } const b = new T.BufferGeometry(); b.setAttribute('position', new T.Float32BufferAttribute(p, 3)); b.setAttribute('color', new T.Float32BufferAttribute(c, 4)); b.setAttribute('normal', new T.Float32BufferAttribute(p.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3)); b.setIndex(q); const m = new T.Mesh(b, new T.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide })); g.add(m); }
  // Matas de hierba y flores, por trozos: así solo se dibuja lo que se ve
  const hondo = (x, z) => x > 35.5 && x < 59 && z > -22;
  if (!matas) {
    const q = azarCon(5); matas = []; flores = [];
    for (let i = 0; i < 30000 && matas.length < 9500; i++) { const x = -27 + q() * 66, z = -23 + q() * 49; if (ruido(x * 0.6, z * 0.6) + q() * 0.5 < 0.62 || !libreDeTodo(x, z, 0.06) || z > bordeArena(x) - 0.3) continue; matas.push([x, altura(x, z) - 0.01, z, q() * 6, 0.65 + q() * 0.75, q(), q()]); }
    const mata = (x, z, s) => matas.push([x, altura(x, z) - 0.01, z, q() * 6, s, q(), q()]);
    for (let i = 0, n = 0; i < 12000 && n < 3000; i++) { const x = 38 + q() * 20.5, z = -21 + q() * 43.5; if (ruido(x * 0.6, z * 0.6) + q() * 0.5 < 0.58 || !libreDeTodo(x, z, 0.06)) continue; mata(x, z, 0.8 + q() * 0.9); n++; }
    for (let i = 0; i < 520; i++) { const a = -23 + Math.floor(q() * 52) * 0.82, x = a + (q() - 0.5) * 0.5, z = bordeArena(a) + 0.2 + ruido(a, 8) * 2.2 + (q() - 0.5) * 0.5; if (alRio(x, z) < 2.4 || Math.abs(x) < 1.8) continue; mata(x, z, 1.5 + q()); }   // barrón de las dunas
    for (let i = 0; i < 9000 && flores.length < 620; i++) { const x = -23.5 + q() * 59, z = -20 + q() * 42.5; if (ruido(x * 0.45 + 9, z * 0.45) < 0.52 || !libreDeTodo(x, z, 0.12)) continue; flores.push([x, z, q()]); }
    // Las zonas de fuera: el prado, lleno de flores; el lago, con hierba alta; el olivar, más seco
    const w = azarCon(613), sobra = (x, z) => !sueloZona(x + 24, z + 21) || Math.hypot(x + 38.1, (z + 28.1) * 1.3) < 3.7 || !libreDeTodo(x, z, 0.1) || [LAVANDA, TRIGAL].some(q => x + 24 > q.x - 0.4 && x + 24 < q.x + q.ancho + 0.4 && z + 21 > q.y - 0.4 && z + 21 < q.y + q.alto + 0.4) || Math.abs(x + 24 - PETANCA.x) < 3.3 && Math.abs(z + 21 - PETANCA.y) < 1.5 || Math.hypot(x + 24 - TEATRO.x, z + 21 - TEATRO.y) < TEATRO.r + 0.4 || Math.abs(x + 24 - MOSAICO.x) < 3.4 && Math.abs(z + 21 - MOSAICO.y) < 2.8 || x < -23 && VINAS.hileras.some(y => Math.abs(z + 21 - y) < 0.5) && x + 24 > VINAS.x || x > 58 && Math.abs(x + 24 - CANTERA.x) < 7 && z > -22 && z + 21 < 11.5;
    for (const [n, nf, x0, z0, an, al, f] of [[2600, 380, -21.4, -48.4, 37.6, 27, 0.5], [1900, 190, 21, -48.4, 35, 27, 0.55], [1100, 70, -51.6, -15.4, 28, 33, 0.62], [1700, 240, 59.4, -48.4, 34, 26.4, 0.5], [900, 150, 59.4, -19.4, 34, 41, 0.66], [600, 90, -51.6, 19.2, 28, 11, 0.6]]) {
      for (let i = 0, k = 0; i < n * 5 && k < n; i++) { const x = x0 + w() * an, z = z0 + w() * al; if (ruido(x * 0.6, z * 0.6) + w() * 0.5 < f || sobra(x, z)) continue; matas.push([x, -0.01, z, w() * 6, 0.7 + w() * 0.8, w(), w()]); k++; }
      for (let i = 0, k = 0; i < nf * 6 && k < nf; i++) { const x = x0 + w() * an, z = z0 + w() * al; if (ruido(x * 0.4 + 9, z * 0.4) < 0.5 || sobra(x, z)) continue; flores.push([x, z, w()]); k++; }
    }
    const v = azarCon(619); for (let i = 0, k = 0; i < 4500 && k < 900; i++) { const x = -51.6 + v() * 27, z = -48.4 + v() * 32; if (ruido(x * 0.6, z * 0.6) + v() * 0.5 < 0.55 || sobra(x, z)) continue; matas.push([x, -0.01, z, v() * 6, 0.7 + v() * 0.7, v(), v()]); k++; }
    for (let i = 0, k = 0; i < 1500 && k < 150; i++) { const x = -51.6 + v() * 27, z = -48.4 + v() * 32; if (ruido(x * 0.4 + 9, z * 0.4) < 0.48 || sobra(x, z)) continue; flores.push([x, z, v()]); k++; }
    // Las franjas que antes separaban una zona de otra: hierba y flores, para que no se note la costura
    { const c = azarCon(823); for (let i = 0, k = 0, f = 0; i < 40000 && k < 1500; i++) { const x = -51.6 + c() * 144.4, z = -48.4 + c() * 88; if (x > -24.2 && x < 58 && z > -19.8 && z < 22.6 || sueloZona(x + 24, z + 21) || z > 38 || !tierra(x + 24, z + 21) || z > bordeArena(x) - 0.3 || ruido(x * 0.6, z * 0.6) + c() * 0.5 < 0.55 || !libreDeTodo(x, z, 0.1)) continue; matas.push([x, -0.01, z, c() * 6, 0.7 + c() * 0.8, c(), c()]); k++; if (k % 7 === 0 && f < 200) { flores.push([x + 0.4, z, c()]); f++; } } }
    { const c = azarCon(827), z0 = -77, franja = (n, nf, X, Z, an, al, f) => { for (let i = 0, k = 0; i < n * 6 && k < n; i++) { const x = X + c() * an, z = Z + c() * al; if (ruido(x * 0.6, z * 0.6) + c() * 0.5 < f || !libreDeTodo(x, z, 0.1)) continue; matas.push([x, -0.01, z, c() * 6, 0.7 + c() * 0.8, c(), c()]); k++; } for (let i = 0, k = 0; i < nf * 6 && k < nf; i++) { const x = X + c() * an, z = Z + c() * al; if (ruido(x * 0.4 + 9, z * 0.4) < 0.5 || !libreDeTodo(x, z, 0.1)) continue; flores.push([x, z, c()]); k++; } };
      franja(2700, 420, -58, z0, 73, 28, 0.52); franja(1300, 120, 20, z0, 38, 28, 0.55); franja(900, 90, 59, z0, 40, 28, 0.66); franja(260, 30, -58, -48, 5.4, 82, 0.55); franja(260, 30, 93.6, -48, 6, 82, 0.6); }
    for (let i = 0; i < 260; i++) { const a = w() * 6.28, q = Math.sqrt(w()) * 0.55; matas.push([ISLA.x - 24 + Math.cos(a) * ISLA.rx * q, -0.01, ISLA.y - 21 + Math.sin(a) * ISLA.ry * q, w() * 6, 0.9 + w(), w(), w()]); }
  }
  const mata = new Obra(); for (let i = 0; i < 5; i++) { const a = i * 1.26, q = 0.05, h = 0.17 + (i % 3) * 0.05, x = Math.cos(a) * q, z = Math.sin(a) * q; mata.p.push(x - 0.022, 0, z, x + 0.022, 0, z, x * 2.4, h, z * 2.4); mata.n.push(0, 1, 0, 0, 1, 0, 0, 1, 0); mata.c.push(0.84, 0.88, 0.8, 0.84, 0.88, 0.8, 1.06, 1.06, 0.98); mata.i.push(i * 3, i * 3 + 1, i * 3 + 2); }
  const gm = mata.geometria(), mm = material({ hojas: true, viento: 0.12 }), M = new T.Object3D(), col = new T.Color(); g.userData.hierba = []; g.userData.flores = [];
  for (const grupo of trocear(matas, m => [m[0], m[2]])) { const im = new T.InstancedMesh(gm, mm, grupo.length); grupo.forEach((m, i) => { M.position.set(m[0], m[1], m[2]); M.rotation.y = m[3]; M.scale.setScalar(m[4]); M.updateMatrix(); im.setMatrixAt(i, M.matrix); im.setColorAt(i, col.set(m[0] > 58.5 && m[2] < -51 ? mezclar(e.nieve ? '#e6e8ea' : '#a3ad92', e.hierba, m[5] * 0.6) : m[2] < -51 ? mezclar(e.hierba, m[5] > 0.45 ? e.hierbaClara : e.hierbaOscura, m[6] * 0.8) : m[0] > 58.5 && m[2] < -20 ? mezclar(e.nieve ? '#ece6d8' : '#e0c97c', e.hierba, m[5] * 0.6) : m[0] > 58.5 && m[2] < 23.5 ? mezclar(e.nieve ? '#e6e8ea' : '#a9b59a', e.hierba, m[5] * 0.6) : m[0] < -24.5 && m[2] < 31 && m[2] > -16.5 ? mezclar(e.nieve ? '#e4e0d4' : '#cfc58a', e.hierba, m[5] * 0.7) : m[2] > bordeArena(m[0]) ? mezclar('#c9c48a', '#9fb57c', m[5]) : hondo(m[0], m[2]) ? mezclar(e.hierbaOscura, e.nieve ? '#dfe9e4' : '#4d8a6c', m[6]) : mezclar(e.hierba, m[5] > 0.45 ? e.hierbaClara : e.hierbaOscura, m[6] * 0.8))); }); im.receiveShadow = true; im.computeBoundingSphere(); im.userData.todas = grupo.length; im.userData.sitios = grupo; im.userData.lejos = 46; g.add(im); g.userData.hierba.push(im); }
  const mf = material({ hojas: true, viento: 0.08 }); for (const grupo of trocear(e.nieve ? flores.filter((_, i) => i % 8 === 0) : flores, f => f)) { const f = new Obra(), ini = [0]; grupo.forEach(([x, z, q]) => { flor(f, x, 0, z, e.flores[Math.floor(q * e.flores.length)], e, r); ini.push(f.p.length / 3); }); const m = f.malla(mf, { da: false }); m.userData.flores = { sitios: grupo, ini }; g.userData.flores.push(m); m.geometry.computeBoundingSphere(); m.userData.lejos = 40; g.add(m); }
  return g;
}
/** Quita la hierba y las flores donde diga tapa(x, z), y las devuelve donde ya no. */
export function segar(g, tapa) {
  const M = new T.Matrix4(), O = new T.Object3D(); for (const im of g.userData.hierba) { let cambia = false; const s = im.userData.segada ??= new Set(); im.userData.sitios.forEach((m, i) => { const t = tapa(m[0], m[2]); if (t === s.has(i)) return; cambia = true; if (t) { s.add(i); im.setMatrixAt(i, M.makeScale(0, 0, 0)); } else { s.delete(i); O.position.set(m[0], m[1], m[2]); O.rotation.y = m[3]; O.scale.setScalar(m[4]); O.updateMatrix(); im.setMatrixAt(i, O.matrix); } }); if (cambia) im.instanceMatrix.needsUpdate = true; }
  for (const m of g.userData.flores) { const { sitios, ini } = m.userData.flores, s = m.userData.segada ??= new Set(), p = m.geometry.attributes.position; let cambia = false; sitios.forEach(([x, z], i) => { const t = tapa(x, z); if (t === s.has(i)) return; cambia = true; t ? s.add(i) : s.delete(i); for (let v = ini[i]; v < ini[i + 1]; v++) p.setY(v, p.getY(v) + (t ? -9 : 9)); }); if (cambia) p.needsUpdate = true; }
}
/** Reparte una lista de cosas en cuadros del mapa. */
export function trocear(lista, donde, lado = 13) { const m = new Map(); for (const o of lista) { const [x, z] = donde(o), k = `${Math.floor(x / lado)},${Math.floor(z / lado)}`; if (!m.has(k)) m.set(k, []); m.get(k).push(o); } return [...m.values()]; }
export const roca = (o, x, z, s, e, r, y = 0) => { for (let i = 0; i < 3; i++) o.pon(new T.IcosahedronGeometry(1, 1), mezclar('#cbc3c4', e.nieve ? '#ffffff' : '#a9b59a', r() * 0.4), { x: x + (i - 1) * s * 0.7, y: y + s * 0.2, z: z + (r() - 0.5) * s, sx: s * (0.7 + r() * 0.3), sy: s * (0.45 + r() * 0.35), sz: s * 0.7, ry: r() * 6, rz: r() * 0.4 }, 0.35); };
export function flor(f, x, y, z, color, e, r, s = 1) {
  const h = (0.17 + r() * 0.12) * s, a0 = r() * 6; f.pon(G.tubo(0.009, 0.012, 1, 4, true), '#7fb06f', { x, y: y + h / 2, z, sy: h }); f.hoja(x + 0.03, y + h * 0.35, z, 0.3, 1, 0, 0.055 * s, '#8cc27a', a0);
  f.en({ x, y: y + h, z, rx: 0.45, s }, () => corola(f, color, a0));
}
/** Los pétalos de una flor, vista desde arriba. */
export function corola(f, color, a0 = 0) { for (let i = 0; i < 5; i++) { const a = a0 + i * 1.2566; f.pon(G.disco(7), color, { x: Math.cos(a) * 0.044, z: Math.sin(a) * 0.044, y: 0.004 * (i % 2), s: 0.037 }, 0); } f.pon(G.bola(6), ['#ffe08a', '#ffd766'].includes(color) ? '#f2a65a' : '#ffd76a', { y: 0.008, sx: 0.024, sy: 0.018, sz: 0.024 }, 0); }
function valla(o) { // la entrada queda arriba, en el centro
  const m = '#f3e4cc', { x: X, z: Z, ancho: W, fondo: D } = H;
  const tramo = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), n = Math.round(L / 0.5), ry = -Math.atan2(z1 - z0, x1 - x0); o.en({ x: x0, z: z0, ry }, () => { for (let i = 0; i <= n; i++) o.pon(G.caja(0.13, 0.72, 0.07, 0.035), m, { x: i * L / n, y: 0.36 }); for (const y of [0.24, 0.5]) o.pon(G.caja(1, 0.09, 0.05, 0.02), '#e4d0b2', { x: L / 2, y, z: -0.05, sx: L }); }); };
  tramo(X, Z, X + 4, Z); tramo(X + 6, Z, X + W, Z); tramo(X, Z + D, X + W, Z + D); tramo(X, Z, X, Z + D); tramo(X + W, Z, X + W, Z + D);
}
