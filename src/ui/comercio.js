// Ventanas de Valdetoldos y de la Casa del Pueblo: tiendas de los vecinos, consejos, libro de comercios, taller de Bruna y biblioteca.
import { EN_VENTA, LEIDO, LIBROS, LOTES, OFICIO, PASEANTES, TALLER_BRUNA, TENDEROS } from '../datos/comercios.js';
import { TIPOS } from '../datos/negocio.js';
import { MATERIALES } from '../datos/construir.js';
import { MUEBLES } from '../datos/muebles.js';
import { VECINOS } from '../datos/vecinos.js';
import { DURA_AGUA } from '../datos/zonas.js';
import * as K from '../nucleo/comercios.js';
import { LOCALES, comprado, negocio, nombreLocal } from '../nucleo/negocio.js';
import { juego, llegado } from '../nucleo/estado.js';
import { cuantos, dar, ficha, total } from '../nucleo/inventario.js';
import { al } from '../nucleo/eventos.js';
import { guardar } from '../nucleo/guardado.js';
import { suena, voz } from '../nucleo/sonido.js';
import { el, elegir } from '../nucleo/util.js';
import { icono } from '../arte/alimentos.js';
import { iconoMueble, retrato } from '../tres/estudio.js';
import { cara, luego } from './charla.js';
import { abrirTaller } from './construir.js';
import { conPestanas } from './tienda.js';
import { abrirVentana, aviso, hablar } from './ventana.js';
import { ICONOS } from './iconos.js';

const dinero = n => el('span', { class: 'precio' }, el('span', { svg: ICONOS.moneda }), n.toLocaleString('es-ES'));
const boton = (t, precio, fn, principal) => el('button', { class: 'boton' + (principal ? ' principal' : ''), disabled: precio > juego.partida.monedas, onclick: fn }, t, dinero(precio));
const fila = (dibujo, nombre, texto, acciones, rebaja) => el('div', { class: 'articulo' + (rebaja ? ' rebaja' : '') }, dibujo, el('div', {}, el('strong', {}, nombre), el('span', {}, texto)), el('div', { class: 'acciones' }, acciones));
const mueble = id => iconoMueble({ id, g: 0, c: MUEBLES[id].colores[0] }, 58), alBaul = id => { const { baul } = juego.partida; baul[id] = (baul[id] || 0) + 1; aviso(`${MUEBLES[id].nombre}: en tu baúl`); };
const caraDe = (quien, lado = 112) => { if (VECINOS[quien]) return cara(quien, lado); const l = el('canvas', { width: lado * 2, height: lado * 2, class: 'cara', style: { width: `${lado}px`, height: `${lado}px` } }); retrato(l, TENDEROS[quien].apariencia, { enfoque: 'cara' }); return l; };
/** Una ventana de tienda con el dinero que se tiene arriba y pestañas debajo. */
function ventana(titulo, texto, paginas) {
  const saldo = el('div', { class: 'saldo' }); let h; const refrescar = () => { saldo.replaceChildren('Tienes ', dinero(juego.partida.monedas)); h.pintar(); }; h = conPestanas(paginas(refrescar)); refrescar();
  return abrirVentana({ titulo, clase: 'puesto comercio', alCerrar: guardar, contenido: el('div', { class: 'cuerpo-tienda' }, el('div', { class: 'cabecera' }, el('p', {}, texto), saldo), paginas(refrescar).length > 1 && h.cab, h.cuerpo) });
}

