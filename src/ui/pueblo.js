// El plano de la plaza: obras del pueblo, lo que falta en cada una, su estreno y quién se muda.
import { OBRAS_PUEBLO } from '../datos/pueblo.js';
import { MATERIALES, PARCELAS } from '../datos/construir.js';
import { VECINOS } from '../datos/vecinos.js';
import { juego, sesion } from '../nucleo/estado.js';
import { al } from '../nucleo/eventos.js';
import { guardar } from '../nucleo/guardado.js';
import { cuantos } from '../nucleo/inventario.js';
import { contar } from '../nucleo/amistad.js';
import * as P from '../nucleo/pueblo.js';
import { suena } from '../nucleo/sonido.js';
import { el } from '../nucleo/util.js';
import { icono } from '../arte/alimentos.js';
import { cara, luego } from './charla.js';
import { abrirVentana, aviso, hablar } from './ventana.js';
import { ICONOS } from './iconos.js';

const lista = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0];
/** Tarjeta de una obra. alFin: qué hacer cuando con lo aportado se termina. */
export function tarjeta(id, alCambiar, alFin) {
  const O = OBRAS_PUEBLO[id], hecha = P.levantada(id), antes = P.pendientes(id), puede = P.aportable(id), hay = Object.keys(puede).length > 0;
  const aportar = () => { const { n, fin } = P.aportar(id); if (!n) return; suena(fin ? 'cae' : 'talar'); if (fin) { alFin(id); return; } aviso(`Has aportado ${n} ${n === 1 ? 'pieza' : 'piezas'}`); guardar(); alCambiar(); };
  const cuesta = hecha || !O.usa.monedas ? 0 : P.falta(id, 'monedas'), materiales = !hecha && Object.keys(O.usa).some(m => m !== 'monedas' && P.falta(id, m) > 0), pagar = () => { const fin = P.pagarObra(id); if (fin === null) return; suena('moneda'); if (fin) { alFin(id); return; } aviso('Pagado. Faltan los materiales'); guardar(); alCambiar(); };
  return el('article', { class: 'obra-pueblo' + (hecha ? ' hecha' : antes.length ? ' cerrada' : '') },
    el('div', { class: 'obra-titulo' }, el('h3', {}, O.nombre), hecha ? el('em', {}, 'Terminada') : !antes.length && P.parte(id) > 0 && el('em', {}, `${Math.round(P.parte(id) * 100)} %`)),
    el('p', {}, hecha ? O.da : O.texto), !hecha && el('p', { class: 'da' }, O.da),
    !hecha && el('div', { class: 'pide' }, Object.entries(O.usa).map(([m, t]) => { const d = P.dado(id, m); const oro = m === 'monedas'; return el('div', { class: 'medida' }, oro ? el('span', { class: 'moneda-obra', svg: ICONOS.moneda }) : icono(m, 34), el('span', { class: 'que' }, oro ? 'Monedas' : MATERIALES[m].nombre), el('i', {}, el('b', { style: { width: `${d / t * 100}%` } })), el('span', {}, d >= t ? 'Listo' : oro ? `Cuesta ${t}` : `${d}/${t}, tienes ${cuantos(m)}`)); })),
    !hecha && (antes.length ? el('p', { class: 'nota' }, `Antes hay que terminar: ${lista(antes.map(a => OBRAS_PUEBLO[a].nombre.toLowerCase()))}.`)
      : el('div', { class: 'fila' }, el('button', { class: 'boton' + (hay ? ' principal' : ''), disabled: !hay, onclick: aportar }, hay ? 'Aportar lo que tengo' : materiales ? 'No llevas nada de lo que falta' : 'Materiales completos'), cuesta > 0 && el('button', { class: 'boton' + (juego.partida.monedas >= cuesta ? ' principal' : ''), disabled: juego.partida.monedas < cuesta, onclick: pagar }, juego.partida.monedas < cuesta ? `Faltan ${cuesta - juego.partida.monedas} monedas` : `Pagar ${cuesta} monedas`))));
}
/** Buscar inquilina para una casa que haya construido quien juega. */
function casaLibre(alCambiar) {
  const q = juego.partida.crece.inquilina, libres = P.casasLibres();
  return el('article', { class: 'obra-pueblo' + (q ? ' hecha' : '') }, el('div', { class: 'obra-titulo' }, el('h3', {}, 'Una casa tuya, con alguien dentro'), q && el('em', {}, 'Ocupada')),
    el('div', { class: 'invita' }, cara('candela', 72), el('p', {}, q ? `Candela vive en ${PARCELAS[q.parcela].nombre.toLowerCase()}, en la casa que construiste.` : `Candela, una música que va de paso, busca dónde quedarse. ${libres.length ? 'Tienes sitio para ella. ¿La invitas?' : 'Construye una casa en una de tus parcelas, ponle una cama e invítala.'}`)),
    !q && libres.length > 0 && el('div', { class: 'fila' }, libres.map(k => el('button', { class: 'boton principal', onclick: () => { P.invitar(k); suena('premio'); aviso('Candela llegará mañana por la mañana'); guardar(); alCambiar(); } }, `Invitar a ${PARCELAS[k].nombre.toLowerCase()}`))));
}
export function abrirPlano(mundo) {
  const hoja = el('div', { class: 'cuerpo obras-pueblo' }); let cerrar = null;
  const pintar = () => { const y = hoja.scrollTop, ids = Object.keys(OBRAS_PUEBLO).filter(id => !OBRAS_PUEBLO[id].tren), peso = id => (P.levantada(id) ? 2 : P.pendientes(id).length ? 1 : 0), fin = id => { cerrar(); estreno(id, mundo); };
    hoja.replaceChildren(el('p', {}, `Cada obra mejora un camino o añade algo al pueblo. Aporta materiales poco a poco: nada caduca. Terminadas: ${ids.filter(P.levantada).length} de ${ids.length}.`), ...ids.filter(id => peso(id) === 0).map(id => tarjeta(id, pintar, fin)), casaLibre(pintar), el('article', { class: 'obra-pueblo' }, el('div', { class: 'obra-titulo' }, el('h3', {}, 'Un tren para todo el mapa'), el('em', {}, `${Object.keys(OBRAS_PUEBLO).filter(id => OBRAS_PUEBLO[id].tren && P.levantada(id)).length} de ${Object.keys(OBRAS_PUEBLO).filter(id => OBRAS_PUEBLO[id].tren).length}`)), el('p', {}, 'Se construye pieza a pieza en su taller, al sur del pueblo, donde empieza la playa.')), ...ids.filter(id => peso(id)).sort((a, b) => peso(a) - peso(b)).map(id => tarjeta(id, pintar, fin))); hoja.scrollTop = y; };
  pintar(); cerrar = abrirVentana({ titulo: 'Plano del pueblo', clase: 'puesto', contenido: hoja });
}
export function abrirObra(id, mundo) {
  const hoja = el('div', { class: 'cuerpo obras-pueblo' }); let cerrar = null; const pintar = () => hoja.replaceChildren(tarjeta(id, pintar, i => { cerrar(); estreno(i, mundo); }));
  pintar(); cerrar = abrirVentana({ titulo: 'Obra del pueblo', clase: 'pregunta una-obra', contenido: hoja });
}

