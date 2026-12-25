// Ventana para hacer algo paso a paso, visto de cerca. La usan la cocina y el negocio.
//   receta: { nombre, pasos }   crear(tipo, dato, receta): paso   fondo(c)
//   acabar(estrellas): { texto, vale, botones }   servido(c, t, segundos): dibujo final
import { sesion, personaje } from '../nucleo/estado.js';
import { suena } from '../nucleo/sonido.js';
import { el } from '../nucleo/util.js';
import { estrella } from '../arte/alimentos.js';
import { retrato } from '../tres/estudio.js';
import { W, H } from '../arte/cocinaCerca.js';
import { conDedo, enDibujo } from '../nucleo/pantalla.js';
import { abrirVentana } from './ventana.js';

export function abrirTaller({ receta: r, crear, fondo, acabar, servido, etiqueta, alCerrar }) {
  const notas = []; let n = 0, paso, cuadro, previo = performance.now(), fin = false, espera = 0, final = 0, inicio = 0;
  const lienzo = el('canvas', { width: W * 2, height: H * 2, tabindex: '0', 'aria-label': etiqueta }), c = lienzo.getContext('2d'), cara = el('canvas', { width: 104, height: 104, class: 'cocinera' }), texto = el('p', { 'aria-live': 'polite' }), avance = el('ol', { class: 'avance' }), pie = el('div', { class: 'fila' });
  const cerrar = abrirVentana({ titulo: r.nombre, clase: 'cocina', cerrable: true, alCerrar: () => { cancelAnimationFrame(cuadro); window.removeEventListener('keydown', tecla, true); alCerrar?.(fin); }, contenido: el('div', { class: 'fogon' }, el('div', { class: 'guion' }, cara, texto, avance), lienzo, pie) });
  const pintaAvance = () => avance.replaceChildren(...r.pasos.map((_, i) => el('li', { class: i < n ? 'hecho' : i === n ? 'ahora' : '' }, String(i + 1))));
  retrato(cara, personaje().apariencia, { enfoque: 'cara' });
  function empezar() { const [tipo, dato] = r.pasos[n]; paso = crear(tipo, dato, r); texto.textContent = conDedo(paso.texto); pintaAvance(); }
  function terminar() {
    fin = true; const media = notas.reduce((a, b) => a + b, 0) / notas.length; final = media > 0.8 ? 3 : media > 0.5 ? 2 : 1;
    const q = acabar(final, cerrar); suena('premio'); pintaAvance(); texto.textContent = q.texto; inicio = performance.now() / 1000; lienzo.classList.add('servido');
    pie.replaceChildren(el('span', { class: 'vale' }, q.vale), ...(q.botones || []).filter(Boolean), el('button', { class: 'boton principal', onclick: () => cerrar() }, 'Vale')); pie.lastChild.focus();
  }
  function bucle(t) {
    const dt = Math.min(50, t - previo) / 1000; previo = t; c.setTransform(2, 0, 0, 2, 0, 0);
    if (!fin) {
      paso.paso?.(dt); fondo(c); paso.dibujar(c, t / 1000);
      if (paso.hecho && (espera += dt) > 0.75) { espera = 0; notas.push(paso.nota); if (++n < r.pasos.length) empezar(); else terminar(); }
    } else {
      const q = t / 1000; fondo(c); servido(c, q, q - inicio);
      [0, 1, 2].forEach(i => { const v = Math.min(1, Math.max(0, (q - inicio) * 3 - i)), g = v < 1 ? 1 + Math.sin(v * Math.PI) * 0.5 : 1; estrella(c, W / 2 + (i - 1) * 86, 70 + (i === 1 ? -10 : 0), 36 * (i < final ? v * g : 1) + 0.1, i < final ? '#f5b63f' : '#e7d3c8'); });
    }
    cuadro = requestAnimationFrame(bucle);
  }
  const punto = e => { const [x, y] = enDibujo(e, lienzo); return [x * W, y * H]; };
  lienzo.addEventListener('pointerdown', e => { if (fin || paso.hecho) return; lienzo.setPointerCapture(e.pointerId); paso.mover?.(...punto(e), true); paso.pulsar?.(...punto(e)); });
  lienzo.addEventListener('pointermove', e => { if (!fin && !paso.hecho) paso.mover?.(...punto(e), e.buttons > 0); });
  for (const q of ['pointerup', 'pointercancel']) lienzo.addEventListener(q, e => { if (!fin && !paso.hecho) paso.soltar?.(...punto(e)); });
  function tecla(e) { // todo se puede hacer también con E y las flechas
    if (fin || document.activeElement?.tagName === 'BUTTON' || paso.hecho) return;
    const k = { ArrowLeft: 'izq', KeyA: 'izq', ArrowRight: 'der', KeyD: 'der', KeyE: 'usar', Space: 'usar', Enter: 'usar' }[e.code]; if (!k) return;
    if (!(e.repeat && k === 'usar' && paso.tipo === 'llenar')) paso.tecla?.(k); e.preventDefault(); e.stopImmediatePropagation();
  }
  window.addEventListener('keydown', tecla, true); empezar(); lienzo.focus({ preventScroll: true }); cuadro = requestAnimationFrame(bucle);
  sesion.cocina = () => paso; // útil para pruebas
  return cerrar;
}
