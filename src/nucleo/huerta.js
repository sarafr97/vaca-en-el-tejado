// Reglas de la huerta. Cada parcela: a = arada, c = cultivo, d = noches crecidas, r = regada hoy (y v, g, b: ver nucleo/especiales.js).
import { CULTIVOS } from '../datos/cultivos.js';
import { MISTERIO } from '../datos/sucesos.js';
import { juego, fecha } from './estado.js';
import { cuantos, dar, talento } from './inventario.js';
import { cogerEspecial, esEspecial, limpiar, nocheEspecial, nombrePieza, semillaDeAbeja } from './especiales.js';
import { avisar } from './eventos.js';
import { elegir } from './util.js';
import { cultivos } from './bancales.js';

export const madura = p => p.c && p.d >= CULTIVOS[p.c].dias;
export const etapa = p => (madura(p) ? 3 : Math.min(2, Math.floor(p.d / CULTIVOS[p.c].dias * 3)));
export const deTemporada = id => CULTIVOS[id].estaciones.includes(fecha().estacion.id);

/** Qué toca hacer en una parcela: [acción, texto]. Sin acción, solo informa. */
export function siguiente(p) {
  if (!p.a) return ['labrar', 'Preparar la tierra'];
  if (!p.c) {
    const s = juego.partida.semilla;
    if (!s || !cuantos(`s_${s}`)) return ['elegir', 'Elegir semillas'];
    return deTemporada(s) ? ['plantar', `Plantar ${(CULTIVOS[s].semillas || CULTIVOS[s].nombre).toLowerCase()}`] : ['elegir', `${CULTIVOS[s].nombre}: no es su estación`];
  }
  const c = CULTIVOS[p.c];
  if (madura(p)) return ['recoger', `Recoger ${(esEspecial(p) ? nombrePieza(p) : c.nombre).toLowerCase()}`];
  if (!p.r) return ['regar', `Regar ${c.nombre.toLowerCase()}`];
  const n = c.dias - p.d; return [null, `${c.nombre}: ${n === 1 ? 'lista mañana' : `faltan ${n} noches`}`];
}
/** Hace lo que toca y devuelve lo ocurrido, para que el mundo lo dibuje. ayuda: { que, semilla } si lo hace otra persona de la partida. */
export function trabajar(p, ayuda) {
  const que = ayuda ? ayuda.que : siguiente(p)[0]; let sale;
  if (que === 'labrar') p.a = true;
  else if (que === 'plantar') { p.c = ayuda?.semilla || juego.partida.semilla; p.d = 0; dar(`s_${p.c}`, -1); }
  else if (que === 'regar') p.r = true;
  else if (que === 'recoger' && esEspecial(p)) { sale = cogerEspecial(p); avisar('especialCogido', sale); }
  else if (que === 'recoger') {
    const c = CULTIVOS[p.c]; sale = { id: p.c, n: c.da + (talento('huerta') && Math.random() < 0.35 ? 1 : 0) };
    if (p.c === 'misterio') { const [id, n] = elegir(MISTERIO); sale = { id, n }; } // solo se sabe al recogerla
    dar(sale.id, sale.n);
    if (!ayuda) { const k = semillaDeAbeja(p); if (k) avisar('abeja', k); }
    limpiar(p);
  }
  if (que) avisar('huerta', que);
  return { que, sale };
}
/** La lluvia riega toda la huerta. */
export function regarLluvia() { let n = 0; for (const p of cultivos()) if (p.a && !p.r) { p.r = true; n++; } if (n) avisar('riegaLluvia'); }
/** Cada noche crece lo regado, y el doble si ha llovido. Lo que no se riega solo espera. */
export function pasarNoche(llovio = false) {
  const nuevas = []; cultivos().forEach(p => { if (p.c && p.r && !madura(p)) { p.d = Math.min(CULTIVOS[p.c].dias, p.d + (llovio ? 2 : 1)); if (madura(p)) nuevas.push(p); } p.r = false; });
  const raras = nocheEspecial(nuevas); if (raras.length) avisar('brotaRaro', raras);
}
