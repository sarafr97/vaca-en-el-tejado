// Las zonas que hay más allá del pueblo: el prado del molino, el lago, las ruinas, la isla, el viñedo, la sierra, las salinas y la dehesa. Todo en casillas.
// Cada zona lleva el nombre de la obra que la abre (datos/pueblo.js).
import { orilla } from './mapa.js';
const onda = (dx, dy, rx, ry, a, b) => { const g = Math.atan2(dy / ry, dx / rx); return Math.hypot(dx / rx, dy / ry) / (1 + a * Math.sin(3 * g + 1) + b * Math.sin(5 * g)); };
export const LAGO = { x: 63, y: -15, rx: 11, ry: 7.4 }, ISLOTE = { x: 58.2, y: -16.4, r: 1.5 }, ISLA = { x: 16, y: 82, rx: 10.5, ry: 8 };
/** 0 en el centro del lago (o de la isla), 1 en la orilla. */
export const medidaLago = (x, y) => onda(x - LAGO.x, y - LAGO.y, LAGO.rx, LAGO.ry, 0.06, 0.04), medidaIsla = (x, y) => onda(x - ISLA.x, y - ISLA.y, ISLA.rx, ISLA.ry, 0.05, 0.04);

/** desde: un punto por el que se entra; caja: hasta dónde llega [x, y, ancho, alto]; ir: dónde se aparece al viajar desde el mapa. */
export const ZONAS = {
  molino: { nombre: 'Prado del molino', desde: [27, -6], caja: [2, -28, 38.6, 27], ir: [21, -11.4] },
  puente: { nombre: 'El lago', desde: [48, -11.6], caja: [43, -28, 37, 27], ir: [61, -4.8] },
  olivar: { nombre: 'Olivar y ruinas', desde: [-4, 18.5], caja: [-28.4, 5, 27.4, 34], ir: [-12, 20] },
  embarcadero: { nombre: 'La isla', desde: [14, 78], caja: [4, 73, 24, 18], ir: [14.4, 77.4], barca: true },
  vinedo: { nombre: 'El viñedo', desde: [-4, 48], caja: [-28.4, 39.6, 28, 13], ir: [-6, 48.2] },
  sierra: { nombre: 'La sierra', desde: [86, 25], caja: [82, 1, 36, 43], ir: [87, 25.2] },
  salinas: { nombre: 'Las salinas', desde: [74.8, 46.6], caja: [46.6, 44, 51.6, 11], ir: [74.4, 47.6] },
  dehesa: { nombre: 'La dehesa', desde: [86, -9], caja: [82, -28, 36, 27], ir: [86.4, -8.8] },
  toldos: { nombre: 'Valdetoldos', desde: [-3, 1.6], caja: [-28.4, -28.4, 27.4, 32.4], ir: [-12.4, 1.2], abre: 'solo' }, // se abre solo, el tercer día (nucleo/comercios.js)
  // Al norte. Se llega andando; cuando llega el tren, se añaden a «Ir a»
  almendral: { nombre: 'El almendral', desde: [11, -36], caja: [-34, -56, 72, 24], ir: [9.6, -34.4], tren: 'tren_via1' },
  termas: { nombre: 'Las termas', desde: [55, -37.4], caja: [44, -56, 37, 24], ir: [55, -36.6], tren: 'tren_via2' },
  mina: { nombre: 'La mina vieja', desde: [98.4, -38.2], caja: [82, -56, 41, 24], ir: [98.4, -37.6], tren: 'tren_via2' },
};
/** Lo que tapa la niebla en el mapa del menú hasta que se pasa por allí: [zona, x, y, ancho, alto]. */
export const NIEBLA = [['molino', -1, -30, 42, 29], ['puente', 41, -30, 41, 29], ['olivar', -36, 4, 35, 35], ['bosque', 63, -1, 19, 44], ['vinedo', -36, 40, 37, 15], ['sierra', 83, 0, 43, 43], ['salinas', 47, 45, 79, 10], ['dehesa', 83, -30, 43, 29], ['playa', 2, 47, 44, 9], ['playa', -36, 56, 162, 36], ['embarcadero', 2, 71, 28, 21], ['toldos', -36, -30, 35, 34], ['almendral', -36, -59, 77, 29], ['termas', 41, -59, 42, 29], ['mina', 83, -59, 43, 29]];
export const zonasEn = (x, y) => NIEBLA.filter(([, a, b, w, h]) => x > a && x < a + w && y > b && y < b + h && !(y > 56 && y < 71)).map(q => q[0]);
/** Hasta dónde llega el mapa. Se ve: hay una tapia de piedra al oeste, al norte y al este, y el mar al sur (tres/linde.js). */
export const LINDE = { x0: -34.5, x1: 124, y0: -56.4 };
/** ¿Es tierra firme por la que se puede andar? Todo el mapa es una sola pieza: solo cortan el lago, el mar y la tapia. El río y los edificios van aparte. */
export const tierra = (x, y) => (y > 60 ? medidaIsla(x, y) < 0.92 : x > LINDE.x0 && x < LINDE.x1 && y > LINDE.y0 && y < orilla(x) - 0.1 && (y >= 0 || medidaLago(x, y) > 1.05));
/** Las zonas sueltas que había antes de abrir el mapa. Solo se usa al sembrar hierba, árboles y rocas, para que sigan donde estaban. */
export function sueloZona(x, y) {
  if (y < -28 || x > 118 || x < -28.5) return false; if (y > 60) return medidaIsla(x, y) < 0.92; const w = Math.sin(x * 0.55) * 0.7, v = Math.sin(y * 0.6) * 0.8;
  if (x > 82 && y < 44) return x > 83.6 + v && x < 117 + v && (y < 0 ? y < -1 && y > -27.4 + w : y > 1.8 && y < 42.6 + w);
  if (x > 46 && y > 44) return x > 47.8 + v && x < 97 + v && y > 45 + w * 0.4 && y < orilla(x) - 0.4;
  if (x < -1 && y < 3.9) return x > -27.9 + v * 0.3 && y > -27.4 + w;
  if (y < -1) return x > 2.6 + v && x < 79 + v && y > -27.4 + w && medidaLago(x, y) > 1.05;
  return x < -1 && x > -27.6 + v && (y > 5.6 + w && y < 38.4 + w || y > 40.4 + w * 0.6 && y < 51.4 + w * 0.6);
}
/** Suelos de tablas y puentes: x, y es el centro. */
export const PUENTE_LAGO = { x: 42.3, y: -12, ancho: 6.8, alto: 2.2 };
export const MUELLES = [{ id: 'lago', obra: 'puente', x: 63, y: -9.2, ancho: 1.7, alto: 5 }, { id: 'playa', obra: 'embarcadero', x: 7.5, y: 57, ancho: 1.7, alto: 6 }, { id: 'isla', obra: 'embarcadero', x: 14, y: 73, ancho: 1.7, alto: 5.4 }];
/** Donde espera la barca, junto a cada muelle. */
export const AMARRES = { lago: { x: 64.6, y: -11.4, agua: 'lago', pie: [63, -11.1] }, playa: { x: 9.2, y: 59.6, agua: 'mar', pie: [7.5, 59.3] }, isla: { x: 12.3, y: 71.2, agua: 'mar', pie: [14, 71] } };

