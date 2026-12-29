// Modo construir: elegir una pieza y ponerla en la parcela con un toque o arrastrando. Todo se puede deshacer y quitar sin perder nada.
import * as T from '../../lib/three.module.min.js';
import { ADORNOS, ALTO_MURO, HUECOS, MATERIALES, MUROS, PARCELAS, PINTURAS, PISOS, PLANOS, TALLER, TEJADOS } from '../datos/construir.js';
import { ESCALERA_OBRA, MUEBLES } from '../datos/muebles.js';
import { ESTACIONES } from '../datos/estaciones.js';
import { juego, sesion } from '../nucleo/estado.js';
import { ficha, pagar, precioMueble, total } from '../nucleo/inventario.js';
import { contar } from '../nucleo/amistad.js';
import { guardar } from '../nucleo/guardado.js';
import { avisar } from '../nucleo/eventos.js';
import { suena } from '../nucleo/sonido.js';
import * as O from '../nucleo/obras.js';
import * as S from '../nucleo/solares.js';
import { MAX_BANCALES, bancales } from '../nucleo/bancales.js';
import { casasFuera } from '../nucleo/animales.js';
import { el, limitar } from '../nucleo/util.js';
import { icono } from '../arte/alimentos.js';
import { iconoGrupo, iconoMueble, LUZ_ESTUDIO } from '../tres/estudio.js';
import { crearMueble } from '../tres/muebles.js';
import { FANTASMA, modelar, modelarCasa } from '../tres/construccion.js';
import { soltar } from '../tres/obra.js';
import { cercaLibre } from '../mundo/rutas.js';
import { conPestanas } from './tienda.js';
import { abrirVentana, aviso } from './ventana.js';
import { ICONOS } from './iconos.js';
import { conDedo } from '../nucleo/pantalla.js';

const VERANO = ESTACIONES[0], fotos = new Map();
/** Miniatura de una pieza o de un plano entero; se hace una vez. */
function dibujo(clave, ob, lado, desde) {
  if (!fotos.has(clave)) { const m = modelarCasa({ suelo: {}, muro: {}, techo: {}, ...ob }, VERANO, LUZ_ESTUDIO, { sueltas: true }); fotos.set(clave, iconoGrupo(m.g, lado, desde)); soltar(m.g); }
  const a = fotos.get(clave), l = el('canvas', { width: a.width, height: a.height }); l.style.width = l.style.height = `${lado}px`; l.getContext('2d').drawImage(a, 0, 0); return l;
}
const nombreMat = m => (MATERIALES[m] || ficha(m)).nombre, enteros = usa => Object.entries(usa).map(([m, n]) => el('span', { class: 'cuesta' + (total(m) < n ? ' falta' : ''), title: nombreMat(m) }, icono(m, 22), String(n)));
/** Lo que se ha elegido se ve en coral, por encima de todo. */
const ELEGIDA = new T.MeshBasicMaterial({ color: '#f0705a', transparent: true, opacity: 0.6, depthTest: false, depthWrite: false });
const NADA = () => ({ suelo: {}, muro: {}, techo: {} });

const falta = m => aviso(`Te falta ${nombreMat(m).toLowerCase()}. ${MATERIALES[m]?.donde || { lana: 'La dan tus ovejas', rama: 'Hay en el bosque y junto a los caminos' }[m] || ''}`), faltaDe = usa => falta(Object.keys(usa).find(m => total(m) < usa[m]) || Object.keys(usa)[0]);
/** Lo que se puede elaborar, con lo que gasta y botones para hacer uno, diez o todo lo que dé. */
const fichasTaller = hacer => Object.entries(TALLER).map(([k, t]) => { const max = O.puedeElaborar(k), b = (n, texto) => el('button', { class: 'boton', disabled: max < n, onclick: () => hacer(k, n) }, texto); return el('div', { class: 'celda elaborar' }, icono(k, 54), el('div', {}, el('strong', {}, MATERIALES[k].nombre), el('span', { class: 'costes' }, enteros(t.usa)), el('span', { class: 'nota' }, `Tienes ${total(k)}`), el('div', { class: 'fila' }, b(1, '1'), b(10, '10'), max > 1 && max !== 10 && b(max, `Todo (${max})`)))); });
/** El banco de trabajo del pueblo: tablones, ladrillos y cristal, sin tener que ir a una parcela. */
export function abrirTaller() {
  const cuerpo = el('div', { class: 'catalogo taller' }), pintar = () => cuerpo.replaceChildren(...fichasTaller((k, n) => { const q = O.elaborar(k, n); if (!q) { faltaDe(TALLER[k].usa); return; } suena('encaja'); aviso(`Has hecho ${q} de ${MATERIALES[k].nombre.toLowerCase()}`); guardar(); pintar(); }));
  pintar(); abrirVentana({ titulo: 'Banco de trabajo', clase: 'puesto banco', contenido: el('div', { class: 'cuerpo-tienda' }, el('p', { class: 'nota' }, 'Aquí conviertes la madera, la arcilla y la arena en materiales más finos. También lo tienes a mano al construir.'), cuerpo) });
}

