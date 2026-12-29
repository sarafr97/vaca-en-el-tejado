// Que nada se prepare a la vista: calienta los programas de la gráfica mientras se abre el juego y sube poco a poco lo que está a punto de verse.
import * as T from '../../lib/three.module.min.js';
import { pantalla } from '../nucleo/pantalla.js';

const cercania = () => (pantalla.movil ? 24 : 46); // casillas alrededor de quien juega; en el móvil, menos: la memoria de su gráfica es poca
const clase = m => (m.isInstancedMesh ? 'i' + (m.instanceColor ? 'c' : '') : m.isSprite ? 's' : m.isPoints ? 'p' : m.isLine ? 'l' : 'm');
/** Todo lo que decide qué programa y qué configuración necesita la gráfica para dibujar algo. */
function huella(o, m) {
  const a = o.geometry?.attributes || {};
  return [clase(o), m.type, m.customProgramCacheKey(), m.vertexColors, !!m.map, m.side, m.transparent, m.blending, m.depthWrite, m.depthTest, m.alphaTest, m.fog, m.toneMapped, m.flatShading, m.polygonOffset, o.receiveShadow, o.castShadow, ...Object.keys(a).sort().map(k => `${k}${a[k].array.constructor.name}${a[k].itemSize}${a[k].normalized}`)].join();
}
/** Copia de un objeto con un solo triángulo sin tamaño: obliga a preparar lo mismo y no pinta nada. */
function muestra(o, m) {
  if (o.isSprite) { const s = new T.Sprite(m); s.scale.setScalar(0); return s; }
  const g = new T.BufferGeometry(); for (const [k, a] of Object.entries(o.geometry.attributes)) { const n = a.isInstancedBufferAttribute ? 1 : 3, b = new (a.isInstancedBufferAttribute ? T.InstancedBufferAttribute : T.BufferAttribute)(new a.array.constructor(n * a.itemSize), a.itemSize, a.normalized); g.setAttribute(k, b); }
  if (o.geometry.index) g.setIndex([0, 1, 2]); let q;
  if (o.isInstancedMesh) { q = new T.InstancedMesh(g, m, 1); if (o.instanceColor) q.setColorAt(0, new T.Color()); } else q = o.isPoints ? new T.Points(g, m) : o.isLine ? new T.Line(g, m) : new T.Mesh(g, m);
  q.castShadow = o.castShadow; q.receiveShadow = o.receiveShadow; q.frustumCulled = false; return q;
}

