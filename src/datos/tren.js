// El tren: por dónde va la vía, dónde para y qué hace falta para construirlo. Todo en casillas.
/** Esquinas de la vía, que da la vuelta al mapa: [x, y, radio de la curva]. */
const ESQUINAS = [[-0.4, 45.2, 2.9], [-0.4, 39.2, 2.9], [-31.6, 39.2, 5], [-31.6, -31.4, 5], [121.3, -31.4, 5], [121.3, 42.4, 5], [51, 42.4, 6], [41, 45.2, 6]];
const PASO = 0.5;
/** Puntos de la vía cada media casilla: [x, y]. Empieza en la estación del pueblo y va hacia el oeste. */
export const VIA = (() => {
  const n = ESQUINAS.length, l = [], mete = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(d / 0.1)); for (let i = 0; i < k; i++) l.push([a[0] + (b[0] - a[0]) * i / k, a[1] + (b[1] - a[1]) * i / k]); };
  const curva = ESQUINAS.map(([x, y, r], i) => { const p = ESQUINAS[(i + n - 1) % n], q = ESQUINAS[(i + 1) % n], u = [p[0] - x, p[1] - y], v = [q[0] - x, q[1] - y], lu = Math.hypot(...u), lv = Math.hypot(...v), c = (u[0] * v[0] + u[1] * v[1]) / lu / lv, t = Math.min(r / Math.tan(Math.acos(c) / 2), lu / 2, lv / 2); return { x, y, a: [x + u[0] / lu * t, y + u[1] / lu * t], b: [x + v[0] / lv * t, y + v[1] / lv * t] }; });
  const inicio = [17, 45.2]; mete(inicio, curva[0].a);
  curva.forEach((q, i) => { let a = q.a; for (let k = 1; k <= 40; k++) { const t = k / 40, s = 1 - t, b = [0, 1].map(j => s * s * q.a[j] + 2 * s * t * [q.x, q.y][j] + t * t * q.b[j]); mete(a, b); a = b; } mete(q.b, i < n - 1 ? curva[i + 1].a : inicio); });
  // Mismo hueco entre punto y punto
  const largo = []; let s = 0; l.push(inicio); l.forEach((p, i) => { if (i) s += Math.hypot(p[0] - l[i - 1][0], p[1] - l[i - 1][1]); largo.push(s); }); const N = Math.round(s / PASO), sal = []; let k = 0;
  for (let i = 0; i < N; i++) { const q = i / N * s; while (largo[k + 1] < q) k++; const f = (q - largo[k]) / (largo[k + 1] - largo[k] || 1); sal.push([l[k][0] + (l[k + 1][0] - l[k][0]) * f, l[k][1] + (l[k + 1][1] - l[k][1]) * f]); } sal.largo = s; return sal;
})();
export const LARGO = VIA.largo;
const vuelta = s => ((s % LARGO) + LARGO) % LARGO;
/** Punto de la vía a s casillas de la estación del pueblo: [x, y]. */
export function enS(s) { const q = vuelta(s) / LARGO * VIA.length, i = Math.floor(q), f = q - i, a = VIA[i % VIA.length], b = VIA[(i + 1) % VIA.length]; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
/** A qué altura de la vía queda un punto del mapa. */
export function sDe(x, y) { let m = 1e9, k = 0; VIA.forEach(([a, b], i) => { const d = (a - x) ** 2 + (b - y) ** 2; if (d < m) { m = d; k = i; } }); return k / VIA.length * LARGO; }
// Cuadros de 4 casillas por los que pasa la vía: para saber deprisa si algo cae encima
const cuadros = new Map(); VIA.forEach(p => { const k = `${Math.floor(p[0] / 4)},${Math.floor(p[1] / 4)}`; if (!cuadros.has(k)) cuadros.set(k, []); cuadros.get(k).push(p); });
/** ¿Está este punto a menos de m casillas del eje de la vía? */
export function enVia(x, y, m = 1) { const a = Math.floor(x / 4), b = Math.floor(y / 4); for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const [p, q] of cuadros.get(`${a + i},${b + j}`) || []) if ((p - x) ** 2 + (q - y) ** 2 < m * m) return true; return false; }

