// Las habitaciones de tu casa: dónde está cada una, qué cabe en ellas, cuánto cuestan y cómo crecen.
// La sala de siempre es "principal" y sus datos están sueltos en la casa; las demás, en casa.salas.
import { MUEBLES, NIVELES, NIVELES_ALA, SALAS } from '../datos/muebles.js';
import { medidas } from '../arte/muebles.js';
import { juego } from './estado.js';
import { gastar, pagar, total } from './inventario.js';

export const HUECO = 0.5; // grosor de la pared entre dos habitaciones, en casillas
const tipo = m => MUEBLES[m.id].tipo || 'suelo';
export const datosSala = (casa, k) => (k === 'principal' ? casa : casa.salas?.[k]);
export const tieneSala = (casa, k) => !!datosSala(casa, k);
export const salasDe = (casa, planta) => Object.keys(SALAS).filter(k => tieneSala(casa, k) && (planta === undefined || SALAS[k].planta === planta));
/** De qué sala toma la medida: las de arriba, de la que tienen debajo. */
const base = k => SALAS[k].sobre || (k === 'alta' ? 'principal' : k);
export const nivelesDe = k => (SALAS[k].lado ? NIVELES_ALA : NIVELES);
export const nivelDe = (casa, k) => datosSala(casa, base(k)).nivel;
export const medida = (casa, k) => nivelesDe(k)[nivelDe(casa, k)];
/** Dónde empieza una sala, en casillas, contando desde la esquina de la principal. */
export const origen = (casa, k) => { const l = SALAS[k].lado; return l < 0 ? -medida(casa, k).ancho - HUECO : l > 0 ? medida(casa, 'principal').ancho + HUECO : 0; };
export const salidaDe = casa => { const { ancho, fondo } = medida(casa, 'principal'); return { x: Math.floor(ancho / 2), y: fondo - 1 }; };

// ---------- Escalera ----------
export const escaleraDe = casa => casa.muebles.find(m => m.id === 'escalera');
/** Casillas de la escalera, de abajo arriba. La última es el rellano. */
export function tramo(m) { const g = m.g || 0, [w, f] = medidas(m.id, g), l = Array.from({ length: Math.max(w, f) }, (_, i) => (g % 2 ? [m.x, m.y + i] : [m.x + i, m.y])); return g === 1 || g === 2 ? l.reverse() : l; }
/** Hacia dónde sube, en casillas. */
export const sube = m => [[1, 0], [0, -1], [-1, 0], [0, 1]][m.g || 0];