/** Telón, martillazos y la cámara enseñando lo nuevo. */
export function estreno(id, mundo) {
  const O = OBRAS_PUEBLO[id], t = document.getElementById('telon'); sesion.ventanas++; t.textContent = 'Manos a la obra...'; t.classList.add('ver'); [500, 900, 1300, 1700].forEach(ms => setTimeout(() => suena('talar'), ms));
  setTimeout(() => {
    P.terminar(id); if (id === 'faro') contar('faro'); if (mundo.lugar) mundo.salir(false); mundo.parar(); mundo.estrenar(id); mundo.vista = { x: O.mira[0] - 24, z: O.mira[1] - 21, d: { empedrar: 21, faro: 19, molino: 17, embarcadero: 18, farolas: 20, parque: 11, fuentes: 10, petanca: 12 }[id] || O.cerca || 14 }; mundo.cam.ya = true; guardar();
  }, 750);
  setTimeout(() => { t.classList.remove('ver'); suena('premio'); setTimeout(() => { t.textContent = ''; }, 600); }, 2100);
  setTimeout(() => {
    sesion.ventanas--; const quien = (O.llegan || []).map(v => VECINOS[v].nombre), volver = () => { mundo.vista = null; mundo.encuadrar(); };
    const paginas = [O.da]; if (quien.length) paginas.push(`Hoy se seca la pintura. ${lista(quien)} ${quien.length > 1 ? 'llegan' : 'llega'} mañana por la mañana.`);
    hablar({ nombre: `¡Terminado! ${O.nombre}`, paginas, opciones: [{ texto: '¡Qué bien!', principal: true, accion: volver }] }); mundo.alVolver = volver;
  }, 3000);
}
export function montarPueblo(mundo) {
  // Si el aviso se cierra con Escape, la cámara vuelve igual
  setInterval(() => { if (mundo.vista && mundo.alVolver && !sesion.ventanas) { mundo.alVolver(); mundo.alVolver = null; } }, 300);
  al('dia', () => {
    const p = juego.partida, nuevos = Object.entries(VECINOS).filter(([, V]) => V.llega && (V.llega === 'parcela' ? p.crece.inquilina?.dia : p.crece.hechas[V.llega]) === p.dia - 1).map(([, V]) => V.nombre); if (!nuevos.length) return;
    luego(() => { suena('campanilla'); aviso(`${lista(nuevos)} ${nuevos.length > 1 ? 'ya viven' : 'ya vive'} aquí. ¡Ve a saludar!`); });
  });
}
