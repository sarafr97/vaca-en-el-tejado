// Las parcelas en el mundo: lo construido, sus choques, puertas que se abren, tejados que se apartan y muebles que se usan.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { ALTO_MURO, FIJAS, PARCELAS, MUROS, HUECOS } from '../datos/construir.js';
import { MUEBLES } from '../datos/muebles.js';
import { juego } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import * as O from '../nucleo/obras.js';
import * as S from '../nucleo/solares.js';
import { placa, tituloCasa } from '../nucleo/hogar.js';
import { crearPlaca } from '../tres/placa.js';
import { segar } from '../tres/terreno.js';
import { sube, tramo } from '../nucleo/casa.js';
import { X3, Z3, Obra, soltar } from '../tres/obra.js';
import { crearMueble, MADERA_MAT, TINTE } from '../tres/muebles.js';
import { modelar, cuerdas, haciaFuera, MAT_VETA, PISO } from '../tres/construccion.js';
import { mirarClaro, olvidarClaro, pasosDeGente } from './Claros.js';
import { ALTA, bloquear, OBRAS_SUELTAS, cercaLibre, conRejilla, libre, PUEBLO } from './rutas.js';
import { parcelaEn } from './zonas.js';

const COLGADO = 1.5, ids = () => Object.keys(PARCELAS), plantas = () => ids().flatMap(k => [k, `${k}+`]);
const MAT_CLARO = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.34, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
export const SUELO_ALTO = ALTO_MURO + PISO; // altura del suelo de arriba
export class Obras {
  constructor(escena) {
    this.e = escena; this.hechas = {}; this.usables = []; this.luces = []; this.aqui = undefined; this.arriba = null; // parcela en cuya planta alta está quien juega
    // Las parcelas no llevan cartel: se construye con el botón «Construir». La entrada (P.cartel) queda como punto al que señala la guía de las misiones
    for (const id of FIJAS) { const [cx, cy] = PARCELAS[id].cartel, x = cx * C, y = cy * C; this.grupos(id);
      escena.interactivos.push({ id: `obra_${id}`, nombre: PARCELAS[id].nombre, oculto: true, x, y, zona: [x - 15, y - 10, 30, 10], alto3: 1.3 });
    }
    for (const q of ['dia', 'mochila']) al(q, () => { this.sucio = true; }); for (const q of ['equipo', 'apariencia', 'inquilina', 'placa']) al(q, () => { if (juego.partida) for (const id of ids()) this.rotular(id); });
  }
  origen(id) { const P = PARCELAS[id]; return [P.x * C, P.y * C]; }
  grupos(id) { for (const k of [id, `${id}+`]) if (!this.hechas[k]) { const g = new T.Group(); this.e.fuera.add(g); this.hechas[k] = { g, puertas: [], piezas: [], humo: [] }; } }
  pintarTodo() { for (const k of Object.keys(this.hechas)) if (!PARCELAS[O.baja(k)]) this.olvidar(k); this.sinSuelo = true; for (const id of ids()) this.pintar(id); this.sinSuelo = false; this.e.huerta?.pintar(); this.chocarSueltas(); this.segar(); }
  /** Quita del mundo una planta de una obra que ya no existe. */
  olvidar(k) { const h = this.hechas[k]; if (!h) return; this.quitarPlaca(h); for (const q of ['modelo', 'cuerda']) if (h[q]) soltar(q === 'modelo' ? h.modelo.g : h[q]); h.g.removeFromParent(); delete this.hechas[k]; }
  segar() { if (juego.partida) segar(this.e.terreno, (x, z) => S.hayObra(x + 24, z + 21)); else segar(this.e.terreno, () => false); }

