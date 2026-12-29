// Reglas de los cultivos especiales. En cada parcela: v = color raro ("raro") o mutación, g = número de la primera parcela del gigante, b = abonada.
import { COLUMNAS, CULTIVOS, FILAS } from '../datos/cultivos.js';
import { AZAR, CORRIENTES, HIBRIDOS, HITOS_HUERTA, KILOS, MUTACIONES, RAROS, cruce } from '../datos/especiales.js';
import { bancales, cuadradoBancal, cuatro, cultivos, vecinasBancal } from './bancales.js';
import { juego, fecha } from './estado.js';
import { claveColeccion, cuantos, dar, ficha, talento } from './inventario.js';

const E = () => juego.partida.especiales, lista = p => !!p.c && p.d >= CULTIVOS[p.c].dias;
/** Las cuatro parcelas de un cuadrado, desde la de arriba a la izquierda. */
export const cuadrado = i => [i, i + 1, i + COLUMNAS, i + COLUMNAS + 1];
/** Lo que se recogerá de una planta madura. */
export const pieza = p => (p.g != null ? `giga:${p.c}` : p.v ? `${p.v}:${p.c}` : p.c);
export const esEspecial = p => lista(p) && (p.g != null || !!p.v);
export const nombrePieza = p => ficha(pieza(p)).nombre;

