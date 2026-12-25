// La huerta especial en la interfaz: mesa de cruces, avisos de lo raro que sale y la hoja del Diario.
import { CULTIVOS } from '../datos/cultivos.js';
import { CORRIENTES, HIBRIDOS, HITOS_HUERTA, KILOS, MUTACIONES, NO_CASAN, RAROS, TOTAL_ESPECIALES } from '../datos/especiales.js';
import { MUEBLES } from '../datos/muebles.js';
import { ESTACIONES } from '../datos/estaciones.js';
import { fecha, juego, sesion } from '../nucleo/estado.js';
import * as X from '../nucleo/especiales.js';
import { cuantos, ficha } from '../nucleo/inventario.js';
import { contar } from '../nucleo/amistad.js';
import { al, avisar } from '../nucleo/eventos.js';
import { guardar } from '../nucleo/guardado.js';
import { suena } from '../nucleo/sonido.js';
import { luzEn } from '../nucleo/reloj.js';
import { el, elegir, aclarar, limitar, mezclar, oscurecer } from '../nucleo/util.js';
import { elipse, caja, trazo, banda, bola, TAU } from '../arte/lienzo.js';
import { estrella, icono } from '../arte/alimentos.js';
import { iconoMueble } from '../tres/estudio.js';
import * as U from '../arte/cocinaCerca.js';
import { destellos, particulas } from './pasosCocina.js';
import { abrirTaller } from './taller.js';
import { luego } from './charla.js';
import { abrirVentana, aviso } from './ventana.js';

const { W, H, CX, sombra, barra, cosa } = U, min = id => CULTIVOS[id].nombre.toLowerCase();
const FLOR = { rabano: '#ffd9e6', zanahoria: '#ffffff', patata: '#d9c3ee', fresa: '#ffffff', tomate: '#ffe05c', calabacin: '#ffc23f', maiz: '#f6e3a0', calabaza: '#ffb02e', cebolla: '#e2c8f5', puerro: '#f2b8dc', espinaca: '#dff0a8' };

