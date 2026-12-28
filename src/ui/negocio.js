// El negocio visto por quien lo lleva: elegir qué montar, carta, mejoras, atender y resumen del día.
import { TIPOS, PRODUCTOS, FAMA, NOMBRES_FAMA, MEJORAS, LIA, PEDIR, PEDIR_VECINO, CONTENTO, MARGEN_STOCK } from '../datos/negocio.js';
import { MUEBLES } from '../datos/muebles.js';
import { VECINOS } from '../datos/vecinos.js';
import { juego, sesion, fecha } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import * as N from '../nucleo/negocio.js';
import { ficha, total } from '../nucleo/inventario.js';
import { contar } from '../nucleo/amistad.js';
import { luzEn } from '../nucleo/reloj.js';
import { suena, voz } from '../nucleo/sonido.js';
import { el, elegir } from '../nucleo/util.js';
import { icono, estrella } from '../arte/alimentos.js';
import { retrato } from '../tres/estudio.js';
import { W, cosa, sombra } from '../arte/cocinaCerca.js';
import { destellos } from './pasosCocina.js';
import { pasoDe, fondoNegocio, acabado } from './pasosNegocio.js';
import { abrirTaller } from './taller.js';
import { conPestanas } from './tienda.js';
import { luego } from './charla.js';
import { abrirVentana, hablar, aviso } from './ventana.js';
import { ICONOS } from './iconos.js';

const dinero = n => el('span', { class: 'precio' }, el('span', { svg: ICONOS.moneda }), n.toLocaleString('es-ES'));
const carita = (ap, lado = 58) => { const l = el('canvas', { width: lado * 2, height: lado * 2, class: 'cara', style: { width: `${lado}px`, height: `${lado}px` } }); retrato(l, ap, { enfoque: 'cara' }); return l; };
const estrellas = n => el('span', { class: 'estrellas', role: 'img', 'aria-label': n ? `Mejor resultado: ${n} de 3 estrellas` : 'Sin preparar aún' }, [1, 2, 3].map(i => { const l = el('canvas', { width: 36, height: 36 }); estrella(l.getContext('2d'), 18, 19, 16, i <= n ? '#f5b63f' : '#ecd9cc'); return l; }));
const personas = n => `${n} ${n === 1 ? 'cliente' : 'clientes'}`;

