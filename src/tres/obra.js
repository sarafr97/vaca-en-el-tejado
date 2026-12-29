// Herramientas: azar repetible, colores y "Obra", que junta muchas piezas en una sola malla.
// Juntarlas es lo que permite dibujar miles de tejas y hojas con muy pocas órdenes a la gráfica.
import * as T from '../../lib/three.module.min.js';
import { RoundedBoxGeometry } from '../../lib/RoundedBoxGeometry.js';
import { pantalla } from '../nucleo/pantalla.js';
import { limitar, mezclar, oscurecer, aclarar, azarCon } from '../nucleo/util.js';
export { limitar, mezclar, oscurecer, aclarar, azarCon };
export const suave = (a, b, v) => { const t = limitar((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Ruido suave en 2D, entre 0 y 1. */
const h2 = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };
export function ruido(x, y) {
  const i = Math.floor(x), j = Math.floor(y), u = suave(0, 1, x - i), v = suave(0, 1, y - j);
  return (h2(i, j) * (1 - u) + h2(i + 1, j) * u) * (1 - v) + (h2(i, j + 1) * (1 - u) + h2(i + 1, j + 1) * u) * v;
}
const guardadas = new Map();
const una = (k, f) => { if (!guardadas.has(k)) guardadas.set(k, f()); return guardadas.get(k); };
// Formas básicas, centradas en el origen
export const G = {
  caja: (w, h, d, r = 0.04) => una(`c${w},${h},${d},${r}`, () => (r ? new RoundedBoxGeometry(w, h, d, 1, Math.min(r, w / 2.01, h / 2.01, d / 2.01)) : new T.BoxGeometry(w, h, d))),
  disco: (n = 6) => una(`d${n}`, () => new T.CircleGeometry(1, n).rotateX(-Math.PI / 2)),
  bola: (n = 14) => una(`b${n}`, () => new T.SphereGeometry(1, n, Math.ceil(n * 0.7))),
  tubo: (a, b, h, n = 12, abierto = false) => una(`t${a},${b},${h},${n},${abierto}`, () => new T.CylinderGeometry(a, b, h, n, 1, abierto)),
  aro: (r, g, n = 24, arco = Math.PI * 2, m = 8) => una(`a${r},${g},${n},${arco},${m}`, () => new T.TorusGeometry(r, g, m, n, arco)),
  capsula: (r, h) => una(`k${r},${h}`, () => new T.CapsuleGeometry(r, h, 5, 12)),
  torno: (pts, n = 28) => new T.LatheGeometry(pts.map(p => new T.Vector2(p[0], p[1])), n),
  losa: (forma, alto, bisel = 0) => new T.ExtrudeGeometry(forma, { depth: alto, bevelEnabled: bisel > 0, bevelSize: bisel, bevelThickness: bisel, bevelSegments: 2, curveSegments: 14 }),
};
const M = new T.Matrix4(), E = new T.Euler(), Q = new T.Quaternion(), P = new T.Vector3(), S = new T.Vector3(), V = new T.Vector3(), N3 = new T.Matrix3(), C1 = new T.Color(), C2 = new T.Color();
const matriz = (o, m = new T.Matrix4()) => { const s = o.s ?? 1; return m.compose(P.set(o.x || 0, o.y || 0, o.z || 0), Q.setFromEuler(E.set(o.rx || 0, o.ry || 0, o.rz || 0, o.orden || 'YXZ')), S.set((o.sx ?? 1) * s, (o.sy ?? 1) * s, (o.sz ?? 1) * s)); };
/** Tres números por punto guardados en enteros pequeños (con hueco hasta 4): la gráfica los lee igual y ocupan mucho menos que en coma flotante. */
function menudo(l, Tipo, max) {
  const n = l.length / 3, a = new Tipo(n * 4), min = Tipo === Int8Array ? -1 : 0; for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) a[i * 4 + k] = Math.round(limitar(l[i * 3 + k], min, 1) * max);
  return new T.InterleavedBufferAttribute(new T.InterleavedBuffer(a, 4), 3, 0, true);
}
/** Una malla grande en trozos del mapa que comparten los puntos: así solo se dibuja lo que cae en pantalla. */
export function partir(malla, lado = 14) {
  const g = malla.geometry, p = g.attributes.position, ix = g.index, m = new Map(), tope = g.userData.macizo ?? Infinity; if (!ix) return [malla];
  for (let k = 0; k < ix.count; k += 3) { const a = ix.getX(k), c = `${Math.floor(p.getX(a) / lado)},${Math.floor(p.getZ(a) / lado)}`; if (!m.has(c)) m.set(c, Object.assign([], { macizo: 0 })); const l = m.get(c); if (k < tope) l.macizo += 3; l.push(a, ix.getX(k + 1), ix.getX(k + 2)); }
  return [...m.values()].map(l => { const q = new T.BufferGeometry(), caja = new T.Box3(), v = new T.Vector3(); for (const n in g.attributes) q.setAttribute(n, g.attributes[n]); q.setIndex(p.count > 65535 ? new T.Uint32BufferAttribute(l, 1) : new T.Uint16BufferAttribute(l, 1)); for (const i of l) caja.expandByPoint(v.fromBufferAttribute(p, i)); q.boundingBox = caja; q.boundingSphere = caja.getBoundingSphere(new T.Sphere()); const o = new T.Mesh(q, malla.material); o.castShadow = malla.castShadow; o.receiveShadow = malla.receiveShadow; q.userData = { macizo: l.macizo, menudo: l.length - l.macizo }; return sombraLigera(o); });
}
const entera = g => g.setDrawRange(0, Infinity), parte = (g, q) => { const u = g.userData; g.setDrawRange(0, u.macizo + Math.round(u.menudo * q / 3) * 3); };
/** En el móvil, la sombra se hace con lo macizo y solo una muestra de lo menudo (hojas, pétalos, tejas): se ve igual y cuesta la mitad. */
export function sombraLigera(m) {
  if (!m.geometry.userData.menudo) return m; m.onBeforeShadow = (_r, _o, _c, _s, g) => parte(g, 0.12); m.onAfterShadow = (_r, _o, _c, _s, g) => entera(g); return m;
}
/** Además, las copas alejadas pintan menos hojas: como van barajadas, entran y salen de una en una y no se nota. */
export function copaLigera(m) {
  if (!m.geometry.userData.menudo) return m; const c = new T.Vector3();
  m.onBeforeRender = (_r, _o, cam, g) => { const e = m.boundingSphere || g.boundingSphere, d = e ? c.copy(e.center).applyMatrix4(m.matrixWorld).distanceTo(cam.position) - e.radius * 0.5 : 0; parte(g, limitar(1.3 - d / 42, 0.3, 1)); }; m.onAfterRender = (_r, _o, _c, g) => entera(g); return sombraLigera(m);
}
/** Un color y su versión en sombra, ya en números. Se recuerdan: los modelos repiten mucho los mismos. */
const tintes = new Map();
function tinte(q) { let c = tintes.get(q); if (!c) { C1.set(q); C2.set(oscurecer(q, 0.55)); if (tintes.size > 20000) tintes.clear(); tintes.set(q, c = [C1.r, C1.g, C1.b, C2.r - C1.r, C2.g - C1.g, C2.b - C1.b]); } return c; }
export class Obra {
  /** tono: si se pone, cambia cada color según el punto en el que cae: (color, x, y, z) => color. */
  constructor() { this.tono = null; this.p = []; this.n = []; this.c = []; this.i = []; this.menudo = []; this.base = new T.Matrix4(); }
  /** Todo lo que se añada dentro de "hacer" queda colocado respecto a "donde". */
  en(donde, hacer) { const antes = this.base; this.base = antes.clone().multiply(matriz(donde)); hacer(); this.base = antes; return this; }
  /** color: hexadecimal, o función (x, y, z) que lo devuelve. sombra: oscurece la parte baja. */
  pon(geo, color, donde = {}, sombra = 0.14, menudo = false) {
    M.multiplyMatrices(this.base, matriz(donde, M)); N3.getNormalMatrix(M);
    const p = geo.attributes.position, n = geo.attributes.normal, i0 = this.p.length / 3;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const y0 = geo.boundingBox.min.y, alto = geo.boundingBox.max.y - y0 || 1, fn = typeof color === 'function' || !!this.tono;
    let tn = fn ? null : tinte(color);
    for (let k = 0; k < p.count; k++) {
      if (fn) { let q = typeof color === 'function' ? color(p.getX(k), p.getY(k), p.getZ(k)) : color; if (this.tono) { V.fromBufferAttribute(p, k).applyMatrix4(M); q = this.tono(q, V.x, V.y, V.z); } tn = tinte(q); }
      const t = (1 - (p.getY(k) - y0) / alto) * sombra;
      this.c.push(tn[0] + tn[3] * t, tn[1] + tn[4] * t, tn[2] + tn[5] * t);
      V.fromBufferAttribute(p, k).applyMatrix4(M); this.p.push(V.x, V.y, V.z);
      V.fromBufferAttribute(n, k).applyMatrix3(N3).normalize(); this.n.push(V.x, V.y, V.z);
    }
    const gira = M.determinant() < 0, ix = geo.index, tot = ix ? ix.count : p.count, desde = this.i.length, v = k => i0 + (ix ? ix.getX(k) : k);
    for (let k = 0; k < tot; k += 3) this.i.push(v(k), v(k + (gira ? 2 : 1)), v(k + (gira ? 1 : 2)));
    if (pantalla.movil) { if (!geo.boundingSphere) geo.computeBoundingSphere(); if (menudo || geo.boundingSphere.radius * M.getMaxScaleOnAxis() < 0.07) this.menudo.push([desde, this.i.length - desde]); } return this;
  }
  /** Una hoja suelta: rombo con la normal que se le indique (así la copa se ve mullida). */
  hoja(x, y, z, nx, ny, nz, tam, color, giro = 0) {
    V.set(nx, ny, nz).normalize(); const a = P.set(Math.abs(ny) > 0.9 ? 1 : 0, Math.abs(ny) > 0.9 ? 0 : 1, 0).cross(V).normalize().clone(), b = V.clone().cross(a), i0 = this.p.length / 3; C1.set(color);
    const cs = Math.cos(giro), sn = Math.sin(giro);
    for (const [u, v, o] of [[-1, 0, 0], [0, -0.6, 0.25], [1, 0, 0.1], [0, 0.6, 0.25]]) {
      const p = u * cs - v * sn, q = u * sn + v * cs; S.set(x + (a.x * p + b.x * q + V.x * o) * tam, y + (a.y * p + b.y * q + V.y * o) * tam, z + (a.z * p + b.z * q + V.z * o) * tam).applyMatrix4(this.base);
      this.p.push(S.x, S.y, S.z); this.n.push(V.x, V.y, V.z); this.c.push(C1.r, C1.g, C1.b);
    }
    this.menudo.push([this.i.length, 6]); this.i.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3);
  }
  geometria() {
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', menudo(this.n, Int8Array, 127)); g.setAttribute('color', menudo(this.c, Uint16Array, 65535)); g.setIndex(pantalla.movil && this.menudo.length > 40 ? this.ordenar(g) : this.i); return g;
  }
  /** Primero lo macizo y luego lo menudo, barajado: así se puede pintar solo una parte. */
  ordenar(g) {
    const es = new Uint8Array(this.i.length), r = azarCon(3), h = this.menudo.slice(), sale = []; for (const [k, n] of h) es.fill(1, k, k + n); for (let k = 0; k < es.length; k++) if (!es[k]) sale.push(this.i[k]);
    g.userData.macizo = sale.length; for (let k = h.length - 1; k > 0; k--) { const q = Math.floor(r() * (k + 1)); [h[k], h[q]] = [h[q], h[k]]; } for (const [k, n] of h) for (let q = 0; q < n; q++) sale.push(this.i[k + q]); g.userData.menudo = sale.length - g.userData.macizo; return sale;
  }
  malla(material, { da = true, recibe = true } = {}) { const m = new T.Mesh(this.geometria(), material); m.castShadow = da; m.receiveShadow = recibe; return sombraLigera(m); }
}
// ---------- Materiales ----------
export const U = { tiempo: { value: 0 }, jugador: { value: new T.Vector3() }, viento: { value: 1 }, radio: { value: 1 } }; // compartidos por todos
const POS = `#include <project_vertex>
  vec4 pm4 = vec4(transformed, 1.0);
  #ifdef USE_INSTANCING
    pm4 = instanceMatrix * pm4;
  #endif
  vMundo = (modelMatrix * pm4).xyz;`;