// ---------- Mesa de cruces ----------
const DOS = { a: null, b: null };
export function abrirCruces(mundo) {
  const hoja = el('div', { class: 'cuerpo cruces' }); let foco = null;
  const poner = k => { suena('poner'); foco = k; if (DOS.a === k) DOS.a = null; else if (DOS.b === k) DOS.b = null; else if (!DOS.a) DOS.a = k; else DOS.b = k; pintar(); };
  const hueco = k => el('div', { class: 'hueco-cruce' + (k ? '' : ' vacio') }, k ? [icono(k, 78), el('strong', {}, CULTIVOS[k].nombre)] : [el('em', {}, '?'), el('span', {}, 'Elige una')]);
  const pintar = () => {
    const tengo = X.cruzables(), p = juego.partida; for (const q of ['a', 'b']) if (DOS[q] && !tengo.includes(DOS[q])) DOS[q] = null;
    const { a, b } = DOS, sabe = a && b && X.sabido(a, b), sale = el('div', { class: 'hueco-cruce sale' }, sabe && sabe !== 'abono' ? [icono(sabe, 78), el('strong', {}, CULTIVOS[sabe].nombre)] : sabe ? [icono('abono', 78), el('strong', {}, 'No casan')] : [el('em', {}, '?'), el('span', {}, a && b ? 'Por descubrir' : '')]);
    const n = X.abonables().length, hay = cuantos('abono');
    hoja.replaceChildren(el('p', {}, 'Elige dos cosechas distintas de tu huerta. Si se gustan, dan semillas híbridas. Si no, abono.'),
      el('div', { class: 'mezcla' }, hueco(a), el('b', {}, '+'), hueco(b), el('b', {}, '='), sale),
      el('div', { class: 'fila centro' }, el('button', { class: 'boton principal', id: 'cruzar', disabled: !(a && b), onclick: () => { cerrar(); polinizar(a, b, mundo); } }, 'Cruzarlas')),
      tengo.length ? el('div', { class: 'rejilla' }, tengo.map(k => el('button', { class: 'celda', 'data-k': k, 'aria-pressed': String(a === k || b === k), onclick: () => poner(k) }, icono(k, 58), el('b', {}, String(cuantos(k))), el('span', {}, CULTIVOS[k].nombre)))) : el('p', { class: 'vacio' }, 'No llevas ninguna cosecha encima. Trae un par de cosas distintas de la huerta.'),
      el('div', { class: 'articulo' }, icono('abono', 54), el('div', {}, el('strong', {}, `Abono con purpurina: ${hay}`), el('span', {}, 'Las plantas abonadas tienen el triple de posibilidades de salir raras. Lo venden en el puesto.')), el('div', { class: 'acciones' }, el('button', { class: 'boton', disabled: !hay || !n, onclick: () => { const q = X.abonar(); if (!q) return; mundo.huerta.pintar(); suena('chispa'); aviso(q === 1 ? 'Una planta abonada' : `${q} plantas abonadas`); guardar(); pintar(); } }, hay && !n ? 'No hay nada que abonar' : 'Abonar la huerta'))),
      el('section', {}, el('h3', {}, `Híbridos descubiertos: ${Object.keys(p.especiales.sabidos).length} de ${HIBRIDOS.length}`), el('div', { class: 'rejilla' }, HIBRIDOS.map(celdaHibrido))));
    if (foco) hoja.querySelector(`[data-k=${foco}]`)?.focus({ preventScroll: true });
  };
  pintar(); const cerrar = abrirVentana({ titulo: 'Mesa de cruces', clase: 'puesto', contenido: hoja });
}
const cuando = k => { const e = ESTACIONES.filter(q => CULTIVOS[k].padres.every(x => CULTIVOS[x].estaciones.includes(q.id))); return e.map(q => q.nombre.toLowerCase()).join(' u ').replace(' u ', e[1]?.nombre.startsWith('O') ? ' u ' : ' o '); };
function celdaHibrido(k) { const s = juego.partida.especiales.sabidos[k], [a, b] = CULTIVOS[k].padres, d = icono(k, 58); if (!s) d.classList.add('sombra'); return el('div', { class: 'celda' }, d, el('span', {}, s ? CULTIVOS[k].nombre : '¿?'), el('small', {}, s ? `${CULTIVOS[a].nombre} y ${min(b)}` : `Pista: lleva ${min(a)}${cuando(k) ? `, de ${cuando(k)}` : ''}`)); }

