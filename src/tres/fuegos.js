// Fuegos artificiales: un cohete que sube y una figura de chispas que se abre, cae un poco y se apaga.
import * as T from '../../lib/three.module.min.js';
const N = 190, tv = new T.Vector3(), lerp = (a, b, t) => a + (b - a) * t;
const corazon = t => [Math.sin(t) ** 3, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) / 16 + 0.1];
const porLados = (P, t) => { const q = t * P.length, i = Math.floor(q) % P.length, a = P[i], b = P[(i + 1) % P.length]; return [lerp(a[0], b[0], q % 1), lerp(a[1], b[1], q % 1)]; };
const ESTRELLA = Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, r = i % 2 ? 0.42 : 1; return [Math.sin(a) * r, Math.cos(a) * r]; });
// Cada forma da, para la chispa i, su sitio final respecto al centro (radio 1). Las planas miran a quien juega.
const FORMAS = {
  bola: i => { const y = 1 - 2 * (i + 0.5) / N, q = Math.sqrt(1 - y * y), a = i * 2.39996, r = i % 5 ? 1 : 0.55; return [Math.cos(a) * q * r, y * r, Math.sin(a) * q * r]; },
  palmera: i => { const a = (i % 14) / 14 * 6.283, t = Math.floor(i / 14) / 13; return [Math.cos(a) * t * 1.05, Math.sin(t * 2.5) * 0.75 - t * 0.35, Math.sin(a) * t * 1.05]; },
  anillo: i => { const a = i / N * 6.283 * 2, r = i % 2 ? 1 : 0.5; return [Math.cos(a) * r, Math.sin(a) * r * 0.92, Math.sin(a) * r * 0.35]; }, estrella: i => [...porLados(ESTRELLA, i / N), 0], corazon: i => [...corazon(i / N * 6.283), 0],
  gato: i => { if (i < 96) { const a = i / 96 * 6.283; return [Math.cos(a) * 0.8, Math.sin(a) * 0.68 - 0.1, 0]; } if (i < 136) { const l = i % 2 ? 1 : -1, t = (i - 96) / 40, P = [[0.28, 0.54], [0.62, 1.05], [0.76, 0.26]], q = t * 2, k = Math.floor(q); return [l * lerp(P[k][0], P[k + 1][0], q % 1), lerp(P[k][1], P[k + 1][1], q % 1), 0]; } if (i < 156) { const l = i % 2 ? 1 : -1, a = i; return [l * 0.3 + Math.cos(a) * 0.07, 0.06 + Math.sin(a) * 0.1, 0]; } if (i < 162) return [(i - 158.5) * 0.02, -0.14, 0]; const l = i % 2 ? 1 : -1, r = (i - 162) >> 1, t = (r % 7) / 6, f = r >> 3; return [l * (0.45 + t * 0.6), -0.16 + (f % 2 ? -0.12 - t * 0.06 : t * 0.06), 0]; },
};
export class Fuegos {
  constructor(padre) {
    this.g = new T.Group(); padre.add(this.g); this.l = []; const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), d = x.createRadialGradient(16, 16, 0, 16, 16, 16); d.addColorStop(0, '#fff'); d.addColorStop(0.35, 'rgba(255,255,255,.85)'); d.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = d; x.fillRect(0, 0, 32, 32); this.mapa = new T.CanvasTexture(c); }
  /** Lanza uno desde "de" hasta "a" (puntos 3D). giro: hacia dónde miran las figuras planas. */
  lanzar(forma, color, de, a, giro, { radio = 2.7, alEstallar, alSubir } = {}) {
    const f = FORMAS[forma] || FORMAS.bola, g = new T.BufferGeometry(), p = new Float32Array(N * 3), k = new Float32Array(N * 3), C = new T.Color(color), claro = new T.Color('#fff6dc'), t = new T.Color(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(k, 3)); for (let i = 0; i < N; i++) { t.copy(C).lerp(claro, i % 6 ? Math.random() * 0.12 : 0.7).toArray(k, i * 3); }
    const m = new T.Points(g, new T.PointsMaterial({ size: 0.52, toneMapped: false, map: this.mapa, vertexColors: true, transparent: true, depthWrite: false, fog: false })); m.frustumCulled = false; this.g.add(m); const fin = Array.from({ length: N }, (_, i) => new T.Vector3(...f(i)).applyAxisAngle(tv.set(0, 1, 0), giro).multiplyScalar(radio * (0.97 + Math.random() * 0.06)));
    alSubir?.(); this.l.push({ m, p, fin, de: new T.Vector3(...de), a: new T.Vector3(...a), t: 0, sube: 0.85, alEstallar });
  }
  tic(dt) {
    this.l = this.l.filter(o => {
      o.t += dt; const q = o.t / o.sube, { p, m } = o; if (q < 1) { const e = 1 - (1 - q) ** 2; for (let i = 0; i < N; i++) { const c = Math.max(0, e - (i / N) * 0.16); p[i * 3] = lerp(o.de.x, o.a.x, c) + Math.sin(i * 9) * 0.03; p[i * 3 + 1] = lerp(o.de.y, o.a.y, c); p[i * 3 + 2] = lerp(o.de.z, o.a.z, c); } m.material.opacity = 0.5; }
      else { if (o.alEstallar) { o.alEstallar(); o.alEstallar = null; } const v = (o.t - o.sube) / 2.5; if (v >= 1) { m.removeFromParent(); m.geometry.dispose(); m.material.dispose(); return false; } const e = 1 - (1 - Math.min(1, v * 1.7)) ** 3; for (let i = 0; i < N; i++) { const f = o.fin[i]; p[i * 3] = o.a.x + f.x * e; p[i * 3 + 1] = o.a.y + f.y * e - v * v * 1.5; p[i * 3 + 2] = o.a.z + f.z * e; } m.material.opacity = v < 0.55 ? 1 : (1 - (v - 0.55) / 0.45) * (0.6 + 0.4 * Math.sin(o.t * 40)); m.material.size = 0.52 * (1 - v * 0.5); }
      m.geometry.attributes.position.needsUpdate = true; return true;
    });
  }
  quitar() { for (const o of this.l) { o.m.geometry.dispose(); o.m.material.dispose(); } this.g.removeFromParent(); this.mapa.dispose(); this.l = []; }
}
