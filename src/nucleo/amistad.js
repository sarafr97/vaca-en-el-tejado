// Amistad, regalos, misiones y recados del tablón.
import { bancales } from './bancales.js';
import { OBRAS_PUEBLO } from '../datos/pueblo.js';
import { VECINOS, NIVELES_AMISTAD, FRASES_DE } from './vecinosTexto.js';
import { MISIONES, RECADOS } from '../datos/misiones.js';
import { CULTIVOS } from '../datos/cultivos.js';
import { SILVESTRE } from '../datos/silvestre.js';
import { RECETAS } from '../datos/recetas.js';
import { GUSTA_DE } from '../datos/comercios.js';
import { PRODUCTOS } from '../datos/negocio.js';
import { juego, fecha, levantada, vecinosAqui } from './estado.js';
import { ficha, dar } from './inventario.js';
import { fiestaHoy } from './fiestas.js';
import { avisar } from './eventos.js';
import { azarCon, elegir } from './util.js';
export { FRASES_DE };

const deVecino = id => juego.partida.vecinos[id];
export const corazones = id => NIVELES_AMISTAD.findLastIndex(n => deVecino(id).p >= n);
export function sumarAmistad(id, n) {
  const antes = corazones(id); deVecino(id).p = Math.min(NIVELES_AMISTAD.at(-1) + 40, deVecino(id).p + n); if (corazones(id) > antes) avisar('corazon', { id, nivel: corazones(id) });
}
export function saludar(id) {
  const v = deVecino(id), nuevo = !v.visto; v.visto = true; if (v.hablo !== juego.partida.dia) { v.hablo = juego.partida.dia; sumarAmistad(id, nuevo ? 20 : 12); } if (nuevo) avisar('saludar', id); return nuevo;
}

// ---------- Regalos ----------
const base = id => id.replace(/_[123]$/, '');
export const puedeRegalar = id => deVecino(id).regalo !== juego.partida.dia;
export const regalables = () => Object.keys(juego.partida.inventario).filter(i => ficha(i) && !['semilla', 'despensa', 'material'].includes(ficha(i).tipo));
export function regalar(id, cosa) {
  const V = VECINOS[id], k = base(cosa); let que = V.encanta.includes(k) ? 'encanta' : V.agrada.includes(k) ? 'agrada' : V.rechaza.includes(k) ? 'rechaza' : 'normal';
  if (ficha(cosa).tipo === 'especial') que = 'encanta'; if (ficha(cosa).tipo === 'articulo') que = GUSTA_DE[id]?.includes(PRODUCTOS[cosa.slice(4)].tipo) ? 'encanta' : 'agrada'; dar(cosa, -1); deVecino(id).regalo = juego.partida.dia; sumarAmistad(id, { encanta: 45, agrada: 25, normal: 12, rechaza: 3 }[que] + (ficha(cosa).estrellas === 3 ? 10 : 0)); return que;
}

// ---------- Entregas: una cosa concreta o una clase entera ----------
const CLASE = { '*plato': ['plato', 'platos cocinados'], '*pez': ['pez', 'peces'], '*campo': ['silvestre', 'cosas del campo'], '*cosecha': ['cosecha', 'cosechas'], '*granja': ['granja', 'productos de tu granja'] };
const valen = k => Object.keys(juego.partida.inventario).filter(i => ficha(i) && (k[0] === '*' ? ficha(i).tipo === CLASE[k][0] : base(i) === k)).sort((a, b) => ficha(a).venta - ficha(b).venta);
export const tengo = k => valen(k).reduce((n, i) => n + juego.partida.inventario[i], 0);
export const nombreDe = k => (k[0] === '*' ? CLASE[k][1] : (ficha(k) || RECETAS[k]).nombre);
export const dibujoDe = k => (k[0] === '*' ? { '*plato': 'plato:ensalada', '*pez': 'trucha', '*campo': 'margarita', '*cosecha': 'zanahoria', '*granja': 'huevos' }[k] : RECETAS[k] ? `plato:${k}` : k);
function entregar(trae) { for (let [k, n] of Object.entries(trae)) for (const i of valen(k)) while (n > 0 && juego.partida.inventario[i]) { dar(i, -1); n--; } }

