// El buzón, la radio y la bienvenida de quien vuelve tras varios días sin jugar.
import { MUEBLES } from '../datos/muebles.js';
import { VECINOS } from '../datos/vecinos.js';
import { juego, sesion } from '../nucleo/estado.js';
import { abrirCarta, enviar, porAbrir } from '../nucleo/correo.js';
import { al } from '../nucleo/eventos.js';
import { guardar } from '../nucleo/guardado.js';
import { ficha } from '../nucleo/inventario.js';
import { programa } from '../nucleo/noticias.js';
import { radio, radioEncendida, suena } from '../nucleo/sonido.js';
import { el, elegir } from '../nucleo/util.js';
import { completa } from '../nucleo/vecinosTexto.js';
import { icono } from '../arte/alimentos.js';
import { iconoMueble } from '../tres/estudio.js';
import { ICONOS } from './iconos.js';
import { cara, luego } from './charla.js';
import { abrirVentana, aviso, hablar } from './ventana.js';

const VACIO = ['Vacío, salvo por una postal sin firma: «Qué alegría ver luz en esa casa».', 'Nada por hoy. Eso sí, alguien ha limpiado el buzón por dentro.', 'Hay una hoja seca con forma de sobre. Se agradece la intención.', 'Vacío. Pero vacío del bueno, del que todavía puede pasar algo.'];
export function abrirBuzon(mundo) {
  if (!porAbrir().length) { hablar({ nombre: 'Buzón', paginas: [elegir(VACIO)] }); return; }
  const K = abrirCarta(), V = VECINOS[K.de], quedan = porAbrir().length, celda = (d, t) => el('div', { class: 'celda' }, d, el('span', {}, t)); suena('papel'); guardar();
  const trae = [...Object.entries(K.da || {}).map(([k, n]) => celda(icono(k, 60), `${ficha(k).nombre}${n > 1 ? ` (${n})` : ''}`)), K.mueble && celda(iconoMueble({ id: K.mueble, c: MUEBLES[K.mueble].colores[0] }, 60), `${MUEBLES[K.mueble].nombre}, en tu baúl`), K.monedas && celda(el('span', { class: 'moneda', svg: ICONOS.moneda }), `${K.monedas} monedas`)].filter(Boolean);
  const cerrar = abrirVentana({ titulo: 'Tienes correo', clase: 'pregunta carta', contenido: el('div', { class: 'cuerpo' }, el('div', { class: 'papel-carta' }, el('p', {}, completa(K.texto)), el('div', { class: 'remite' }, V && cara(K.de, 58), el('strong', {}, V ? V.nombre : K.de))), trae.length > 0 && el('div', { class: 'premios' }, trae), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => { cerrar(); if (quedan) abrirBuzon(mundo); } }, quedan ? 'Abrir la siguiente' : 'Guardarla'))) });
}
export function montarCorreo() { al('correo', () => { if (sesion.jugando && porAbrir().length) luego(() => { if (porAbrir().length) aviso('Hay carta en tu buzón'); }); }); }
/** Al cargar: apunta cuántos días reales han pasado, para que el pueblo lo note. */
export function volver(p) {
  const n = p.ultima ? Math.floor((Date.now() - p.ultima) / 864e5) : 0; if (n >= 2) { p.ausencia = { dia: p.dia, n, dicho: {} }; enviar('vuelta'); }
  if (!p.correo.enviadas.radio && p.dia >= 2) { p.correo.enviadas.radio = 1; enviar('radio'); }
}
export function usarRadio() {
  if (radioEncendida()) { hablar({ nombre: 'Radio', paginas: ['Suena una canción lenta que no acaba de terminar nunca.'], opciones: [{ texto: 'Apagarla', principal: true, accion: () => radio(false) }, { texto: 'Otra vez las noticias', accion: noticias }, { texto: 'Dejarla puesta' }] }); return; } noticias();
}
function noticias() { suena('chispa'); hablar({ nombre: `Radio ${juego.partida.pueblo}`, paginas: programa(), opciones: [{ texto: 'Dejar la música', principal: true, accion: () => { radio(true); aviso('Suena la radio'); } }, { texto: 'Apagarla', accion: () => radio(false) }] }); }