/** Estaciones, en el orden en que se pasa por ellas. lado: hacia dónde queda el andén ('sur', 'este' u 'oeste'); tramo: la obra que pone la vía hasta allí. */
export const ESTACIONES_TREN = [
  { id: 'pueblo', nombre: 'Estación del pueblo', corto: 'El pueblo', x: 17, y: 45.2, lado: 'sur', tramo: 'tren_via1' },
  { id: 'olivar', nombre: 'Apeadero del olivar', corto: 'El olivar', x: -31.6, y: 28, lado: 'este', tramo: 'tren_via1' },
  { id: 'toldos', nombre: 'Estación de Valdetoldos', corto: 'Valdetoldos', x: -31.6, y: -3, lado: 'este', tramo: 'tren_via1' },
  { id: 'almendral', nombre: 'Estación del almendral', corto: 'El almendral', x: 4, y: -31.4, lado: 'sur', tramo: 'tren_via1' },
  { id: 'termas', nombre: 'Estación de las termas', corto: 'Las termas', x: 56, y: -31.4, lado: 'sur', tramo: 'tren_via2' },
  { id: 'mina', nombre: 'Apeadero de la mina', corto: 'La mina', x: 104, y: -31.4, lado: 'sur', tramo: 'tren_via2' },
  { id: 'sierra', nombre: 'Apeadero de la sierra', corto: 'La sierra', x: 121.3, y: 16, lado: 'oeste', tramo: 'tren_via2' },
  { id: 'salinas', nombre: 'Apeadero de las salinas', corto: 'Las salinas', x: 82, y: 42.4, lado: 'sur', tramo: 'tren_via2' },
].map(E => ({ ...E, s: sDe(E.x, E.y) }));
/** Medidas del andén: largo y fondo, y lo que se separa del eje de la vía. */
export const ANDEN = { largo: 8, fondo: 1.3, hueco: 0.85 };
/** Rectángulo del andén: [x, y, ancho, alto]. */
export const anden = E => { const { largo: L, fondo: F, hueco: H } = ANDEN; return E.lado === 'sur' ? [E.x - L / 2, E.y + H, L, F] : [E.lado === 'este' ? E.x + H : E.x - H - F, E.y - L / 2, F, L]; };
export const enAnden = (x, y, m = 0) => ESTACIONES_TREN.some(E => { const [a, b, w, h] = anden(E); return x > a - m && x < a + w + m && y > b - m && y < b + h + m; });
/** Hasta dónde llega el primer tramo: un poco más allá del almendral. */
export const FIN_TRAMO1 = ESTACIONES_TREN[3].s + 7;
/** Donde la vía cruza el río, sobre un puente (segundo tramo): [x, y, ancho, alto] del tablero. */
export const PUENTES_VIA = [[39.4, -32.5, 5.4, 2.2], [42, 42.3, 6.2, 3.2]];

