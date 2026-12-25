// Las parcelas en el mundo: lo construido, sus choques, puertas que se abren, tejados que se apartan y muebles que se usan.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { ALTO_MURO, PARCELAS, MUROS, HUECOS } from '../datos/construir.js';
import { MUEBLES } from '../datos/muebles.js';
import { juego } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import * as O from '../nucleo/obras.js';
import { sube, tramo } from '../nucleo/casa.js';
import { X3, Z3, Obra, soltar } from '../tres/obra.js';
import { crearMueble, MADERA_MAT, TINTE } from '../tres/muebles.js';
import { modelar, cartelObra, cuerdas, haciaFuera, MAT_VETA, PISO } from '../tres/construccion.js';
import { ALTA, bloquear, cercaLibre, conRejilla, libre, PUEBLO } from './rutas.js';
import { parcelaEn } from './zonas.js';

const COLGADO = 1.5, IDS = Object.keys(PARCELAS), PLANTAS = IDS.flatMap(k => [k, `${k}+`]);
export const SUELO_ALTO = ALTO_MURO + PISO; // altura del suelo de arriba
export class Obras {
  constructor(escena) {
    this.e = escena; this.hechas = {}; this.usables = []; this.luces = []; this.aqui = undefined; this.arriba = null; // parcela en cuya planta alta está quien juega
    const o = new Obra(); for (const [id, P] of Object.entries(PARCELAS)) {
      const [cx, cy] = P.cartel, x = cx * C, y = cy * C; cartelObra(o, X3(x), Z3(y) - 0.1); bloquear(x - 14, y - 8, 28, 8, 1, PUEBLO); for (const k of [id, `${id}+`]) { const g = new T.Group(); g.position.set(P.x - 24, O.esAlta(k) ? ALTO_MURO : 0, P.y - 21); escena.fuera.add(g); this.hechas[k] = { g, puertas: [], piezas: [], humo: [] }; }
      escena.interactivos.push({ id: `obra_${id}`, parcela3: id, accion: 'obra', nombre: '', get verbo() { return O.vacia(O.obra(id)) ? 'Construir aquí' : 'Seguir construyendo'; }, x, y, zona: [x - 15, y - 10, 30, 10], alto3: 1.3 });
    }
    const m = o.malla(MAT_VETA); escena.fuera.add(m); for (const q of ['dia', 'mochila']) al(q, () => { this.sucio = true; });
  }
  origen(id) { const P = PARCELAS[id]; return [P.x * C, P.y * C]; }
  pintarTodo() { for (const id of IDS) this.pintar(id); }
  /** Vuelve a modelar una parcela, con sus dos plantas. choques: false mientras se construye, que es cuando nadie anda. */
  pintar(id, choques = true) {
    id = O.baja(id); const h = this.hechas[id], P = PARCELAS[id], o = juego.partida?.obras[id]; h.cuerda && soltar(h.cuerda); h.cuerda = null;
    if (!o || !Object.keys(o.suelo).length && !Object.keys(o.muro).length || this.modo === id) { const q = new Obra(); cuerdas(q, P.ancho, P.fondo); h.cuerda = q.malla(MAT_VETA, { da: false }); h.g.add(h.cuerda); }
    for (const k of [id, `${id}+`]) {
      const h = this.hechas[k], alta = O.esAlta(k), e = alta && o && O.escalera(id); if (h.modelo) soltar(h.modelo.g); h.modelo = null; h.puertas = []; h.humo = []; this.amueblar(k); if (!o) continue;
      h.modelo = modelar(O.obra(k), this.e.estacion, this.e.luz.propias, alta ? { alta, escalera: e ? { tramo: tramo(e), sube: sube(e), c: e.c } : null } : { encima: o.alta }); h.g.add(h.modelo.g); h.puertas = h.modelo.puertas; h.humo = h.modelo.humo.map(([x, y, z]) => [x + P.x - 24, y + h.g.position.y, z + P.y - 21]);
    }
    if (choques) this.chocar(id); this.verTecho(id);
  }
  // ---------- Muebles ----------
  amueblar(id) {
    const h = this.hechas[id], l = juego.partida ? O.obra(id).muebles : []; h.piezas = h.piezas.filter(p => l.includes(p.m) || void p.g.removeFromParent()); for (const m of l) { let p = h.piezas.find(p => p.m === m); if (!p) { p = { m }; h.piezas.push(p); } this.vestir(id, p); }
  }
  vestir(id, p) { const k = p.m.id + p.m.c; if (p.clave !== k) { p.g?.removeFromParent(); p.g = crearMueble(p.m.id, p.m.c); p.g.userData.pieza = p; p.clave = k; this.hechas[id].g.add(p.g); } this.situar(id, p); }
  situar(id, p) {
    const m = p.m, g = m.g || 0, [w, f] = O.medidas(m), pared = O.tipoMueble(m) === 'pared', x = m.x + w / 2, z = m.y + f / 2, q = 0.09, y = m.id === 'escalera' ? -0.015 : O.obra(id).suelo[`${m.x},${m.y}`] ? PISO : 0; p.g.rotation.y = g * Math.PI / 2;
    p.g.position.set(pared ? [x, m.x + q, x, m.x + w - q][g] : x, pared ? COLGADO : y, pared ? [m.y + q, z, m.y + f - q, z][g] : z);
  }
  tenir(p, t) { p.g.children[0].material = TINTE[t] || MADERA_MAT; }

