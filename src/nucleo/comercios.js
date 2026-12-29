// Las tiendas de los vecinos en Valdetoldos: quién abre cada mañana, a quién aconsejar, encargos y precios.
import { azarDe, DIA_APERTURA, EN_VENTA, GUSTA_DE, LIBROS, LOTES, NOCHES_DUDA, NOCHES_OBRA, OFICIO, PROYECTOS, TENDEROS } from '../datos/comercios.js';
import { PRODUCTOS, TIPOS, crearNegocio } from '../datos/negocio.js';
import { CULTIVOS } from '../datos/cultivos.js';
import { PECES, SILVESTRE } from '../datos/silvestre.js';
import { EDIFICIOS } from '../datos/mapa.js';
import { CASAS_VECINOS, VECINOS } from '../datos/vecinos.js';
import { MUEBLES } from '../datos/muebles.js';
import { juego, fecha, levantada, llegado } from './estado.js';
import { cuantos, dar, ficha, gastar, pagar, precioVenta, total } from './inventario.js';
import { contar, sumarAmistad } from './amistad.js';
import { avisar } from './eventos.js';
import { ventasDeAyudantes } from './negocio.js';
import { elegir } from './util.js';

const K = () => juego.partida.comercios;
const proyecto = quien => PROYECTOS.find(p => p.quien === quien);
export const dueno = quien => VECINOS[quien] || TENDEROS[quien];
export const nombreDueno = quien => dueno(quien).nombre;
export const loteDe = quien => LOTES.find(id => K().lotes[id]?.quien === quien);
export const abiertas = () => LOTES.filter(id => K().lotes[id]?.hecha);
export const nombreTienda = id => { const c = K().lotes[id]; return proyecto(c.quien).dudas[c.tipo] || TIPOS[c.tipo].nombre; };
/** Quien tiene tienda hecha y ya te conoce la atiende por la mañana. */
export const HORAS_TIENDA = [10, 13];
export function atiende(quien) { const id = juego.partida && VECINOS[quien] && juego.partida.vecinos[quien].visto && loteDe(quien); return id && K().lotes[id].hecha && levantada('toldos') ? id : null; }

// ---------- Edificios: cada solar toma el aspecto de la tienda que haya ----------
const mu = (id, x, y, g = 0, c = MUEBLES[id].colores[0]) => ({ id, x, y, g, c });
/** Pone nombre, fachada e interior a los solares según la partida. */
export function vestirLotes() {
  for (const id of LOTES) {
    const b = EDIFICIOS.find(q => q.id === id), c = juego.partida && K().lotes[id]; delete CASAS_VECINOS[id]; if (!c) { b.nombre = ''; b.texto = ''; continue; }
    const O = OFICIO[c.tipo], [suelo, cs, pared, cp] = O.sala, n = LOTES.indexOf(id), madera = MUEBLES.mostrador.colores[n % 3];
    Object.assign(b, { nombre: nombreTienda(id), estilo: { escaparate: true, ...O.estilo, chimenea: n % 3 === 1 }, texto: `${nombreTienda(id)}, la ${TIPOS[c.tipo].nombre.toLowerCase()} de ${nombreDueno(c.quien)}.` });
    CASAS_VECINOS[id] = { nivel: 1, tienda: id, suelo: { tipo: suelo, color: cs }, pared: { tipo: pared, color: cp }, muebles: [mu('mostrador', 3, 1, 0, madera), mu('ventana', 1, -1), mu('ventana', 7, -1), mu('lampara', 9, 6), mu('planta', 0, 6), ...TIPOS[c.tipo].muebles.filter(m => m[0] !== 'pizarra').map(([k, x, y, g = 0]) => mu(k, x, y, g))] };
  }
}

