// Reglas del negocio: carta, pedidos, cobros, fama y encanto. Nadie se enfada ni se pierde nada.
import { TIPOS, PRODUCTOS, FAMA, MEJORAS, MARGEN_STOCK, HORA_ABRIR, HORA_CERRAR } from '../datos/negocio.js';
import { VECINOS } from '../datos/vecinos.js';
import { juego, sesion } from './estado.js';
import { ficha, dar, pagar, cuantos, total, gastar, precioVenta, talento } from './inventario.js';
import { sumarAmistad } from './amistad.js';
import { avisar } from './eventos.js';
import { elegir } from './util.js';

/** Los locales que pueden ser tuyos: el de la plaza y los dos de Valdetoldos, cuando se compran. */
export const LOCALES = ['local', 'local2', 'local3'];
export const esLocal = id => LOCALES.includes(id);
/** ¿Es tuyo ya? */
export const comprado = id => id === 'local' || !!juego.partida?.negocios[id];
/** El negocio de un local. Sin decir cuál, el último en el que se ha entrado. */
export const negocio = (id = sesion.local) => (id === 'local' ? juego.partida.negocio : juego.partida.negocios[id]);
/** Hace algo como si se estuviera en otro local. */
export function enLocal(id, f) { const antes = sesion.local; sesion.local = id; try { return f(); } finally { sesion.local = antes; } }
export const nivelFama = (n = negocio()) => FAMA.findLastIndex(f => n.fama >= f);
export const tieneMejora = id => negocio().mejoras.includes(id);
export const hoy = () => { const n = negocio(); if (n.hoy.dia !== juego.partida.dia) n.hoy = { dia: juego.partida.dia, clientes: 0, ventas: 0, propinas: 0, vecinos: [] }; return n.hoy; };
export const nombreLocal = (id = 'local') => { if (!comprado(id)) return 'Local en venta'; const n = juego.partida && negocio(id); return n?.tipo ? n.nombre || `${TIPOS[n.tipo].rotulo} ${id === 'local' ? juego.partida.pueblo : 'Valdetoldos'}` : 'Local vacío'; };
/** De 0 a 5: cuántos muebles distintos y adornos hay. Sube las propinas. */
export function encanto() { const m = juego.partida.interiores[sesion.local].muebles, tipos = new Set(m.map(q => q.id)).size, pared = m.filter(q => q.y < 0).length; return Math.min(5, Math.floor((tipos + Math.min(pared, 4) * 0.5) / 2.4)); }

// ---------- Carta ----------
export const productos = (tipo = negocio().tipo) => Object.keys(PRODUCTOS).filter(k => PRODUCTOS[k].tipo === tipo);
export const abierto = k => nivelFama() >= PRODUCTOS[k].nivel;
export const conCosas = k => Object.entries(PRODUCTOS[k].usa || {}).every(([i, n]) => total(i) >= n);
export const ofrecibles = () => productos().filter(k => abierto(k) && !negocio().quita.includes(k) && conCosas(k));
export const deMochila = () => { const t = TIPOS[negocio().tipo]; return negocio().stock ? Object.keys(juego.partida.inventario).filter(i => { const f = ficha(i); return f && t.stock.includes(f.tipo) && f.venta > 0; }) : []; };
export const esStock = c => !PRODUCTOS[c];
const base = c => c.replace(/_[123]$/, '');
export const nombreCosa = c => (PRODUCTOS[c] ? PRODUCTOS[c].nombre : ficha(c).nombre);
export const dibujoCosa = c => (PRODUCTOS[c] ? `neg:${c}` : ficha(c).tipo === 'plato' ? `plato:${base(c)}` : c);
export const precioCosa = c => (PRODUCTOS[c] ? Math.round(PRODUCTOS[c].precio * (talento('comercio') ? 1.1 : 1)) : Math.round(precioVenta(c) * MARGEN_STOCK));
export const sigueHabiendo = c => (esStock(c) ? cuantos(c) > 0 : conCosas(c));
/** Algo que pedir, distinto de "menos". Los vecinos prefieren lo que les gusta. */
export function pedido(vecino, menos) {
  const V = VECINOS[vecino], st = deMochila().filter(c => c !== menos && !V?.rechaza.includes(base(c))), pr = ofrecibles().filter(c => c !== menos), gusto = st.filter(c => V && [...V.encanta, ...V.agrada].includes(base(c)));
  if (gusto.length) return elegir(gusto); if (st.length && (Math.random() < 0.4 || !pr.length)) return elegir(st); return pr.length ? elegir(pr) : menos ?? null;
}
export const enHorario = () => { const h = juego.partida.minuto / 60; return h >= HORA_ABRIR && h < HORA_CERRAR; };

// ---------- Cobrar ----------
export function cobrar(cosa, estrellas, vecino) {
  const n = negocio(), h = hoy(), precio = precioCosa(cosa), antes = nivelFama();
  const propina = Math.round(precio * ([0, 0, 0.12, 0.3][estrellas] + (estrellas > 1 ? encanto() * 0.03 : 0) + (tieneMejora('gramola') ? 0.12 : 0)));
  if (esStock(cosa)) dar(cosa, -1); else { for (const [i, q] of Object.entries(PRODUCTOS[cosa].usa || {})) gastar(i, q); n.maestria[cosa] = Math.max(n.maestria[cosa] || 0, estrellas); }
  juego.partida.monedas += precio + propina; n.fama += [0, 2, 4, 6][estrellas]; n.clientes++; h.clientes++; h.ventas += precio; h.propinas += propina; if (vecino) { h.vecinos.push(vecino); sumarAmistad(vecino, 8 + estrellas * 4); }
  avisar('atendido', { cosa, estrellas }); if (nivelFama() > antes) avisar('fama', nivelFama());
  return { precio, propina };
}
/** Venta de quien atiende sin que haya que abrir: solo cosas de la carta, nunca de la mochila. Devuelve lo cobrado. */
export function ventaTranquila() {
  if (!negocio().tipo) return 0; const l = ofrecibles(); if (!l.length) return 0; const cosa = elegir(l), n = negocio(), h = hoy(), precio = precioCosa(cosa), antes = nivelFama();
  for (const [i, q] of Object.entries(PRODUCTOS[cosa].usa || {})) gastar(i, q); juego.partida.monedas += precio; n.fama++; n.clientes++; h.clientes++; h.ventas += precio; if (nivelFama() > antes) avisar('fama', nivelFama()); return precio;
}
export function mejorar(id) { const m = MEJORAS[id]; if (tieneMejora(id) || nivelFama() < (m.nivel || 0) || !pagar(m.precio)) return false; negocio().mejoras.push(id); avisar('negocio'); return true; }
/** Lo que venden por la mañana, sin ti, tus locales de Valdetoldos con ayudante. No cuenta el día en que abres en persona. */
export function ventasDeAyudantes() {
  let n = 0; for (const id of LOCALES.slice(1)) if (comprado(id)) enLocal(id, () => { const q = negocio(); if (!q.tipo || !tieneMejora('ayudante') || q.hoy.dia === juego.partida.dia - 1 && q.hoy.clientes) return; const g = 30 + nivelFama() * 14; juego.partida.monedas += g; n += g; }); return n;
}
export const estaAbierto = () => !!sesion.negocio;
