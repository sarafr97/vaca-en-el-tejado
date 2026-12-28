// Conversación con un vecino: hablar, misiones y regalos.
import { VECINOS, TRATO } from '../datos/vecinos.js';
import { MISIONES } from '../datos/misiones.js';
import { MUEBLES } from '../datos/muebles.js';
import { RECETAS } from '../datos/recetas.js';
import { juego, sesion } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import { ficha, cuantos } from '../nucleo/inventario.js';
import * as A from '../nucleo/amistad.js';
import { aspectoDe } from '../nucleo/ropa.js';
import { completa } from '../nucleo/vecinosTexto.js';
import { suena, voz } from '../nucleo/sonido.js';
import { el } from '../nucleo/util.js';
import { icono } from '../arte/alimentos.js';
import { iconoMueble, retrato } from '../tres/estudio.js';
import { abrirTiendaVecina } from './tienda.js';
import { abrirVentana, hablar, aviso } from './ventana.js';
import { ICONOS } from './iconos.js';
import { duda, loteDe } from '../nucleo/comercios.js';

// Lo de las tiendas se pide al arrancar para no cruzar los dos archivos (ui/comercio.js usa las caras de aquí)
let abrirComercio, aconsejar; export const conComercios = (abrir, consejo) => { abrirComercio = abrir; aconsejar = consejo; };
const suTienda = id => { const l = loteDe(id); return l && juego.partida.lugar === l && juego.partida.comercios.lotes[l].hecha ? l : null; };

export const cara = (id, lado = 96, pose) => { const l = el('canvas', { width: lado * 2, height: lado * 2, class: 'cara', style: { width: `${lado}px`, height: `${lado}px` } }); retrato(l, aspectoDe(id), { enfoque: 'cara', pose }); return l; };
export const corazones = id => { const n = A.corazones(id); return el('span', { class: 'corazones', role: 'img', 'aria-label': `Amistad: ${n} de 5` }, [1, 2, 3, 4, 5].map(i => el('span', { class: i <= n ? 'lleno' : '', svg: ICONOS.corazon }))); };
const hablo = (id, paginas, opciones, alAcabar) => { const V = VECINOS[id]; voz(V.tono, 4 + Math.min(5, paginas[0].length / 24)); hablar({ nombre: V.nombre, paginas: paginas.map(completa), opciones, retrato: cara(id, 112), extra: corazones(id), alPasar: t => voz(V.tono, 4 + Math.min(5, t.length / 24)), alAcabar }); };