// ---------- Cada mañana ----------
const libreYa = () => LOTES.find(id => !K().lotes[id]);
const enObra = () => LOTES.find(id => K().lotes[id] && !K().lotes[id].hecha);
function construir(quien, tipo, consejo = false, hecha = false) { const id = libreYa(); K().lotes[id] = { quien, tipo, dia: juego.partida.dia, hecha, consejo }; return id; }
function proponer() { const k = K(); if (k.propuesta || !libreYa()) return; const p = PROYECTOS.find(q => !loteDe(q.quien) && (TENDEROS[q.quien] || llegado(q.quien))); if (p) k.propuesta = { quien: p.quien, dia: juego.partida.dia, tipo: null }; }
/** Se abre Valdetoldos: hay tres tiendas, otra a medio hacer y alguien con dudas. */
export function abrirToldos() {
  const k = K(); if (k.abre != null) return; k.abre = juego.partida.dia; for (const q of PROYECTOS.slice(0, 3)) construir(q.quien, Object.keys(q.dudas)[0], false, true); construir(PROYECTOS[3].quien, Object.keys(PROYECTOS[3].dudas)[0]); proponer(); vestirLotes();
}
export function amaneceComercios() {
  const p = juego.partida, k = K(); k.nuevas = []; const g = ventasDeAyudantes(); if (g) k.nuevas.push(`Lía ha vendido ${g} monedas en Valdetoldos`);
  if (k.abre == null) { if (p.dia >= DIA_APERTURA) { abrirToldos(); k.nuevas.push('Han abierto las primeras tiendas de Valdetoldos'); } return; }
  const id = enObra(); if (id && p.dia - k.lotes[id].dia >= NOCHES_OBRA) { k.lotes[id].hecha = true; k.nuevas.push(`${nombreDueno(k.lotes[id].quien)} abre hoy ${nombreTienda(id)} en Valdetoldos`); }
  const q = k.propuesta; if (q && !enObra() && (q.tipo || p.dia - q.dia >= NOCHES_DUDA)) { construir(q.quien, q.tipo || Object.keys(proyecto(q.quien).dudas)[p.dia % 2], !!q.tipo); k.propuesta = null; }
  proponer(); vestirLotes();
}
/** Quién espera un consejo: { quien, dudas, pide, gracias } o null. */
export function duda(quien) { const q = juego.partida && K().propuesta; return q && !q.tipo && (!quien || q.quien === quien) ? { ...proyecto(q.quien), nombre: nombreDueno(q.quien) } : null; }
export function aconsejar(tipo) { const q = K().propuesta; if (!q || q.tipo) return; q.tipo = tipo; if (VECINOS[q.quien]) sumarAmistad(q.quien, 25); if (!enObra()) { construir(q.quien, tipo, true); K().propuesta = null; proponer(); vestirLotes(); avisar('comercios'); } contar('consejo'); avisar('misiones'); }

// ---------- Comprar y vender ----------
const hoy = () => { const h = K().hoy; if (h.dia !== juego.partida.dia) K().hoy = { dia: juego.partida.dia, encargos: [], tomado: [], vendido: {} }; return K().hoy; };
/** Quien te hizo caso te cobra un poco menos. */
const rebaja = id => (K().lotes[id].consejo ? 0.9 : 1);
export const oferta = id => { const l = generoDe(id); return elegir(l, azarDe(id, juego.partida.dia)); };
export const generoDe = id => Object.keys(PRODUCTOS).filter(k => PRODUCTOS[k].tipo === K().lotes[id].tipo && !['cafe', 'te', 'zumo', 'chocolate', 'batido'].includes(k)).map(k => `art_${k}`);
export const precioArticulo = (id, a) => Math.round(PRODUCTOS[a.slice(4)].precio * 1.1 * rebaja(id) * (oferta(id) === a ? 0.7 : 1));
export const precioGenero = (id, k) => Math.round((ficha(k).venta ? Math.max(ficha(k).venta * 2.2, 8) : 8) * rebaja(id));
export const precioMuebleEn = (id, k) => Math.round(MUEBLES[k].precio * 0.85 * rebaja(id));
export function comprar(id, precio, darlo) { if (!pagar(precio)) return false; darlo(); avisar('comprar'); contar('comercio'); return true; }
/** Lo que hay en tu mochila que esta tienda paga mejor. Compra hasta seis de cada cosa al día. */
export const TOPE_COMPRA = 6, MEJOR = 1.2;
export const quiere = id => { const [tipos] = OFICIO[K().lotes[id].tipo].compra; return Object.keys(juego.partida.inventario).filter(i => tipos.includes(ficha(i)?.tipo) && precioVenta(i) > 0); };
export const pagaPor = i => Math.max(precioVenta(i) + 1, Math.round(precioVenta(i) * MEJOR));
export const admite = (id, i) => Math.min(cuantos(i), TOPE_COMPRA - (hoy().vendido[`${id}${i}`] || 0));
export function vender(id, i, n) { n = Math.min(n, admite(id, i)); if (n <= 0) return 0; const g = pagaPor(i) * n, k = `${id}${i}`; dar(i, -n); hoy().vendido[k] = (hoy().vendido[k] || 0) + n; juego.partida.monedas += g; avisar('vender'); return g; }

