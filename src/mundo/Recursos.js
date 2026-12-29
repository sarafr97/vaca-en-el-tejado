// Recolectar materiales: árboles que se talan y vuelven a crecer, rocas, arcilla y vetas que se pican.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { EDIFICIOS } from '../datos/mapa.js';
import { PARCELAS, TALA, VETAS, DIAS_ARBOL } from '../datos/construir.js';
import { juego } from '../nucleo/estado.js';
import { dar, talento } from '../nucleo/inventario.js';
import { al, avisar } from '../nucleo/eventos.js';
import { suena } from '../nucleo/sonido.js';
import { azarCon, elegir } from '../nucleo/util.js';
import { senal } from '../arte/senales.js';
import { X3, Z3 } from '../tres/obra.js';
import { altura } from '../tres/terreno.js';
import { MAT_VETA, tocon, veta } from '../tres/construccion.js';
import { ALCORNOQUES, LAVANDA, TRIGAL, ZONAS } from '../datos/zonas.js';
import { VETAS_CUEVA } from '../datos/cueva.js';
import { IX, IY } from './Interior.js';
import { cromo, saltar } from './Huerta.js';
import { despejado, enCalle, enCaminoViejo as enCamino, enGranja, enHuerta, enPlaza, parcelaEn } from './zonas.js';
import { estorba } from '../nucleo/solares.js';
import { DECORADO } from '../datos/objetos.js';
import { alcanzables, bloquear, PUEBLO } from './rutas.js';

