// Reglas de los animales. Ninguno enferma, se escapa ni se pierde: si no se les atiende, se ponen tristes y producen menos.
import { MASCOTAS, GANADO, CARINO, MAX_MASCOTAS, EDIFICIOS_GRANJA, CARACTERES, ANIMOS, DIAS_CRIA, FELIZ_CRIA, TEJIDOS } from '../datos/animales.js';
import { CULTIVOS } from '../datos/cultivos.js';
import { SILVESTRE } from '../datos/silvestre.js';
import { juego, fecha } from './estado.js';
import { dar, pagar, total, gastar, cuantos } from './inventario.js';
import { contar } from './amistad.js';
import { avisar } from './eventos.js';
import { elegir, limitar } from './util.js';

const hoy = () => juego.partida.dia;
export const granja = () => juego.partida.granja;
export const variedad = o => (MASCOTAS[o.tipo] || GANADO[o.tipo]).variedades.find(v => v.id === o.variedad);
const id = () => `a${granja().sig++}`;
const usados = () => new Set([...juego.partida.mascotas, ...granja().animales].map(o => o.nombre));
export function nombreLibre(tipo) { const l = (MASCOTAS[tipo] || GANADO[tipo]).nombres, u = usados(), q = l.filter(n => !u.has(n)); return elegir(q.length ? q : l); }

// ---------- Mascotas ----------
export const carino = m => CARINO.findLastIndex(n => m.p >= n);
export const cabeMascota = () => juego.partida.mascotas.length < MAX_MASCOTAS;
export function adoptar({ tipo, variedad, nombre, acc }) {
  const p = juego.partida, m = { id: id(), tipo, variedad, nombre, acc, p: 0, mimo: 0, jugo: 0, premio: 0, sigue: true, hallo: [0, 0] };
  p.mascotas.push(m); p.baul.camita = (p.baul.camita || 0) + 1; avisar('mascotas'); contar('adoptar'); return m;
}
/** que: 'mimo', 'jugo' o 'premio'. Cada cosa suma cariño una vez al día; repetir también les gusta, claro. */
export function querer(m, que) {
  const antes = carino(m), nuevo = m[que] !== hoy(); if (nuevo) { m[que] = hoy(); m.p = Math.min(CARINO.at(-1) + 40, m.p + { mimo: 14, jugo: 18, premio: 16 }[que]); if (que !== 'premio') contar('mimar'); }
  if (carino(m) > antes) avisar('carino', m); return nuevo;
}
export const premiosDe = m => MASCOTAS[m.tipo].premios.filter(k => total(k) > 0);
export function darPremio(m, k) { gastar(k, 1); return querer(m, 'premio'); }
/** Cosas que perros y conejos encuentran: una al día con dos corazones, dos con cuatro. */
export function puedeHallar(m) { const n = carino(m); return m.tipo !== 'gato' && n >= 2 && (m.hallo[0] !== hoy() || m.hallo[1] < (n >= 4 ? 2 : 1)); }
export function hallar(m) {
  m.hallo = [hoy(), m.hallo[0] === hoy() ? m.hallo[1] + 1 : 1]; const est = fecha().estacion.id, de = o => Object.keys(o).filter(k => o[k].estaciones.includes(est) && !o[k].rara);
  return m.tipo === 'perro' ? { id: elegir(de(SILVESTRE)), n: 1 + (carino(m) >= 3) } : { id: `s_${elegir(de(CULTIVOS))}`, n: carino(m) >= 4 ? 3 : 2 };
}
/** El gato atrae clientes: cuánto se acorta la espera entre uno y otro. */
export const prisaClientes = () => Math.min(1, ...juego.partida.mascotas.filter(m => m.tipo === 'gato').map(m => [1, 1, 0.85, 0.76, 0.68, 0.6][carino(m)]));

