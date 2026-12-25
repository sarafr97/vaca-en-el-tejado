// Qué pantalla hay delante: si se maneja con el dedo, si es un móvil y si está de pie o tumbado.
// Pone en <html> las clases `tactil`, `movil`, `de-pie` y `tumbado`, que usa css/movil.css.
const grueso = matchMedia('(pointer: coarse)'), raiz = document.documentElement;
export const pantalla = { tactil: grueso.matches, movil: false, dePie: false };
/** Un móvil es una pantalla táctil con el lado corto pequeño. */
function mirar() {
  const w = innerWidth, h = innerHeight; if (!w || !h) return; pantalla.movil = pantalla.tactil && Math.min(w, h) <= 600; pantalla.dePie = h >= w;
  for (const [c, v] of [['tactil', pantalla.tactil], ['movil', pantalla.movil], ['de-pie', pantalla.dePie], ['tumbado', !pantalla.dePie]]) raiz.classList.toggle(c, v);
}
addEventListener('resize', mirar); grueso.addEventListener?.('change', () => { pantalla.tactil = grueso.matches; mirar(); }); mirar();
// Safari agranda la página con dos dedos o con dos toques aunque el juego no quiera
for (const q of ['gesturestart', 'gesturechange']) document.addEventListener(q, e => e.preventDefault(), { passive: false });

/** Punto de un dibujo bajo el dedo, de 0 a 1 en cada eje. Vale también si la ventana está girada para jugar tumbado. */
export function enDibujo(e, lienzo) {
  const r = lienzo.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height; return pantalla.movil && pantalla.dePie && lienzo.closest('.girado') ? [y, 1 - x] : [x, y];
}

const CAMBIOS = [
  [/Muévete con WASD o las flechas, o haz clic en el suelo\. Arrastra para girar la cámara/, 'Muévete con la palanca o toca el suelo. Arrastra el dedo por el pueblo para girar la cámara'],
  [/ y pulsa E, o haz clic en ella/, ' y toca el botón redondo de la derecha'], [/Pulsa E otra vez/, 'Toca otra vez el botón redondo'], [/riégala con E\b/, 'riégala con el mismo botón'],
  [/En la barra eliges qué semillas/, 'Abajo, en el centro, eliges qué semillas'], [/ \(o pulsa E(?: varias veces)?\)/, ''], [/con un clic \(o E\)/, 'con un toque'], [/[Hh]az clic o pulsa E/, 'Toca el agua'],
  [/pulsa E\b/g, 'toca el botón redondo'], [/ Con R se gira\./, ' Con «Girar» le das la vuelta.'], [/, o usa las flechas/, ''], [/haz clic en ellos/g, 'tócalos'], [/haz clic en ella/g, 'tócala'], [/haz clic en cada uno/g, 'toca cada uno'], [/haz clic en las/g, 'toca las'], [/haz clic encima de cada una/g, 'toca encima de cada una'], [/Haz clic encima/g, 'Toca encima'], [/haz clic/g, 'toca'], [/Haz clic/g, 'Toca'],
];
/** Las instrucciones hablan de teclas y ratón; con el dedo se dicen de otra manera. */
export const conDedo = t => (pantalla.tactil && typeof t === 'string' ? CAMBIOS.reduce((s, [a, b]) => s.replace(a, b), t) : t);
