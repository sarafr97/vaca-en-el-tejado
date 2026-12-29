// Las ventanas del tren: el taller donde se construye, las estaciones, subir, bajar y las cajas de cada mañana.
import { COLORES_TREN, ESTACIONES_TREN, OBRAS_TREN } from '../datos/tren.js';
import { MATERIALES } from '../datos/construir.js';
import { juego, sesion } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import { guardar } from '../nucleo/guardado.js';
import * as P from '../nucleo/pueblo.js';
import * as N from '../nucleo/tren.js';
import { suena } from '../nucleo/sonido.js';
import { el, elegir } from '../nucleo/util.js';
import { estreno, tarjeta } from './pueblo.js';
import { abrirVentana, aviso, hablar } from './ventana.js';
import { luego } from './charla.js';

const lista = l => l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0], corto = id => ESTACIONES_TREN.find(E => E.id === id).corto;
export function abrirTaller(mundo) {
  const hoja = el('div', { class: 'cuerpo obras-pueblo tren' }); let cerrar = null;
  const pintar = () => {
    const y = hoja.scrollTop, ids = N.etapas(), hechas = N.hechasTren(), peso = id => (P.levantada(id) ? 2 : P.pendientes(id).length ? 1 : 0), t = juego.partida.tren;
    const tarj = id => {
      const via = ['tren_estacion', 'tren_via1', 'tren_via2'].includes(id) && P.disponible(id), n = via ? N.estorbos(id).length : 0; if (!n) return tarjeta(id, pintar, i => { cerrar(); estreno(i, mundo); });
      return el('article', { class: 'obra-pueblo' }, el('div', { class: 'obra-titulo' }, el('h3', {}, OBRAS_TREN[id].nombre)), el('p', {}, `Por donde tiene que pasar hay ${n} ${n === 1 ? 'pieza tuya' : 'piezas tuyas'}. Si las recoges, los materiales vuelven a la mochila y los muebles, al baúl.`), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => { const q = N.recogerEstorbos(id); mundo.obras.pintarTodo(); suena('recoger'); aviso(`Recogido: ${q} ${q === 1 ? 'pieza' : 'piezas'}`); guardar(); pintar(); } }, 'Recoger lo que estorba')));
    };
    const aspecto = P.levantada('tren_chasis') && el('article', { class: 'obra-pueblo' }, el('div', { class: 'obra-titulo' }, el('h3', {}, 'A tu gusto')),
      el('label', { class: 'nombre-tren' }, 'Nombre', el('input', { value: t.nombre, maxLength: 16, placeholder: 'La Cafetera', onchange: e => { t.nombre = e.target.value.trim().slice(0, 16); avisar('tren'); guardar(); aviso(`La locomotora se llama ${N.nombreTren()}`); } })),
      el('div', { class: 'colores-tren', role: 'group', 'aria-label': 'Color del tren' }, COLORES_TREN.map(([n, k], i) => el('button', { class: 'color-tren' + (t.color === i ? ' puesto' : ''), 'aria-label': n, 'aria-pressed': String(t.color === i), title: n, style: { background: k }, onclick: () => { t.color = i; avisar('tren'); suena('poner'); guardar(); pintar(); } }))));
    hoja.replaceChildren(el('p', {}, hechas === ids.length ? 'El tren está completo. Queda subirse.' : `Trae materiales poco a poco: nada caduca. Lo que hagas se ve en la vía, aquí al lado. Llevas ${hechas} de ${ids.length}.`), ...[...ids.filter(id => peso(id) === 0).map(tarj), aspecto, ...ids.filter(id => peso(id)).sort((a, b) => peso(a) - peso(b)).map(tarj)].filter(Boolean)); hoja.scrollTop = y;
  };
  pintar(); cerrar = abrirVentana({ titulo: 'Taller del tren', clase: 'puesto', contenido: hoja });
}
/** Lista de estaciones para elegir. */
const botones = (otras, f) => el('div', { class: 'viajes de-tren' }, otras.map(E => el('button', { class: 'boton', onclick: () => f(E) }, E.corto)));
function subir(mundo) {
  const t = mundo.tren, otras = N.abiertas().filter(E => E.id !== t.en); if (!otras.length) { hablar({ nombre: N.nombreTren(), paginas: ['De momento no hay a dónde ir: falta vía.'] }); return; } let cerrar = null; const siesta = el('input', { type: 'checkbox', checked: !!sesion.siestaTren });
  const ir = E => { sesion.siestaTren = siesta.checked; cerrar(); if (siesta.checked) { dormir(mundo, E); return; } mundo.tren.subir(E?.id || null); aviso(E ? `Próxima parada: ${E.corto.toLowerCase()}` : 'Buen viaje. Bájate en la estación que quieras'); };
  cerrar = abrirVentana({ titulo: '¿Hasta dónde?', clase: 'pregunta', contenido: el('div', { class: 'cuerpo' }, el('p', {}, `${N.nombreTren()} para aquí un momento.`), botones(otras, ir), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => { siesta.checked = false; ir(null); } }, N.vueltaEntera() ? 'Dar una vuelta, sin más' : 'Subir y ya veré')), el('label', { class: 'siesta' }, siesta, 'Echar una cabezada y despertar al llegar')) });
}
function dormir(mundo, E) {
  const t = document.getElementById('telon'); sesion.ventanas++; t.textContent = 'Chucu, chucu, chucu...'; t.classList.add('ver'); suena('silbato'); mundo.tren.subir(E.id);
  setTimeout(() => { mundo.tren.saltar(E.id); mundo.encuadrar(); }, 900); setTimeout(() => { t.classList.remove('ver'); sesion.ventanas--; setTimeout(() => { t.textContent = ''; }, 600); }, 2000);
}
function estacion(i, mundo) {
  const E = ESTACIONES_TREN.find(q => q.id === i.estacion), t = mundo.tren;
  if (!N.rueda()) { hablar({ nombre: E.nombre, paginas: [E.id === 'pueblo' ? 'El horario dice: «Próximo tren: cuando esté». La locomotora se construye en el taller, aquí al lado.' : 'Ya hay vía y andén. El tren se construye en el taller, junto a la estación del pueblo.'] }); return; }
  if (t.en === E.id && t.v === 0) { subir(mundo); return; }
  if (N.abiertas().length < 2) { hablar({ nombre: E.nombre, paginas: ['Falta vía para ir a algún sitio.'] }); return; }
  hablar({ nombre: E.nombre, paginas: [t.meta ? `${N.nombreTren()} va camino de ${t.meta.corto.toLowerCase()}. Si tocas la campana, viene enseguida.` : `${N.nombreTren()} está parado en otra estación. Si tocas la campana, viene enseguida.`], opciones: [{ texto: 'Tocar la campana', principal: true, accion: () => { suena('campana'); t.llamar(E.id); luego(() => aviso('Ya viene. Espéralo en el andén')); } }, { texto: 'Ahora no' }] });
}
function cajas() { const l = N.descargar(); if (!l) return; suena('recoger'); avisar('tren'); guardar(); hablar({ nombre: 'Cajas del tren', paginas: [`Hoy ha traído ${lista(l.map(([m, n]) => `${n} de ${MATERIALES[m].nombre.toLowerCase()}`))}.`] }); }
export const accionesTren = mundo => ({ tallerTren: () => abrirTaller(mundo()), estacionTren: i => estacion(i, mundo()), subirTren: () => subir(mundo()), bajarTren: () => { mundo().fundir(); mundo().tren.bajar(); mundo().encuadrar(mundo().cam.giro); }, silbato: () => { suena('silbato'); mundo().tren.pitado = true; }, cajasTren: cajas });
const LLEGADAS = { pueblo: 'Huele a pan y a mar. Has vuelto', olivar: 'Chicharras, piedra caliente y ni una prisa', toldos: 'Se oye el mercado desde el andén', almendral: 'El aire huele a flor y a miel', termas: 'Entre los árboles sube vapor. Tentador', mina: 'Se oye una gota. Y luego otra', sierra: 'Aire fresco y piedra blanca', salinas: 'Todo brilla. Los flamencos miran de lado' };
export function montarTren() {
  al('trenBaja', id => { luego(() => aviso(`${corto(id)}. ${LLEGADAS[id]}`)); guardar(); });
  al('trenLlega', id => { if (sesion.jugando) aviso(`Parada: ${corto(id).toLowerCase()}`); });
  al('trenAparta', () => aviso(elegir(['¡Aparta, que paso!', 'El maquinista te pide paso, por favor', 'La vía es para el tren. El resto del mapa, para ti'])));
}