// ---------- Edificios de la granja ----------
// Un edificio es 'gallinero', 'establo' o 'colmenar' (los de la granja de siempre) o uno construido en otro sitio: 'gallinero#clave'. Ese va como mueble de una obra, { id, k: su nombre, n: nivel }.
export const MAX_GANADO = 36, tipoCasa = e => e.split('#')[0];
/** Los construidos en otros sitios: { m, id: obra, e, tipo }. */
export const casasFuera = () => Object.entries(juego.partida.obras).flatMap(([id, o]) => o.muebles.filter(m => m.k).map(m => ({ m, id, e: m.k, tipo: tipoCasa(m.k) })));
const pieza = e => casasFuera().find(c => c.e === e)?.m;
export const nivelDe = e => (e.includes('#') ? pieza(e)?.n || 0 : granja()[e]);
export const casaDe = a => (a.casa && pieza(a.casa) ? a.casa : GANADO[a.tipo].casa);
/** ¿Vive fuera de la granja de siempre? Esos pastan solos todo el día. */
export const fuera = a => casaDe(a).includes('#');
/** Edificios donde cabría un animal, para mudarlo. */
export const otrasCasas = a => { const t = GANADO[a.tipo].casa; return [t, ...casasFuera().filter(c => c.tipo === t).map(c => c.e)].filter(e => e !== casaDe(a) && nivelDe(e) && sitioEn(e, true) > 0); };
export function mudar(a, e) { if (e.includes('#')) a.casa = e; else delete a.casa; avisar('granja'); }
export const plazas = e => (nivelDe(e) ? EDIFICIOS_GRANJA[tipoCasa(e)].niveles[nivelDe(e) - 1].plazas : 0);
export const deEdificio = e => granja().animales.filter(a => casaDe(a) === e);
export const siguienteNivel = e => (e.startsWith('colmenar#') ? null : EDIFICIOS_GRANJA[tipoCasa(e)].niveles[nivelDe(e)] || null);
export const sitioEn = (e, muda) => (!muda && granja().animales.length >= MAX_GANADO ? 0 : 1) && plazas(e) - deEdificio(e).length - (granja().cria && (granja().criaEn || GANADO[granja().cria].casa) === e ? 1 : 0) - (e === 'establo' && juego.partida.sucesos.oveja?.a ? 1 : 0); // la que se llevó el OVNI vuelve
export function construir(e) { const n = siguienteNivel(e); if (!n || !pagar(n.precio)) return false; if (e.includes('#')) pieza(e).n++; else granja()[e]++; avisar('granja'); contar('construir'); return true; }
export function nuevo(tipo, v, extra) { const a = { id: id(), tipo, variedad: v, nombre: nombreLibre(tipo), caracter: elegir(Object.keys(CARACTERES)), f: 50, comio: 0, mimo: 0, pasto: 0, dias: 0, listo: 0, q: 2, corta: false, edad: null, ...extra }; granja().animales.push(a); return a; }
/** Trae un animal ya crecido. La primera oveja viene con un telar. */
export function traer(tipo, v, e = GANADO[tipo].casa) {
  const G = GANADO[tipo]; if (sitioEn(e) < 1 || !pagar(G.precio)) return null; const a = nuevo(tipo, v, { dias: G.cada - 1, ...(e.includes('#') && { casa: e }) }), g = granja();
  if (tipo === 'oveja' && !g.telar) { g.telar = true; juego.partida.baul.telar = (juego.partida.baul.telar || 0) + 1; avisar('telar'); } avisar('granja'); return a;
}

