// Obras sueltas: construir en cualquier claro del mapa, no solo en las parcelas de cuerda.
// Cada una es una parcela más ("s1", "s2"...) que se hace grande al construir y se ajusta a lo que queda puesto al acabar. Van en partida.solares.
// Todas comparten la misma cuadrícula (acaban en .25), así que dos obras vecinas casan.
import { PARCELAS, PLANOS, MUROS, FIJAS } from '../datos/construir.js';
import { juego } from './estado.js';
import { baja, medidas, obraNueva, partes, permiso, vacia } from './obras.js';

export const MAX_SOLARES = 40, VENTANA = [13, 10], TOPE = [32, 26];
export const esSuelto = id => !!PARCELAS[baja(id)]?.libre;
/** Pone en la lista de parcelas las obras sueltas de esta partida, y quita las de la anterior. */
export function registrar(p = juego.partida) { for (const k of Object.keys(PARCELAS)) if (!FIJAS.includes(k)) delete PARCELAS[k]; if (p) Object.assign(PARCELAS, p.solares); }
export const ficha = (n, x, y, ancho, fondo) => ({ nombre: `Solar ${n}`, libre: true, n, x, y, ancho, fondo, cartel: [x + ancho / 2, y + fondo + 0.5], plano: null });

/** Rectángulo que ocupa lo construido, en casillas de la obra: [x0, y0, x1, y1], o null si no hay nada. */
export function ocupado(id) {
  const o = juego.partida.obras[id], P = PARCELAS[id]; let r = null; const mete = (a, b, c, d) => { r = r ? [Math.min(r[0], a), Math.min(r[1], b), Math.max(r[2], c), Math.max(r[3], d)] : [a, b, c, d]; };
  for (const q of [o, o.alta]) { for (const c of ['suelo', 'techo']) for (const k in q[c]) { const [x, y] = partes(k); mete(x, y, x + 1, y + 1); } for (const k in q.muro) { const [d, x, y] = partes(k); d === 'h' ? mete(x, y, x + 1, y) : mete(x, y, x, y + 1); } for (const m of q.muebles) { const [w, f] = medidas(m); mete(m.x, m.y, m.x + w, m.y + f); } }
  if (o.plano && P.plano) { const L = PLANOS[o.plano], [a, b] = P.plano; mete(a, b, a + L.w, b + L.h); } return r;
}
/** Cambia el rectángulo de una obra sin mover nada de sitio. r: en casillas de la obra. */
function encuadrar(id, [x0, y0, x1, y1]) {
  const P = PARCELAS[id], o = juego.partida.obras[id]; if (x0 || y0) for (const q of [o, o.alta]) {
    for (const c of ['suelo', 'techo']) q[c] = Object.fromEntries(Object.entries(q[c]).map(([k, v]) => { const [x, y] = partes(k); return [`${x - x0},${y - y0}`, v]; }));
    q.muro = Object.fromEntries(Object.entries(q.muro).map(([k, v]) => { const [d, x, y] = partes(k); return [`${d},${x - x0},${y - y0}`, v]; })); for (const m of q.muebles) { m.x -= x0; m.y -= y0; }
  }
  if (P.plano) P.plano = [P.plano[0] - x0, P.plano[1] - y0]; P.x += x0; P.y += y0; P.ancho = x1 - x0; P.fondo = y1 - y0;
}
/** Ventana de trabajo alrededor de un punto del mapa (en casillas), en casillas de la obra. */
const ventana = (P, cx, cy) => { const a = Math.round(cx - P.x - VENTANA[0] / 2), b = Math.round(cy - P.y - VENTANA[1] / 2); return [a, b, a + VENTANA[0], b + VENTANA[1]]; };
const unir = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
/** Obra suelta que hay junto a un punto y que aún puede crecer hasta él. */
export function cercana(cx, cy, margen = 1.6) {
  let mejor = null, d = margen; for (const id of Object.keys(juego.partida.solares)) {
    const P = PARCELAS[id], x = cx - P.x, y = cy - P.y, r = ocupado(id); if (!r || x < r[0] - margen || y < r[1] - margen || x > r[2] + margen || y > r[3] + margen) continue; const u = unir(r, ventana(P, cx, cy)); if (u[2] - u[0] > TOPE[0] || u[3] - u[1] > TOPE[1]) continue;
    const o = juego.partida.obras[id], lejos = (a, b, c, e) => { const q = Math.hypot(Math.max(a - x, x - c, 0), Math.max(b - y, y - e, 0)); if (q < d) { d = q; mejor = id; } };
    for (const c of ['suelo', 'techo']) for (const k in o[c]) { const [a, b] = partes(k); lejos(a, b, a + 1, b + 1); } for (const k in o.muro) { const [t, a, b] = partes(k); t === 'h' ? lejos(a, b, a + 1, b) : lejos(a, b, a, b + 1); } for (const m of o.muebles) { const [w, f] = medidas(m); lejos(m.x, m.y, m.x + w, m.y + f); } if (o.plano) lejos(...r);
  } return mejor;
}
/** Abre una obra en un punto del mapa: la que haya al lado o una nueva. Devuelve su nombre, o null si ya hay demasiadas. */
export function abrir(cx, cy) {
  const p = juego.partida; let id = cercana(cx, cy);
  if (!id) { if (Object.keys(p.solares).length >= MAX_SOLARES) return null; let n = 1; while (p.solares[`s${n}`]) n++; id = `s${n}`; const x = Math.round(cx - VENTANA[0] / 2) + 0.25, y = Math.round(cy - VENTANA[1] / 2) + 0.25; p.solares[id] = PARCELAS[id] = ficha(n, x, y, ...VENTANA); p.obras[id] = obraNueva(); PARCELAS[id].cartel = [cx, cy]; return id; }
  return ampliar(id, cx, cy);
}
/** Hace sitio en una obra que ya existe, alrededor de un punto. */
export function ampliar(id, cx, cy) { const v = ventana(PARCELAS[id], cx, cy), r = ocupado(id); const u = r ? unir(r, v) : v; encuadrar(id, r && (u[2] - u[0] > TOPE[0] || u[3] - u[1] > TOPE[1]) ? r : u); return id; }
/** ¿Vive alguien en ella? */
const habitada = id => juego.partida.crece.inquilina?.parcela === id || juego.partida.personajes.some(q => q.casa === id);
/** Al acabar: se queda con lo justo, o desaparece si no hay nada. Devuelve si sigue existiendo. */
export function cerrar(id) {
  const p = juego.partida, o = p.obras[id], r = ocupado(id); if (vacia(o) && !o.plano) { if (habitada(id)) return true; delete p.obras[id]; delete p.solares[id]; delete p.casas[id]; delete PARCELAS[id]; return false; }
  if (r) encuadrar(id, [r[0], r[1], Math.max(r[2], r[0] + 1), Math.max(r[3], r[1] + 1)]); return true;
}
/** Dónde cabe un plano entero, lo más cerca posible de un punto de la obra. Devuelve [x, y] o null. */
export function sitioPlano(id, p, [cx, cy]) {
  const P = PARCELAS[id], L = PLANOS[p], o = juego.partida.obras[id]; let mejor = null, d = 1e9; const celdas = [...new Set([L, L.alta].filter(Boolean).flatMap(q => [...Object.keys(q.suelo), ...Object.keys(q.techo)]))].map(partes), nivel = L.cerca ? 0 : 1, muros = Object.keys(L.muro).map(partes);
  if (L.cerca) { celdas.length = 0; for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) celdas.push([x, y]); }
  for (let y = 0; y <= P.fondo - L.h; y++) for (let x = 0; x <= P.ancho - L.w; x++) { const q = Math.hypot(x + L.w / 2 - cx, y + L.h / 2 - cy); if (q >= d) continue;
    if (celdas.every(([a, b]) => { const k = `${a + x},${b + y}`; return permiso.nivel(a + x, b + y) > nivel && !o.suelo[k] && !o.techo[k] && !o.alta.suelo[k]; }) && muros.every(([t, a, b]) => { const k = `${t},${a + x},${b + y}`; return !o.muro[k] && !permiso.ajeno(k); }) && !o.muebles.some(m => { const [w, f] = medidas(m); return m.x < x + L.w && m.x + w > x && m.y < y + L.h && m.y + f > y; })) { d = q; mejor = [x, y]; } }
  return mejor;
}
/** ¿Hay algo construido en este punto del mapa? En casillas. Los muebles y las vallas también cuentan. */
export function cubre(id, cx, cy, m = 0) {
  const P = PARCELAS[id], o = juego.partida.obras[id], x = cx - P.x, y = cy - P.y; if (!o || x < -m || y < -m || x > P.ancho + m || y > P.fondo + m) return false;
  if (!m) { const k = `${Math.floor(x)},${Math.floor(y)}`; return !!(o.suelo[k] || o.techo[k] || o.alta.suelo[k]); }
  for (let a = Math.floor(x - m); a <= Math.floor(x + m); a++) for (let b = Math.floor(y - m); b <= Math.floor(y + m); b++) { const k = `${a},${b}`; if (o.suelo[k] || o.techo[k] || o.alta.suelo[k] || o.muro[`h,${k}`] || o.muro[`v,${k}`]) return true; }
  return o.muebles.some(q => { const [w, f] = medidas(q); return x > q.x - m && x < q.x + w + m && y > q.y - m && y < q.y + f + m; });
}
export const hayObra = (cx, cy, m = 0) => !!juego.partida && Object.keys(juego.partida.solares).some(id => cubre(id, cx, cy, m));
/** ¿Estorba algo con copa en este punto? Lo que va a ras de suelo molesta solo al pie; las paredes altas y los tejados, en toda la copa. */
export function estorba(cx, cy, copa) {
  for (const id of Object.keys(juego.partida.solares)) {
    const P = PARCELAS[id], o = juego.partida.obras[id], x = cx - P.x, y = cy - P.y; if (!o || x < -copa || y < -copa || x > P.ancho + copa || y > P.fondo + copa) continue;
    const toca = (a, b, c, d, m) => Math.hypot(Math.max(a - x, x - c, 0), Math.max(b - y, y - d, 0)) < m;
    for (let a = Math.floor(x - copa); a <= Math.floor(x + copa) + 1; a++) for (let b = Math.floor(y - copa); b <= Math.floor(y + copa) + 1; b++) {
      const k = `${a},${b}`, h = o.muro[`h,${k}`], v = o.muro[`v,${k}`]; if (o.suelo[k] && toca(a, b, a + 1, b + 1, 0.3) || (o.techo[k] || o.alta.suelo[k]) && toca(a, b, a + 1, b + 1, copa)) return true;
      if (h && toca(a, b, a + 1, b, MUROS[h.t].baja ? 0.4 : copa) || v && toca(a, b, a, b + 1, MUROS[v.t].baja ? 0.4 : copa)) return true;
    }
    if (o.muebles.some(m => { const [w, f] = medidas(m); return toca(m.x, m.y, m.x + w, m.y + f, 0.35); })) return true;
  } return false;
}
export const esBaja = v => !!MUROS[v.t].baja;