// ---------- Lo que hay plantado ----------
export const LAVANDA = { x: 3.6, y: -22.4, ancho: 7.6, alto: 9 }, TRIGAL = { x: 18, y: -25.4, ancho: 9.4, alto: 7 };
export const MOSAICO = { x: -17.6, y: 30, ancho: 5.6, alto: 4.2, teselas: 12 }, TEATRO = { x: -18.5, y: 10.6, r: 5.2 }, ACUEDUCTO = { x: -25.6, y0: 7, y1: 36 }, PETANCA = { x: 34.4, y: -4.6, ancho: 6, alto: 2.4 };
export const CASCADA = { x: 63.6, y: -23.6 };
// Las cuatro de la comarca: hileras de vides, la cantera, los peñascos de la sierra, las balsas de sal y los alcornoques
export const VINAS = { x: -12.4, ancho: 10.6, hileras: [41.9, 43.3, 44.7, 46.1] }, CANTERA = { x: 93, y: 4, ancho: 11, fondo: 5.2 };
export const PENAS = [[87.4, 13.4, 1.2], [102.6, 9, 1.5], [108.4, 25.4, 1.35], [103.8, 37.2, 1.25], [113, 19.4, 1.6], [86.8, 36.6, 1], [99.6, 13.4, 0.9], [113.4, 33.2, 1.3]];
export const BALSAS = [79.4, 84.8, 90.2].flatMap(x => [[45.7, 0], [49, 1]].map(([y, k]) => ({ x, y, ancho: 4.8, alto: 2.7, rosa: (x > 84 && x < 85) !== !!k })));
export const FLAMENCOS = [[80.8, 46.6, 0.6], [82.6, 47.4, 2.4], [86.6, 50.4, 1.2], [88.2, 49.8, -0.8], [91.6, 46.8, 0.2], [93.2, 47.3, 3.6], [92.2, 50.6, 1.9]];
export const ALCORNOQUES = [[86, -23.8], [90.6, -25], [95.6, -23.4], [100.6, -24.8], [106, -23], [111.6, -24.4], [114.4, -18.6], [112.2, -14.4], [114.4, -8.2], [84.8, -13.6], [92.6, -18.4], [85, -4], [92.8, -12.2], [110.4, -3.2], [94.4, -3]];