export function abrirNegocio(mundo) {
  if (!N.esLocal(mundo.lugar)) { hablar({ nombre: 'Mostrador', paginas: ['Aquí queda bonito, pero para atender hace falta un local. El de la plaza es tuyo: pon allí un mostrador.'] }); return; }
  if (!N.negocio().tipo) { elegirTipo(mundo); return; } panel(mundo);
}
function elegirTipo(mundo) {
  const n = N.negocio(), antes = n.tipo;
  const cerrar = abrirVentana({ titulo: antes ? 'Cambiar de negocio' : '¿Qué quieres montar aquí?', clase: 'tipos', contenido: el('div', { class: 'cuerpo' }, el('div', { class: 'locales' }, Object.entries(TIPOS).map(([id, t]) => el('article', { class: id === antes ? 'actual' : '' }, el('div', { class: 'muestra' }, t.muestra.map(k => icono(k, 66))), el('h3', {}, t.nombre), el('p', {}, t.texto), el('button', { class: 'boton' + (id === antes ? '' : ' principal'), onclick: () => { cerrar(); if (id !== antes) montar(id); panel(mundo); } }, id === antes ? 'Seguir igual' : 'Montar')))), el('p', { class: 'nota' }, 'Puedes cambiar de idea cuando quieras: la fama y las mejoras se quedan contigo.')) });
  function montar(id) { // los muebles de estreno se colocan solos; lo que no cabe va al baúl
    n.tipo = id; n.puestos ??= []; if (!n.puestos.includes(id)) { n.puestos.push(id); let sobra = false; for (const [k, x, y, g = 0] of TIPOS[id].muebles) { const m = { id: k, x, y, g, c: MUEBLES[k].colores[0] }; if (mundo.interior.cabe(m)) mundo.interior.poner(m); else { juego.partida.baul[k] = (juego.partida.baul[k] || 0) + 1; sobra = true; } } mundo.interior.guardar(); mundo.actualizarInterior(); if (sobra) aviso('Lo que no cabía está en tu baúl'); }
    avisar('negocio'); avisar('misiones'); suena('listo');
  }
}
function intentarAbrir(mundo) { const no = mundo.clientes.abrir(); aviso(no || '¡Abierto! Quédate dentro: los clientes irán llegando'); return !no; }
function panel(mundo, inicial = 0) {
  const n = N.negocio(), tipo = TIPOS[n.tipo], cl = mundo.clientes, abierto = N.estaAbierto(); let cerrar;
  const hoy = () => { const h = N.hoy(), f = N.nivelFama(), sig = FAMA[f + 1], e = N.encanto(); return [
    el('div', { class: 'letrero' }, el('div', {}, el('h3', {}, N.nombreLocal(sesion.local)), el('p', {}, NOMBRES_FAMA[f])), el('button', { class: 'boton principal grande', onclick: () => { if (N.estaAbierto()) { cerrar(); cl.cerrar(); return; } if (intentarAbrir(mundo)) cerrar(); } }, abierto ? 'Cerrar el local' : 'Abrir el local')),
    el('div', { class: 'medida ancha' }, el('span', {}, 'Fama'), el('i', {}, el('b', { style: { width: `${sig ? (n.fama - FAMA[f]) / (sig - FAMA[f]) * 100 : 100}%` } })), el('span', {}, sig ? `${n.fama} de ${sig}` : 'Al máximo')),
    el('div', { class: 'medida ancha' }, el('span', {}, 'Encanto'), el('i', {}, el('b', { style: { width: `${e * 20}%` } })), el('span', {}, `${e} de 5`)),
    el('p', { class: 'nota' }, e < 5 ? 'Pon muebles distintos y cosas en la pared para ganar encanto: suben las propinas.' : 'El local está precioso. Las propinas lo notan.'),
    el('div', { class: 'cifras' }, [['Clientes hoy', h.clientes], ['Ventas', dinero(h.ventas)], ['Propinas', dinero(h.propinas)], ['Clientes en total', n.clientes]].map(([t, v]) => el('div', {}, el('strong', {}, v), el('span', {}, t)))),
  ]; };
  const carta = () => [...N.productos().map(k => { const p = PRODUCTOS[k], ya = N.abierto(k), si = ya && !n.quita.includes(k), falta = !N.conCosas(k); return el('div', { class: 'articulo' + (ya ? '' : ' fuera') }, icono(`neg:${k}`, 58), el('div', {}, el('strong', {}, p.nombre, ya && estrellas(n.maestria[k] || 0)), el('span', {}, !ya ? `Cuando tu local sea: ${NOMBRES_FAMA[p.nivel].toLowerCase()}` : p.usa ? `Gasta ${Object.entries(p.usa).map(([i, q]) => `${q} de ${ficha(i).nombre.toLowerCase()} (tienes ${total(i)})`).join(' y ')}` : 'No gasta nada de tu mochila')), el('div', { class: 'acciones' }, dinero(N.precioCosa(k)), ya && el('button', { class: 'boton interruptor', 'aria-pressed': String(si), onclick: () => { if (si) n.quita.push(k); else n.quita.splice(n.quita.indexOf(k), 1); h.pintar(); } }, si ? (falta ? 'Faltan cosas' : 'En la carta') : 'Fuera'))); }),
    tipo.lema && el('div', { class: 'articulo' }, icono({ cafeteria: 'plato:tortilla', pasteleria: 'ensaimada', jugueteria: 'bufanda' }[n.tipo] || 'zanahoria', 58), el('div', {}, el('strong', {}, tipo.lema), el('span', {}, `Se pagan un ${Math.round(MARGEN_STOCK * 100 - 100)} % mejor que en el puesto. ${N.deMochila().length ? `Ahora: ${N.deMochila().slice(0, 4).map(i => ficha(i).nombre.toLowerCase()).join(', ')}${N.deMochila().length > 4 ? '…' : ''}` : n.stock ? 'Ahora no llevas nada que valga.' : 'No se ofrece.'}`)), el('div', { class: 'acciones' }, el('button', { class: 'boton interruptor', 'aria-pressed': String(n.stock), onclick: () => { n.stock = !n.stock; h.pintar(); } }, n.stock ? 'En la carta' : 'Fuera')))].filter(Boolean);
  const mejoras = () => Object.entries(MEJORAS).map(([id, m]) => { const ya = N.tieneMejora(id), alto = N.nivelFama() >= (m.nivel || 0); return el('div', { class: 'articulo' }, m.dibujo ? icono(m.dibujo, 58) : carita(LIA), el('div', {}, el('strong', {}, m.nombre), el('span', {}, alto || ya ? m.texto : `${m.texto} Disponible cuando tu local sea: ${NOMBRES_FAMA[m.nivel].toLowerCase()}`)), el('div', { class: 'acciones' }, ya ? el('em', { class: 'hecho' }, 'La tienes') : el('button', { class: 'boton', disabled: !alto || juego.partida.monedas < m.precio, onclick: () => { if (N.mejorar(id)) { suena('premio'); aviso(`${m.nombre}: listo`); h.pintar(); } } }, dinero(m.precio)))); });
  const local = () => { const entrada = el('input', { id: 'nombre-local', maxlength: '24', value: n.nombre, placeholder: N.nombreLocal(sesion.local), autocomplete: 'off', oninput: e => { n.nombre = e.target.value.trim(); avisar('negocio'); } }); return [el('label', { class: 'campo' }, 'Nombre del local', entrada), el('p', {}, 'Para cambiar muebles, suelo, paredes o tamaño, cierra el local y pulsa «Decorar». La fachada se cambia desde la puerta, por fuera.'), el('div', { class: 'fila' }, el('button', { class: 'boton', disabled: abierto, onclick: () => { cerrar(); elegirTipo(mundo); } }, 'Cambiar de negocio'))]; };
  const h = conPestanas([['Hoy', hoy], ['Carta', carta], ['Mejoras', mejoras], ['Local', local]], inicial);
  cerrar = abrirVentana({ titulo: tipo.nombre, clase: 'puesto negocio', contenido: el('div', { class: 'cuerpo-tienda' }, h.cab, h.cuerpo) });
}