/** El encargo de hoy de una tienda: algo que se pueda conseguir en esta estación, pagado al doble. */
export function encargo(id) {
  const t = K().lotes[id].tipo, a = azarDe(id, juego.partida.dia, 1), est = fecha().estacion.id, vale = c => c.estaciones.includes(est) && !c.sin && !c.rara && (!c.obra || levantada(c.obra)), de = (O, f = vale) => Object.keys(O).filter(k => f(O[k])).map(k => [k, O[k].venta]);
  const l = { tienda: () => [...de(CULTIVOS), ...de(PECES, c => !c.lugar && (!c.estaciones || c.estaciones.includes(est)))], cafeteria: () => de(CULTIVOS), heladeria: () => de(CULTIVOS), pasteleria: () => [...de(CULTIVOS), ...de(SILVESTRE)], jugueteria: () => [['madera', 9], ['arcilla', 11]], alfareria: () => [['arcilla', 11], ['piedra', 9]] }[t]?.() || de(SILVESTRE);
  const [cosa, venta] = elegir(l.length ? l : [['madera', 9]], a), q = venta > 60 ? 1 : 2 + Math.floor(a() * 3); return { cosa, q, pago: Math.round((venta * q * 2 + 20) / 5) * 5, hecho: hoy().encargos.includes(id) };
}
export function cumplirEncargo(id) { const e = encargo(id); if (e.hecho || total(e.cosa) < e.q) return false; gastar(e.cosa, e.q); hoy().encargos.push(id); juego.partida.monedas += e.pago; const { quien } = K().lotes[id]; if (VECINOS[quien]) sumarAmistad(quien, 15); contar('encargo'); return true; }
/** Tomar algo allí mismo: una vez al día en cada sitio. */
export const yaTomado = id => hoy().tomado.includes(id);
export function tomar(id) { const [, precio] = OFICIO[K().lotes[id].tipo].sirve; if (yaTomado(id) || !pagar(precio)) return false; hoy().tomado.push(id); contar('comercio'); return true; }
export const gustaDe = (quien, art) => GUSTA_DE[quien]?.includes(PRODUCTOS[art.slice(4)]?.tipo);

// ---------- Tus locales de Valdetoldos ----------
export function comprarLocal(id) { if (juego.partida.negocios[id] || !pagar(EN_VENTA[id].precio)) return false; juego.partida.negocios[id] = crearNegocio(); contar('segundoLocal'); avisar('negocio'); return true; }

// ---------- La biblioteca ----------
export const libroDeHoy = () => { const l = K().libro; return l.dia === juego.partida.dia ? l.id : null; };
export function leer(id) { if (libroDeHoy() || !LIBROS[id]) return false; K().libro = { dia: juego.partida.dia, id }; juego.partida.minuto = Math.min(1430, juego.partida.minuto + 45); contar('leer'); return true; }
