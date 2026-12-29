// Reglas para construir: qué cabe, qué cuesta, qué se devuelve y cuándo una casa está terminada.
// Una obra guarda suelo y techo por casilla ("x,y") y paredes por borde: "h,x,y" va encima de la casilla y "v,x,y" a su izquierda.
// Encima puede ir otra planta: obra.alta tiene lo mismo, y se nombra con un + detrás del nombre de la parcela ("rio+").
//   suelo: { t, c }   techo: { t, c, a }   muro: { t, c, h (hueco), a (adorno), p (color de puerta y marcos) }
import { PARCELAS, PISOS, MUROS, HUECOS, TEJADOS, ADORNOS, PLANOS, PINCELADAS, TALLER, esVentana } from '../datos/construir.js';
import { ESCALERA_OBRA, MUEBLES } from '../datos/muebles.js';
import { juego } from './estado.js';
import { total, gastar, dar } from './inventario.js';
import { contar } from './amistad.js';
import { avisar } from './eventos.js';
import { sube, tramo } from './casa.js';
import { CULTIVOS } from '../datos/cultivos.js';
import { EDIFICIOS_GRANJA } from '../datos/animales.js';
import { MAX_BANCALES, bancales, bancalNuevo, sanear } from './bancales.js';

const plantaNueva = () => ({ suelo: {}, muro: {}, techo: {}, muebles: [] });
export const obraNueva = () => ({ ...plantaNueva(), alta: { ...plantaNueva(), hecha: false }, plano: null, hecha: false });
export const esAlta = id => id.endsWith('+'), baja = id => id.replace('+', '');
/** Una planta de una obra: "rio" es la de abajo y "rio+" la de arriba. */
export const obra = id => { const o = juego.partida.obras[baja(id)]; return esAlta(id) ? o.alta : o; };
export const parcela = id => PARCELAS[baja(id)];
export const vacia = o => !Object.keys(o.suelo).length && !Object.keys(o.muro).length && !Object.keys(o.techo).length && !o.muebles.length && (!o.alta || vacia(o.alta));
export const partes = k => { const q = k.split(','); return q.length === 3 ? [q[0], +q[1], +q[2]] : [+q[0], +q[1]]; };
/** Lo que deja hacer el terreno de una obra suelta mientras se construye en ella (mundo/Terreno.js). nivel: 0 nada, 1 suelo, vallas y muebles, 2 también casas. ajeno: borde con una pared de otra obra. */
export const permiso = { id: null, nivel: () => 2, ajeno: () => false };
const deja = (id, k, n) => permiso.id !== baja(id) || permiso.nivel(...partes(k)) >= n;
const dejaBorde = (id, k, n) => permiso.id !== baja(id) || (!permiso.ajeno(k) && aLosLados(k).some(q => permiso.nivel(...partes(q)) >= n));
/** ¿Existe esa casilla o ese borde en la parcela? */
export function existe(id, capa, k) {
  const P = parcela(id), q = partes(k); if (capa !== 'muro') return q.length === 2 && q[0] >= 0 && q[1] >= 0 && q[0] < P.ancho && q[1] < P.fondo;
  const [d, x, y] = q; return x >= 0 && y >= 0 && (d === 'h' ? x < P.ancho && y <= P.fondo : d === 'v' && x <= P.ancho && y < P.fondo);
}

