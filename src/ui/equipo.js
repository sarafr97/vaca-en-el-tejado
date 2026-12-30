// Las personas de la partida: caras junto al retrato, ventana para repartir tareas y casas, y charla con cada una.
import { FRASES, MAX_PERSONAS, TAREAS } from '../datos/equipo.js';
import * as A from '../datos/apariencia.js';
import { juego, sesion, enPausa, personaje } from '../nucleo/estado.js';
import * as Q from '../nucleo/equipo.js';
import { al, avisar } from '../nucleo/eventos.js';
import { guardar } from '../nucleo/guardado.js';
import { casasHabitables } from '../nucleo/pueblo.js';
import { aceptar, estadoDe } from '../nucleo/amistad.js';
import { suena, voz } from '../nucleo/sonido.js';
import { el, elegir } from '../nucleo/util.js';
import { icono } from '../arte/alimentos.js';
import { actividad } from '../nucleo/hogar.js';
import { retrato } from '../tres/estudio.js';
import { cara as caraVecina, luego } from './charla.js';
import { abrirCreador } from './creador.js';
import { abrirHogar } from './hogar.js';
import { ICONOS } from './iconos.js';
import { abrirVentana, aviso, hablar } from './ventana.js';

const SVG = { libre: 'sol', conmigo: 'corazon', construir: 'construir', negocio: 'moneda' }, talento = p => A.TALENTOS.find(t => t.id === p.talento).nombre;
const cara = (p, lado) => { const l = el('canvas', { width: lado * 2, height: lado * 2, class: 'cara', style: { width: `${lado}px`, height: `${lado}px` } }); retrato(l, p.apariencia, { enfoque: 'cara' }); return l; };
const dibujo = (t, lado) => (SVG[t] ? el('span', { class: `dibujo ${t}`, svg: ICONOS[SVG[t]] }) : icono(TAREAS[t].dibujo, lado));

