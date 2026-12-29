// Utilidades pequeñas: colores, azar con semilla y creación de HTML.
export const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
export const mezclaNum = (a, b, t) => a + (b - a) * t;

/** Mezcla dos colores hexadecimales: t=0 da el primero, t=1 el segundo. */
export function mezclar(a, b, t) {
  // Se llama miles de veces al montar cada modelo: sin listas de por medio
  const x = parseInt(a.slice(1, 7), 16), y = parseInt(b.slice(1, 7), 16), q = d => { const v = x >> d & 255; return Math.round(limitar(v + ((y >> d & 255) - v) * t, 0, 255)); };
  return '#' + (0x1000000 + (q(16) << 16 | q(8) << 8 | q(0))).toString(16).slice(1);
}
export const oscurecer = (c, t = 0.15) => mezclar(c, '#5a3350', t);
export const aclarar = (c, t = 0.2) => mezclar(c, '#fff8ea', t);

/** Azar repetible: la misma semilla dibuja siempre el mismo mapa. */
export function azarCon(semilla) {
  let s = semilla >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const elegir = (lista, azar = Math.random) => lista[Math.floor(azar() * lista.length)];

/** Crea un elemento HTML. Los textos entran siempre como texto, nunca como marcado. */
export function el(etiqueta, props = {}, ...hijos) {
  const n = document.createElement(etiqueta);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
    else if (k === 'style') Object.entries(v).forEach(([p, x]) => n.style.setProperty(p, x));
    else if (k === 'svg') n.innerHTML = v;      // solo iconos propios del juego
    else n.setAttribute(k, v === true ? '' : v);
  }
  n.append(...hijos.flat().filter(x => x != null && x !== false));
  return n;
}