const RITMO = 0.5, IMPACTO = 0.68, clave = (x, y) => `${Math.round(x)},${Math.round(y)}`, TALABLE = ['roble', 'pino', 'abeto'], MATAS = ['cipres', 'frutal', 'arbusto', 'olivo', 'sauce', 'palmera', 'almendro'], M = new T.Matrix4(), M2 = new T.Matrix4(), COPA = { sauce: 1.2, almendro: 1, palmera: 0.9, olivo: 1.1, frutal: 1 }, EJE = new T.Vector3();
export class Recursos {
  constructor(escena) {
    this.e = escena; this.cosas = []; this.tocones = new T.Group(); this.vetas = new T.Group(); escena.fuera.add(this.tocones, this.vetas); this.faena = null;
    for (const c of escena.cosas) if (TALABLE.includes(c.tipo)) { const x = (c.x + 24) * C, y = (c.z + 21) * C; c.clave = clave(x, y); this.cosas.push({ clave: c.clave, tipo: 'arbol', accion: 'faena', verbo: 'Talar', nombre: c.tipo, x, y, zona: [x - 9, y - 12, 18, 12], alto3: 1.5, caja: [x - 14, y - 20, 28, 24, 2.1], alcance: 26, pesa: 9 }); }
    // Lo que no se tala, pero se quita si se construye encima.
    this.matas = []; for (const c of escena.cosas) if (MATAS.includes(c.tipo)) { const a = c.x + 24, b = c.z + 21; c.clave = `m${clave(a * C, b * C)}`; this.matas.push({ clave: c.clave, tipo: 'mata', nombre: c.tipo, x: a * C, y: b * C }); }
    this.sembrarVetas(); this.sembrarZonas(); this.sembrarComarca(); this.sembrarNorte(); al('dia', () => { this.pendiente = true; });
  }
  /** Sitios fijos para las rocas: siempre los mismos, lejos de caminos y edificios. */
  sembrarVetas() {
    const azar = azarCon(4021), llega = alcanzables(24 * C, 25 * C), puestos = []; let n = 0;
    for (const [tipo, V] of Object.entries(VETAS)) if (V.zonas) for (let k = 0; k < V.n; k++) {
      let x, y, bien = false; for (let i = 0; i < 90 && !bien; i++) { const z = elegir(V.zonas, azar); x = (z[0] + azar() * z[2]) * C; y = (z[1] + azar() * z[3]) * C; bien = llega(x, y) && !enCamino(x, y, 26) && !enPlaza(x, y, 30) && !enHuerta(x, y, 40) && !enGranja(x, y, 30) && !parcelaEn(x, y, 40) && !EDIFICIOS.some(b => Math.abs(x / C - b.x) < b.ancho / 2 + 0.6 && y / C < b.y && y / C > b.y - 11) && !this.e.interactivos.some(o => Math.hypot(o.x - x, o.y - y) < 74) && !puestos.some(([a, b]) => Math.hypot(a - x, b - y) < 80); }
      const giro = azar() * 6.28; if (!bien) continue; puestos.push([x, y]); this.cosas.push({ clave: clave(x, y), n: n++, giro, tipo, accion: 'faena', verbo: tipo === 'arcilla' ? 'Sacar arcilla' : 'Picar', nombre: tipo === 'arcilla' ? '' : V.nombre.toLowerCase(), x, y, zona: [x - 16, y - 10, 32, 14], alto3: 0.85, caja: [x - 18, y - 14, 36, 26, 0.75], alcance: 28, pesa: 7 }); this.choque(this.cosas.at(-1), 1);
    }
  }
  /** Otro reparto para el bosque hondo y la playa, y las vetas fijas de la cueva. */
  sembrarZonas() {
    const azar = azarCon(907), llega = [alcanzables(64 * C, 22.4 * C), alcanzables(20 * C, 48 * C)], puestos = [];
    for (const [tipo, n, z, i] of [['piedra', 6, [61, 3, 19, 39], 0], ['hierro', 5, [61, 3, 19, 39], 0], ['cuarzo', 5, [61, 3, 19, 39], 0], ['arcilla', 3, [36, 46, 6, 7], 1], ['piedra', 3, [2, 46, 38, 7], 1]]) for (let k = 0; k < n; k++) for (let v = 0; v < 90; v++) {
      const x = (z[0] + azar() * z[2]) * C, y = (z[1] + azar() * z[3]) * C; if (!llega[i](x, y) || enCamino(x, y, 26) || this.e.interactivos.some(o => Math.hypot(o.x - x, o.y - y) < 80) || puestos.some(([a, b]) => Math.hypot(a - x, b - y) < 90)) continue; puestos.push([x, y]); this.roca(tipo, x, y, azar() * 6.28); break;
    }
    // Las de fuera del pueblo, con otro azar
    const otro = azarCon(1733); for (const [tipo, n, id] of [['piedra', 4, 'molino'], ['arcilla', 2, 'molino'], ['cuarzo', 2, 'molino'], ['piedra', 4, 'puente'], ['hierro', 3, 'puente'], ['cuarzo', 3, 'puente'], ['arcilla', 3, 'puente'], ['piedra', 5, 'olivar'], ['hierro', 3, 'olivar'], ['arcilla', 2, 'olivar'], ['piedra', 1, 'embarcadero'], ['cuarzo', 1, 'embarcadero']]) {
      const q = ZONAS[id], va = this.vaA ??= {}; va[id] ??= alcanzables(q.desde[0] * C, q.desde[1] * C); const z = q.caja; for (let k = 0; k < n; k++) for (let v = 0; v < 90; v++) { const a = z[0] + otro() * z[2], b = z[1] + otro() * z[3], x = a * C, y = b * C; if (!va[id](x, y) || enCamino(x, y, 26) || this.e.zonas.ocupa(a, b, 0.6) || [LAVANDA, TRIGAL].some(t => a > t.x - 1 && a < t.x + t.ancho + 1 && b > t.y - 1 && b < t.y + t.alto + 1) || this.e.interactivos.some(o => Math.hypot(o.x - x, o.y - y) < 80) || puestos.some(([c, d]) => Math.hypot(c - x, d - y) < 90)) continue; puestos.push([x, y]); this.roca(tipo, x, y, otro() * 6.28); break; }
    }
    for (const [tipo, a, b] of VETAS_CUEVA) this.roca(tipo, IX + a * C, IY + b * C, 3.14 + a, 'cueva');
  }
  /** Lo de la sierra, la dehesa, las salinas y el viñedo, con azar propio: así no se mueve ni una de las rocas de siempre. */
  sembrarComarca() {
    const azar = azarCon(5209), va = {}, puestos = this.cosas.filter(o => o.tipo !== 'arbol' && !o.lugar).map(o => [o.x, o.y]);
    for (const [tipo, n, id, z] of [['marmol', 11, 'sierra'], ['pizarra', 11, 'sierra'], ['piedra', 5, 'sierra'], ['hierro', 5, 'sierra'], ['cuarzo', 4, 'sierra'], ['arena', 12, 'salinas'], ['arcilla', 3, 'salinas'], ['cana', 9, 'vinedo', [-26, 48.8, 24, 2.6]], ['cana', 3, 'vinedo'], ['arcilla', 3, 'vinedo'], ['piedra', 5, 'dehesa'], ['arcilla', 3, 'dehesa'], ['hierro', 2, 'dehesa'], ['arena', 4, 'playa', [3, 47, 38, 6]]]) {
      const q = z || ZONAS[id].caja, d = id === 'playa' ? [20, 48] : ZONAS[id].desde; va[id] ??= alcanzables(d[0] * C, d[1] * C);
      for (let k = 0; k < n; k++) for (let v = 0; v < 90; v++) { const a = q[0] + azar() * q[2], b = q[1] + azar() * q[3], x = a * C, y = b * C; if (!va[id](x, y) || enCamino(x, y, tipo === 'cana' ? 8 : 22) || parcelaEn(x, y, 40) || this.e.zonas.ocupa(a, b, 0.7) || this.e.interactivos.some(o => Math.hypot(o.x - x, o.y - y) < (tipo === 'cana' ? 58 : 70)) || puestos.some(([c, d]) => Math.hypot(c - x, d - y) < (tipo === 'cana' ? 58 : 76))) continue; puestos.push([x, y]); this.roca(tipo, x, y, azar() * 6.28); break; }
    }
    for (const [x, y] of ALCORNOQUES) this.roca('corcho', x * C, y * C, 3.14 + azar() * 6);
    this.cosas = this.cosas.filter(o => { if (o.tipo === 'arbol' || o.lugar || !enCalle(o.x, o.y, 22) && !despejado(o.x, o.y, 14)) return true; this.choque(o, 0); return false; }); // las que caían en el camino de Valdetoldos
  }
  /** Lo del almendral, las termas y la mina: el carbón, sobre todo. */
  sembrarNorte() {
    PUEBLO.viejo = null; const azar = azarCon(6007), puestos = this.cosas.filter(o => o.tipo !== 'arbol' && !o.lugar).map(o => [o.x, o.y]), llega = alcanzables(ZONAS.mina.desde[0] * C, ZONAS.mina.desde[1] * C);
    for (const [tipo, n, id] of [['carbon', 13, 'mina'], ['hierro', 5, 'mina'], ['piedra', 6, 'mina'], ['pizarra', 3, 'mina'], ['piedra', 5, 'termas'], ['cuarzo', 5, 'termas'], ['hierro', 3, 'termas'], ['arcilla', 3, 'termas'], ['piedra', 5, 'almendral'], ['arcilla', 3, 'almendral'], ['hierro', 3, 'almendral']]) {
      const q = ZONAS[id].caja; for (let k = 0; k < n; k++) for (let v = 0; v < 120; v++) { const a = q[0] + 1 + azar() * (q[2] - 2), b = q[1] + 1 + azar() * (q[3] - 2), x = a * C, y = b * C; if (!llega(x, y) || despejado(x, y, 26) || this.e.zonas.ocupa(a, b, 0.7) || this.e.interactivos.some(o => Math.hypot(o.x - x, o.y - y) < 80) || puestos.some(([c, d]) => Math.hypot(c - x, d - y) < 84)) continue; puestos.push([x, y]); this.roca(tipo, x, y, azar() * 6.28); break; }
    }
  }
  roca(tipo, x, y, giro, lugar = null) { const o = { clave: clave(x, y), n: this.cosas.length, giro, tipo, lugar, accion: 'faena', verbo: VETAS[tipo].verbo || (tipo === 'arcilla' ? 'Sacar arcilla' : 'Picar'), nombre: tipo === 'arcilla' || VETAS[tipo].verbo ? '' : VETAS[tipo].nombre.toLowerCase(), x, y, zona: [x - 16, y - 10, 32, 14], alto3: 0.85, caja: [x - 18, y - 14, 36, 26, 0.75], alcance: 28, pesa: 7 }; this.cosas.push(o); this.choque(o, 1); }
  choque(o, v) { bloquear(o.x - 16, o.y - 10, 32, 14, v, o.lugar ? this.e.cueva.rejilla : PUEBLO); }
  get usables() { const l = this.e.lugar || null; if (!this.vivas || this.vivasDe !== l) { this.vivasDe = l; this.vivas = this.cosas.filter(o => !o.oculto && (o.lugar || null) === l); } return this.vivas; }
  dias(o) { const d = juego.partida?.recursos[o.clave]; return d == null ? null : juego.partida.dia - d; }
  /** Pone cada cosa como toca hoy: entera, brotando o recogida. */
  /** Quita de en medio lo que tapa una obra suelta, y lo devuelve a su sitio cuando deja de estorbar. id: solo lo de alrededor de esa obra. */
  tapar(id) {
    if (!this.arboles) return; const P = id && PARCELAS[id], cerca = o => !P || o.x > (P.x - 2) * C && o.x < (P.x + P.ancho + 2) * C && o.y > (P.y - 2) * C && o.y < (P.y + P.fondo + 2) * C; let cambia = false;
    for (const o of [...this.cosas, ...this.matas]) {
      if (o.lugar || o.tipo === 'corcho' || !cerca(o)) continue; const tapa = !!juego.partida && estorba(o.x / C, o.y / C, o.tipo === 'arbol' ? 1.2 : COPA[o.nombre] ?? 0.6); if (tapa === !!o.tapado) continue; o.tapado = tapa; cambia = true;
      if (o.tipo === 'arbol' || o.tipo === 'mata') { this.bloquearTronco(o, tapa ? 0 : 1); if (o.tipo === 'mata') this.situar(o, tapa ? 0 : 1); } else if (tapa) this.choque(o, 0);
    }
    if (cambia) this.pendiente = true; this.encoger(); return cambia;
  }
  /** Mientras se construye por libre, los árboles de alrededor se ven pequeños para que no tapen. Al acabar, pintar() los deja como estaban. */
  encoger() {
    const id = this.e.obras?.modo?.replace('+', ''), P = id && PARCELAS[id]; if (!P?.libre || !this.arboles) return;
    for (const o of [...this.cosas, ...this.matas]) if ((o.tipo === 'arbol' && !o.oculto || o.tipo === 'mata' && o.nombre !== 'arbusto') && !o.tapado && !o.lugar && o.x > (P.x - 3) * C && o.x < (P.x + P.ancho + 3) * C && o.y > (P.y - 1) * C && o.y < (P.y + P.fondo + 6) * C) this.situar(o, 0.3);
  }
  bloquearTronco(o, v) { const [w, h] = DECORADO[o.nombre].choque; if (w) bloquear(o.x - w / 2, o.y - h, w, h, v, PUEBLO); }
  pintar() {
    this.pendiente = false; this.vivas = null; this.tocones.clear(); this.vetas.clear(); this.e.cueva.vetas.clear(); this.arboles = this.e.modelos[1].userData.arboles; this.geoT ??= tocon().geometria(); const p = juego.partida, e = this.e.estacion; if (this.nevado !== !!e.nieve) { this.nevado = !!e.nieve; Object.values(this.geoV || {}).forEach(g => g.dispose()); this.geoV = {}; } /* las rocas son las mismas de un día para otro */ this.tapar(); this.pendiente = false; for (const o of this.matas) this.situar(o, o.tapado ? 0 : 1);
    for (const o of this.cosas) {
      const d = this.dias(o), vuelve = o.tipo === 'arbol' ? DIAS_ARBOL.entero : VETAS[o.tipo].dias; if (d != null && d >= vuelve) delete p.recursos[o.clave]; const falta = d != null && d < vuelve; o.oculto = falta || !!o.tapado; if (o.tapado) { if (o.tipo === 'arbol') this.situar(o, 0); else this.choque(o, 0); continue; }
      if (o.tipo === 'arbol') { this.situar(o, !falta ? 1 : d >= DIAS_ARBOL.brote ? 0.38 : 0); if (falta && d < DIAS_ARBOL.brote) this.ponerTocon(o); }
      else { this.choque(o, falta && !VETAS[o.tipo].fijo ? 0 : 1); if (!falta) { const k = o.tipo + o.n % 3, m = new T.Mesh(this.geoV[k] ??= veta(o.tipo, o.n % 3, e).geometria(), MAT_VETA); m.position.set(X3(o.x), o.lugar ? 0 : altura(X3(o.x), Z3(o.y)) - 0.02, Z3(o.y) - (o.tipo === 'corcho' ? 0 : 0.1)); m.rotation.y = (o.giro - 3.14) * 0.25; m.scale.setScalar(1.1); m.castShadow = m.receiveShadow = true; (o.lugar ? this.e.cueva.vetas : this.vetas).add(m); o.m = m; } }
    }
    this.encoger();
  }
  ponerTocon(o) { const m = new T.Mesh(this.geoT, MAT_VETA); m.position.set(X3(o.x), 0, Z3(o.y)); m.castShadow = m.receiveShadow = true; this.tocones.add(m); }
  situar(o, s, giro = 0, ax = 1, az = 0) {
    const a = this.arboles?.get(o.clave); if (!a) return; M.copy(a.base); const x = M.elements[12], y = M.elements[13], z = M.elements[14]; if (giro) { M.setPosition(0, 0, 0).premultiply(M2.makeRotationAxis(EJE.set(ax, 0, az), giro)).setPosition(x, y, z); }
    if (s !== 1) M.scale(EJE.setScalar(Math.max(s, 0.0001))); a.m.setMatrixAt(a.i, M); a.m.instanceMatrix.needsUpdate = true;
  }