/** Pasa a llevar a otra persona, si se puede ahora. */
export function llevar(i, mundo) {
  if (sesion.negocio) { aviso('Cierra el local antes de cambiar de persona'); return; } if (mundo.fotos.on || enPausa()) return;
  if (mundo.equipo.cambiar(i)) { suena('papel'); aviso(`Ahora llevas a ${personaje().nombre}`); guardar(); }
}
/** Crea a otra persona y la instala donde quepa. */
export function sumar(mundo, alAcabar) {
  if (!Q.cabeAlguien()) return; const u = l => { const x = elegir(l.filter(o => !o.telar)); return x.id ?? x; }, usados = Q.gente().map(p => p.talento);
  abrirCreador({ nuevo: true, otra: true, alCancelar: alAcabar, inicial: { nombre: '', talento: A.TALENTOS.find(t => !usados.includes(t.id))?.id || 'huerta', apariencia: { ...A.APARIENCIA_INICIAL, piel: u(A.PIELES), peinado: u(A.PEINADOS), pelo: u(A.COLORES_PELO), ropa: u(A.ROPAS), colorRopa: u(A.COLORES_ROPA), sombrero: u(A.SOMBREROS), colorAccesorio: u(A.COLORES_ROPA) } },
    listo: d => { const p = Q.sumarPersona(d); if (!p) return; suena('premio'); guardar(); if (alAcabar) alAcabar(p); else aviso(`${p.nombre} ya vive en ${Q.nombreCasa(p.casa)}`); } });
}
export function abrirEquipo(mundo, quien) {
  const hoja = el('div', { class: 'cuerpo gente' }); let cerrar = null, abierta = quien ?? null;
  const ir = f => { cerrar(); setTimeout(f, 30); };
  const ficha = (p, i) => {
    const yo = p === personaje(), hoy = Q.resumen(Q.deHoy(p).c), ayer = Q.resumen(p.ayer?.c), otras = Q.conSitio(p), ver = abierta === p;
    const tareas = () => el('div', { class: 'tareas', role: 'group', 'aria-label': `Tarea de ${p.nombre}` }, Object.entries(TAREAS).map(([t, T]) => el('button', { 'aria-pressed': String(p.tarea === t), class: T.talentos.includes(p.talento) ? 'bien' : '', title: T.talentos.includes(p.talento) ? `${T.nombre}: se le da bien` : T.nombre, onclick: () => { Q.asignar(p, t); suena('listo'); guardar(); pintar(); hoja.querySelector(`[data-i="${i}"] .tareas`)?.children[Object.keys(TAREAS).indexOf(t)]?.focus({ preventScroll: true }); } }, dibujo(t, 38), el('span', {}, T.nombre))));
    const donde = () => { // a qué huerta o granja va
      const T = Q.TIENE_SITIO[p.tarea]; if (!T) return null; const l = Q.sitios(p.tarea), va = Q.sitioDe(p)?.id || null, huerta = p.tarea === 'huerta', cuenta = n => (huerta ? `${n} ${n === 1 ? 'bancal' : 'bancales'}` : n ? `${n} ${n === 1 ? 'animal' : 'animales'}` : 'Sin animales');
      if (!l.length) return el('p', { class: 'nota' }, huerta ? 'Trabaja en la huerta del pueblo. Si pones bancales en otra parte del mapa, aquí podrás elegir a cuál va.' : 'Trabaja en la granja del pueblo. Si pones un gallinero o un establo en otra parte del mapa, aquí podrás elegir a cuál va.');
      return el('div', { class: 'sitios', role: 'group', 'aria-label': `¿A qué ${T.toLowerCase()} va ${p.nombre}?` }, el('strong', {}, `¿A qué ${T.toLowerCase()} va?`), [{ id: null, nombre: `${T} del pueblo` }, ...l].map(s => el('button', { 'aria-pressed': String(va === s.id), 'data-s': s.id || 'pueblo', onclick: () => { Q.asignar(p, p.tarea, s.id); suena('listo'); guardar(); pintar(); hoja.querySelector(`[data-i="${i}"] [data-s="${s.id || 'pueblo'}"]`)?.focus({ preventScroll: true }); } }, el('span', {}, s.nombre), s.id && el('small', {}, cuenta(s.n)))));
    };
    return el('article', { class: 'persona' + (yo ? ' yo' : ''), 'data-i': i }, el('div', { class: 'quien' }, cara(p, 76), el('div', {}, el('h3', {}, p.nombre), el('p', {}, `${talento(p)}. Vive en ${Q.nombreCasa(p.casa)}.`), !yo && el('p', { class: 'estado' }, mundo.equipo.estado(p)), !yo && (hoy || ayer) && el('p', { class: 'nota' }, hoy ? `Hoy: ${hoy}.` : `Ayer: ${ayer}.`)),
      yo ? el('em', {}, 'Eres tú') : el('button', { class: 'boton principal', onclick: () => ir(() => llevar(i, mundo)) }, `Ser ${p.nombre}`)),
      !yo && tareas(), !yo && donde(), el('div', { class: 'fila' }, el('button', { class: 'boton', onclick: () => ir(() => abrirHogar(mundo, p.casa)) }, 'Su casa y costumbres'), el('button', { class: 'boton', 'aria-expanded': String(ver), onclick: () => { abierta = ver ? null : p; pintar(); } }, 'Más')),
      ver && el('div', { class: 'fila mas' }, el('button', { class: 'boton', onclick: () => ir(() => abrirCreador({ inicial: p, nuevo: false, listo: d => { Object.assign(p, { nombre: d.nombre, talento: d.talento, apariencia: d.apariencia }); avisar('apariencia'); guardar(); abrirEquipo(mundo); } })) }, 'Cambiar nombre, talento o aspecto'), otras.map(c => el('button', { class: 'boton', onclick: () => { Q.mudar(p, c); aviso(`${p.nombre} se muda a ${Q.nombreCasa(c)}`); guardar(); pintar(); } }, `Mudarse a ${Q.nombreCasa(c)}`))));
  };
  const pie = () => { const n = Q.gente().length; if (n >= MAX_PERSONAS) return null;
    return Q.cabeAlguien() ? el('button', { class: 'sumar', onclick: () => ir(() => sumar(mundo, () => abrirEquipo(mundo))) }, el('span', { svg: ICONOS.mas }), el('div', {}, el('strong', {}, 'Traer a alguien más'), el('span', {}, `Hay sitio en ${Q.nombreCasa(Q.conSitio()[0])}`)))
      : el('div', { class: 'sumar lleno' }, el('span', { svg: ICONOS.construir }), el('div', {}, el('strong', {}, casasHabitables().length ? 'Las casas están llenas' : 'Falta otra casa'), el('span', {}, 'Caben dos en cada una. Termina otra en una parcela y ponle una cama.'))); };
  const pintar = () => { const y = hoja.scrollTop, a = juego.partida.activo, l = Q.gente().map((p, i) => [p, i]).sort((m, n) => (n[1] === a) - (m[1] === a)); hoja.replaceChildren(...l.map(([p, i]) => ficha(p, i)), ...[pie()].filter(Boolean)); hoja.scrollTop = y; };
  pintar(); cerrar = abrirVentana({ titulo: 'Tu gente', clase: 'puesto', contenido: hoja });
}
/** Al acercarse a alguien de la partida y pulsar E. */
export function hablarCon(o, mundo) {
  const p = o.p, i = Q.gente().indexOf(p); voz(300 + (p.nombre.charCodeAt(0) * 37) % 260, 5);
  const casa = mundo.equipo.enSuCasa(p); // en su casa habla de lo que está haciendo
  hablar({ nombre: p.nombre, retrato: cara(p, 112), paginas: [elegir(casa ? actividad(casa.que).frases : FRASES[p.tarea])], opciones: [{ texto: `Ser ${p.nombre}`, principal: true, accion: () => llevar(i, mundo) }, { texto: 'Darle una tarea', accion: () => abrirEquipo(mundo, null) }, ...(casa ? [{ texto: 'Sus costumbres', accion: () => abrirHogar(mundo, p.casa) }] : []), { texto: casa?.que === 'dormir' ? 'Dejar que duerma' : 'Hasta luego' }] });
}
/** Caras de las demás personas encima del retrato, y un «más» si cabe alguien. */
export function montarEquipo(mundo) {
  const tira = el('div', { class: 'equipo', role: 'group', 'aria-label': 'Cambiar de persona' }); document.getElementById('hud').append(tira); let clave = '';
  const pintar = () => {
    const p = juego.partida; if (!p) return; const cabe = Q.cabeAlguien(), k = JSON.stringify([p.personajes.map(q => [q.nombre, q.apariencia]), p.activo, cabe]); if (k === clave) return; clave = k;
    tira.replaceChildren(...p.personajes.map((q, i) => i !== p.activo && el('button', { title: `Ser ${q.nombre}`, 'aria-label': `Ser ${q.nombre}`, onclick: e => { e.currentTarget.blur(); llevar(i, mundo); } }, cara(q, 44))).filter(Boolean), ...(cabe ? [el('button', { class: 'nueva', title: 'Traer a alguien más', 'aria-label': 'Traer a alguien más', svg: ICONOS.mas, onclick: e => { e.currentTarget.blur(); if (!mundo.fotos.on && !enPausa()) sumar(mundo); } })] : []));
  };
  for (const q of ['equipo', 'apariencia', 'casaHecha', 'dia', 'inquilina', 'tutorial', 'fin', 'mochila']) al(q, pintar);
  window.addEventListener('keydown', e => { if (e.code !== 'KeyP' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || enPausa() || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const n = Q.gente().length; if (n > 1) llevar((juego.partida.activo + 1) % n, mundo); else abrirEquipo(mundo); });
  // Por la mañana, lo que hizo cada cual
  al('jornada', () => { const l = Q.gente().filter(p => p !== personaje() && p.ayer && p.ayer.dia === juego.partida.dia - 1).map(p => [p, Q.resumen(p.ayer.c)]).filter(q => q[1]); l.forEach(([p, t]) => setTimeout(() => luego(() => aviso(`${p.nombre}, ayer: ${t}`)), 2600 + l.findIndex(q => q[0] === p) * 2900)); proponer(mundo); });
}
/** Jacinta avisa una vez de que se puede vivir con más gente. */
export function proponer(mundo) {
  const p = juego.partida; if (!p || p.notaGente || p.tutorial >= 0 || p.dia < 2) return; p.notaGente = true; if (p.personajes.length > 1) return;
  luego(() => hablar({ nombre: 'Una nota de Jacinta', retrato: caraVecina('jacinta', 112), paginas: ['En tu casa caben dos, y de momento solo te oigo discutir a ti. ¿Traes a alguien?'], opciones: [{ texto: 'Traer a alguien', principal: true, accion: () => { if (!estadoDe('fam1')) aceptar('fam1'); sumar(mundo, q => q && abrirEquipo(mundo)); } }, { texto: 'Más tarde' }] }));
}
