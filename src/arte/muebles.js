// Medidas de los muebles y dibujo de suelos y paredes, que en 3D se usa como textura.
// Los modelos de los muebles están en tres/muebles.js.
import { CASILLA as T } from '../config.js';
import { MUEBLES } from '../datos/muebles.js';
import { oscurecer, aclarar, mezclar } from '../nucleo/util.js';
import { elipse, caja, trazo } from './lienzo.js';

export const ALTO_PARED = 88, MARGEN = 14;
/** Casillas que ocupa un mueble con su giro (0-3). */
export const medidas = (id, g = 0) => { const m = MUEBLES[id]; return g % 2 && m.tipo !== 'pared' ? [m.f, m.w] : [m.w, m.f]; };

/** Suelo y paredes. Origen: esquina de la primera casilla del suelo. */
export function dibujarSala(c, an, fo, suelo, pared, salida = true) {
  const W = an * T, F = fo * T, A = ALTO_PARED, s = suelo.color, o = oscurecer(s, 0.09), p = pared.color, pO = oscurecer(p, 0.07);
  caja(c, -MARGEN, -A - MARGEN, W + MARGEN * 2, A + F + MARGEN * 2, 12, '#8d7284');
  c.save(); c.beginPath(); c.rect(0, 0, W, F); c.clip(); c.fillStyle = s; c.fillRect(0, 0, W, F);
  if (suelo.tipo === 'tablas') for (let y = 0, i = 0; y < F; y += 16, i++) for (let x = -(i % 3) * 32; x < W; x += 96) { caja(c, x + 0.6, y + 0.6, 94.8, 14.8, 2, (x / 32 + i) % 2 ? s : aclarar(s, 0.09)); trazo(c, o, 1, c => { c.moveTo(x, y); c.lineTo(x, y + 16); c.moveTo(x, y); c.lineTo(x + 96, y); }); }
  if (suelo.tipo === 'baldosas') for (let y = 0; y < fo; y++) for (let x = 0; x < an; x++) caja(c, x * T + 1, y * T + 1, T - 2, T - 2, 4, (x * 3 + y * 5) % 4 ? aclarar(s, 0.1) : o);
  if (suelo.tipo === 'damero') for (let y = 0; y < fo; y++) for (let x = 0; x < an; x++) if ((x + y) % 2) { c.fillStyle = '#fff8ee'; c.fillRect(x * T, y * T, T, T); }
  if (suelo.tipo === 'espiga') for (let y = -1; y < fo * 2 + 1; y++) for (let x = 0; x < an; x++) [0, 1].forEach(l => { c.save(); c.translate(x * T + 8 + l * 16, y * 16 + 8); c.rotate(l ? 0.7 : -0.7); caja(c, -11, -4.8, 22, 9.6, 1.4, l ? o : aclarar(s, 0.07)); c.restore(); });
  c.globalAlpha = 0.13; c.fillStyle = '#5a3350'; c.fillRect(0, 0, W, 9); c.globalAlpha = 1; c.restore();
  // Pared del fondo
  c.save(); c.beginPath(); c.rect(0, -A, W, A); c.clip(); c.fillStyle = p; c.fillRect(0, -A, W, A);
  if (pared.tipo === 'rayas') for (let x = 0; x < W; x += 32) { c.fillStyle = pO; c.fillRect(x, -A, 16, A); }
  if (pared.tipo === 'lunares') for (let y = 0; y < 5; y++) for (let x = 0; x < an * 2 + 1; x++) elipse(c, x * 16 + (y % 2) * 8, -A + 10 + y * 18, 3, 3, oscurecer(p, 0.13));
  if (pared.tipo === 'zocalo') { c.fillStyle = '#fffaf2'; c.fillRect(0, -30, W, 30); for (let x = 0; x < W; x += 16) { c.fillStyle = '#eadfd6'; c.fillRect(x, -30, 1.4, 30); } caja(c, 0, -33, W, 5, 0, '#f3e8dd'); }
  c.fillStyle = '#fffaf2'; c.fillRect(0, -6, W, 6); c.fillStyle = mezclar(p, '#ffffff', 0.5); c.fillRect(0, -A, W, 5); c.restore();
  if (!salida) return;
  const x = Math.floor(an / 2) * T; caja(c, x - 4, F, T + 8, MARGEN, 0, '#e0b98f'); caja(c, x - 14, F - 20, T + 28, 17, 6, '#c98b73'); caja(c, x - 10, F - 17, T + 20, 11, 4, '#e6ae94');
}
