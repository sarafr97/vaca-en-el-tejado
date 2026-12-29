// Dónde se puede construir por libre: mira el suelo casilla a casilla y deja en paz caminos, agua, edificios, sitios de la gente y árboles en pie.
import { CASILLA as C } from '../config.js';
import { EDIFICIOS, LLEGADA, orilla } from '../datos/mapa.js';
import { FAROLAS_ZONA, FUENTES, LAVANDA, LINDE, PARQUE, TRIGAL, AMARRES } from '../datos/zonas.js';
import { FIESTAS, MONTONES } from '../datos/fiestas.js';
import { LUGARES, TESOROS } from '../datos/sucesos.js';
import { VECINOS } from '../datos/vecinos.js';
import { PARCELAS, FIJAS } from '../datos/construir.js';
import { enAnden, enVia } from '../datos/tren.js';
import { juego } from '../nucleo/estado.js';
import { PUNTOS_METEORITO } from '../nucleo/sucesos.js';
import { baja, medidas, partes, permiso } from '../nucleo/obras.js';
import { altura } from '../tres/terreno.js';
import { alcanzables, bloquear, PUEBLO } from './rutas.js';
import { enCamino, enGranja, enHuerta, enPlaza, enRio, enSolarPueblo } from './zonas.js';

/** Lo que ocupa en el suelo cada cosa, si no es lo normal. */
const HUELLA = { maceta: 0.6, seta: 0.5, setas: 0.5, barcaArena: 2.1, barca: 2.1, sombrilla: 1.2, balas: 1.3 };
/** Sitios donde se pone alguien o pasa algo: [x, y, radio], en casillas. */
let sitios; const reservados = () => sitios ??= (() => {
  const l = [[LLEGADA.x, LLEGADA.y, 1.5]], mira = (q, r) => { if (!q || typeof q !== 'object') return; if (Array.isArray(q) && typeof q[0] === 'number') { if (typeof q[1] === 'number') l.push([q[0], q[1], r]); return; } for (const v of Object.values(q)) mira(v, r); };
  const { ruta } = LUGARES.patitos; ruta.slice(1).forEach(([x, y], i) => { const [a, b] = ruta[i], n = Math.ceil(Math.hypot(x - a, y - b)); for (let k = 0; k <= n; k++) l.push([a + (x - a) * k / n, b + (y - b) * k / n, 0.9]); });
  mira(LUGARES, 1.3); mira(TESOROS, 1.1); mira(PUNTOS_METEORITO, 1.1); mira(MONTONES, 1); mira(FUENTES, 1.6); mira(FAROLAS_ZONA, 0.8); for (const a of Object.values(AMARRES)) if (Number.isFinite(a?.x)) l.push([a.x, a.y, 2]);
  for (const f of Object.values(FIESTAS)) { mira([f.gente, f.genteSi], 1); mira([f.sitio, f.sitioSi], 4); mira([f.puesto, f.puestoSi], 2.4); mira([f.juego, f.juegoSi], 1.8); }
  for (const V of Object.values(VECINOS)) for (const r of [...V.rutina, ...(V.rutinaSi?.rutina || [])]) if (typeof r[1] === 'number') l.push([r[1], r[2], 1.2]); return l;
})();
/** Por dónde tiene que poder pasar la gente: donde se pone cada vecino. */
export const pasosDeGente = () => Object.values(VECINOS).flatMap(V => [...V.rutina, ...(V.rutinaSi?.rutina || [])]).filter(r => typeof r[1] === 'number').map(r => [r[1] * C, r[2] * C]);
const enRect = (x, y, q, m) => x > q.x - m && x < q.x + q.ancho + m && y > q.y - m && y < q.y + q.alto + m;

