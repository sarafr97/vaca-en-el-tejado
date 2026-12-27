// Señales y motas que flotan en el mundo: avisos de los vecinos, gotas, tierra y brillos.
import { elipse, caja, forma, trazo } from './lienzo.js';
import { cartelito } from '../tres/obra.js';
const globo = (c, k, borde) => { elipse(c, 11, 11, 10.4, 10.4, borde); elipse(c, 11, 11, 9.2, 9.2, k); forma(c, k, c => { c.moveTo(6, 17); c.lineTo(16, 17); c.lineTo(11, 25); }); };
const SENALES = {
  quiere: [22, 26, 0.5, c => { globo(c, '#ffd34d', '#7a5238'); caja(c, 9.4, 5, 3.2, 8, 1.6, '#7a4a30'); elipse(c, 11, 15.8, 1.8, 1.8, '#7a4a30'); }],
  lista: [22, 26, 0.5, c => { globo(c, '#8fd47f', '#3f6b4a'); trazo(c, '#2f5a3c', 3, c => { c.moveTo(6.4, 11.4); c.lineTo(9.8, 14.8); c.lineTo(15.8, 7.6); }); }],
  corazon: [20, 18, 0.26, c => { const h = (e, k) => forma(c, k, c => { const x = 10, y = 9; c.moveTo(x, y + 8 * e); c.bezierCurveTo(x - 13 * e, y - 1 * e, x - 7 * e, y - 11 * e, x, y - 3.6 * e); c.bezierCurveTo(x + 7 * e, y - 11 * e, x + 13 * e, y - 1 * e, x, y + 8 * e); }); h(1, '#fffaf2'); h(0.78, '#e8607c'); }],
  nota: [14, 18, 0.24, c => { elipse(c, 4.6, 14.4, 3.6, 2.8, '#8a7fb0'); caja(c, 6.8, 2, 1.8, 12.6, 0.8, '#8a7fb0'); caja(c, 6.8, 2, 6, 3, 1.2, '#8a7fb0'); }],
  zeta: [24, 22, 0.34, c => { for (const [x, y, n] of [[2, 11, 8], [11, 2, 11]]) for (const [k, w] of [['#fffaf2', 5], ['#7d8fc9', 2.4]]) trazo(c, k, w, c => { c.moveTo(x + 1, y + 1); c.lineTo(x + n - 1, y + 1); c.lineTo(x + 1, y + n - 2); c.lineTo(x + n - 1, y + n - 2); }); }],
  libro: [24, 18, 0.32, c => { for (const s of [0, 1]) { c.save(); if (s) { c.translate(24, 0); c.scale(-1, 1); } forma(c, '#c76a5c', c => { c.moveTo(12, 4); c.lineTo(1, 2); c.lineTo(1, 15); c.lineTo(12, 17); }); forma(c, '#fffaf2', c => { c.moveTo(12, 3.6); c.quadraticCurveTo(7, 0, 2.6, 1.6); c.lineTo(2.6, 13); c.quadraticCurveTo(7, 11.600, 12, 15); }); c.restore(); } trazo(c, '#d9c4b4', 1, c => { c.moveTo(12, 4); c.lineTo(12, 15); }); }],
  olla: [24, 22, 0.34, c => { trazo(c, '#fffaf2', 2, c => { for (const x of [8, 12, 16]) { c.moveTo(x, 6); c.quadraticCurveTo(x + 2.5, 4, x, 1.500); } }); caja(c, 1.500, 11, 21, 3, 1.500, '#6d6480'); caja(c, 4, 9, 16, 12, 3, '#e88a78'); caja(c, 3, 8, 18, 3, 1.500, '#f3a797'); }],
  gota: [8, 10, 0.12, c => forma(c, '#8dd0e6', c => { c.moveTo(4, 0); c.bezierCurveTo(8, 5, 7, 9, 4, 9); c.bezierCurveTo(1, 9, 0, 5, 4, 0); })],
  tierra: [6, 6, 0.09, c => elipse(c, 3, 3, 2.6, 2.2, '#a87f66')],
  astilla: [10, 5, 0.09, c => caja(c, 0.5, 1, 9, 3, 1, '#e6c08e')],
  esquirla: [8, 7, 0.1, c => forma(c, '#c9c0c8', c => { c.moveTo(0, 5); c.lineTo(3, 0); c.lineTo(8, 2); c.lineTo(6, 7); })],
  hojita: [10, 8, 0.17, c => forma(c, '#8fc58c', c => { c.moveTo(0, 4); c.quadraticCurveTo(5, -3, 10, 4); c.quadraticCurveTo(5, 11, 0, 4); })],
  burbuja: [12, 12, 0.2, c => { elipse(c, 6, 6, 5.4, 5.4, 'rgba(183,154,211,.85)'); elipse(c, 4.4, 4.2, 1.7, 1.3, '#f4e8ff'); }],
  carta: [24, 26, 0.5, c => { globo(c, '#fffaf2', '#c76a5c'); caja(c, 4.6, 6, 12.8, 9.4, 1.4, '#f0937f'); trazo(c, '#fffaf2', 1.4, c => { c.moveTo(5.6, 7.4); c.lineTo(11, 11.6); c.lineTo(16.4, 7.4); }); }],
  chispa: [10, 10, 0.2, c => forma(c, '#fff0b0', c => { c.moveTo(5, 0); c.quadraticCurveTo(5, 5, 10, 5); c.quadraticCurveTo(5, 5, 5, 10); c.quadraticCurveTo(5, 5, 0, 5); c.quadraticCurveTo(5, 5, 5, 0); })],
};
export const senal = id => { const [w, h, alto, f] = SENALES[id]; return cartelito(`s_${id}`, w, h, f, alto); };
