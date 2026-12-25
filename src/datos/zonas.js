// Las zonas que hay más allá del pueblo: el prado del molino, el lago, las ruinas y la isla. Todo en casillas.
// Cada zona lleva el nombre de la obra que la abre (datos/pueblo.js).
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
};
/** ¿Es suelo por el que se puede andar? Solo para lo que queda fuera del pueblo de siempre. */
export function sueloZona(x, y) {
  if (y > 60) return medidaIsla(x, y) < 0.92; const w = Math.sin(x * 0.55) * 0.7, v = Math.sin(y * 0.6) * 0.8;
  if (y < -1) return x > 2.6 + v && x < 79 + v && y > -27.4 + w && medidaLago(x, y) > 1.05;
  return x < -1 && x > -27.6 + v && y > 5.6 + w && y < 38.4 + w;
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

// Bosque de cada zona: se siembra solo, con su propio azar para no mover los árboles de siempre
export const BOSQUES_ZONA = [
  { x: 2, y: -28, ancho: 38, alto: 3, densidad: 0.3, tipos: ['pino', 'roble', 'pino', 'arbusto'] }, { x: 2, y: -26, ancho: 2.4, alto: 24, densidad: 0.35, tipos: ['roble', 'pino', 'arbusto'] },
  { x: 3, y: -4.4, ancho: 22, alto: 3, densidad: 0.26, tipos: ['roble', 'pino', 'arbusto'] }, { x: 30, y: -25, ancho: 9.6, alto: 8, densidad: 0.07, tipos: ['roble', 'frutal', 'arbusto'] }, { x: 12, y: -12, ancho: 10, alto: 6, densidad: 0.06, tipos: ['roble', 'frutal'] },
  { x: 44.6, y: -28, ancho: 34, alto: 3, densidad: 0.4, tipos: ['abeto', 'pino', 'abeto'] }, { x: 45, y: -26, ancho: 6, alto: 11, densidad: 0.2, tipos: ['abeto', 'roble', 'pino', 'arbusto'] }, { x: 75, y: -26, ancho: 4.4, alto: 24, densidad: 0.3, tipos: ['abeto', 'abeto', 'pino', 'arbusto'] },
  { x: 45, y: -4, ancho: 33, alto: 2.8, densidad: 0.26, tipos: ['pino', 'abeto', 'roble', 'arbusto'] }, { x: 52, y: -26, ancho: 4, alto: 5, densidad: 0.2, tipos: ['sauce', 'abeto'] }, { x: 71, y: -26, ancho: 5, alto: 6, densidad: 0.2, tipos: ['abeto', 'pino'] },
  { x: -28, y: 5.6, ancho: 2, alto: 32, densidad: 0.3, tipos: ['cipres', 'pino', 'arbusto'] }, { x: -27, y: 5.4, ancho: 25, alto: 1.6, densidad: 0.35, tipos: ['cipres', 'pino'] }, { x: -27, y: 36.4, ancho: 25, alto: 2, densidad: 0.3, tipos: ['cipres', 'pino', 'arbusto'] },
];
/** Árboles puestos a mano, casi todos en hilera. */
export const ARBOLES_ZONA = [
  ...[0, 1, 2, 3].flatMap(f => [0, 1, 2, 3].map(c => ['olivo', -11.2 + c * 2.9 + (f % 2) * 0.4, 24.6 + f * 3.3])), ...[0, 1].flatMap(f => [0, 1, 2].map(c => ['olivo', -9.6 + c * 3, 9 + f * 3.4])),
  ['cipres', -22.6, 17], ['cipres', -14.2, 17], ['cipres', -22.9, 26.6], ['cipres', -12.3, 26.6],
  ['sauce', 52.4, -8.6], ['sauce', 74.4, -10], ['sauce', 53, -20.4],
  ['palmera', 9.6, 79], ['palmera', 10.6, 80.6], ['palmera', 21.6, 77.8], ['palmera', 23.2, 80.4], ['palmera', 12, 86.4], ['palmera', 19.8, 87.2], ['arbusto', 8.4, 83], ['arbusto', 22.8, 84.8], ['arbusto', 16.4, 88],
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
];
// Colores para el suelo y luces fijas de cada zona: [x, y, altura, fuerza]
export const LUCES_ZONA = { molino: [[15.2, -14.2, 1.8, 0.7]], puente: [[68, -3.8, 0.8, 1.2], [63, -11.4, 1.6, 0.6]], olivar: [], embarcadero: [[7.5, 59.6, 1.6, 0.6], [14, 70.8, 1.6, 0.6]] };

// ---------- Mejoras del pueblo ----------
export const PARQUE = { x: 33, y: 41.8, ancho: 6.4, alto: 2.6 }, COLUMPIO = { x: 31.25, y: 41.45 };
export const FUENTES = [[26.3, 32.9], [48.4, 23.2]], PRISA_AGUA = 1.25, DURA_AGUA = 90;   // tras beber se anda más deprisa durante estos segundos
export const FAROLAS_ZONA = [[30.8, 11.4], [30.6, 3.2], [28.8, -3.2], [22.2, -10], [33.4, -8.8], [48.6, -13], [58.6, -3.4], [71.6, -7.6], [4, 17.2], [-6, 17.2], [-12.8, 18], [-19.4, 23.4]];
