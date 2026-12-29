// El tren en el mundo: la vía y las estaciones según se construyen, la marcha, las paradas y el viaje de quien juega.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { CAMINOS } from '../datos/mapa.js';
import { anden, enS, ESTACIONES_TREN, FIN_TRAMO1, LARGO, PUENTES_VIA, TALLER_TREN, VIA } from '../datos/tren.js';
import { DURA_AGUA } from '../datos/zonas.js';
import { enPausa, juego, levantada, personaje } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import { contar } from '../nucleo/amistad.js';
import { parte } from '../nucleo/pueblo.js';
import { suena } from '../nucleo/sonido.js';
import * as N from '../nucleo/tren.js';
import { Obra, soltar, X3, Z3 } from '../tres/obra.js';
import { ANDENES } from '../tres/terreno.js';
import * as M from '../tres/tren.js';
import { MAT_VETA } from '../tres/construccion.js';
import { bloquear, cercaLibre, conRejilla, libre, PUEBLO } from './rutas.js';
import { enRio } from './zonas.js';

const VMAX = 8, VIAJE = 10, ACEL = 2.6, PARADA = 9, HUECO = 0.22, mod = s => ((s % LARGO) + LARGO) % LARGO;
/** Cruces de la vía con los caminos: [x, y, s]. */
const CRUCES = CAMINOS.flatMap(k => { const l = []; for (let i = 1; i < k.puntos.length; i++) { const [a, b] = k.puntos[i - 1], [c, d] = k.puntos[i]; for (let j = 0; j < VIA.length; j++) { const [p, q] = VIA[j], [r, s] = VIA[(j + 1) % VIA.length], D = (c - a) * (s - q) - (d - b) * (r - p); if (Math.abs(D) < 1e-9) continue; const t = ((p - a) * (s - q) - (q - b) * (r - p)) / D, u = ((p - a) * (d - b) - (q - b) * (c - a)) / D; if (t >= 0 && t < 1 && u >= 0 && u < 1) l.push([a + (c - a) * t, b + (d - b) * t, (j + u) / VIA.length * LARGO]); } } return l; }).filter((q, i, l) => !ESTACIONES_TREN.some(E => Math.abs(q[2] - E.s) < 5) && l.findIndex(o => Math.abs(o[2] - q[2]) < 3) === i);