export function charlar(id) {
  const V = VECINOS[id]; if (A.saludar(id)) { hablo(id, V.hola, [{ texto: '¡Hola!', principal: true, accion: () => menu(id, id === 'jacinta' ? 'Date una vuelta y saluda a los demás, que se hacen los distraídos pero están deseando conocerte.' : A.FRASES_DE(id, 0)) }]); return; }
  menu(id, A.FRASES_DE(id, A.corazones(id)));
}
function menu(id, frase) {
  const lista = A.activas(id).find(A.lista), nueva = A.ofrece(id), pend = A.activas(id).find(m => !A.lista(m));
  hablo(id, [frase], [
    lista && { texto: MISIONES[lista].trae ? `Entregar: ${MISIONES[lista].titulo}` : `Contar: ${MISIONES[lista].titulo}`, principal: true, accion: () => { const V = MISIONES[lista]; hablo(id, V.fin, [{ texto: 'Gracias', principal: true, accion: () => A.completar(lista) }]); } },
    nueva && { texto: '¿Necesitas algo?', principal: !lista, accion: () => proponer(id, nueva) },
    !nueva && !lista && pend && { texto: 'Sobre lo que me pediste', accion: () => { const r = resumen(pend); menu(id, `${MISIONES[pend].texto} ${r}`); } },
    duda(id) && { texto: 'Sobre tu tienda', principal: !lista && !nueva, accion: () => aconsejar(id) },
    suTienda(id) && { texto: 'Ver la tienda', accion: () => abrirComercio(suTienda(id)) },
    VECINOS[id].tienda && { texto: 'Comprar', accion: () => abrirTiendaVecina(VECINOS[id].tienda) },
    { texto: 'Charlar', principal: !lista && !nueva && !duda(id), accion: () => menu(id, A.FRASES_DE(id, A.corazones(id))) },
    A.regalables().length > 0 && { texto: 'Regalar', accion: () => regalo(id) }, { texto: 'Hasta luego', accion: () => {} }].filter(Boolean));
}
export const resumen = id => A.progreso(id).map(([k, n, t]) => (MISIONES[id].cuenta ? `Llevas ${n} de ${t}.` : `${A.nombreDe(k)}: ${n} de ${t}.`)).join(' ');
function proponer(id, m) {
  const M = MISIONES[m]; hablo(id, M.pide, M.fiesta
    ? [{ texto: 'Empezar la merienda', principal: true, accion: () => { A.aceptar(m); A.completar(m); avisar('fiesta'); } }, { texto: 'Dentro de un rato', accion: () => {} }]
    : [{ texto: 'Cuenta conmigo', principal: true, accion: () => { A.aceptar(m); suena('listo'); aviso(`Misión nueva: ${M.titulo}`); } }, { texto: 'Ahora no', accion: () => {} }]);
}
function regalo(id) {
  if (!A.puedeRegalar(id)) { menu(id, 'Ya me has hecho un regalo hoy. Mañana más, que si no me acostumbro.'); return; }
  const cerrar = abrirVentana({ titulo: `¿Qué le regalas a ${VECINOS[id].nombre}?`, clase: 'puesto', contenido: el('div', { class: 'cuerpo' }, el('p', {}, `Le gusta: ${VECINOS[id].gusta.toLowerCase()}.`), el('div', { class: 'rejilla' }, A.regalables().map(k => el('button', { class: 'celda', onclick: () => { cerrar(); const q = A.regalar(id, k); suena('amistad'); hablo(id, [VECINOS[id].gracias[q]], [{ texto: 'De nada', principal: true, accion: () => {} }]); } }, icono(k, 60), el('b', {}, String(cuantos(k))), el('span', {}, ficha(k).nombre))))) });
}

// ---------- Premios y corazones: esperan a que no haya otra ventana ----------
const cola = []; let mirando = false;
export function luego(fn) { cola.push(fn); if (mirando) return; mirando = true; const m = () => { if (!juego.partida) { cola.length = 0; mirando = false; return; } if (!sesion.ventanas && sesion.jugando) cola.shift()(); if (cola.length) setTimeout(m, 260); else mirando = false; }; setTimeout(m, 260); }
al('completada', id => luego(() => {
  const M = MISIONES[id], r = M.premio, cosa = (d, t) => el('div', { class: 'celda' }, d, el('span', {}, t)); suena('premio');
  const cerrar = abrirVentana({ titulo: '¡Misión cumplida!', clase: 'pregunta premio', contenido: el('div', { class: 'cuerpo' }, el('p', { class: 'grande' }, M.titulo), el('div', { class: 'premios' }, r.monedas && cosa(el('span', { class: 'moneda', svg: ICONOS.moneda }), `${r.monedas} monedas`), Object.entries(r.da || {}).map(([k, n]) => cosa(icono(k, 60), `${ficha(k).nombre} (${n})`)),
    r.mueble && cosa(iconoMueble({ id: r.mueble[0], g: 0, c: MUEBLES[r.mueble[0]].colores[0] }, 60), `${MUEBLES[r.mueble[0]].nombre}${r.mueble[1] > 1 ? ` (${r.mueble[1]})` : ''}, en tu baúl`), r.receta && cosa(icono(`plato:${r.receta}`, 60), `Receta: ${RECETAS[r.receta].nombre}`), r.herramientas && cosa(el('span', { class: 'moneda', svg: ICONOS.hacha }), 'Hacha y pico de acero'), r.cana && cosa(el('span', { class: 'moneda', svg: ICONOS.cana }), 'Caña de pescar')), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => cerrar() }, '¡Qué bien!'))) });
}));
al('corazon', ({ id, nivel }) => luego(() => { suena('amistad'); aviso(`${VECINOS[id].nombre} y tú: ${TRATO[nivel].toLowerCase()}`); }));
