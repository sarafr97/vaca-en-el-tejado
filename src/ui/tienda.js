// Puesto del pueblo (comprar y vender), mochila y selector de semillas.
import { juego, fecha } from '../nucleo/estado.js';
import { CULTIVOS, DESPENSA } from '../datos/cultivos.js';
import { ESTACIONES } from '../datos/estaciones.js';
import { MATERIALES } from '../datos/construir.js';
import { BOLLOS, PLANTAS_VIVERO, RECARGO_VIVERO } from '../datos/pueblo.js';
import { MUEBLES } from '../datos/muebles.js';
import { ficha, cuantos, dar, pagar, precioVenta } from '../nucleo/inventario.js';
import { deTemporada } from '../nucleo/huerta.js';
import { avisar } from '../nucleo/eventos.js';
import { el } from '../nucleo/util.js';
import { icono } from '../arte/alimentos.js';
import { conRebaja, sobra } from '../nucleo/noticias.js';
import { iconoMueble } from '../tres/estudio.js';
import { abrirVentana, aviso } from './ventana.js';
import { ICONOS } from './iconos.js';

const dinero = n => el('span', { class: 'precio' }, el('span', { svg: ICONOS.moneda }), n.toLocaleString('es-ES'));
const orden = { plato: 0, bollo: 0.5, cosecha: 1, especial: 0.9, granja: 1.5, tejido: 1.6, silvestre: 1.7, pez: 1.8, articulo: 1.85, material: 1.9, rareza: 1.95, semilla: 2, despensa: 3 };
const mochila = () => Object.keys(juego.partida.inventario).filter(ficha).sort((a, b) => orden[ficha(a).tipo] - orden[ficha(b).tipo] || a.localeCompare(b));
const temporada = c => c.estaciones.map(e => ESTACIONES.find(x => x.id === e).nombre.toLowerCase()).join(' y ').replace('y invierno', 'e invierno');
const veces = (n, t) => `${n} ${n === 1 ? t : t + 's'}`;

/** Pestañas sencillas; cada página devuelve su contenido. */
export function conPestanas(paginas, inicial = 0) {
  let i = inicial; const cab = el('div', { class: 'pestanas', role: 'tablist' }), cuerpo = el('div', { class: 'hoja' });
  const pintar = arriba => { const y = cuerpo.scrollTop; cab.replaceChildren(...paginas.map(([t], n) => el('button', { role: 'tab', 'aria-selected': String(n === i), onclick: () => { i = n; pintar(true); cab.children[n].focus({ preventScroll: true }); cab.scrollLeft = cab.children[n].offsetLeft - cab.offsetLeft - 40; } }, t))); cuerpo.replaceChildren(...[paginas[i][1]()].flat().filter(Boolean)); cuerpo.scrollTop = arriba ? 0 : y; };
  pintar(); return { cab, cuerpo, pintar };
}