export class Precarga {
  constructor(escena) {
    this.e = escena; this.m = escena.motor; this.subidas = new WeakSet(); this.vistas = new WeakSet(); this.cola = []; this.t = 0;
    this.suelta = ev => this.subidas.delete(ev.target);
    // Objetos de quita y pon: se les presta la geometría que toca, con tres vértices a la vista, y la gráfica la recibe entera
    this.vacia = new T.BufferGeometry().setAttribute('position', new T.Float32BufferAttribute(new Float32Array(9), 3)); const mat = new T.MeshBasicMaterial();
    this.cebos = Array.from({ length: 6 }, () => {
      const m = new T.Mesh(this.vacia, mat); let rango; m.frustumCulled = m.visible = m.matrixAutoUpdate = false; m.userData.cebo = true; m.position.y = -5000; m.updateMatrix(); this.m.escena.add(m);
      m.onBeforeRender = (_r, _e, _c, g) => { rango = [g.drawRange.start, g.drawRange.count]; g.setDrawRange(0, 3); }; m.onAfterRender = (_r, _e, _c, g) => g.setDrawRange(...rango); return m;
    });
  }
  /** Un ejemplo de cada cosa que hay en el mundo, esté a la vista o no. */
  muestrario() {
    const g = new T.Group(), hechas = new Set(); this.m.escena.traverse(o => { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite) || o.userData.cebo) return; for (const m of [o.material].flat()) { const k = huella(o, m); if (hechas.has(k)) continue; hechas.add(k); g.add(muestra(o, m)); } }); return g;
  }
  tirar(g) { g.removeFromParent(); g.traverse(o => { if (!o.isSprite) o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); }); }
  /** Espera a que los programas estén listos, sin parar el juego si el navegador sabe hacerlos aparte. */
  async compilar(g) { const { gl, escena, camara } = this.m; await Promise.race([gl.compileAsync(g, camara, escena), new Promise(r => setTimeout(r, 8000))]); }
  /** Mientras se ve «Abriendo las ventanas del pueblo…»: programas, sombras y configuraciones quedan listos. */
  async calentar() {
    const g = this.muestrario(); try { await this.compilar(g); g.position.copy(this.m.camara.position); this.m.escena.add(g); this.m.pintar(); } catch { /* sin calentar también se juega */ } finally { this.tirar(g); }
  }
  /** Prepara los programas de otro nivel de calidad antes de cambiar a él, de uno en uno mientras se juega. luces(n) cambia las luces; se dejan como estaban enseguida. */
  async otroNivel(luces, n, antes) {
    const g = this.muestrario(), { gl, escena, camara } = this.m, lista = [...g.children];
    try { for (const o of lista) { luces(n); try { gl.compile(o, camara, escena); } finally { luces(antes); } await new Promise(r => setTimeout(r, 24)); } await new Promise(r => setTimeout(r, 400)); } catch { /* se prepararán al cambiar */ } finally { this.tirar(g); }
  }

  apuntar(o, hasta = Infinity) {
    const g = o.geometry; if (this.subidas.has(g) || !g.attributes.position?.count) return; const f = this.e.cam.foco, s = o.boundingSphere || g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere), m = o.matrixWorld.elements;
    const x = s.center.x + m[12] - f.x, z = s.center.z + m[14] - f.z, L = Math.hypot(x, z), d = L - s.radius, a = this.e.cam.real || 0;
    if (d < (pantalla.movil && x * Math.sin(a) + z * Math.cos(a) > -0.55 * L ? Math.min(hasta, 9) : hasta)) /* en el móvil, de lo que queda a la espalda, solo lo de al lado */ this.cola.push({ o, d }); // lo más lejano ya subirá si hace falta: tenerlo todo gastaría memoria
  }
  mirar(g, hasta) { if (!g.visible) return; if (g.isMesh) this.apuntar(g, hasta); for (const h of g.children) this.mirar(h, hasta); }
  /** Rehace la lista: siempre, lo que está a punto de aparecer; de vez en cuando, todo lo que ya se puede ver con solo girarse. */
  repasar(cerca) { this.vez = (this.vez || 0) + 1; const todo = this.vez % 6 === 1; if (todo) this.cola = []; for (const g of cerca) if (g.isMesh) this.apuntar(g); else g.traverse(o => { if (o.isMesh) this.apuntar(o); }); if (todo) { const c = cercania(); this.mirar(this.e.fuera, c); this.mirar(this.e.gente, c); } else if (!cerca.length) return; this.cola.sort((a, b) => b.d - a.d); }
  /** Se queda con lo que ya tiene la gráfica, hasta que se suelte. */
  marcar(x) { if (!this.vistas.has(x)) { this.vistas.add(x); x.addEventListener('dispose', this.suelta); } this.subidas.add(x); }
  /** En cada cuadro, un poco a la gráfica: un dibujo del suelo, o unas cuantas formas pequeñas, o una grande. */
  antes() {
    let peso = 0, n = 0; while (this.cola.length && n < this.cebos.length) {
      const q = this.cola.at(-1), g = q.o.geometry; if (this.subidas.has(g) || !q.o.parent) { this.cola.pop(); continue; }
      const mapa = [q.o.material].flat()[0]?.map; if (mapa?.image && !this.subidas.has(mapa)) { if (n) return; this.marcar(mapa); this.m.gl.initTexture(mapa); return; }
      let b = g.index?.array.byteLength || 0; for (const a of Object.values(g.attributes)) b += a.array?.byteLength || 0; if (n && peso + b > 4e5) return; peso += b;
      this.cola.pop(); this.marcar(g); const c = this.cebos[n++]; c.geometry = g; c.visible = true;
    }
  }
  despues() { for (const c of this.cebos) if (c.visible) { c.visible = false; c.geometry = this.vacia; } }
}
