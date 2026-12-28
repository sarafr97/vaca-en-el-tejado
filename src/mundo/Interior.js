// Interiores: sala, muebles, choques y reglas para colocarlos. Están lejos del pueblo, en la misma escena.
import * as T from '../../lib/three.module.min.js';
import { CASILLA as C } from '../config.js';
import { MUEBLES, SALAS } from '../datos/muebles.js';
import { CASAS_VECINOS } from '../datos/vecinos.js';
import { juego } from '../nucleo/estado.js';
import { dibujarSala, medidas, ALTO_PARED } from '../arte/muebles.js';
import { fotos, imagen } from '../nucleo/album.js';
import { crearMueble, HUECOS_FOTO, ALTO, ALTO_ESCALERA, baranda, MADERA_MAT, TINTE } from '../tres/muebles.js';
import { Obra, G, X3, Z3, material, soltar } from '../tres/obra.js';
import * as K from '../nucleo/casa.js';
import { nuevaRejilla, bloquear } from './rutas.js';

export const IX = 4000, IY = 1200;
const COLGADO = 1.62, BORDE = material(), tipo = m => MUEBLES[m.id].tipo || 'suelo';
/** Lienzo con parte de la sala dibujada en 2D, para usarlo como textura. */
function lamina(w, h, pinta) { const e = 4, l = document.createElement('canvas'); l.width = w * e; l.height = h * e; const c = l.getContext('2d'); c.scale(e, e); pinta(c); const t = new T.CanvasTexture(l); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; }

/** Pega en un mueble sus fotos: el marco, la elegida; el tendedero, las tres últimas. */
function pegarFotos(g, m) {
  if (!HUECOS_FOTO[m.id]) return; const ids = m.id === 'marco' ? [m.f] : fotos().slice(-3).reverse().map(f => f.id);
  HUECOS_FOTO[m.id].forEach(([x, y, w, h, giro], i) => { if (!ids[i]) return; imagen(ids[i]).then(u => { if (!u) return; const n = new Image(); n.onload = () => { if (g.userData.quitado) return; const t = new T.Texture(n), q = n.width / n.height, r = w / h; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; if (q > r) { t.repeat.x = r / q; t.offset.x = (1 - r / q) / 2; } else { t.repeat.y = q / r; t.offset.y = (1 - q / r) * 0.6; } t.needsUpdate = true; const p = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t })); p.position.set(x, y, m.id === 'marco' ? 0.085 : 0.07); p.rotation.z = giro; p.userData.foto = true; g.add(p); }; n.src = u; }); });
}
function soltarFotos(g) { if (!g) return; g.userData.quitado = true; for (const p of g.children) if (p.userData.foto) { p.geometry.dispose(); p.material.map.dispose(); p.material.dispose(); } }

/** Suelos y remates. tono: color del canto de las paredes. */
const TONO = '#8d7284', MARCO = '#e6c49c', VANO = 2.05;
export class Interior {
  constructor(escena) { this.e = escena; this.piezas = []; this.luces = []; this.salas = []; this.planta = 0; this.en = 'principal'; }
  get casa() { return juego.partida.interiores[this.id] || CASAS_VECINOS[this.id]; }
  /** Datos de la habitación en la que se está: suelo, pared y muebles. */
  get datos() { return K.datosSala(this.casa, this.en); }
  /** Medida de la sala del centro; tamEn, la de la habitación en la que se está. */
  get tam() { return K.medida(this.casa, 'principal'); }
  get tamEn() { return K.medida(this.casa, this.en); }
  get salida() { return K.salidaDe(this.casa); }
  get centro() { return this.planta ? 'alta' : 'principal'; }
  x0(k) { return K.origen(this.casa, k); }