// ---------- Cuidados ----------
export const esCria = a => a.edad != null;
export const animo = a => ANIMOS.find(n => a.f >= n[0])[1];
export const calidad = a => (a.f >= 75 ? 3 : a.f >= 45 ? 2 : 1);
export const comen = () => granja().animales.filter(a => a.tipo !== 'abejas');
export const conHambre = () => comen().filter(a => a.comio !== hoy());
/** Reparte pienso a los que tienen hambre, o solo a los de unos edificios. */
export function alimentar(casas) { const l = conHambre().filter(a => !casas || casas.includes(casaDe(a))), n = Math.min(l.length, cuantos('pienso')); if (!n) return []; dar('pienso', -n); l.slice(0, n).forEach(a => { a.comio = hoy(); }); avisar('cuidado', 'comida'); return l.slice(0, n); }
export const pradoAbierto = () => granja().prado === hoy();
export function abrirPrado() { granja().prado = hoy(); comen().forEach(a => { a.pasto = hoy(); }); avisar('cuidado', 'prado'); }
export function mimar(a) { if (a.mimo === hoy()) return false; a.mimo = hoy(); contar('mimar'); avisar('cuidado', 'mimo'); return true; }
/** Qué toca hacer con un animal: [acción, texto]. */
export function toca(a) {
  const G = GANADO[a.tipo]; if (a.listo && !esCria(a)) return ['coger', `${G.coger} ${a.nombre}`]; if (a.mimo !== hoy()) return ['mimar', `${G.mimar} ${a.nombre}`]; return ['ficha', `Ver a ${a.nombre}`];
}
export function coger(a) { const G = GANADO[a.tipo], r = { id: `${G.da}_${a.q}`, n: a.listo }; a.listo = 0; a.dias = 0; if (a.tipo === 'oveja') a.corta = true; dar(r.id, r.n); if (a.variedad === 'verde') dar('lanaverde', 1); contar('producto', r.n); avisar('cuidado', 'coger'); return r; }

// ---------- Crías ----------
export function parejas(tipo) { return granja().animales.filter(a => a.tipo === tipo && !esCria(a) && a.f >= FELIZ_CRIA); }
export const puedeCriar = (tipo, e = GANADO[tipo].casa) => !GANADO[tipo].sinCrias && !granja().cria && parejas(tipo).length >= 2 && sitioEn(e) > 0;
export function criar(tipo, e = GANADO[tipo].casa) { if (!puedeCriar(tipo, e)) return false; granja().cria = tipo; granja().criaEn = e.includes('#') ? e : null; avisar('granja'); return true; }

/** Al cambiar de día: ánimo, crecimiento, productos y nacimientos. */
export function nocheAnimales() {
  const g = granja(), ayer = hoy() - 1;
  for (const a of g.animales) {
    const G = GANADO[a.tipo], pide = CARACTERES[a.caracter].prefiere, extra = q => (pide === q ? 1.6 : 1), abejas = a.tipo === 'abejas';
    const come = a.comio === ayer, mimo = a.mimo === ayer, pasto = a.pasto === ayer || fuera(a); // pastar quita parte del hambre
    a.f = limitar(Math.round(a.f - 6 + (abejas ? (mimo ? 20 : 0) : (come ? 11 * extra('comida') : pasto ? 0 : -7) + (mimo ? 8 * extra('mimo') : 0) + (pasto ? 8 * extra('prado') : 0))), 0, 100);
    if (esCria(a)) { if (++a.edad >= DIAS_CRIA) { a.edad = null; a.dias = 0; avisar('crecido', a); } continue; }
    a.corta = false; if (++a.dias >= G.cada * (a.f < 20 ? 2 : 1) && a.listo < 3) { a.listo++; a.dias = 0; a.q = calidad(a); }
  }
  if (g.cria) { const t = g.cria, padres = parejas(t); g.cria = null; const l = padres.length ? padres : g.animales.filter(a => a.tipo === t); const a = nuevo(t, elegir(l).variedad, { edad: 0, f: 70, ...(g.criaEn && pieza(g.criaEn) && { casa: g.criaEn }) }); g.criaEn = null; avisar('nacimiento', a); }
  avisar('granja');
}

// ---------- Telar ----------
export const puedeTejer = k => total('lana') >= TEJIDOS[k].lana && !(TEJIDOS[k].prenda && juego.partida.prendas.includes(TEJIDOS[k].prenda[1]));
export function tejer(k, estrellas) {
  const t = TEJIDOS[k], p = juego.partida; gastar('lana', t.lana); if (t.cosa) dar(t.cosa, 1); if (t.mueble) p.baul[t.mueble] = (p.baul[t.mueble] || 0) + 1; if (t.prenda) p.prendas.push(t.prenda[1]);
  if (estrellas === 3) dar('lana_1', 1); contar('tejer'); avisar('tejer');
}
