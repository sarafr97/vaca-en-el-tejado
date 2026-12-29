// El tren de la partida: qué hay construido, su nombre y su color, las cajas de cada mañana y lo que estorba en la vía.
import { CARGA, enAnden, enVia, ESTACIONES_TREN, FIN_TRAMO1, OBRAS_TREN, sDe } from '../datos/tren.js';
import { juego, levantada } from './estado.js';
import { baja, cambiar, medidas, partes } from './obras.js';
import { cerrar } from './solares.js';
import { dar } from './inventario.js';
import { azarCon } from './util.js';

export const etapas = () => Object.keys(OBRAS_TREN), hechasTren = () => etapas().filter(levantada).length;
export const rueda = () => levantada('tren_cabina');               // ya anda solo
export const vueltaEntera = () => levantada('tren_via2');
/** Estaciones a las que llega la vía hoy. */
export const abiertas = () => ESTACIONES_TREN.filter(E => (E.id === 'pueblo' ? levantada('tren_estacion') : levantada(E.tramo)));
export const nombreTren = () => juego.partida.tren.nombre || 'La Cafetera';

// ---------- Cajas de cada mañana ----------
export const hayCarga = () => levantada('tren_carga') && juego.partida.crece.hechas.tren_carga < juego.partida.dia && juego.partida.tren.carga < juego.partida.dia;
/** Recoge las cajas de hoy. Devuelve [[material, cuántos], ...]. */
export function descargar() {
  if (!hayCarga()) return null; const p = juego.partida, r = azarCon(p.dia * 97 + 5), l = CARGA.slice(), sal = []; p.tren.carga = p.dia;
  for (let i = 0; i < 3; i++) sal.push(l.splice(Math.floor(r() * l.length), 1)[0]); sal.forEach(([m, n]) => dar(m, n)); return sal;
}

// ---------- Lo que haya construido alguien en mitad de la vía ----------
const cae = (tramo, x, y) => (enVia(x, y, 1.5) || enAnden(x, y, 0.4)) && (tramo === 'tren_estacion' ? Math.abs(x - 17) < 8 && y > 42 : (sDe(x, y) < FIN_TRAMO1) === (tramo === 'tren_via1'));
/** Piezas de las obras sueltas que pisan un tramo: [obra, capa, clave o mueble]. */
export function estorbos(tramo) {
  const p = juego.partida, l = []; for (const id of Object.keys(p.solares)) { const S = p.solares[id], o = p.obras[id]; if (!o) continue; for (const q of [o, o.alta]) if (q) {
    for (const c of ['techo', 'suelo']) for (const k in q[c]) { const [x, y] = partes(k); if (cae(tramo, S.x + x + 0.5, S.y + y + 0.5)) l.push([id, q, c, k]); }
    for (const k in q.muro) { const [d, x, y] = partes(k); if (cae(tramo, S.x + x + (d === 'h' ? 0.5 : 0), S.y + y + (d === 'h' ? 0 : 0.5))) l.push([id, q, 'muro', k]); }
    for (const m of q.muebles) { const [w, f] = medidas(m); if (cae(tramo, S.x + m.x + w / 2, S.y + m.y + f / 2)) l.push([id, q, 'muebles', m]); }
  } } return l;
}
/** Las quita y devuelve los materiales y los muebles. Devuelve cuántas eran. */
export function recogerEstorbos(tramo) {
  const l = estorbos(tramo), p = juego.partida; for (const [, q, c, k] of l) if (c === 'muebles') { q.muebles = q.muebles.filter(m => m !== k); p.baul[k.id] = (p.baul[k.id] || 0) + 1; } else cambiar(q, c, k); for (const id of new Set(l.map(q => baja(q[0])))) cerrar(id); return l.length;
}