  // ---------- La faena: con una pulsación se da un golpe tras otro hasta acabar ----------
  empezar(o) {
    if (this.faena?.o === o || o.oculto) return; const n = juego.partida.herramientas, arbol = o.tipo === 'arbol', V = arbol ? TALA : VETAS[o.tipo], j = this.e.jug;
    this.faena = { o, V, arbol, t: 0, quedan: o.quedan ?? Math.max(2, V.golpes - (n > 1 ? 2 : 0)), x: j.x, y: j.y }; this.e.yo.empuna(arbol ? 'hacha' : V.como || 'pico', n);
  }
  dejar() { if (!this.faena) return; this.faena = null; this.e.yo?.empuna(null); if (this.e.yo) this.e.yo.golpe = 0; }
  actualizar(dt, parado) {
    if (this.pendiente && !this.e.lugar && this.e.turno()) this.pintar(); const f = this.faena; if (!f) return; const j = this.e.jug, o = f.o; if (Math.hypot(j.x - f.x, j.y - f.y) > 5 || (this.e.lugar || null) !== (o.lugar || null) || !juego.partida) { this.dejar(); return; } if (parado) return;
    const antes = f.t; f.t += dt / RITMO; this.e.yo.golpe = f.t % 1; this.e.mirarHacia(o.x - j.x, o.y - 6 - j.y || 0.01); if (antes < IMPACTO && f.t >= IMPACTO && f.quedan > 0) this.golpe(f); if (f.t >= 1) { f.t -= 1; if (f.quedan <= 0) this.dejar(); }
  }
  /** Un golpe de quien está en f.x, f.y. Con el último devuelve lo que ha salido. */
  golpe(f) {
    const o = f.o, V = f.V, e = this.e, x = X3(o.x), z = Z3(o.y) - 0.1, ax = -(o.y - f.y), az = o.x - f.x, L = Math.hypot(ax, az) || 1; o.quedan = --f.quedan; suena(f.arbol ? 'talar' : V.suena || (o.tipo === 'arcilla' ? 'masa' : 'picar'));
    this.motas(x - az / L * 0.2, f.arbol ? 0.75 : 0.45, z + ax / L * 0.2, f.arbol ? 'astilla' : V.salta || (o.tipo === 'arcilla' ? 'tierra' : 'esquirla'), 7);
    if (f.quedan > 0) { if (f.arbol) e.efecto(0.3, q => this.situar(o, 1, Math.sin(q * 9) * (1 - q) * 0.05, -ax / L, -az / L)); else { const m = o.m; e.efecto(0.22, q => { const s = 1.1 * (1 - Math.sin(q * Math.PI) * 0.09); m.scale.set(2.2 - s, s, 2.2 - s); }); } return null; }
    // Se acabó: cae el árbol o se deshace la roca
    delete o.quedan; o.oculto = true; this.vivas = null; juego.partida.recursos[o.clave] = juego.partida.dia; const da = f.arbol ? 'madera' : o.tipo, n = f.V.da + (f.V.justo ? 0 : (juego.partida.herramientas > 1 ? 1 : 0) + (talento('artesania') ? 1 : 0));
    const premio = (X, Z, espera) => { for (let i = 0; i < Math.min(n, 4); i++) e.efecto(0.01, () => {}, () => saltar(e, cromo(da, 0.6), X + (i - (Math.min(n, 4) - 1) / 2) * 0.5, Z, 0.35), espera + i * 0.07); };
    dar(da, n); avisar('material', { id: da, n });
    if (f.arbol) { // cae hacia el lado contrario a quien tala
      const ux = o.x - f.x, uy = o.y - f.y, l = Math.hypot(ux, uy) || 1, gx = uy / l, gz = -ux / l; suena('cruje');
      e.efecto(0.85, q => this.situar(o, 1, 1.5 * q ** 2.4, gx, gz), () => { suena('cae'); for (let i = 0; i < 4; i++) this.motas(x + ux / l * (0.8 + i * 0.7), 0.4, z + uy / l * (0.8 + i * 0.7), 'hojita', 6); premio(x + ux / l * 1.4, z + uy / l * 1.4, 0); this.ponerTocon(o); e.efecto(0.3, q => this.situar(o, 1 - q, 1.5, gx, gz), () => this.situar(o, 0)); });
    } else { suena(V.como ? 'cae' : 'rompe'); const m = o.m; this.motas(x, 0.3, z, V.salta || (o.tipo === 'arcilla' ? 'tierra' : 'esquirla'), 16); if (!V.fijo) this.choque(o, 0); e.efecto(0.2, q => m.scale.setScalar(1.1 * (1 - q)), () => m.removeFromParent()); premio(x, z, 0.05); }
    return { id: da, n };
  }
  /** Lo recoge sin dibujarlo: lo que se da por hecho al dormir. */
  recoger(o) {
    if (o.oculto) return null; const arbol = o.tipo === 'arbol', V = arbol ? TALA : VETAS[o.tipo], id = arbol ? 'madera' : o.tipo, n = V.da + (juego.partida.herramientas > 1 ? 1 : 0) + (talento('artesania') ? 1 : 0);
    delete o.quedan; o.oculto = true; this.vivas = null; this.pendiente = true; juego.partida.recursos[o.clave] = juego.partida.dia; dar(id, n); avisar('material', { id, n }); return { id, n };
  }
  motas(x, y, z, tipo, n) { const e = this.e; for (let i = 0; i < n; i++) { const m = senal(tipo), a = Math.random() * 6.3, r = 0.35 + Math.random() * 0.6, h = 0.3 + Math.random() * 0.5; e.senales.add(m); e.efecto(0.4 + Math.random() * 0.25, q => { m.position.set(x + Math.cos(a) * r * q, Math.max(0.05, y + h * Math.sin(q * 2.6) - q * q * y), z + Math.sin(a) * r * q); m.material.opacity = 1 - q ** 3; m.material.rotation = a + q * 6; }, () => m.removeFromParent()); } }
}
