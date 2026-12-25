// La barca de remos: se coge en un muelle, se lleva por el mar o el lago y se deja en otro muelle.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { AMARRES, medidaIsla } from '../datos/zonas.js';
import { fecha, juego, levantada, personaje } from '../nucleo/estado.js';
import { contar } from '../nucleo/amistad.js';
import { al } from '../nucleo/eventos.js';
import { dar } from '../nucleo/inventario.js';
import { suena } from '../nucleo/sonido.js';
import { azarCon, elegir } from '../nucleo/util.js';
import { G, material, Obra, U, X3, Z3 } from '../tres/obra.js';
import { barcaRemos, nenufar } from '../tres/zonas.js';
import { cromo, saltar } from './Huerta.js';
import { AGUA, conRejilla, libre } from './rutas.js';

const MAT = material({ hojas: true }), en = f => conRejilla(AGUA, f), MUELLE_DE = { lago: 'puente', playa: 'embarcadero', isla: 'embarcadero' };
export class Barca {
  constructor(escena) {
    this.e = escena; this.on = false; this.flota = []; this.g = new T.Group(); escena.fuera.add(this.g); this.quietas = {};
    for (const [id, a] of Object.entries(AMARRES)) { const m = this.quietas[id] = barcaRemos(); m.position.set(a.x - 24, -0.36, a.y - 21); m.rotation.y = id === 'isla' ? 0.3 : -0.25; this.g.add(m); }
    this.yo = barcaRemos(); this.yo.visible = false; this.g.add(this.yo); al('dia', () => { this.sucio = true; }); al('levantada', () => { this.sucio = true; });
    // Desde el muelle se sube; desde el agua, cerca del muelle, se baja
    this.bajar = Object.entries(AMARRES).map(([id, a]) => ({ id: `atracar_${id}`, amarre: id, accion: 'atracar', verbo: 'Atracar', nombre: 'Muelle', x: a.x * C, y: a.y * C, zona: [(a.x - 0.6) * C, (a.y - 0.6) * C, 1.2 * C, 1.2 * C], alto3: 0.8, alcance: 64 }));
    for (const [id, a] of Object.entries(AMARRES)) escena.interactivos.push({ id: `barca_${id}`, amarre: id, obraDe: MUELLE_DE[id], accion: 'barca', verbo: 'Remar', nombre: 'Barca', x: a.x * C, y: a.y * C, zona: [a.pie[0] * C - 16, a.pie[1] * C - 16, 32, 32], alto3: 0.7, caja: [a.x * C - 20, a.y * C - 36, 40, 72, 0.7] });
  }
  get usables() { return [...this.flota, ...this.bajar.filter(b => levantada(MUELLE_DE[b.amarre]))]; }
  cabe(x, y) { return en(() => libre(x, y)); }
  subir(id) {
    const a = AMARRES[id], j = this.e.jug; this.on = id; this.e.parar(); [j.x, j.y] = [a.x * C, a.y * C]; if (!this.cabe(j.x, j.y)) en(() => { for (let r = 8; r < 200; r += 8) for (let k = 0; k < 16; k++) { const x = a.x * C + Math.cos(k * 0.393) * r, y = a.y * C + Math.sin(k * 0.393) * r; if (libre(x, y)) { [j.x, j.y] = [x, y]; return; } } });
    this.quietas[id].visible = false; this.yo.visible = true; this.rema = 0; suena('chof'); this.sembrar(); this.e.encuadrar(this.e.cam.giro);
  }
  /** Deja la barca. Sin muelle, vuelve a donde se subió. */
  dejar(id = this.on) {
    if (!this.on) return; const a = AMARRES[id]; this.on = false; this.yo.visible = false; for (const q of Object.values(this.quietas)) q.visible = true; this.e.parar(); const p = personaje(); if (p) Object.assign(p, { x: a.pie[0] * C, y: a.pie[1] * C }); Object.assign(this.e.jug, { x: a.pie[0] * C, y: a.pie[1] * C });
  }
  atracar(id) { const antes = this.on; this.dejar(id); suena('chof'); this.e.mirar(id === 'playa' ? 'arriba' : 'abajo'); this.e.encuadrar(this.e.cam.giro); if (antes !== id && id === 'isla') contar('remar'); this.e.animales.reunir(); }
  /** Lo que flota hoy: nenúfares en el lago y cajas en el mar. */
  sembrar() {
    this.sucio = false; for (const o of this.flota) o.m.removeFromParent(); this.flota = []; const p = juego.partida; if (!p) return; const z = p.zonas; if (z.flota.dia !== p.dia) z.flota = { dia: p.dia, hechos: [] };
    const azar = azarCon(p.dia * 331 + 7), invierno = fecha().estacion.id === 'invierno'; this.geoN ??= nenufar().geometria(); this.geoC ??= caja().geometria();
    for (let i = 0; i < 9; i++) { const mar = i > 4; let x, y, bien = false; for (let v = 0; v < 60 && !bien; v++) { [x, y] = mar ? [2 + azar() * 32, 60 + azar() * 28] : [53 + azar() * 20, -21.4 + azar() * 13]; bien = this.cabe(x * C, y * C) && (!mar || medidaIsla(x, y) > 1.3) && !this.flota.some(o => Math.hypot(o.x / C - x, o.y / C - y) < 2.4); }
      if (!bien || z.flota.hechos.includes(i) || (!mar && invierno) || !levantada(mar ? 'embarcadero' : 'puente')) continue; const m = new T.Mesh(mar ? this.geoC : this.geoN, MAT); m.position.set(x - 24, -0.27, y - 21); m.castShadow = true; m.scale.setScalar(1.25); this.g.add(m); x *= C; y *= C; this.flota.push({ n: i, m, mar, accion: 'flota', verbo: mar ? 'Pescar la caja' : 'Coger', nombre: mar ? 'Caja que flota' : 'nenúfar', x, y, zona: [x - 12, y - 10, 24, 20], alto3: 0.6, alcance: 46 }); }
  }
  /** Recoge algo del agua. Devuelve [cosa, cantidad]. */
  coger(o) {
    if (!this.flota.includes(o)) return null; this.flota = this.flota.filter(q => q !== o); juego.partida.zonas.flota.hechos.push(o.n); o.m.removeFromParent(); const que = o.mar ? elegir([['coral', 2], ['perla', 1], ['vidrio', 3], ['madera', 6], ['caracola', 2], ['tesela', 1]]) : ['nenufar', 1]; dar(...que); suena('chof'); saltar(this.e, cromo(que[0], 0.7), X3(o.x), Z3(o.y)); return que;
  }
  actualizar(dt) {
    const t = U.tiempo.value, d = this.e.jug; if (!this.g.visible) return; if (this.sucio && !this.e.lugar) this.sembrar();
    Object.values(this.quietas).forEach((m, i) => { m.position.y = -0.36 + Math.sin(t * 1.3 + i) * 0.03; m.rotation.z = Math.sin(t * 1.1 + i * 2) * 0.03; }); this.flota.forEach((o, i) => { o.m.position.y = -0.27 + Math.sin(t * 1.6 + i) * 0.025; o.m.rotation.z = o.mar ? Math.sin(t * 1.4 + i) * 0.12 : 0; });
    for (const [id, m] of Object.entries(this.quietas)) m.visible = levantada(MUELLE_DE[id]) && this.on !== id; if (!this.on) return;
    const y = this.yo; y.position.set(X3(d.x), -0.34 + Math.sin(t * 1.7) * 0.03, Z3(d.y)); let g = d.ang - y.rotation.y; g = Math.atan2(Math.sin(g), Math.cos(g)); y.rotation.y += g * Math.min(1, dt * 3); y.rotation.z = Math.sin(t * 1.4) * 0.025 - g * 0.05;
    this.rema += d.andando ? dt * 4.6 : 0; const f = this.rema, v = d.andando ? 1 : 0.15; this.va = (this.va || 0) + (v - (this.va || 0)) * Math.min(1, dt * 4); for (const r of y.userData.remos) { const l = r.userData.l; r.rotation.y = l * Math.cos(f) * 0.5 * this.va; r.rotation.z = -l * (0.3 + Math.sin(f) * 0.16 * this.va); } if (d.andando && Math.floor(f / 6.283) !== this.golpe) { this.golpe = Math.floor(f / 6.283); suena('chof'); }
  }
}
/** Una caja de fruta que ha caído de algún barco. */
function caja() { const o = new Obra(); for (const y of [0.04, 0.17]) { for (const l of [-1, 1]) { o.pon(G.caja(0.56, 0.1, 0.04, 0.01), '#d3ae86', { y, z: l * 0.2 }); o.pon(G.caja(0.04, 0.1, 0.4, 0.01), '#c99b72', { x: l * 0.27, y }); } } o.pon(G.caja(0.54, 0.03, 0.4, 0), '#a97c5b', { y: 0.02 }, 0); o.pon(G.bola(10), '#6fb0c8', { x: -0.1, y: 0.18, s: 0.1 }); o.pon(G.bola(10), '#f4c25e', { x: 0.12, y: 0.17, z: 0.05, s: 0.08 }); return o; }