/** Lo que se construye en el taller, en orden. Van con las obras del pueblo (datos/pueblo.js), pero se enseñan aparte. */
export const OBRAS_TREN = {
  tren_estacion: { nombre: 'La estación del pueblo', texto: 'Un andén con su marquesina, un reloj que casi va en hora y los primeros metros de vía.', da: 'El pueblo ya tiene estación. Ahora solo falta el tren.', usa: { madera: 16, piedra: 14, monedas: 100 }, mira: [17, 46], cerca: 13 },
  tren_via1: { nombre: 'Vía hasta el almendral', texto: 'Traviesas y raíles desde el pueblo, por el olivar y Valdetoldos, hasta el almendral del norte.', da: 'La vía llega al almendral, con apeaderos en el olivar y en Valdetoldos.', usa: { madera: 30, piedra: 24, hierro: 8 }, antes: ['tren_estacion'], mira: [4, -31], cerca: 19 },
  tren_chasis: { nombre: 'Chasis y ruedas', texto: 'Lo de abajo: un bastidor bien recto y seis ruedas que giren.', da: 'La locomotora ya se tiene en pie. Bueno, en ruedas.', usa: { hierro: 8, tablon: 8 }, antes: ['tren_estacion'], mira: [17, 45.4], cerca: 10 },
  tren_caldera: { nombre: 'La caldera', texto: 'El corazón de la locomotora, con su chimenea. El carbón está en la mina vieja, al noreste.', da: 'Ya echa humo. Pequeño, pero con mucha dignidad.', usa: { hierro: 6, ladrillo: 10, carbon: 8 }, antes: ['tren_chasis'], mira: [17, 45.4], cerca: 10 },
  tren_cabina: { nombre: 'La cabina', texto: 'Un techo, dos ventanas, un silbato y tu nombre en la chapa.', da: 'La locomotora está terminada. En cuanto haya vía, sale sola del andén: súbete en cualquier estación.', usa: { tablon: 8, cristal: 4, monedas: 150 }, antes: ['tren_caldera', 'tren_via1'], mira: [17, 45.4], cerca: 11 },
  tren_vagon: { nombre: 'Vagón de pasajeros', texto: 'Bancos de madera, barandilla y un techo para el sol.', da: 'Ya no hay que viajar de pie junto a la caldera.', usa: { tablon: 12, cristal: 4, hierro: 4 }, antes: ['tren_cabina'], mira: [17, 45.4], cerca: 12 },
  tren_via2: { nombre: 'Vía que da toda la vuelta', texto: 'Dos puentes de acero sobre el río y vía por las termas, la mina, la sierra y las salinas hasta volver al pueblo. El acero se hace en el banco de trabajo.', da: 'El tren da la vuelta entera al mapa. Ocho estaciones y ninguna prisa.', usa: { acero: 10, madera: 40, piedra: 40 }, antes: ['tren_cabina'], mira: [44, -31], cerca: 17 },
  tren_carga: { nombre: 'Vagón de carga', texto: 'Una batea para traer cosas de la mina, de la sierra y de donde haga falta.', da: 'Cada mañana habrá cajas con materiales en el andén del pueblo.', usa: { tablon: 10, acero: 4 }, antes: ['tren_via2'], mira: [17, 45.4], cerca: 13 },
  tren_mirador: { nombre: 'Vagón mirador', texto: 'Un vagón con el techo de cristal, para ir viendo el cielo.', da: 'De noche se ven las estrellas desde el asiento. Se viaja en él a partir de ahora.', usa: { tablon: 8, cristal: 8, monedas: 200 }, antes: ['tren_vagon', 'tren_via2'], mira: [17, 45.4], cerca: 14 },
};
for (const O of Object.values(OBRAS_TREN)) O.tren = true;
export const TALLER_TREN = { x: 10.4, y: 46.8 };
/** Colores de la locomotora y los vagones: [nombre, color, color claro]. */
export const COLORES_TREN = [['Rojo teja', '#c9563f', '#f0b9a4'], ['Verde botella', '#4f8a72', '#bfe0cd'], ['Azul mar', '#4d7fae', '#bcd9ee'], ['Mostaza', '#dba33c', '#f8e2ae'], ['Ciruela', '#8a5f9e', '#dcc6ea'], ['Rosa palo', '#dd8496', '#fad7de']];
/** Lo que puede venir en las cajas de cada mañana: [material, cuántos]. */
export const CARGA = [['carbon', 4], ['hierro', 2], ['piedra', 6], ['marmol', 3], ['pizarra', 3], ['arena', 4], ['cana', 4], ['arcilla', 4], ['madera', 6]];