export function abrirPuesto() {
  const saldo = el('div', { class: 'saldo' });
  const refrescar = () => { saldo.replaceChildren('Tienes ', dinero(juego.partida.monedas)); p?.pintar(); };
  const compra = (id, precio, n) => () => { if (!pagar(precio * n)) { aviso('No te llegan las monedas. Vende algo de la huerta o un plato.'); return; } dar(id, n); refrescar(); };
  const fila = (id, nombre, texto, ...accion) => el('div', { class: 'articulo' }, icono(id, 54), el('div', {}, el('strong', {}, nombre), el('span', {}, texto)), el('div', { class: 'acciones' }, accion.filter(Boolean)));
  const btn = (t, fn, precio) => el('button', { class: 'boton', disabled: precio > juego.partida.monedas, onclick: fn }, t, precio != null && dinero(precio));
  const hoy = (id, t) => (sobra('puesto').includes(id) ? `Hoy sobra: 40 % menos. ${t}` : t), P = (id, n) => conRebaja('puesto', id, n);
  const semillas = () => Object.entries(CULTIVOS).filter(([, c]) => !c.rara).sort((a, b) => deTemporada(b[0]) - deTemporada(a[0])).map(([id, c]) => {
    const f = fila(`s_${id}`, c.nombre, deTemporada(id) ? hoy(`s_${id}`, `${veces(c.dias, 'noche')}${c.rebrota ? ', vuelve a dar' : ''}. Se vende a ${c.venta}. Tienes ${cuantos(`s_${id}`)}`) : `Se planta en ${temporada(c)}`,
      ...(deTemporada(id) ? [btn('1', compra(`s_${id}`, P(`s_${id}`, c.semilla), 1), P(`s_${id}`, c.semilla)), btn('5', compra(`s_${id}`, P(`s_${id}`, c.semilla), 5), P(`s_${id}`, c.semilla) * 5)] : []));
    if (!deTemporada(id)) f.classList.add('fuera'); if (sobra('puesto').includes(`s_${id}`)) f.classList.add('rebaja'); return f;
  });
  const despensa = () => Object.entries(DESPENSA).map(([id, d]) => { const f = fila(id, d.nombre, hoy(id, `${d.texto || 'Para tus recetas'}. Tienes ${cuantos(id)}`), btn('1', compra(id, P(id, d.precio), 1), P(id, d.precio)), id === 'pienso' && btn('10', compra(id, d.precio, 10), d.precio * 10)); if (sobra('puesto').includes(id)) f.classList.add('rebaja'); return f; });
  const materiales = () => Object.entries(MATERIALES).filter(([, m]) => m.precio).map(([id, m]) => fila(id, m.nombre, `${m.donde}. Tienes ${cuantos(id)}`, btn('1', compra(id, m.precio, 1), m.precio), btn('10', compra(id, m.precio, 10), m.precio * 10)));
  const vender = () => {
    const l = mochila().filter(id => precioVenta(id) > 0);
    if (!l.length) return el('p', { class: 'vacio' }, 'Aún no tienes nada que vender. Trae cosechas de la huerta o platos de tu cocina: un plato vale bastante más que sus ingredientes.');
    const v = (id, n) => () => { const g = precioVenta(id) * n; dar(id, -n); juego.partida.monedas += g; aviso(`Has ganado ${g} monedas`); avisar('vender'); refrescar(); };
    return l.map(id => { const n = cuantos(id), f = ficha(id); return fila(id, f.nombre, `${f.tipo === 'plato' ? `${veces(f.estrellas, 'estrella')}. ` : ''}Tienes ${n}`, btn('Vender 1', v(id, 1)), n > 1 && btn('Todo', v(id, n)), dinero(precioVenta(id))); });
  };
  const algo = mochila().some(id => ficha(id).tipo === 'plato'), p = conPestanas([['Semillas', semillas], ['Despensa', despensa], ['Materiales', materiales], ['Vender', vender]], algo ? 3 : 0);
  refrescar();
  abrirVentana({ titulo: 'Puesto del pueblo', clase: 'puesto', contenido: el('div', { class: 'cuerpo-tienda' }, el('div', { class: 'cabecera' }, el('p', {}, 'Sin dependiente: coge lo que necesites y deja las monedas en la caja.'), saldo), p.cab, p.cuerpo) });
}

/** Las tiendas de los vecinos nuevos: 'panaderia' o 'vivero'. */
export function abrirTiendaVecina(cual) {
  const pan = cual === 'panaderia', saldo = el('div', { class: 'saldo' }), refrescar = () => { saldo.replaceChildren('Tienes ', dinero(juego.partida.monedas)); p?.pintar(); };
  const compra = (precio, fn) => () => { if (!pagar(precio)) { aviso('No te llegan las monedas'); return; } fn(); avisar('comprar'); refrescar(); }, btn = (t, precio, fn) => el('button', { class: 'boton', disabled: precio > juego.partida.monedas, onclick: compra(precio, fn) }, t, dinero(precio));
  const fila = (dibujo, nombre, texto, ...a) => el('div', { class: 'articulo' }, dibujo, el('div', {}, el('strong', {}, nombre), el('span', {}, texto)), el('div', { class: 'acciones' }, a));
  const hoy = (id, f) => { if (sobra(cual).includes(id)) f.classList.add('rebaja'); return f; }, dice = (id, t) => (sobra(cual).includes(id) ? `Hoy sobra: 40 % menos. ${t}` : t);
  const bollos = () => Object.entries(BOLLOS).map(([id, b]) => { const q = conRebaja(cual, id, b.precio); return hoy(id, fila(icono(id, 54), b.nombre, dice(id, `Tienes ${cuantos(id)}`), btn('1', q, () => dar(id, 1)), btn('5', q * 5, () => dar(id, 5)))); });
  const semillas = () => Object.entries(CULTIVOS).filter(([, c]) => !c.rara).sort((a, b) => deTemporada(b[0]) - deTemporada(a[0])).map(([id, c]) => { const precio = conRebaja(cual, `s_${id}`, deTemporada(id) ? c.semilla : Math.ceil(c.semilla * RECARGO_VIVERO)); return hoy(`s_${id}`, fila(icono(`s_${id}`, 54), c.nombre, dice(`s_${id}`, `${deTemporada(id) ? 'Es su estación' : `Guárdala: se planta en ${temporada(c)}`}. Tienes ${cuantos(`s_${id}`)}`), btn('1', precio, () => dar(`s_${id}`, 1)), btn('5', precio * 5, () => dar(`s_${id}`, 5)))); });
  const plantas = () => PLANTAS_VIVERO.map(([id, precio]) => fila(iconoMueble({ id, g: 0, c: MUEBLES[id].colores[0] }, 54), MUEBLES[id].nombre, `Para decorar. En tu baúl: ${juego.partida.baul[id] || 0}`, btn('1', precio, () => { juego.partida.baul[id] = (juego.partida.baul[id] || 0) + 1; aviso('Está en tu baúl: colócala con Decorar o al construir'); })));
  const p = conPestanas(pan ? [['Recién hecho', bollos]] : [['Semillas', semillas], ['Plantas', plantas]]); refrescar();
  abrirVentana({ titulo: pan ? 'Panadería' : 'Vivero', clase: 'puesto', contenido: el('div', { class: 'cuerpo-tienda' }, el('div', { class: 'cabecera' }, el('p', {}, pan ? 'Para regalar, para servir en tu cafetería o para el camino.' : 'Semillas de todo el año y plantas para tu casa.'), saldo), pan ? null : p.cab, p.cuerpo) });
}

