// Avisos entre módulos: así la interfaz y el mundo no dependen uno de otro.
const oyentes = {};
export function al(nombre, fn) { (oyentes[nombre] ??= []).push(fn); }
let guardados = null;
export function avisar(nombre, dato) { if (guardados && nombre === 'mochila') { guardados.add(nombre); return; } (oyentes[nombre] || []).forEach(fn => fn(dato)); }
/** Mientras hace muchas cosas seguidas, los avisos de la mochila se juntan en uno al final. */
export function juntando(f) { if (guardados) return f(); guardados = new Set(); try { return f(); } finally { const l = guardados; guardados = null; l.forEach(n => avisar(n)); } }
