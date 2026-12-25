// La pista de petanca, vista desde arriba.
import { azarCon } from '../nucleo/util.js';
import { banda, bola, caja, elipse, lienzoNuevo, trazo } from './lienzo.js';
export { banda, bola, caja, elipse, trazo };
let fondo;
/** Hierba, tablas y arena rastrillada. b: ancho del marco. */
export function fijoPetanca(w, h, b) {
  if (fondo) return fondo; fondo = lienzoNuevo(w * 2, h * 2); const c = fondo.getContext('2d'), a = azarCon(41); c.scale(2, 2); caja(c, 0, 0, w, h, 22, '#a9cf7f');
  for (let i = 0; i < 260; i++) { const x = a() * w, y = a() * h; trazo(c, ['#8fbf6c', '#c4e09a', '#9cc877'][i % 3], 1.6, c => { c.moveTo(x, y); c.lineTo(x + a() * 5 - 2.5, y - 5 - a() * 5); }); }
  caja(c, b - 12, b - 9, w - 2 * b + 24, h - 2 * b + 24, 10, '#7a553c66'); banda(c, ['#c49468', '#9b6f4b'], 0, 0, 0, h, c => c.roundRect(b - 12, b - 12, w - 2 * b + 24, h - 2 * b + 24, 10)); banda(c, ['#f2dcae', '#e6c78f'], 0, b, 0, h - b, c => c.roundRect(b, b, w - 2 * b, h - 2 * b, 4));
  c.save(); c.beginPath(); c.rect(b, b, w - 2 * b, h - 2 * b); c.clip(); for (let i = 0; i < 30; i++) { const y = b + 6 + i * 11; trazo(c, '#d9b57b66', 1.4, c => { c.moveTo(b, y); for (let x = b; x < w; x += 40) c.quadraticCurveTo(x + 20, y + Math.sin(x * 0.02 + i) * 4, x + 40, y); }); } for (let i = 0; i < 700; i++) elipse(c, b + a() * (w - 2 * b), b + a() * (h - 2 * b), 0.8 + a(), 0.7 + a() * 0.7, ['#cda56c', '#fff3d2', '#b98f5e'][i % 3]); banda(c, ['#8a5f3c55', '#8a5f3c00'], 0, b, 0, b + 14, c => c.rect(b, b, w, 14)); c.restore();
  trazo(c, '#fffaf0', 4, c => c.arc(74, h / 2, 26, 0, Math.PI * 2)); return fondo;
}