/** Qué mutación toca: algunas salen más según lo que haya pasado en el pueblo. */
function cualMuta() {
  const s = juego.partida.sucesos, hoy = juego.partida.dia, reciente = id => s.hoy?.id === id && hoy - s.hoy.dia <= 1, favor = { cristal: fecha().estacion.id === 'invierno' ? 3 : 1, galaxia: reciente('estrellas') || reciente('ovni') || hoy - s.cayeron <= 1 ? 8 : 1, vaca: reciente('vaca') ? 8 : 1 };
  const pesos = Object.entries(MUTACIONES).map(([k, m]) => [k, m.peso * (favor[k] || 1) * (juego.partida.coleccion[`mut:${k}`] ? 0.5 : 1)]); let n = Math.random() * pesos.reduce((a, q) => a + q[1], 0); return pesos.find(q => (n -= q[1]) <= 0)?.[0] || 'cara';
}
/** Al madurar: casi siempre no pasa nada. La primera vez sale un color raro seguro, y a la larga siempre acaba llegando una mutación. */
function sortear(p) {
  const e = E(), x = (p.b ? AZAR.conAbono : 1) * (talento('huerta') ? AZAR.conTalento : 1); e.van++;
  if (Math.random() < AZAR.mutacion * x || e.van >= AZAR.seguro) { e.van = 0; p.v = cualMuta(); return true; }
  if (!e.color || Math.random() < AZAR.raro * x) { e.color = true; p.v = 'raro'; return true; } return false;
}
/** Cada noche, cuando ya ha crecido todo. nuevas: parcelas que acaban de madurar. Devuelve lo raro que ha salido. */
export function nocheEspecial(nuevas) {
  const h = juego.partida.huerta, e = E(), sale = [], casan = l => CORRIENTES.includes(l[0].c) && l.every(p => p && p.c === l[0].c && lista(p) && !p.v && p.g == null), toca = l => !e.gigante || Math.random() <= AZAR.gigante * (l.some(p => p.b) ? 2 : 1) * (talento('huerta') ? AZAR.conTalento : 1); // primero los gigantes: necesitan cuatro iguales, maduras y normales
  for (let f = 0; f < FILAS - 1; f++) for (let c = 0; c < COLUMNAS - 1; c++) {
    const i = f * COLUMNAS + c, l = cuadrado(i).map(k => h[k]); if (!casan(l) || !toca(l)) continue; e.gigante = true; l.forEach(p => { p.g = i; }); sale.push(l[0]);
  }
  for (const b of bancales()) { const l = cuatro(juego.partida.obras[b.id].suelo, ...b.k.split(',').map(Number)); if (!casan(l) || !toca(l)) continue; e.gigante = true; l.forEach((p, i) => { p.g = i; }); sale.push(l[0]); }
  for (const p of nuevas) if (p.g == null && CORRIENTES.includes(p.c) && sortear(p)) sale.push(p);
  return sale;
}
/** Recoge una planta especial. Devuelve lo que sale. */
export function cogerEspecial(p) {
  const h = juego.partida.huerta, id = pieza(p), c = CULTIVOS[p.c], cual = p.c, nueva = !hallado(claveColeccion(id)), l = p.g == null ? [p] : h.includes(p) ? cuadrado(p.g).map(k => h[k]) : cuadradoBancal(p); let kilos;
  dar(id, 1); if (p.g != null) { const [a, b] = KILOS[cual]; kilos = Math.round(a + (b - a) * Math.random() ** 1.5); juego.partida.coleccion[id] = Math.max(nueva ? 0 : juego.partida.coleccion[id], kilos); dar(cual, 4 * c.da); }
  for (const q of l) limpiar(q); return { id, n: 1, especial: true, kilos, nueva };
}
/** Deja una parcela como queda tras cosecharla. */
export function limpiar(p) { const c = CULTIVOS[p.c]; delete p.v; delete p.g; delete p.b; if (c.rebrota) p.d = c.dias - c.rebrota; else { p.c = null; p.d = 0; } }
/** A veces las abejas cruzan solas dos plantas vecinas que casan: al recoger una aparece una semilla híbrida. */
export function semillaDeAbeja(p) {
  const h = juego.partida.huerta, i = h.indexOf(p), c = i % COLUMNAS, junto = (i < 0 ? vecinasBancal(p).map(q => q.c) : [c > 0 && i - 1, c < COLUMNAS - 1 && i + 1, i - COLUMNAS, i + COLUMNAS].map(k => k !== false && h[k]?.c)).filter(Boolean), k = junto.map(q => cruce(p.c, q)).find(Boolean);
  if (!k || Math.random() > AZAR.abeja) return null; dar(`s_${k}`, 1); E().sabidos[k] ??= 1; return k;
}
// ---------- Mesa de cruces ----------
const par = (a, b) => [a, b].sort().join('+');
export const cruzables = () => CORRIENTES.filter(cuantos);
/** Lo que se sabe de una mezcla: el híbrido, 'abono' si ya se probó y no casa, o null si nadie lo ha probado. */
export const sabido = (a, b) => { const k = cruce(a, b); return k ? (E().sabidos[k] ? k : null) : E().fallos.includes(par(a, b)) ? 'abono' : null; };
/** Gasta una de cada y da de 1 a 3 semillas según lo bien que se haya hecho, o un abono si no casan. */
export function cruzar(a, b, estrellas) {
  if (a === b || !cuantos(a) || !cuantos(b)) return null; dar(a, -1); dar(b, -1); const k = cruce(a, b), e = E();
  if (!k) { if (!e.fallos.includes(par(a, b))) e.fallos.push(par(a, b)); dar('abono', 1); return { id: 'abono', n: 1 }; }
  const nuevo = !e.sabidos[k]; e.sabidos[k] = 1; dar(`s_${k}`, estrellas); return { id: `s_${k}`, n: estrellas, hibrido: k, nuevo };
}
/** Plantas que aún pueden aprovechar el abono. */
export const abonables = () => cultivos().filter(p => p.c && !p.b && CORRIENTES.includes(p.c) && !esEspecial(p));
export function abonar() { const l = abonables(); if (!l.length || !cuantos('abono')) return 0; dar('abono', -1); for (const p of l) p.b = true; return l.length; }
// ---------- Diario ----------
export const hallado = id => !!juego.partida.coleccion[id];
export const hallados = () => [...CORRIENTES.flatMap(k => [`raro:${k}`, `giga:${k}`]), ...HIBRIDOS, ...Object.keys(MUTACIONES).map(k => `mut:${k}`)].filter(hallado).length;
export function cobrarHuerta(h) { const e = E(), p = juego.partida; if (hallados() < h.n || e.hitos.includes(h.n)) return; e.hitos.push(h.n); p.monedas += h.monedas; p.baul[h.mueble] = (p.baul[h.mueble] || 0) + 1; }
/** Lo más raro que hay ahora mismo en la huerta, o null. */
export const loMasRaro = () => { const l = cultivos().filter(esEspecial); return l.find(p => p.v && p.v !== 'raro') || l.find(p => p.g != null) || l[0] || null; };
/** Repasa lo que viene de una partida guardada. */
export function revisarParcela(p, q) { if (q.b && p.c) p.b = true; if (p.c && lista(p) && CORRIENTES.includes(p.c) && (q.v === 'raro' ? RAROS[p.c] : typeof q.v === 'string' && Object.hasOwn(MUTACIONES, q.v))) p.v = q.v; }
export function revisarGigantes(h, viejas) {
  for (let f = 0; f < FILAS - 1; f++) for (let c = 0; c < COLUMNAS - 1; c++) { const i = f * COLUMNAS + c, l = cuadrado(i); if (l.every(k => viejas[k]?.g === i && h[k].c && h[k].c === h[i].c && lista(h[k]) && CORRIENTES.includes(h[k].c) && h[k].g == null)) l.forEach(k => { h[k].g = i; delete h[k].v; }); }
}
export function revisarEspeciales(n, d) {
  if (!d || typeof d !== 'object') return; n.color = !!d.color; n.gigante = !!d.gigante; n.van = Number.isFinite(d.van) ? Math.max(0, Math.min(AZAR.seguro, Math.floor(d.van))) : 0; for (const k of HIBRIDOS) if (d.sabidos?.[k]) n.sabidos[k] = 1;
  n.fallos = [...new Set((Array.isArray(d.fallos) ? d.fallos : []).filter(t => { const [a, b, z] = String(t).split('+'); return !z && a < b && CORRIENTES.includes(a) && CORRIENTES.includes(b); }))]; n.hitos = HITOS_HUERTA.map(h => h.n).filter(h => Array.isArray(d.hitos) && d.hitos.includes(h));
}
