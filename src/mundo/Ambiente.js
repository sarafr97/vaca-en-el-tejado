// Vida del paisaje: humo en las chimeneas, patos en el río, gorriones que salen volando y sus sonidos.
import * as T from '../../lib/three.module.min.js';
import { G, Obra, material } from '../tres/obra.js';
import { CAUCE } from '../tres/terreno.js';
import { EDIFICIOS, MUELLE } from '../datos/mapa.js';
import { suena } from '../nucleo/sonido.js';
const azar = (a, b) => a + Math.random() * (b - a);

function pato() {
  const o = new Obra(), B = '#fffaf0'; o.pon(G.bola(16), B, { y: 0.1, sx: 0.17, sy: 0.13, sz: 0.27 }, 0.3); o.pon(new T.ConeGeometry(0.08, 0.2, 8), B, { y: 0.2, z: -0.27, rx: -0.9 }); for (const l of [-1, 1]) o.pon(G.bola(12), '#ece0cf', { x: l * 0.14, y: 0.13, z: -0.02, sx: 0.045, sy: 0.08, sz: 0.18 });
  const c = new Obra(), g = new T.Group(); c.pon(G.capsula(0.05, 0.16), B, { y: 0.04, rx: 0.12 }); c.pon(G.bola(14), B, { y: 0.17, z: 0.03, s: 0.095 }, 0); c.pon(G.bola(10), '#f0a03f', { y: 0.15, z: 0.14, sx: 0.045, sy: 0.02, sz: 0.07 }, 0); for (const l of [-1, 1]) c.pon(G.bola(6), '#3d2f3d', { x: l * 0.07, y: 0.2, z: 0.08, s: 0.014 }, 0);
  const cab = c.malla(material()); cab.position.set(0, 0.24, 0.18); g.add(o.malla(material()), cab); g.userData.cab = cab; return g; // de noche mete la cabeza bajo el ala
}
function gorrion() {
  const g = new T.Group(), o = new Obra(), m = material({ hojas: true }); o.pon(G.bola(12), (x, y) => (y < -0.2 ? '#f3e0c8' : '#b98a66'), { y: 0.09, sx: 0.055, sy: 0.055, sz: 0.085 }, 0); o.pon(G.bola(12), '#a9764f', { y: 0.16, z: 0.06, s: 0.045 }, 0); o.pon(new T.ConeGeometry(0.014, 0.04, 6), '#f0b03f', { y: 0.155, z: 0.115, rx: Math.PI / 2 }, 0); o.pon(G.caja(0.03, 0.01, 0.1, 0), '#8f6040', { y: 0.1, z: -0.11, rx: 0.3 }, 0); for (const l of [-1, 1]) { o.pon(G.bola(6), '#3d2f3d', { x: l * 0.036, y: 0.17, z: 0.085, s: 0.008 }, 0); o.pon(G.tubo(0.004, 0.004, 0.05, 4), '#c98a4d', { x: l * 0.02, y: 0.025 }, 0); } g.add(o.malla(m));
  g.userData.alas = [-1, 1].map(l => { const a = new Obra(); a.pon(G.bola(10), '#8f6040', { x: l * 0.07, sx: 0.075, sy: 0.008, sz: 0.05 }, 0); const w = a.malla(m); w.position.set(l * 0.035, 0.11, 0); g.add(w); return w; }); return g;
}
const CON_HUMO = EDIFICIOS.map((_, i) => i).filter(i => !EDIFICIOS[i].lejos);
export class Ambiente {
  constructor(escena) {
    this.e = escena; this.quieto = escena.motor.quieto; const g = this.grupo = new T.Group(); escena.fuera.add(g);
    this.patos = [[0.4, 1, 1], [0.43, -1, 0.72], [0.62, 1, 0.95]].map(([t, l, s], i) => { const p = { t, l, i, m: pato() }; p.cab = p.m.userData.cab; p.m.scale.setScalar(s); g.add(p.m); return p; });
    this.pajaros = [[22, 26.6], [27.6, 18], [14, 25], [30, 28.6], [9, 18.4], [36, 24.4]].map(([x, y], i) => { const p = { x: x - 24, z: y - 21, f: i * 2, vuela: 0, m: gorrion() }; g.add(p.m); return p; });
    const l = document.createElement('canvas'); l.width = l.height = 64; const c = l.getContext('2d'), d = c.createRadialGradient(32, 32, 0, 32, 32, 32); d.addColorStop(0, 'rgba(255,252,246,.85)'); d.addColorStop(1, 'rgba(255,252,246,0)'); c.fillStyle = d; c.fillRect(0, 0, 64, 64);
    const mapa = new T.CanvasTexture(l); this.humo = this.quieto ? [] : Array.from({ length: (CON_HUMO.length + 3) * 7 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: mapa, transparent: true, depthWrite: false, opacity: 0 })); g.add(s); return { casa: Math.floor(i / 7), t: (i % 7) / 7, s }; }); this.canto = 4;
  }
  actualizar(dt) {
    const t = this.e.tiempo, noche = this.e.noche || 0, id = this.e.estacion.id, j = this.e.pos, frio = id === 'invierno' || id === 'otono' || noche > 0.3;
    for (const h of this.humo) { const q = h.casa < CON_HUMO.length ? this.e.casas[CON_HUMO[h.casa]]?.userData.chimenea : Object.values(this.e.obras.hechas)[h.casa - CON_HUMO.length]?.humo[0]; h.s.visible = !!q; if (!q) continue; h.t = (h.t + dt * 0.16) % 1; h.s.position.set(q[0] + Math.sin(h.t * 5 + t * 0.4) * 0.14 + h.t * 0.5, q[1] + h.t * 1.7, q[2]); h.s.scale.setScalar(0.35 + h.t * 0.9); h.s.material.opacity = Math.sin(h.t * Math.PI) * (frio ? 0.7 : 0.4); h.s.material.color.copy(this.e.aire.bajo).lerp(BLANCO, 0.55 * (1 - noche * 0.8)); }
    const duerme = noche > 0.75; for (const p of this.patos) { p.t += duerme ? 0 : dt * 0.0035 * p.l; p.cab.rotation.y += ((duerme ? 2.6 : 0) - p.cab.rotation.y) * Math.min(1, dt * 2); p.cab.position.y += ((duerme ? 0.16 : 0.24) - p.cab.position.y) * Math.min(1, dt * 2); if (p.t > 0.7 || p.t < 0.32) p.l *= -1; const f = p.t * (CAUCE.length - 1), i = Math.floor(f), q = f - i, A = CAUCE[i], B = CAUCE[i + 1], x = A[0] + (B[0] - A[0]) * q + Math.sin(t * 0.3 + p.i * 2) * 0.7, z = A[1] + (B[1] - A[1]) * q, muelle = Math.abs(z + 21 - MUELLE.y) < 1.4 && x + 24 < MUELLE.x + 2.3; p.m.position.set(muelle ? MUELLE.x - 21.4 : x, -0.31 + Math.sin(t * 2 + p.i) * 0.015, z); p.m.rotation.y = Math.atan2((B[0] - A[0]) * p.l, (B[1] - A[1]) * p.l) + Math.cos(t * 0.3 + p.i * 2) * 0.5; }
    for (const p of this.pajaros) {
      const m = p.m, a = p.vuela ? Math.sin(t * 34) * 1.1 : 0; m.visible = p.vuela ? p.vuela < 4 : noche < 0.5; m.userData.alas.forEach((w, i) => { w.rotation.z = p.vuela ? (i ? a : -a) : i ? -1.25 : 1.25; });
      if (p.vuela) { p.vuela += dt; const v = p.vuela; m.position.set(p.x + p.dx * v * 3.6, v * 2.6, p.z + p.dz * v * 3.6); m.rotation.y = Math.atan2(p.dx, p.dz); if (v > 22 && Math.hypot(j.x - p.x, j.z - p.z) > 9) p.vuela = 0; continue; }
      m.position.set(p.x, Math.max(0, Math.sin(t * 1.7 + p.f) - 0.86) * 0.7, p.z); m.rotation.set(Math.sin(t * 2.3 + p.f) > 0.75 ? 0.45 : 0, Math.floor(t * 0.4 + p.f) * 1.9, 0, 'YXZ'); const d = Math.hypot(j.x - p.x, j.z - p.z); if (d < 1.9 && !this.quieto) { p.vuela = 0.01; p.dx = (p.x - j.x) / (d || 1); p.dz = (p.z - j.z) / (d || 1); }
    }
    if ((this.canto -= dt) < 0) { this.canto = noche > 0.6 ? azar(1.6, 4) : azar(4, 11); if (noche > 0.6 ? id !== 'invierno' : noche < 0.3) suena(noche > 0.6 ? 'grillo' : 'pajaro'); }
  }
}
const BLANCO = new T.Color('#ffffff');