/** Pozas de agua caliente: centro y radios. */
export const POZAS = [{ x: 60.4, y: -43.4, rx: 4.2, ry: 2.7 }, { x: 69.4, y: -45.8, rx: 3, ry: 2.1 }, { x: 54.6, y: -49, rx: 2.8, ry: 1.9 }];
/** 1 en la orilla de la poza más cercana; menos, dentro. */
export const medidaPoza = (x, y) => Math.min(...POZAS.map(p => Math.hypot((x - p.x) / p.rx, (y - p.y) / p.ry)));
/** Puente de tablas del norte: x, y es el centro. */
export const PUENTE_NORTE = { x: 41.2, y: -40, ancho: 6.6, alto: 2 };
// El norte se siembra después de todo lo demás, con su propio azar
export const BOSQUES_NORTE = [
  { x: -34, y: -56, ancho: 72, alto: 3.2, densidad: 0.26, tipos: ['roble', 'pino', 'arbusto'] }, { x: 44.6, y: -56, ancho: 38, alto: 3.6, densidad: 0.32, tipos: ['abeto', 'pino', 'abeto'] }, { x: 83, y: -56, ancho: 40, alto: 3, densidad: 0.3, tipos: ['abeto', 'abeto', 'pino'] },
  { x: -29, y: -53, ancho: 6, alto: 19, densidad: 0.16, tipos: ['roble', 'pino', 'arbusto'] }, { x: 30, y: -52, ancho: 8, alto: 17, densidad: 0.12, tipos: ['roble', 'sauce', 'arbusto'] }, { x: -26, y: -37, ancho: 30, alto: 3.4, densidad: 0.05, tipos: ['roble', 'arbusto'] },
  { x: 44.6, y: -52, ancho: 6, alto: 15, densidad: 0.16, tipos: ['abeto', 'pino', 'arbusto'] }, { x: 73, y: -52, ancho: 9, alto: 17, densidad: 0.2, tipos: ['abeto', 'abeto', 'pino', 'arbusto'] }, { x: 57, y: -37, ancho: 24, alto: 3.4, densidad: 0.05, tipos: ['abeto', 'arbusto'] },
  { x: 84, y: -53, ancho: 14, alto: 18, densidad: 0.06, tipos: ['abeto', 'pino', 'arbusto'] }, { x: 113, y: -52, ancho: 9, alto: 18, densidad: 0.14, tipos: ['abeto', 'pino', 'abeto'] }, { x: 122.6, y: -28, ancho: 1.2, alto: 68, densidad: 0.36, tipos: ['abeto', 'pino', 'arbusto'] },
  { x: -34.2, y: -28, ancho: 1.2, alto: 64, densidad: 0.3, tipos: ['cipres', 'arbusto', 'pino'] },
];
export const ARBOLES_NORTE = [-52, -48.8, -45.4, -42].flatMap((y, f) => Array.from({ length: 17 }, (_, i) => ['almendro', -22 + i * 3 + (f % 2) * 1.4, y + Math.sin(i * 2.3 + f) * 0.35]));