  montar(id, planta = 0) {
    this.vaciar(); this.id = id; this.planta = planta; this.en = this.centro; this.pintarSala(); for (const k of K.salasDe(this.casa, planta)) K.datosSala(this.casa, k).muebles.forEach(m => this.poner(m, k)); this.preparar();
  }
  vaciar() { this.piezas.forEach(p => { soltarFotos(p.g); p.g.removeFromParent(); }); this.piezas = []; this.quitarSala(); this.id = null; }
  quitarSala() { if (!this.sala) return; this.sala.traverse(o => { if (o.material?.map) { o.material.map.dispose(); o.material.dispose(); } }); soltar(this.sala); this.sala = null; }
  /** Pinta suelos y paredes de todas las habitaciones de esta planta. */
  pintarSala() {
    this.quitarSala(); const casa = this.casa, g = this.sala = new T.Group(), lados = K.salasDe(casa, this.planta).filter(k => SALAS[k].lado); this.salas = K.salasDe(casa, this.planta).map(k => this.levantar(g, casa, k, lados));
    const o = new Obra(); for (const k of lados) this.paso(o, casa, k); if (!this.planta) { const s = this.salida, f = this.tam.fondo; o.pon(G.caja(1.7, 0.04, 0.62, 0.02), '#c98b73', { x: s.x + 0.5, y: 0.02, z: f - 0.36 }); o.pon(G.caja(1.46, 0.02, 0.42, 0.01), '#e6ae94', { x: s.x + 0.5, y: 0.04, z: f - 0.36 }); o.pon(G.caja(1.3, 0.12, 0.7, 0.04), '#d9b592', { x: s.x + 0.5, y: -0.08, z: f + 0.5 }); } else this.barandilla(o, casa);
    if (o.i.length) g.add(o.malla(BORDE, { da: false })); g.position.set(X3(IX), 0, Z3(IY)); this.e.dentro.add(g);
  }
  levantar(g, casa, k, lados) {
    const { ancho: w, fondo: f } = K.medida(casa, k), x0 = K.origen(casa, k), d = K.datosSala(casa, k), S = SALAS[k], s = this.salida, sala = new T.Group(), principal = k === 'principal'; sala.position.x = x0; g.add(sala);
    // Un trozo de plano con su parte del dibujo, para poder dejar huecos
    const trozo = (padre, mat, an, al, x1, x2, y1, y2) => { if (x2 - x1 < 0.01 || y2 - y1 < 0.01) return; const q = new T.PlaneGeometry(x2 - x1, y2 - y1), uv = q.attributes.uv; for (let i = 0; i < 4; i++) uv.setXY(i, (x1 + uv.getX(i) * (x2 - x1)) / an, (y1 + uv.getY(i) * (y2 - y1)) / al); q.translate((x1 + x2) / 2 - an / 2, (y1 + y2) / 2 - al / 2, 0); const m = new T.Mesh(q, mat); m.receiveShadow = true; padre.add(m); };
    const hoyo = k === 'alta' && K.escaleraDe(casa) ? K.tramo(K.escaleraDe(casa)).slice(0, 2) : null, h = hoyo && { x1: Math.min(hoyo[0][0], hoyo[1][0]), x2: Math.max(hoyo[0][0], hoyo[1][0]) + 1, y1: Math.min(hoyo[0][1], hoyo[1][1]), y2: Math.max(hoyo[0][1], hoyo[1][1]) + 1 };
    const mat = new T.MeshLambertMaterial({ map: lamina(w * C, f * C, c => dibujarSala(c, w, f, d.suelo, d.pared, principal)) }), suelo = new T.Group(), partes = h ? [[0, w, 0, h.y1], [0, w, h.y2, f], [0, h.x1, h.y1, h.y2], [h.x2, w, h.y1, h.y2]] : [[0, w, 0, f]], o = new Obra(), m = 0.25;
    for (const [a, b, c, e] of partes) { trozo(suelo, mat, w, f, a, b, f - e, f - c); const l = a ? 0 : m, r = b < w ? 0 : m, t = c ? 0 : m, u = e < f ? 0 : m; if (b > a && e > c) o.pon(G.caja(b - a + l + r, 0.3, e - c + t + u, h ? 0 : 0.06), TONO, { x: (a + b + r - l) / 2, y: -0.16, z: (c + e + u - t) / 2 }, 0.3); }
    suelo.position.set(w / 2, 0, f / 2); suelo.rotation.x = -Math.PI / 2; sala.add(suelo, o.malla(BORDE, { da: false }));
    // Cada pared con su remate. La que queda entre la cámara y la sala se esconde (ver mirar). La izquierda se dibuja de delante atrás y la derecha, al revés
    const puerta = c => { const x = (w - s.x - 0.5) * C; c.fillStyle = '#fffaf2'; c.beginPath(); c.roundRect(x - 21, -69, 42, 70, [21, 21, 0, 0]); c.fill(); c.fillStyle = '#c98b73'; c.beginPath(); c.roundRect(x - 17, -65, 34, 66, [17, 17, 0, 0]); c.fill(); c.fillStyle = '#b5dfec'; c.beginPath(); c.arc(x, -48, 9, 0, 7); c.fill(); c.fillStyle = '#ffe0a0'; c.beginPath(); c.arc(x + 11, -28, 2.6, 0, 7); c.fill(); };
    const izq = S.lado > 0 ? k : S.lado ? null : lados.find(q => SALAS[q].lado < 0), der = S.lado < 0 ? k : S.lado ? null : lados.find(q => SALAS[q].lado > 0), fila = q => K.datosSala(casa, q).puerta;
    const paredes = [[w, w / 2, 0, 0], [f, 0, f / 2, Math.PI / 2, izq && f - fila(izq) - 1], [f, w, f / 2, -Math.PI / 2, der && fila(der)], [w, w / 2, f, Math.PI, null, principal && puerta]].map(([n, x, z, ry, vano, extra], i) => {
      const p = new T.Group(), r = new Obra(), comun = vano != null, gordo = comun ? K.HUECO + 0.02 : 0.16, tela = new T.MeshLambertMaterial({ map: lamina(n * C, ALTO_PARED, c => { c.translate(0, ALTO_PARED); dibujarSala(c, n, 1, d.suelo, d.pared, false); extra && extra(c); }) }), q = new T.Group(); q.position.y = ALTO / 2; p.add(q);
      for (const [a, b, y1, y2] of comun ? [[0, vano, 0, ALTO], [vano + 1, n, 0, ALTO], [vano, vano + 1, VANO, ALTO]] : [[0, n, 0, ALTO]]) { trozo(q, tela, n, ALTO, a, b, y1, y2); const e1 = a ? 0 : 0.18, e2 = b < n ? 0 : 0.18, y3 = y2 + (y2 === ALTO ? 0.12 : 0); if (b > a) r.pon(G.caja(b - a + e1 + e2, y3 - y1, gordo, comun ? 0 : 0.03), TONO, { x: (a + b + e2 - e1) / 2 - n / 2, y: (y1 + y3) / 2, z: -gordo / 2 - 0.01 }, 0); }
      p.add(r.malla(BORDE, { da: false })); p.position.set(x, 0, z); p.rotation.y = ry; p.userData = { dentro: [Math.sin(ry), Math.cos(ry)], comun, x: x0 + x, z }; sala.add(p); return p;
    });
    return { k, x: x0, ancho: w, fondo: f, g: sala, paredes };
  }
  /** El hueco entre dos habitaciones: suelo, marco y dintel. */
  paso(o, casa, k) { const x0 = K.origen(casa, k), { ancho } = K.medida(casa, k), y = K.datosSala(casa, k).puerta, x = SALAS[k].lado < 0 ? -K.HUECO / 2 : x0 - K.HUECO / 2; if (SALAS[k].lado < 0 && x0 + ancho > 0) return; o.pon(G.caja(K.HUECO + 0.1, 0.06, 1, 0), '#c99b72', { x, y: -0.02, z: y + 0.5 }, 0); o.pon(G.caja(K.HUECO, 0.3, 1.1, 0), TONO, { x, y: -0.2, z: y + 0.5 }, 0); for (const l of [0, 1]) o.pon(G.caja(K.HUECO + 0.1, VANO, 0.07, 0.02), MARCO, { x, y: VANO / 2, z: y + l + (l ? -0.03 : 0.03) }, 0.1); o.pon(G.caja(K.HUECO + 0.1, 0.08, 1, 0.02), MARCO, { x, y: VANO - 0.02, z: y + 0.5 }, 0); }
  /** Arriba, el hueco por el que se baja: la escalera asoma y una barandilla lo rodea. */
  barandilla(o, casa) {
    const m = K.escaleraDe(casa); if (!m) return; const t = K.tramo(m), [dx, dy] = K.sube(m), [a, b] = t, k = m.c, px = dy ? 1 : 0, py = dx ? 1 : 0, cx = (a[0] + b[0]) / 2 + 0.5, cy = (a[1] + b[1]) / 2 + 0.5, w = dx ? 2 : 1, f = dx ? 1 : 2;
    o.pon(G.caja(w + 0.3, 0.04, f + 0.3, 0), '#4a3b45', { x: cx, y: -ALTO_ESCALERA - 0.02, z: cy }, 0); for (const s of [-1, 1]) { o.pon(G.caja(w + 0.12, ALTO_ESCALERA - 0.28, 0.05, 0), '#6b5560', { x: cx, y: -ALTO_ESCALERA / 2 - 0.16, z: cy + s * (f / 2 + 0.03) }, 0.5); o.pon(G.caja(0.05, ALTO_ESCALERA - 0.28, f + 0.12, 0), '#6b5560', { x: cx + s * (w / 2 + 0.03), y: -ALTO_ESCALERA / 2 - 0.16, z: cy }, 0.5); }
    baranda(o, k, cx, cy, dx, dy, px, py); const [w3, f3] = medidas(m.id, m.g), g = crearMueble('escalera', k); g.position.set(m.x + w3 / 2, -ALTO_ESCALERA, m.y + f3 / 2); g.rotation.y = (m.g || 0) * Math.PI / 2; this.sala.add(g);
  }
  /** Esconde las paredes que taparían la sala desde donde está la cámara, y lo que cuelga de la del fondo. Las que separan habitaciones solo se ven desde la que se pisa. */
  mirar(cam) {
    for (const s of this.salas) for (const p of s.paredes) { const { dentro: [a, b], comun, x, z } = p.userData; p.visible = (!comun || s.k === this.en) && (cam.x - X3(IX) - x) * a + (cam.z - Z3(IY) - z) * b > 0; }
    for (const p of this.piezas) if (tipo(p.m) === 'pared' && !p.oculta) p.g.visible = this.salas.find(s => s.k === p.k).paredes[0].visible;
  }
  /** Habitación en la que cae un punto del mapa. */
  donde(x) { const a = (x - IX) / C; return (this.salas.find(s => a >= s.x - K.HUECO / 2 && a < s.x + s.ancho + K.HUECO / 2) || this.salas[0]).k; }
  /** Rectángulo de la habitación en la que se está, para la cámara. */
  get marco() { const s = this.salas.find(s => s.k === this.en) || this.salas[0]; return { x: X3(IX) + s.x, z: Z3(IY), ancho: s.ancho, fondo: s.fondo }; }
  /** Crea el modelo de un mueble. No lo añade a los datos. */
  poner(m, k = this.en) { const p = { m, k }; this.piezas.push(p); this.vestir(p); return p; }
  vestir(p) { soltarFotos(p.g); p.g?.removeFromParent(); p.g = crearMueble(p.m.id, p.m.c); pegarFotos(p.g, p.m); p.g.userData.pieza = p; this.e.dentro.add(p.g); this.situar(p); this.tenir(p, p.tinte); }
  situar(p) { const m = p.m, pared = tipo(m) === 'pared', [w, f] = medidas(m.id, m.g); p.g.position.set(X3(IX) + this.x0(p.k) + m.x + w / 2, pared ? COLGADO : 0, Z3(IY) + (pared ? 0 : m.y + f / 2)); p.g.rotation.y = pared ? 0 : (m.g || 0) * Math.PI / 2; }
  /** Centro de un mueble (o de una de sus casillas) en unidades del mapa. */
  punto(p, c = medidas(p.m.id, p.m.g)[0] / 2, f = medidas(p.m.id, p.m.g)[1] / 2) { return [IX + (this.x0(p.k) + p.m.x + c) * C, IY + (p.m.y + f) * C]; }
  /** tinte: 'elegido', 'bien', 'mal' o nada. */
  tenir(p, t) { p.tinte = t; p.g.children[0].material = TINTE[t] || MADERA_MAT; p.g.position.y = (tipo(p.m) === 'pared' ? COLGADO : 0) + (t === 'bien' || t === 'mal' ? 0.12 : 0); }
  quitar(p) { soltarFotos(p.g); p.g.removeFromParent(); this.piezas = this.piezas.filter(q => q !== p); }
  de(k) { return this.piezas.filter(p => p.k === k); }
  cabe(m, menos, k = menos?.k || this.en) { return K.cabeEn(this.casa, k, m, menos?.m, this.de(k).map(p => p.m)); }
  hueco(m, menos) { return K.huecoEn(this.casa, this.en, m, this.de(this.en).filter(p => p !== menos).map(p => p.m)); }
  guardar() { for (const s of this.salas) K.datosSala(this.casa, s.k).muebles = this.de(s.k).map(p => p.m); }
  /** Choques y lista de cosas que se pueden usar. */
  preparar() {
    const casa = this.casa, s = this.salida, x = IX + s.x * C, y = IY + s.y * C, xs = this.salas.map(q => q.x), ini = Math.min(...xs), fin = Math.max(...this.salas.map(q => q.x + q.ancho)), alto = Math.max(...this.salas.map(q => q.fondo));
    this.rejilla = nuevaRejilla(IX + ini * C, IY, (fin - ini) * C, alto * C); const R = this.rejilla; R.ocupado.fill(1); for (const q of this.salas) { bloquear(IX + q.x * C, IY, q.ancho * C, q.fondo * C, 0, R); if (SALAS[q.k].lado) bloquear(IX + (SALAS[q.k].lado < 0 ? -K.HUECO : q.x - K.HUECO) * C, IY + K.datosSala(casa, q.k).puerta * C, K.HUECO * C, C, 0, R); }
    this.interactivos = this.planta ? [] : [{ id: 'salir', accion: 'salir', verbo: 'Salir', nombre: '', x: x + C / 2, y: y + C, zona: [x, y + 20, C, 12], alto3: 0.35, caja: [x - 8, y + 8, C + 16, 46, 0.12], alcance: 20 }]; this.luces = [];
    const esc = this.planta && K.escaleraDe(casa); if (esc) { const [a, b] = K.tramo(esc), z = [IX + Math.min(a[0], b[0]) * C, IY + Math.min(a[1], b[1]) * C, (Math.abs(a[0] - b[0]) + 1) * C, (Math.abs(a[1] - b[1]) + 1) * C]; bloquear(z[0] + 2, z[1] + 1, z[2] - 4, z[3] - 2, 1, R); this.interactivos.push({ id: 'bajar', accion: 'escalera', verbo: 'Bajar', nombre: '', x: z[0] + z[2] / 2, y: z[1] + z[3] / 2, zona: z, alto3: 1.05 }); }
    for (const p of this.piezas) {
      const { m } = p, d = MUEBLES[m.id], X = IX + (this.x0(p.k) + m.x) * C; if (d.luz && tipo(m) === 'pared') this.luces.push({ x: X3(X) + 1, y: 1.7, z: Z3(IY) + 0.6, fuerza: 0.45 });
      if (tipo(m) !== 'suelo') continue; const [w, f] = medidas(m.id, m.g), z = [X, IY + m.y * C, w * C, f * C];
      bloquear(z[0] + 2, z[1] + 1, z[2] - 4, z[3] - 5, 1, R);
      if (d.luz) this.luces.push({ x: X3(X) + w / 2, y: m.id === 'hogar' ? 0.8 : 1.6, z: Z3(IY) + m.y + f / 2 + (m.id === 'hogar' ? 0.5 : 0), fuerza: 0.8 });
      if (m.id === 'mostrador' && casa.tienda) this.interactivos.push({ accion: 'tiendaVecina', tienda: casa.tienda, verbo: casa.verbo || 'Comprar', nombre: '', x: z[0] + z[2] / 2, y: z[1] + z[3], zona: z, alto3: 1.05 });
      if (casa.usos?.[m.id]) this.interactivos.push({ ...casa.usos[m.id], nombre: '', x: z[0] + z[2] / 2, y: z[1] + z[3], zona: z, alto3: 1.6 });
      if (d.accion && juego.partida.interiores[this.id]) this.interactivos.push({ accion: d.accion, verbo: d.verbo, nombre: '', mueble: m, x: z[0] + z[2] / 2, y: z[1] + z[3], zona: z, alto3: ['espejo', 'escalera'].includes(m.id) ? 1.7 : 1.05 });
    }
    for (const q of this.salas) if (!this.luces.some(l => l.x > X3(IX) + q.x && l.x < X3(IX) + q.x + q.ancho)) this.luces.push({ x: X3(IX) + q.x + q.ancho / 2, y: 2.3, z: Z3(IY) + q.fondo / 2, fuerza: 0.45 }); // un candil por si no hay lámparas
  }
}