// ---------- Atender ----------
const articulo = c => { const n = N.nombreCosa(c).toLowerCase(); if (N.esStock(c)) return n; return `${/^(galletas|sales)/.test(n) ? 'unas' : /^(corona|maceta|postal|vela|cesta|tarrina|copa|magdalena|tarta|peonza|taza|vajilla|colonia)/.test(n) ? 'una' : 'un'} ${n}`; };
const conCosa = (frase, c) => frase.replace('{c}', articulo(c)).replace('{C}', articulo(c).replace(/^./, l => l.toUpperCase()));
export function atender(o, mundo) {
  if (o.fase0 !== 'espera') return; const c = o.cosa0, V = o.esVecino && VECINOS[o.esVecino], n = N.negocio(), tono = V?.tono || 260 + (o.nombre.length * 37) % 220, otra = N.pedido(o.esVecino, c);
  o.frase ??= o.esVecino ? PEDIR_VECINO[o.esVecino] : elegir(PEDIR); voz(tono, 6); const hay = N.sigueHabiendo(c), sabe = !N.esStock(c) && n.maestria[c] === 3, envuelve = N.esStock(c) && n.tipo === 'tienda';
  hablar({ nombre: o.nombre, retrato: carita(o.apariencia, 112), paginas: [conCosa(o.frase, c)], opciones: [
    hay && { texto: N.esStock(c) ? (envuelve ? 'Envolver' : 'Servir') : 'Preparar', principal: true, accion: () => (N.esStock(c) && !envuelve ? entregar(o, c, ficha(c).estrellas || 2, mundo, true) : preparar(o, c, mundo)) },
    hay && (sabe || envuelve) && { texto: 'Servir rápido', accion: () => entregar(o, c, sabe ? 3 : 2, mundo, true) },
    otra && otra !== c && { texto: 'Proponer otra cosa', principal: !hay, accion: () => { mundo.clientes.cambiar(o, otra); hablar({ nombre: o.nombre, retrato: carita(o.apariencia, 112), paginas: [`Pues también me gusta. ${conCosa('{C}', otra)}, entonces.`], opciones: [{ texto: 'Marchando', principal: true, accion: () => atender(o, mundo) }] }); o.frase = '{C}, por favor.'; } },
    { texto: 'Un momento', principal: !hay && !(otra && otra !== c) }].filter(Boolean) });
}
function entregar(o, c, s, mundo, rapido) {
  const r = N.cobrar(c, s, o.esVecino), g = sesion.negocio, dicho = elegir(CONTENTO[s - 1]); if (g) { g.clientes++; g.ganado += r.precio + r.propina; } mundo.clientes.servido(o, s); suena('moneda');
  if (rapido) aviso(`${o.nombre} paga ${r.precio}${r.propina ? ` y deja ${r.propina} de propina` : ''}`); return { ...r, dicho };
}
function preparar(o, c, mundo) {
  const r = N.esStock(c) ? { nombre: N.nombreCosa(c), pasos: [['envolver', N.dibujoCosa(c)]] } : { ...PRODUCTOS[c], id: c }, est = fecha().estacion, noche = luzEn(juego.partida.minuto).noche > 0.6, tipo = N.negocio().tipo, foto = el('canvas', { width: 240, height: 240 }); retrato(foto, o.apariencia, { enfoque: 'cara' });
  abrirTaller({ receta: r, crear: pasoDe, etiqueta: 'Mostrador', fondo: q => fondoNegocio(q, tipo, est, noche),
    acabar(s) { const q = entregar(o, c, s, mundo); return { texto: `${o.nombre}: «${q.dicho}»`, vale: `Paga ${q.precio}${q.propina ? ` y deja ${q.propina} de propina` : ''}.` }; },
    servido(q, t, v) { destellos(q, W / 2 - 90, 258, t, 12, 220); sombra(q, W / 2 - 90, 396, 210, 34, 0.4); const cae = 268 - Math.max(0, 1 - v * 3) * 60; if (!acabado(q, r, W / 2 - 90, cae, 5)) cosa(q, N.dibujoCosa(c), W / 2 - 90, cae, 5); const y = 236 + Math.sin(t * 5) * 4 * Math.max(0, 1 - v / 4), x = W / 2 + 224; sombra(q, x, 398, 110, 18, 0.34); q.save(); q.beginPath(); q.roundRect(x - 96, y - 82, 192, 212, 34); q.fillStyle = '#fffaf2'; q.fill(); q.beginPath(); q.roundRect(x - 86, y - 72, 172, 172, 26); q.fillStyle = '#d3ecee'; q.fill(); q.clip(); q.drawImage(foto, x - 86, y - 72, 172, 172); q.restore(); q.font = '700 22px Baloo, sans-serif'; q.textAlign = 'center'; q.fillStyle = '#4b3a4a'; q.fillText(o.nombre, x, y + 122); } });
}

