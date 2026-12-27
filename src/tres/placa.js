// La placa que hay junto a la puerta de cada casa habitada. El mismo dibujo sirve para la vista previa de la ventana.
import * as T from '../../lib/three.module.min.js';
import { COLORES_PLACA } from '../datos/hogar.js';
import { elipse, forma, trazo } from '../arte/lienzo.js';
import { oscurecer } from '../nucleo/util.js';
import { G, Obra } from './obra.js';
import { MAT_VETA } from './construccion.js';

const W = 640, H = 224;
/** Dibujos de 24x24. a: color; b: fondo. */
const DIBUJOS = {
  corazon: (c, a) => forma(c, a, c => { c.moveTo(12, 21); c.bezierCurveTo(-3, 11, 4, 0, 12, 7); c.bezierCurveTo(20, 0, 27, 11, 12, 21); }),
  flor: (c, a, b) => { for (let i = 0; i < 6; i++) elipse(c, 12 + Math.cos(i * 1.047) * 6, 12 + Math.sin(i * 1.047) * 6, 4.2, 4.2, a); elipse(c, 12, 12, 3.4, 3.4, b); },
  sol: (c, a) => { elipse(c, 12, 12, 5.6, 5.6, a); for (let i = 0; i < 8; i++) { const q = i * 0.785; trazo(c, a, 2.4, c => { c.moveTo(12 + Math.cos(q) * 8, 12 + Math.sin(q) * 8); c.lineTo(12 + Math.cos(q) * 11, 12 + Math.sin(q) * 11); }); } },
  luna: (c, a) => forma(c, a, c => { c.moveTo(15, 2); c.bezierCurveTo(0, 2, 0, 22, 15, 22); c.bezierCurveTo(18, 22, 20, 21, 21, 19); c.bezierCurveTo(10, 20, 9, 7, 15, 2); }),
  gato: (c, a, b) => { forma(c, a, c => { c.moveTo(4, 3); c.lineTo(9, 7); c.lineTo(15, 7); c.lineTo(20, 3); c.lineTo(21, 14); c.bezierCurveTo(20, 23, 4, 23, 3, 14); }); for (const x of [8.4, 15.6]) elipse(c, x, 13, 1.5, 2, b); elipse(c, 12, 16.6, 1.4, 1, b); },
  pez: (c, a, b) => { elipse(c, 10.5, 12, 8.5, 5.8, a); forma(c, a, c => { c.moveTo(16, 12); c.lineTo(23, 6); c.lineTo(23, 18); }); elipse(c, 6, 10.6, 1.3, 1.3, b); },
  hoja: (c, a, b) => { forma(c, a, c => { c.moveTo(3, 21); c.bezierCurveTo(0, 6, 10, 2, 22, 3); c.bezierCurveTo(23, 15, 15, 23, 3, 21); }); trazo(c, b, 1.6, c => { c.moveTo(5, 19); c.lineTo(17, 8); }); },
  estrella: (c, a) => forma(c, a, c => { for (let i = 0; i < 10; i++) { const r = i % 2 ? 4.8 : 11, q = i * 0.6283 - Math.PI / 2; c[i ? 'lineTo' : 'moveTo'](12 + Math.cos(q) * r, 12.6 + Math.sin(q) * r); } }),
};
/** Dibujo suelto, para los botones de la ventana. */
export function dibujoPlaca(lienzo, id, a, b) { const c = lienzo.getContext('2d'), q = lienzo.width / 24; c.clearRect(0, 0, lienzo.width, lienzo.height); c.save(); c.scale(q, q); DIBUJOS[id](c, a, b); c.restore(); }
/** Pinta la placa entera en un lienzo de 640x224. */
export function pintarPlaca(lienzo, texto, { color, dibujo }) {
  const c = lienzo.getContext('2d'), [fondo, letra] = COLORES_PLACA[color]; lienzo.width = W; lienzo.height = H; c.fillStyle = fondo; c.fillRect(0, 0, W, H); c.strokeStyle = oscurecer(fondo, 0.18); c.lineWidth = 8; c.strokeRect(13, 13, W - 26, H - 26);
  c.save(); c.translate(38, H / 2 - 57); c.scale(4.75, 4.75); DIBUJOS[dibujo](c, letra, fondo); c.restore();
  const x = 172, ancho = W - x - 36, fuente = n => { c.font = `700 ${n}px Baloo, Nunito, sans-serif`; }, cabe = l => l.every(t => c.measureText(t).width <= ancho); let n = 92, l = [texto]; fuente(n); while (n > 62 && !cabe(l)) fuente(n -= 4);
  if (!cabe(l)) { // en dos líneas, lo más igualadas posible
    const p = texto.split(' '), partir = i => [p.slice(0, i).join(' '), p.slice(i).join(' ')], mide = q => Math.max(...q.map(t => c.measureText(t).width)); if (p.length > 1) l = p.slice(1).map((_, i) => partir(i + 1)).reduce((a, b) => (mide(b) < mide(a) ? b : a)); n = p.length > 1 ? 78 : n; fuente(n); while (n > 22 && !cabe(l)) fuente(n -= 3);
  }
  c.fillStyle = letra; c.textAlign = 'center'; c.textBaseline = 'middle'; l.forEach((t, i) => c.fillText(t, x + ancho / 2, H / 2 + 6 + (i - (l.length - 1) / 2) * n * 1.02)); return lienzo;
}
/** Poste con la placa. El pie queda en el origen y se lee desde delante. */
export function crearPlaca(texto, aspecto) {
  const o = new Obra(), k = COLORES_PLACA[aspecto.color][0], w = 1.2, h = w * H / W; for (const l of [-0.44, 0.44]) o.pon(G.caja(0.07, 0.95, 0.07, 0.02), '#a97c5b', { x: l, y: 0.47, z: -0.04 }); o.pon(G.caja(w + 0.1, h + 0.1, 0.06, 0.03), oscurecer(k, 0.3), { y: 0.86 });
  const g = new T.Group(), t = new T.CanvasTexture(pintarPlaca(document.createElement('canvas'), texto, aspecto)); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshLambertMaterial({ map: t })); m.position.set(0, 0.86, 0.034); g.add(o.malla(MAT_VETA), m); g.userData.tirar = () => { t.dispose(); m.material.dispose(); }; return g;
}