// ---------- Costes ----------
const sumar = (a, b, n = 1) => { for (const [k, v] of Object.entries(b || {})) a[k] = (a[k] || 0) + v * n; return a; };
/** Lo que ha costado una pieza entera, con su hueco y su adorno. */
export function coste(capa, v) {
  const r = {}; if (!v) return r; sumar(r, { suelo: PISOS, techo: TEJADOS, muro: MUROS }[capa][v.t].usa); if (v.h) sumar(r, HUECOS[v.h].usa); if (v.a) sumar(r, ADORNOS[v.a].usa); return r;
}
export const costeObra = o => { const r = {}; for (const c of ['suelo', 'muro', 'techo']) for (const v of Object.values(o[c])) sumar(r, coste(c, v)); if (o.alta) { sumar(r, costeObra(o.alta)); sumar(r, ESCALERA_OBRA); } return r; };
/** Cambia una pieza por otra (o por nada): cobra la diferencia y devuelve lo que sobre. Devuelve el material que falta, o null si ha ido bien. */
export function cambiar(o, capa, k, v) {
  const antes = o[capa][k], dif = sumar(sumar({}, coste(capa, v)), coste(capa, antes), -1), falta = Object.keys(dif).find(m => dif[m] > total(m)); if (falta) return falta;
  for (const [m, n] of Object.entries(dif)) if (n > 0) gastar(m, n); else if (n < 0) dar(m === 'lana' ? 'lana_1' : m, -n);
  if (capa === 'suelo' && v?.t === 'bancal' && !v.q) v = { ...v, q: bancalNuevo() }; if (v) o[capa][k] = v; else delete o[capa][k];
  if (capa === 'suelo' && antes?.t === 'bancal' && v?.t !== 'bancal') { const q = antes.q; if (q?.c) { const c = CULTIVOS[q.c]; if (q.d >= c.dias && q.c !== 'misterio') dar(q.c, c.da); else dar(`s_${q.c}`, 1); } sanear(o.suelo); } // lo plantado no se pierde
  return null;
}

// ---------- Banco de trabajo ----------
/** Cuántas veces se puede hacer un material elaborado con lo que hay en la mochila. */
export const puedeElaborar = k => Math.min(...Object.entries(TALLER[k].usa).map(([m, n]) => Math.floor(total(m) / n)));
/** Hace n tandas (o las que se pueda). Devuelve cuántas unidades han salido. */
export function elaborar(k, n = 1) { n = Math.min(n, puedeElaborar(k)); if (n < 1) return 0; for (const [m, q] of Object.entries(TALLER[k].usa)) gastar(m, q * n); dar(k, TALLER[k].da * n); contar('elaborar', n); return TALLER[k].da * n; }

