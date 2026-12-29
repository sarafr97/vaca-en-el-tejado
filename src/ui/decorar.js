// Modo decorar: arrastrar muebles sobre la cuadrícula, girarlos, cambiar color, guardarlos,
// y elegir suelo, pared y tamaño de la sala.
import * as T from '../../lib/three.module.min.js';
import { MUEBLES, SUELOS, PAREDES, COLORES_SUELO, COLORES_PARED, SALAS } from '../datos/muebles.js';
import { juego, sesion } from '../nucleo/estado.js';
import { pagar, precioMueble } from '../nucleo/inventario.js';
import * as K from '../nucleo/casa.js';
import { contar } from '../nucleo/amistad.js';
import { suena } from '../nucleo/sonido.js';
import { MATERIALES } from '../datos/construir.js';
import { EDIFICIOS } from '../datos/mapa.js';
import { cercaLibre, conRejilla } from '../mundo/rutas.js';
import { CASILLA } from '../config.js';
import { icono } from '../arte/alimentos.js';
import { total } from '../nucleo/inventario.js';
import { avisar } from '../nucleo/eventos.js';
import { el } from '../nucleo/util.js';
import { dibujarSala, ALTO_PARED } from '../arte/muebles.js';
import { iconoMueble } from '../tres/estudio.js';
import { X3, Z3 } from '../tres/obra.js';
import { IX, IY } from '../mundo/Interior.js';
import { conPestanas } from './tienda.js';
import { elegirFoto } from './album.js';
import { aviso } from './ventana.js';
import { ICONOS } from './iconos.js';

