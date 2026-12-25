// Reglas de los sucesos sorpresa: cuál toca, cuándo empieza y acaba, qué se gana y qué queda pendiente para otro día.
import { DIAS_OVNI, HITOS, LUGARES, PERDIDOS, PRECIO_DESEO, PROBABILIDAD, SUCESOS, TESOROS, TOTAL_SUCESOS, VARIEDAD_VERDE } from '../datos/sucesos.js';
import { juego, fecha } from './estado.js';
import { fiestaHoy } from './fiestas.js';
import { lluviaHoy } from './clima.js';
import { dar, pagar } from './inventario.js';
import { enviar } from './correo.js';
import { deEdificio, granja, sitioEn } from './animales.js';
import { avisar } from './eventos.js';
import { elegir } from './util.js';

const S = () => juego.partida.sucesos, ahora = () => juego.partida.minuto;
// e: 0 está por llegar, 1 está pasando, 2 ha terminado. d: datos propios del suceso
export const sucesoHoy = () => { const h = juego.partida && S().hoy; return h?.e === 1 ? h : null; };
export const activo = id => sucesoHoy()?.id === id;
export const vistos = () => Object.keys(S().vistos).filter(k => SUCESOS[k]);
/** Minutos que han pasado desde las 00:00 del día en que empezó el suceso: pasada la medianoche, más de 1440. */
const reloj = h => ahora() + (juego.partida.dia - h.dia) * 1440;

/** ¿Puede ocurrir hoy? Tiene en cuenta la estación, las fiestas y lo que ya está en marcha. */
export function puede(id, p = juego.partida) {
  const D = SUCESOS[id], s = p.sucesos; if (D.sin?.includes(fecha().estacion.id) || (D.tranquilo && fiestaHoy())) return false;
  return !({ perro: s.perro, tesoro: s.mapa != null, ovni: s.oveja, estrellas: s.meteoritos.length > 0 }[id]);
}
/** Elige uno entre los que cumplen la condición: primero los que aún no se han visto. */
function sacar(vale) { const l = Object.keys(SUCESOS).filter(k => puede(k) && vale(SUCESOS[k], k)); if (!l.length) return null; const v = S().vistos, menos = Math.min(...l.map(k => v[k] || 0)), a = l.filter(k => (v[k] || 0) === menos), b = a.filter(k => k !== S().ultimo); return elegir(b.length ? b : a); }
function preparar(id, desde) { S().hoy = { id, dia: juego.partida.dia, desde: Math.round(desde), e: 0, ver: false, d: datos(id) }; S().ultimo = id; }
function datos(id) {
  if (id === 'patitos') return { i: azar(LUGARES.patitos.perdido) }; if (id === 'arcoiris') return { i: azar(LUGARES.arcoiris) }; if (id === 'ranas') return { i: azar(LUGARES.ranas), n: [] }; if (id === 'vendaval') return { l: PERDIDOS.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 4), n: [] };
  if (id === 'ovejas') return { n: 0 }; if (id === 'globo') return { n: 0 }; if (id === 'patocasa') return { n: [] }; if (id === 'fantasma') return { n: 0 }; return {};
}
const ESTRENO = ['patitos', 'ranas', 'vaca', 'globo', 'ovni', 'estrellas'];
const azar = l => Math.floor(Math.random() * l.length);

/** Una vez al día: a lo mejor hoy pasa algo. La primera vez, seguro, enseguida y de los que se ven de lejos. */
function sortear() {
  const p = juego.partida, s = S(); if (p.dia < 2 || s.sorteo === p.dia) return; s.sorteo = p.dia; const primera = !s.primera, m = ahora(); if (!primera && Math.random() > PROBABILIDAD) { s.hoy = null; return; }
  const cabe = D => D.hora[1] * 60 > m + 70, id = (primera && sacar((D, k) => cabe(D) && ESTRENO.includes(k))) || sacar(cabe); if (!id) return; s.primera = true;
  const [a, b] = SUCESOS[id].hora, ini = Math.max(a * 60, m + (primera ? 8 : 30)), fin = primera ? ini : Math.min(b, 24) * 60 - 150; preparar(id, ini + Math.random() * Math.min(300, Math.max(0, fin - ini)));
}
/** Pedir una sorpresa en la fuente. noche: espera a que oscurezca. Devuelve el suceso, o null si ahora no puede ser. */
export function desear(noche) {
  const m = ahora(), id = sacar(D => (noche ? !!D.noche : D.hora[0] * 60 <= m + 15 && D.hora[1] * 60 > m + 90 && (!D.chubasco || !lluviaHoy())) && D !== SUCESOS[sucesoHoy()?.id]); if (!id || !pagar(PRECIO_DESEO)) return null;
  terminar(); preparar(id, Math.max(m, SUCESOS[id].hora[0] * 60)); return id;
}
/** Pone en marcha un suceso concreto ahora mismo (para las pruebas). */
export function provocar(id) { terminar(); preparar(id, ahora()); empezar(); }
function empezar() {
  const h = S().hoy; h.e = 1; if (SUCESOS[h.id].chubasco) { const t = ahora() / 60; S().chubasco = { dia: juego.partida.dia, desde: t - 0.3, hasta: t + 0.9 }; } avisar('suceso', h.id);
}
/** Se llama a menudo: empieza lo que toque y recoge lo que ya ha pasado de hora. */
export function mirarReloj() {
  let h = S().hoy; if (!h || h.e === 2) { if (S().sorteo !== juego.partida.dia) sortear(); return; } const t = reloj(h), fin = SUCESOS[h.id].hora[1] * 60;
  if (h.e === 0 && t >= h.desde) { if (t > fin - 20) h.e = 2; else empezar(); } else if (h.e === 1 && t > fin) terminar(true);
}
/** Se acaba sin haberlo resuelto. vence: porque ha pasado su hora, no porque se haya pedido otro. */
function terminar(vence = false) {
  const h = S().hoy; if (h?.e !== 1) return; h.e = 2; if (h.id === 'zorro' && vence) robar(); if (h.id === 'estrellas') caenEstrellas(); if (h.id === 'furgoneta' && h.d.compro) enviar('ramona', 1); avisar('sucesoFin', h.id);
}
/** Quien juega lo ha visto de cerca: ya cuenta en el Diario. */
export function ver(id = sucesoHoy()?.id) { const h = S().hoy; if (!id || (h?.id === id && h.ver)) return; if (h?.id === id) h.ver = true; const v = S().vistos, nuevo = !v[id]; v[id] = (v[id] || 0) + 1; if (nuevo) avisar('sucesoNuevo', id); }
/** Resuelto: se cierra y se entrega el premio. */
export function resolver(premios = []) { const h = S().hoy; if (h?.e !== 1) return; ver(h.id); h.d.hecho = true; h.e = 2; for (const [k, n] of premios) premio(k, n); avisar('sucesoFin', h.id); }
/** Entrega una cosa, un mueble ("mueble:gnomo") o monedas. */
export function premio(k, n = 1) { const p = juego.partida; if (k === 'monedas') p.monedas += n; else if (k.startsWith('mueble:')) { const m = k.slice(7); p.baul[m] = (p.baul[m] || 0) + n; } else dar(k, n); }