export class Tren {
  constructor(escena) {
    this.e = escena; this.g = new T.Group(); this.fijo = new T.Group(); this.convoy = new T.Group(); this.g.add(this.fijo, this.convoy); escena.fuera.add(this.g); this.coches = []; this.luces = []; this.on = null; this.s = 0; this.v = 0; this.dir = 1; this.espera = PARADA; this.en = 'pueblo'; this.gira = 0; this.trabado = 0; this.nubes = Array.from({ length: escena.motor.quieto ? 0 : 9 }, () => { const s = M.bocanada(); s.userData.t = 9; this.g.add(s); return s; });
    const { x, y } = TALLER_TREN, l = escena.interactivos; bloquear((x - 1.4) * C, (y - 0.6) * C, 2.8 * C, 22, 1, PUEBLO);
    l.push(this.taller = { id: 'taller_tren', accion: 'tallerTren', verbo: 'Construir', nombre: 'Taller del tren', x: x * C, y: y * C, zona: [(x - 1.4) * C, (y - 0.5) * C, 2.8 * C, 30], alto3: 2.5 });
    this.carteles = ESTACIONES_TREN.map(E => { const [a, b, w, h] = anden(E), cx = a + w / 2, cy = b + h / 2, i = { id: `tren_${E.id}`, estacion: E.id, accion: 'estacionTren', verbo: 'Mirar', nombre: E.nombre, x: cx * C, y: cy * C, zona: [(cx - (E.lado === 'sur' ? 2.2 : 0.5)) * C, (cy - (E.lado === 'sur' ? 0.3 : 2.2)) * C, (E.lado === 'sur' ? 4.4 : 1) * C, (E.lado === 'sur' ? 0.6 : 4.4) * C], alto3: 2.7, alcance: 22, pesa: 6, oculto: true }; l.push(i); return i; });
    const P = anden(ESTACIONES_TREN[0]); l.push(this.cajas = { id: 'cajas_tren', accion: 'cajasTren', verbo: 'Descargar', nombre: 'Cajas del tren', x: (P[0] + 1.5) * C, y: (P[1] + 0.85) * C, zona: [(P[0] + 0.9) * C, (P[1] + 0.5) * C, 1.2 * C, 0.8 * C], alto3: 1.2, oculto: true });
    this.puerta = { accion: 'subirTren', verbo: 'Subir al tren', get nombre() { return N.nombreTren(); }, x: 0, y: 0, zona: [0, 0, 0, 0], alto3: 2.2, alcance: 40, oculto: true }; this.salida = { accion: 'bajarTren', verbo: 'Bajar', nombre: '', x: 0, y: 0, zona: [0, 0, 0, 0], alto3: 2.5 }; this.pito = { accion: 'silbato', verbo: 'Tocar el silbato', nombre: '', x: 0, y: 0, zona: [0, 0, 0, 0], alto3: 2.5 };
    al('levantada', () => { this.sucio = true; }); al('aportado', id => { if (String(id).startsWith('tren')) this.sucio = true; }); al('dia', () => { this.sucio = true; }); al('tren', () => { this.sucio = true; });
  }
  get usables() { return this.on ? [this.v === 0 && this.en ? this.salida : this.pito] : [this.puerta]; }
  /** Cuánto hay que pasar del centro del andén para que el coche de viajeros quede delante. */
  get cuelga() { return this.coches[this.viajeros || 0]?.d || 0; }
  sEst(E) { return E.s + this.cuelga; }

