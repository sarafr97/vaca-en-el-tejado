// Mapa de choques y búsqueda de caminos (A*) para moverse con el ratón.
import { CELDA, MUNDO_W, MUNDO_H, MUNDO_X, MUNDO_Y } from '../config.js';
// Cada lugar (el pueblo o un interior) tiene su propia rejilla de choques
export const nuevaRejilla = (x0, y0, w, h) => ({ x0, y0, C: Math.ceil(w / CELDA), F: Math.ceil(h / CELDA), ocupado: new Uint8Array(Math.ceil(w / CELDA) * Math.ceil(h / CELDA)) });
export const PUEBLO = nuevaRejilla(MUNDO_X, MUNDO_Y, MUNDO_W - MUNDO_X, MUNDO_H - MUNDO_Y);
/** Lo que tapan las obras sueltas va en una capa aparte: así, al cambiarlas, no se borra nada de lo que hay en el mapa. */
PUEBLO.obras = new Uint8Array(PUEBLO.ocupado.length);
/** Los límites que tenía el mapa antes de abrirlo. Solo mientras se siembra: así las rocas y las vetas salen en los sitios de siempre. Después se quita. */
PUEBLO.viejo = new Uint8Array(PUEBLO.ocupado.length);
export const LIMITES_VIEJOS = { ...PUEBLO, ocupado: PUEBLO.viejo };
export const OBRAS_SUELTAS = { ...PUEBLO, ocupado: PUEBLO.obras };
/** Por dónde puede ir la barca: el mar de la playa y el lago. */
export const AGUA = nuevaRejilla(MUNDO_X, MUNDO_Y, MUNDO_W - MUNDO_X, MUNDO_H - MUNDO_Y); AGUA.ocupado.fill(1);
/** La planta de arriba de las casas construidas: fuera de ella no se puede pisar. */
export const ALTA = nuevaRejilla(MUNDO_X, MUNDO_Y, MUNDO_W - MUNDO_X, MUNDO_H - MUNDO_Y); ALTA.ocupado.fill(1);
let R = PUEBLO;
export const usarRejilla = r => { R = r; };
/** Hace cuentas en la rejilla del pueblo aunque quien juega esté en un interior. */
export const enPueblo = f => conRejilla(PUEBLO, f);
export function conRejilla(r, f) { const antes = R; R = r; try { return f(); } finally { R = antes; } }

export function bloquear(x, y, w, h, valor = 1, r = R) { // rectángulo en unidades del mundo
  const { C, F, ocupado } = r; x -= r.x0; y -= r.y0;
  for (let f = Math.floor(y / CELDA); f < F && f * CELDA < y + h; f++) for (let c = Math.floor(x / CELDA); c < C && c * CELDA < x + w; c++) {
    const mx = Math.min(x + w, (c + 1) * CELDA) - Math.max(x, c * CELDA), my = Math.min(y + h, (f + 1) * CELDA) - Math.max(y, f * CELDA);
    if (c >= 0 && f >= 0 && mx > 4 && my > 3) ocupado[f * C + c] = valor;
  }
}
const libreCelda = (c, f) => c >= 0 && f >= 0 && c < R.C && f < R.F && !R.ocupado[f * R.C + c] && !(R.obras && R.obras[f * R.C + c]);
const celdaX = x => Math.floor((x - R.x0) / CELDA), celdaY = y => Math.floor((y - R.y0) / CELDA);
/** ¿Cabe un personaje con los pies en este punto? */
export const libre = (x, y) => { const a = celdaX(x - 6), b = celdaX(x + 6), c = celdaY(y - 5), d = celdaY(y + 1); return libreCelda(a, c) && libreCelda(b, c) && libreCelda(a, d) && libreCelda(b, d); };