  // ---------- Obras sueltas: en cualquier claro ----------
  /** Dónde se construye desde aquí: la planta en la que se está, la parcela de cuerda que hay al lado, una obra suelta cercana o una nueva. null si no caben más. */
  empezarAqui() { const j = this.e.jug, id = this.arriba || FIJAS.find(k => { const P = PARCELAS[k]; return j.x > P.x * C - 50 && j.x < (P.x + P.ancho) * C + 50 && j.y > P.y * C - 50 && j.y < (P.y + P.fondo) * C + 50; }) || S.abrir(j.x / C, j.y / C) || S.cercana(j.x / C, j.y / C, 8); if (id && S.esSuelto(id)) { if (this.arriba) S.ampliar(id, j.x / C, j.y / C); this.grupos(id); mirarClaro(this.e, id); } return id; }
  /** Abre una obra concreta por el punto que se ha tocado, aunque quien juega esté a unos pasos. */
  empezarEn(id, x, y) { if (!S.esSuelto(id)) return; S.ampliar(id, x, y); this.grupos(id); mirarClaro(this.e, id); }
  /** Al salir de una obra suelta se queda con lo justo, y quien juega nunca acaba encerrado. Devuelve 'fuera' si ha habido que sacarle, o 'paso' si ha cortado el paso a la gente o a algo que se usa. */
  acabarSuelta(id) {
    olvidarClaro(); const sigue = S.cerrar(id); if (!sigue) { this.olvidar(id); this.olvidar(`${id}+`); this.chocarSueltas(); this.sucio = true; } else this.pintar(id); this.segar(); this.e.recursos.pintar(); this.e.campo.despejar(); if (!sigue || this.arriba) return null;
    const j = this.e.jug, [x, y] = conRejilla(PUEBLO, () => cercaLibre(24 * C, 25 * C)), va = conObras => { const v = this.inundar(x, y, conObras); return (p, q) => !!v[this.celda(p, q)]; }, antes = va(false), pasa = va(true), P = PARCELAS[id]; let fuera = null; [j.x, j.y] = cercaLibre(j.x, j.y);
    if (antes(j.x, j.y) && !pasa(j.x, j.y)) { fuera = 'fuera'; for (let r = 16, ya = false; r < 900 && !ya; r += 12) for (let a = 0; a < 20 && !ya; a++) { const p = [j.x + Math.cos(a * 0.314) * r, j.y + Math.sin(a * 0.314) * r]; if (conRejilla(PUEBLO, () => libre(...p)) && pasa(...p)) { [j.x, j.y] = p; ya = true; } } }
    P.cartel = [j.x / C, j.y / C - 0.5]; if (fuera) return fuera;
    return [...pasosDeGente(), ...this.e.exteriores.filter(i => !i.oculto && i.zona && !i.persona).map(i => [i.zona[0] + i.zona[2] / 2, i.zona[1] + i.zona[3] + 12])].some(([a, b]) => antes(a, b) && !pasa(a, b) && !S.hayObra(a / C, b / C)) ? 'paso' : null;
  }
  celda(x, y) { return Math.floor((y - PUEBLO.y0) / 16) * PUEBLO.C + Math.floor((x - PUEBLO.x0) / 16); }
  /** Casillas de choque a las que se llega andando desde un punto, contando las obras. */
  inundar(x, y, conObras = true) { const { C: w, F: f, ocupado, obras } = PUEBLO, v = new Uint8Array(w * f), cola = [this.celda(x, y)]; v[cola[0]] = 1; while (cola.length) { const n = cola.pop(), c = n % w; for (const m of [c && n - 1, c < w - 1 && n + 1, n - w, n + w]) if (m > 0 && m < v.length && !v[m] && !ocupado[m] && !(conObras && obras[m])) { v[m] = 1; cola.push(m); } } return v; }
  /** Vuelve a poner los choques de todas las obras sueltas y de las plantas altas. */
  chocarSueltas() {
    PUEBLO.obras.fill(0); ALTA.ocupado.fill(1); const p = juego.partida; if (!p) return; for (const id of ids()) { this.chocarAlta(id); if (PARCELAS[id].libre) this.paredes(id, p.obras[id], OBRAS_SUELTAS); }
  }
  /** Cuadrícula de lo que se puede usar alrededor: en blanco, todo; en amarillo, solo suelo, vallas y muebles. */
  cuadricula(id) {
    const P = PARCELAS[id], p = [], c = [], q = new T.Color(); for (let y = 0; y < P.fondo; y++) for (let x = 0; x < P.ancho; x++) { const n = O.permiso.nivel(x, y); if (!n) continue; q.set(n > 1 ? '#ffffff' : '#ffc84a'); const a = x + 0.04, b = y + 0.04, d = x + 0.96, e = y + 0.96; p.push(a, 0.03, b, a, 0.03, e, d, 0.03, b, d, 0.03, b, a, 0.03, e, d, 0.03, e); for (let i = 0; i < 6; i++) c.push(q.r, q.g, q.b); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return new T.Mesh(g, MAT_CLARO);
  }
  /** Vuelve a modelar una parcela, con sus dos plantas. choques: false mientras se construye, que es cuando nadie anda. */
  pintar(id, choques = true) {
    id = O.baja(id); this.grupos(id); const h = this.hechas[id], P = PARCELAS[id], o = juego.partida?.obras[id]; h.cuerda && soltar(h.cuerda); h.cuerda = null; for (const k of [id, `${id}+`]) this.hechas[k].g.position.set(P.x - 24, O.esAlta(k) ? ALTO_MURO : 0, P.y - 21);
    if (P.libre && O.permiso.id === id) { h.cuerda = this.cuadricula(id); h.g.add(h.cuerda); }
    else if (!o || !Object.keys(o.suelo).length && !Object.keys(o.muro).length && !o.muebles.length || O.baja(this.modo || '') === id) { const q = new Obra(); cuerdas(q, P.ancho, P.fondo); h.cuerda = q.malla(MAT_VETA, { da: false }); h.g.add(h.cuerda); }
    for (const k of [id, `${id}+`]) {
      const h = this.hechas[k], alta = O.esAlta(k), e = alta && o && O.escalera(id); if (h.modelo) soltar(h.modelo.g); h.modelo = null; h.puertas = []; h.humo = []; this.amueblar(k); if (!o) continue;
      h.modelo = modelar(O.obra(k), this.e.estacion, this.e.luz.propias, alta ? { alta, escalera: e ? { tramo: tramo(e), sube: sube(e), c: e.c } : null } : { encima: o.alta }); h.g.add(h.modelo.g); h.puertas = h.modelo.puertas; h.humo = h.modelo.humo.map(([x, y, z]) => [x + P.x - 24, y + h.g.position.y, z + P.y - 21]);
    }
    h.vez = (h.vez || 0) + 1; this.rotular(id); if (choques) this.chocar(id); this.verTecho(id); if (!this.sinSuelo) this.e.huerta?.pintar(); if (P.libre && !this.sinSuelo) this.e.recursos.tapar(id);
  }

  // ---------- La placa con el nombre de quien vive ----------
  quitarPlaca(h) { if (h.placa) { h.placa.g.userData.tirar(); soltar(h.placa.g); } h.placa = null; }
  /** Pone, cambia o quita la placa de una casa, junto a su puerta. */
  rotular(id) {
    const h = this.hechas[id]; if (!h) return; const t = tituloCasa(id), q = placa(id), s = t && this.sitioPlaca(id), k = s && [t, q.color, q.dibujo, s].join(); if (h.placa?.k === k || !h.placa && !k) return; this.quitarPlaca(h); this.sucio = true; if (!k) return;
    const g = crearPlaca(t, q); g.position.set(s[0], 0, s[1]); h.g.add(g); h.placa = { g, k, x: s[0], y: s[1] };
  }
  /** Puerta principal: la que da a la calle, mejor si mira hacia abajo. { d, x, y, s } con s, el lado de fuera. */
  puertaCalle(id) {
    const o = juego.partida.obras[id], l = Object.entries(o.muro).filter(([, v]) => v.h && HUECOS[v.h].paso && !MUROS[v.t].baja).map(([k]) => { const [d, x, y] = O.partes(k), s = haciaFuera(o, k); return { d, x, y, s, fuera: d === 'h' ? `${x},${s > 0 ? y : y - 1}` : `${s > 0 ? x : x - 1},${y}` }; }).filter(p => !o.suelo[p.fuera]);
    const nota = p => (p.d === 'v' ? 1 : p.s > 0 ? 2 : 0) * 100 + p.y; return l.reduce((a, b) => (!a || nota(b) > nota(a) ? b : a), null);
  }
  /** Dónde va la placa, en casillas de la parcela: al lado de la puerta, sin tapar ventanas si se puede. */
  sitioPlaca(id) {
    const o = juego.partida.obras[id], P = PARCELAS[id], p = this.puertaCalle(id), libreAhi = (x, y) => !o.suelo[`${x},${y}`] && !o.muebles.some(m => { const [w, f] = O.medidas(m); return x >= m.x && x < m.x + w && y >= m.y && y < m.y + f; });
    if (p?.d === 'v') return [p.x + p.s * 0.75, p.y + 1.15]; if (p && p.s > 0) { const l = [1, -1].map(s => { const v = o.muro[`h,${p.x + s},${p.y}`]; return { x: p.x + s, n: (v && !MUROS[v.t].baja ? 2 : 0) + (v && !v.h ? 2 : 0) + (v && !v.a ? 1 : 0) + (v?.h && HUECOS[v.h].paso ? -4 : 0) + (libreAhi(p.x + s, p.y) ? 3 : 0) }; }); return [l[l[1].n > l[0].n ? 1 : 0].x + 0.5, p.y + 0.36]; }
    const l = Object.entries(o.muro).filter(([k, v]) => k[0] === 'h' && !MUROS[v.t].baja && haciaFuera(o, k) > 0).map(([k, v]) => [...O.partes(k), v]).filter(q => !o.suelo[`${q[1]},${q[2]}`]).sort((a, b) => b[2] - a[2] || !!a[3].h - !!b[3].h || a[1] - b[1])[0]; return l ? [l[1] + 0.5, l[2] + 0.36] : [P.cartel[0] - P.x - 1.3, P.cartel[1] - P.y];
  }
  // ---------- Muebles ----------
  amueblar(id) {
    const h = this.hechas[id], l = juego.partida ? O.obra(id).muebles : []; h.piezas = h.piezas.filter(p => l.includes(p.m) || void p.g.removeFromParent()); for (const m of l) { let p = h.piezas.find(p => p.m === m); if (!p) { p = { m }; h.piezas.push(p); } this.vestir(id, p); }
  }
  vestir(id, p) { const k = p.m.id + p.m.c + (p.m.n || ''); if (p.clave !== k) { p.g?.removeFromParent(); p.g = crearMueble(p.m.id, p.m.c, p.m.n); p.g.userData.pieza = p; p.clave = k; this.hechas[id].g.add(p.g); } this.situar(id, p); }
  situar(id, p) {
    const m = p.m, g = m.g || 0, [w, f] = O.medidas(m), pared = O.tipoMueble(m) === 'pared', x = m.x + w / 2, z = m.y + f / 2, q = 0.09, y = m.id === 'escalera' ? -0.015 : O.obra(id).suelo[`${m.x},${m.y}`] ? PISO : 0; p.g.rotation.y = g * Math.PI / 2;
    p.g.position.set(pared ? [x, m.x + q, x, m.x + w - q][g] : x, pared ? COLGADO : y, pared ? [m.y + q, z, m.y + f - q, z][g] : z);
  }
  tenir(p, t) { p.g.children[0].material = TINTE[t] || MADERA_MAT; }

  // ---------- Choques, cosas que se usan y luces ----------
  chocar(id) {
    const P = PARCELAS[id], [X, Y] = this.origen(id), o = juego.partida?.obras[id]; this.sucio = true; if (!P.libre) { bloquear(X - 8, Y - 8, P.ancho * C + 16, P.fondo * C + 16, 0, PUEBLO); if (o) this.paredes(id, o, PUEBLO); } if (!this.sinSuelo) this.chocarSueltas();
  }
  chocarAlta(id) {
    const [X, Y] = this.origen(id), o = juego.partida.obras[id];
    // Arriba solo se pisa donde hay suelo, y no se puede caer nadie por el borde ni por el hueco de la escalera
    for (const k of Object.keys(o.alta.suelo)) { const [x, y] = O.partes(k); bloquear(X + x * C, Y + y * C, C, C, 0, ALTA); }
    for (const k of Object.keys(o.alta.suelo)) { const [x, y] = O.partes(k); for (const [dx, dy, a, b, w, h] of [[0, -1, 0, 0, C, 8], [0, 1, 0, C - 8, C, 8], [-1, 0, 0, 0, 8, C], [1, 0, C - 8, 0, 8, C]]) if (!o.alta.suelo[`${x + dx},${y + dy}`]) bloquear(X + x * C + a, Y + y * C + b, w, h, 1, ALTA); }
    const e = O.escalera(id); if (e) for (const [x, y] of tramo(e).slice(0, 2)) bloquear(X + x * C, Y + y * C, C, C, 1, ALTA); this.paredes(id, o.alta, ALTA);
  }
  paredes(id, o, R) {
    const [X, Y] = this.origen(id);
    for (const [k, v] of Object.entries(o.muro)) { const [d, x, y] = O.partes(k); if (v.h && HUECOS[v.h].paso) continue; if (d === 'h') bloquear(X + x * C, Y + y * C - 8, C, 16, 1, R); else bloquear(X + x * C - 8, Y + y * C, 16, C, 1, R); }
    for (const [k, v] of Object.entries(o.muro)) if (v.h && HUECOS[v.h].paso) { const [d, x, y] = O.partes(k); if (d === 'h') bloquear(X + x * C + 8, Y + y * C - 8, 16, 16, 0, R); else bloquear(X + x * C - 8, Y + y * C + 8, 16, 16, 0, R); }
    for (const m of o.muebles) if (O.tipoMueble(m) === 'suelo') { const [w, f] = O.medidas(m); bloquear(X + m.x * C + 5, Y + m.y * C + 5, w * C - 10, f * C - 10, 1, R); }
  }
  repasar() {
    this.sucio = false; const mio = this; this.usables = []; this.luces = []; if (!juego.partida) return;
    for (const id of ids()) { const q = this.hechas[id]?.placa; if (!q) continue; const [X, Y] = this.origen(id), x = X + q.x * C, y = Y + q.y * C; this.usables.push({ accion: 'hogar', verbo: 'Mirar', get nombre() { return tituloCasa(id) || ''; }, obra: id, x, y, zona: [x - 19, y - 6, 38, 10], alto3: 1.15, alcance: 46, get oculto() { return !!mio.arriba || mio.aqui === id; } }); }
    for (const id of plantas()) {
      const [X, Y] = this.origen(O.baja(id)), o = O.obra(id), alto = O.esAlta(id) ? ALTO_MURO : 0, e = alto && O.escalera(id);
      if (e) { const l = tramo(e).slice(0, 2), x = X + Math.min(l[0][0], l[1][0]) * C, y = Y + Math.min(l[0][1], l[1][1]) * C, w = e.g % 2 ? 1 : 2; this.usables.push({ accion: 'escalera', verbo: 'Bajar', nombre: '', obra: O.baja(id), x: x + w * C / 2, y: y + (3 - w) * C / 2, zona: [x, y, w * C, (3 - w) * C], alto3: 1.05, get oculto() { return mio.aqui !== id; } }); }
      for (const m of o.muebles) { const d = MUEBLES[m.id], [w, f] = O.medidas(m), pared = O.tipoMueble(m) === 'pared'; if (d.luz) this.luces.push({ x: X3(X) + m.x + w / 2, y: 1.6 + alto, z: Z3(Y) + m.y + f / 2, fuerza: pared ? 0.45 : 0.8 }); if (d.accion && d.accion !== 'negocio') { const z = [X + m.x * C, Y + m.y * C, w * C, f * C]; this.usables.push({ accion: d.accion, verbo: d.verbo, nombre: '', obra: O.baja(id), x: z[0] + z[2] / 2, y: z[1] + z[3] / 2, zona: z, alto3: m.id === 'espejo' ? 1.7 : 1.05, get oculto() { return mio.aqui !== id; } }); } }
      for (const [k, v] of Object.entries(o.muro)) if (v.a === 'farol') { const [d, x, y] = O.partes(k), s = haciaFuera(o, k); this.luces.push({ x: X3(X) + x + (d === 'h' ? 0.5 : s * 0.4), y: 1.6 + alto, z: Z3(Y) + y + (d === 'h' ? s * 0.4 : 0.5), fuerza: 0.6 }); }
      if (o.hecha && !this.luces.some(l => l.y > alto && l.y < alto + 2 && parcelaEn((l.x + 24) * C, (l.z + 21) * C) === O.baja(id))) { const q = Object.keys(o.suelo).map(O.partes); if (q.length) this.luces.push({ x: X3(X) + q.reduce((n, c) => n + c[0], 0) / q.length + 0.5, y: 1.9 + alto, z: Z3(Y) + q.reduce((n, c) => n + c[1], 0) / q.length + 0.5, fuerza: 0.4 }); }
    } this.e.unirLuces(); if (!this.modo) this.e.animales?.ponerCasas();
  }
  /** Altura del suelo de madera o losa en un punto 3D. alta: para quien está en la planta de arriba. */
  pisada(x, z, alta) { if (!juego.partida) return 0; if (alta) return SUELO_ALTO; for (const id in PARCELAS) { const P = PARCELAS[id], a = Math.floor(x + 24 - P.x), b = Math.floor(z + 21 - P.y); if (a >= 0 && b >= 0 && a < P.ancho && b < P.fondo && (!P.libre || juego.partida.obras[id].suelo[`${a},${b}`])) { const s = juego.partida.obras[id].suelo[`${a},${b}`]; return s ? (s.t === 'bancal' ? 0.04 : PISO) : 0; } } return 0; }
  /** Bajo qué tejado está quien juega: una planta de una parcela. */
  bajoTecho() { if (this.arriba) return `${this.arriba}+`; const j = this.e.jug, id = parcelaEn(j.x, j.y); if (!id || this.e.lugar) return undefined; const [X, Y] = this.origen(id), k = `${Math.floor((j.x - X) / C)},${Math.floor((j.y - Y) / C)}`, o = juego.partida.obras[id]; return o.techo[k] || o.suelo[k] || o.alta.suelo[k] ? id : undefined; }
  /** Aparta lo que taparía a quien juega: el tejado de su planta y, si está abajo, toda la de arriba. */
  verTecho(id) {
    id = O.baja(id); const [a, b] = [this.hechas[id], this.hechas[`${id}+`]], modo = this.modo && O.baja(this.modo) === id, enAlta = modo ? O.esAlta(this.modo) : this.aqui === `${id}+`, tejado = modo ? this.conTecho : !this.aqui || O.baja(this.aqui) !== id;
    if (a.modelo) a.modelo.techo.visible = enAlta || tejado; b.g.visible = enAlta || tejado; if (b.modelo) b.modelo.techo.visible = tejado;
  }
  // ---------- La planta de arriba ----------
  usarEscalera(i) {
    const id = i.obra, P = PARCELAS[id], e = O.escalera(id), sube1 = this.arriba !== id, es = this.e; if (!e) return; const t = tramo(e).map(([x, y]) => [x + P.x, y + P.y]), [dx, dy] = sube(e), s = sube1 ? 1 : -1;
    es.trepar(t, sube1, sube1 ? 0 : SUELO_ALTO, () => { this.arriba = sube1 ? id : null; const c = sube1 ? t[2] : [t[0][0] - dx, t[0][1] - dy], j = es.jug; [j.x, j.y] = conRejilla(sube1 ? ALTA : PUEBLO, () => cercaLibre((c[0] + 0.5) * C, (c[1] + 0.5) * C)); this.firme = [j.x, j.y]; es.mirarHacia(dx * s, dy * s); es.traer(); });
  }
  /** Quien juega deja la planta de arriba sin pasar por la escalera: viaja, se despierta en otro sitio o cambia de personaje. */
  bajar() { this.arriba = null; }
  /** Que nada le saque de la planta de arriba por accidente. */
  sujetar() {
    const j = this.e.jug; if (!this.arriba || this.e.trepa) return; if (this.e.lugar || !O.escalera(this.arriba)) { this.bajar(); if (!this.e.lugar) [j.x, j.y] = conRejilla(PUEBLO, () => cercaLibre(j.x, j.y)); return; }
    if (conRejilla(ALTA, () => libre(j.x, j.y))) this.firme = [j.x, j.y]; else [j.x, j.y] = conRejilla(ALTA, () => cercaLibre(...(this.firme || [j.x, j.y])));
  }
  actualizar(dt) {
    if (!juego.partida) return; if (this.sucio) this.repasar(); this.sujetar(); const a = this.bajoTecho(); if (a !== this.aqui) { this.aqui = a; for (const id of ids()) this.verTecho(id); }
    const j = this.e.jug, cerca = !this.e.lugar && !this.e.barca.on && !this.e.tren?.on; if (cerca !== this.cerca) { this.cerca = cerca; avisar('parcela', cerca); }
    for (const id of plantas()) { const P = O.parcela(id), alta = O.esAlta(id), anda = alta === !!this.arriba ? [j] : [], otros = this.e.equipo.lista.filter(o => !o.dentro && alta === !!(this.arriba && o.p.tarea === 'conmigo')); for (const p of this.hechas[id].puertas) { const lejos = o => Math.hypot(p.x + P.x - o.x / C, p.z + P.y - o.y / C), d = Math.min(99, ...anda.map(lejos), ...otros.map(lejos)), q = !this.modo && !this.e.lugar && d < 0.95 ? 1 : 0; if (Math.abs(q - p.a) < 0.002) continue; p.a += (q - p.a) * Math.min(1, dt * 9); p.m.rotation.y = p.giro + p.abre * p.a * 1.75; } }
  }
}