  // ---------- Lo que se ve ----------
  pintar() {
    this.sucio = false; if (!this.e.estacion) return; const e = this.e.estacion, p = juego.partida, o = new Obra(), v1 = levantada('tren_via1'), v2 = levantada('tren_via2'), est = levantada('tren_estacion'); soltar(this.fijo); this.fijo = new T.Group(); this.g.add(this.fijo); ANDENES.clear(); this.luces = [];
    M.taller(o, e, N.hechasTren() / 9 + (p ? N.etapas().reduce((n, id) => n + (levantada(id) ? 0 : parte(id)), 0) / 18 : 0));
    if (v2) this.fijo.add(M.via(0, LARGO, e), M.puentes(e).malla(MAT_VETA)); else if (v1) this.fijo.add(M.via(-8, FIN_TRAMO1, e)); else if (est) this.fijo.add(M.via(-8, 9, e));
    if (!v1) M.estacas(o, est ? 12 : 2, FIN_TRAMO1); else if (levantada('tren_cabina') && !v2) for (let s = FIN_TRAMO1 + 5; s < LARGO - 8; s += 60) M.estacas(o, s, s + 14);
    for (const [x, y, s] of CRUCES) if (v2 || v1 && s < FIN_TRAMO1) M.pasoNivel(o, x, y, s, e);
    for (const E of ESTACIONES_TREN) { const abierta = N.abiertas().includes(E), i = this.carteles.find(c => c.estacion === E.id); i.oculto = !abierta; if (!abierta) continue; ANDENES.add(E.id); this.fijo.add(M.estacion(E, e, this.e.luz.lamparas)); const [a, b, w, h] = anden(E); for (const l of [-1, 1]) this.luces.push(E.lado === 'sur' ? { x: a + w / 2 - 24 + l * (w / 2 - 0.25), y: 2.4, z: b + h - 21.2, fuerza: 0.7 } : { x: a + w / 2 - 24, y: 2.4, z: b + h / 2 - 21 + l * (h / 2 - 0.25), fuerza: 0.7 }); }
    this.cajas.oculto = !(p && N.hayCarga()); if (!this.cajas.oculto) o.en({ x: X3(this.cajas.x), y: HUECO, z: Z3(this.cajas.y) }, () => { const c = M.cajas().malla(MAT_VETA); c.position.set(X3(this.cajas.x), HUECO, Z3(this.cajas.y)); this.fijo.add(c); });
    this.fijo.add(o.malla(MAT_VETA));
    // Los puentes de la vía también se pasan andando
    for (const [x, y, w, h] of PUENTES_VIA) for (let a = Math.floor(x * 2); a < (x + w) * 2; a++) for (let b = Math.floor(y * 2); b < (y + h) * 2; b++) { const X = (a + 0.5) / 2, Y = (b + 0.5) / 2; if (!enRio(X * C, Y * C, 2)) continue; let d = 9; for (const q of VIA) { const n = Math.hypot(q[0] - X, q[1] - Y); if (n < d) d = n; } bloquear(a * 16, b * 16, 16, 16, v2 && d < 1.05 ? 0 : 1, PUEBLO); }
    this.formar(); if (this.e.exteriores) this.e.unirLuces?.();
  }
  /** Pone la locomotora y los vagones que haya. */
  formar() {
    soltar(this.convoy, false); this.convoy = new T.Group(); this.g.add(this.convoy); this.coches = []; const p = juego.partida, fase = levantada('tren_cabina') ? 3 : levantada('tren_caldera') ? 2 : levantada('tren_chasis') ? 1 : 0; if (!p || !fase) { this.puerta.oculto = true; return; }
    const c = p.tren.color, lista = [M.locomotora(fase, c, N.nombreTren()), levantada('tren_mirador') && M.vagon('mirador', c), levantada('tren_vagon') && M.vagon('pasajeros', c), levantada('tren_carga') && M.vagon('carga', c)].filter(Boolean); let d = 0, antes = 0;
    lista.forEach((m, i) => { if (i) d += (antes + m.userData.largo) / 2; antes = m.userData.largo; this.coches.push({ m, d, x: 0, y: 0, a: 0 }); this.convoy.add(m); }); this.viajeros = lista.length > 1 && (levantada('tren_mirador') || levantada('tren_vagon')) ? 1 : 0; this.faro ??= { x: 0, y: 1.7, z: 0, fuerza: 0.9 }; if (fase > 2) this.luces.push(this.faro);
    if (fase < 3) { this.s = 0; this.v = 0; } else if (this.v === 0 && this.en) { const E = ESTACIONES_TREN.find(q => q.id === this.en); this.s = this.sEst(E); } this.poner();
  }
  /** Coloca cada coche en su sitio de la vía. */
  poner() { for (const k of this.coches) { const s = this.s - k.d, [a, b] = enS(s + 0.9), [c, d] = enS(s - 0.9); k.x = (a + c) / 2; k.y = (b + d) / 2; k.a = Math.atan2(a - c, b - d); k.m.position.set(k.x - 24, 0, k.y - 21); k.m.rotation.y = k.a; const u = k.m.userData; for (const r of u.ruedas) r.rotation.z = -this.gira / r.userData.s; u.bielas?.forEach((b, i) => { const g = this.gira / 0.36 + i * 1.57; b.position.y = M.ALTO_RAIL + 0.36 + Math.cos(g) * 0.17; b.position.z = -0.52 + Math.sin(g) * 0.17; }); } const f = this.coches[0]; if (f && this.faro) { this.faro.x = f.x - 24 + Math.sin(f.a) * 2; this.faro.z = f.y - 21 + Math.cos(f.a) * 2; } }