// ---------- Misiones ----------
const casas = () => Object.values(juego.partida.obras).filter(o => o.hecha).length;
export const estadoDe = id => juego.partida.misiones[id];
export const lista = id => { const m = MISIONES[id], e = estadoDe(id); return m.trae ? Object.entries(m.trae).every(([k, n]) => tengo(k) >= n) : e?.n >= m.cuenta[1]; };
/** Misión que un vecino puede ofrecer ahora mismo. */
export const ofrece = quien => Object.keys(MISIONES).find(id => { const m = MISIONES[id]; return m.quien === quien && !estadoDe(id) && (m.antes || []).every(a => estadoDe(a)?.e === 'hecha') && corazones(quien) >= (m.corazones || 0) && (m.si || []).every(levantada) && (!m.fiestaDe || m.fiestaDe === fiestaHoy()) && (!m.estaciones || m.estaciones.includes(fecha().estacion.id)); });
export const activas = quien => Object.keys(MISIONES).filter(id => estadoDe(id)?.e === 'activa' && (!quien || MISIONES[id].quien === quien));
const casasFuera = p => Object.values(p.obras).reduce((n, o) => n + o.muebles.filter(m => m.k).length, 0);
export function aceptar(id) { const p = juego.partida, ya = { adoptar: p.mascotas.length, construir: p.granja.gallinero + p.granja.establo + p.granja.colmenar + casasFuera(p), terma: 0, estacionTren: p.tren.estaciones.length, obraTren: Object.keys(p.crece.hechas).filter(k => OBRAS_PUEBLO[k]?.tren).length, corral: casasFuera(p), bancal: bancales().length, casa: casas(), habitacion: Object.keys(p.interiores.casa.salas || {}).filter(k => k !== 'alta').length, planta: +(!!p.interiores.casa.salas?.alta || Object.values(p.obras).some(o => o.alta.hecha)), gente: p.personajes.length, tarea: +p.personajes.some((q, i) => i !== p.activo && !['libre', 'conmigo'].includes(q.tarea)), obraPueblo: Object.keys(p.crece.hechas).length, segundoLocal: Object.keys(p.negocios).length, faro: +levantada('faro'), hibrido: Object.keys(p.especiales.sabidos).length, estatuas: +p.zonas.cofre, mosaico: p.zonas.mosaico, cometa: +(p.zonas.cometa != null), ...Object.fromEntries([['gigante', 'giga:'], ['raro', 'raro:'], ['mutacion', 'mut:']].map(([k, c]) => [k, Object.keys(p.coleccion).filter(q => q.startsWith(c)).length])) }[MISIONES[id].cuenta?.[0]] || 0; p.misiones[id] = { e: 'activa', n: ya }; const s = juego.partida.seguir; if (!s || estadoDe(s)?.e !== 'activa' || s === 'h1' || MISIONES[id].historia) juego.partida.seguir = id; avisar('misiones'); }
export function completar(id) {
  const m = MISIONES[id], p = juego.partida, r = m.premio; if (m.trae) entregar(m.trae); p.misiones[id] = { e: 'hecha', n: 0 };
  p.monedas += r.monedas || 0; for (const [k, n] of Object.entries(r.da || {})) dar(k, n); if (r.mueble) p.baul[r.mueble[0]] = (p.baul[r.mueble[0]] || 0) + r.mueble[1]; if (r.cana) p.cana = true; if (r.herramientas) p.herramientas = r.herramientas; if (r.receta && !p.sabidas.includes(r.receta)) p.sabidas.push(r.receta);
  if (m.quien && r.amistad) sumarAmistad(m.quien, r.amistad); if (p.seguir === id) p.seguir = activas().sort((a, b) => !!MISIONES[b].historia - !!MISIONES[a].historia)[0] || null; avisar('misiones'); avisar('completada', id);
}
/** Suma un suceso a las misiones que cuentan cosas. */
export function contar(suceso, n = 1) {
  if (!juego.partida) return; let cambio = false;
  for (const id of activas()) { const m = MISIONES[id], e = estadoDe(id); if (m.cuenta?.[0] !== suceso) continue; e.n = suceso === 'saludar' ? Object.values(juego.partida.vecinos).filter(v => v.visto).length : suceso === 'casa' ? casas() : suceso === 'gente' ? juego.partida.personajes.length : e.n + n; cambio = true; if (m.sola && e.n >= m.cuenta[1]) completar(id); }
  if (cambio) avisar('misiones');
}
export const progreso = id => { const m = MISIONES[id]; return m.cuenta ? [[m.cuenta[0], Math.min(estadoDe(id)?.n || 0, m.cuenta[1]), m.cuenta[1]]] : Object.entries(m.trae).map(([k, n]) => [k, Math.min(tengo(k), n), n]); };

// ---------- Tablón: tres recados cada mañana, solo de cosas que se pueden conseguir ----------
export function recadosDeHoy() {
  const p = juego.partida, r = p.recados; if (r.dia === p.dia) return r.lista;
  const azar = azarCon(p.dia * 7919 + 3), est = fecha().estacion.id, gente = vecinosAqui(), usadas = new Set();
  const cosas = [...Object.entries(CULTIVOS).filter(([, c]) => c.estaciones.includes(est) && !c.rara).map(([k, c]) => [k, c.venta]), ...Object.entries(SILVESTRE).filter(([, c]) => c.estaciones.includes(est) && !c.sin && (!c.obra || levantada(c.obra))).map(([k, c]) => [k, c.venta]), ...Object.entries(RECETAS).filter(([k, c]) => (!c.de || p.sabidas.includes(k)) && Object.keys(c.usa).every(i => (!CULTIVOS[i] || CULTIVOS[i].estaciones.includes(est)) && (i !== 'miel' || p.coleccion.miel))).map(([k, c]) => [k, c.venta])];
  r.dia = p.dia; r.lista = [0, 1, 2].map(() => {
    let c, quien; do { c = elegir(cosas, azar); } while (usadas.has(c[0])); usadas.add(c[0]); do { quien = elegir(gente, azar); } while (VECINOS[quien].rechaza.includes(c[0])); gente.splice(gente.indexOf(quien), 1);
    const q = RECETAS[c[0]] ? 1 : 2 + Math.floor(azar() * 3); return { quien, id: c[0], q, f: Math.floor(azar() * RECADOS[quien].length), pago: Math.round((c[1] * q * 1.5 + 15) / 5) * 5, hecho: false };
  }); return r.lista;
}
export function cumplirRecado(r) { if (r.hecho || tengo(r.id) < r.q) return false; entregar({ [r.id]: r.q }); r.hecho = true; juego.partida.monedas += r.pago; sumarAmistad(r.quien, 18); avisar('misiones'); return true; }