// ---------- Las tiendas de los vecinos ----------
export function abrirComercio(id, mundo) {
  const c = juego.partida.comercios.lotes[id], O = OFICIO[c.tipo], quien = K.nombreDueno(c.quien), hoy = K.oferta(id);
  const compra = (precio, darlo, refrescar, texto) => () => { if (!K.comprar(id, precio, darlo)) return; suena('moneda'); if (texto) aviso(texto); refrescar(); };
  ventana(K.nombreTienda(id), c.consejo ? `La tienda de ${quien}. Te hace un 10 % de descuento por el consejo.` : `La tienda de ${quien}.`, refrescar => [
    ['Género', () => [
      O.sirve && fila(icono({ cafeteria: 'neg:cafe', heladeria: 'neg:' + K.generoDe(id)[0].slice(4) }[c.tipo] || hoy, 54), O.sirve[0], K.yaTomado(id) ? 'Por hoy ya has tomado algo' : 'Te lo tomas aquí. Luego andas más deprisa un buen rato', K.yaTomado(id) ? null : boton('Pedir', O.sirve[1], () => { if (!K.tomar(id)) return; mundo.fresco = DURA_AGUA; suena('listo'); aviso('Qué bueno. Ahora andas más deprisa'); refrescar(); })),
      ...K.generoDe(id).map(a => fila(icono(a, 54), ficha(a).nombre, `${hoy === a ? 'Oferta de hoy. ' : ''}Para regalar. Tienes ${cuantos(a)}`, boton('1', K.precioArticulo(id, a), compra(K.precioArticulo(id, a), () => dar(a, 1), refrescar)), hoy === a)),
      ...O.da.map(a => fila(icono(a, 54), ficha(a).nombre, `Tienes ${cuantos(a)}`, [1, 5].map(n => boton(String(n), K.precioGenero(id, a) * n, compra(K.precioGenero(id, a) * n, () => dar(a, n), refrescar))))),
    ].filter(Boolean)],
    ['Muebles', () => O.muebles.map(m => fila(mueble(m), MUEBLES[m].nombre, `Para tu casa o tu local. Guardas ${juego.partida.baul[m] || 0} en el baúl`, boton('1', K.precioMuebleEn(id, m), compra(K.precioMuebleEn(id, m), () => alBaul(m), refrescar))))],
    ['Te compra', () => { const l = K.quiere(id); return [el('p', { class: 'nota' }, `Aquí pagan un poco más por ${O.compra[1]}. Hasta ${K.TOPE_COMPRA} de cada cosa al día.`), ...l.map(i => { const n = K.admite(id, i), v = q => el('button', { class: 'boton', onclick: () => { const g = K.vender(id, i, q); if (g) aviso(`Has ganado ${g} monedas`); refrescar(); } }, q === 1 ? 'Vender 1' : `Vender ${q}`); return fila(icono(i, 54), ficha(i).nombre, n ? `Tienes ${cuantos(i)}` : 'Por hoy ya no quieren más', n ? [v(1), n > 1 && v(n), dinero(K.pagaPor(i))].filter(Boolean) : null); }), !l.length && el('p', { class: 'vacio' }, 'Ahora no llevas nada de eso.')].filter(Boolean); }],
    ['Encargo', () => { const e = K.encargo(id), n = total(e.cosa); return el('div', { class: 'encargo' }, caraDe(c.quien, 84), el('div', {}, el('p', {}, e.hecho ? 'Justo lo que hacía falta. Mañana seguro que falta otra cosa.' : `Hoy ando buscando ${ficha(e.cosa).nombre.toLowerCase()} (${e.q}). Lo pago al doble de lo normal.`), el('div', { class: 'pedido' }, icono(e.cosa, 60), el('span', {}, e.hecho ? 'Entregado' : `Tienes ${n} de ${e.q}`)), el('button', { class: 'boton principal', disabled: e.hecho || n < e.q, onclick: () => { if (!K.cumplirEncargo(id)) return; suena('premio'); aviso(`${quien} te da ${e.pago} monedas`); refrescar(); } }, e.hecho ? '¡Gracias!' : 'Entregar', !e.hecho && dinero(e.pago)))); }],
  ]);
}
/** Hablar con quien atiende una tienda y no vive en el pueblo. */
export function hablarTendero(i, mundo) {
  const T = TENDEROS[i.quien]; voz(T.tono, 6); hablar({ nombre: T.nombre, retrato: caraDe(i.quien), paginas: [elegir(T.frases)], opciones: [{ texto: 'Ver la tienda', principal: true, accion: () => abrirComercio(i.tienda, mundo) }, K.duda(i.quien) && { texto: 'Sobre tu tienda', accion: () => aconsejar(i.quien) }, { texto: 'Hasta luego' }].filter(Boolean) });
}
export function hablarPaseante(i) { i.frase = i.dicho ? elegir(PASEANTES.filter(f => f !== i.frase)) : i.frase; i.dicho = true; voz(240 + i.nombre.length * 23 % 160, 5); const l = el('canvas', { width: 224, height: 224, class: 'cara', style: { width: '112px', height: '112px' } }); retrato(l, i.cuerpo.ap, { enfoque: 'cara' }); hablar({ nombre: i.nombre, retrato: l, paginas: [i.frase] }); }

