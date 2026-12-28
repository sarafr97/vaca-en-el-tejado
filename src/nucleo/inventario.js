// Mochila y precios. Las semillas son "s_" + cultivo; los platos, receta + "_" + estrellas.
import { CULTIVOS, DESPENSA } from '../datos/cultivos.js';
import { SILVESTRE, PECES } from '../datos/silvestre.js';
import { RECETAS } from '../datos/recetas.js';
import { PRODUCTOS_GRANJA, CALIDAD, PRECIO_CALIDAD, COSAS_LANA } from '../datos/animales.js';
import { MATERIALES } from '../datos/construir.js';
import { BOLLOS } from '../datos/pueblo.js';
import { DULCES } from '../datos/fiestas.js';
import { RAREZAS } from '../datos/sucesos.js';
import { MUTACIONES, PRECIO_GIGANTE, PRECIO_RARO, RAROS } from '../datos/especiales.js';
import { MUEBLES } from '../datos/muebles.js';
import { PRODUCTOS } from '../datos/negocio.js';
import { juego, personaje } from './estado.js';
import { avisar } from './eventos.js';

/** Ficha de cualquier cosa que quepa en la mochila, o null si no existe. */
export function ficha(id) {
  if (typeof id !== 'string') return null;
  const de = (o, k) => (Object.hasOwn(o, k) ? o[k] : null);
  if (id.startsWith('s_')) { const c = de(CULTIVOS, id.slice(2)); return c && { tipo: 'semilla', cultivo: id.slice(2), nombre: c.semillas || `Semillas de ${c.nombre.toLowerCase()}`, venta: 0 }; }
  if (id.startsWith('art_')) { const q = de(PRODUCTOS, id.slice(4)); return q && { tipo: 'articulo', nombre: q.nombre, venta: Math.round(q.precio * 0.4) }; } // comprado en una tienda de Valdetoldos: sobre todo, para regalar
  if (id.includes(':')) { // piezas especiales de la huerta
    const [clase, k] = id.split(':'), c = de(CULTIVOS, k), M = de(MUTACIONES, clase === 'mut' ? k : clase); if (clase === 'mut') return M && { tipo: 'especial', nombre: `Hortaliza ${M.de}`, venta: M.venta }; if (!c || c.rara) return null;
    if (clase === 'raro') return { tipo: 'especial', nombre: RAROS[k].nombre, venta: c.venta * PRECIO_RARO }; if (clase === 'giga') return { tipo: 'especial', nombre: `${c.nombre} gigante`, venta: c.venta * PRECIO_GIGANTE }; return M && { tipo: 'especial', nombre: `${c.nombre} ${M.de}`, venta: M.venta + c.venta * 2 };
  }
  const p = /^(.+)_([123])$/.exec(id), w = p && de(PRODUCTOS_GRANJA, p[1]); if (w) return { tipo: 'granja', estrellas: +p[2], nombre: w.nombre + CALIDAD[p[2]], venta: Math.round(w.venta * PRECIO_CALIDAD[p[2]]) };
  if (p) { const r = de(RECETAS, p[1]); return r && { tipo: 'plato', receta: p[1], estrellas: +p[2], nombre: r.nombre, venta: Math.round(r.venta * [0.8, 1, 1.25][p[2] - 1]) }; }
  const c = de(CULTIVOS, id); if (c) return { tipo: 'cosecha', nombre: c.nombre, venta: c.venta };
  const s = de(SILVESTRE, id); if (s) return { tipo: 'silvestre', nombre: s.nombre, venta: s.venta };
  const z = de(PECES, id); if (z) return { tipo: 'pez', nombre: z.nombre, venta: z.venta };
  const bo = de(BOLLOS, id) || de(DULCES, id); if (bo) return { tipo: 'bollo', nombre: bo.nombre, venta: bo.venta };
  const mt = de(MATERIALES, id); if (mt) return { tipo: 'material', nombre: mt.nombre, venta: mt.venta };
  const ra = de(RAREZAS, id); if (ra) return { tipo: 'rareza', nombre: ra.nombre, venta: ra.venta };
  const l = de(COSAS_LANA, id); if (l) return { tipo: 'tejido', nombre: l.nombre, venta: l.venta };
  const d = de(DESPENSA, id); if (!d) { const g = de(PRODUCTOS_GRANJA, id); return g && { tipo: 'granja', nombre: g.nombre, venta: g.venta }; } return d && { tipo: 'despensa', nombre: d.nombre, venta: 0 };
}
export const cuantos = id => juego.partida.inventario[id] || 0;
/** Cuántos hay contando todas las calidades: huevos del puesto, buenos, excelentes... */
export const total = id => cuantos(id) + [1, 2, 3].reduce((n, q) => n + cuantos(`${id}_${q}`), 0);
/** Gasta de lo más corriente a lo mejor. */
export function gastar(id, n) { for (const k of [id, `${id}_1`, `${id}_2`, `${id}_3`]) { const q = Math.min(n, cuantos(k)); if (q) { dar(k, -q); n -= q; } } }
/** Nombre de algo que pide una receta. */
export const nombreDeCosa = id => (ficha(id) || RECETAS[id]).nombre;
/** Con qué nombre se apunta algo en la colección: las mutaciones cuentan una vez cada una, salgan en lo que salgan. */
export const claveColeccion = id => { const c = id.split(':')[0]; return id.includes(':') && Object.hasOwn(MUTACIONES, c) ? `mut:${c}` : id.replace(/_[123]$/, ''); };
export function dar(id, n = 1) {
  const i = juego.partida.inventario; i[id] = (i[id] || 0) + n; if (i[id] <= 0) delete i[id];
  if (n > 0 && !id.startsWith('s_')) { const k = claveColeccion(id), c = juego.partida.coleccion; if (!c[k] && !['despensa', 'articulo'].includes(ficha(id)?.tipo)) { c[k] = 1; avisar('hallazgo', id); } }
  avisar('mochila');
}
let manos = null;
/** Hace algo con el talento de otra persona. */
export function conManos(p, f) { manos = p; try { return f(); } finally { manos = null; } }
/** El talento propio, o el que da el libro leído hoy en la biblioteca. */
export const talento = id => { const l = juego.partida.comercios.libro; return (manos || personaje()).talento === id || !manos && l.dia === juego.partida.dia && l.id === id; };
/** Precio al vender, con la ayuda del talento del personaje. */
export function precioVenta(id) {
  const f = ficha(id); return Math.round(f.venta * (talento('comercio') ? 1.1 : 1) * (f.tipo === 'plato' && talento('cocina') ? 1.2 : 1));
}
export const precioMueble = id => Math.round(MUEBLES[id].precio * (talento('artesania') ? 0.8 : 1));
export function pagar(n) { if (juego.partida.monedas < n) return false; juego.partida.monedas -= n; return true; }
