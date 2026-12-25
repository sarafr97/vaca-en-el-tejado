// Herramientas comunes de dibujo sobre canvas.
import { ESC } from '../config.js';
import { aclarar, oscurecer } from '../nucleo/util.js';
export const TAU = Math.PI * 2;
export const elipse = (c, x, y, rx, ry, color, giro = 0) => { c.fillStyle = color; c.beginPath(); c.ellipse(x, y, rx, ry, giro, 0, TAU); c.fill(); };
export const caja = (c, x, y, w, h, r, color) => { c.fillStyle = color; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
export const forma = (c, color, fn) => { c.fillStyle = color; c.beginPath(); fn(c); c.fill(); };
export const trazo = (c, color, ancho, fn) => { c.strokeStyle = color; c.lineWidth = ancho; c.lineCap = c.lineJoin = 'round'; c.beginPath(); fn(c); c.stroke(); };
/** Curva suave que pasa cerca de una lista de puntos. */
export function curva(c, p) {
  c.moveTo(...p[0]);
  for (let i = 1; i < p.length - 1; i++) c.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  c.lineTo(...p[p.length - 1]);
}
/** Muestrea esa misma curva en puntos sueltos (para choques y piedrecitas). */
export function muestrear(p, n = 14) {
  const r = [p[0]]; let a = p[0];
  for (let i = 1; i < p.length - 1; i++) {
    const m = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2];
    for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; r.push([0, 1].map(j => u * u * a[j] + 2 * u * t * p[i][j] + t * t * m[j])); }
    a = m;
  }
  const f = p[p.length - 1];
  for (let k = 1; k <= n; k++) r.push([0, 1].map(j => a[j] + (f[j] - a[j]) * k / n));
  return r;
}
/** Forma con volumen: luz arriba a la izquierda, sombra abajo y reflejo en el borde. x,y,r: centro y tamaño. */
export function vol(c, color, fn, r = 20, x = 0, y = 0, fuerza = 1) {
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.5, r * 0.08, x, y, r * 1.3);
  g.addColorStop(0, aclarar(color, 0.5 * fuerza)); g.addColorStop(0.38, color); g.addColorStop(0.8, oscurecer(color, 0.2 * fuerza)); g.addColorStop(1, oscurecer(color, 0.36 * fuerza));
  c.fillStyle = g; c.beginPath(); fn(c); c.fill();
}
export const bola = (c, x, y, rx, ry, color, giro = 0, fuerza = 1) => vol(c, color, c => c.ellipse(x, y, rx, ry, giro, 0, TAU), Math.max(rx, ry), x, y, fuerza);
/** Degradado vertical u horizontal dentro de una forma. */
export function banda(c, paradas, x0, y0, x1, y1, fn) {
  const g = c.createLinearGradient(x0, y0, x1, y1); paradas.forEach((k, i) => g.addColorStop(i / (paradas.length - 1), k)); c.fillStyle = g; c.beginPath(); fn(c); c.fill();
}
export const lienzoNuevo = (w, h) => { const l = document.createElement('canvas'); l.width = Math.ceil(w); l.height = Math.ceil(h); return l; };
/** Acabado de ilustración para un dibujo ya hecho: contorno suave y luz general. Trabaja sobre un recuadro del lienzo. */
export function acabado(lienzo, { borde = ESC * 0.8, tinta = '#5f3b4c', alfa = 0.55, luz = 0.2, x = 0, y = 0, w = lienzo.width, h = lienzo.height } = {}) {
  const base = lienzoNuevo(w, h), sil = lienzoNuevo(w, h), aro = lienzoNuevo(w, h), b = base.getContext('2d'), s = sil.getContext('2d'), a = aro.getContext('2d');
  b.drawImage(lienzo, x, y, w, h, 0, 0, w, h);
  s.drawImage(base, 0, 0); s.globalCompositeOperation = 'source-in'; s.fillStyle = tinta; s.fillRect(0, 0, w, h);
  for (let i = 0; i < 12; i++) a.drawImage(sil, Math.cos(i * TAU / 12) * borde, Math.sin(i * TAU / 12) * borde);
  a.globalCompositeOperation = 'destination-out'; a.drawImage(sil, 0, 0);
  if (luz) { b.globalCompositeOperation = 'source-atop'; const g = b.createLinearGradient(0, 0, w * 0.55, h); g.addColorStop(0, `rgba(255,247,214,${luz})`); g.addColorStop(0.5, 'rgba(255,240,220,0)'); g.addColorStop(1, `rgba(88,48,100,${luz})`); b.fillStyle = g; b.fillRect(0, 0, w, h); }
  const c = lienzo.getContext('2d'); c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.clearRect(x, y, w, h); c.drawImage(base, x, y); c.globalAlpha = alfa; c.drawImage(aro, x, y); c.restore();
}