// ---------- Qué se puede poner ----------
/** Pieza que quedaría al usar una herramienta en un sitio, o null si ahí no tiene sentido. */
export function resultado(id, h, k) {
  const o = obra(id), v = o[h.capa === 'hueco' ? 'muro' : h.capa]?.[k]; if (h.capa === 'suelo' && h.id === 'bancal' && (esAlta(id) || bancales().length >= MAX_BANCALES)) return null;
  if (h.capa === 'suelo' || h.capa === 'techo') return !existe(id, h.capa, k) || v?.t === h.id || !deja(id, k, h.capa === 'techo' || esAlta(id) ? 2 : 1) ? null : !hayApoyo(id, k, h.capa) ? null : { t: h.id, ...(v?.a && { a: v.a }) };
  if (h.capa === 'muro') { if (!existe(id, 'muro', k) || !dejaBorde(id, k, MUROS[h.id].baja && !esAlta(id) ? 1 : 2) || v?.t === h.id && !v.h || (esAlta(id) && !juntoASuelo(o, k))) return null; if (!v || MUROS[h.id].baja || MUROS[v.t].baja || v.t === h.id) return { t: h.id }; const q = { ...v, t: h.id, c: undefined }; if (MUROS[h.id].vidriada && q.h && !HUECOS[q.h].paso) { delete q.h; delete q.p; delete q.a; } return q; }
  if (h.capa === 'hueco') return !v || !MUROS[v.t].baja !== !HUECOS[h.id].baja || v.h === h.id || (MUROS[v.t].vidriada && !HUECOS[h.id].paso) ? null : { ...v, h: h.id, p: undefined, a: v.a && valeAdorno(v.a, h.id) ? v.a : undefined };
  return null;
}
export function conAdorno(id, a, k) {
  const o = obra(id), en = ADORNOS[a].en, v = o[en === 'techo' ? 'techo' : 'muro'][k]; if (!v || v.a === a) return null; if (en === 'techo') return { ...v, a };
  return MUROS[v.t].baja || !valeAdorno(a, v.h) ? null : { ...v, a };
}
/** ¿Pega este adorno en una pared con ese hueco? El toldo va en cualquiera, y los demás de pared, donde no hay hueco. */
export const valeAdorno = (a, h) => (ADORNOS[a].en === 'ventana' ? esVentana(h) : a === 'toldo' || !h);
/** Un tejado necesita una pared entera a tres casillas como mucho. */
const apoyo = (o, k) => { const [x, y] = partes(k); return Object.entries(o.muro).some(([q, v]) => { if (MUROS[v.t].baja) return false; const [, a, b] = partes(q); return Math.abs(a - x) <= 3 && Math.abs(b - y) <= 3; }); };
/** Lados de una casilla: [borde, casilla de al lado]. */
const lados = k => { const [x, y] = partes(k); return [[`h,${x},${y}`, `${x},${y - 1}`], [`h,${x},${y + 1}`, `${x},${y + 1}`], [`v,${x},${y}`, `${x - 1},${y}`], [`v,${x + 1},${y}`, `${x + 1},${y}`]]; };
/** Las dos casillas que separa una pared. */
export const aLosLados = k => { const [d, x, y] = partes(k); return [`${x},${y}`, d === 'h' ? `${x},${y - 1}` : `${x - 1},${y}`]; };
const juntoASuelo = (o, k) => aLosLados(k).some(q => o.suelo[q]);
/** El suelo de arriba descansa en lo de abajo y puede volar una casilla, como un balcón. */
const sostiene = (o, k) => apoyo(o, k) && (!!o.suelo[k] || lados(k).some(([, q]) => o.suelo[q]));
/** ¿Se sostiene aquí un tejado (o, en la planta alta, un suelo)? */
export function hayApoyo(id, k, capa = 'techo') { const o = obra(id); if (capa === 'suelo') return !esAlta(id) || sostiene(obra(baja(id)), k); return apoyo(o, k) && (esAlta(id) ? !!o.suelo[k] : !o.alta.suelo[k]); }

// ---------- Muebles dentro de una obra. Los de pared miran hacia g: 0 abajo, 1 derecha, 2 arriba, 3 izquierda ----------
export const tipoMueble = m => MUEBLES[m.id].tipo || 'suelo';
export function medidas(m) { const d = MUEBLES[m.id], [w, f] = tipoMueble(m) === 'pared' ? [d.w, 1] : [d.w, d.f]; return (m.g || 0) % 2 ? [f, w] : [w, f]; }
const ocupa = m => { const [w, f] = medidas(m); return [m.x, m.y, m.x + w, m.y + f]; };
/** Bordes a los que está pegado un mueble de pared. */
const bordesDe = m => { const [x0, y0, x1, y1] = ocupa(m), l = []; if (m.g % 2) for (let y = y0; y < y1; y++) l.push(`v,${m.g === 1 ? x0 : x1},${y}`); else for (let x = x0; x < x1; x++) l.push(`h,${x},${m.g === 0 ? y0 : y1}`); return l; };
export function cabeMueble(id, m, menos) {
  const o = obra(id), P = parcela(id), [x0, y0, x1, y1] = ocupa(m), t = tipoMueble(m); if (x0 < 0 || y0 < 0 || x1 > P.ancho || y1 > P.fondo) return false; if (permiso.id === id) for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) if (permiso.nivel(x, y) < 1) return false; if (MUEBLES[m.id].fuera) { if (esAlta(id)) return false; for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) { const k = `${x},${y}`; if (o.techo[k] || o.alta.suelo[k] || o.suelo[k]?.t === 'bancal') return false; } }
  if (m.id === 'escalera') { if (esAlta(id) || !escaleraVale(id, m)) return false; }
  else if (t !== 'pared') { const pisa = ([x, y]) => x >= x0 && x < x1 && y >= y0 && y < y1, e = escalera(id); if (esAlta(id)) { for (let x = x0; x < x1; x++) for (let y = y0; y < y1; y++) if (!o.suelo[`${x},${y}`]) return false; if (e && [...tramo(e), t === 'suelo' && salidas(id, e)[0]].some(q => q && pisa(q))) return false; } else if (e && t === 'suelo' && pisa(pie(e))) return false; }
  if (t === 'pared' && !bordesDe(m).every(k => o.muro[k] && !MUROS[o.muro[k].t].baja && !o.muro[k].h)) return false;
  if (t !== 'pared' && atraviesa(o, m)) return false;
  return !o.muebles.some(q => { if (q === menos || tipoMueble(q) !== t || (t === 'pared' && q.g !== m.g)) return false; const [a, b, c, d] = ocupa(q); return x0 < c && a < x1 && y0 < d && b < y1; });
}
/** ¿Hay alguna pared cruzando por donde está un mueble? */
function atraviesa(o, m) { const [x0, y0, x1, y1] = ocupa(m); for (let x = x0; x < x1; x++) for (let y = y0 + 1; y < y1; y++) if (o.muro[`h,${x},${y}`]) return true; for (let y = y0; y < y1; y++) for (let x = x0 + 1; x < x1; x++) if (o.muro[`v,${x},${y}`]) return true; return false; }

