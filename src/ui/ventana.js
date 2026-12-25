// Ventanas y diálogos. Mientras hay una abierta, el tiempo del juego se para.
import { sesion } from '../nucleo/estado.js';
import { el } from '../nucleo/util.js';
import { ICONOS } from './iconos.js';
import { conDedo } from '../nucleo/pantalla.js';
const capa = () => document.getElementById('ventanas');

let enGrande = false;
/** Abre una ventana. Devuelve la función que la cierra. */
export function abrirVentana({ titulo, contenido, clase = '', cerrable = true, alCerrar }) {
  const antes = document.activeElement, juegoCerca = /\bcocina\b/.test(clase); // cocinar, pescar y demás: en el móvil de pie se pueden ver en grande, con la pantalla girada
  const poner = v => { fondo.classList.toggle('girado', v); grande.setAttribute('aria-pressed', String(v)); grande.lastChild.textContent = v ? 'En pequeño' : 'En grande'; }, girar = () => { enGrande = !enGrande; poner(enGrande); }, grande = juegoCerca && el('button', { class: 'en-grande', onclick: girar }, el('span', { svg: ICONOS.movil }), el('b', {}, ''));
  const marco = el('section', { class: `ventana ${clase}`, role: 'dialog', 'aria-modal': 'true', 'aria-label': titulo, tabindex: '-1' },
    el('header', {}, el('h2', {}, titulo), grande, cerrable && el('button', { class: 'cerrar', 'aria-label': 'Cerrar', svg: ICONOS.cerrar, onclick: () => cerrar() })), contenido);
  const fondo = el('div', { class: 'fondo', onpointerdown: e => { if (cerrable && e.target === fondo) cerrar(); } }, marco);
  const tecla = e => {
    if (fondo !== capa().lastElementChild) return;
    if (e.key === 'Escape' && cerrable) { e.stopImmediatePropagation(); cerrar(); }
    if (e.key === 'Tab') { // el foco no sale de la ventana
      const f = [...marco.querySelectorAll('button,input,textarea,a[href]')].filter(n => !n.disabled && n.offsetParent); if (!f.length) return;
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey ? i <= 0 : i === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0].focus(); }
    }
  };
  if (grande) poner(enGrande);
  let abierta = true;
  function cerrar() { if (!abierta) return; abierta = false; sesion.ventanas--; window.removeEventListener('keydown', tecla, true); fondo.remove(); antes?.isConnected && antes !== document.body && antes.focus({ preventScroll: true }); alCerrar?.(); }
  sesion.ventanas++; window.addEventListener('keydown', tecla, true); capa().append(fondo); marco.focus({ preventScroll: true });
  return cerrar;
}

/** Diálogo inferior con una o más páginas y, al final, opciones. */
export function hablar({ nombre, paginas, opciones, retrato, extra, alPasar }) {
  let i = 0;
  const texto = el('p', { 'aria-live': 'polite' }), pie = el('div', { class: 'opciones' });
  const caja = el('section', { class: 'dialogo' + (retrato ? ' con-cara' : ''), role: 'dialog', 'aria-label': nombre }, retrato, el('div', { class: 'dicho' }, el('h2', {}, nombre, extra), texto, pie));
  const fondo = el('div', { class: 'fondo bajo', onpointerdown: e => { if (e.target === fondo) seguir(); } }, caja);
  const fin = accion => { sesion.ventanas--; window.removeEventListener('keydown', tecla, true); fondo.remove(); accion?.(); };
  const ultima = () => i >= paginas.length - 1;
  function seguir() { if (!ultima()) { i++; pinta(); alPasar?.(paginas[i]); } else if (!opciones) fin(); }
  function pinta() {
    texto.textContent = conDedo(paginas[i]); texto.classList.remove('entra'); void texto.offsetWidth; texto.classList.add('entra');
    const bs = ultima() && opciones ? opciones.map(o => el('button', { class: 'boton' + (o.principal ? ' principal' : ''), onclick: () => fin(o.accion) }, o.texto))
      : [el('button', { class: 'boton principal', onclick: seguir }, ultima() ? 'Vale' : 'Seguir')];
    pie.replaceChildren(...bs); bs[0].focus({ preventScroll: true });
  }
  function tecla(e) {
    const bs = [...pie.children], f = bs.indexOf(document.activeElement);
    if (e.key === 'Escape') fin();
    else if (e.code === 'KeyE' || e.key === 'Enter' || e.key === ' ') { if (!e.repeat) (bs[f] || bs[0]).click(); }
    else if (['ArrowRight', 'ArrowDown', 'KeyD', 'KeyS'].includes(e.code)) bs[(f + 1) % bs.length].focus();
    else if (['ArrowLeft', 'ArrowUp', 'KeyA', 'KeyW'].includes(e.code)) bs[(f - 1 + bs.length) % bs.length].focus();
    else if (e.key === 'Tab') return;
    e.preventDefault(); e.stopImmediatePropagation();
  }
  sesion.ventanas++; window.addEventListener('keydown', tecla, true);
  capa().append(fondo); pinta();
}

let reloj;
export function aviso(texto) {
  const n = document.getElementById('aviso'); n.textContent = conDedo(texto); n.classList.add('ver');
  clearTimeout(reloj); reloj = setTimeout(() => n.classList.remove('ver'), 2600);
}