/** mira: dónde mirar al abrir, en casillas del mapa (si no, donde está quien juega). elegida: pieza que sale ya elegida, [capa, clave]. fuera: quitarla nada más abrir. */
export function construir(escena, id, mira, elegida, fuera) {
  if (escena.obras.modo) return; if (escena.obras.arriba) id = `${escena.obras.arriba}+`; const obras = escena.obras, P = O.parcela(id), suelto = S.esSuelto(id), aqui = suelto ? (mira || [escena.jug.x / 32, escena.jug.y / 32]).map((v, i) => v - (i ? P.y : P.x)) : [P.ancho / 2, P.fondo / 2], cam = escena.cam, giro0 = cam.giro, OX = P.x - 24, OZ = P.y - 21, pasos = [];
  let h = null, sel = null, selP = null, mano = null, trazo = null, sombra = null, claveSombra = '', guia = null, enRect = false, pinta = { que: 'muro', c: PINTURAS[6], todo: false }, quita = 'todo', ocupado = false, abierto = true, cursor = null; const O_ = () => O.obra(id), base = () => (O.esAlta(id) ? ALTO_MURO : 0), hogar = () => obras.hechas[id].g; // se trabaja en una planta cada vez

  // ---------- Dónde se señala. Todo en casillas de la parcela ----------
  const suelo = (e, alto = 0) => { const p = cam.suelo(e.clientX, e.clientY, base() + alto); return p ? [p.x - OX, p.z - OZ] : [-99, -99]; };
  const celda = ([x, y], fija) => { let a = Math.floor(x), b = Math.floor(y); if (fija) { a = limitar(a, 0, P.ancho - 1); b = limitar(b, 0, P.fondo - 1); } return O.existe(id, 'suelo', `${a},${b}`) ? [a, b] : null; };
  const borde = ([x, y]) => { const a = Math.round(x), b = Math.round(y), k = Math.abs(x - a) < Math.abs(y - b) ? `v,${a},${Math.floor(y)}` : `h,${Math.floor(x)},${b}`; return O.existe(id, 'muro', k) ? k : null; };
  /** Pared ya puesta que hay bajo el ratón. Devuelve también desde qué lado se mira. */
  function paredBajo(e) {
    if (cursor) { const k = borde(cursor); return k && O_().muro[k] ? { k, lado: 1 } : null; } const { ray } = cam.desde(e.clientX, e.clientY), box = new T.Box3(), q = new T.Vector3(), B = base(); let mejor = null, d = 1e9;
    for (const [k, v] of Object.entries(O_().muro)) { const [t, x, y] = O.partes(k), a = OX + x, b = OZ + y, alto = MUROS[v.t].baja ? 0.8 : ALTO_MURO; if (t === 'h') { box.min.set(a, B, b - 0.12); box.max.set(a + 1, B + alto, b + 0.12); } else { box.min.set(a - 0.12, B, b); box.max.set(a + 0.12, B + alto, b + 1); } if (!ray.intersectBox(box, q)) continue; const n = q.distanceTo(ray.origin); if (n < d) { d = n; mejor = { k, lado: t === 'h' ? (ray.origin.z > b ? 1 : -1) : ray.origin.x > a ? 1 : -1 }; } } return mejor;
  }
  /** Pared bajo el dedo o, si es de las bajas, una que quede muy cerca: una valla es fina y cuesta acertarle. */
  function paredCerca(e, p) { const w = paredBajo(e); if (w) return w.k; const k = borde(p); if (!k || !O_().muro[k] || !MUROS[O_().muro[k].t].baja) return null; const [d, x, y] = O.partes(k); return Math.abs(d === 'h' ? p[1] - y : p[0] - x) < 0.32 ? k : null; }
  /** Cualquier pieza ya puesta que se señale: [capa, clave]. El tejado, solo si se está viendo. */
  function piezaBajo(e) {
    const o = O_(); if (obras.conTecho) { const c = celda(suelo(e, ALTO_MURO)); if (c && o.techo[String(c)]) return ['techo', String(c)]; }
    const p = suelo(e), k = paredCerca(e, p); if (k) return ['muro', k]; const c = celda(p); return c && o.suelo[String(c)] ? ['suelo', String(c)] : null;
  }
  /** Pieza de otra obra que se señala, para pasar a ella: { id, x, y, q }, en casillas del mapa. */
  function deOtraObra(e) {
    if (O.esAlta(id) || obras.arriba) return null; const { ray } = cam.desde(e.clientX, e.clientY), box = new T.Box3(), v = new T.Vector3(), s = cam.suelo(e.clientX, e.clientY, 0); let mejor = null, d = 1e9;
    for (const k2 of Object.keys(PARCELAS)) {
      const Q = PARCELAS[k2], o = juego.partida.obras[k2]; if (k2 === O.baja(id) || !o) continue;
      for (const [k, w] of Object.entries(o.muro)) { const [t, x, y] = O.partes(k), a = Q.x - 24 + x, b = Q.y - 21 + y, m = MUROS[w.t].baja ? 0.25 : 0.12; if (t === 'h') { box.min.set(a, 0, b - m); box.max.set(a + 1, MUROS[w.t].baja ? 0.8 : ALTO_MURO, b + m); } else { box.min.set(a - m, 0, b); box.max.set(a + m, MUROS[w.t].baja ? 0.8 : ALTO_MURO, b + 1); } if (!ray.intersectBox(box, v)) continue; const n = v.distanceTo(ray.origin); if (n < d) { d = n; mejor = { id: k2, x: a + 24, y: b + 21, q: ['muro', k] }; } }
      if (mejor || !s) continue; const x = s.x + 24 - Q.x, y = s.z + 21 - Q.y, c = `${Math.floor(x)},${Math.floor(y)}`, m = o.muebles.find(m => { const [w, f] = O.medidas(m); return x > m.x && x < m.x + w && y > m.y && y < m.y + f; }); if (m || o.suelo[c]) mejor = { id: k2, x: s.x + 24, y: s.z + 21, q: m ? null : ['suelo', c] };
    } return mejor;
  }
  /** ¿Se señala una pared o valla de otra obra? Si detrás solo hay suelo de esta, manda la valla, que está delante. */
  const vallaDeOtra = (e, propia) => { if (propia && propia[0] !== 'suelo') return null; const r = deOtraObra(e); return r && (!propia || r.q?.[0] === 'muro') ? r : null; };
  function pasarA(r, quita) {
    const Q = PARCELAS[r.id], x = Q.x, y = Q.y; cerrar(); if (!PARCELAS[r.id]) return; obras.empezarEn(r.id, r.x, r.y); const dx = Math.round(x - Q.x), dy = Math.round(y - Q.y); let q = r.q; if (q) { const l = O.partes(q[1]), n = l.length - 2; q = [q[0], [...l.slice(0, n), l[n] + dx, l[n + 1] + dy].join()]; } construir(escena, r.id, [r.x, r.y], q, quita);
  }
  const alturaDe = () => (h?.capa === 'techo' || (h?.capa === 'adorno' && ADORNOS[h.id].en === 'techo') || (h?.capa === 'pintar' && pinta.que === 'techo') || (h?.capa === 'quitar' && quita === 'techo') ? ALTO_MURO : 0);
  const rect = (a, b) => { const l = []; for (let x = Math.min(a[0], b[0]); x <= Math.max(a[0], b[0]); x++) for (let y = Math.min(a[1], b[1]); y <= Math.max(a[1], b[1]); y++) l.push([x, y]); return l; };

  // ---------- Qué cambiaría con lo que se está señalando: [[capa, clave, pieza]] ----------
  const capaDe = que => ({ suelo: 'suelo', techo: 'techo' }[que] || 'muro');
  const pintada = (que, k) => { const v = O_()[capaDe(que)][k]; if (!v || v.t === 'bancal') return null; if (que === 'puerta') return v.h && !['arco', 'ventanal'].includes(v.h) || v.a === 'toldo' ? (v.p === pinta.c ? null : { ...v, p: pinta.c }) : null; return v.c === pinta.c ? null : { ...v, c: pinta.c }; };
  function cambios(p0, p1, tocadas) {
    if (!h) return []; const o = O_(), salen = (capa, ks, f) => [...new Set(ks)].map(k => [capa, k, f(k)]).filter(q => q[2] !== null);
    if (h.capa === 'suelo' || h.capa === 'techo') { const a = celda(p0, trazo), b = celda(p1, trazo); return a && b ? salen(h.capa, rect(a, b).map(String), k => O.resultado(id, h, k)) : []; }
    if (h.capa === 'muro') {
      let ks = []; const lejos = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) > 0.7;
      if (enRect) { const a = celda(p0, trazo), b = celda(p1, trazo); if (a && b) { const [x0, x1] = [Math.min(a[0], b[0]), Math.max(a[0], b[0])], [y0, y1] = [Math.min(a[1], b[1]), Math.max(a[1], b[1])]; for (let x = x0; x <= x1; x++) ks.push(`h,${x},${y0}`, `h,${x},${y1 + 1}`); for (let y = y0; y <= y1; y++) ks.push(`v,${x0},${y}`, `v,${x1 + 1},${y}`); } }
      else if (!lejos) ks = [borde(p1)].filter(Boolean); else if (Math.abs(p1[0] - p0[0]) >= Math.abs(p1[1] - p0[1])) { const y = Math.round(p0[1]), a = Math.floor(Math.min(p0[0], p1[0]) + 0.2), b = Math.ceil(Math.max(p0[0], p1[0]) - 0.2); for (let x = a; x < b; x++) ks.push(`h,${x},${y}`); } else { const x = Math.round(p0[0]), a = Math.floor(Math.min(p0[1], p1[1]) + 0.2), b = Math.ceil(Math.max(p0[1], p1[1]) - 0.2); for (let y = a; y < b; y++) ks.push(`v,${x},${y}`); }
      return salen('muro', ks, k => O.resultado(id, h, k));
    }
    if (h.capa === 'hueco') return salen('muro', tocadas, k => O.resultado(id, h, k)); if (h.capa === 'adorno') return salen(ADORNOS[h.id].en === 'techo' ? 'techo' : 'muro', tocadas, k => O.conAdorno(id, h.id, k));
    if (h.capa === 'pintar') { const capa = capaDe(pinta.que); return salen(capa, pinta.todo && tocadas.length ? Object.keys(o[capa]) : tocadas, k => pintada(pinta.que, k)); }
    if (h.capa === 'quitar' && quita === 'todo') return tocadas.map(t => t.split('|')).filter(([c, k]) => o[c][k]).map(([c, k]) => [c, k, undefined]);
    if (h.capa === 'quitar') { const capa = quita === 'adorno' ? null : capaDe(quita); if (capa) return [...new Set(tocadas)].filter(k => o[capa][k]).map(k => [capa, k, undefined]); return tocadas.flatMap(k => ['muro', 'techo'].filter(c => o[c][k] && (o[c][k].a || o[c][k].h)).map(c => { const v = { ...o[c][k] }; if (v.a) delete v.a; else { delete v.h; delete v.p; } return [c, k, v]; })); }
    return [];
  }
  /** Clave de lo que se toca cuando la herramienta trabaja sobre algo ya puesto. */
  function tocada(e, p) {
    if (h.capa === 'quitar' && quita === 'todo') { // al arrastrar, solo piezas de la misma clase que la primera
      const c0 = trazo?.tocadas[0]?.split('|')[0], c = celda(p), w = c0 !== 'suelo' && paredCerca(e, p); return w ? `muro|${w}` : c0 !== 'muro' && c && O_().suelo[String(c)] ? `suelo|${c}` : null;
    }
    const o = O_(), techo = alturaDe() > 0; if (['hueco', 'adorno', 'pintar', 'quitar'].includes(h.capa)) { if (techo) { const c = celda(p); return c && o.techo[String(c)] ? String(c) : null; } const que = h.capa === 'pintar' ? pinta.que : h.capa === 'quitar' ? quita : 'muro'; if (que === 'suelo') { const c = celda(p); return c && o.suelo[String(c)] ? String(c) : null; } return (h.capa === 'quitar' && que === 'muro' ? paredCerca(e, p) : paredBajo(e)?.k) || (que === 'adorno' && celda(p) && o.techo[String(celda(p))]?.a ? String(celda(p)) : null); } return null;
  }

  // ---------- Vista previa ----------
  function sinSombra() { claveSombra = ''; if (sombra) { soltar(sombra, !sombra.userData.mueble); sombra = null; } }
  function ensenar(l) {
    const quitando = h?.capa === 'quitar', k = l.map(q => q[0] + q[1]).join() + JSON.stringify(h) + pinta.c + pinta.que + quita; if (k === claveSombra) return; sinSombra(); claveSombra = k; if (!l.length) return; const f = NADA(), usa = {}; for (const [capa, q, v] of l) { f[capa][q] = quitando ? O_()[capa][q] : v; const a = O.coste(capa, v), b = O.coste(capa, O_()[capa][q]); for (const m of new Set([...Object.keys(a), ...Object.keys(b)])) usa[m] = (usa[m] || 0) + (a[m] || 0) - (b[m] || 0); }
    const bien = !quitando && Object.entries(usa).every(([m, n]) => n <= total(m)) && (h.capa !== 'pintar' || O.quedaPintura() > 0), mat = bien ? FANTASMA.bien : FANTASMA.mal; sombra = modelar(f, escena.estacion, mat, { mate: mat, hoja: mat, sueltas: true, ref: O_() }).g; sombra.traverse(m => { m.castShadow = false; }); hogar().add(sombra); cuenta(usa);
  }
  function verPlano() { if (guia) { soltar(guia); guia = null; } const l = O.pendiente(O.baja(id)); if (!l.length) return; const f = { ...NADA(), alta: NADA() }; for (const [c, k, v, mas] of l) if (mas ? obras.conTecho || (O.esAlta(id) && c !== 'techo') : c !== 'techo' || obras.conTecho || O.esAlta(id)) (mas ? f.alta : f)[c][k] = v; const m = FANTASMA.plano; guia = modelarCasa(f, escena.estacion, m, { mate: m, hoja: m, sueltas: true, ref: O.piezasPlano(O.baja(id), O.obra(O.baja(id)).plano) }).g; guia.traverse(q => { q.castShadow = q.receiveShadow = false; }); obras.hechas[O.baja(id)].g.add(guia); }

  // ---------- Aplicar ----------
  const recordar = () => { pasos.push(O.foto(id)); if (pasos.length > 40) pasos.shift(); };
  function rehacer() { obras.pintar(id, false); verPlano(); refrescar(); }
  const centro = (capa, k, B = base()) => { const q = O.partes(k); return capa === 'muro' ? [q[1] + (q[0] === 'h' ? 0.5 : 0), B + 0.2, q[2] + (q[0] === 'h' ? 0 : 0.5)] : [q[0] + 0.5, B + (capa === 'techo' ? 2.4 : 0.1), q[1] + 0.5]; };
  function aplicar(l, quitando = h?.capa === 'quitar') {
    if (!l.length) return; recordar(); let n = 0, sin = null; const pintando = h?.capa === 'pintar';
    for (const [capa, k, v] of l) { if (pintando && !O.mojarPincel()) { sin = 'leche'; break; } const m = O.cambiar(O_(), capa, k, v); if (m) { sin = m; break; } n++; if (n < 26) { const [x, y, z] = centro(capa, k); escena.recursos.motas(OX + x, y, OZ + z, pintando ? 'chispa' : 'tierra', 3); } }
    if (!n) pasos.pop(); else { suena(quitando ? 'quita' : pintando ? 'pincel' : 'encaja'); if (pintando) contar('pintar', n); }
    if (sin) sin === 'leche' ? aviso('Se ha acabado la pintura. Se hace con leche: una da para veinte piezas') : falta(sin); fin();
  }
  /** Tras cualquier cambio: lo que se queda sin apoyo se recoge y, si ya hay suelo arriba, aparece la escalera. */
  function fin() {
    const m = O.asentar(id); if (m) aviso(m === 1 ? 'Un mueble ha vuelto a tu baúl' : `${m} muebles han vuelto a tu baúl`); if (Object.keys(O.obra(O.baja(id)).alta.suelo).length > 3 && !O.escalera(id)) { const q = O.ponerEscalera(id); if (!q) aviso('Se ha puesto la escalera sola. Puedes moverla en la planta baja'); else if (q !== 'sitio') aviso(`Para la escalera te hacen falta ${ESCALERA_OBRA.madera} de madera`); }
    sinSombra(); const hecha = O.comprobar(id); rehacer(); if (hecha) { suena('premio'); const [bx, by, bw, bf] = suelto ? S.ocupado(O.baja(id)) : [0, 0, P.ancho, P.fondo]; for (let i = 0; i < 26; i++) escena.recursos.motas(OX + bx + Math.random() * (bw - bx), base() + 2.2, OZ + by + Math.random() * (bf - by), 'chispa', 2); }
  }
  function deshacer() { if (!pasos.length || ocupado) return; O.volver(id, pasos.pop()); elegir(null); suena('quita'); fin(); }
  /** Pone de abajo arriba todas las piezas de una lista para las que haya material: las del plano o las de la planta alta. */
  function ponerLista(l) {
    if (ocupado) return; recordar(); ocupado = true; const abajo = O.baja(id), faltan = new Set(), tanda = Math.max(1, Math.ceil(l.length / 16)); let n = 0;
    const vuelta = () => { let puestas = 0; while (l.length && puestas < tanda) { const [c, k, v, mas] = l.shift(); if (c !== 'muro' && !O.hayApoyo(abajo + mas, k, c)) continue; const m = O.cambiar(O.obra(abajo + mas), c, k, v); if (!m && mas && c === 'suelo') O.asentar(id); if (m) { faltan.add(m); continue; } puestas++; n++; const [x, y, z] = centro(c, k, mas ? ALTO_MURO : 0); escena.recursos.motas(OX + x, y, OZ + z, 'tierra', 3); } if (puestas) { suena('encaja'); obras.pintar(id, false); verPlano(); } if (l.length && abierto) { setTimeout(vuelta, 110); return; } ocupado = false; if (!n) pasos.pop(); if (faltan.size) aviso(`${n ? 'Para seguir te falta' : 'Te falta'} ${[...faltan].map(m => nombreMat(m).toLowerCase()).join(' y ')}`); if (abierto) fin(); }; vuelta();
  }
  /** Quita la planta en la que se está; desde la de abajo, la casa entera. */
  function vaciar() {
    recordar(); const o = O_(), arriba = O.esAlta(id); for (const q of arriba ? [o] : [o.alta, o]) { for (const c of ['techo', 'muro', 'suelo']) for (const k of Object.keys(q[c])) O.cambiar(q, c, k); const l = q.muebles.filter(m => m.id !== 'escalera' && !O.conAnimales(m)); l.forEach(O.guardarMueble); q.muebles = q.muebles.filter(m => !l.includes(m)); }
    if (!arriba) o.plano = null; aviso(`${arriba ? 'Planta alta' : suelto ? 'Obra' : 'Parcela'} vacía. Has recuperado todo el material`); suena('quita'); fin();
  }

  // ---------- Muebles ----------
  const pieza = m => obras.hechas[id].piezas.find(p => p.m === m);
  /** Elige una pieza ya puesta (pared, valla, suelo o tejado) y enseña qué se puede hacer con ella. */
  function escoger(q) {
    if (sel) elegir(null); selP = q; sinSombra(); const v = O_()[q[0]][q[1]], [a, b, c] = O.partes(q[1]), alto = q[0] !== 'muro' ? 0.14 : MUROS[v.t].baja ? 0.9 : ALTO_MURO + 0.05; sombra = new T.Mesh(q[0] !== 'muro' ? new T.BoxGeometry(1, alto, 1) : new T.BoxGeometry(a === 'h' ? 1.06 : 0.34, alto, a === 'h' ? 0.34 : 1.06), ELEGIDA); sombra.position.set(...(q[0] !== 'muro' ? [a + 0.5, (q[0] === 'techo' ? ALTO_MURO + 0.3 : 0.05) + alto / 2, b + 0.5] : [b + (a === 'h' ? 0.5 : 0), alto / 2, c + (a === 'h' ? 0 : 0.5)])); sombra.renderOrder = 9; hogar().add(sombra); suena('poner'); barra();
  }
  const soltarPieza = () => { if (selP) { selP = null; sinSombra(); } };
  /** Quita lo elegido. seguidas: también las piezas bajas iguales que van unidas a ella. */
  function quitarElegida(seguidas) { const [c, k] = selP, l = seguidas ? unidas(k) : [k]; soltarPieza(); aplicar(l.map(q => [c, q, undefined]), true); }
  function quitarDetalle() { const [c, k] = selP, v = { ...O_()[c][k] }; if (v.a) delete v.a; else { delete v.h; delete v.p; } soltarPieza(); aplicar([[c, k, v]], true); if (O_()[c][k]) escoger([c, k]); }
  function unidas(k) { const o = O_().muro, t = o[k].t, puntas = q => { const [d, x, y] = O.partes(q); return [`${x},${y}`, d === 'h' ? `${x + 1},${y}` : `${x},${y + 1}`]; }, van = new Set([k]), cola = [k]; while (cola.length) { const a = puntas(cola.pop()); for (const q in o) if (!van.has(q) && o[q].t === t && puntas(q).some(z => a.includes(z))) { van.add(q); cola.push(q); } } return [...van]; }
  function elegir(m) { soltarPieza(); if (sel && pieza(sel)) obras.tenir(pieza(sel), null); sel = m; if (m && pieza(m)) obras.tenir(pieza(m), 'elegido'); barra(); }
  function muebleBajo(e) { const r = cam.desde(e.clientX, e.clientY).intersectObjects(obras.hechas[id].piezas.map(p => p.g), true), de = q => { let g = q.object; while (!g.userData.pieza) g = g.parent; return g.userData.pieza; }; const q = r.find(q => O.tipoMueble(de(q).m) !== 'alfombra') || r[0]; return q && de(q).m; }
  /** Coloca un mueble donde se señala. Los de pared buscan la pared y miran hacia quien la ve. */
  function llevar(m, e, p) { if (O.tipoMueble(m) === 'pared') { const w = paredBajo(e); if (!w) return false; const [d, x, y] = O.partes(w.k); m.g = d === 'h' ? (w.lado > 0 ? 0 : 2) : w.lado > 0 ? 1 : 3; m.x = d === 'h' ? x : w.lado > 0 ? x : x - 1; m.y = d === 'h' ? (w.lado > 0 ? y : y - 1) : y; return true; } const [w, f] = O.medidas(m); m.x = Math.round(p[0] - w / 2); m.y = Math.round(p[1] - f / 2); return true; }
  function sombraMueble(e, p) { const m = h.m; if (!llevar(m, e, p)) { sinSombra(); return; } if (!sombra?.userData.mueble) { sinSombra(); sombra = crearMueble(m.id, m.c, m.n); sombra.userData.mueble = true; hogar().add(sombra); } const q = { m, g: sombra }; obras.situar(id, q); obras.tenir(q, O.cabeMueble(id, m) ? 'bien' : 'mal'); }
  function dejarMueble(e, p) { const m = h.m, b = juego.partida.baul; if (!llevar(m, e, p) || !O.cabeMueble(id, m)) { aviso(O.tipoMueble(m) === 'pared' ? 'Cuélgalo en una pared lisa' : MUEBLES[m.id].fuera ? 'Ahí no cabe. Necesita sitio al aire libre' : 'Ahí no cabe'); return; } if (!b[m.id] && juego.partida.monedas < precioMueble(m.id)) { aviso('No te llegan las monedas para este mueble'); return; } recordar(); if (b[m.id]) { if (!--b[m.id]) delete b[m.id]; } else pagar(precioMueble(m.id)); O_().muebles.push(m); suena('poner'); usar(null); fin(); elegir(m); }
  function girar() {
    if (h?.capa === 'mueble') { h.m.g = ((h.m.g || 0) + 1) % 4; if (ultimo) sombraMueble(...ultimo); return; } if (!sel || O.tipoMueble(sel) === 'pared') return; const a = { ...sel }, p = pasos.length; recordar();
    for (let i = 1; i < 4; i++) for (const [dx, dy] of [[0, 0], [-1, 0], [0, -1], [-1, -1], [1, 0], [0, 1], [-2, 0], [0, -2]]) { Object.assign(sel, { g: (a.g + i) % 4, x: a.x + dx, y: a.y + dy }); if (O.cabeMueble(id, sel, sel)) { obras.situar(id, pieza(sel)); suena('poner'); return; } } Object.assign(sel, a); pasos.length = p; aviso('Aquí no hay sitio para girarlo');
  }
  function alBaul() { if (!sel || MUEBLES[sel.id].fijo) return; const n = O.conAnimales(sel); if (n) { aviso(n === 1 ? 'Aquí vive un animal. Múdalo antes a otro sitio desde su ficha' : `Aquí viven ${n} animales. Múdalos antes a otro sitio desde su ficha`); return; } recordar(); const m = sel; elegir(null); O_().muebles = O_().muebles.filter(q => q !== m); O.guardarMueble(m); fin(); }

  // ---------- Ratón y dedos ----------
  let ultimo = null; const dedos = new Map(); let pinza = 0; const vista = obras.vista = suelto ? { x: OX + aqui[0], y: base(), z: OZ + aqui[1], ancho: 9, fondo: 7, zoom: 1.3 } : { x: OX + P.ancho / 2, y: base(), z: OZ + P.fondo / 2, ancho: P.ancho, fondo: P.fondo, zoom: 1.3 };
  const enLienzo = e => e.target === escena.lienzo, zoom = f => { vista.zoom = limitar(vista.zoom * f, 0.8, 2.6); };
  function abajo(e) {
    if (!enLienzo(e) || ocupado) return; cursor = null; dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size > 1) { trazo = null; if (mano) soltarMano(true); sinSombra(); pinza = 0; return; } if (e.button) { mano = { gira: true }; return; } const p = suelo(e, alturaDe());
    if (h?.capa === 'quitar' && quita === 'todo') { const m = muebleBajo(e); if (m) { sinSombra(); mano = { quita: m, ini: [e.clientX, e.clientY] }; return; } }
    if (h) { if (h.capa !== 'mueble') { trazo = { p0: p, tocadas: [] }; mueve(e); } return; }
    const m = muebleBajo(e); if (m) { elegir(m); mano = { m, ini: [e.clientX, e.clientY], antes: { ...m }, d: [p[0] - m.x, p[1] - m.y] }; } else { elegir(null); mano = { gira: true, toque: [e.clientX, e.clientY] }; }
  }
  function mueve(e) {
    const a = dedos.get(e.pointerId); if (a) { const dx = e.clientX - a[0], dy = e.clientY - a[1]; dedos.set(e.pointerId, [e.clientX, e.clientY]); if (dedos.size === 2) { const [p, q] = [...dedos.values()], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (pinza) zoom(d / pinza); pinza = d; cam.girar(dx * 0.004, dy * 0.003); return; } if (mano?.gira) { cam.girar(dx * 0.006, dy * 0.004); return; } }
    if (!enLienzo(e) && !a) { if (!cursor && !selP) sinSombra(); return; } if (ocupado || (e.pointerType !== 'mouse' && !a && !cursor)) return;
    if (mano?.m) { if (!mano.movido && Math.hypot(e.clientX - mano.ini[0], e.clientY - mano.ini[1]) < 6) return; mano.movido = true; const m = mano.m, p = suelo(e); if (O.tipoMueble(m) === 'pared') llevar(m, e, p); else { m.x = Math.round(p[0] - mano.d[0]); m.y = Math.round(p[1] - mano.d[1]); } mano.bien = O.cabeMueble(id, m, m); obras.situar(id, pieza(m)); obras.tenir(pieza(m), mano.bien ? 'bien' : 'mal'); return; }
    if (!h) return; senalar(e, suelo(e, alturaDe()));
  }
  function senalar(e, p) { ultimo = [e, p]; if (h.capa === 'mueble') { sombraMueble(e, p); return; } const t = tocada(e, p), T_ = trazo?.tocadas || []; if (t && !T_.includes(t)) T_.push(t); ensenar(cambios(trazo?.p0 || p, p, T_)); }
  function soltarMano(cancela) { const { m, antes, movido, bien } = mano; mano = null; if (!m || !movido) return; if (bien && !cancela) { const ahora = { ...m }; Object.assign(m, antes); recordar(); Object.assign(m, ahora); suena('poner'); } else { Object.assign(m, antes); if (!cancela) aviso('Ahí no cabe'); } obras.situar(id, pieza(m)); obras.tenir(pieza(m), 'elegido'); }
  function arriba(e) {
    if (!dedos.delete(e.pointerId)) return; pinza = 0; const quieto = q => q && enLienzo(e) && e.type === 'pointerup' && Math.hypot(e.clientX - q[0], e.clientY - q[1]) < 8;
    if (mano?.quita) { const m = mano.quita; if (quieto(mano.ini)) { mano = null; if (MUEBLES[m.id].fijo) aviso('Eso no se puede quitar. La escalera se mueve desde «Muebles»'); else { sel = m; alBaul(); } } mano = null; return; }
    if (quieto(mano?.toque)) { mano = null; const q = piezaBajo(e), r = vallaDeOtra(e, q); if (r) pasarA(r); else if (q) escoger(q); else llevarPlano(suelo(e)); return; } if (mano) { soltarMano(e.type === 'pointercancel'); return; } if (e.type === 'pointercancel' || !h || e.button) { trazo = null; return; } const p = suelo(e, alturaDe());
    if (h.capa === 'mueble') { if (enLienzo(e)) dejarMueble(e, p); return; } if (!trazo) return; const t = tocada(e, p); if (t && !trazo.tocadas.includes(t)) trazo.tocadas.push(t); const l = cambios(trazo.p0, p, trazo.tocadas), t0 = trazo; trazo = null;
    if (h.capa === 'quitar' && l.length < 2) { const r = vallaDeOtra(e, l[0]); if (r) { sinSombra(); pasarA(r, true); return; } } if (l.length) { aplicar(l); return; } sinSombra();
    // Un toque sobre algo que ya está puesto: se elige, para poder quitarlo
    const toque = Math.hypot(p[0] - t0.p0[0], p[1] - t0.p0[1]) < 0.3, q = toque && ['muro', 'suelo', 'techo', 'hueco'].includes(h.capa) && piezaBajo(e), r = toque && !q && h.capa !== 'pintar' && deOtraObra(e); if (q && (q[0] === h.capa || h.capa === 'hueco' && O_().muro[q[1]]?.h)) { usar(null); escoger(q); } else if (r) pasarA(r); else pista(t0, p);
  }
  /** En una obra suelta, el plano se lleva a donde se toque mientras no se haya puesto ninguna pieza suya. */
  function llevarPlano(p) {
    const o = O.obra(O.baja(id)); if (!suelto || hoja !== 'Planos' || !o.plano || ocupado) return; const q = O.piezasPlano(O.baja(id), o.plano); if (Object.keys(q.suelo).some(k => o.suelo[k]) || Object.keys(q.muro).some(k => o.muro[k])) return;
    const s = S.sitioPlano(O.baja(id), o.plano, p); if (!s) return; P.plano = s; suena('poner'); rehacer();
  }
  /** Por qué no ha pasado nada. */
  function pista(t, p) { const c = h.capa, dentro = celda(p); if (c === 'quitar') { aviso('Ahí no hay nada que quitar. Toca la pieza, justo donde está'); return; } if (!dentro) { if (suelto) aviso('Hasta ahí no llegas. Termina, acércate andando y vuelve a construir'); return; } const n = suelto ? O.permiso.nivel(...dentro) : 2; if (!n && ['suelo', 'techo', 'muro'].includes(c)) { aviso('Ahí no se puede: es un camino, agua o un sitio que tiene que quedar libre'); return; } if (n === 1 && (c === 'techo' || c === 'muro' && !MUROS[h.id].baja)) { aviso('Aquí, tan cerca de una casa del pueblo o de un alcornoque, solo caben suelo, vallas y muebles'); return; } if (h.id === 'bancal' && (O.esAlta(id) || bancales().length >= MAX_BANCALES)) { aviso(O.esAlta(id) ? 'Los bancales van en la planta baja o al aire libre' : `Ya tienes ${MAX_BANCALES} bancales, que son todos los que puedes atender`); return; } if (['suelo', 'techo'].includes(c) && !O.hayApoyo(id, String(dentro), c)) aviso(O.esAlta(id) ? (c === 'suelo' ? 'El suelo de arriba se apoya en las paredes de abajo, y puede volar una casilla' : 'Aquí arriba, el tejado va sobre el suelo y cerca de una pared') : O.obra(id).alta.suelo[String(dentro)] ? 'Ahí ya está la planta alta' : 'El tejado necesita paredes cerca'); else if (c === 'muro' && O.esAlta(id)) aviso('Las paredes de arriba van junto al suelo de arriba'); else if (c === 'hueco') aviso(HUECOS[h.id].baja ? 'El portón va en una valla, un murete, un seto o una verja' : 'Toca una pared ya puesta. En las de cristal solo van puertas'); else if (c === 'adorno') aviso({ ventana: `${ADORNOS[h.id].nombre}: va en una ventana`, techo: `${ADORNOS[h.id].nombre}: va encima del tejado`, muro: 'Toca una pared lisa' }[ADORNOS[h.id].en]); }
  const rueda = e => { if (!enLienzo(e)) return; e.preventDefault(); e.stopPropagation(); zoom(Math.exp(-limitar(e.deltaY, -120, 120) * 0.0012)); };

  // ---------- Panel ----------
  const tira = el('div', { class: 'materiales', role: 'status', 'aria-label': 'Tus materiales' }), linea = el('div', { class: 'pieza' }), atras = el('button', { class: 'boton deshacer', 'aria-label': 'Deshacer', onclick: deshacer }, el('i', { svg: ICONOS.deshacer }), el('span', {}, 'Deshacer'));
  const quitador = el('button', { class: 'boton deshacer', 'aria-label': 'Quitar piezas', 'aria-pressed': 'false', onclick: () => { if (selP) { quitarElegida(); return; } if (sel) { alBaul(); return; } const l = [...hojas.cab.children]; l[nombres.findIndex(([t]) => t === (hoja === 'Quitar' ? 'Suelo' : 'Quitar'))].click(); } }, el('i', { svg: ICONOS.quitar }), el('span', {}, 'Quitar'));
  const pideAhora = () => ({ suelo: PISOS, muro: MUROS, techo: TEJADOS, hueco: HUECOS, adorno: ADORNOS }[h?.capa]?.[h.id].usa || {});
  const cuenta = usa => tira.replaceChildren(...[...Object.keys(MATERIALES).filter(m => MATERIALES[m].precio || usa?.[m] || (!['amatista', 'fosil'].includes(m) && total(m) > 0) || (h && m in pideAhora())), ...Object.keys(usa || {}).filter(m => !MATERIALES[m] && usa[m])].map(m => { const n = usa?.[m] || 0; return el('span', { class: 'material' + (n > total(m) ? ' falta' : ''), title: nombreMat(m) }, icono(m, 30), el('b', {}, String(total(m))), n ? el('i', {}, n > 0 ? `−${n}` : `+${-n}`) : null); }));
  const usar = q => { h = q; if (q) elegir(null); else soltarPieza(); trazo = null; ultimo = null; sinSombra(); cuenta(); techos(); barra(); hojas.pintar(); };
  /** El tejado se aparta salvo cuando se trabaja con él o se mira la casa entera. */
  function techos() { const v = !h ? ['Planos', 'Planta', 'Tejado'].includes(hoja) : alturaDe() > 0; const altas = Object.keys(O.obra(O.baja(id)).alta.suelo).length > 0; vista.y = base() + (v && (altas || O.esAlta(id)) ? (O.esAlta(id) ? -0.5 : 1.3) : 0); vista.lejos = v && altas ? 1.25 : 1; if (v !== obras.conTecho) { obras.conTecho = v; obras.verTecho(id); verPlano(); } }
  function barra() {
    const d = sel && MUEBLES[sel.id]; const v = selP && O_()[selP[0]][selP[1]], n = v && selP[0] === 'muro' && MUROS[v.t].baja ? unidas(selP[1]).length : 1; quitador.setAttribute('aria-pressed', String(hoja === 'Quitar'));
    linea.replaceChildren(...(v ? [el('strong', {}, { muro: MUROS, suelo: PISOS, techo: TEJADOS }[selP[0]][v.t].nombre), el('button', { class: 'boton principal', onclick: () => quitarElegida() }, 'Quitar'), n > 1 && el('button', { class: 'boton', onclick: () => quitarElegida(true) }, `Quitar las ${n} seguidas`), (v.a || v.h) && el('button', { class: 'boton', onclick: quitarDetalle }, `Quitar solo: ${(v.a ? ADORNOS[v.a] : HUECOS[v.h]).nombre.toLowerCase()}`), el('button', { class: 'boton dejarlo', onclick: () => elegir(null) }, 'Dejarlo')] : d ? [el('strong', {}, d.nombre), O.tipoMueble(sel) !== 'pared' && el('button', { class: 'boton', onclick: girar }, 'Girar'), d.colores.length > 1 && el('div', { class: 'colores' }, d.colores.map((c, i) => el('button', { class: 'color', 'aria-label': `Color ${i + 1}`, 'aria-pressed': String(sel.c === c), style: { '--c': c }, onclick: () => { recordar(); sel.c = c; obras.vestir(id, pieza(sel)); elegir(sel); } }))), !d.fijo && el('button', { class: 'boton', onclick: alBaul }, 'Guardar en el baúl')]
      : [el('span', {}, conDedo(textoAyuda())), h?.capa === 'mueble' && O.tipoMueble(h.m) !== 'pared' && el('button', { class: 'boton', onclick: girar }, 'Girar')]).filter(Boolean)); atras.disabled = !pasos.length; alto();
  }
  const textoAyuda = () => { if (!h) return hoja === 'Huerta y animales' ? 'Elige bancales, un gallinero, un establo o vallas. En «Planos» hay un huerto y un corral ya pensados.' : hoja === 'Muebles' ? 'Elige un mueble, o toca uno ya puesto para moverlo, girarlo o guardarlo.' : (suelto && !O.esAlta(id) && O.vacia(O_()) ? (O_().plano ? 'Toca el suelo para mover el plano. Lo blanco está libre.' : 'Construye en lo claro: árboles y piedras se quitan solos. En lo amarillo, solo suelo, vallas y muebles.') : O.esAlta(id) ? O.consejoAlta(id) : suelto && !Object.keys(O_().techo).length ? 'Para quitar algo que ya has puesto, tócalo.' : O.consejo(O_())) || 'Casa terminada. Para cambiar o quitar algo, tócalo.'; return { suelo: h.id === 'bancal' ? 'Toca una casilla, o arrastra para poner varios bancales. Al salir, se plantan como en tu huerta.' : O.esAlta(id) ? 'Toca encima de la casa, o arrastra para cubrir varias casillas.' : 'Toca una casilla, o arrastra para cubrir varias.', techo: O.esAlta(id) ? 'Arrastra por encima del suelo de arriba. Donde no pongas, queda terraza.' : 'Arrastra por encima de las paredes. El tejado toma la forma solo.', muro: enRect ? 'Arrastra de esquina a esquina: salen las cuatro paredes.' : 'Toca un borde, o arrastra para levantar varias paredes seguidas.', hueco: HUECOS[h.id]?.baja ? 'Toca una valla, un murete, un seto o una verja.' : 'Toca la pared donde la quieras.', adorno: { ventana: 'Toca una ventana.', techo: 'Toca el tejado.', muro: 'Toca una pared.' }[ADORNOS[h.id]?.en], pintar: `Toca lo que quieras pintar. Queda pintura para ${O.quedaPintura()} piezas; con una leche salen 20 más.`, quitar: quita === 'todo' ? 'Toca cualquier pieza para quitarla, o arrastra para quitar varias. Recuperas todo el material.' : 'Toca lo que quieras quitar. Recuperas todo el material.', mueble: 'Toca dónde ponerlo. Con R se gira.' }[h.capa]; };
  const ficha3 = (capa, k, d, ob, desde) => el('button', { class: 'celda', 'aria-pressed': String(h?.capa === capa && h.id === k), onclick: () => usar(h?.capa === capa && h.id === k ? null : { capa, id: k }) }, dibujo(capa + k, ob, 64, desde), el('span', {}, d.nombre), el('span', { class: 'costes' }, enteros(d.usa)));
  const lista = (capa, tipos, ob, desde) => el('div', { class: 'catalogo' }, Object.entries(tipos).filter(([k]) => k !== 'bancal' || !O.esAlta(id)).map(([k, d]) => ficha3(capa, k, d, ob(k), desde)));
  const segmentos = (l, v, fn) => el('div', { class: 'segmentos' }, l.map(([k, t]) => el('button', { 'aria-pressed': String(k === v), onclick: () => fn(k) }, t)));
  /** Arriba, en vez de planos: copiar la planta de abajo de un toque. */
  const planta = () => {
    const l = O.igualArriba(id), usa = {}, abajo = O.obra(O.baja(id)); for (const [c, , v] of l) for (const [m, n] of Object.entries(O.coste(c, v))) usa[m] = (usa[m] || 0) + n; for (const [, k] of l.filter(q => q[0] === 'techo')) for (const [m, n] of Object.entries(O.coste('techo', abajo.techo[k]))) usa[m] -= n; if (l.length && !O.escalera(id)) usa.madera = (usa.madera || 0) + ESCALERA_OBRA.madera;
    if (!l.length) return el('div', { class: 'ampliar' }, el('p', {}, abajo.alta.hecha ? 'La planta alta está completa. Cambia lo que quieras: paredes, pintura, muebles o una terraza.' : O.consejoAlta(id)));
    return el('div', { class: 'plano-activo planta-alta' }, el('div', {}, el('h3', {}, 'Igual que la planta baja'), el('p', {}, O.vacia(abajo.alta) ? 'Suelo, paredes con ventanas y el tejado encima. O hazla a tu gusto, pieza a pieza.' : `Faltan ${l.length} ${l.length === 1 ? 'pieza' : 'piezas'} para que sea como la de abajo.`), el('span', { class: 'costes' }, enteros(Object.fromEntries(Object.entries(usa).filter(q => q[1] > 0))))), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => ponerLista(l) }, O.vacia(abajo.alta) ? 'Hacer la planta alta' : 'Poner lo que falta')));
  };
  const planos = () => {
    if (O.esAlta(id)) return planta(); const o = O_(); if (o.plano) { const p = O.pendiente(id), usa = {}; for (const [c, k, v, mas] of p) { const a = O.coste(c, v), b = O.coste(c, (mas ? o.alta : o)[c][k]); for (const m in a) usa[m] = (usa[m] || 0) + a[m] - (b[m] || 0); }
      return el('div', { class: 'plano-activo' }, dibujo('plano' + o.plano, PLANOS[o.plano], 116, [-0.6, 0.62, 1]), el('div', {}, el('h3', {}, PLANOS[o.plano].nombre), el('p', {}, p.length ? `Faltan ${p.length} ${p.length === 1 ? 'pieza' : 'piezas'}. Se ven en azul sobre ${suelto ? 'el suelo' : 'la parcela'}.` : 'Plano completo. Ahora hazla tuya: cambia, pinta y amuebla.'), el('span', { class: 'costes' }, enteros(Object.fromEntries(Object.entries(usa).filter(q => q[1] > 0))))), el('div', { class: 'fila' }, p.length ? el('button', { class: 'boton principal', onclick: () => ponerLista(O.pendiente(id)) }, 'Poner lo que pueda') : null, el('button', { class: 'boton', onclick: () => { o.plano = null; P.plano = null; rehacer(); } }, 'Quitar el plano'))); }
    if (suelto) { const l = Object.keys(PLANOS).map(k => [k, S.sitioPlano(id, k, aqui)]), caben = l.filter(q => q[1]); return el('div', { class: 'catalogo planos' }, caben.map(([k, s]) => fichaPlano(k, () => { P.plano = s; o.plano = k; usar(null); rehacer(); })), caben.length < l.length && el('p', { class: 'nota' }, caben.length ? 'Los planos más grandes no caben aquí. Prueba en un claro con más sitio.' : 'Aquí no cabe ningún plano entero. Puedes construir pieza a pieza, o buscar un claro con más sitio.')); }
    if (!O.vacia(o)) return el('div', { class: 'ampliar' }, el('p', {}, 'Los planos empiezan con la parcela vacía. Si la vacías, recuperas todo el material y los muebles.'), el('button', { class: 'boton', onclick: vaciar }, 'Vaciar la parcela'));
    return el('div', { class: 'catalogo planos' }, Object.entries(PLANOS).filter(([k]) => O.cabePlano(id, k)).map(([k]) => fichaPlano(k, () => { o.plano = k; usar(null); rehacer(); })));
  };
  const fichaPlano = (k, onclick) => el('button', { class: 'celda', onclick }, dibujo('plano' + k, PLANOS[k], 92, [-0.6, 0.62, 1]), el('div', {}, el('strong', {}, PLANOS[k].nombre), el('span', {}, PLANOS[k].texto), el('span', { class: 'costes' }, enteros(O.costeObra(PLANOS[k])))));
  const muebles = () => { const b = juego.partida.baul; return el('div', { class: 'catalogo' }, Object.keys(MUEBLES).filter(k => !MUEBLES[k].fuera && (!MUEBLES[k].tejido || b[k]) && MUEBLES[k].accion !== 'negocio').sort((x, y) => !!b[y] - !!b[x]).map(fichaMueble)); };
  const fichaMueble = k => { const b = juego.partida.baul; return el('button', { class: 'celda', 'aria-pressed': String(h?.capa === 'mueble' && h.id === k), onclick: () => usar(h?.id === k ? null : { capa: 'mueble', id: k, m: { id: k, x: 0, y: 0, g: 0, c: MUEBLES[k].colores[0] } }) }, iconoMueble({ id: k, c: MUEBLES[k].colores[0] }), el('span', {}, MUEBLES[k].nombre), b[k] ? el('em', {}, `En el baúl: ${b[k]}`) : el('span', { class: 'precio' }, el('span', { svg: ICONOS.moneda }), precioMueble(k))); };
  /** Lo que hace falta para una huerta o un corral, todo junto. */
  const campo = () => { if (O.esAlta(id)) return el('div', { class: 'ampliar' }, el('p', {}, 'La huerta y los animales van en la planta baja o al aire libre.')); const P1 = (capa, k, T_, ob) => ficha3(capa, k, T_[k], ob, capa === 'suelo' ? [-0.5, 1, 1] : ladoVisto); return el('div', { class: 'catalogo' }, P1('suelo', 'bancal', PISOS, { suelo: { '0,0': { t: 'bancal' } } }), Object.keys(MUEBLES).filter(k => MUEBLES[k].fuera).map(fichaMueble), P1('muro', 'valla', MUROS, M('valla')), P1('hueco', 'cancela', HUECOS, M('valla', { h: 'cancela' }))); };
  const pintar = () => { if (h?.capa !== 'pintar') queueMicrotask(() => abierto && hoja === 'Pintar' && usar({ capa: 'pintar' })); return el('div', { class: 'superficie pintar' }, el('div', { class: 'fila' }, segmentos([['muro', 'Paredes'], ['puerta', 'Puertas'], ['techo', 'Tejado'], ['suelo', 'Suelo']], pinta.que, k => { pinta.que = k; usar({ capa: 'pintar' }); }), segmentos([[false, 'Una a una'], [true, 'Toda la casa']], pinta.todo, k => { pinta.todo = k; hojas.pintar(); })), el('div', { class: 'colores' }, PINTURAS.map((c, i) => el('button', { class: 'color', 'aria-label': `Color ${i + 1}`, 'aria-pressed': String(pinta.c === c), style: { '--c': c }, onclick: () => { pinta.c = c; hojas.pintar(); } })))); };
  const quitar = () => { if (h?.capa !== 'quitar') queueMicrotask(() => abierto && hoja === 'Quitar' && usar({ capa: 'quitar' })); return el('div', { class: 'superficie pintar' }, segmentos([['todo', 'Lo que toques'], ['muro', 'Paredes y vallas'], ['adorno', 'Puertas y adornos'], ['techo', 'Tejado'], ['suelo', 'Suelo']], quita, k => { quita = k; usar({ capa: 'quitar' }); }), !O.vacia(O_()) && el('button', { class: 'boton', onclick: vaciar }, O.esAlta(id) ? 'Quitar la planta alta' : 'Quitar todo')); };
  const ladoVisto = [-0.5, 0.35, 1], M = (t, x = {}) => ({ muro: { 'h,0,0': { t, ...x } } }); let hoja = 'Planos';
  /** El banco de trabajo, a mano mientras se construye. */
  const banco = () => el('div', { class: 'catalogo taller' }, fichasTaller((k, n) => { recordar(); if (O.elaborar(k, n)) { suena('encaja'); refrescar(); } else { pasos.pop(); faltaDe(TALLER[k].usa); } }));
  const nombres = [['Planos', planos], ['Huerta y animales', campo], ['Suelo', () => lista('suelo', PISOS, k => ({ suelo: { '0,0': { t: k } } }), [-0.5, 1, 1])], ['Paredes', () => el('div', { class: 'superficie paredes' }, segmentos([[false, 'En línea'], [true, 'Habitación']], enRect, k => { enRect = k; hojas.pintar(); barra(); }), lista('muro', MUROS, k => M(k), ladoVisto))], ['Puertas y ventanas', () => lista('hueco', HUECOS, k => M(HUECOS[k].baja ? 'valla' : 'cal', { h: k }), ladoVisto)], ['Tejado', () => lista('techo', TEJADOS, k => ({ techo: { '0,0': { t: k }, '1,0': { t: k }, '0,1': { t: k }, '1,1': { t: k } } }), [-0.6, 0.7, 1])],
    ['Adornos', () => lista('adorno', ADORNOS, k => (ADORNOS[k].en === 'techo' ? { techo: { '0,0': { t: 'teja', a: k }, ...(k === 'claraboya' && { '0,1': { t: 'teja' }, '0,-1': { t: 'teja' } }) } } : M('cal', { a: k, h: ADORNOS[k].en === 'ventana' ? 'ventana' : k === 'toldo' ? 'puerta' : undefined })), ladoVisto)], ['Banco de trabajo', banco], ['Muebles', muebles], ['Pintar', pintar], ['Quitar', quitar]];
  const hojas = conPestanas(nombres.map(([t, f]) => [t, () => { if (hoja !== t) { hoja = t; h = null; sel = null; selP = null; queueMicrotask(() => { if (!abierto) return; for (const k of [O.baja(id), `${O.baja(id)}+`]) for (const p of obras.hechas[k].piezas) obras.tenir(p, null); sinSombra(); techos(); barra(); }); } return f(); }]));
  const vuelta = s => el('button', { class: 'boton icono', 'aria-label': s < 0 ? 'Girar la vista a la izquierda' : 'Girar la vista a la derecha', onclick: () => girarVista(s) }, el('span', { svg: s < 0 ? ICONOS.girarI : ICONOS.girarD }));
  const girarVista = s => { const a = cam.giro, b = a + s * Math.PI / 4; escena.efecto(0.25, q => { cam.giro = a + (b - a) * q; }); };
  const pisos = el('div', { class: 'segmentos pisos', role: 'group', 'aria-label': 'Planta en la que construyes' });
  const panel = el('section', { id: 'decorar', class: 'obra', 'aria-label': 'Construir' }, el('div', { class: 'cinta arriba' }, tira, el('div', { class: 'mandos' }, vuelta(-1), vuelta(1), atras, quitador, el('button', { class: 'boton principal', onclick: cerrar }, 'Listo'))), el('div', { class: 'cinta con-pisos' }, linea, pisos), hojas.cab, hojas.cuerpo);
  function verPisos() { pisos.replaceChildren(...[['', 'baja'], ['+', 'alta']].map(([s, t]) => el('button', { 'aria-pressed': String(O.esAlta(id) === !!s), onclick: () => irAPlanta(O.baja(id) + s) }, el('span', {}, 'Planta '), el('b', {}, t)))); }
  function irAPlanta(k) { if (k === id || ocupado) return; elegir(null); selP = null; h = null; trazo = null; ultimo = null; cursor = null; sinSombra(); id = obras.modo = k; obras.conTecho = null; techos(); verPisos(); refrescar(); suena('poner'); }
  function alto() { escena.panel = panel.offsetHeight || 260; }
  function refrescar() { techos(); cuenta(); hojas.pintar(); barra(); }

  // ---------- Teclado: flechas para mover el punto, E o Intro para usarlo, R para girar o cambiar de borde ----------
  const LADOS = [[0, 0.45], [0.45, 0], [0, -0.45], [-0.45, 0]]; let casillaT = aqui.map(Math.floor), ladoT = 0; const punto = () => { const s = ['suelo', 'techo'].includes(h?.capa) ? [0, 0] : LADOS[ladoT]; return [casillaT[0] + 0.5 + s[0], casillaT[1] + 0.5 + s[1]]; };
  function teclas(e) {
    const enPanel = panel.contains(document.activeElement) && document.activeElement.tagName === 'BUTTON', FL = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key], falso = { clientX: 0, clientY: 0, target: escena.lienzo };
    if (e.key === 'Escape') selP ? elegir(null) : h ? usar(null) : cerrar(); else if ((e.ctrlKey || e.metaKey) && e.code === 'KeyZ') deshacer(); else if (e.ctrlKey || e.metaKey || e.key === 'Tab') return; else if (e.code === 'KeyQ') girarVista(-1);
    else if (e.code === 'KeyR') { if (h && !['mueble', 'suelo', 'techo'].includes(h.capa)) { ladoT = (ladoT + 1) % 4; cursor = punto(); senalar(falso, cursor); } else girar(); } else if (e.key === 'Delete' || e.key === 'Backspace') { if (selP) quitarElegida(); else alBaul(); }
    else if (FL && sel && !h) { const a = { ...sel }; sel.x += FL[0]; sel.y += FL[1]; if (O.cabeMueble(id, sel, sel)) obras.situar(id, pieza(sel)); else Object.assign(sel, a); } else if (FL && h) { casillaT = [limitar(casillaT[0] + FL[0], 0, P.ancho - 1), limitar(casillaT[1] + FL[1], 0, P.fondo - 1)]; cursor = punto(); senalar(falso, cursor); document.activeElement?.blur?.(); }
    else if (h && cursor && !enPanel && ['KeyE', 'Enter', 'Space'].includes(e.code)) { if (h.capa === 'mueble') dejarMueble(falso, cursor); else { const t = tocada(falso, cursor), l = cambios(cursor, cursor, t ? [t] : []); if (l.length) aplicar(l); else pista(null, cursor); } } else { if (!enPanel) e.stopImmediatePropagation(); return; } e.preventDefault(); e.stopImmediatePropagation();
  }
  const OIDOS = [['pointerdown', abajo], ['pointermove', mueve], ['pointerup', arriba], ['pointercancel', arriba], ['resize', alto]];
  function cerrar() {
    if (ocupado) return; if (mano) soltarMano(true); elegir(null); abierto = false; sinSombra(); if (guia) soltar(guia); panel.remove(); OIDOS.forEach(([n, f]) => window.removeEventListener(n, f)); window.removeEventListener('keydown', teclas, true); window.removeEventListener('wheel', rueda, true); document.body.classList.remove('decorando');
    obras.modo = null; obras.vista = null; obras.bajar(); escena.panel = 0; cam.giro = giro0; cam.extra = 0; sesion.ventanas--; const arr = suelto && obras.acabarSuelta(O.baja(id)); if (!suelto) { obras.pintar(id); const j = escena.jug; [j.x, j.y] = cercaLibre(j.x, j.y); } else if (arr) aviso(arr === 'fuera' ? 'Te habías quedado dentro sin salida, así que te he sacado. Con un portón de valla o una puerta podrás entrar' : 'Ojo: has cerrado un sitio por el que pasa gente. Deja un hueco o pon un portón'); if (escena.yo) escena.yo.alto = undefined; escena.traer(); escena.encuadrar(giro0); escena.fundir(); obras.cerca = undefined; const nb = bancales().length - cuentas[0], nc = casasFuera().length - cuentas[1]; if (nb > 0) contar('bancal', nb); if (nc > 0) { contar('corral', nc); contar('construir', nc); } guardar(); avisar('fin');
  }
  const cuentas = [bancales().length, casasFuera().length]; escena.parar(); escena.teclas.clear(); escena.recursos.dejar(); sesion.ventanas++; obras.modo = id; obras.conTecho = true; cam.extra = 0; cam.giro = 0; cam.ya = true; document.body.classList.add('decorando'); document.body.append(panel); verPisos(); OIDOS.forEach(([n, f]) => window.addEventListener(n, f)); window.addEventListener('keydown', teclas, true); window.addEventListener('wheel', rueda, { capture: true, passive: false }); rehacer(); escena.fundir(); if (elegida && O_()[elegida[0]][elegida[1]]) { if (fuera) { [...hojas.cab.children][nombres.findIndex(([t]) => t === 'Quitar')].click(); aplicar([[...elegida, undefined]], true); } else escoger(elegida); } else if (fuera) aviso('Es de otra obra tuya. Tócalo otra vez para quitarlo');
}
