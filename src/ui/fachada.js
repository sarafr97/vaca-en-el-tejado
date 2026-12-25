// Cambiar la fachada de un edificio, con vista previa al momento.
import { FACHADA } from '../datos/mapa.js';
import { juego, fecha } from '../nucleo/estado.js';
import { aspectoCasa } from '../nucleo/casa.js';
import { el } from '../nucleo/util.js';
import { fotoCasa } from '../tres/estudio.js';
import { abrirVentana } from './ventana.js';

export function abrirFachada(edificio, escena) {
  const f = { ...juego.partida.fachadas[edificio.id] }, lienzo = el('canvas', { width: 660, height: 520, role: 'img', 'aria-label': 'Vista previa de la fachada' }), panel = el('div', { class: 'opciones-creador' });
  const actual = () => ({ ...edificio.estilo, ...f, ...(edificio.id === 'casa' && aspectoCasa(juego.partida.interiores.casa)) });
  function pintar(foco) {
    const s = actual(); fotoCasa(lienzo, edificio, s, fecha().estacion);
    panel.replaceChildren(...Object.entries(FACHADA.colores).filter(([k]) => !(k === 'postigo' && s.escaparate && !s.toldo)).map(([k, lista]) => el('fieldset', {}, el('legend', {}, k === 'postigo' && s.escaparate ? 'Toldo' : FACHADA.nombres[k]), el('div', { class: 'colores' }, lista.map((x, i) => el('button', { class: 'color', 'data-k': k + i, 'aria-label': `${FACHADA.nombres[k]} ${i + 1}`, 'aria-pressed': String(s[k] === x), style: { '--c': x }, onclick: () => { f[k] = x; if (k === 'postigo' && s.escaparate) f.toldo = true; pintar(k + i); } }))))),
      el('fieldset', {}, el('legend', {}, 'Añadidos'), el('div', { class: 'fila' }, FACHADA.extras.map(([k, t]) => el('button', { class: 'boton interruptor', 'data-k': k, 'aria-pressed': String(!!s[k]), onclick: () => { f[k] = !s[k]; pintar(k); } }, t)))));
    if (foco) panel.querySelector(`[data-k="${foco}"]`)?.focus({ preventScroll: true });
  }
  pintar();
  const cerrar = abrirVentana({ titulo: `Fachada: ${edificio.nombre}`, clase: 'creador fachada', contenido: el('div', { class: 'cuerpo-creador' }, el('div', { class: 'modelo' }, lienzo), el('div', { class: 'lado-creador' }, panel, el('footer', {}, el('button', { class: 'boton', onclick: () => { for (const k in f) delete f[k]; pintar(); } }, 'Como al principio'), el('button', { class: 'boton principal', onclick: () => { juego.partida.fachadas[edificio.id] = f; escena.pintarEdificio(edificio); cerrar(); } }, 'Dejarla así')))) });
}