export function decorar(escena, alAbrir) {
  const sala = escena.interior, baul = juego.partida.baul; let sel = null, mano = null;
  const esPared = m => MUEBLES[m.id].tipo === 'pared';
  const pieza = h => { let g = h.object; while (!g.userData.pieza) g = g.parent; return g.userData.pieza; };
  const barra = el('div', { class: 'pieza' });
  const OZ = Z3(IY), planta0 = sala.planta, ox = () => sala.marco.x, cuadricula = new T.LineSegments(new T.BufferGeometry(), new T.LineBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.5, depthWrite: false })); escena.dentro.add(cuadricula);
  const pintaCuadricula = () => { const { ancho, fondo } = sala.tamEn, p = []; cuadricula.position.set(ox(), 0.045, OZ); for (let x = 0; x <= ancho; x++) p.push(x, 0, 0, x, 0, fondo); for (let y = 0; y <= fondo; y++) p.push(0, 0, y, ancho, 0, y); cuadricula.geometry.dispose(); cuadricula.geometry = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(p, 3)); };

  // ---------- Pieza seleccionada ----------
  function elegir(p) {
    if (sel) sala.tenir(sel, null); sel = p; if (p) sala.tenir(p, 'elegido'); const d = p && MUEBLES[p.m.id];
    barra.replaceChildren(...(p ? [el('strong', {}, d.nombre), !esPared(p.m) && el('button', { class: 'boton', onclick: girar }, 'Girar'),
      p.m.id === 'marco' && el('button', { class: 'boton', onclick: () => elegirFoto(id => { p.m.f = id; sala.vestir(p); elegir(p); hecho(); }) }, p.m.f ? 'Cambiar la foto' : 'Elegir una foto'),
      el('div', { class: 'colores' }, d.colores.map((c, i) => el('button', { class: 'color', 'aria-label': `Color ${i + 1}`, 'aria-pressed': String(p.m.c === c), style: { '--c': c }, onclick: () => { p.m.c = c; sala.vestir(p); elegir(p); hecho(); } }))),
      !d.fijo && el('button', { class: 'boton', onclick: guardar }, 'Guardar en el baúl'), d.fijo && el('span', {}, 'Muévela si quieres. Arriba, el hueco se mueve con ella.')] : [el('span', {}, 'Arrastra un mueble para moverlo, o tócalo para girarlo, cambiarle el color o guardarlo.')]).filter(Boolean));
  }
  const hecho = () => { sala.guardar(); avisar('decorar'); };
  /** Al mover la escalera cambia el hueco de arriba. */
  const trasEscalera = p => { if (p.m.id !== 'escalera') return; sala.guardar(); devueltos(K.ajustar(sala.casa)); };
  const devueltos = n => n && aviso(n === 1 ? 'Un mueble ha vuelto a tu baúl' : `${n} muebles han vuelto a tu baúl`);
  function girar() {
    if (!sel || esPared(sel.m)) return; const m = sel.m, antes = { ...m };
    for (let i = 1; i < 4; i++) { m.g = (antes.g + i) % 4; for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [-1, -1], [-2, 0], [0, -2]]) { m.x = antes.x + dx; m.y = antes.y + dy; if (sala.cabe(m, sel)) { sala.vestir(sel); hecho(); trasEscalera(sel); return; } } }
    Object.assign(m, antes); aviso('Aquí no hay sitio para girarlo');
  }
  function guardar() { if (!sel || MUEBLES[sel.m.id].fijo) return; baul[sel.m.id] = (baul[sel.m.id] || 0) + 1; delete sel.m.f; sala.quitar(sel); elegir(null); hecho(); hojas.pintar(); }

  // ---------- Arrastrar ----------
  // Punto de la sala, en casillas, bajo el ratón: en el suelo o en la pared del fondo
  const enSala = (e, m) => { const p = esPared(m) ? escena.cam.pared(e.clientX, e.clientY, OZ) : escena.cam.suelo(e.clientX, e.clientY); return p ? [p.x - ox(), p.z - OZ] : [-99, -99]; };
  const bajo = e => { const r = escena.cam.desde(e.clientX, e.clientY).intersectObjects(sala.piezas.map(p => p.g), true); const h = r.find(h => !MUEBLES[pieza(h).m.id].tipo) || r[0]; return h && pieza(h); };
  function mover(e) {
    const m = mano.p.m; if (!mano.movido && Math.hypot(e.clientX - mano.ini[0], e.clientY - mano.ini[1]) < 6) return; mano.movido = true;
    const [x, y] = enSala(e, m); m.x = Math.round(x - mano.dx); m.y = esPared(m) ? -1 : Math.round(y - mano.dy); sala.situar(mano.p); mano.bien = sala.cabe(m, mano.p); sala.tenir(mano.p, mano.bien ? 'bien' : 'mal'); mano.p.oculta = false; mano.p.g.visible = true;
  }
  const abajo = e => {
    if (e.target !== escena.lienzo || mano) return; const p = bajo(e); if (p && p.k !== sala.en) { sala.en = p.k; pintaCuadricula(); hojas.pintar(); cuartos(); } elegir(p || null); if (!p) return; e.preventDefault(); const q = enSala(e, p.m);
    mano = { p, ini: [e.clientX, e.clientY], dx: q[0] - p.m.x, dy: q[1] - p.m.y, antes: { x: p.m.x, y: p.m.y }, bien: true };
  };
  const mueve = e => mano && mover(e);
  const suelta = e => {
    if (!mano) return; const { p, antes, nuevo, movido, bien } = mano; mano = null; sala.tenir(p, null);
    if (nuevo) {
      const encima = movido && e.type === 'pointerup' && document.elementFromPoint(e.clientX, e.clientY) === escena.lienzo;
      if (!movido) { const h = sala.hueco(p.m); if (h && e.type === 'pointerup') { Object.assign(p.m, h); sala.situar(p); p.oculta = false; p.g.visible = true; cobrar(p); return; } if (!h) aviso('No queda sitio. Mueve algo o amplía la sala.'); }
      if (encima && bien) { cobrar(p); return; }
      sala.quitar(p); if (encima) aviso('Ahí no cabe'); return;
    }
    if (movido && !bien) { Object.assign(p.m, antes); aviso('Ahí no cabe'); } sala.situar(p); elegir(p); if (movido && bien) { hecho(); trasEscalera(p); } medir();
  };
  function cobrar(p) { // del baúl si hay; si no, se compra
    const id = p.m.id; if (baul[id]) { if (!--baul[id]) delete baul[id]; } else if (!pagar(precioMueble(id))) { sala.quitar(p); aviso('No te llegan las monedas para este mueble'); return; }
    elegir(p); hecho(); hojas.pintar();
  }
  const desdeCatalogo = id => e => {
    if (e.button) return; e.preventDefault(); if (!baul[id] && juego.partida.monedas < precioMueble(id)) { aviso('No te llegan las monedas para este mueble'); return; }
    const p = sala.poner({ id, x: 0, y: esPared({ id }) ? -1 : 0, g: 0, c: MUEBLES[id].colores[0] }); p.oculta = true; p.g.visible = false; mano = { p, nuevo: true, ini: [e.clientX, e.clientY], dx: MUEBLES[id].w / 2, dy: MUEBLES[id].f / 2, bien: false };
  };

  // ---------- Panel ----------
  const muebles = () => el('div', { class: 'catalogo' }, Object.keys(MUEBLES).filter(id => !MUEBLES[id].fuera && (!MUEBLES[id].tejido || baul[id])).sort((a, b) => !!baul[b] - !!baul[a]).map(id => el('button', { class: 'celda', onpointerdown: desdeCatalogo(id), onclick: e => { if (e.detail === 0) { desdeCatalogo(id)({ preventDefault() {}, clientX: 0, clientY: 0 }); suelta({ type: 'pointerup' }); } } }, iconoMueble({ id, g: 0, c: MUEBLES[id].colores[0] }), el('span', {}, MUEBLES[id].nombre), baul[id] ? el('em', {}, `En el baúl: ${baul[id]}`) : el('span', { class: 'precio' }, el('span', { svg: ICONOS.moneda }), precioMueble(id)))));
  const superficie = (campo, tipos, colores) => () => {
    const d = sala.datos[campo], pon = o => () => { Object.assign(d, o); sala.pintarSala(); hecho(); hojas.pintar(); };
    return el('div', { class: 'superficie' }, el('div', { class: 'catalogo' }, tipos.map(t => { const l = el('canvas', { width: 128, height: 100 }), c = l.getContext('2d'); if (campo === 'suelo') { c.scale(1.2, 1.2); dibujarSala(c, 4, 3, { tipo: t.id, color: d.color }, sala.datos.pared); } else { c.scale(1.14, 1.14); c.translate(0, ALTO_PARED); dibujarSala(c, 4, 1, sala.datos.suelo, { tipo: t.id, color: d.color }); } return el('button', { class: 'celda', 'aria-pressed': String(d.tipo === t.id), onclick: pon({ tipo: t.id }) }, l, el('span', {}, t.nombre)); })), el('div', { class: 'colores' }, colores.map((c, i) => el('button', { class: 'color', 'aria-label': `Color ${i + 1}`, 'aria-pressed': String(d.color === c), style: { '--c': c }, onclick: pon({ color: c }) }))));
  };
  // ---------- Habitaciones ----------
  const suCasa = escena.lugar === 'casa', casa = () => sala.casa; let mira = sala.en;
  /** Vuelve a montar la planta tras un cambio grande y se queda en una habitación. */
  function montar(k) { const id = sala.id; elegir(null); sala.montar(id, SALAS[k].planta); sala.en = mira = k; escena.equipo.sentar(); escena.animales.repartir(); pintaCuadricula(); hojas.pintar(); cuartos(); }
  function irA(k) { if (mano) return; elegir(null); mira = k; if (SALAS[k].planta === sala.planta) { sala.en = k; pintaCuadricula(); hojas.pintar(); cuartos(); } else { sala.guardar(); montar(k); escena.fundir(); } }
  function fachada() { if (!suCasa) return; escena.pintarEdificio(EDIFICIOS.find(b => b.id === 'casa')); escena.alasCasa(); }
  function crecer(k) {
    sala.guardar(); const s = K.siguienteNivel(casa(), k); if (!K.agrandar(casa(), k)) { aviso(`Necesitas ${s.precio} monedas. Vender platos ayuda mucho.`); return; }
    const n = K.ajustar(casa()); montar(k); hecho(); fachada(); suena('premio'); n ? devueltos(n) : aviso('¡Más sitio!');
  }
  function levantar(k) {
    sala.guardar(); const r = K.construirSala(casa(), k);
    if (r) { aviso(r === 'material' ? `Te falta ${K.faltaPara(k).map(m => MATERIALES[m].nombre.toLowerCase()).join(' y ')}. Lo sacas talando y picando, o en el puesto` : r === 'monedas' ? `Necesitas ${SALAS[k].precio} monedas` : r.slice(6)); return; }
    K.ajustar(casa()); montar(k); hecho(); fachada(); suena('premio'); contar(k === 'alta' ? 'planta' : 'habitacion'); escena.fundir(); aviso(k === 'alta' ? '¡Ya tienes planta de arriba! Se sube por la escalera' : '¡Habitación nueva! Ponla a tu gusto');
  }
  const puertaDe = k => { sala.guardar(); if (!K.moverPuerta(casa(), k)) { aviso('No hay otro hueco libre: aparta algún mueble de esa pared'); return; } devueltos(K.ajustar(casa())); montar(k); hecho(); suena('poner'); };
  const medidaDe = k => { const t = K.medida(casa(), k); return `${t.ancho} × ${t.fondo}`; };
  const nombreSala = k => SALAS[k].nombre;
  function ficha() {
    const k = mira, S = SALAS[k], hay = K.tieneSala(casa(), k); if (hay) {
      const sig = K.siguienteNivel(casa(), k), debajo = S.planta ? S.sobre || 'principal' : null;
      return [el('p', {}, el('strong', {}, suCasa ? nombreSala(k) : 'Esta sala'), ` mide ${medidaDe(k)} casillas. `, debajo ? `Crece a la vez que ${nombreSala(debajo).toLowerCase() === 'sala' ? 'la sala' : 'la habitación'} de abajo.` : sig ? `Puede crecer hasta ${sig.ancho} × ${sig.fondo}.` : 'Ya tiene el tamaño máximo.'), el('div', { class: 'fila' }, ...[sig && el('button', { class: 'boton principal', onclick: () => crecer(k) }, 'Ampliar por ', el('span', { class: 'precio' }, el('span', { svg: ICONOS.moneda }), `${sig.precio}`)), S.lado !== 0 && el('button', { class: 'boton', onclick: () => puertaDe(k) }, 'Mover la puerta')].filter(Boolean))];
    }
    if (!K.seOfrece(casa(), k)) return [el('p', {}, el('strong', {}, nombreSala(k)), `. Antes hace falta: ${S.antes.filter(q => !K.tieneSala(casa(), q)).map(q => nombreSala(q).toLowerCase()).join(' y ')}.`)];
    return [el('p', {}, el('strong', {}, nombreSala(k)), k === 'alta' ? `. Una planta entera encima de la sala, con su escalera.` : `. Mide ${S.sobre ? medidaDe(S.sobre) : '5 × 5'} casillas y tiene su propio suelo y su pared.`), el('div', { class: 'fila' }, el('span', { class: 'costes' }, Object.entries(S.usa).map(([m, n]) => el('span', { class: 'cuesta' + (total(m) < n ? ' falta' : ''), title: MATERIALES[m].nombre }, icono(m, 24), `${n}`)), el('span', { class: 'cuesta' + (juego.partida.monedas < S.precio ? ' falta' : '') }, el('span', { svg: ICONOS.moneda }), `${S.precio}`)), el('button', { class: 'boton principal', onclick: () => levantar(k) }, 'Construir'))];
  }
  const ampliar = () => {
    if (!suCasa) return el('div', { class: 'ampliar' }, ficha());
    const boton = k => { const hay = K.tieneSala(casa(), k), puede = K.seOfrece(casa(), k); return el('button', { class: 'cuarto' + (hay ? '' : puede ? ' nuevo' : ' lejos'), 'aria-pressed': String(mira === k), 'aria-label': nombreSala(k) + (hay ? '' : ', sin construir'), onclick: () => { if (hay) irA(k); else { mira = k; hojas.pintar(); } } }, hay ? medidaDe(k) : puede ? '+' : ''); };
    return el('div', { class: 'plano-casa' }, el('div', { class: 'plantas' }, el('span', {}, 'Arriba'), ...['altaIzq', 'alta', 'altaDer'].map(boton), el('span', {}, 'Abajo'), ...['izq', 'principal', 'der'].map(boton)), el('div', { class: 'ficha-cuarto' }, ficha()));
  };
  const hojas = conPestanas([['Muebles', muebles], ['Suelo', superficie('suelo', SUELOS, COLORES_SUELO)], ['Pared', superficie('pared', PAREDES, COLORES_PARED)], ['Ampliar', ampliar]], alAbrir === 'ampliar' ? 3 : 0);
  /** Botones para pasar de una habitación a otra sin salir de Decorar. */
  const tira = el('div', { class: 'cuartos' }), cuartos = () => { const l = suCasa ? K.salasDe(casa()) : []; tira.hidden = l.length < 2; tira.replaceChildren(...l.map(k => el('button', { 'aria-pressed': String(k === sala.en), onclick: () => irA(k) }, SALAS[k].corto))); const t = tira.querySelector('[aria-pressed=true]'); if (t) tira.scrollLeft = t.offsetLeft - tira.offsetLeft - 60; medir(); };
  /** El panel cambia de alto según la pestaña: la cámara se recoloca, salvo mientras se arrastra. */
  function medir() { if (!mano) escena.panel = panel?.offsetHeight || escena.panel; }
  let panel = null;
  panel = el('section', { id: 'decorar', 'aria-label': 'Decorar' }, tira, barra, el('div', { class: 'cinta' }, hojas.cab, el('button', { class: 'boton principal', onclick: cerrar }, 'Listo')), hojas.cuerpo);
  const vigia = new ResizeObserver(medir); vigia.observe(panel);
  const teclas = e => {
    if (document.querySelector('#ventanas .fondo')) return; // eligiendo una foto
    if (e.key === 'Escape') cerrar(); else if (e.code === 'KeyR') girar(); else if (e.key === 'Delete' || e.key === 'Backspace') guardar();
    else if (sel && e.key.startsWith('Arrow') && !panel.contains(document.activeElement)) { const m = sel.m, a = { x: m.x, y: m.y }; m.x += (e.key === 'ArrowRight') - (e.key === 'ArrowLeft'); if (!esPared(m)) m.y += (e.key === 'ArrowDown') - (e.key === 'ArrowUp'); if (!sala.cabe(m, sel)) Object.assign(m, a); else { sala.situar(sel); hecho(); trasEscalera(sel); } } else return;
    e.preventDefault(); e.stopImmediatePropagation();
  };
  function cerrar() {
    if (mano?.nuevo) sala.quitar(mano.p); mano = null; elegir(null); cuadricula.geometry.dispose(); cuadricula.material.dispose(); cuadricula.removeFromParent(); vigia.disconnect(); panel.remove(); escena.panel = 0; sesion.ventanas--; document.body.classList.remove('decorando');
    [['pointerdown', abajo], ['pointermove', mueve], ['pointerup', suelta], ['pointercancel', suelta]].forEach(([n, f]) => window.removeEventListener(n, f)); window.removeEventListener('keydown', teclas, true);
    sala.guardar(); if (sala.planta !== planta0 || sala.donde(escena.jug.x) !== sala.en) { const m = sala.salas.find(q => q.k === sala.en); escena.sala.preparar(); [escena.jug.x, escena.jug.y] = conRejilla(sala.rejilla, () => cercaLibre(IX + (m.x + m.ancho / 2) * CASILLA, IY + (m.fondo / 2 + 0.5) * CASILLA)); if (sala.planta !== planta0) { escena.animales.entrar(sala.id); escena.sucesos.cambiaLugar(sala.id); } }
    escena.actualizarInterior(); escena.equipo.entrar(); avisar('fin');
  }
  sesion.ventanas++; document.body.classList.add('decorando'); document.body.append(panel); pintaCuadricula(); elegir(null); cuartos(); medir();
  [['pointerdown', abajo], ['pointermove', mueve], ['pointerup', suelta], ['pointercancel', suelta]].forEach(([n, f]) => window.addEventListener(n, f)); window.addEventListener('keydown', teclas, true);
}