// Bosque de cada zona: se siembra solo, con su propio azar para no mover los árboles de siempre
export const BOSQUES_ZONA = [
  { x: 2, y: -28, ancho: 38, alto: 3, densidad: 0.3, tipos: ['pino', 'roble', 'pino', 'arbusto'] }, { x: 2, y: -26, ancho: 2.4, alto: 24, densidad: 0.35, tipos: ['roble', 'pino', 'arbusto'] },
  { x: 3, y: -4.4, ancho: 22, alto: 3, densidad: 0.26, tipos: ['roble', 'pino', 'arbusto'] }, { x: 30, y: -25, ancho: 9.6, alto: 8, densidad: 0.07, tipos: ['roble', 'frutal', 'arbusto'] }, { x: 12, y: -12, ancho: 10, alto: 6, densidad: 0.06, tipos: ['roble', 'frutal'] },
  { x: 44.6, y: -28, ancho: 34, alto: 3, densidad: 0.4, tipos: ['abeto', 'pino', 'abeto'] }, { x: 45, y: -26, ancho: 6, alto: 11, densidad: 0.2, tipos: ['abeto', 'roble', 'pino', 'arbusto'] }, { x: 75, y: -26, ancho: 4.4, alto: 24, densidad: 0.3, tipos: ['abeto', 'abeto', 'pino', 'arbusto'] },
  { x: 45, y: -4, ancho: 33, alto: 2.8, densidad: 0.26, tipos: ['pino', 'abeto', 'roble', 'arbusto'] }, { x: 52, y: -26, ancho: 4, alto: 5, densidad: 0.2, tipos: ['sauce', 'abeto'] }, { x: 71, y: -26, ancho: 5, alto: 6, densidad: 0.2, tipos: ['abeto', 'pino'] },
  { x: -28, y: 5.6, ancho: 2, alto: 32, densidad: 0.3, tipos: ['cipres', 'pino', 'arbusto'] }, { x: -27, y: 5.4, ancho: 25, alto: 1.6, densidad: 0.35, tipos: ['cipres', 'pino'] }, { x: -27, y: 36.4, ancho: 25, alto: 2, densidad: 0.3, tipos: ['cipres', 'pino', 'arbusto'] },
  // La sierra, la dehesa, las salinas y el viñedo. Al sur de las parcelas, nada alto
  { x: 84, y: 1.6, ancho: 34, alto: 2.2, densidad: 0.32, tipos: ['abeto', 'pino', 'abeto'] }, { x: 114.6, y: 4, ancho: 3, alto: 37, densidad: 0.3, tipos: ['abeto', 'abeto', 'pino'] }, { x: 84, y: 39.6, ancho: 5, alto: 2.8, densidad: 0.3, tipos: ['abeto', 'pino'] }, { x: 99, y: 39.6, ancho: 16, alto: 2.8, densidad: 0.3, tipos: ['abeto', 'pino', 'arbusto'] },
  { x: 83.6, y: 4, ancho: 3, alto: 18, densidad: 0.2, tipos: ['abeto', 'pino', 'arbusto'] }, { x: 101, y: 25, ancho: 13, alto: 13, densidad: 0.07, tipos: ['abeto', 'pino', 'abeto'] }, { x: 101, y: 4, ancho: 9, alto: 9, densidad: 0.08, tipos: ['abeto', 'abeto', 'arbusto'] }, { x: 86, y: 14, ancho: 12, alto: 7, densidad: 0.06, tipos: ['abeto', 'arbusto'] },
  { x: 84, y: -28, ancho: 33, alto: 1.8, densidad: 0.34, tipos: ['roble', 'pino', 'roble'] }, { x: 115.4, y: -26, ancho: 2, alto: 24, densidad: 0.3, tipos: ['roble', 'pino', 'arbusto'] }, { x: 84, y: -2.4, ancho: 32, alto: 1.2, densidad: 0.3, tipos: ['arbusto'] },
  { x: 47.6, y: 45, ancho: 12, alto: 1.4, densidad: 0.2, tipos: ['arbusto', 'pino'] }, { x: 95.2, y: 45, ancho: 2.4, alto: 6, densidad: 0.3, tipos: ['palmera', 'arbusto'] },
  { x: -28, y: 40, ancho: 1.8, alto: 11, densidad: 0.35, tipos: ['cipres', 'pino', 'arbusto'] }, { x: -26, y: 40, ancho: 25, alto: 0.6, densidad: 0.5, tipos: ['cipres'] },
  // Valdetoldos: un marco de árboles por detrás de las casas
  { x: -28.4, y: -28, ancho: 27, alto: 2.6, densidad: 0.36, tipos: ['cipres', 'pino', 'roble', 'arbusto'] }, { x: -21, y: 3.4, ancho: 18, alto: 0.8, densidad: 0.3, tipos: ['arbusto'] },
];
/** Árboles puestos a mano, casi todos en hilera. */
export const ARBOLES_ZONA = [
  ...[0, 1, 2, 3].flatMap(f => [0, 1, 2, 3].map(c => ['olivo', -11.2 + c * 2.9 + (f % 2) * 0.4, 24.6 + f * 3.3])), ...[0, 1].flatMap(f => [0, 1, 2].map(c => ['olivo', -9.6 + c * 3, 9 + f * 3.4])),
  ['cipres', -22.6, 17], ['cipres', -14.2, 17], ['cipres', -22.9, 26.6], ['cipres', -12.3, 26.6],
  ['sauce', 52.4, -8.6], ['sauce', 74.4, -10], ['sauce', 53, -20.4],
  ['palmera', 9.6, 79], ['palmera', 10.6, 80.6], ['palmera', 21.6, 77.8], ['palmera', 23.2, 80.4], ['palmera', 12, 86.4], ['palmera', 19.8, 87.2], ['arbusto', 8.4, 83], ['arbusto', 22.8, 84.8], ['arbusto', 16.4, 88],
  ...ALCORNOQUES.map(([x, y]) => ['alcornoque', x, y]), ['palmera', 49.4, 47.6], ['palmera', 57.6, 46.4], ['palmera', 73, 45.6], ['palmera', 50.6, 51.4],
  ['cipres', -12.2, -15.6], ['cipres', -16, -15.6], ['frutal', -4, -7.2], ['frutal', -22, -7.2], ['frutal', -21.7, -16], ['frutal', -6.5, -16], ['arbusto', -27.4, 2.4], ['arbusto', -13.3, -24.7], ['arbusto', -14.9, -24.7],
];