function fondoHuerta(c, est, noche) {
  const o = k => (noche ? mezclar(k, '#4b4d85', 0.45) : k), l = U.fijo(`huerta${est.id}${noche}`, W, H, c => {
    banda(c, noche ? ['#4f5796', '#a58fc0'] : ['#9fd8ee', '#eef8ee'], 0, 0, 0, 170, c => c.rect(0, 0, W, 200)); if (noche) for (let i = 0; i < 40; i++) elipse(c, (i * 197) % W, (i * 53) % 110, 1.3, 1.3, '#fff6d8'); else [[130, 44, 1], [640, 34, 1.3], [400, 62, 0.8]].forEach(([x, y, e]) => [[0, 0, 26], [28, 6, 20], [-28, 7, 19], [8, -11, 19]].forEach(([a, b, r]) => elipse(c, x + a * e, y + b * e, r * e, r * e * 0.75, '#ffffff')));
    elipse(c, 180, 190, 330, 70, o(est.hierbaOscura)); elipse(c, 660, 196, 380, 74, o(est.hierba)); for (let i = 0; i < 15; i++) { banda(c, [o('#e6c49c'), o('#c1946a')], 0, 112, 0, 200, c => c.roundRect(i * 62 - 10, 112 + (i % 2) * 5, 40, 100, [14, 14, 0, 0])); } caja(c, 0, 142, W, 13, 4, o('#b98a62'));
    banda(c, ['#c99263', '#e3b686', '#d6a06c', '#b98052'], 0, 186, 0, H, c => c.rect(0, 186, W, H)); caja(c, 0, 186, W, 9, 0, '#96623e'); [250, 322, 396].forEach(y => caja(c, 0, y, W, 2.4, 0, 'rgba(120,70,45,.35)')); for (let i = 0; i < 26; i++) { c.globalAlpha = 0.18; trazo(c, '#8a5636', 1.6, c => { const x = (i * 211) % W, y = 206 + (i * 67) % 220; c.moveTo(x, y); c.quadraticCurveTo(x + 40, y + 4, x + 90 + (i % 4) * 20, y); }); } c.globalAlpha = 1;
    const a = [[60, 408], [786, 420], [430, 424]]; a.forEach(([x, y], i) => { for (let j = 0; j < 9; j++) elipse(c, x + Math.sin(j * 2.4) * 34, y + Math.cos(j * 2.4) * 9, 5 - i, 3, '#7d5442'); });
  }, null); c.drawImage(l, 0, 0, W, H);
}
/** Una maceta con una flor grande abierta y, delante, la cosecha de la que viene. */
function flor(c, x, k, polen, t, luz) {
  const y = 176, C = FLOR[k], g = Math.sin(t * 1.3 + x) * 0.03; sombra(c, x, 392, 120, 22, 0.35); trazo(c, '#5f9a5c', 11, c => { c.moveTo(x, 320); c.quadraticCurveTo(x - 8, 260, x, y); }); for (const s of [-1, 1]) { c.save(); c.translate(x, 292); c.rotate(s * 1.05 + g); banda(c, ['#9fd48a', '#5f9a5c'], -14, 0, 14, 0, c => { c.moveTo(0, 0); c.bezierCurveTo(-24, -26, -16, -66, 0, -84); c.bezierCurveTo(16, -66, 24, -26, 0, 0); }); c.restore(); }
  c.save(); c.translate(x, y); c.rotate(g); for (let v = 0; v < 2; v++) for (let i = 0; i < 7; i++) { c.save(); c.rotate(i * TAU / 7 + v * 0.45); banda(c, [aclarar(C, 0.55), v ? aclarar(C, 0.2) : C, oscurecer(C, 0.16)], 0, -92 + v * 16, 0, -10, c => { c.moveTo(0, -8); c.bezierCurveTo(-34, -30, -30, -84 + v * 18, 0, -92 + v * 18); c.bezierCurveTo(30, -84 + v * 18, 34, -30, 0, -8); }); c.restore(); }
  bola(c, 0, 0, 29, 29, '#f0b03f'); for (let i = 0; i < 34; i++) { const a = i * 2.4, r = Math.sqrt(i / 34) * 25; elipse(c, Math.cos(a) * r, Math.sin(a) * r, 3, 3, i / 34 < polen ? '#fff2a0' : '#c9822e'); } if (luz) { c.globalAlpha = 0.35 + 0.25 * Math.sin(t * 5); trazo(c, '#fffaf0', 5, c => c.arc(0, 0, 44, 0, TAU)); c.globalAlpha = 1; } c.restore();
  banda(c, ['#f0a37f', '#d97f60', '#b55f48'], x - 66, 0, x + 66, 0, c => { c.moveTo(x - 62, 316); c.lineTo(x + 62, 316); c.lineTo(x + 46, 392); c.quadraticCurveTo(x, 402, x - 46, 392); }); banda(c, ['#f7b794', '#d17757'], x - 70, 0, x + 70, 0, c => c.roundRect(x - 70, 302, 140, 24, 8)); cosa(c, k, x, 354, 0.95);
}
/** Pincel cargado de polen: cuanto más despacio se lleva, menos se cae. */
function pasoPolen(a, b) {
  const xa = 210, xb = 650, y0 = 176, polvo = particulas(), viajes = 3; let x = CX, y = 300, carga = 0, puesto = 0, hechos = 0, suma = 0, antes = null, son = 0, auto = 0; const cerca = q => Math.hypot(x - q, y - y0) < 62;
  const p = { texto: `Moja el pincel en la flor de ${min(a)} y llévalo despacio a la de ${min(b)}. Tres viajes (o pulsa E)`,
    mover(nx, ny) { const d = antes ? Math.hypot(nx - antes[0], ny - antes[1]) : 0; antes = [nx, ny]; x = nx; y = ny; roza(d); }, soltar() {}, tecla(q) { if (q === 'usar' && !auto) auto = 0.001; },
    paso(dt) {
      polvo.paso(dt); if (auto && !p.hecho) { auto += dt * 1.25; const q = Math.min(1, auto), i = q < 0.25 ? 0 : q < 0.75 ? (q - 0.25) * 2 : 1; x = xa + (xb - xa) * i + Math.sin(auto * 40) * (i % 1 ? 0 : 14); y = y0 - Math.sin(i * Math.PI) * 60; antes = [x, y]; if (q < 0.25) carga = Math.min(1, q * 4.2); else if (q >= 0.75) deja(dt * 2.4); if (auto > 1.6) auto = 0; }
      const v = p.vel || 0; p.vel = v * Math.max(0, 1 - dt * 9); if (!auto && carga > 0 && !cerca(xa) && !cerca(xb) && v > 1100) { const cae = Math.min(carga - 0.12, dt * (v - 1100) / 900); if (cae > 0) { carga -= cae; polvo.salta(x, y + 26, '#ffe58a', 2, 60); } }
    },
    dibujar(c, t) {
      flor(c, xa, a, 1 - hechos * 0.2, t, carga < 0.95); flor(c, xb, b, (hechos + (puesto || 0)) / viajes, t, carga >= 0.95); if (!p.hecho) { c.globalAlpha = 0.5; trazo(c, '#fffaf0', 4, c => { c.setLineDash([3, 15]); c.lineDashOffset = -t * 30; c.moveTo(xa + 110, 130); c.quadraticCurveTo(CX, 60, xb - 110, 130); }); c.setLineDash([]); c.globalAlpha = 1; }
      c.save(); c.translate(x, y); c.rotate(-0.55); banda(c, ['#8fc1dd', '#5f8fb4'], -7, 0, 7, 0, c => c.roundRect(-6, -168, 12, 122, 6)); banda(c, ['#f4e0a8', '#c99f4a'], -10, 0, 10, 0, c => c.roundRect(-9, -52, 18, 22, 4)); const k = mezclar('#a9764f', '#ffe05c', carga); banda(c, [aclarar(k, 0.25), k, oscurecer(k, 0.2)], -14, 0, 14, 0, c => { c.moveTo(-9, -32); c.bezierCurveTo(-20, -12, -12, 4, 0, 14); c.bezierCurveTo(12, 4, 20, -12, 9, -32); }); c.restore();
      polvo.dibujar(c); barra(c, (hechos + puesto) / viajes); if (p.hecho) destellos(c, xb, y0, t);
    } };
  function roza(d) { if (p.hecho || auto) return; p.vel = Math.max(p.vel || 0, d * 60); if (d < 0.5) return; if (cerca(xa) && carga < 1) { carga = Math.min(1, carga + d / 190); if ((son += d) > 60) { son = 0; suena('frotar'); polvo.salta(x, y, '#ffe58a', 3, 70); } if (carga === 1) suena('toque'); } else if (cerca(xb) && (carga > 0.1 || puesto)) deja(d / 190); }
  function deja(q) { if (p.hecho || (carga <= 0 && !puesto)) return; if (!puesto) { suma += limitar(carga, 0, 1); p.trae = carga; } puesto = Math.min(1, puesto + q); carga = Math.max(0, (p.trae || 0) * (1 - puesto)); polvo.salta(xb, y0, '#ffe58a', 1, 90); if (puesto >= 1) { puesto = 0; carga = 0; hechos++; suena('chispa'); if (hechos >= viajes) { p.hecho = true; p.nota = suma / viajes; auto = 0; } } }
  return p;
}
function polinizar(a, b, mundo) {
  const est = fecha().estacion, noche = luzEn(juego.partida.minuto).noche > 0.6; let r;
  abrirTaller({
    receta: { nombre: `${CULTIVOS[a].nombre} y ${min(b)}`, pasos: [['polen', { a, b }]] }, crear: (_, d) => Object.assign(pasoPolen(d.a, d.b), { hecho: false, nota: 0, tipo: 'polen' }), etiqueta: 'Mesa de cruces', fondo: c => fondoHuerta(c, est, noche),
    acabar(s, cerrar) {
      r = X.cruzar(a, b, s); avisar('mochila'); if (r.hibrido) contar('hibrido'); guardar(); const otra = el('button', { class: 'boton', onclick: () => { cerrar(); abrirCruces(mundo); } }, 'Volver a la mesa');
      return r.hibrido ? { texto: `${r.nuevo ? '¡Híbrido nuevo! ' : ''}${CULTIVOS[r.hibrido].nombre}. ${CULTIVOS[r.hibrido].texto}`, vale: `${r.n} ${r.n === 1 ? 'semilla' : 'semillas'} en la mochila. Se plantan en cualquier estación.`, botones: [otra] } : { texto: elegir(NO_CASAN), vale: 'Un abono con purpurina en la mochila.', botones: [otra] };
    },
    servido(c, q) { destellos(c, CX, 260, q, 12, 230); sombra(c, CX, 396, 190, 30, 0.35); if (r.hibrido) { cosa(c, r.hibrido, CX - 80, 262, 3.9, Math.sin(q * 1.4) * 0.04); cosa(c, r.id, CX + 120, 296, 2.7, 0.12); } else cosa(c, 'abono', CX, 268, 4.2, Math.sin(q * 1.4) * 0.03); },
  });
}