// Lo que se interpone entre la cámara y el personaje se vuelve calado, para no perderlo de vista. El suelo que pisa y lo de debajo no estorban
const CALADO = `
  float ruidoP = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  vec3 aJ = uJugador - cameraPosition; float lJ = length(aJ); aJ /= lJ;
  vec3 dP = vMundo - cameraPosition; float tJ = dot(dP, aJ);
  if (uRadio > 0.0 && vMundo.y > uJugador.y - 0.72 && tJ < lJ - 0.7 + 0.2 * clamp(uRadio - 1.0, 0.0, 2.0) && smoothstep(0.75, 1.5, length(dP - aJ * tJ) / uRadio) < ruidoP) discard;
  if (uRadio > 0.0 && smoothstep(max(1.2, lJ * 0.16), max(3.0, lJ * 0.42), length(dP)) < ruidoP) discard;`;
export function material({ color = '#ffffff', vertices = true, calado = false, viento = 0, hojas = false, agua = null, ...o } = {}) {
  const m = new T.MeshLambertMaterial({ color, vertexColors: vertices, side: hojas ? T.DoubleSide : T.FrontSide, ...o });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTiempo: U.tiempo, uJugador: U.jugador, uViento: U.viento, uRadio: U.radio });
    s.vertexShader = 'varying vec3 vMundo; uniform float uTiempo, uViento;\n' + s.vertexShader.replace('#include <project_vertex>', POS);
    if (viento) s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 pv = position;
      #ifdef USE_INSTANCING
        pv = (instanceMatrix * vec4(position, 1.0)).xyz;
      #endif
      float ond = sin(uTiempo * 1.7 + pv.x * 0.8 + pv.z * 0.6) + 0.5 * sin(uTiempo * 3.9 + pv.x * 2.7 + pv.z * 2.1);
      transformed.x += ond * uViento * ${viento.toFixed(3)} * position.y;`);
    s.fragmentShader = 'varying vec3 vMundo; uniform float uTiempo, uRadio; uniform vec3 uJugador;\n' + s.fragmentShader;
    if (calado) s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>' + CALADO);
    if (hojas) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;');
    if (agua) {
      s.uniforms.uClara = agua.clara; s.fragmentShader = 'uniform vec3 uClara;\n' + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      vec2 a = vMundo.xz * ${(agua.escala ?? 1).toFixed(2)}; float t = uTiempo * ${(agua.ritmo ?? 1).toFixed(2)};
      float w = sin(a.x * 2.1 + sin(a.y * 1.3 - t) * 1.4) + sin(a.y * 2.3 - t * 1.7 + sin(a.x * 1.9 + t * 0.4) * 1.5);
      float w2 = sin(a.x * 5.0 + a.y * 2.0 + t) + sin(a.y * 4.4 - t * 2.3 + sin(a.x * 3.1) * 1.2);
      diffuseColor.rgb = mix(diffuseColor.rgb, uClara, smoothstep(1.25, 1.5, w) * 0.75 + smoothstep(1.55, 1.7, w2) * 0.5);
      diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(0.72, 0.86, 0.95), smoothstep(0.2, -1.4, w) * 0.5);`);
    }
  };
  m.customProgramCacheKey = () => [calado, viento, hojas, !!agua, agua?.escala, agua?.ritmo].join();
  return m;
}
// ---------- Del mapa (32 unidades por casilla) al espacio 3D (1 por casilla, con la plaza en el centro) ----------
export const X3 = x => x / 32 - 24, Z3 = y => y / 32 - 21, aX = x => (x + 24) * 32, aY = z => (z + 21) * 32;
/** Dibujo plano que siempre mira a la cámara: globos, avisos y cosas que se recogen. */
const texturas = new Map();
export function cartelito(clave, w, h, pinta, alto = 0.6) {
  if (!texturas.has(clave)) { const e = 3, l = document.createElement('canvas'), c = l.getContext('2d'); l.width = w * e; l.height = h * e; c.scale(e, e); pinta(c); const t = new T.CanvasTexture(l); t.colorSpace = T.SRGBColorSpace; texturas.set(clave, t); }
  const s = new T.Sprite(new T.SpriteMaterial({ map: texturas.get(clave), transparent: true, depthTest: false, toneMapped: false, fog: false })); s.scale.set(alto * w / h, alto, 1); s.renderOrder = 20; s.userData.alto = alto; return s;
}
/** Libera la memoria de la gráfica de un grupo que ya no se usa. */
export function soltar(g, geometrias = true) { g.traverse(o => { if (geometrias && !o.isSprite) o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); }); g.removeFromParent(); }