/** Lo que cambia al empezar otro día: lo de ayer se recoge y lo pendiente avanza. */
export function amaneceSucesos() {
  const s = S(), h = s.hoy, p = juego.partida; if (h && h.dia < p.dia) { const sigue = h.e < 2 && SUCESOS[h.id].hora[1] > 24 && reloj(h) < SUCESOS[h.id].hora[1] * 60; if (!sigue) { terminar(true); s.hoy = null; } }
  if (s.oveja && p.dia >= s.oveja.vuelve && s.oveja.a) { const a = { ...s.oveja.a, variedad: VARIEDAD_VERDE, f: 90 }; if (granja().establo) { granja().animales.push(a); avisar('ovejaVerde', a); } s.oveja = null; avisar('granja'); }
  if (s.meteoritos.length && p.dia > s.cayeron + 2) s.meteoritos = [];
}

// ---------- Lo que cada uno deja pendiente ----------
/** El OVNI se la lleva. a: una oveja tuya, o null si no era de nadie. */
export function abducir(a) { if (a) { const l = granja().animales; l.splice(l.indexOf(a), 1); avisar('granja'); } S().oveja = { vuelve: juego.partida.dia + DIAS_OVNI, a: a || null }; resolver([['tornillo', 1]]); }
export const ovejaEsperando = () => { const o = S().oveja; return !!o && !o.a && juego.partida.dia >= o.vuelve; };
/** La oveja verde sin dueño se queda contigo, si hay sitio en el establo. */
export function acoger(crear) { if (sitioEn('establo') < 1) return null; const a = crear('oveja', VARIEDAD_VERDE, { f: 85, dias: 1 }); S().oveja = null; avisar('granja'); return a; }
export const misOvejas = () => deEdificio('establo').filter(a => a.tipo === 'oveja' && a.edad == null);
export function robar(avisado = false) { const l = deEdificio('gallinero').filter(a => a.listo > 0); if (l.length) elegir(l).listo--; if (!avisado) enviar('zorro', 1); }
export const PUNTOS_METEORITO = [[21.4, 29.6], [27.8, 30.6], [18.2, 27], [32.2, 36.8], [24.4, 33.6], [35.8, 22.6]];
function caenEstrellas() { S().meteoritos = PUNTOS_METEORITO.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 5); S().cayeron = juego.partida.dia; avisar('meteoritos'); }
export function cogerMeteorito(i) { S().meteoritos = S().meteoritos.filter(q => q !== i); dar('meteorito', 1); }
export function darMapa() { const s = S(); s.mapa = azar(TESOROS); if (s.hoy?.id === 'tesoro') resolver(); }
export function desenterrar() { S().mapa = null; const l = [['monedas', 180], ['monedaantigua', 2]]; if (Math.random() < 0.5) l.push(['amatista', 1]); l.push(['mueble:cofre', 1]); l.forEach(([k, n]) => premio(k, n)); return l; }
/** Premios del Diario que ya se pueden recoger. */
export const hitosListos = () => HITOS.filter(h => vistos().length >= h.n && !S().hitos.includes(h.n));
export function cobrarHito(h) { if (!hitosListos().includes(h)) return; S().hitos.push(h.n); premio('monedas', h.monedas); premio(`mueble:${h.mueble}`, 1); }
export const quedanPorVer = () => TOTAL_SUCESOS - vistos().length;
