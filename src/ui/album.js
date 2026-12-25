// El álbum de recuerdos: todas las fotos, lo que falta por fotografiar, premios y colgar fotos en casa.
import { HITOS_ALBUM, MAX_FOTOS, RECUERDOS, TEMAS, TOTAL_RECUERDOS } from '../datos/album.js';
import { MUEBLES } from '../datos/muebles.js';
import { datosSala, huecoEn, salasDe } from '../nucleo/casa.js';
import { horaTexto, juego } from '../nucleo/estado.js';
import * as A from '../nucleo/album.js';
import { guardar } from '../nucleo/guardado.js';
import { pagar, precioMueble } from '../nucleo/inventario.js';
import { suena } from '../nucleo/sonido.js';
import { el } from '../nucleo/util.js';
import { medidas } from '../arte/muebles.js';
import { iconoMueble } from '../tres/estudio.js';
import { conPestanas } from './tienda.js';
import { preguntar } from './menus.js';
import { abrirVentana, aviso } from './ventana.js';
import { ICONOS } from './iconos.js';

export const estrellitas = n => el('span', { class: 'estrellitas', role: 'img', 'aria-label': `${n} de 3 estrellas` }, '★'.repeat(n), el('i', {}, '★'.repeat(3 - n)));
/** Imagen de una foto; si no está en este navegador, lo dice. */
export function verImagen(id, alt = '') { const n = el('img', { alt, draggable: 'false' }), caja = el('div', { class: 'copia' }, n); A.imagen(id).then(u => { if (u) n.src = u; else n.replaceWith(el('span', {}, 'Esta imagen está en otro navegador')); }); return caja; }
const hueco = () => el('div', { class: 'copia vacia', svg: ICONOS.camara });

export function abrirAlbum(mundo, inicial = 0) {
  const abre = id => verFoto(id, mundo, () => h.pintar());
  const premio = h1 => { const n = A.conseguidos(), listo = A.hitoListo(h1), ya = juego.partida.album.hitos.includes(h1.n); return el('div', { class: `hito${ya ? ' hecho' : ''}` }, iconoMueble({ id: h1.mueble, c: MUEBLES[h1.mueble].colores[0] }, 54), el('div', {}, el('strong', {}, `${h1.n} recuerdos`), el('span', {}, `${h1.monedas} monedas y ${MUEBLES[h1.mueble].nombre.toLowerCase()}`)), el('button', { class: `boton${listo ? ' principal' : ''}`, disabled: !listo, onclick: () => { A.cobrarHito(h1); suena('premio'); aviso(`${MUEBLES[h1.mueble].nombre}: está en tu baúl. Lo tienes en la Mochila`); guardar(); h.pintar(); } }, ya ? 'Recogido' : listo ? 'Recoger' : `${n} de ${h1.n}`)); };
  const mias = () => { const l = [...A.fotos()].reverse(); return [el('p', {}, l.length ? `Tienes ${l.length} ${l.length === 1 ? 'foto' : 'fotos'} y ${A.conseguidos()} de ${TOTAL_RECUERDOS} recuerdos. Caben ${MAX_FOTOS} fotos.` : 'Aún no hay fotos. Pulsa «Cámara», apunta a alguien o a algo bonito y dispara. Lo que falta por fotografiar está en las otras pestañas.'), el('div', { class: 'hitos' }, HITOS_ALBUM.map(premio)), el('div', { class: 'rejilla fotos' }, l.map(f => el('button', { class: 'celda', onclick: () => abre(f.id) }, verImagen(f.id), el('span', {}, f.t), estrellitas(f.e))))]; };
  const tema = id => () => { const T = TEMAS[id], ks = Object.keys(T.l), n = ks.filter(k => A.sello(k)).length; return [el('p', {}, `Tienes ${n} de ${ks.length}. Cada recuerdo nuevo da ${T.monedas} monedas. Si repites y sale mejor, se cambia la foto.`), el('div', { class: 'rejilla fotos' }, ks.map(k => { const s = A.sello(k), r = T.l[k]; return s ? el('button', { class: 'celda', disabled: !s.f, onclick: () => abre(s.f) }, s.f ? verImagen(s.f) : hueco(), el('span', {}, r.nombre), estrellitas(s.e)) : el('div', { class: 'celda falta' }, hueco(), el('span', {}, r.nombre), el('small', {}, r.pista)); }))]; };
  const h = conPestanas([['Mis fotos', mias], ...Object.entries(TEMAS).map(([id, T]) => [T.nombre, tema(id)])], inicial); abrirVentana({ titulo: 'Álbum de recuerdos', clase: 'puesto diario album', contenido: el('div', { class: 'cuerpo-tienda' }, h.cab, h.cuerpo) });
}