/** Alguien no sabe qué tienda poner y te pregunta. */
export function aconsejar(quien) {
  const q = K.duda(quien); if (!q) return; const tono = K.dueno(q.quien).tono, dice = f => f.replace('{n}', juego.partida.personajes[juego.partida.activo].nombre); voz(tono, 7);
  hablar({ nombre: q.nombre, retrato: caraDe(q.quien), paginas: q.pide.map(dice), opciones: [...Object.keys(q.dudas).map((t, i) => ({ texto: TIPOS[t].nombre, principal: !i, accion: () => { K.aconsejar(t); guardar(); suena('amistad'); voz(tono, 6); hablar({ nombre: q.nombre, retrato: caraDe(q.quien), paginas: [q.gracias, `La llamará «${q.dudas[t]}». En unos días abrirá en Valdetoldos.`] }); } })), { texto: 'Déjame pensarlo' }] });
}

/** El libro de la plaza: qué hay abierto, qué se está levantando y quién duda. */
export function abrirRegistro() {
  const l = juego.partida.comercios.lotes, q = K.duda(), libres = LOTES.filter(id => !l[id]).length; let cerrar;
  const fich = (dibujo, t, d, ...a) => el('div', { class: 'articulo' }, dibujo, el('div', {}, el('strong', {}, t), el('span', {}, d)), el('div', { class: 'acciones' }, a));
  const contenido = [
    q && el('div', { class: 'articulo rebaja' }, caraDe(q.quien, 58), el('div', {}, el('strong', {}, `${q.nombre} quiere abrir y duda`), el('span', {}, `¿${Object.keys(q.dudas).map(t => TIPOS[t].nombre).join(' o ')}? Si nadie le aconseja, decidirá en un par de días.`)), el('div', { class: 'acciones' }, el('button', { class: 'boton principal', onclick: () => { cerrar(); aconsejar(q.quien); } }, 'Dar un consejo'))),
    ...LOCALES.slice(1).map(id => fich(icono(comprado(id) && negocio(id).tipo ? TIPOS[negocio(id).tipo].muestra[0] : 'neg:tazabarro', 54), comprado(id) ? nombreLocal(id) : 'Local en venta', comprado(id) ? 'Es tuyo' : EN_VENTA[id].nota, !comprado(id) && dinero(EN_VENTA[id].precio))),
    ...LOTES.filter(id => l[id]).map(id => fich(caraDe(l[id].quien, 54), l[id].hecha ? K.nombreTienda(id) : `${K.nombreTienda(id)} (en obras)`, `${TIPOS[l[id].tipo].nombre}, de ${K.nombreDueno(l[id].quien)}${l[id].consejo ? '. Te hizo caso: 10 % menos' : ''}`)),
    el('p', { class: 'nota' }, libres ? `Quedan ${libres} ${libres === 1 ? 'solar libre' : 'solares libres'}. Cada pocos días alguien se anima.` : 'No queda ni un solar libre. Quién lo iba a decir.'),
  ].filter(Boolean);
  cerrar = abrirVentana({ titulo: 'Libro de comercios', clase: 'puesto comercio', contenido: el('div', { class: 'cuerpo-tienda' }, el('div', { class: 'hoja' }, contenido)) });
}
export function comprarLocal(id, alComprar) {
  const { precio, nota } = EN_VENTA[id], hay = juego.partida.monedas >= precio;
  hablar({ nombre: 'Local en venta', paginas: [`${nota} Cuesta ${precio} monedas y puedes montar otro negocio, aparte del de la plaza.${hay ? '' : ` Ahora tienes ${juego.partida.monedas}.`}`], opciones: hay ? [{ texto: `Comprar por ${precio}`, principal: true, accion: () => { if (!K.comprarLocal(id)) return; suena('premio'); aviso('El local es tuyo. Ve al mostrador para montarlo'); guardar(); alComprar(); } }, { texto: 'Ahora no' }] : [{ texto: 'Vale', principal: true }] });
}

