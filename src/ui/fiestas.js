// Calendario de las estaciones, avisos de cada fiesta, mercadillo, regalos de Navidad y muñecos de nieve.
import { CASILLA as C } from '../config.js';
import { ESTACIONES } from '../datos/estaciones.js';
import { DIAS_ESPECIALES, FIESTAS, MUEBLES_FIESTA, REGALOS_NAVIDAD, ROPA_FIESTA } from '../datos/fiestas.js';
import { MUEBLES } from '../datos/muebles.js';
import { VECINOS } from '../datos/vecinos.js';
import { fecha, juego, personaje, sesion } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import * as F from '../nucleo/fiestas.js';
import { guardar } from '../nucleo/guardado.js';
import { cuantos, dar, ficha, pagar } from '../nucleo/inventario.js';
import { adelantar } from '../nucleo/reloj.js';
import { suena } from '../nucleo/sonido.js';
import { el } from '../nucleo/util.js';
import { icono } from '../arte/alimentos.js';
import { iconoMueble, retrato } from '../tres/estudio.js';
import { senal } from '../arte/senales.js';
import { ACTIVIDADES } from './actividades.js';
import { cara, luego } from './charla.js';
import { ICONOS } from './iconos.js';
import { conPestanas } from './tienda.js';
import { abrirVentana, aviso, hablar } from './ventana.js';

const VISPERA = 6; // Nochebuena
/** Día y minuto a los que se llega al elegir una fiesta en el calendario. */
const llegada = id => (id === 'invierno' ? [VISPERA, 17 * 60] : [FIESTAS[id].dias[0], FIESTAS[id].hora * 60 + 15]);
const mueble = (id, lado) => iconoMueble({ id, g: 0, c: MUEBLES[id].colores[0] }, lado), dias = n => (n === 1 ? 'Falta 1 día' : `Faltan ${n} días`);

/** Adelanta el calendario con el telón echado. Si se va a una fiesta, se aparece a su lado. */
function viajar(indice, dia, minuto, mundo, aLaFiesta) {
  const t = document.getElementById('telon'), id = ESTACIONES[indice].id; sesion.ventanas++; t.textContent = ''; t.classList.add('ver');
  setTimeout(() => {
    if (mundo.lugar) mundo.salir(false); mundo.parar(); adelantar(indice, dia, minuto); const p = juego.partida; p.calendario.carta = true; mundo.vecinos.colocar();
    if (aLaFiesta) { const s = F.sitios(id), [x, y] = s.fuera ? [24.4, 47.2] : [24, 25.4]; mundo.situar(x * C, y * C, s.fuera ? 'abajo' : 'arriba', s.fuera ? 0 : 0.5); }
    const f = fecha(); t.textContent = DIAS_ESPECIALES[`${id},${dia}`] || (aLaFiesta ? FIESTAS[id].nombre : `${f.semana} ${f.diaEstacion}, ${f.estacion.nombre.toLowerCase()}`); guardar();
  }, 750);
  setTimeout(() => { t.classList.remove('ver'); sesion.ventanas--; if (aLaFiesta) suena(id === 'invierno' ? 'villancico' : 'campanilla'); setTimeout(() => { t.textContent = ''; }, 600); }, 2300);
}
export function abrirCalendario(mundo) {
  let cerrar = null; const hoy = fecha(), libre = fn => () => { if (sesion.negocio) { aviso('Cierra antes el local'); return; } cerrar(); fn(); };
  const tarjeta = (E, i) => {
    const id = E.id, D = FIESTAS[id], n = F.faltan(i), ya = F.fiestaHoy() === id, aqui = hoy.indice === i, [dia, min] = llegada(id), enElla = ya && (id !== 'invierno' || hoy.diaEstacion >= VISPERA);
    return el('article', { class: `estacion ${id}` + (aqui ? ' ahora' : '') },
      el('div', { class: 'obra-titulo' }, el('h3', {}, E.nombre), el('em', {}, ya ? 'Es ahora' : dias(n))), el('strong', {}, D.nombre), el('p', {}, D.lema),
      el('div', { class: 'fila' }, enElla ? el('span', { class: 'nota' }, F.sitios(id).fuera ? 'Te esperan en la playa por la tarde.' : 'Te esperan en la plaza por la tarde.') : el('button', { class: 'boton principal', onclick: libre(() => viajar(i, dia, min, mundo, true)) }, id === 'invierno' ? 'Ir a la Nochebuena' : 'Ir a la fiesta'), !aqui && el('button', { class: 'boton', onclick: libre(() => viajar(i, 1, 7 * 60, mundo)) }, 'Ir al día 1')));
  };
  cerrar = abrirVentana({ titulo: 'Las cuatro estaciones', clase: 'puesto calendario', contenido: el('div', { class: 'cuerpo' }, el('p', {}, `Cada estación dura siete días y acaba en fiesta. Hoy es ${hoy.semana.toLowerCase()} ${hoy.diaEstacion} de ${hoy.estacion.nombre.toLowerCase()}. Si no quieres esperar, elige y salta: para la huerta y los animales solo pasa una noche.`), el('div', { class: 'estaciones' }, ESTACIONES.map(tarjeta))) });
}

