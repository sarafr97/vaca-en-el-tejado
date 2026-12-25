// El visor de la cámara: encuadrar arrastrando, acercar, hacerse un selfie y disparar.
import { AL_POSAR, RECUERDOS } from '../datos/album.js';
import { VECINOS } from '../datos/vecinos.js';
import { juego, sesion } from '../nucleo/estado.js';
import * as A from '../nucleo/album.js';
import { guardar } from '../nucleo/guardado.js';
import { suena } from '../nucleo/sonido.js';
import { el } from '../nucleo/util.js';
import { abrirAlbum, estrellitas } from './album.js';
import { aviso } from './ventana.js';
import { ICONOS } from './iconos.js';
import { pantalla } from '../nucleo/pantalla.js';

let cerrarYa = null;
export function abrirCamara(mundo) {
  if (cerrarYa) return; const F = mundo.fotos, dedos = new Map(); let largo = 0, pinza = 0, previo = null, medida = '', reloj = 0, ocupada = false, carta = 0;
  const texto = el('span'), chip = el('div', { class: 'visto', 'aria-live': 'polite' }, texto), marco = el('div', { class: 'marco' }, el('i'), el('i'), el('i'), el('i'), chip), flash = el('div', { class: 'flash' }), tarjeta = el('div', { class: 'polaroid', hidden: true });
  const boton = (icono, t, f, clase = '') => el('button', { class: `mando ${clase}`, onclick: e => { e.currentTarget.blur(); f(); } }, el('span', { svg: ICONOS[icono] }), t), selfie = boton('selfie', 'Selfie', girar), disparo = el('button', { class: 'disparo', 'aria-label': 'Hacer la foto', title: 'Hacer la foto (Espacio)', onclick: e => { e.currentTarget.blur(); disparar(); } }, el('i'));
  const zoom = el('div', { class: 'lupa' }, el('button', { 'aria-label': 'Acercar', svg: ICONOS.mas, onclick: () => F.acercar(1.25) }), el('button', { 'aria-label': 'Alejar', svg: ICONOS.menos, onclick: () => F.acercar(0.8) }));
  const ayuda = el('p', { class: 'ayuda-foto' }, pantalla.tactil ? 'Arrastra para mirar, pellizca para acercar y toca el suelo para andar.' : 'Arrastra para mirar y usa la rueda para acercar. Andas con las flechas. Espacio hace la foto.');
  const visor = el('section', { id: 'camara', 'aria-label': 'Cámara de fotos' }, marco, zoom, ayuda, el('div', { class: 'mandos-foto' }, boton('album', 'Álbum', () => { cerrar(); abrirAlbum(mundo); }), selfie, disparo, boton('cerrar', 'Salir', cerrar)), tarjeta, flash);
  function girar() { F.volver(); selfie.setAttribute('aria-pressed', String(F.selfie)); marco.classList.toggle('en-selfie', F.selfie); }
  /** El marco del visor: apaisado en pantallas anchas y de pie en el móvil. */
  function medir() { const W = innerWidth, H = innerHeight, q = W < H ? 3 / 4 : 4 / 3; let h = Math.min(H - (H < 560 ? 104 : 178), (W - 28) / q); let w = h * q; const m = { x: (W - w) / 2, y: Math.max(14, (H - (H < 560 ? 92 : 140) - h) / 2), w, h }; if (pantalla.movil && W > H) { m.h = H - 28; m.w = Math.min(m.h * 4 / 3, W - 230); m.h = m.w * 3 / 4; m.x = (W - 36 - m.w) / 2; m.y = (H - m.h) / 2; w = m.w; h = m.h; } const nueva = `${W}x${H}`; if (medida !== nueva) { medida = nueva; F.marco = m; for (const [k, v] of [['left', m.x], ['top', m.y], ['width', w], ['height', h]]) marco.style[k] = `${v}px`; } }
  const hayVentana = () => !!document.querySelector('#ventanas .fondo');
  const tic = (_, ms) => {
    medir(); if (!sesion.jugando) { cerrar(); return; } visor.classList.toggle('tapado', hayVentana()); if ((reloj += ms) < 180) return; reloj = 0;
    const l = F.mirar(), t = l.length ? [...new Set(l.filter(q => q.k !== 'm:selfie').map(q => q.nombre))].slice(0, 3).join(' · ') : '', nuevo = l.some(q => !A.sello(q.k)), k = `${t}${nuevo}`; if (k === previo) return; previo = k; texto.textContent = t; chip.hidden = !t; chip.classList.toggle('nuevo', nuevo);
  };
  async function disparar() {
    if (ocupada || hayVentana()) return; if (A.lleno()) { aviso('El álbum está lleno. Borra alguna foto para hacer sitio'); return; } ocupada = true;
    const r = F.disparar(); suena('foto'); flash.classList.remove('va'); void flash.offsetWidth; flash.classList.add('va'); const blob = await new Promise(f => r.lienzo.toBlob(f, 'image/jpeg', 0.86)), q = blob && await A.anadir({ ...r, blob }); ocupada = false; previo = null;
    if (!q) { aviso('Este navegador no deja guardar la foto'); return; } guardar(); ensenar(r, q);
  }
  /** La foto recién hecha, en una esquina, con lo que se ha ganado. */
  function ensenar(r, q) {
    const n = ++carta, quien = q.nuevos.find(k => k.startsWith('v:') && AL_POSAR[k.slice(2)])?.slice(2); ayuda.hidden = true; if (q.nuevos.length) setTimeout(() => suena('premio'), 260);
    tarjeta.replaceChildren(...[r.lienzo, el('strong', {}, r.titulo), estrellitas(r.e), q.nuevos.length > 0 && el('span', { class: 'recuerdo' }, `${q.nuevos.length > 1 ? `${q.nuevos.length} recuerdos nuevos` : `Recuerdo nuevo: ${RECUERDOS[q.nuevos[0]].nombre}`}, +${q.monedas} monedas`), quien && el('span', { class: 'dice' }, `${VECINOS[quien].nombre}: «${AL_POSAR[quien]}»`), A.hitosListos().length > 0 && el('span', { class: 'recuerdo' }, 'Tienes un premio en el álbum')].filter(Boolean));
    tarjeta.hidden = false; tarjeta.classList.remove('va'); void tarjeta.offsetWidth; tarjeta.classList.add('va'); setTimeout(() => { if (n === carta) tarjeta.hidden = true; }, q.nuevos.length ? 5600 : 3200);
  }
  // Arrastrar mira alrededor, la rueda o dos dedos acercan, y un toque en el suelo anda hasta allí
  visor.addEventListener('pointerdown', e => { if (e.target.closest('button') || hayVentana()) return; visor.setPointerCapture(e.pointerId); dedos.set(e.pointerId, [e.clientX, e.clientY]); largo = dedos.size > 1 ? 99 : 0; pinza = 0; });
  visor.addEventListener('pointermove', e => { const a = dedos.get(e.pointerId); if (!a) return; const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinza) F.acercar(d / pinza); pinza = d; return; } largo += Math.abs(dx) + Math.abs(dy); if (largo > 5) F.girar(dx, dy); });
  visor.addEventListener('pointerup', e => { if (dedos.delete(e.pointerId) && largo <= 7 && e.pointerType !== 'mouse' && !F.selfie) mundo.irAlSuelo(e.clientX, e.clientY); pinza = 0; }); visor.addEventListener('pointercancel', e => dedos.delete(e.pointerId));
  visor.addEventListener('wheel', e => { e.preventDefault(); F.acercar(Math.exp(-Math.max(-120, Math.min(120, e.deltaY)) * 0.0016)); }, { passive: false }); visor.addEventListener('contextmenu', e => e.preventDefault());
  const teclas = e => { if (hayVentana() || e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'Escape' || (e.code === 'KeyF' && !e.repeat)) cerrar(); else if (e.key === ' ' || e.key === 'Enter') { if (document.activeElement?.closest?.('#camara button') && !document.activeElement.classList.contains('disparo')) return; if (!e.repeat) disparar(); } else if (e.key === '+') F.acercar(1.15); else if (e.key === '-') F.acercar(0.87); else return; e.preventDefault(); e.stopImmediatePropagation(); };
  function cerrar() { if (!cerrarYa) return; cerrarYa = null; carta++; F.cerrar(); visor.remove(); document.body.classList.remove('con-camara'); window.removeEventListener('keydown', teclas, true); const l = mundo.oyentes.postupdate, i = l.indexOf(tic); if (i >= 0) mundo.oyentes.postupdate = l.filter(f => f !== tic); }
  cerrarYa = cerrar; document.activeElement?.blur?.(); document.body.classList.add('con-camara'); document.body.append(visor); window.addEventListener('keydown', teclas, true); mundo.events.on('postupdate', tic); F.abrir(); medir(); suena('boton');
}
export const cerrarCamara = () => cerrarYa?.();
