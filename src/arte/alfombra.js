// La alfombra de flores: el mismo dibujo se usa en la ventana donde se hace y en el suelo de la plaza.
import { ANILLOS, GAJOS, PETALOS, UNICAS } from '../datos/fiestas.js';
import { aclarar, azarCon, oscurecer } from '../nucleo/util.js';
import { TAU, elipse, trazo } from './lienzo.js';

/** Pieza que le toca a un anillo y un gajo: el dibujo se repite ocho veces, y cada vez en espejo. */
export const pieza = (anillo, gajo) => { const m = gajo % (UNICAS * 2); return 1 + anillo * UNICAS + (m < UNICAS ? m : UNICAS * 2 - 1 - m); };
/** Qué pieza hay en un punto, con el centro en 0,0 y radio 1. Devuelve -1 fuera. */
export function piezaEn(x, y) { const r = Math.hypot(x, y) / 0.94; if (r > 1) return -1; const q = 1 / (ANILLOS + 0.7), n = Math.floor(r / q - 0.7); return n < 0 ? 0 : pieza(Math.min(ANILLOS - 1, n), Math.floor(((Math.atan2(y, x) / TAU + 1) % 1) * GAJOS)); }
/** Dibuja la alfombra con radio R. sobre: pieza que se resalta. */
export function dibujarAlfombra(c, R, datos, sobre = -1, guia = false) {
  const r = azarCon(21), q = 0.94 / (ANILLOS + 0.7); elipse(c, 0, 0, R, R, '#6f9d62'); elipse(c, 0, 0, R * 0.965, R * 0.965, '#f3e6cd');
  const petalo = (x, y, g, s, k) => { c.save(); c.translate(x, y); c.rotate(g); c.fillStyle = k; c.beginPath(); c.moveTo(-s, 0); c.quadraticCurveTo(0, -s * 0.95, s, 0); c.quadraticCurveTo(0, s * 0.75, -s, 0); c.fill(); c.restore(); };
  const llena = (n, r0, r1, a0, a1) => {
    const d = datos[n], camino = () => { c.beginPath(); c.arc(0, 0, r1 * R, a0, a1); if (r0) c.arc(0, 0, r0 * R, a1, a0, true); c.closePath(); };
    camino(); if (d >= 0) { c.fillStyle = PETALOS[d].k; c.fill(); const k = PETALOS[d].k, K = [aclarar(k, 0.4), oscurecer(k, 0.1), aclarar(k, 0.15), k], tot = Math.round((r1 * r1 - r0 * r0) * (a1 - a0) * 300); c.save(); c.clip(); for (let i = 0; i < tot; i++) { const a = a0 + r() * (a1 - a0), p = Math.sqrt(r0 * r0 + r() * (r1 * r1 - r0 * r0)) * R; petalo(Math.cos(a) * p, Math.sin(a) * p, r() * TAU, R * 0.03, K[i % 4]); } c.restore(); }
    if (guia) { camino(); if (n === sobre) { c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); } c.lineWidth = 1.2; c.strokeStyle = 'rgba(140,110,80,.35)'; c.stroke(); }
  };
  for (let a = 0; a < ANILLOS; a++) for (let g = 0; g < GAJOS; g++) llena(pieza(a, g), (a + 0.7) * q, (a + 1.7) * q, g / GAJOS * TAU, (g + 1) / GAJOS * TAU);
  llena(0, 0, 0.7 * q, 0, TAU); for (let i = 0; i < 90; i++) { const a = i / 90 * TAU; petalo(Math.cos(a) * R * 0.965, Math.sin(a) * R * 0.965, a + 0.8 + (i % 3) * 0.5, R * 0.042, ['#7fb46f', '#94c784', '#67a05f'][i % 3]); }
}