// ---------- Mercadillo ----------
export function abrirMercadillo() {
  const id = F.fiestaHoy(); if (!id) return; const p = juego.partida, saldo = el('div', { class: 'saldo' }), dinero = n => el('span', { class: 'precio' }, el('span', { svg: ICONOS.moneda }), n.toLocaleString('es-ES'));
  const btn = (t, precio, fn) => el('button', { class: 'boton', disabled: precio > p.monedas, onclick: () => { if (!pagar(precio)) { aviso('No te llegan las monedas'); return; } suena('moneda'); fn(); refrescar(); } }, t, dinero(precio));
  const fila = (dibujo, nombre, texto, ...a) => el('div', { class: 'articulo' }, dibujo, el('div', {}, el('strong', {}, nombre), el('span', {}, texto)), el('div', { class: 'acciones' }, a));
  const dulces = () => F.dulcesDe(id).map(([k, d]) => fila(icono(k, 54), d.nombre, `Para regalar o para tu cafetería. Tienes ${cuantos(k)}`, btn('1', d.precio, () => { dar(k, 1); avisar('comprar'); }), btn('5', d.precio * 5, () => { dar(k, 5); avisar('comprar'); })));
  const muebles = () => MUEBLES_FIESTA[id].map(([k, precio]) => fila(mueble(k, 54), MUEBLES[k].nombre, `Para tu casa. En tu baúl: ${p.baul[k] || 0}`, btn('1', precio, () => { p.baul[k] = (p.baul[k] || 0) + 1; aviso('Está en tu baúl: colócalo con Decorar'); })));
  const ropa = () => ROPA_FIESTA[id].map(r => { const [campo, k, nombre, precio] = r, mia = p.prendas.includes(k), puesta = personaje().apariencia[campo] === k, l = el('canvas', { width: 120, height: 120, style: { width: '60px', height: '60px' } }); retrato(l, { ...personaje().apariencia, [campo]: k }, { enfoque: 'cara' });
    return fila(l, nombre, mia ? 'Es tuyo: también está en el espejo, en Accesorios' : 'Te lo llevas puesto', mia ? el('button', { class: 'boton', onclick: () => { F.ponerse(campo, k); refrescar(); } }, puesta ? 'Quitármelo' : 'Ponérmelo') : btn('Comprar', precio, () => F.comprarRopa(r))); });
  const h = conPestanas([['Dulces', dulces], ['Para casa', muebles], ['Para ti', ropa]]), refrescar = () => { saldo.replaceChildren('Tienes ', dinero(p.monedas)); h.pintar(); }; refrescar();
  abrirVentana({ titulo: id === 'invierno' ? 'Mercadillo de Navidad' : `Mercadillo: ${FIESTAS[id].nombre}`, clase: 'puesto', contenido: el('div', { class: 'cuerpo-tienda' }, el('div', { class: 'cabecera' }, el('p', {}, 'Cosas que solo se encuentran estos días.'), saldo), h.cab, h.cuerpo) });
}