// ---------- Avisos ----------
function presentar(titulo, dibujo, nombre, textos, alAcabar) { suena('premio'); const cerrar = abrirVentana({ titulo, clase: 'pregunta premio', alCerrar: alAcabar, contenido: el('div', { class: 'cuerpo' }, el('div', { class: 'hallazgo' }, icono(dibujo, 150)), el('p', { class: 'grande' }, nombre), textos.filter(Boolean).map(t => el('p', {}, t)), el('div', { class: 'fila centro' }, el('button', { class: 'boton principal', onclick: () => cerrar() }, '¡Qué bien!'))) }); }
export function montarEspeciales() {
  al('brotaRaro', l => { sesion.brotes = true; luego(() => { sesion.brotes = false; const h = juego.partida.huerta, n = l.map(i => h[i]).filter(X.esEspecial); if (!n.length) return; suena('chispa'); aviso(n.length === 1 ? `Algo raro ha salido en tu huerta: ${X.nombrePieza(n[0]).toLowerCase()}` : `Han salido ${n.length} cosas raras en tu huerta. Ve a verlas`); }); });
  al('especialCogido', s => {
    const [clase, k] = s.id.split(':'), muta = MUTACIONES[clase], c = muta ? `mut:${clase}` : s.id; if (clase === 'vaca') suena('muge'); contar(clase === 'raro' ? 'raro' : clase === 'giga' ? 'gigante' : 'mutacion'); guardar(); const nueva = s.nueva;
    if (!nueva) { if (s.kilos) luego(() => aviso(`${s.kilos} kilos. Tu récord de ${min(k)}: ${juego.partida.coleccion[c]}`)); return; }
    luego(() => (muta ? presentar('¡Una mutación!', s.id, ficha(s.id).nombre, [muta.texto, 'Hay quien se pasa la vida regando y no ve ninguna.']) : clase === 'giga' ? presentar('¡Gigante!', s.id, `${ficha(s.id).nombre}: ${s.kilos} kilos`, ['Las cuatro se han puesto de acuerdo por la noche. No se sabe quién lo propuso.']) : presentar('De otro color', s.id, RAROS[k].nombre, ['A veces una planta decide no parecerse a las demás. Vale el triple y sabe igual.'])));
  });
  al('abeja', k => luego(() => { suena('zumba'); aviso(`Las abejas han cruzado dos plantas: una semilla de ${min(k)}`); }));
}