// ---------- Escalera: un mueble de la planta de abajo que solo existe si hay planta alta ----------
export const escalera = id => obra(baja(id)).muebles.find(m => m.id === 'escalera');
const pie = m => { const [x, y] = tramo(m)[0], [dx, dy] = sube(m); return [x - dx, y - dy]; };
const paso = (o, a, b) => { const l = lados(a.join()).find(q => q[1] === b.join()); return !!l && (!o.muro[l[0]] || !!HUECOS[o.muro[l[0]].h]?.paso); };
/** Casillas de arriba por las que se puede salir del rellano, la mejor primero. */
function salidas(id, m) { const a = obra(baja(id)).alta, [dx, dy] = sube(m), r = tramo(m)[2]; return [[dx, dy], [dy, dx], [-dy, -dx]].map(([x, y]) => [r[0] + x, r[1] + y]).filter(q => a.suelo[q.join()] && paso(a, r, q)); }
function escaleraVale(id, m) {
  const o = obra(baja(id)), t = tramo(m), p = pie(m), P = parcela(id); if (p[0] < 0 || p[1] < 0 || p[0] >= P.ancho || p[1] >= P.fondo || !paso(o, p, t[0])) return false;
  if (!t.every(q => o.alta.suelo[q.join()]) || atraviesa(o.alta, m) || !salidas(id, m).length) return false; if (t.some(q => lados(q.join()).some(([b]) => HUECOS[o.muro[b]?.h]?.paso))) return false; // no tapa ninguna puerta
  return ![...o.muebles.filter(q => tipoMueble(q) === 'suelo' && q.id !== 'escalera').map(q => [q, [p]]), ...o.alta.muebles.filter(q => tipoMueble(q) !== 'pared').map(q => [q, t])].some(([q, l]) => { const [a, b, c, d] = ocupa(q); return l.some(([x, y]) => x >= a && x < c && y >= b && y < d); });
}
function sitioEscalera(id) {
  const P = parcela(id), o = obra(baja(id)); let mejor = null, nota = -1e9; for (let g = 0; g < 4; g++) for (let y = 0; y < P.fondo; y++) for (let x = 0; x < P.ancho; x++) {
    const m = { id: 'escalera', x, y, g, c: MUEBLES.escalera.colores[0] }; if (!cabeMueble(baja(id), m)) continue; const t = tramo(m), pared = t.filter(q => lados(q.join()).some(([b]) => o.muro[b])).length, q = pared * 2 + (o.suelo[pie(m).join()] ? 4 : 0) + salidas(id, m).length - y * 0.2 - g * 0.05; if (q > nota) { nota = q; mejor = m; }
  } return mejor;
}
/** Pone la escalera en el mejor sitio. Devuelve 'sitio' o el material que falta, o null si ya está. */
export function ponerEscalera(id) {
  if (escalera(id)) return null; const m = sitioEscalera(id); if (!m) return 'sitio'; const falta = Object.keys(ESCALERA_OBRA).find(q => total(q) < ESCALERA_OBRA[q]); if (falta) return falta;
  for (const [q, n] of Object.entries(ESCALERA_OBRA)) gastar(q, n); obra(baja(id)).muebles.push(m); return null;
}
/** Tras cada cambio: se quita (y se devuelve) lo que se queda sin apoyo, y el tejado que tapaba la planta de arriba. Devuelve cuántos muebles han ido al baúl. */
export function asentar(id) {
  id = baja(id); const o = obra(id), a = o.alta; for (const k of Object.keys(a.suelo)) if (!sostiene(o, k)) cambiar(a, 'suelo', k); else if (o.techo[k]) cambiar(o, 'techo', k);
  for (const k of Object.keys(a.muro)) if (!juntoASuelo(a, k)) cambiar(a, 'muro', k); for (const k of Object.keys(a.techo)) if (!a.suelo[k] || !apoyo(a, k)) cambiar(a, 'techo', k);
  const e = escalera(id); if (e && !cabeMueble(id, e, e)) { o.muebles = o.muebles.filter(m => m !== e); const s = sitioEscalera(id); if (s) o.muebles.push(Object.assign(e, { x: s.x, y: s.y, g: s.g })); else for (const [q, n] of Object.entries(ESCALERA_OBRA)) dar(q, n); }
  for (const m of o.muebles) if (MUEBLES[m.id].casa && !m.k) { m.k = `${MUEBLES[m.id].casa}#${Date.now().toString(36)}${Math.floor(Math.random() * 1e6).toString(36)}`; m.n = 1; }
  return recogerMuebles(id) + recogerMuebles(`${id}+`);
}
/** ¿Vive algún animal en este mueble? Entonces no se puede quitar. */
export const conAnimales = m => (m.k ? juego.partida.granja.animales.filter(a => a.casa === m.k).length : 0);
/** Guarda un mueble en el baúl. Lo que costó ampliar un gallinero o un establo se devuelve. */
export function guardarMueble(m) { const p = juego.partida; p.baul[m.id] = (p.baul[m.id] || 0) + 1; if (m.n > 1) p.monedas += EDIFICIOS_GRANJA[MUEBLES[m.id].casa].niveles.slice(1, m.n).reduce((n, q) => n + q.precio, 0); }
/** Piezas para que la planta de arriba sea como la de abajo: mismo suelo, paredes de fuera con ventanas y el tejado encima. */
export function igualArriba(id) {
  const o = obra(baja(id)), a = o.alta, l = [], teja = Object.values(o.techo)[0] || Object.values(a.techo)[0] || { t: 'teja' }, dentro = Object.keys(o.suelo).filter(k => sostiene(o, k));
  for (const k of dentro) if (!a.suelo[k]) l.push(['suelo', k, { ...o.suelo[k] }, '+']);
  for (const [k, v] of Object.entries(o.muro)) if (!MUROS[v.t].baja && !a.muro[k] && aLosLados(k).filter(q => o.suelo[q]).length === 1) l.push(['muro', k, { t: v.t, ...(v.c && { c: v.c }), ...(v.h && !(MUROS[v.t].vidriada) && { h: esVentana(v.h) ? v.h : v.h === 'acristalada' ? 'ventanal' : 'ventana' }), ...(v.p && esVentana(v.h) && { p: v.p }), ...(v.a && esVentana(v.h) && ADORNOS[v.a].en === 'ventana' && { a: v.a }) }, '+']);
  for (const k of dentro) if (!a.techo[k]) l.push(['techo', k, { ...(o.techo[k] || { t: teja.t, ...(teja.c && { c: teja.c }) }) }, '+']); return l;
}
/** Tras quitar o poner paredes, lo que ya no cabe vuelve al baúl. Devuelve cuántos. */
export function recogerMuebles(id) {
  const o = obra(id), fuera = o.muebles.filter(m => m.id !== 'escalera' && !conAnimales(m) && !cabeMueble(id, m, m)); fuera.forEach(guardarMueble); o.muebles = o.muebles.filter(m => !fuera.includes(m)); return fuera.length;
}

