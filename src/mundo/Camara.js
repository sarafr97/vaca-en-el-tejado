// La cámara: sigue a quien juega, gira al arrastrar, se acerca con la rueda y encuadra la sala al decorar.
import * as T from '../../lib/three.module.min.js';
import { limitar } from '../nucleo/util.js';
import { U } from '../tres/obra.js';
import { altura } from '../tres/terreno.js';

export const ZOOM = { min: 0.6, max: 3, calle: 2.8 }, LEJOS = 15;
const inclina = d => limitar(0.2 + (d - 5.4) / (LEJOS - 5.4) * 0.42, 0.2, 0.78);
export class Camara {
  constructor(motor) { this.m = motor; this.c = motor.camara; this.giro = 0; this.extra = 0; this.d = 15; this.inc = 0.6; this.foco = new T.Vector3(); this.rayo = new T.Raycaster(); this.p = new T.Vector3(); this.plano = new T.Plane(); }
  /** Coloca la cámara de golpe sobre un punto. */
  saltar(x, z, giro = this.giro) { this.foco.set(x, 0.8, z); this.giro = giro; this.ya = true; }
  girar(dx, dy) { this.giro -= dx; this.extra = limitar(this.extra + dy, -0.6, 0.7); }
  /** panel: alto que tapa el panel de abajo; lado: ancho que tapa cuando va a la derecha (móvil tumbado). */
  actualizar(dt, { x, z, alto = 0, zoom = 1, sala = null, panel = 0, lado = 0, titulo = false, tiempo = 0, claro = false, obra = null, cueva = false, vista = null }) {
    const tapa = lado ? 0 : panel, aspecto = this.c.aspect * (1 - lado / innerWidth);
    const estrecho = innerWidth < innerHeight ? 1.25 : 1; let d = LEJOS / zoom * estrecho, inc = inclina(d / estrecho) + this.extra, fx = x, fz = z, fy = (d < 8 ? 1.15 : 0.8) + alto, giro = this.giro;
    if (titulo) { giro = this.m.quieto ? 0.25 : Math.sin(tiempo * 0.05) * 0.8; d = 24 * estrecho; inc = 0.36; fx = 0; fz = 0.5; fy = 1; this.ya = true; }
    if (sala) { const { ancho, fondo } = sala; inc = Math.max(inc + 0.12, 0.5); d = Math.min(d, (ancho + 5.5) * estrecho); fx = x + (sala.x + ancho / 2 - x) * 0.45; fz = z + (sala.z + fondo / 2 - z) * 0.35;
      if (panel) { inc = 0.98; giro = this.giro = 0; const vis = Math.max(0.3, 1 - tapa / innerHeight), t = Math.tan(this.c.fov * Math.PI / 360) * 2; d = Math.max((fondo * Math.sin(inc) + 2.75 * Math.cos(inc) + 1.4) / (t * vis), (ancho + 1.6) / (t * aspecto)) + fondo * 0.3; fx = sala.x + ancho / 2; fz = sala.z + fondo / 2 - 0.55; fy = 0.4; } }
    if (cueva) { inc = Math.max(inc + 0.14, 0.55); d = Math.min(d, 17 * estrecho); }
    if (vista) { giro = vista.giro || 0; d = (vista.d || 15) * estrecho; inc = vista.inc ?? 0.52; fx = vista.x; fz = vista.z; fy = vista.y ?? 1; }
    if (obra) { giro = this.giro; inc = limitar(0.92 + this.extra, 0.35, 1.3); const vis = Math.max(0.3, 1 - tapa / innerHeight), t = Math.tan(this.c.fov * Math.PI / 360) * 2, r = Math.hypot(obra.ancho, obra.fondo); d = Math.max((r * Math.sin(inc) + 2.6) / (t * vis), (r + 1.4) / (t * aspecto)) / (obra.zoom || 1) * (obra.lejos || 1); fx = obra.x; fz = obra.z; fy = 0.6 + (obra.y || 0); }
    inc = limitar(inc, 0.07, 1.3); const k = this.ya ? 1 : 1 - Math.exp(-dt * 5), f = this.foco; this.ya = false; this.d += (d - this.d) * k; this.inc += (inc - this.inc) * k; f.x += (fx - f.x) * k; f.y += (fy - f.y) * k; f.z += (fz - f.z) * k; this.real = giro;
    const h = Math.cos(this.inc) * this.d, c = this.c; c.position.set(f.x + Math.sin(giro) * h, f.y + Math.sin(this.inc) * this.d, f.z + Math.cos(giro) * h); if (!sala && !cueva) c.position.y = Math.max(c.position.y, altura(c.position.x, c.position.z) + 0.5); c.lookAt(f);
    if (panel || lado) c.setViewOffset(innerWidth, innerHeight, lado / 2, tapa / 2, innerWidth, innerHeight); else if (c.view?.enabled) c.clearViewOffset(); c.updateMatrixWorld();
    if (!U.radio.value) U.radio.value = 0.2; U.radio.value += ((claro ? 3 : 1) - U.radio.value) * Math.min(1, dt * 3);
    if (titulo || panel || vista) U.jugador.value.copy(c.position); else U.jugador.value.set(x, 0.9 + alto, z); // lo que tapa al personaje se ve calado
  }
  /** Rayo desde un punto de la pantalla. */
  desde(cx, cy) { const r = this.m.lienzo.getBoundingClientRect(); this.rayo.setFromCamera({ x: (cx - r.left) / r.width * 2 - 1, y: 1 - (cy - r.top) / r.height * 2 }, this.c); return this.rayo; }
  /** Punto del suelo (o de una pared en z) bajo la pantalla, o null. */
  suelo(cx, cy, alto = 0) { this.plano.set(this.p.set(0, 1, 0), -alto); return this.desde(cx, cy).ray.intersectPlane(this.plano, new T.Vector3()); }
  pared(cx, cy, z) { this.plano.set(this.p.set(0, 0, 1), -z); return this.desde(cx, cy).ray.intersectPlane(this.plano, new T.Vector3()); }
  /** De un punto 3D a píxeles de la página. */
  aPantalla(x, y, z) { const p = this.p.set(x, y, z).applyMatrix4(this.c.matrixWorldInverse), delante = p.z < 0; p.applyMatrix4(this.c.projectionMatrix); return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight, delante }; }
}