// ---------- Rótulo de "abierto" y resumen ----------
export function montarNegocio(mundo) {
  const texto = el('span'), boton = el('button', { onclick: () => { if (sesion.negocio) mundo.clientes.cerrar(); else if (!N.negocio().tipo) elegirTipo(mundo); else intentarAbrir(mundo); } }), n = el('div', { id: 'abierto', hidden: true }, el('i'), texto, boton); document.body.append(n); let previo = '';
  mundo.events.on('postupdate', () => { // dentro del local se ve siempre si está abierto o cerrado
    const s = sesion.negocio, ver = sesion.jugando && (!!s || (N.esLocal(mundo.lugar) && !sesion.ventanas)); if (n.hidden === ver) n.hidden = !ver; if (!ver) return; const e = s ? mundo.clientes.esperando.length : 0, tipo = N.negocio().tipo;
    const t = s ? `${e ? `${personas(e)} esperando` : 'Abierto'} · ${s.ganado} monedas` : !tipo ? 'Local vacío' : N.enHorario() ? 'Cerrado: así no entra nadie' : 'Cerrado hasta las 8'; if (t === previo) return; texto.textContent = previo = t; n.classList.toggle('cerrado', !s); boton.textContent = s ? 'Cerrar' : tipo ? 'Abrir' : 'Montar negocio'; boton.hidden = !s && !!tipo && !N.enHorario(); });
  al('atendido', () => contar('atender')); al('ultimos', () => aviso('Son las nueve. Ya no entra nadie más: atiende con calma a quien queda.'));
  al('fama', f => luego(() => { suena('premio'); const nuevos = N.productos().filter(k => PRODUCTOS[k].nivel === f), mej = Object.values(MEJORAS).filter(m => m.nivel === f); const cerrar = abrirVentana({ titulo: NOMBRES_FAMA[f], clase: 'pregunta premio', contenido: el('div', { class: 'cuerpo' }, el('p', { class: 'grande' }, `${N.nombreLocal(sesion.local)} da que hablar. Ahora vendrá más gente.`), (nuevos.length > 0 || mej.length > 0) && el('div', { class: 'premios' }, nuevos.map(k => el('div', { class: 'celda' }, icono(`neg:${k}`, 66), el('span', {}, `En la carta: ${PRODUCTOS[k].nombre.toLowerCase()}`))), mej.map(m => el('div', { class: 'celda' }, m.dibujo ? icono(m.dibujo, 66) : carita(LIA, 66), el('span', {}, `Mejora: ${m.nombre}`)))), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => cerrar() }, '¡Qué bien!'))) }); }));
  al('cierre', s => { if (!s.clientes || !juego.partida) return; luego(() => { const h = N.hoy(), e = N.encanto(); const cerrar = abrirVentana({ titulo: 'Local cerrado', clase: 'pregunta', contenido: el('div', { class: 'cuerpo' }, el('p', {}, `Has atendido a ${personas(s.clientes)} y has ganado ${s.ganado} monedas.${h.vecinos.length ? ` Hoy han venido ${h.vecinos.map(v => VECINOS[v].nombre).join(', ').replace(/, ([^,]*)$/, ' y $1')}.` : ''}`), el('p', { class: 'nota' }, e < 3 ? 'Idea: con más muebles distintos, las propinas suben.' : N.negocio().mejoras.length < 4 ? 'En el mostrador, en «Mejoras», hay cosas que ayudan mucho.' : 'El pueblo habla muy bien de ti.'), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => cerrar() }, 'Vale'))) }); }); });
}
