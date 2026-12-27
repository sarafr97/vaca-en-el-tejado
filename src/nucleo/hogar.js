// Reglas de las casas donde vive tu gente: cómo se llaman, su placa y a qué horas hay alguien.
import { PARCELAS } from '../datos/construir.js';
import { AFICIONES, DE_TALENTO, EN_CASA, MAX_NOMBRE_CASA, PLACA_INICIAL, RUTINAS, SUENO } from '../datos/hogar.js';
import { VECINOS } from '../datos/vecinos.js';
import { todosLosMuebles } from './casa.js';
import { juego } from './estado.js';
import { avisar } from './eventos.js';

/** "Lola y Bruno", "Lola e Inés". */
export const unirNombres = l => (l.length < 2 ? l[0] || '' : `${l.slice(0, -1).join(', ')} ${/^h?i(?!e)/i.test(l.at(-1).normalize('NFD')) ? 'e' : 'y'} ${l.at(-1)}`);
export const viven = id => juego.partida.personajes.filter(p => p.casa === id);
const inquilina = id => (juego.partida.crece.inquilina?.parcela === id ? Object.values(VECINOS).find(V => V.llega === 'parcela') : null);
/** Nombres de quienes viven en una casa. */
export const quienes = id => [...viven(id), inquilina(id)].filter(Boolean).map(p => p.nombre);
export const placa = id => ({ ...PLACA_INICIAL, ...juego.partida?.casas[id] });
/** Lo que pone en la placa, o null si no vive nadie. */
export function tituloCasa(id) { if (!juego.partida || !PARCELAS[id]) return null; const l = quienes(id); return l.length ? placa(id).nombre || `Casa de ${unirNombres(l)}` : null; }
export function cambiarPlaca(id, q) { const n = { ...placa(id), ...q }; n.nombre = n.nombre.trim().slice(0, MAX_NOMBRE_CASA); juego.partida.casas[id] = n; avisar('placa', id); }

export const aficion = p => AFICIONES[p.aficion] ? p.aficion : DE_TALENTO[p.talento] || 'leer';
export const duerme = h => h >= SUENO[0] || h < SUENO[1];
export const horaDeCasa = (p, h) => RUTINAS[p.rutina || 'mixta'].casa.some(([a, b]) => h >= a && h < b);
export const actividad = que => AFICIONES[que] || EN_CASA[que];
/** Muebles que hay en una casa. "casa" es la de siempre, con todas sus habitaciones. */
export function mueblesDe(id) { const p = juego.partida; if (id === 'casa') return todosLosMuebles(p.interiores.casa); const o = p.obras[id]; return o ? [...o.muebles, ...o.alta.muebles] : []; }
/** ¿Tiene en casa con qué dedicarse a lo suyo? */
export const tieneAficion = p => { const l = mueblesDe(p.casa); return AFICIONES[aficion(p)].usa.some(u => l.some(m => m.id === u)); };