  // ---------- Choques, cosas que se usan y luces ----------
  chocar(id) {
    const P = PARCELAS[id], [X, Y] = this.origen(id), o = juego.partida?.obras[id]; bloquear(X - 8, Y - 8, P.ancho * C + 16, P.fondo * C + 16, 0, PUEBLO); bloquear(X - 24, Y - 24, P.ancho * C + 48, P.fondo * C + 48, 1, ALTA); this.sucio = true; if (!o) return;
    // Arriba solo se pisa donde hay suelo, y no se puede caer nadie por el borde ni por el hueco de la escalera
    for (const k of Object.keys(o.alta.suelo)) { const [x, y] = O.partes(k); bloquear(X + x * C, Y + y * C, C, C, 0, ALTA); }
    for (const k of Object.keys(o.alta.suelo)) { const [x, y] = O.partes(k); for (const [dx, dy, a, b, w, h] of [[0, -1, 0, 0, C, 8], [0, 1, 0, C - 8, C, 8], [-1, 0, 0, 0, 8, C], [1, 0, C - 8, 0, 8, C]]) if (!o.alta.suelo[`${x + dx},${y + dy}`]) bloquear(X + x * C + a, Y + y * C + b, w, h, 1, ALTA); }
    const e = O.escalera(id); if (e) for (const [x, y] of tramo(e).slice(0, 2)) bloquear(X + x * C, Y + y * C, C, C, 1, ALTA); this.paredes(id, o, PUEBLO); this.paredes(id, o.alta, ALTA);
  }
  paredes(id, o, R) {
    const [X, Y] = this.origen(id);
    for (const [k, v] of Object.entries(o.muro)) { const [d, x, y] = O.partes(k); if (v.h && HUECOS[v.h].paso) continue; if (d === 'h') bloquear(X + x * C, Y + y * C - 8, C, 16, 1, R); else bloquear(X + x * C - 8, Y + y * C, 16, C, 1, R); }
    for (const [k, v] of Object.entries(o.muro)) if (v.h && HUECOS[v.h].paso) { const [d, x, y] = O.partes(k); if (d === 'h') bloquear(X + x * C + 8, Y + y * C - 8, 16, 16, 0, R); else bloquear(X + x * C - 8, Y + y * C + 8, 16, 16, 0, R); }
    for (const m of o.muebles) if (O.tipoMueble(m) === 'suelo') { const [w, f] = O.medidas(m); bloquear(X + m.x * C + 5, Y + m.y * C + 5, w * C - 10, f * C - 10, 1, R); }
  }
  repasar() {
    this.sucio = false; const mio = this; this.usables = []; this.luces = []; if (!juego.partida) return;
    for (const id of PLANTAS) {
      const [X, Y] = this.origen(O.baja(id)), o = O.obra(id), alto = O.esAlta(id) ? ALTO_MURO : 0, e = alto && O.escalera(id);
      if (e) { const l = tramo(e).slice(0, 2), x = X + Math.min(l[0][0], l[1][0]) * C, y = Y + Math.min(l[0][1], l[1][1]) * C, w = e.g % 2 ? 1 : 2; this.usables.push({ accion: 'escalera', verbo: 'Bajar', nombre: '', obra: O.baja(id), x: x + w * C / 2, y: y + (3 - w) * C / 2, zona: [x, y, w * C, (3 - w) * C], alto3: 1.05, get oculto() { return mio.aqui !== id; } }); }
      for (const m of o.muebles) { const d = MUEBLES[m.id], [w, f] = O.medidas(m), pared = O.tipoMueble(m) === 'pared'; if (d.luz) this.luces.push({ x: X3(X) + m.x + w / 2, y: 1.6 + alto, z: Z3(Y) + m.y + f / 2, fuerza: pared ? 0.45 : 0.8 }); if (d.accion && d.accion !== 'negocio') { const z = [X + m.x * C, Y + m.y * C, w * C, f * C]; this.usables.push({ accion: d.accion, verbo: d.verbo, nombre: '', obra: O.baja(id), x: z[0] + z[2] / 2, y: z[1] + z[3] / 2, zona: z, alto3: m.id === 'espejo' ? 1.7 : 1.05, get oculto() { return mio.aqui !== id; } }); } }
      for (const [k, v] of Object.entries(o.muro)) if (v.a === 'farol') { const [d, x, y] = O.partes(k), s = haciaFuera(o, k); this.luces.push({ x: X3(X) + x + (d === 'h' ? 0.5 : s * 0.4), y: 1.6 + alto, z: Z3(Y) + y + (d === 'h' ? s * 0.4 : 0.5), fuerza: 0.6 }); }
      if (o.hecha && !this.luces.some(l => l.y > alto && l.y < alto + 2 && parcelaEn((l.x + 24) * C, (l.z + 21) * C) === O.baja(id))) { const q = Object.keys(o.suelo).map(O.partes); if (q.length) this.luces.push({ x: X3(X) + q.reduce((n, c) => n + c[0], 0) / q.length + 0.5, y: 1.9 + alto, z: Z3(Y) + q.reduce((n, c) => n + c[1], 0) / q.length + 0.5, fuerza: 0.4 }); }
    } this.e.unirLuces();
  }
  /** Altura del suelo de madera o losa en un punto 3D. alta: para quien está en la planta de arriba. */
  pisada(x, z, alta) { if (!juego.partida) return 0; if (alta) return SUELO_ALTO; for (const id in PARCELAS) { const P = PARCELAS[id], a = Math.floor(x + 24 - P.x), b = Math.floor(z + 21 - P.y); if (a >= 0 && b >= 0 && a < P.ancho && b < P.fondo) return juego.partida.obras[id].suelo[`${a},${b}`] ? PISO : 0; } return 0; }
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
    if (!juego.partida) return; if (this.sucio) this.repasar(); this.sujetar(); const a = this.bajoTecho(); if (a !== this.aqui) { this.aqui = a; for (const id of IDS) this.verTecho(id); }
    const j = this.e.jug, cerca = !this.e.lugar && parcelaEn(j.x, j.y, 50); if (cerca !== this.cerca) { this.cerca = cerca; avisar('parcela', cerca); }
    for (const id of PLANTAS) { const P = O.parcela(id), alta = O.esAlta(id), anda = alta === !!this.arriba ? [j] : [], otros = this.e.equipo.lista.filter(o => !o.dentro && alta === !!(this.arriba && o.p.tarea === 'conmigo')); for (const p of this.hechas[id].puertas) { const lejos = o => Math.hypot(p.x + P.x - o.x / C, p.z + P.y - o.y / C), d = Math.min(99, ...anda.map(lejos), ...otros.map(lejos)), q = !this.modo && !this.e.lugar && d < 0.95 ? 1 : 0; if (Math.abs(q - p.a) < 0.002) continue; p.a += (q - p.a) * Math.min(1, dt * 9); p.m.rotation.y = p.giro + p.abre * p.a * 1.75; } }
  }
}