// ---------- ¿Es ya una casa? ----------
/** Una estancia cerrada, con suelo, tejado y una puerta. */
export function terminada(o) {
  const vistas = new Set(); for (const ini of Object.keys(o.suelo)) {
    if (vistas.has(ini)) continue; const cola = [ini]; let bien = true, puerta = false, n = 0; vistas.add(ini);
    while (cola.length) {
      const k = cola.pop(), [x, y] = partes(k); n++; if (!o.suelo[k] || !(o.techo[k] || o.alta?.suelo[k])) { bien = false; if (!o.suelo[k]) continue; }
      for (const [b, q] of [[`h,${x},${y}`, `${x},${y - 1}`], [`h,${x},${y + 1}`, `${x},${y + 1}`], [`v,${x},${y}`, `${x - 1},${y}`], [`v,${x + 1},${y}`, `${x + 1},${y}`]]) {
        const m = o.muro[b]; if (m && !MUROS[m.t].baja) { if (m.h && HUECOS[m.h].paso) puerta = true; continue; } if (!vistas.has(q)) { vistas.add(q); cola.push(q); }
      }
    }
    if (bien && puerta && n >= 4) return true;
  } return false;
}
export const hechas = () => Object.values(juego.partida.obras).filter(o => o.hecha).length;
/** Qué le falta para ser casa, en una frase. */
export function consejo(o) {
  if (o.hecha) return ''; if (!Object.keys(o.suelo).length && Object.keys(o.muro).length && Object.values(o.muro).every(v => MUROS[v.t].baja)) return Object.values(o.muro).some(v => v.h) ? 'Dentro cabe lo que quieras: un gallinero, un establo, bancales... Está todo en «Huerta y animales».' : 'Con «Portón de valla» se puede entrar y salir.'; if (Object.keys(o.suelo).length && Object.values(o.suelo).every(v => v.t === 'bancal') && Object.values(o.muro).every(v => MUROS[v.t].baja)) return 'Los bancales se plantan y se riegan como tu huerta. Para quitar uno, tócalo.'; if (!Object.keys(o.suelo).length) return 'Empieza por el suelo, o elige un plano.'; const m = Object.values(o.muro).filter(v => !MUROS[v.t].baja); if (!m.length) return 'Ahora las paredes, alrededor del suelo.';
  if (!m.some(v => v.h && HUECOS[v.h].paso)) return 'Falta una puerta para poder entrar.'; if (Object.keys(o.suelo).some(k => !o.techo[k] && !o.alta.suelo[k])) return 'Falta tejado en alguna parte.'; return 'Casi está: cierra las paredes que queden abiertas.';
}
/** Qué le falta a la planta de arriba. */
export function consejoAlta(id) {
  const o = obra(baja(id)), a = o.alta; if (!Object.values(o.muro).some(v => !MUROS[v.t].baja)) return 'Primero levanta las paredes de abajo: la planta alta se apoya en ellas.'; if (!Object.keys(a.suelo).length) return 'Pon suelo aquí arriba, o cópiala entera de la planta baja.';
  if (!escalera(id)) return 'Falta la escalera. Necesita tres casillas de suelo seguidas arriba, y ese mismo hueco despejado abajo.'; if (!Object.values(a.muro).some(v => !MUROS[v.t].baja)) return 'Ahora las paredes de arriba. Donde no pongas, quedará una terraza.'; return 'Donde no haya tejado queda una terraza. Se sube por la escalera.';
}
export const dosPlantas = o => o.hecha && !!o.alta && o.muebles.some(m => m.id === 'escalera') && Object.keys(o.alta.techo).length >= 4;
export function comprobar(id) {
  const o = obra(baja(id)); let nueva = false; if (!o.hecha && terminada(o)) { nueva = o.hecha = true; contar('casa'); avisar('casaHecha', baja(id)); } if (!o.alta.hecha && dosPlantas(o)) { nueva = o.alta.hecha = true; contar('planta'); avisar('plantaHecha', baja(id)); } return nueva;
}