/** Mira todas las casillas de una obra y lo deja apuntado en permiso (nucleo/obras.js). Se hace al abrirla: mientras se construye no cambia nada alrededor. */
export function mirarClaro(e, id) {
  id = baja(id); const P = PARCELAS[id], { ancho: w, fondo: f } = P, N = new Uint8Array(w * f), otros = Object.keys(juego.partida.solares).filter(k => k !== id), ajenas = new Set(), bordes = new Set(), X = Math.floor(P.x), Y = Math.floor(P.y);
  for (const k of otros) { const Q = PARCELAS[k], o = juego.partida.obras[k], a = Math.floor(Q.x) - X, b = Math.floor(Q.y) - Y; for (const q of [o.suelo, o.techo, o.alta.suelo]) for (const c in q) { const [x, y] = partes(c); ajenas.add(`${x + a},${y + b}`); } for (const c in o.muro) { const [d, x, y] = partes(c); bordes.add(`${d},${x + a},${y + b}`); } for (const m of o.muebles) { const [mw, mf] = medidas(m); for (let i = 0; i < mw; i++) for (let j = 0; j < mf; j++) ajenas.add(`${m.x + i + a},${m.y + j + b}`); } }
  // Árboles, arbustos y rocas no estorban: se quitan solos al construir encima. Para mirar el sitio se apartan un momento del mapa de choques
  const copia = PUEBLO.ocupado.slice(), r = e.recursos, quitables = new Set(); for (const o of [...r.cosas, ...r.matas]) if (!o.lugar && o.tipo !== 'corcho') { quitables.add(o.clave); if (o.tipo === 'arbol' || o.tipo === 'mata') r.bloquearTronco(o, 0); else bloquear(o.x - 16, o.y - 16, 32, 24, 0, PUEBLO); }
  const llega = alcanzables(e.jug.x, e.jug.y); PUEBLO.ocupado.set(copia);
  const cerca = (x, y, m) => x > P.x - m && x < P.x + w + m && y > P.y - m && y < P.y + f + m, l = reservados().filter(q => cerca(q[0], q[1], 5)), usos = e.exteriores.filter(i => i.zona && !i.persona && cerca(i.x / C, i.y / C, 5));
  const cosas = e.cosas.map(c => ({ ...c, a: c.x + 24, b: c.z + 21 })).filter(c => cerca(c.a, c.b, 3) && !quitables.has(c.clave));
  const mira = (x, y) => {
    const a = P.x + x + 0.5, b = P.y + y + 0.5, px = a * C, py = b * C; if (ajenas.has(`${x},${y}`) || a < LINDE.x0 + 0.6 || a > LINDE.x1 - 0.6 || b < LINDE.y0 + 0.6) return 0; const libres = [[-8, -8], [8, -8], [-8, 8], [8, 8]].filter(([i, j]) => llega(px + i, py + j)).length; if (!libres) return 0;
    if (enVia(a, b, 1.6) || enAnden(a, b, 0.6) || enCamino(px, py, 11) || enPlaza(px, py, 16) || enHuerta(px, py, 28) || enGranja(px, py, 22) || enRio(px, py, 24) || enSolarPueblo(px, py, 26) || b < 60 && b > orilla(a) - 1.4 || Math.abs(altura(a - 24, b - 21)) > 0.05) return 0;
    if (FIJAS.some(k => { const Q = PARCELAS[k]; return a > Q.x - 0.8 && a < Q.x + Q.ancho + 0.8 && b > Q.y - 0.8 && b < Q.y + Q.fondo + 0.8 || Math.hypot(a - Q.cartel[0], b - Q.cartel[1] - 0.4) < 1.3; }) || e.zonas.ocupa(a, b, 0.7, 37) || enRect(a, b, TRIGAL, 0.6) || enRect(a, b, LAVANDA, 0.6) || Math.abs(a - PARQUE.x) < PARQUE.ancho / 2 + 0.8 && b > PARQUE.y - 2.4 && b < PARQUE.y + PARQUE.alto + 0.8) return 0;
    if (l.some(q => Math.hypot(q[0] - a, q[1] - b) < q[2])) return 0;
    if (usos.some(i => { const [ux, uy, uw, uh] = i.zona; return px > ux - 18 && px < ux + uw + 18 && py > uy - 18 && py < uy + uh + 46; })) return 0;
    let n = 2; for (const c of cosas) { const d = Math.hypot(c.a - a, c.b - b); if (d < (HUELLA[c.tipo] ?? 0.85)) return 0; if (c.tipo === 'alcornoque' && d < 2.1) n = 1; }
    if (libres < 4) return 0; // choca con algo fijo
    if (EDIFICIOS.some(q => Math.abs(a - q.x) < q.ancho / 2 + 1.1 && b > q.y - q.fondo - 1.1 && b < q.y + 1.2)) n = 1; return n;
  };
  for (let y = 0; y < f; y++) for (let x = 0; x < w; x++) N[y * w + x] = mira(x, y);
  // Lo que ya es de esta obra se puede tocar siempre
  const o = juego.partida.obras[id]; for (const q of [o.suelo, o.techo, o.alta.suelo]) for (const k in q) { const [x, y] = partes(k); N[y * w + x] = 2; }
  permiso.id = id; permiso.nivel = (x, y) => (x < 0 || y < 0 || x >= w || y >= f ? 0 : N[y * w + x]); permiso.ajeno = k => bordes.has(k); return N;
}
export function olvidarClaro() { permiso.id = null; permiso.nivel = () => 2; permiso.ajeno = () => false; }
