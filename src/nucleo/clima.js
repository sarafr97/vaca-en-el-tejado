// El tiempo que hace: sol, nubes, lluvia o nieve. Sale siempre igual para un mismo día del calendario.
import { TIEMPO } from '../datos/estaciones.js';
import { juego, fecha } from './estado.js';
import { limitar } from './util.js';

/** Lo que toca hoy: { que, desde, hasta } o null si hace sol. En los dos primeros días de juego siempre hace bueno. */
export function tiempoHoy() {
  const p = juego.partida, c = p?.sucesos.chubasco; if (c?.dia === p?.dia && c) return { que: 'lluvia', desde: c.desde, hasta: c.hasta }; // el de las ranas y el arcoíris
  if (!p || p.dia < 3) return null; const f = fecha(), l = TIEMPO[f.estacion.id], q = l[(f.anio - 1) % l.length].find(d => d[0] === f.diaEstacion); return q ? { que: q[1], desde: q[2], hasta: q[3] } : null;
}
export const lluviaHoy = () => tiempoHoy()?.que === 'lluvia';
const SOL = { lluvia: 0, nieve: 0, nubes: 0 };
/** Cuánto llueve, nieva y cuántas nubes hay ahora, de 0 a 1. Empieza y acaba poco a poco. */
export function tiempoAhora() {
  const t = tiempoHoy(); if (!t) return SOL; const h = juego.partida.minuto / 60, borde = v => limitar(v / 0.5, 0, 1), cae = Math.min(borde(h - t.desde), borde(t.hasta - h)), nubes = Math.min(limitar((h - t.desde + 1) / 1, 0, 1), limitar((t.hasta + 1 - h) / 1, 0, 1));
  return { lluvia: t.que === 'lluvia' ? cae : 0, nieve: t.que === 'nieve' ? cae : 0, nubes: t.que === 'nublado' ? nubes * 0.7 : nubes };
}