// ---------- Planos ----------
export const cabePlano = (id, p) => PLANOS[p].w <= PARCELAS[id].ancho && PLANOS[p].h <= PARCELAS[id].fondo;
/** Piezas de un plano ya colocadas en la parcela: abajo del todo y centradas. */
export function piezasPlano(id, p) {
  const P = PARCELAS[id], L = PLANOS[p], [dx, dy] = P.plano || [Math.floor((P.ancho - L.w) / 2), Math.max(0, P.fondo - L.h - 1)], poner = L => { const r = { suelo: {}, muro: {}, techo: {} };
  for (const c of ['suelo', 'techo']) for (const [k, v] of Object.entries(L[c])) { const [x, y] = partes(k); r[c][`${x + dx},${y + dy}`] = v; } for (const [k, v] of Object.entries(L.muro)) { const [d, x, y] = partes(k); r.muro[`${d},${x + dx},${y + dy}`] = v; } return r; }, r = poner(L); r.alta = poner(L.alta || plantaNueva()); return r;
}
/** Lo que falta por poner del plano elegido, en orden: suelo, paredes y tejado, y lo mismo arriba. Cada pieza: [capa, clave, pieza, '+' si es de arriba]. */
export function pendiente(id) {
  const o = obra(id); if (!o.plano) return []; const p = piezasPlano(id, o.plano), l = [];
  for (const [o_, p_, mas] of [[o, p, ''], [o.alta, p.alta, '+']]) for (const c of ['suelo', 'muro', 'techo']) for (const [k, v] of Object.entries(p_[c]).sort((a, b) => partes(b[0]).at(-1) - partes(a[0]).at(-1))) { const y = o_[c][k]; if (!mas && c === 'techo' && o.alta.suelo[k]) continue; if (!y || (v.h && y.h !== v.h) || (v.a && y.a !== v.a)) l.push([c, k, y ? { ...y, ...(v.h && { h: v.h }), ...(v.a && { a: v.a }) } : { ...v }, mas]); } return l;
}

// ---------- Pintura a la leche ----------
/** Gasta una pincelada; si el bote está vacío, abre otro con una leche. */
export function mojarPincel() { const p = juego.partida; if (p.pintura < 1) { if (!total('leche')) return false; gastar('leche', 1); p.pintura = PINCELADAS; } p.pintura--; return true; }
export const quedaPintura = () => juego.partida.pintura + total('leche') * PINCELADAS;

// ---------- Deshacer ----------
export const foto = id => { id = baja(id); const p = juego.partida; return JSON.stringify([p.obras[id], p.inventario, p.baul, p.monedas, p.pintura]); };
export function volver(id, t) { id = baja(id); const p = juego.partida, { hecha, alta } = p.obras[id]; [p.obras[id], p.inventario, p.baul, p.monedas, p.pintura] = JSON.parse(t); p.obras[id].hecha = hecha; p.obras[id].alta.hecha = alta.hecha; avisar('mochila'); }
