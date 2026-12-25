// Reglas de las fiestas: cuál toca hoy, dónde se monta, qué se compra y qué queda hecho de un año a otro.
import { ADORNOS_ARBOL, DIAS_ESPECIALES, DULCES, FIESTAS, MAX_ADORNOS, MONTONES, RECUERDO, REGALOS_NAVIDAD } from '../datos/fiestas.js';
import { MISIONES } from '../datos/misiones.js';
import { ESTACIONES } from '../datos/estaciones.js';
import { juego, fecha, levantada, llegado, personaje } from './estado.js';
import { dar } from './inventario.js';
import { contar, sumarAmistad } from './amistad.js';
import { avisar } from './eventos.js';

/** Estación cuya fiesta se celebra hoy, o null. */
export function fiestaHoy(p = juego.partida) { if (!p) return null; const f = fecha(p), F = FIESTAS[f.estacion.id]; return f.diaEstacion >= F.dias[0] && f.diaEstacion <= F.dias[1] ? f.estacion.id : null; }
/** ¿Está la gente reunida ahora? */
export function reunidos() { const id = fiestaHoy(), h = juego.partida?.minuto / 60; return id && h >= FIESTAS[id].hora && h < FIESTAS[id].fin ? id : null; }
/** Sitios de una fiesta, según lo que esté abierto en el pueblo. */
export function sitios(id) { const F = FIESTAS[id], si = F.si && levantada(F.si); return si ? { sitio: F.sitioSi, puesto: F.puestoSi, juego: F.juegoSi, gente: F.genteSi, fuera: true } : { sitio: F.sitio, puesto: F.puesto, juego: F.juego, gente: F.gente, fuera: false }; }
export const diaEspecial = () => { const f = fecha(); return DIAS_ESPECIALES[`${f.estacion.id},${f.diaEstacion}`]; };
export const estadoFiestas = () => juego.partida.fiestas;
/** Días que faltan para el comienzo de la fiesta de una estación (0: ya ha empezado). */
export function faltan(i) { const f = fecha(), F = FIESTAS[ESTACIONES[i].id], hoy = f.indice * 7 + f.diaEstacion; if (fiestaHoy() === ESTACIONES[i].id) return 0; return ((i * 7 + F.dias[0] - hoy) % 28 + 28) % 28; }

/** La primera vez de cada año que se hace la actividad de una fiesta, se gana un recuerdo. Devuelve el mueble o null. */
export function celebrar(id, suceso) {
  const s = estadoFiestas(), a = fecha().anio; contar(suceso); if (s.hecho[id] === a) return null; s.hecho[id] = a; const m = RECUERDO[id], b = juego.partida.baul; b[m] = (b[m] || 0) + 1; for (const k in juego.partida.vecinos) if (llegado(k)) sumarAmistad(k, 8); return m;
}
/** Compra ropa de fiesta: queda en el espejo, en Accesorios, y se estrena al momento. */
export function comprarRopa([campo, id]) { const p = juego.partida; if (!p.prendas.includes(id)) p.prendas.push(id); ponerse(campo, id); }
export function ponerse(campo, id) { const a = personaje().apariencia; a[campo] = a[campo] === id ? 'nada' : id; avisar('apariencia'); }

// ---------- Navidad ----------
export function adornar(tipo) { const a = estadoFiestas().arbol.adornos; if (!ADORNOS_ARBOL[tipo] || a.length >= MAX_ADORNOS) return false; a.push(tipo); contar('arbol'); avisar('arbol'); return true; }
export function desadornar() { if (estadoFiestas().arbol.adornos.pop()) avisar('arbol'); }
export const lucesArbol = v => { estadoFiestas().arbol.luces = v; avisar('arbol'); };
/** Muñecos de nieve de este invierno: [montón, aspecto]. Se derriten al acabar la estación. */
export function munecos() { const m = estadoFiestas().munecos, f = fecha(); if (f.estacion.id !== 'invierno') return []; if (m.anio !== f.anio) { m.anio = f.anio; m.hechos = []; } return m.hechos; }
export function hacerMuneco(i) { const l = munecos(); if (!MONTONES[i] || l.some(m => m[0] === i)) return false; l.push([i, Math.floor(Math.random() * 5)]); contar('muneco'); avisar('muneco', i); return true; }
/** Regalos por abrir: los hay el día 7 de invierno, de quienes ya viven en el pueblo y te conocen. */
export const regalosHoy = () => { const f = fecha(); return f.estacion.id === 'invierno' && f.diaEstacion === 7 && estadoFiestas().regalos !== f.anio ? Object.keys(REGALOS_NAVIDAD).filter(k => llegado(k) && juego.partida.vecinos[k].visto) : []; };
export function abrirRegalos() {
  const l = regalosHoy(), p = juego.partida; if (!l.length) return []; estadoFiestas().regalos = fecha().anio;
  for (const k of l) { const r = REGALOS_NAVIDAD[k]; for (const [c, n] of Object.entries(r.da || {})) dar(c, n); if (r.mueble) p.baul[r.mueble] = (p.baul[r.mueble] || 0) + 1; sumarAmistad(k, 15); } avisar('arbol'); return l;
}
export const dulcesDe = id => Object.entries(DULCES).filter(([, d]) => d.de === id);
export const esDeFiesta = id => !!MISIONES[id].fiestaDe;