  // ---------- La marcha ----------
  /** Lo que falta hasta una estación en el sentido de la marcha. */
  hasta(E) { const q = this.sEst(E); return N.vueltaEntera() ? mod(q - this.s) : (q - this.s) * this.dir; }
  /** Elige la parada que toca. */
  siguiente() {
    const l = N.abiertas(); if (l.length < 2) return null; if (this.on?.destino) { const E = l.find(q => q.id === this.on.destino); if (!N.vueltaEntera()) this.dir = this.sEst(E) >= this.s ? 1 : -1; else this.dir = 1; return E; }
    if (N.vueltaEntera()) { this.dir = 1; return l.filter(E => E.id !== this.en).sort((a, b) => this.hasta(a) - this.hasta(b))[0]; }
    let q = l.filter(E => E.id !== this.en && this.hasta(E) > 0.01).sort((a, b) => this.hasta(a) - this.hasta(b)); if (!q.length) { this.dir *= -1; q = l.filter(E => E.id !== this.en && this.hasta(E) > 0.01).sort((a, b) => this.hasta(a) - this.hasta(b)); } return q[0] || null;
  }
  /** ¿Hay alguien en la vía, un poco por delante? */
  delante() {
    const k = this.coches, cabeza = this.dir > 0 ? this.s + 1.75 : this.s - k.at(-1).d - 1.6, j = this.e.jug, frena = 2.2 + this.v * this.v / (2 * ACEL * 2.2), gente = this.on ? [] : [j]; for (const v of [...this.e.vecinos.lista, ...this.e.equipo.lista]) if (!v.oculto && !v.dentro) gente.push(v);
    for (const g of gente) { const x = g.x / C, y = g.y / C, [a, b] = enS(cabeza); if (Math.hypot(a - x, b - y) > frena + 2) continue; for (let d = 0; d < frena; d += 0.5) { const [p, q] = enS(cabeza + this.dir * d); if (Math.hypot(p - x, q - y) < 0.85) return { g, d }; } } return null;
  }
  actualizar(dt) {
    if (this.sucio && !this.e.lugar && this.e.turno()) this.pintar(); const t = this.e.tiempo; if (!this.coches.length) return; for (const n of this.nubes) if (n.visible) { const u = n.userData; u.t += dt; const q = u.t / 2.4; if (q >= 1) { n.visible = false; continue; } n.position.x += u.x * dt; n.position.z += u.z * dt; n.position.y += dt * (0.9 - q * 0.4); n.scale.setScalar(0.35 + q * 1.5); n.material.opacity = 0.62 * Math.sin(Math.min(1, q * 5) * 1.57) * (1 - q); }
    const loco = this.coches[0], cerca = Math.hypot(loco.x - 24 - this.e.pos.x, loco.y - 21 - this.e.pos.z), anda = N.rueda(); if (levantada('tren_caldera') && cerca < 45) { this.humo = (this.humo || 0) + dt * (this.v > 0.2 ? 1 + this.v * 0.35 : 0.7); if (this.humo > 1) { this.humo = 0; const n = this.nubes.find(q => !q.visible); if (n) { n.visible = true; n.userData.t = 0; n.userData.x = 0.25; n.userData.z = -0.1; n.position.set(loco.x - 24 + Math.sin(loco.a) * 1.2, 2.3, loco.y - 21 + Math.cos(loco.a) * 1.2); } } }
    if (!anda || enPausa()) { this.apartar(); return; }
    if (this.v === 0 && this.espera > 0) { this.espera -= dt; if (this.espera <= 0) { this.meta = this.siguiente(); if (!this.meta) this.espera = PARADA; else { this.en = null; if (cerca < 30) suena('silbato'); } } }
    else if (this.meta) {
      const falta = this.hasta(this.meta), tope = this.on ? VIAJE : VMAX; let v = Math.min(tope, Math.sqrt(2 * ACEL * Math.max(0, falta)) + 0.12); const a = this.delante();
      if (a) { v = Math.min(v, Math.sqrt(2 * ACEL * 1.6 * Math.max(0, a.d - 1.1))); this.trabado += dt; if (!this.avisado) { this.avisado = true; suena('silbato'); } if (this.trabado > 2.4 && a.g === this.e.jug && this.v < 0.4) this.empujar(); if (this.trabado > 6 && a.g !== this.e.jug) v = 1.2; } else { this.trabado = 0; this.avisado = false; }
      this.v = v > this.v ? Math.min(v, this.v + ACEL * dt) : Math.max(v, this.v - ACEL * 3 * dt); const paso = Math.min(this.v * dt, Math.max(0, falta)); this.s += paso * this.dir; if (N.vueltaEntera()) this.s = mod(this.s); this.gira += paso * this.dir;
      const golpe = Math.floor(this.gira / 0.75); if (golpe !== this.golpe) { this.golpe = golpe; if (cerca < 16) suena('tren'); }
      if (falta - paso < 0.02 || falta > LARGO - 0.5) { this.v = 0; this.en = this.meta.id; this.s = this.sEst(this.meta); this.espera = PARADA; this.meta = null; if (cerca < 24) suena('frena'); this.llega(); }
    }
    this.poner(); this.apartar(); this.puertas(t);
  }
  /** Dónde se sube y se baja: junto al coche de viajeros, si el tren está parado. */
  puertas() {
    const parado = this.v === 0 && this.en && !this.on, i = this.puerta; i.oculto = !parado; for (const c of this.carteles) if (ANDENES.has(c.estacion)) c.oculto = !!parado && c.estacion === this.en; if (parado) { const E = ESTACIONES_TREN.find(q => q.id === this.en), k = this.coches[this.viajeros], s = E.lado === 'sur' ? [0, 1] : E.lado === 'este' ? [1, 0] : [-1, 0]; i.x = k.x * C; i.y = k.y * C; const w = E.lado === 'sur' ? 3 : 1.2, h = E.lado === 'sur' ? 1.2 : 3; i.zona = [(k.x + s[0] * 0.4 - w / 2) * C, (k.y + s[1] * 0.4 - h / 2) * C, w * C, h * C]; i.caja = [(k.x - (E.lado === 'sur' ? 1.4 : 0.6)) * C, (k.y - (E.lado === 'sur' ? 0.6 : 1.4)) * C, (E.lado === 'sur' ? 2.8 : 1.2) * C, (E.lado === 'sur' ? 1.2 : 2.8) * C, 2.4]; }
  }
  /** El tren es macizo: quien se cruza se queda a un lado. */
  apartar() {
    if (this.on || this.e.lugar || !juego.partida || this.e.montado || this.e.obras.modo) return; const j = this.e.jug, x = j.x / C, y = j.y / C; for (const k of this.coches) { const dx = x - k.x, dy = y - k.y, s = Math.sin(k.a), c = Math.cos(k.a), l = dx * s + dy * c, n = dx * c - dy * s; if (Math.abs(l) > 1.75 || Math.abs(n) > 0.78) continue; const q = (n < 0 ? -1 : 1) * 0.8 - n, X = j.x + c * q * C, Y = j.y - s * q * C; if (libre(X, Y)) { j.x = X; j.y = Y; } else [j.x, j.y] = cercaLibre(X, Y); }
  }
  empujar() { const j = this.e.jug, [a, b] = enS(this.s), k = this.coches[0]; const n = [Math.cos(k.a), -Math.sin(k.a)], q = ((j.x / C - a) * n[0] + (j.y / C - b) * n[1]) < 0 ? -1 : 1; [j.x, j.y] = cercaLibre(j.x + n[0] * q * 1.3 * C, j.y + n[1] * q * 1.3 * C); this.e.parar(); this.trabado = 0; avisar('trenAparta'); }

