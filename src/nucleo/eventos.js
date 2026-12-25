// Avisos entre módulos: así la interfaz y el mundo no dependen uno de otro.
const oyentes = {};
export function al(nombre, fn) { (oyentes[nombre] ??= []).push(fn); }
export function avisar(nombre, dato) { (oyentes[nombre] || []).forEach(fn => fn(dato)); }