// ---------- Qué cabe ----------
/** Casillas que tienen que quedar libres para poder pasar. */
export function reservadas(casa, k) {
  const { ancho } = medida(casa, k), l = SALAS[k].lado, r = []; if (k === 'principal') { const s = salidaDe(casa); r.push([s.x, s.y]); }
  if (l) r.push([l < 0 ? ancho - 1 : 0, datosSala(casa, k).puerta]); else for (const q of salasDe(casa, SALAS[k].planta)) if (SALAS[q].lado) r.push([SALAS[q].lado < 0 ? 0 : ancho - 1, datosSala(casa, q).puerta]);
  if (k === 'alta' && escaleraDe(casa)) r.push(...tramo(escaleraDe(casa))); return r;
}
/** ¿Se puede dejar aquí? Las alfombras pueden ir debajo de todo, menos en el hueco de la escalera. */
export function cabeEn(casa, k, m, menos, lista = datosSala(casa, k).muebles) {
  const { ancho, fondo } = medida(casa, k), t = tipo(m), [w, f] = medidas(m.id, m.g), pared = t === 'pared', pisa = ([x, y]) => x >= m.x && x < m.x + w && y >= m.y && y < m.y + f;
  if (m.x < 0 || m.x + w > ancho || (!pared && (m.y < 0 || m.y + f > fondo))) return false; if (m.id === 'escalera') { if (k !== 'principal') return false; const o = medida(casa, 'principal').ancho - 1, t = tramo(m); if (['altaIzq', 'altaDer'].some(q => tieneSala(casa, q) && t.some(([x, y]) => x === (SALAS[q].lado < 0 ? 0 : o) && y === datosSala(casa, q).puerta))) return false; }
  if (t === 'suelo' && reservadas(casa, k).some(pisa)) return false; if (t === 'alfombra' && k === 'alta' && escaleraDe(casa) && tramo(escaleraDe(casa)).some(pisa)) return false;
  return !lista.some(q => { if (q === menos || tipo(q) !== t) return false; const [a, b] = medidas(q.id, q.g); return m.x < q.x + a && q.x < m.x + w && (pared || (m.y < q.y + b && q.y < m.y + f)); });
}
export function huecoEn(casa, k, m, lista) { // primer sitio libre
  const { ancho, fondo } = medida(casa, k), pared = tipo(m) === 'pared'; for (let y = pared ? -1 : 0; y < (pared ? 0 : fondo); y++) for (let x = 0; x < ancho; x++) if (cabeEn(casa, k, { ...m, x, y }, undefined, lista)) return { x, y }; return null;
}
export function alBaul(m) { if (MUEBLES[m.id].fijo) return; const b = juego.partida.baul; b[m.id] = (b[m.id] || 0) + 1; delete m.f; }
/** Tras cambiar tamaños o puertas, lo que estorba vuelve al baúl. Devuelve cuántos muebles. */
export function ajustar(casa) {
  let n = 0; const e = escaleraDe(casa); if (e && !cabeEn(casa, 'principal', e, e)) { const s = sitioEscalera(casa, true); if (s) Object.assign(e, s); }
  for (const k of salasDe(casa)) { const d = datosSala(casa, k); for (const m of [...d.muebles]) if (m.id !== 'escalera' && !cabeEn(casa, k, m, m)) { d.muebles = d.muebles.filter(q => q !== m); alBaul(m); n++; } } return n;
}
/** Sitio para la escalera: mejor pegada a una pared y con el primer peldaño despejado. aunque: vale aunque haya muebles. */
function sitioEscalera(casa, aunque) {
  const { ancho, fondo } = medida(casa, 'principal'), s = salidaDe(casa), otros = casa.muebles.filter(m => m.id !== 'escalera'), libre = ([x, y], l) => x >= 0 && y >= 0 && x < ancho && y < fondo && cabeEn(casa, 'principal', { id: 'silla', x, y, g: 0 }, undefined, l) || (x === s.x && y === s.y); let mejor = null, nota = -1e9;
  for (const lista of aunque ? [otros, []] : [otros]) { for (let g = 0; g < 4; g++) for (let y = 0; y < fondo; y++) for (let x = 0; x < ancho; x++) {
    const m = { id: 'escalera', x, y, g }; if (!cabeEn(casa, 'principal', m, undefined, lista)) continue; const t = tramo(m), [dx, dy] = sube(m), pie = [t[0][0] - dx, t[0][1] - dy], tras = [t[2][0] + dx, t[2][1] + dy]; if (!libre(pie, lista)) continue;
    const pared = g % 2 ? x === 0 || x === ancho - 1 : y === 0, q = (pared ? 8 : y === fondo - 1 ? -4 : 0) + (libre(tras, []) ? 2 : 0) - (Math.abs(x - s.x) < 1.5 && y > fondo - 4 ? 6 : 0) - g * 0.1 + (y ? 0 : 1); if (q > nota) { nota = q; mejor = { x, y, g }; }
  } if (mejor) break; } return mejor;
}

/** Al cargar: si por lo que sea falta la escalera, se pone; nadie se queda sin subir. */
export function ponerEscaleraCasa(casa) { if (escaleraDe(casa)) return; const s = sitioEscalera(casa) || sitioEscalera(casa, true); if (s) casa.muebles.push({ id: 'escalera', ...s, c: MUEBLES.escalera.colores[0] }); }

