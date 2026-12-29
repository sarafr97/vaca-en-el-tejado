// Bancales: tierra de cultivo que se pone al construir, en cualquier sitio. Cada uno es un suelo de una obra ({ t: 'bancal', q }) y q es una parcela como las de la huerta.
// En un gigante, q.g va de 0 a 3: cuál de las cuatro es, desde la de arriba a la izquierda.
import { PARCELAS } from '../datos/construir.js';
import { juego } from './estado.js';

export const MAX_BANCALES = 120;
export const bancalNuevo = () => ({ a: true, c: null, d: 0, r: false });
/** Todos los de la partida: { q, id, k, x, y }, con el centro en casillas del mapa. */
export function bancales() {
  const l = []; for (const [id, o] of Object.entries(juego.partida?.obras || {})) { const P = PARCELAS[id]; if (P) for (const k in o.suelo) if (o.suelo[k].t === 'bancal' && o.suelo[k].q) { const [x, y] = k.split(',').map(Number); l.push({ q: o.suelo[k].q, id, k, x: P.x + x + 0.5, y: P.y + y + 0.5 }); } } return l;
}
/** Toda la tierra de cultivo: la huerta de siempre y los bancales. */
export const cultivos = () => [...juego.partida.huerta, ...bancales().map(b => b.q)];
const en = (s, x, y) => (s[`${x},${y}`]?.t === 'bancal' ? s[`${x},${y}`].q : undefined);
export const cuatro = (s, x, y) => [en(s, x, y), en(s, x + 1, y), en(s, x, y + 1), en(s, x + 1, y + 1)];
/** Las cuatro de un gigante que está en un bancal. */
export function cuadradoBancal(q) { const b = bancales().find(b => b.q === q); if (!b) return [q]; const [x, y] = b.k.split(',').map(Number); return cuatro(juego.partida.obras[b.id].suelo, x - q.g % 2, y - (q.g >> 1)).filter(Boolean); }
/** Las de al lado, para las abejas. */
export function vecinasBancal(q) { const b = bancales().find(b => b.q === q); if (!b) return []; const s = juego.partida.obras[b.id].suelo, [x, y] = b.k.split(',').map(Number); return [en(s, x - 1, y), en(s, x + 1, y), en(s, x, y - 1), en(s, x, y + 1)].filter(Boolean); }
/** Deshace los gigantes a los que les falte un trozo. */
export function sanear(s) {
  const bien = new Set(); for (const k in s) { const q = s[k].t === 'bancal' && s[k].q; if (q?.g !== 0) continue; const l = cuatro(s, ...k.split(',').map(Number)); if (l.every((p, i) => p && p.g === i && p.c === q.c)) l.forEach(p => bien.add(p)); }
  for (const k in s) { const q = s[k].t === 'bancal' && s[k].q; if (q && q.g != null && !bien.has(q)) delete q.g; }
}
