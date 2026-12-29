// El pueblo que crece: aportar materiales a las obras, abrir zonas y recibir vecinos.
import { OBRAS_PUEBLO } from '../datos/pueblo.js';
import { PARCELAS } from '../datos/construir.js';
import { juego, levantada, llegado } from './estado.js';
import { total, gastar, pagar } from './inventario.js';
import { contar } from './amistad.js';
import { avisar } from './eventos.js';
export { levantada, llegado };

const crece = () => juego.partida.crece;
export const dado = (id, m) => crece().dado[id]?.[m] || 0;
export const falta = (id, m) => OBRAS_PUEBLO[id].usa[m] - dado(id, m);
/** Obras que tienen que estar hechas antes y aún no lo están. */
export const pendientes = id => (OBRAS_PUEBLO[id].antes || []).filter(a => !levantada(a));
export const disponible = id => !levantada(id) && !pendientes(id).length;
export const parte = id => { const u = Object.entries(OBRAS_PUEBLO[id].usa).filter(q => q[0] !== 'monedas'), t = u.reduce((a, b) => a + b[1], 0), pide = OBRAS_PUEBLO[id].usa.monedas; if (levantada(id)) return 1; const n = u.reduce((n, [m]) => n + dado(id, m), 0) / t; return pide ? n * 0.8 + dado(id, 'monedas') / pide * 0.2 : n; };
/** Qué se puede aportar ahora con lo que hay en la mochila. */
export const aportable = id => Object.fromEntries(Object.keys(OBRAS_PUEBLO[id].usa).filter(m => m !== 'monedas').map(m => [m, Math.min(falta(id, m), total(m))]).filter(q => q[1] > 0));
/** Aporta todo lo que haya. Devuelve cuántas piezas y si con eso se termina. */
export function aportar(id) {
  if (!disponible(id)) return { n: 0, fin: false }; const que = aportable(id), d = crece().dado[id] ??= {}; let n = 0;
  for (const [m, q] of Object.entries(que)) { gastar(m, q); d[m] = (d[m] || 0) + q; n += q; } if (n) avisar('aportado', id);
  return { n, fin: Object.keys(OBRAS_PUEBLO[id].usa).every(m => falta(id, m) <= 0) };
}
/** Paga las monedas que pide una obra, de una vez. Devuelve si con eso se termina, o null si no alcanza. */
export function pagarObra(id) {
  const n = OBRAS_PUEBLO[id].usa.monedas ? falta(id, 'monedas') : 0; if (!disponible(id) || n <= 0 || !pagar(n)) return null;
  (crece().dado[id] ??= {}).monedas = OBRAS_PUEBLO[id].usa.monedas; avisar('aportado', id); return Object.keys(OBRAS_PUEBLO[id].usa).every(m => falta(id, m) <= 0);
}
export function terminar(id) { crece().hechas[id] = juego.partida.dia; delete crece().dado[id]; contar('obraPueblo'); if (OBRAS_PUEBLO[id]?.tren) contar('obraTren'); avisar('levantada', id); }
export const cuantasHechas = () => Object.keys(crece().hechas).length;

// ---------- Una vecina en la casa que has construido ----------
/** Parcelas con casa terminada y cama en las que no vive Candela: ahí caben dos personas de la partida. */
export const casasHabitables = () => Object.keys(PARCELAS).filter(k => { const o = juego.partida.obras[k]; return o.hecha && [...o.muebles, ...o.alta.muebles].some(m => m.id === 'cama') && crece().inquilina?.parcela !== k; });
/** De esas, las que están vacías: se puede invitar a alguien del pueblo. */
export const casasLibres = () => casasHabitables().filter(k => !juego.partida.personajes.some(p => p.casa === k));
export function invitar(parcela) { crece().inquilina = { parcela, dia: juego.partida.dia }; contar('invitar'); avisar('inquilina'); }