// ---------- Navidad ----------
function abrirPaquetes(mundo) {
  const l = F.regalosHoy(); if (!l.length) return false; suena('papel'); F.abrirRegalos(); guardar(); suena('villancico');
  const cosa = (d, t) => el('div', { class: 'celda' }, d, el('span', {}, t)), tarjeta = k => { const r = REGALOS_NAVIDAD[k]; return el('article', { class: 'paquete' }, cara(k, 64), el('div', {}, el('strong', {}, VECINOS[k].nombre), el('p', {}, r.nota)), el('div', { class: 'premios' }, r.mueble && cosa(mueble(r.mueble, 52), MUEBLES[r.mueble].nombre), Object.entries(r.da || {}).map(([c, n]) => cosa(icono(c, 52), `${ficha(c).nombre} (${n})`)))); };
  const cerrar = abrirVentana({ titulo: '¡Feliz Navidad!', clase: 'puesto', contenido: el('div', { class: 'cuerpo paquetes' }, el('p', {}, 'Bajo el árbol hay paquetes con tu nombre. Lo que sea para tu casa ya está en el baúl.'), l.map(tarjeta), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => cerrar() }, '¡Gracias a todos!'))), alCerrar: () => { mundo.fiestas.sucio = true; } }); return true;
}
export function hacerMuneco(i, mundo) {
  if (!F.hacerMuneco(i.monton)) return; suena('nieve'); mundo.yo.agacha = 1; const x = i.x / C - 24, z = i.y / C - 21; for (let k = 0; k < 16; k++) { const m = senal('chispa'), a = Math.random() * 6.3; m.position.set(x, 0.4, z); mundo.senales.add(m); mundo.efecto(0.6 + Math.random() * 0.3, q => { m.position.set(x + Math.cos(a) * q * 0.9, 0.4 + Math.sin(q * 3) * 0.9, z + Math.sin(a) * q * 0.6); m.material.opacity = 1 - q; }, () => m.removeFromParent()); }
  setTimeout(() => { suena('listo'); aviso(F.munecos().length === 5 ? 'Cinco muñecos de nieve: el pueblo tiene pandilla nueva' : 'Un muñeco de nieve más en el pueblo'); }, 350); guardar();
}
/** Lo que pasa al usar la actividad de la fiesta. */
export function actividad(mundo) {
  const id = F.fiestaHoy(); if (!id || (id === 'invierno' && abrirPaquetes(mundo))) return;
  ACTIVIDADES[FIESTAS[id].actividad](mundo, suceso => { // al terminar: recuerdo la primera vez de cada año
    const m = F.celebrar(id, suceso); guardar(); if (!m) return;
    luego(() => { suena('premio'); const cerrar = abrirVentana({ titulo: `Un recuerdo: ${FIESTAS[id].nombre}`, clase: 'pregunta premio', contenido: el('div', { class: 'cuerpo' }, el('p', { class: 'grande' }, 'Ha quedado precioso, y a todo el pueblo le ha gustado.'), el('div', { class: 'premios' }, el('div', { class: 'celda' }, mueble(m, 70), el('span', {}, `${MUEBLES[m].nombre}, en tu baúl`))), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => cerrar() }, '¡Qué bien!'))) }); });
  });
}

// ---------- Avisos ----------
function anunciar() {
  const id = F.fiestaHoy(), f = fecha(), v = F.estadoFiestas().vista; if (id && v[id] !== f.anio) { v[id] = f.anio; luego(() => { suena('campanilla'); aviso(FIESTAS[id].empieza); }); return; }
  if (F.diaEspecial() === 'Nochebuena') luego(() => aviso('Es Nochebuena. Por la tarde, todo el pueblo se junta en la plaza')); if (F.regalosHoy().length) luego(() => { suena('villancico'); aviso('¡Feliz Navidad! Hay regalos con tu nombre bajo el árbol'); });
}
export function montarFiestas(mundo) {
  al('dia', anunciar); al('llueve', () => luego(() => aviso('Llueve: la huerta se riega sola y esta noche crecerá el doble')));
  // Carta que cuenta lo del calendario, una sola vez y cuando ya se conoce el pueblo
  const carta = () => { const p = juego.partida; if (!p || p.tutorial >= 0 || p.calendario.carta || p.dia < 2) return; p.calendario.carta = true;
    luego(() => hablar({ nombre: 'Una nota de Jacinta', retrato: cara('jacinta', 112), paginas: ['Ahora cada estación acaba en fiesta: la de las flores en primavera, la hoguera de San Juan en verano, la vendimia en otoño... y la Navidad.', 'He puesto un calendario a la entrada de la plaza. Si no quieres esperar, eliges una estación y saltas. En la plaza ya huele a turrón: ¿vamos a la Nochebuena?'], opciones: [{ texto: '¡Vamos a la Navidad!', principal: true, accion: () => viajar(3, ...llegada('invierno'), mundo, true) }, { texto: 'Ver el calendario', accion: () => abrirCalendario(mundo) }, { texto: 'Más tarde' }] })); };
  al('tutorial', () => { if (sesion.jugando) { carta(); anunciarSiToca(); } }); al('dia', carta); const anunciarSiToca = () => { const id = F.fiestaHoy(); if (id && F.estadoFiestas().vista[id] !== fecha().anio) anunciar(); };
}
