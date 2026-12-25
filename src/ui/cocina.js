// Cocina: recetario y preparación paso a paso, vista de cerca.
import { RECETAS } from '../datos/recetas.js';
import { juego, fecha } from '../nucleo/estado.js';
import { total, gastar, nombreDeCosa, dar, precioVenta } from '../nucleo/inventario.js';
import { avisar } from '../nucleo/eventos.js';
import { VECINOS } from '../datos/vecinos.js';
import { el } from '../nucleo/util.js';
import { icono, estrella } from '../arte/alimentos.js';
import { luzEn } from '../nucleo/reloj.js';
import { cosa, sombra, vapor } from '../arte/cocinaCerca.js';
import { crearPaso, fondoCocina, destellos, W } from './pasosCocina.js';
import { abrirVentana } from './ventana.js';
import { abrirTaller } from './taller.js';

const miniPlato = (id, lado) => { const l = icono(`plato:${id}`, lado); return l; };
const sabida = (id, r) => !r.de || juego.partida.sabidas.includes(id);
const puede = r => Object.entries(r.usa).every(([k, n]) => total(k) >= n);
const estrellas = n => el('span', { class: 'estrellas', role: 'img', 'aria-label': n ? `Mejor resultado: ${n} de 3 estrellas` : 'Sin preparar' }, [1, 2, 3].map(i => { const l = el('canvas', { width: 36, height: 36 }); estrella(l.getContext('2d'), 18, 19, 16, i <= n ? '#f5b63f' : '#ecd9cc'); return l; }));

export function abrirRecetario() {
  const lista = Object.entries(RECETAS).filter(([id, r]) => sabida(id, r)).sort((a, b) => puede(b[1]) - puede(a[1])), secretas = Object.entries(RECETAS).filter(([id, r]) => !sabida(id, r));
  const cerrar = abrirVentana({ titulo: '¿Qué cocinamos?', clase: 'recetario', contenido: el('div', { class: 'cuerpo' }, el('div', { class: 'recetas' }, lista.map(([id, r]) => el('article', { class: puede(r) ? 'lista' : '' }, miniPlato(id, 74),
    el('div', {}, el('h3', {}, r.nombre), estrellas(juego.partida.recetas[id] || 0), el('div', { class: 'usa' }, Object.entries(r.usa).map(([k, n]) => el('span', { class: total(k) >= n ? '' : 'falta', title: nombreDeCosa(k) }, icono(k, 30), `${nombreDeCosa(k)} ${total(k)}/${n}`)))),
    el('button', { class: 'boton' + (puede(r) ? ' principal' : ''), disabled: !puede(r), onclick: () => { cerrar(); preparar(id); } }, puede(r) ? 'Cocinar' : 'Faltan cosas'))),
    secretas.map(([, r]) => el('article', { class: 'secreta' }, el('span', { class: 'incognita' }, '?'), el('div', {}, el('h3', {}, 'Receta por aprender'), el('p', {}, `${VECINOS[r.de].nombre} la conoce. Ayúdale y te la enseñará.`)))))) });
}

function preparar(id) {
  const r = { ...RECETAS[id], id }, est = fecha().estacion, noche = luzEn(juego.partida.minuto).noche > 0.6;
  abrirTaller({
    receta: r, crear: crearPaso, etiqueta: 'Encimera de cocina', fondo: c => fondoCocina(c, est, noche),
    acabar(s, cerrar) {
      const item = `${id}_${s}`; for (const [k, q] of Object.entries(r.usa)) gastar(k, q); dar(item, 1); juego.partida.recetas[id] = Math.max(juego.partida.recetas[id] || 0, s); avisar('cocinar', item);
      return { texto: ['¡Listo! Sabe a casa.', '¡Muy rico! Se nota el cariño.', '¡Te ha quedado perfecto!'][s - 1], vale: `Guardado en la mochila. En el puesto vale ${precioVenta(item)} monedas.`, botones: [puede(r) && el('button', { class: 'boton', onclick: () => { cerrar(); preparar(id); } }, 'Otra vez')] };
    },
    servido(c, q) { destellos(c, W / 2, 250, q, 12, 250); sombra(c, W / 2, 392, 230, 40, 0.4); cosa(c, `plato:${id}`, W / 2, 284, 5.6); vapor(c, q, W / 2, 200, 4, 0.6); },
  });
}