/** Punto libre más cercano: evita quedarse atrapado al cargar o dentro de un objeto. */
export function cercaLibre(x, y) {
  if (libre(x, y)) return [x, y];
  for (let r = 8; r < 800; r += 8) for (let a = 0; a < 16; a++) { const p = [x + Math.cos(a * Math.PI / 8) * r, y + Math.sin(a * Math.PI / 8) * r]; if (libre(...p)) return p; }
  return [x, y];
}
const recto = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 5); for (let i = 0; i <= n; i++) if (!libre(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };

// Las cuentas de los caminos se hacen siempre en las mismas tablas: con un mapa tan grande, estrenarlas en cada búsqueda daba tirones.
// Se puede ir por tandas: `abrir`, `seguir` hasta que devuelva true, y `ruta`.
class Buscador {
  g = new Float32Array(0); de = new Int32Array(0); vez = new Uint32Array(0); ahora = 0; mv = new Float64Array(4096); mn = new Int32Array(4096); mt = 0;
  mete(v, n) {
    if (this.mt === this.mv.length) { const a = new Float64Array(this.mt * 2), b = new Int32Array(this.mt * 2); a.set(this.mv); b.set(this.mn); this.mv = a; this.mn = b; }
    const { mv, mn } = this; let i = this.mt++; while (i) { const p = (i - 1) >> 1; if (!(mv[p] > v)) break; mv[i] = mv[p]; mn[i] = mn[p]; i = p; } mv[i] = v; mn[i] = n;
  }
  /** Quita el primero del montón (hay que leerlo antes). */
  saca() {
    const { mv, mn } = this, mt = --this.mt, v = mv[mt], n = mn[mt]; if (!mt) return; let i = 0; for (;;) { let k = 2 * i + 1; if (k >= mt) break; if (k + 1 < mt && mv[k + 1] < mv[k]) k++; if (!(mv[k] < v)) break; mv[i] = mv[k]; mn[i] = mn[k]; i = k; } mv[i] = v; mn[i] = n;
  }
  h(c, f) { const a = Math.abs(c - this.gc), b = Math.abs(f - this.gf); return a > b ? a + 0.414 * b : b + 0.414 * a; }
  abrir(x0, y0, x1, y1) {
    const { C, F } = R, n = C * F, celX = x => Math.max(0, Math.min(C - 1, celdaX(x))), celY = y => Math.max(0, Math.min(F - 1, celdaY(y - 2)));
    if (this.g.length < n) { this.g = new Float32Array(n); this.de = new Int32Array(n); this.vez = new Uint32Array(n); this.ahora = 0; } this.ahora++; this.mt = 0;
    Object.assign(this, { x0, y0, x1, y1 }); const ic = celX(x0), jf = celY(y0), gc = this.gc = celX(x1), gf = this.gf = celY(y1), ini = this.ini = jf * C + ic;
    // Si el destino está tapado, lo más cerca que se puede llegar es la casilla libre más próxima: al pisarla ya no hay que mirar el resto del mapa
    let tope = 0; if (!libreCelda(gc, gf)) { tope = Infinity; for (let r = 1; r < 14 && r < tope; r++) for (let a = -r; a <= r; a++) for (const [c, f] of [[gc + a, gf - r], [gc + a, gf + r], [gc - r, gf + a], [gc + r, gf + a]]) if (libreCelda(c, f)) tope = Math.min(tope, this.h(c, f)); if (tope === Infinity) tope = 0; }
    this.tope = tope; this.mejor = ini; this.hm = this.h(ic, jf); this.mete(this.hm, ini); this.g[ini] = 0; this.de[ini] = -1; this.vez[ini] = this.ahora; return this;
  }
  /** Mira hasta `max` casillas más. Devuelve true cuando ya no hay más que buscar. */
  seguir(max = Infinity) {
    const { C } = R, { g, de, vez, ahora, tope } = this;
    while (this.mt) {
      if (max-- <= 0) return false;
      const fv = this.mv[0], n = this.mn[0]; this.saca(); const c = n % C, f = (n - c) / C, hh = this.h(c, f);
      if (fv > g[n] + hh + 0.01) continue;
      if (hh < this.hm) { this.hm = hh; this.mejor = n; } if (hh <= tope) break;
      for (let dc = -1; dc <= 1; dc++) for (let df = -1; df <= 1; df++) {
        if (!dc && !df || !libreCelda(c + dc, f + df) || (dc && df && !(libreCelda(c + dc, f) && libreCelda(c, f + df)))) continue;
        const m = (f + df) * C + c + dc, k = g[n] + (dc && df ? 1.414 : 1);
        if (vez[m] !== ahora || k < g[m] - 0.001) { vez[m] = ahora; g[m] = k; de[m] = n; this.mete(k + this.h(c + dc, f + df), m); }
      }
    }
    return true;
  }
  puntos() {
    const { C } = R, { x1, y1 } = this, pts = []; for (let n = this.mejor; n !== this.ini && n >= 0; n = this.de[n]) pts.push([R.x0 + (n % C + 0.5) * CELDA, R.y0 + (Math.floor(n / C) + 0.5) * CELDA + 2]); pts.reverse();
    if (this.hm === 0 && libre(x1, y1)) { if (pts.length) pts.pop(); pts.push([x1, y1]); } this.pts = pts; this.sal = []; this.i = 0; this.a = [this.x0, this.y0];
  }
  /** Endereza el camino saltando puntos con paso libre: un tramo cada vez. Devuelve true al acabar. */
  tramo() {
    const { pts } = this, i = this.i; if (i >= pts.length) return true;
    let j = i; for (let k = Math.min(pts.length - 1, i + 40); k > i; k--) if (recto(this.a, pts[k])) { j = k; break; } this.a = pts[j]; this.sal.push(this.a); this.i = j + 1; return false;
  }
  ruta() { this.puntos(); while (!this.tramo()); return this.sal; }
}
const pronto = new Buscador(), despacio = new Buscador();
/** Camino hasta el destino o, si no se puede llegar, hasta el punto más próximo. */
export function buscarRuta(x0, y0, x1, y1) { pronto.abrir(x0, y0, x1, y1).seguir(); return pronto.ruta(); }
/** Lo mismo, pero se rinde si hay que mirar más de `max` casillas: entonces devuelve null. */
export function rutaCorta(x0, y0, x1, y1, max = 5000) { return pronto.abrir(x0, y0, x1, y1).seguir(max) ? pronto.ruta() : null; }

// Caminos largos: se piden, se calculan un poco en cada cuadro, de uno en uno, y así cruzar el mapa no da tirones
const cola = []; let fase = 0;
/** Pide un camino por el pueblo. Cuando `listo` es true, está en `ruta`. Para dejarlo, `cancelado = true`. */
export function pedirRuta(x0, y0, x1, y1) { const v = { x0, y0, x1, y1, ruta: null, listo: false, cancelado: false }; cola.push(v); return v; }
export function avanzarRutas(ms = 1.2) {
  if (!cola.length) return; const fin = performance.now() + ms; enPueblo(() => {
    while (cola.length) {
      const v = cola[0]; if (v.cancelado) { cola.shift(); fase = 0; continue; }
      if (!fase) { despacio.abrir(v.x0, v.y0, v.x1, v.y1); fase = 1; } else if (fase === 1) { if (despacio.seguir(300)) { despacio.puntos(); fase = 2; } } else if (despacio.tramo()) { v.ruta = despacio.sal; v.listo = true; cola.shift(); fase = 0; }
      if (performance.now() >= fin) return;
    }
  });
}
/** Función que dice si a un punto del pueblo se puede llegar andando desde x,y. */
export function alcanzables(x, y) {
  const { C, F, ocupado, viejo, x0, y0 } = PUEBLO, visto = new Uint8Array(C * F), cola = [Math.floor((y - y0) / CELDA) * C + Math.floor((x - x0) / CELDA)]; visto[cola[0]] = 1;
  while (cola.length) { const n = cola.pop(), c = n % C; for (const m of [c && n - 1, c < C - 1 && n + 1, n - C, n + C]) if (m > 0 && m < C * F && !visto[m] && !ocupado[m] && !viejo?.[m]) { visto[m] = 1; cola.push(m); } }
  const bien = (c, f) => c > 0 && f > 0 && c < C - 1 && f < F - 1 && visto[f * C + c]; return (a, b) => { const c = Math.floor((a - x0) / CELDA), f = Math.floor((b - y0) / CELDA); return [-1, 0, 1].every(i => [-1, 0, 1].every(k => bien(c + i, f + k))); };
}
