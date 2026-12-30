// Reglas de las personas de la partida: quién vive dónde, qué tarea tiene y cuánto ha hecho hoy.
import { CUENTAS, LUGARES, MAS_CON_TALENTO, MAX_PERSONAS, POR_CASA, TAREAS } from '../datos/equipo.js';
import { CULTIVOS } from '../datos/cultivos.js';
import { EDIFICIOS } from '../datos/mapa.js';
import { PARCELAS } from '../datos/construir.js';
import { CASILLA as C } from '../config.js';
import { juego } from './estado.js';
import { cuantos } from './inventario.js';
import { deTemporada, madura } from './huerta.js';
import { esEspecial } from './especiales.js';
import { casasHabitables } from './pueblo.js';
import { placa } from './hogar.js';
import { contar } from './amistad.js';
import { avisar } from './eventos.js';
import { NIEBLA } from '../datos/zonas.js';
import { bancales } from './bancales.js';
import { casasFuera, deEdificio } from './animales.js';

export const gente = () => juego.partida.personajes;
export const habitantes = casa => gente().filter(p => p.casa === casa);
/** Cómo se nombra una casa en una frase: con el nombre que se le haya puesto o por dónde está. */
export const nombreCasa = id => (id === 'casa' ? 'tu casa' : placa(id).nombre ? `«${placa(id).nombre}»` : `la casa de ${{ rio: 'la parcela del río', entrada: 'la parcela de la entrada', prado: 'el prado alto' }[id] || PARCELAS[id].nombre.toLowerCase()}`).replace('la casa de solar', 'la casa del solar');
/** Casas donde cabe alguien más, sin contar a quien se quiera mudar. */
export const conSitio = menos => ['casa', ...casasHabitables()].filter(id => habitantes(id).filter(p => p !== menos).length < POR_CASA && !(menos && menos.casa === id));
export const cabeAlguien = () => gente().length < MAX_PERSONAS && conSitio().length > 0;
export function sumarPersona({ nombre, talento, apariencia }) {
  if (!cabeAlguien()) return null; const casa = conSitio()[0], b = EDIFICIOS.find(q => q.id === 'casa'), P = PARCELAS[casa], [x, y] = P ? [P.cartel[0], P.cartel[1] + 0.6] : [b.x, b.y + 0.5];
  const p = { nombre, talento, apariencia, casa, tarea: 'libre', rutina: 'mixta', aficion: null, x: x * C, y: y * C, dir: 'abajo', hoy: jornada(), ayer: null }; gente().push(p); contar('gente'); avisar('equipo'); return p;
}
export function mudar(p, casa) { if (!conSitio(p).includes(casa)) return false; p.casa = casa; avisar('equipo'); return true; }
/** sitio: la zona a la que va (LUGARES), o null para la del pueblo. */
export function asignar(p, tarea, sitio = p.sitio || null) { if (p.tarea === tarea && (p.sitio || null) === sitio) return; const otra = p.tarea !== tarea; p.tarea = tarea; p.sitio = sitio; if (otra && !['libre', 'conmigo'].includes(tarea)) contar('tarea'); avisar('tarea', p); }

// ---------- Dónde trabaja ----------
/** ¿Está en el pueblo? En casillas. Ahí trabaja quien no tiene otro sitio. */
export const delPueblo = (x, y) => x > 0 && y > 0 && x < 59 && y < 43;
/** Zona del mapa en la que cae una huerta o un corral, o null si es el pueblo. En los huecos entre zonas, la más cercana. */
export function zonaDe(x, y) {
  if (delPueblo(x, y)) return null; if (y > 71 && x > 2 && x < 30) return 'embarcadero'; let z = null, d = Infinity;
  for (const [id, a, b, w, h] of NIEBLA) { const q = Math.hypot(Math.max(a - x, x - a - w, 0), Math.max(b - y, y - b - h, 0)); if (q < d && LUGARES[id] && id !== 'embarcadero') { d = q; z = id; } } return z;
}
export const TIENE_SITIO = { huerta: 'Huerta', animales: 'Granja' };
/** Huertas o granjas a las que se puede mandar a alguien, sin contar la del pueblo: { id, nombre, n, puntos: [[x, y]] en casillas, casas }. n: bancales o animales. */
export function sitios(tarea) {
  const m = new Map(); if (!TIENE_SITIO[tarea]) return []; const mete = (x, y, n, e) => { const id = zonaDe(x, y); if (!id) return; if (!m.has(id)) m.set(id, { id, nombre: `${TIENE_SITIO[tarea]} ${LUGARES[id]}`, n: 0, puntos: [], casas: [] }); const s = m.get(id); s.n += n; s.puntos.push([x, y]); if (e) s.casas.push(e); };
  if (tarea === 'huerta') for (const b of bancales()) mete(b.x, b.y, 1); else for (const c of casasFuera()) { const P = PARCELAS[c.id]; if (P) mete(P.x + c.m.x + 0.5, P.y + c.m.y + 0.5, deEdificio(c.e).length, c.e); }
  return [...m.values()];
}
/** El sitio de alguien, o null si va a la del pueblo (también si ya no queda nada en el suyo). */
export const sitioDe = p => (p.sitio && sitios(p.tarea).find(s => s.id === p.sitio)) || null;

// ---------- El día de cada cual ----------
/** gasto: de 0 a 1, lo que se ha llenado su jornada. c: lo hecho. */
export const jornada = () => ({ dia: juego.partida?.dia || 1, gasto: 0, c: {} });
export const deHoy = p => (p.hoy?.dia === juego.partida.dia ? p.hoy : (p.hoy = jornada()));
export const seLeDaBien = (p, tarea = p.tarea) => TAREAS[tarea].talentos.includes(p.talento);
export const cansancio = p => { const t = TAREAS[p.tarea].tope; return t ? 1 / Math.round(t * (seLeDaBien(p) ? MAS_CON_TALENTO : 1)) : 0; };
export const quedaJornada = p => deHoy(p).gasto + cansancio(p) <= 1.001;
export function apuntar(p, que, n = 1) { const c = deHoy(p).c; c[que] = (c[que] || 0) + n; }
export const cansar = p => { deHoy(p).gasto += cansancio(p); };
const juntar = l => (l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0] || '');
/** "12 plantas regadas y 3 recogidas", o nada. */
export const resumen = c => juntar(Object.entries(c || {}).filter(([k, n]) => CUENTAS[k] && n > 0).map(([k, n]) => `${n} ${CUENTAS[k][n === 1 ? 0 : 1]}`));

// ---------- Huerta ----------
/** Semilla que plantaría quien ayuda: la elegida si toca, o cualquiera de temporada. Las raras no las toca. */
export function semillaAyuda() { const s = juego.partida.semilla, vale = k => CULTIVOS[k] && !CULTIVOS[k].rara && deTemporada(k) && cuantos(`s_${k}`) > 0; return vale(s) ? s : Object.keys(CULTIVOS).find(vale) || null; }
export function faenaHuerta(q) { if (esEspecial(q)) return null; /* las raras se dejan para que las veas */ if (madura(q)) return 'recoger'; if (q.c) return q.r ? null : 'regar'; return q.a && semillaAyuda() ? 'plantar' : null; }
