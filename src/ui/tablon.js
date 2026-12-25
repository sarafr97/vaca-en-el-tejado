// Tablón de la plaza: tres recados cada mañana. Los que no se hacen no pasan nada: al día siguiente hay otros.
import { VECINOS } from '../datos/vecinos.js';
import { RECADOS } from '../datos/misiones.js';
import { recadosDeHoy, tengo, nombreDe, dibujoDe, cumplirRecado } from '../nucleo/amistad.js';
import { suena } from '../nucleo/sonido.js';
import { el } from '../nucleo/util.js';
import { icono } from '../arte/alimentos.js';
import { cara } from './charla.js';
import { abrirVentana, aviso } from './ventana.js';
import { ICONOS } from './iconos.js';

export function abrirTablon() {
  const papeles = el('div', { class: 'papeles' });
  const pintar = () => papeles.replaceChildren(...recadosDeHoy().map(r => {
    const n = tengo(r.id), t = RECADOS[r.quien][r.f].replace('{q}', r.q).replace('{c}', nombreDe(r.id).toLowerCase());
    return el('article', { class: 'papel' + (r.hecho ? ' hecho' : '') }, el('div', { class: 'firma' }, cara(r.quien, 44), el('strong', {}, VECINOS[r.quien].nombre)), el('p', {}, t), el('div', { class: 'pedido' }, icono(dibujoDe(r.id), 56), el('span', {}, r.hecho ? 'Entregado' : `Tienes ${n} de ${r.q}`)),
      el('button', { class: 'boton' + (n >= r.q && !r.hecho ? ' principal' : ''), disabled: r.hecho || n < r.q, onclick: () => { if (cumplirRecado(r)) { suena('moneda'); aviso(`${VECINOS[r.quien].nombre} te da ${r.pago} monedas`); pintar(); } } }, r.hecho ? '¡Gracias!' : el('span', { class: 'precio' }, 'Entregar', el('span', { svg: ICONOS.moneda }), r.pago)));
  }));
  pintar(); abrirVentana({ titulo: 'Recados de hoy', clase: 'tablon', contenido: el('div', { class: 'cuerpo' }, papeles, el('p', { class: 'nota' }, 'Mañana habrá otros tres. No pasa nada si alguno se queda sin hacer.')) });
}
