// El tiempo en el mundo: lluvia con sus gotas y charcos, nevada, y huellas en la nieve que se van borrando.
import * as T from '../../lib/three.module.min.js';
import { juego, enPausa } from '../nucleo/estado.js';
import { tiempoAhora } from '../nucleo/clima.js';
import { suena } from '../nucleo/sonido.js';
import { pisada } from '../tres/terreno.js';

const GOTAS = 520, ONDAS = 60, COPOS = 420, HUELLAS = 260, DURA = 34, t3 = new T.Object3D(), az = (a, b) => a + Math.random() * (b - a);
const vuelta = (v, c, l) => { const d = ((v - c + l / 2) % l + l) % l; return c - l / 2 + d; };
export class Tiempo {
  constructor(escena) {
    this.e = escena; this.ahora = { lluvia: 0, nieve: 0, nubes: 0 }; const g = this.g = new T.Group(), quieto = this.quieto = escena.motor.quieto; escena.fuera.add(g);
    const pon = (geo, mat, n) => { const m = new T.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.visible = false; m.count = 0; g.add(m); return m; };
    this.gotas = pon(new T.CylinderGeometry(0.007, 0.007, 0.42, 3), this.mGota = new T.MeshBasicMaterial({ color: '#dff1f8', transparent: true, opacity: 0.5, depthWrite: false }), GOTAS);
    this.ondas = pon(new T.RingGeometry(0.075, 0.1, 14).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#f4fcff', transparent: true, opacity: 0.55, depthWrite: false }), ONDAS); this.copos = pon(new T.IcosahedronGeometry(0.03, 1), new T.MeshBasicMaterial({ color: '#ffffff' }), COPOS);
    this.P = Array.from({ length: GOTAS }, () => ({ x: az(-13, 13), y: az(0, 9), z: az(-13, 13), v: az(0.85, 1.2), f: az(0, 9) })); this.O = Array.from({ length: ONDAS }, () => ({ t: Math.random(), x: 0, z: 0 }));
    // Huellas: dos óvalos en el suelo. Cada una guarda cuándo se hizo y se va aclarando
    const geo = new T.CircleGeometry(0.092, 12).scale(0.72, 1.25, 1).rotateX(-Math.PI / 2), nace = this.nace = new T.InstancedBufferAttribute(new Float32Array(HUELLAS).fill(-999), 1); geo.setAttribute('nace', nace); this.u = { value: 0 };
    const m = new T.MeshBasicMaterial({ color: '#86a0b8', transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); m.onBeforeCompile = s => { s.uniforms.uT = this.u; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float nace; uniform float uT; varying float vA;').replace('#include <begin_vertex>', `#include <begin_vertex>\nvA = 0.8 * clamp(1.0 - (uT - nace) / ${DURA}.0, 0.0, 1.0);`); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vA;').replace('vec4( diffuse, opacity )', 'vec4( diffuse, opacity * vA )'); };
    this.huellas = pon(geo, m, HUELLAS); this.huellas.count = HUELLAS; this.i = 0; this.pasos = new WeakMap(); this.son = 0; if (quieto) this.P.forEach(p => { p.v = 0.5; });
  }
  /** Deja huella si quien anda ha avanzado un paso. ancho: separación de los pies; s: tamaño. */
  paso(o, x, z, ang, ancho, s, largo) {
    let q = this.pasos.get(o); if (!q) { this.pasos.set(o, q = { x, z, l: 1 }); return; } const d = Math.hypot(x - q.x, z - q.z); if (d < largo) return; q.x = x; q.z = z; q.l *= -1; if (d > 1.6) return; const X = x + Math.cos(ang) * ancho * q.l, Z = z - Math.sin(ang) * ancho * q.l;
    t3.position.set(X, Math.max(0, pisada(X, Z)) + 0.045, Z); t3.rotation.set(0, ang, 0); t3.scale.setScalar(s); t3.updateMatrix(); this.huellas.setMatrixAt(this.i, t3.matrix); this.nace.setX(this.i, this.u.value); this.huellas.instanceMatrix.needsUpdate = this.nace.needsUpdate = true; this.i = (this.i + 1) % HUELLAS;
  }
  actualizar(dt) {
    const e = this.e, a = this.ahora = juego.partida ? tiempoAhora() : { lluvia: 0, nieve: 0, nubes: 0 }; if (e.lugar || !juego.partida) return; const { x, z } = e.pos, n = [0.45, 0.7, 1][e.motor.nivel];
    this.gotas.visible = this.ondas.visible = a.lluvia > 0.02; this.copos.visible = a.nieve > 0.02; this.u.value += dt * (1 + a.nieve);
    if (a.lluvia > 0.02) {
      const N = this.gotas.count = Math.round(GOTAS * n * Math.min(1, a.lluvia * 1.1)); t3.rotation.set(0, 0, 0.09); t3.scale.setScalar(1); this.mGota.opacity = 0.42 + 0.26 * (1 - (e.noche || 0));
      for (let i = 0; i < N; i++) { const p = this.P[i]; p.y -= dt * 15 * p.v; if (p.y < 0) p.y += 9; t3.position.set(vuelta(p.x + p.y * 0.09, x, 26), p.y, vuelta(p.z, z, 26)); t3.updateMatrix(); this.gotas.setMatrixAt(i, t3.matrix); } this.gotas.instanceMatrix.needsUpdate = true;
      this.ondas.count = Math.round(ONDAS * n * a.lluvia); t3.rotation.set(0, 0, 0); this.O.forEach((o, i) => { if ((o.t += dt * 2.1) > 1) { o.t %= 1; o.x = x + az(-8, 8); o.z = z + az(-7, 7); o.y = Math.max(0, pisada(o.x, o.z)) + 0.03; } t3.position.set(o.x, o.y || 0.03, o.z); t3.scale.setScalar(Math.sin(o.t * Math.PI) * 1.5 + 0.01); t3.updateMatrix(); this.ondas.setMatrixAt(i, t3.matrix); }); this.ondas.instanceMatrix.needsUpdate = true;
      if (!enPausa() && (this.son -= dt) < 0) { this.son = 0.34; suena('llueve'); }
    }
    if (a.nieve > 0.02) { const N = this.copos.count = Math.round(COPOS * n * a.nieve), t = e.tiempo, cam = e.motor.camara.position; t3.rotation.set(0, 0, 0); for (let i = 0; i < N; i++) { const p = this.P[i]; p.y -= dt * 1.15 * p.v; if (p.y < 0) p.y += 9; t3.position.set(vuelta(p.x + Math.sin(t * 0.7 + p.f) * 0.7, x, 26), p.y, vuelta(p.z + Math.cos(t * 0.5 + p.f) * 0.5, z, 26)); t3.scale.setScalar((0.7 + (i % 5) * 0.16) * Math.min(1, t3.position.distanceTo(cam) / 11)); t3.updateMatrix(); this.copos.setMatrixAt(i, t3.matrix); } this.copos.instanceMatrix.needsUpdate = true; }
    const nieva = !!e.estacion.nieve; this.huellas.visible = nieva; if (!nieva || enPausa()) return;
    if (e.jug.andando) this.paso(e.yo, x, z, e.jug.ang, 0.09, 1, e.correr ? 0.5 : 0.36);
    for (const o of e.vecinos.aqui) if (!o.oculto && o.andando) this.paso(o, o.cuerpo.x, o.cuerpo.z, o.ang, 0.09 * o.V.escala, o.V.escala, 0.34);
    for (const o of [...e.animales.mascotas, ...e.gatos.lista]) if (!o.oculto && o.bicho.anda > 0.25) this.paso(o, o.bicho.x, o.bicho.z, o.ang, 0.06, 0.5, 0.2);
  }
}