/** colocar: lleva a casa y abre Decorar. */
export function abrirMochila(colocar, inicial = 0) {
  const l = mochila();
  const cosas = () => (l.length ? el('div', { class: 'rejilla' }, l.map(id => { const f = ficha(id), v = precioVenta(id); const k = f.tipo === 'semilla' && f.cultivo, dentro = [icono(id, 60), el('b', {}, String(cuantos(id))), el('span', {}, f.nombre), v > 0 && dinero(v)]; return k ? el('button', { class: 'celda', 'aria-pressed': String(juego.partida.semilla === k), title: 'Elegir para plantar', onclick: () => { juego.partida.semilla = k; avisar('mochila'); p.pintar(); aviso(`Vas a plantar: ${CULTIVOS[k].nombre.toLowerCase()}`); } }, dentro) : el('div', { class: 'celda' }, dentro); })) : el('p', { class: 'vacio' }, 'La mochila está vacía. En el puesto, junto a la plaza, hay semillas.'));
  const muebles = () => { const b = juego.partida.baul, k = Object.keys(b).filter(id => MUEBLES[id]); return [el('p', {}, k.length ? 'Aquí están los muebles que tienes guardados. Son tuyos: colocarlos no cuesta nada.' : 'El baúl está vacío. Aquí aparecerán los muebles que te regalen o que guardes.'), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => { cerrar(); colocar(); } }, 'Colocar en mi casa')), k.length > 0 && el('div', { class: 'rejilla' }, k.map(id => el('div', { class: 'celda' }, iconoMueble({ id, g: 0, c: MUEBLES[id].colores[0] }, 60), el('b', {}, String(b[id])), el('span', {}, MUEBLES[id].nombre))))]; };
  const n = Object.values(juego.partida.baul).reduce((a, q) => a + q, 0), p = conPestanas([['Mochila', cosas], [`Baúl de muebles (${n})`, muebles]], inicial), cerrar = abrirVentana({ titulo: 'Mochila y baúl', clase: 'puesto', contenido: el('div', { class: 'cuerpo-tienda' }, p.cab, p.cuerpo) });
}

/** Al querer plantar sin una semilla válida elegida. */
export function elegirSemillas() {
  const l = Object.keys(CULTIVOS).filter(c => cuantos(`s_${c}`) && deTemporada(c));
  if (!l.length) { aviso(`No tienes semillas de ${fecha().estacion.nombre.toLowerCase()}. Las hay en el puesto, junto a la plaza.`); return; }
  const cerrar = abrirVentana({ titulo: '¿Qué quieres plantar?', clase: 'puesto', contenido: el('div', { class: 'cuerpo' }, el('div', { class: 'rejilla' }, l.map(c => el('button', { class: 'celda', onclick: () => { juego.partida.semilla = c; avisar('mochila'); cerrar(); } }, icono(`s_${c}`, 60), el('b', {}, String(cuantos(`s_${c}`))), el('span', {}, CULTIVOS[c].nombre))))) });
}