  // ---------- El viaje ----------
  /** Trae el tren a una estación: aparece a lo lejos y llega enseguida. */
  llamar(id) {
    const E = ESTACIONES_TREN.find(q => q.id === id); if (this.en === id && this.v === 0) { this.espera = PARADA * 2; return true; } const v2 = N.vueltaEntera(), lejos = 24, meta = this.sEst(E); if (v2) { this.dir = 1; if (mod(meta - this.s) > lejos) this.s = mod(meta - lejos); } else { this.dir = meta - 0 > lejos + 6 ? 1 : -1; const d = (meta - this.s) * this.dir; if (d > lejos || d < 0) this.s = Math.min(FIN_TRAMO1 - 2, Math.max(this.dir > 0 ? 6 : meta, meta - this.dir * lejos)); }
    this.en = null; this.espera = 0; this.v = 5; this.meta = E; this.poner(); suena('silbato'); return false;
  }
  subir(destino = null) { this.on = { destino, desde: this.en }; this.e.parar(); this.e.teclas.clear(); this.puerta.oculto = true; this.espera = 1.2; this.mueve = 0; this.sentar(); suena('poner'); this.e.montado = p => this.montar(p); }
  /** Quien juega va donde vaya su asiento. */
  sentar() { const k = this.coches[this.viajeros], j = this.e.jug, d = this.viajeros ? 0.12 : -0.98; j.x = (k.x + Math.sin(k.a) * d) * C; j.y = (k.y + Math.cos(k.a) * d) * C; j.ang = k.a + (this.dir < 0 ? Math.PI : 0); }
  montar(p) { if (!this.on) return false; const j = this.e.jug; p.x = X3(j.x); p.z = Z3(j.y); p.alto = (this.viajeros ? 0.66 : 0.8) + (this.v > 0.5 ? Math.abs(Math.sin(this.gira * 2.1)) * 0.018 : 0); p.anda = 0; p.giro = j.ang; return true; }
  /** Lo que hace el mundo mientras se viaja, en vez de andar. */
  viajar(dt, quiere) {
    this.sentar(); if (!this.e.montado) this.e.montado = p => this.montar(p); const parado = this.v === 0 && this.en; this.mueve = quiere && parado ? this.mueve + dt : 0; const E = parado && ESTACIONES_TREN.find(q => q.id === this.en); if (E) this.salida.nombre = E.corto; const j = this.e.jug; for (const i of [this.salida, this.pito]) { i.x = j.x; i.y = j.y; i.zona = [j.x - 8, j.y - 8, 16, 16]; }
    this.e.foco = this.usables[0]; if (this.mueve > 0.35) this.bajar();
  }
  llega() { const o = this.on; if (!o) return; if (this.en !== o.desde) avisar('trenLlega', this.en); if (o.destino === this.en) this.bajar(); }
  /** Se baja en la estación donde esté parado; si no lo está, en la que toque. */
  bajar(id = this.en || this.meta?.id || 'pueblo') {
    if (!this.on) return; const o = this.on, E = ESTACIONES_TREN.find(q => q.id === id), [a, b, w, h] = anden(E), j = this.e.jug; this.on = null; this.e.montado = null; [j.x, j.y] = conRejilla(PUEBLO, () => cercaLibre((a + w / 2) * C, (b + h / 2) * C)); const p = personaje(); if (p) Object.assign(p, { x: j.x, y: j.y }); this.e.mirar({ sur: 'abajo', este: 'derecha', oeste: 'izquierda' }[E.lado]); this.e.parar(); this.e.animales.reunir(); this.espera = Math.max(this.espera, PARADA);
    if (id !== o.desde) { const t = juego.partida.tren; t.viajes++; if (!t.estaciones.includes(id)) { t.estaciones.push(id); contar('estacionTren'); } this.e.fresco = DURA_AGUA; contar('viajarTren'); avisar('trenBaja', id); }
  }
  /** Se baja sin ruido: por ejemplo, al viajar desde el mapa. */
  dejar() { if (!this.on) return; const E = ESTACIONES_TREN.find(q => q.id === (this.en || this.on.desde)) || ESTACIONES_TREN[0], [a, b, w, h] = anden(E), j = this.e.jug; this.on = null; this.e.montado = null; [j.x, j.y] = [(a + w / 2) * C, (b + h / 2) * C]; const p = personaje(); if (p) Object.assign(p, { x: j.x, y: j.y }); }
  /** Llegar sin ver el camino. */
  saltar(id) { const E = ESTACIONES_TREN.find(q => q.id === id); this.dir = 1; this.s = this.sEst(E); this.v = 0; this.en = id; this.meta = null; this.espera = PARADA; this.poner(); this.bajar(id); }
  empezar() { this.on = null; this.v = 0; this.meta = null; this.dir = 1; this.espera = PARADA; this.en = 'pueblo'; this.pintar(); }
}