// ---------- Ampliar ----------
/** Filas en las que se puede abrir la puerta de una habitación, de la más centrada a la menos. */
function filas(casa, k, d) {
  const S = SALAS[k], centro = S.planta ? 'alta' : 'principal', { ancho, fondo } = medida(casa, centro), F = Math.min(fondo, NIVELES_ALA[S.sobre ? nivelDe(casa, k) : d.nivel].fondo), w = NIVELES_ALA[S.sobre ? nivelDe(casa, k) : d.nivel].ancho, c = S.lado < 0 ? 0 : ancho - 1, r = [];
  for (let y = 0; y < F; y++) { const silla = { id: 'silla', y, g: 0 }, e = escaleraDe(casa); if (centro === 'alta' && e && tramo(e).some(q => q[0] === c && q[1] === y)) continue; if (datosSala(casa, centro).muebles.some(m => tipo(m) === 'suelo' && ocupa(m, c, y)) || d.muebles.some(m => tipo(m) === 'suelo' && ocupa(m, S.lado < 0 ? w - 1 : 0, y))) continue; if (centro === 'principal') { const s = salidaDe(casa); if (s.x === c && s.y === y) continue; } r.push(silla.y); }
  return r.sort((a, b) => Math.abs(a - 2.6) - Math.abs(b - 2.6));
}
const ocupa = (m, x, y) => { const [w, f] = medidas(m.id, m.g); return x >= m.x && x < m.x + w && y >= m.y && y < m.y + f; };
/** Qué se podría hacer con una sala que aún no está: null si faltan otras antes. */
export const seOfrece = (casa, k) => !tieneSala(casa, k) && (SALAS[k].antes || []).every(q => tieneSala(casa, q));
export const faltaPara = k => Object.entries(SALAS[k].usa).filter(([m, n]) => total(m) < n).map(q => q[0]);
/** Construye una habitación. Devuelve qué lo impide, o null si ya está hecha. */
export function construirSala(casa, k) {
  const S = SALAS[k], nueva = { nivel: 0, puerta: 0, suelo: { ...datosSala(casa, S.planta && k !== 'alta' ? 'alta' : 'principal').suelo }, pared: { ...datosSala(casa, S.planta && k !== 'alta' ? 'alta' : 'principal').pared }, muebles: [] }; let esc = null;
  if (S.lado) { const f = filas(casa, k, nueva); if (!f.length) return `sitio:Deja libre algún hueco junto a la pared ${S.lado < 0 ? 'izquierda' : 'derecha'} para abrir la puerta`; nueva.puerta = f[0]; }
  else { esc = sitioEscalera(casa); if (!esc) return 'sitio:Haz sitio abajo para la escalera: ocupa tres casillas seguidas, y hace falta poder llegar a ella'; }
  if (faltaPara(k).length) return 'material'; if (!pagar(S.precio)) return 'monedas'; for (const [m, n] of Object.entries(S.usa)) gastar(m, n);
  (casa.salas ??= {})[k] = nueva; if (esc) casa.muebles.push({ id: 'escalera', ...esc, c: MUEBLES.escalera.colores[0] }); return null;
}
export const siguienteNivel = (casa, k) => (base(k) === k ? nivelesDe(k)[datosSala(casa, k).nivel + 1] : null);
export function agrandar(casa, k) { const s = siguienteNivel(casa, k); if (!s || !pagar(s.precio)) return false; datosSala(casa, k).nivel++; return true; }
/** Pasa la puerta de una habitación al siguiente hueco libre. */
export function moverPuerta(casa, k) { const d = datosSala(casa, k), l = filas(casa, k, d).sort((a, b) => a - b), n = l.find(y => y > d.puerta) ?? l.find(y => y !== d.puerta); if (n === undefined) return false; d.puerta = n; return true; }
/** Todos los muebles de la casa, estén en la habitación que estén. */
export const todosLosMuebles = casa => salasDe(casa).flatMap(k => datosSala(casa, k).muebles);
/** Lo que cambia por fuera cuando la casa crece. Las alas dicen cuántas plantas tienen. */
export const aspectoCasa = casa => ({ pisos: tieneSala(casa, 'alta') ? 2 : 1, alaI: tieneSala(casa, 'altaIzq') ? 2 : tieneSala(casa, 'izq') ? 1 : 0, alaD: tieneSala(casa, 'altaDer') ? 2 : tieneSala(casa, 'der') ? 1 : 0 });