/** Una foto en grande: ponerle título, colgarla, guardarla fuera o borrarla. */
function verFoto(id, mundo, alCerrar) {
  const cuerpo = el('div', { class: 'cuerpo foto-grande' }); let cerrar;
  const pinta = id => {
    const f = A.foto(id); if (!f) { cerrar(); return; } const l = A.fotos(), i = l.indexOf(f), nombre = el('input', { maxlength: '60', value: f.t, 'aria-label': 'Título de la foto', autocomplete: 'off', oninput: e => { f.t = e.target.value.trim() || 'Sin título'; } }), paso = (n, t, ic) => el('button', { class: 'redondo', disabled: !l[n], 'aria-label': t, svg: ICONOS[ic], onclick: () => pinta(l[n].id) });
    cuerpo.replaceChildren(el('div', { class: `pase${f.v ? ' de-pie' : ''}` }, paso(i - 1, 'Foto anterior', 'antes'), verImagen(f.id, f.t), paso(i + 1, 'Foto siguiente', 'despues')), nombre, el('p', { class: 'nota' }, `Día ${f.dia}, a las ${horaTexto(f.minuto)}, ${f.lugar}. `, estrellitas(f.e)),
      el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => colgar(f, mundo) }, 'Colgar en casa'), el('button', { class: 'boton', onclick: () => bajar(f) }, 'Descargar'), el('button', { class: 'boton', onclick: () => preguntar('¿Borrar esta foto?', 'La foto desaparece del álbum y de los marcos de casa. El recuerdo conseguido no se pierde.', 'Borrar', async () => { await A.borrar(f.id); mundo.repasarFotos(); guardar(); const q = l[i + 1] || l[i - 1]; if (q) pinta(q.id); else cerrar(); }) }, 'Borrar')));
  };
  cerrar = abrirVentana({ titulo: 'Foto', clase: 'una-foto', contenido: cuerpo, alCerrar: () => { guardar(); alCerrar?.(); } }); pinta(id);
}
/** Pone un marco con la foto en el primer hueco libre de la pared de casa. */
function colgar(f, mundo) {
  const p = juego.partida, casa = p.interiores.casa, sala = mundo.sala, en = mundo.lugar === 'casa'; if (en) sala.guardar(); const m = { id: 'marco', x: 0, y: -1, g: 0, c: MUEBLES.marco.colores[0], f: f.id }, orden = salasDe(casa).sort((a, b) => (en && b === sala.en) - (en && a === sala.en)), k = orden.find(k => huecoEn(casa, k, m, datosSala(casa, k).muebles));
  if (!k) { aviso('No queda sitio en las paredes de casa. Quita algo desde Decorar'); return; } Object.assign(m, huecoEn(casa, k, m, datosSala(casa, k).muebles));
  if (p.baul.marco) { if (!--p.baul.marco) delete p.baul.marco; } else if (!pagar(precioMueble('marco'))) { aviso(`Un marco cuesta ${precioMueble('marco')} monedas y no te llegan`); return; }
  if (en && sala.salas.some(q => q.k === k)) { sala.poner(m, k); sala.guardar(); } else datosSala(casa, k).muebles.push(m); suena('poner'); guardar(); aviso('Ya cuelga en la pared de tu casa');
}
/** Elegir una foto para un marco. */
export function elegirFoto(alElegir) {
  const l = [...A.fotos()].reverse(); if (!l.length) { aviso('Aún no tienes fotos. Haz una con la cámara'); return; }
  const cerrar = abrirVentana({ titulo: 'Elige una foto', clase: 'puesto diario album', contenido: el('div', { class: 'cuerpo' }, el('div', { class: 'rejilla fotos' }, l.map(f => el('button', { class: 'celda', onclick: () => { cerrar(); alElegir(f.id); } }, verImagen(f.id), el('span', {}, f.t))))) });
}
async function bajar(f) {
  const nombre = `${f.t.normalize('NFD').replace(/[^\w ]/g, '').trim().replace(/ +/g, '-') || 'foto'}.jpg`, b = await A.blobDe(f.id); if (!b) { aviso('Esta imagen está en otro navegador'); return; }
  if (window.claude?.use) { try { const d = await window.claude.use('downloads'); if (!d) { aviso('Aquí no se pueden descargar fotos'); return; } await d.save({ filename: nombre, data: b }); } catch (e) { if (e?.code !== 'declined') aviso('No se ha podido descargar la foto'); } return; }
  const u = URL.createObjectURL(b), a = document.createElement('a'); a.href = u; a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(u), 2000);
}
