// Mandos para jugar con el dedo: palanca, botón de acción, menú plegado y avisos que no se tapan entre sí.
import { juego, sesion, enPausa } from '../nucleo/estado.js';
import { siguiente } from '../nucleo/huerta.js';
import { pantalla } from '../nucleo/pantalla.js';
import { el, limitar } from '../nucleo/util.js';
import { ICONOS } from './iconos.js';

const RADIO = 46;
/** opciones: las del menú y las de fotos. fijas: cuáles tienen además botón propio a la vista. */
export function montarTactil(escena, opciones, alPersonaje, fijas = ['Mochila', 'Mapa']) {
  const hud = document.getElementById('hud');

  // El cartelito del foco se usa con un toque, pero si el dedo arrastra, el gesto pasa a la cámara.
  const pista = document.getElementById('pista'); let desde = null;
  pista.addEventListener('pointerdown', e => { desde = [e.clientX, e.clientY]; });
  pista.addEventListener('pointermove', e => { if (desde && Math.hypot(e.clientX - desde[0], e.clientY - desde[1]) > 7) { desde = null; escena.lienzo.dispatchEvent(new PointerEvent('pointerdown', e)); } });
  for (const fin of ['pointerup', 'pointercancel']) pista.addEventListener(fin, () => { desde = null; });

  // ---------- Palanca: cuanto más se aleja el dedo, más deprisa; en el borde se corre ----------
  const bola = el('i'), base = el('div', { class: 'base' }, bola), zona = el('div', { class: 'palanca', 'aria-hidden': 'true' }, base); let dedo = null, ini = null, centro = null, movido = false;
  const soltar = () => { dedo = null; escena.palanca = null; zona.classList.remove('activa', 'corre'); base.style.transform = bola.style.transform = ''; };
  zona.addEventListener('pointerdown', e => {
    if (dedo !== null || enPausa()) return; e.preventDefault(); dedo = e.pointerId; try { zona.setPointerCapture(dedo); } catch { /* puntero ya suelto */ }
    const r = zona.getBoundingClientRect(); movido = false; ini = [e.clientX, e.clientY]; centro = [e.clientX, e.clientY]; zona.classList.add('activa'); base.style.transform = `translate(${e.clientX - r.left - r.width / 2}px, ${e.clientY - r.top - r.height / 2}px)`;
  });
  zona.addEventListener('pointermove', e => {
    if (e.pointerId !== dedo) return; const dx = e.clientX - centro[0], dy = e.clientY - centro[1], d = Math.hypot(dx, dy); if (Math.hypot(e.clientX - ini[0], e.clientY - ini[1]) > 8) movido = true;
    const q = d > RADIO ? RADIO / d : 1; bola.style.transform = `translate(${dx * q}px, ${dy * q}px)`; if (!movido) return;
    if (!escena.palanca) escena.parar(); escena.palanca = d < 6 ? { x: 0, y: 0, corre: false } : { x: dx / d * limitar(d / (RADIO * 0.7), 0.35, 1), y: dy / d * limitar(d / (RADIO * 0.7), 0.35, 1), corre: d > RADIO * 1.05 }; zona.classList.toggle('corre', escena.palanca.corre);
  });
  zona.addEventListener('pointerup', e => { if (e.pointerId !== dedo) return; const toque = !movido; soltar(); if (toque && !enPausa()) escena.tocar(e.clientX, e.clientY); }); // un toque sin mover vale como toque en el suelo
  for (const q of ['pointercancel', 'lostpointercapture']) zona.addEventListener(q, e => { if (e.pointerId === dedo) soltar(); });
  addEventListener('blur', soltar);

  // ---------- Botón de acción: lo mismo que la tecla E. En la huerta se puede mantener ----------
  const dice = el('span'), accion = el('button', { class: 'accion', disabled: true }, el('i', { svg: ICONOS.mano }), dice); let espera = 0, sigue = 0, seguido = false;
  const parar = () => { clearTimeout(espera); clearInterval(sigue); espera = sigue = 0; }, faena = () => { const f = escena.foco, q = f?.parcela != null && !enPausa() && siguiente(juego.partida.huerta[f.parcela])[0]; if (q && q !== 'elegir') { seguido = true; if (escena.tiempo - (escena.ultimoUso || 0) > 0.28) escena.usar(f); } };
  accion.addEventListener('pointerdown', () => { seguido = false; parar(); espera = setTimeout(() => { sigue = setInterval(faena, 90); }, 380); });
  for (const q of ['pointerup', 'pointercancel', 'pointerleave']) accion.addEventListener(q, parar);
  accion.addEventListener('click', e => { e.currentTarget.blur(); parar(); if (seguido) { seguido = false; return; } if (escena.foco && !enPausa()) escena.usar(escena.foco); }); accion.addEventListener('contextmenu', e => e.preventDefault());

  // ---------- Menú ----------
  const hoja = el('nav', { class: 'menu-movil', id: 'menu-movil', 'aria-label': 'Menú', hidden: true }), abrir = v => { hoja.hidden = !v; hud.classList.toggle('menu-abierto', v); mas.setAttribute('aria-expanded', String(v)); };
  const boton = (o, clase = '') => el('button', { class: `${o.clase || ''} ${clase}`.trim() || null, onclick: e => { e.currentTarget.blur(); abrir(false); o.abrir(); } }, el('span', { svg: ICONOS[o.icono] }), o.texto);
  const mas = el('button', { class: 'mas', 'aria-label': 'Menú', 'aria-expanded': 'false', 'aria-controls': 'menu-movil', onclick: e => { e.currentTarget.blur(); abrir(hoja.hidden); } }, el('span', { svg: ICONOS.menu }));
  const deSitio = o => /solo-(dentro|parcela)/.test(o.clase || '');
  hoja.append(...opciones.filter(o => !deSitio(o) && !fijas.includes(o.texto)).map(o => boton(o)), boton({ icono: 'gente', texto: 'Tu gente', abrir: alPersonaje }));
  const atajos = el('div', { class: 'atajos' }, mas, opciones.filter(o => fijas.includes(o.texto)).reverse().map(o => { const b = boton(o); b.setAttribute('aria-label', o.texto); return b; })), sitio = el('div', { class: 'de-sitio' }, opciones.filter(deSitio).map(o => boton(o)));
  hud.append(zona, accion, sitio, atajos, hoja);
  addEventListener('pointerdown', e => { if (!hoja.hidden && !e.target.closest?.('.menu-movil, .mas')) abrir(false); }, true);

  // ---------- Lo que cambia solo ----------
  let previo = '', reloj = 0;
  escena.events.on('postupdate', (_, ms) => {
    document.body.classList.toggle('con-ventana', sesion.ventanas > 0); if (!pantalla.tactil) return; if (enPausa() && dedo !== null) soltar();
    const f = sesion.jugando && !sesion.ventanas ? escena.foco : null, t = f ? `${f.verbo || 'Usar'}`.split(':')[0] : ''; /* «Maíz: faltan 3 noches» se lee entero en el rótulo */ if (t !== previo) { previo = t; dice.textContent = t; accion.disabled = !f; accion.classList.toggle('larga', t.length > 8); accion.setAttribute('aria-label', f ? (f.nombre ? `${t}: ${f.nombre}` : t) : 'Nada que usar aquí cerca'); }
    if ((reloj += ms) < 160) return; reloj = 0; const nota = document.getElementById('aviso'), pila = ['guia', 'suceso', 'abierto'].map(id => document.getElementById(id)).filter(Boolean); if (!pantalla.movil) { for (const n of [...pila, nota]) n.style.top = ''; return; }
    let y = 62; for (const n of [...pila, hud.querySelector('.equipo')]) { if (!n?.offsetHeight) continue; const k = `${y}px`; if (n.style.top !== k) n.style.top = k; y += n.offsetHeight + 7; } if (!nota.classList.contains('ver')) nota.style.top = `${y + 4}px`; // uno debajo de otro
  });
  return { cerrarMenu: () => abrir(false) };
}