// ---------- La Casa del Pueblo ----------
/** El mostrador de Bruna: materiales y muebles de madera, y su banco de trabajo. */
export function abrirTallerBruna() {
  const T = TALLER_BRUNA, de = llegado('bruna') ? 'Bruna' : 'El taller', compra = (precio, darlo, refrescar) => () => { if (!K.comprar(null, precio, darlo)) return; suena('moneda'); refrescar(); };
  const cerrar = ventana('El taller de Bruna', 'Muebles hechos aquí, un 25 % más baratos. Y material, si te falta.', refrescar => [
    ['Muebles', () => T.muebles.map(m => { const q = Math.round(MUEBLES[m].precio * T.descuento); return fila(mueble(m), MUEBLES[m].nombre, `Guardas ${juego.partida.baul[m] || 0} en el baúl`, boton('1', q, compra(q, () => alBaul(m), refrescar))); })],
    ['Materiales', () => T.materiales.map(m => { const q = Math.round((MATERIALES[m].precio || MATERIALES[m].venta * 2) * T.recargo); return fila(icono(m, 54), MATERIALES[m].nombre, `Tienes ${cuantos(m)}`, [1, 5].map(n => boton(String(n), q * n, compra(q * n, () => dar(m, n), refrescar)))); })],
    ['Banco de trabajo', () => el('div', { class: 'encargo' }, llegado('bruna') ? caraDe('bruna', 84) : null, el('div', {}, el('p', {}, `${de} te deja el banco: aquí la madera se hace tablón, la arcilla ladrillo y la arena cristal.`), el('button', { class: 'boton principal', onclick: () => { cerrar(); abrirTaller(); } }, 'Usar el banco')))],
  ]);
}
/** Las estanterías de Amadeo: un libro al día, que deja algo aprendido hasta la noche. */
export function abrirBiblioteca() {
  const hoy = K.libroDeHoy(); let cerrar; const tomo = k => el('i', { class: 'tomo', style: { background: k } });
  cerrar = abrirVentana({ titulo: 'La biblioteca de Amadeo', clase: 'puesto comercio', contenido: el('div', { class: 'cuerpo-tienda' }, el('p', { class: 'nota' }, hoy ? 'Un libro al día. Mañana, otro.' : 'Se lee un libro al día. Se tarda tres cuartos de hora y lo aprendido dura hasta la noche.'), el('div', { class: 'hoja' }, Object.entries(LIBROS).map(([id, L]) => fila(tomo(L.k), L.titulo, L.texto, hoy ? id === hoy && el('em', { class: 'hecho' }, 'Leído hoy') : el('button', { class: 'boton', onclick: () => { if (!K.leer(id)) return; cerrar(); suena('listo'); guardar(); hablar({ nombre: L.titulo, paginas: [L.texto, elegir(LEIDO)] }); } }, 'Leer'))))) });
}

/** Las novedades de Valdetoldos, por la mañana y de una en una. */
export function montarComercios() { al('dia', () => juego.partida.comercios.nuevas?.forEach((t, i) => setTimeout(() => juego.partida && luego(() => aviso(t)), 3400 + i * 3000))); }