// ---------- Diario ----------
export function hojaHuerta(repintar) {
  const e = juego.partida.especiales, c = juego.partida.coleccion, n = X.hallados(), hecho = h => e.hitos.includes(h.n);
  const hito = h => { const listo = n >= h.n && !hecho(h); return el('div', { class: `hito${hecho(h) ? ' hecho' : ''}` }, iconoMueble({ id: h.mueble, c: MUEBLES[h.mueble].colores[0] }, 54), el('div', {}, el('strong', {}, `${h.n} hallazgos`), el('span', {}, `${h.monedas} monedas y ${MUEBLES[h.mueble].nombre.toLowerCase()}`)), el('button', { class: `boton${listo ? ' principal' : ''}`, disabled: !listo, onclick: () => { X.cobrarHuerta(h); suena('premio'); aviso(`${MUEBLES[h.mueble].nombre}: está en tu baúl`); guardar(); repintar(); } }, hecho(h) ? 'Recogido' : listo ? 'Recoger' : `${n} de ${h.n}`)); };
  const celda = (id, nombre, si, no) => { const d = icono(id, 62), ya = c[id]; if (!ya) d.classList.add('sombra'); return el('div', { class: 'celda' }, d, el('span', {}, ya ? nombre : '¿?'), el('small', {}, ya ? si : no)); };
  const grupo = (t, texto, l) => el('section', {}, el('h3', {}, `${t}: ${l.filter(q => c[q[0]]).length} de ${l.length}`), el('p', { class: 'nota' }, texto), el('div', { class: 'rejilla' }, l.map(q => celda(...q))));
  return [el('p', {}, `Has encontrado ${n} de ${TOTAL_ESPECIALES} rarezas de la huerta. Salen solas de noche, al madurar las plantas.`), el('div', { class: 'hitos' }, HITOS_HUERTA.map(hito)),
    grupo('Mutaciones', 'Rarísimas. Pueden salir en cualquier planta corriente; con abono, más.', Object.entries(MUTACIONES).map(([k, m]) => [`mut:${k}`, m.nombre, m.texto, m.pista])),
    grupo('Gigantes', 'Planta cuatro iguales en cuadrado (dos por dos) y déjalas maduras. Alguna noche se juntan.', CORRIENTES.map(k => [`giga:${k}`, `${CULTIVOS[k].nombre} gigante`, `Récord: ${c[`giga:${k}`]} kg`, `Hasta ${KILOS[k][1]} kg`])),
    grupo('Colores raros', 'Una planta de cada quince, más o menos, sale distinta. Valen el triple.', CORRIENTES.map(k => [`raro:${k}`, RAROS[k].nombre, CULTIVOS[k].nombre, CULTIVOS[k].nombre])),
    el('section', {}, el('h3', {}, `Híbridos cosechados: ${HIBRIDOS.filter(k => c[k]).length} de ${HIBRIDOS.length}`), el('p', { class: 'nota' }, 'Se descubren en la mesa de cruces, junto a la huerta, y cuentan al cosecharlos.'), el('div', { class: 'rejilla' }, HIBRIDOS.map(celdaHibrido)))];
}
