// La casa de tu gente: ponerle nombre y placa, ver quién hay y decidir cómo es su vida allí.
import { AFICIONES, COLORES_PLACA, DIBUJOS_PLACA, MAX_NOMBRE_CASA, RUTINAS } from '../datos/hogar.js';
import { VECINOS } from '../datos/vecinos.js';
import { juego, personaje } from '../nucleo/estado.js';
import { guardar } from '../nucleo/guardado.js';
import * as H from '../nucleo/hogar.js';
import { nombreCasa } from '../nucleo/equipo.js';
import { suena } from '../nucleo/sonido.js';
import { el } from '../nucleo/util.js';
import { dibujoPlaca, pintarPlaca } from '../tres/placa.js';
import { retrato } from '../tres/estudio.js';
import { abrirEquipo } from './equipo.js';
import { construir } from './construir.js';
import { decorar } from './decorar.js';
import { abrirVentana } from './ventana.js';

const cara = p => { const l = el('canvas', { width: 128, height: 128, class: 'cara', style: { width: '64px', height: '64px' } }); retrato(l, p.apariencia, { enfoque: 'cara' }); return l; };
/** id: 'casa' o una casa construida. */
export function abrirHogar(mundo, id) {
  const hoja = el('div', { class: 'cuerpo hogar' }), suya = id !== 'casa'; let cerrar = null; const ir = f => { cerrar(); setTimeout(f, 30); };
  const lienzo = el('canvas', { class: 'placa', role: 'img' }), verPlaca = () => { if (!suya) return; const t = H.tituloCasa(id) || 'Casa vacía'; pintarPlaca(lienzo, t, H.placa(id)); lienzo.setAttribute('aria-label', `Placa: ${t}`); const h = hoja.closest('.ventana')?.querySelector('h2'); if (h) h.textContent = t; };
  const cambia = (q, foco) => { H.cambiarPlaca(id, q); verPlaca(); guardar(); if (foco) { pintar(); hoja.querySelector(`[data-k="${foco}"]`)?.focus({ preventScroll: true }); } };
  const letrero = () => { const q = H.placa(id), [fondo, letra] = COLORES_PLACA[q.color];
    return el('section', { class: 'letrero-casa' }, lienzo, el('div', { class: 'mandos-placa' },
      el('label', { class: 'campo', for: 'nombre-casa' }, 'Nombre de la casa', el('input', { id: 'nombre-casa', maxlength: MAX_NOMBRE_CASA, placeholder: `Casa de ${H.unirNombres(H.quienes(id))}`, autocomplete: 'off', spellcheck: 'false', value: q.nombre, oninput: e => cambia({ nombre: e.target.value }) })),
      el('fieldset', {}, el('legend', {}, 'Color'), el('div', { class: 'colores chicos' }, COLORES_PLACA.map(([k], i) => el('button', { class: 'color', 'data-k': `c${i}`, 'aria-label': `Color ${i + 1}`, 'aria-pressed': String(q.color === i), style: { '--c': k }, onclick: () => cambia({ color: i }, `c${i}`) })))),
      el('fieldset', {}, el('legend', {}, 'Dibujo'), el('div', { class: 'dibujos' }, Object.entries(DIBUJOS_PLACA).map(([k, n]) => { const l = el('canvas', { width: 64, height: 64 }); dibujoPlaca(l, k, letra, fondo); return el('button', { 'data-k': k, title: n, 'aria-label': n, 'aria-pressed': String(q.dibujo === k), style: { background: fondo }, onclick: () => cambia({ dibujo: k }, k) }, l); }))))); };
  const persona = p => {
    const yo = p === personaje(), i = juego.partida.personajes.indexOf(p), gusto = H.aficion(p), A = AFICIONES[gusto], pon = (campo, v) => { p[campo] = v; const o = mundo.equipo.lista.find(o => o.p === p); if (o) mundo.equipo.levantar(o); mundo.equipo.entrar(); suena('listo'); guardar(); pintar(); hoja.querySelector(`[data-i="${i}"] [data-k="${v}"]`)?.focus({ preventScroll: true }); };
    return el('article', { class: 'persona' + (yo ? ' yo' : ''), 'data-i': i }, el('div', { class: 'quien' }, cara(p), el('div', {}, el('h3', {}, p.nombre), el('p', { class: 'estado' }, yo ? 'Eres tú' : mundo.equipo.estado(p)))),
      el('fieldset', {}, el('legend', {}, 'Cuando no trabaja'), el('div', { class: 'segmentos', role: 'group' }, Object.entries(RUTINAS).map(([k, R]) => el('button', { 'data-k': k, 'aria-pressed': String((p.rutina || 'mixta') === k), onclick: () => pon('rutina', k) }, R.nombre))), el('p', { class: 'nota' }, RUTINAS[p.rutina || 'mixta'].texto)),
      el('fieldset', {}, el('legend', {}, 'Lo que más le gusta en casa'), el('div', { class: 'fila' }, Object.entries(AFICIONES).map(([k, q]) => el('button', { class: 'boton interruptor', 'data-k': k, 'aria-pressed': String(gusto === k), onclick: () => pon('aficion', k) }, q.nombre))), !H.tieneAficion(p) && el('p', { class: 'nota' }, `En casa le falta ${A.falta} para eso. ${suya ? 'Ponla con «Construir y amueblar», en Muebles.' : 'Ponla con «Decorar», dentro de casa.'}`)));
  };
  function pintar() {
    const y = hoja.scrollTop, l = H.viven(id), V = suya && juego.partida.crece.inquilina?.parcela === id && Object.values(VECINOS).find(v => v.llega === 'parcela');
    hoja.replaceChildren(...[suya && H.quienes(id).length > 0 && letrero(), ...l.map(persona), V && el('p', {}, `Aquí vive ${V.nombre}, que hace su vida por el pueblo.`), !l.length && !V && el('p', {}, 'Aquí no vive nadie todavía.'),
      el('div', { class: 'fila' }, el('button', { class: 'boton', onclick: () => ir(() => amueblar()) }, suya ? 'Construir y amueblar' : 'Entrar y decorar'), el('button', { class: 'boton', onclick: () => ir(() => abrirEquipo(mundo)) }, 'Tu gente'))].filter(Boolean)); verPlaca(); hoja.scrollTop = y;
  }
  function amueblar() { if (suya) { if (mundo.lugar) mundo.salir(false); construir(mundo, id); return; } if (mundo.lugar !== 'casa') { if (mundo.lugar) mundo.salir(false); mundo.entrar('casa'); } setTimeout(() => decorar(mundo), 350); }
  cerrar = abrirVentana({ titulo: suya ? H.tituloCasa(id) || nombreCasa(id) : 'Tu casa', clase: 'puesto', contenido: hoja }); pintar();
}