// ---------- Cosas que se miran y se usan. choque: ancho y fondo en unidades del mapa (32 por casilla) ----------
export const COSAS_ZONA = [
  // El prado
  { zona: 'molino', tipo: 'cartel', x: 27.6, y: -2.2, nombre: 'Cartel', texto: ['A la izquierda, el molino. A la derecha, el río y lo que haya detrás.', 'Hoy hace viento. Aquí siempre hace viento: por eso hay un molino.'] },
  { zona: 'molino', tipo: 'muela', x: 17.2, y: -15.6, nombre: 'Piedra de moler', verbo: 'Moler trigo', accion: 'moler', choque: [40, 22], alto3: 1.1 },
  { zona: 'molino', tipo: 'cometas', x: 24.4, y: -14.6, nombre: 'Perchero de cometas', verbo: 'Volar una cometa', accion: 'cometa', choque: [40, 8], alto3: 1.7 },
  { zona: 'molino', tipo: 'banco', x: 21.2, y: -16.6, nombre: 'Banco del trigal', texto: ['El trigo hace olas, como si el mar hubiera subido a ver el prado.'] },
  { zona: 'molino', tipo: 'espantapajaros', x: 28.6, y: -21, nombre: 'Espantapájaros', verbo: 'Mirar', texto: ['Tiene un gorrión en cada hombro. Es evidente que ha cambiado de bando.', 'En el bolsillo guarda una nota: «Vuelvo en cinco minutos».'], choque: [16, 10], alto3: 1.8 },
  { zona: 'molino', tipo: 'colmenas', x: 6.4, y: -11.6, nombre: 'Colmenas de lavanda', verbo: 'Mirar', texto: ['Las abejas van y vienen de la lavanda sin mirarte. Tienen un horario muy apretado.'], choque: [70, 16], alto3: 1 },
  { zona: 'molino', tipo: 'balas', x: 29.4, y: -17.4, choque: [60, 24] },
  // El lago
  { zona: 'puente', tipo: 'cartel', x: 48.6, y: -9.4, nombre: 'Cartel', texto: ['El lago. El agua está fría hasta en agosto y transparente hasta en noviembre.', 'La barca es de todos. Se ruega devolverla mirando hacia la orilla.'] },
  { zona: 'puente', tipo: 'tienda', x: 71, y: -3.4, nombre: 'Tienda de campaña', verbo: 'Acampar', accion: 'acampar', choque: [66, 44], alto3: 1.6 },
  { zona: 'puente', tipo: 'fogata', x: 68, y: -3.6, nombre: 'Fogata', verbo: 'Sentarse', accion: 'fogata', choque: [28, 16], alto3: 0.9 },
  { zona: 'puente', tipo: 'banco', x: 57, y: -5.8, nombre: 'Banco del lago', texto: ['Si te quedas quieto, el lago también. Al fondo, la cascada habla sola.'] },
  { zona: 'puente', tipo: 'aguaPesca', agua: 'lago', x: 60.4, y: -7.9, nombre: '', verbo: 'Pescar en el lago', accion: 'pescar' }, { zona: 'puente', tipo: 'aguaPesca', agua: 'lago', x: 72.6, y: -11.6, nombre: '', verbo: 'Pescar en el lago', accion: 'pescar' },
  { zona: 'puente', tipo: 'roca', x: 49.4, y: -17.4 }, { zona: 'puente', tipo: 'roca', x: 76, y: -14.6 }, { zona: 'puente', tipo: 'roca', x: 66.6, y: -5.6 },
  // El olivar y las ruinas
  { zona: 'olivar', tipo: 'cartel', x: -3.6, y: 17.4, nombre: 'Cartel', texto: ['Olivar viejo. Las ruinas son de antes, y los olivos, de casi antes.', 'Se ruega no mover las estatuas. Alguien ha tachado el «no».'] },
  { zona: 'olivar', tipo: 'prensa', x: -6.4, y: 16.4, nombre: 'Prensa de aceite', verbo: 'Prensar aceitunas', accion: 'prensar', choque: [48, 26], alto3: 1.4 },
  { zona: 'olivar', tipo: 'placa', x: -11.4, y: 21.4, nombre: 'Lápida con letras', verbo: 'Leer', accion: 'placa', choque: [26, 10], alto3: 1 },
  { zona: 'olivar', tipo: 'mosaico', x: MOSAICO.x, y: MOSAICO.y + MOSAICO.alto / 2 + 0.3, nombre: 'Mosaico roto', verbo: 'Mirar', accion: 'mosaico', alto3: 0.4 },
  ...[['pescador', -21.6, 27.6], ['molinera', -13.6, 27.6], ['pastora', -21.6, 33.6], ['viejo', -13.6, 33.6]].map(([id, x, y]) => ({ zona: 'olivar', tipo: 'estatua', id: `estatua_${id}`, estatua: id, x, y, nombre: { pescador: 'El pescador', molinera: 'La molinera', pastora: 'La pastora', viejo: 'El viejo' }[id], verbo: 'Girar', accion: 'estatua', choque: [24, 18], alto3: 1.9 })),
  { zona: 'olivar', tipo: 'cofre', id: 'cofre', x: -17.6, y: 25.8, nombre: 'Trampilla', verbo: 'Abrir', accion: 'cofre', choque: [30, 14], alto3: 0.8 },
  ...[[-8.4, 21.6, 0.5], [-23, 21, 1], [-21, 22.4, 0.3], [-20.4, 37, 0.8], [-14.6, 36.6, 0.45]].map(([x, y, h]) => ({ zona: 'olivar', tipo: 'columna', h, x, y, choque: [18, 12] })),
  // La isla
  { zona: 'embarcadero', tipo: 'hamaca', x: 11.6, y: 81.8, nombre: 'Hamaca', verbo: 'Tumbarse', accion: 'hamaca', choque: [60, 10], alto3: 1 },
  { zona: 'embarcadero', tipo: 'campana', x: 17.6, y: 80.2, nombre: 'Campana del náufrago', verbo: 'Tocar', accion: 'campana', choque: [30, 10], alto3: 1.9 },
  { zona: 'embarcadero', tipo: 'pecio', x: 21, y: 84, nombre: 'Barco varado', verbo: 'Mirar', texto: ['Media barca asoma de la arena. En la proa aún se lee el nombre: «Por si acaso».', 'Dentro han anidado dos cangrejos. Pagan el alquiler en conchas.'], choque: [84, 36], alto3: 1.6 },
  { zona: 'embarcadero', tipo: 'aguaPesca', agua: 'isla', x: 19, y: 74.6, nombre: '', verbo: 'Pescar en la isla', accion: 'pescar' }, { zona: 'embarcadero', tipo: 'aguaPesca', agua: 'isla', x: 14, y: 90.2, nombre: '', verbo: 'Pescar en la isla', accion: 'pescar' },
  { zona: 'embarcadero', tipo: 'roca', x: 8.2, y: 85.6 }, { zona: 'embarcadero', tipo: 'roca', x: 25, y: 82.2 }, { zona: 'embarcadero', tipo: 'roca', x: 12.6, y: 76.6 },
  // El viñedo
  { zona: 'vinedo', tipo: 'cartel', x: -2.6, y: 46.9, nombre: 'Cartel', texto: ['El viñedo viejo. Cada cepa tiene más años que el cartel.', 'Las cañas de abajo son para quien las corte. Las uvas, para quien las encuentre.'] },
  { zona: 'vinedo', tipo: 'lagar', x: -5.4, y: 50.4, nombre: 'Lagar', verbo: 'Mirar', texto: ['Una tina enorme y dos pares de huellas moradas. Aquí se ha pisado mucha uva y se ha reído bastante.', 'En la madera alguien ha tallado un número por cada vendimia. Hay muchos números.'], choque: [64, 34], alto3: 1 },
  { zona: 'vinedo', tipo: 'toneles', x: -13.4, y: 50.2, nombre: 'Toneles', verbo: 'Mirar', texto: ['Das un golpecito. Suena lleno. Das otro. Suena a que ya está bien.'], choque: [70, 26], alto3: 1.1 },
  { zona: 'vinedo', tipo: 'banco', x: -19.6, y: 50, nombre: 'Banco del viñedo', texto: ['A un lado, las cepas en fila. Al otro, el mar. Las cepas son más ordenadas.'] },
  // La sierra
  { zona: 'sierra', tipo: 'cartel', x: 88, y: 23.6, nombre: 'Cartel', texto: ['La sierra. Arriba, la cantera de mármol. Más arriba, el aire.', 'La pizarra sale a tiras. El mármol, a disgustos.'] },
  { zona: 'sierra', tipo: 'grua', x: 99.6, y: 8.6, nombre: 'Grúa de la cantera', verbo: 'Mirar', texto: ['Con esto subían los bloques. La cuerda aguanta. La paciencia de quien tiraba, no consta.'], choque: [30, 20], alto3: 2 },
  { zona: 'sierra', tipo: 'telescopio', x: 111.6, y: 9.6, nombre: 'Catalejo', verbo: 'Mirar', texto: ['Se ve el pueblo entero, del tamaño de una bandeja de pasteles. Tu tejado es el de la izquierda. Más o menos.', 'Si giras un poco, el mar. Si giras mucho, tu propia oreja.'], choque: [18, 12], alto3: 1.5 },
  { zona: 'sierra', tipo: 'banco', x: 108.6, y: 11, nombre: 'Banco del mirador', texto: ['Desde aquí arriba no se oye nada. Bueno, un cencerro. Siempre hay un cencerro.'] },
  { zona: 'sierra', tipo: 'hito', x: 105, y: 19.6, nombre: 'Montón de piedras', verbo: 'Mirar', texto: ['Quien pasa deja una piedra. Dejas la tuya arriba del todo, con mucho cuidado. Aguanta.'], choque: [20, 12], alto3: 0.9 }, { zona: 'sierra', tipo: 'hito', x: 105.6, y: 33.6, choque: [20, 12] },
  // Las salinas
  { zona: 'salinas', tipo: 'cartel', x: 76.6, y: 46.6, nombre: 'Cartel', texto: ['Las salinas. El sol hace casi todo el trabajo y no cobra.', 'Los flamencos no son de adorno. Se ruega no comentar lo de la pata.'] },
  { zona: 'salinas', tipo: 'salero', x: 77.4, y: 49.6, nombre: 'Montones de sal', verbo: 'Mirar', texto: ['Parece nieve, pero te lames un dedo y no. Definitivamente no.'], choque: [56, 30], alto3: 1 },
  { zona: 'salinas', tipo: 'caseta', x: 95.6, y: 48.4, nombre: 'Caseta de la sal', verbo: 'Mirar', texto: ['Dentro hay palas, un sombrero de paja y una nota: «Hoy no hay viento. Vuelvo cuando lo haya».'], choque: [64, 50], alto3: 1.8 },
  { zona: 'salinas', tipo: 'banco', x: 57, y: 50.6, nombre: 'Banco de la costa', texto: ['Te descalzas un momento. La arena está templada. El rato se alarga.'] },
  { zona: 'salinas', tipo: 'aguaPesca', agua: 'mar', x: 56, y: orilla(56) + 0.75, nombre: '', verbo: 'Pescar en el mar', accion: 'pescar' }, { zona: 'salinas', tipo: 'aguaPesca', agua: 'mar', x: 74, y: orilla(74) + 0.75, nombre: '', verbo: 'Pescar en el mar', accion: 'pescar' },
  // La dehesa
  { zona: 'dehesa', tipo: 'cartel', x: 87.6, y: -7.2, nombre: 'Cartel', texto: ['La dehesa. El corcho se saca con cuidado: el árbol se queda, y en unos días tiene otro.', 'Los cerdos son simpáticos. Las bellotas son suyas, pero comparten si pides bien.'] },
  { zona: 'dehesa', tipo: 'chozo', x: 104.6, y: -3.2, nombre: 'Chozo de pastor', verbo: 'Mirar', texto: ['Piedra por fuera y paja por arriba. Dentro cabe una persona, un perro y una siesta.'], choque: [76, 66], alto3: 2 },
  { zona: 'dehesa', tipo: 'abrevadero', x: 89, y: -20, nombre: 'Abrevadero', verbo: 'Mirar', texto: ['El agua está fresca. Un cerdo te mira como si hubiera cola.'], choque: [64, 18], alto3: 0.7 },
  { zona: 'dehesa', tipo: 'corchos', x: 90.6, y: -5.4, nombre: 'Pila de corcho', verbo: 'Mirar', texto: ['Planchas apiladas, secándose al sol. Pesan menos que su sombra.'], choque: [60, 24], alto3: 0.9 },
  { zona: 'dehesa', tipo: 'banco', x: 111, y: -9.6, nombre: 'Banco de la dehesa', texto: ['Una encina, una sombra y nadie que te pida nada. Así se hacen los siglos.'] },
  // Valdetoldos
  { zona: 'toldos', tipo: 'fuentecilla', x: -14.1, y: -6.6, nombre: 'Fuente de los toldos', verbo: 'Beber', accion: 'beber', choque: [66, 58], alto3: 1.5 },
  { zona: 'toldos', tipo: 'tablon', x: -16.7, y: -7.2, nombre: 'Libro de comercios', verbo: 'Consultar', accion: 'registro', id: 'registro', choque: [44, 10], alto3: 1.6 },
  { zona: 'toldos', tipo: 'banco', x: -10.4, y: -7.2, nombre: 'Banco de la plaza', texto: ['Desde aquí se ve quién entra, quién sale y quién dice que solo miraba.'] },
  { zona: 'toldos', tipo: 'banco', x: -5.6, y: 2.4, nombre: 'Banco de la entrada', texto: ['El camino llega hasta aquí un poco cansado y se le pasa al ver los toldos.'] },
  { zona: 'toldos', tipo: 'banco', x: -21.6, y: 2.2, nombre: 'Banco del final', texto: ['Aquí acaban las compras y empiezan las cuentas.'] },
  { zona: 'toldos', tipo: 'banderines', x: -14.1, y: 2.6, id: 'banderines' }, { zona: 'toldos', tipo: 'banderines', x: -14.1, y: -16.4, id: 'banderines2' },
  { zona: 'toldos', tipo: 'carrito', x: -6.4, y: -7.2, nombre: 'Carrito de flores', verbo: 'Oler', texto: ['Huele a lunes por la mañana, pero de los buenos.'], choque: [44, 24], alto3: 1.1 },
  ...[[-12.2, -5.6], [-18.2, -7.2], [-12.6, -17.2], [-21.7, 1.6], [-6.5, 1.9]].map(([x, y]) => ({ zona: 'toldos', tipo: 'farolillo', x, y, choque: [12, 10] })),
  // El almendral
  { zona: 'almendral', tipo: 'cartel', x: 13, y: -34.6, nombre: 'Cartel', texto: ['El almendral. Florece antes que nadie, en pleno frío, porque no sabe esperar.', 'Al este, siguiendo el río: las termas. Más allá, la mina vieja.'] },
  { zona: 'almendral', tipo: 'ermita', x: -9, y: -46, nombre: 'Ermita de las Flores', verbo: 'Mirar', texto: ['Cal blanca, una campana pequeña y una puerta que no se cierra nunca. Dicen que es por si alguien necesita un rato de silencio.', 'Entras, te sientas y sales con la cabeza más ordenada.'], choque: [118, 100], alto3: 2.4 },
  { zona: 'almendral', tipo: 'pozo', x: 15.4, y: -45, nombre: 'Pozo', verbo: 'Beber', accion: 'beber', id: 'pozo', choque: [42, 34], alto3: 1.8 },
  { zona: 'almendral', tipo: 'merienda', x: 3.4, y: -37.6, nombre: 'Mantel de cuadros', verbo: 'Sentarse', texto: ['Alguien ha dejado pan, queso y un vaso para ti. No hay nota. No hace falta.'], alto3: 0.6 },
  { zona: 'almendral', tipo: 'colmenas', x: 21.6, y: -50.6, nombre: 'Colmenas del almendral', verbo: 'Mirar', texto: ['Aquí las abejas trabajan en invierno y descansan en verano. Son las únicas con el calendario bien puesto.'], choque: [70, 16], alto3: 1 },
  { zona: 'almendral', tipo: 'banco', x: 5.2, y: -48.6, nombre: 'Banco de las flores', texto: ['Te cae un pétalo en la rodilla. Luego otro. Decides no moverte hasta juntar diez.'] },
  // Las termas
  { zona: 'termas', tipo: 'cartel', x: 57.6, y: -36.4, nombre: 'Cartel', texto: ['Las termas. El agua sale caliente de la montaña y nadie ha querido saber por qué.', 'Normas: entrar despacio, quejarse de gusto y salir arrugada como una pasa.'] },
  { zona: 'termas', tipo: 'caseta', x: 51, y: -41.6, nombre: 'Caseta de los baños', verbo: 'Mirar', texto: ['Toallas dobladas, zuecos de todos los números menos el tuyo y un letrero: «Si se te olvida la prisa, no la guardamos».'], choque: [64, 50], alto3: 1.8 },
  { zona: 'termas', tipo: 'banco', x: 72, y: -39.4, nombre: 'Banco del vapor', texto: ['El vapor pasa despacio. Por un momento parece que el banco navega.'] },
  { zona: 'termas', tipo: 'hito', x: 66.4, y: -51.6, nombre: 'Montón de piedras', verbo: 'Mirar', texto: ['Están tibias. Las pones, las quitas, las vuelves a poner. Muy relajante.'], choque: [20, 12], alto3: 0.9 },
  // La mina vieja
  { zona: 'mina', tipo: 'cartel', x: 97, y: -39.6, nombre: 'Cartel', texto: ['La mina vieja. Aquí se sacaba carbón para las locomotoras, cuando pasaba el tren.', 'Queda carbón por fuera, entre las rocas. Basta con un pico y no importarte la cara.'] },
  { zona: 'mina', tipo: 'castillete', x: 111, y: -44.6, nombre: 'Castillete', verbo: 'Mirar', texto: ['La rueda todavía gira si sopla fuerte. Bajaba a la gente a trabajar y, lo más importante, la subía después.'], choque: [84, 60], alto3: 2.4 },
  { zona: 'mina', tipo: 'vagoneta', x: 100, y: -45.4, nombre: 'Vagoneta', verbo: 'Mirar', texto: ['Tiene escrito «Rosario» en un lado y un nido de petirrojo dentro. El petirrojo cobra alquiler.'], choque: [56, 26], alto3: 1 },
  { zona: 'mina', tipo: 'bocamina', x: 104, y: -48.4, nombre: 'Boca de la mina', verbo: 'Mirar', texto: ['Está cerrada con tablas. Por las rendijas sale aire fresco y olor a piedra mojada.', 'En una tabla pone: «Volvemos en cinco minutos. 1931».'], choque: [190, 96], alto3: 2.4 },
  { zona: 'mina', tipo: 'banco', x: 90.6, y: -41, nombre: 'Banco de los mineros', texto: ['La madera está negra de tantas tardes. Al levantarte, miras por si acaso.'] },
];
// Colores para el suelo y luces fijas de cada zona: [x, y, altura, fuerza]
export const LUCES_ZONA = { almendral: [], termas: [], mina: [], molino: [[15.2, -14.2, 1.8, 0.7]], puente: [[68, -3.8, 0.8, 1.2], [63, -11.4, 1.6, 0.6]], olivar: [], embarcadero: [[7.5, 59.6, 1.6, 0.6], [14, 70.8, 1.6, 0.6]], vinedo: [[1.4, 46.6, 1.8, 0.7]], sierra: [[82.6, 23.6, 1.8, 0.7]], salinas: [[73.4, 43.9, 1.8, 0.7]], dehesa: [[80.6, -10.9, 1.8, 0.7]], toldos: [[-0.4, 1.1, 1.8, 0.7], [-12.2, -5.4, 2.2, 0.9], [-18.2, -7, 2.2, 0.9], [-12.6, -17.2, 2.2, 0.8], [-21.7, 1.4, 2.2, 0.8], [-6.5, 1.8, 2.2, 0.8]] };

// ---------- Mejoras del pueblo ----------
export const PARQUE = { x: 33, y: 41.8, ancho: 6.4, alto: 2.6 }, COLUMPIO = { x: 31.25, y: 41.45 };
export const FUENTES = [[26.3, 32.9], [48.4, 23.2]], PRISA_AGUA = 1.25, DURA_AGUA = 90;   // tras beber se anda más deprisa durante estos segundos
export const FAROLAS_ZONA = [[30.8, 11.4], [30.6, 3.2], [28.8, -3.2], [22.2, -10], [33.4, -8.8], [48.6, -13], [58.6, -3.4], [71.6, -7.6], [4, 17.2], [-6, 17.2], [-12.8, 18], [-19.4, 23.4]];
