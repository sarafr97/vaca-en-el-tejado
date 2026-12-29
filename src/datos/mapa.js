// El pueblo: todo en casillas (x hacia la derecha, y hacia abajo).
export const LLEGADA = { x: 24.4, y: 39.6 };

export const RIO = { ancho: 3.6, puntos: [[42, -2], [41.6, 5], [44.4, 11], [44.6, 17], [43.2, 22], [40.6, 28], [41, 34], [44.6, 40], [45.4, 47]] };
// El pueblo de siempre, y las zonas que se abren construyendo
export const PUEBLO_W = 60, PUEBLO_H = 44;
/** Línea donde empieza el mar, según la x. El saliente es la punta del faro. */
export const orilla = x => 54 + 1.1 * Math.sin(x * 0.25) + 0.5 * Math.sin(x * 0.11 + 1) + 4.2 * Math.exp(-(((x - 38) / 3.2) ** 2));
export const DESEMBOCADURA = [[45.4, 47], [45.2, 52], [45, 58]];
// Donde estuvieron los pasos cerrados. Ya no cortan nada (salvo el río en 'puente'): solo sirven para sembrar rocas y plantas donde siempre [x, y, ancho, alto]
export const PASOS = { playa: [22.75, 43.5, 2.75, 0.5], bosque: [59.5, 21.75, 0.5, 2.75], molino: [28, -1, 2.5, 2.25], puente: [39, -13.25, 6.75, 2.5], olivar: [-1, 17, 1.25, 3], embarcadero: [6.75, 54, 1.5, 6], vinedo: [-2.5, 47, 4, 2.5], sierra: [81.5, 24, 4, 2.5], salinas: [73.5, 42.75, 2.5, 3], dehesa: [77.5, -10.5, 7.5, 2.5], toldos: [-1, 1.25, 1.25, 3] };
export const PUENTE = { x: 43.6, y: 20, ancho: 7, alto: 2.6 };
export const MUELLE = { x: 38.2, y: 32, ancho: 3.8, alto: 1.6 };
export const PLAZA = { x: 24, y: 21, rx: 6.8, ry: 4.7 };
// ancho en casillas y puntos por los que pasa cada camino
export const CAMINOS = [
  { ancho: 2.2, puntos: [[24, 46], [24.4, 38], [23.4, 32], [24, 25]] },
  { ancho: 1.8, puntos: [[18, 21], [14, 20.4], [10, 19.2], [9, 16.6]] },
  { ancho: 2, puntos: [[29, 20.6], [36, 20.8], [40, 20], [48, 20], [52, 19]] },
  { ancho: 1.6, puntos: [[24, 17.5], [24, 13.6]] },
  { ancho: 1.5, puntos: [[29.4, 19], [33, 16.6], [34, 14.4]] },
  { ancho: 1.5, puntos: [[23.6, 32], [19, 32.4], [15, 32.2], [13, 31.4]] },
  { ancho: 1.7, puntos: [[16, 32.2], [14.7, 32.9], [14.4, 34.4], [14.2, 37]] }, // entrada de la granja
  { ancho: 1.5, puntos: [[24, 30.6], [29, 30.2], [33, 30.6], [37.4, 32]] },
  { ancho: 1.3, puntos: [[52, 19], [54.6, 23], [53, 29], [54.6, 34]] },
  { ancho: 1.4, monte: true, puntos: [[54.6, 23], [57.5, 23.2], [60, 23.2], [64, 22.4], [68, 19], [70.4, 13], [72, 7]] },
  { ancho: 1.2, monte: true, puntos: [[66, 20.8], [69, 26], [70, 32]] },
  // Hacia las zonas de fuera (datos/zonas.js)
  { ancho: 1.5, monte: true, puntos: [[29.4, 19], [29.2, 15], [28.6, 10], [29.2, 5], [29.2, 0], [27, -6], [24, -11], [19, -14], [14.4, -15.2]] },
  { ancho: 1.5, monte: true, puntos: [[27, -6], [31.6, -9.6], [37, -12], [42.3, -12], [47, -11.6], [51, -8], [56, -4.8], [63, -4.6], [69, -5.6], [74, -9]] },
  { ancho: 1.4, monte: true, seco: true, puntos: [[10, 19.2], [5, 18.6], [0, 18.5], [-5, 18.5], [-11, 19.2], [-15.4, 21.4], [-17.4, 25]] },
  { ancho: 1.2, monte: true, seco: true, puntos: [[-11, 19.2], [-16, 17.6], [-18.5, 13]] },
  // A la sierra, las salinas, la dehesa y el viñedo
  { ancho: 1.4, monte: true, puntos: [[69, 26], [74.6, 26], [80, 25.2], [86, 25.2], [92, 22.4], [99, 21], [105, 16.4], [110, 11.4]] },
  { ancho: 1.2, monte: true, puntos: [[99, 21], [102, 26.6], [103, 33], [101, 37.4]] },
  { ancho: 1.3, monte: true, puntos: [[74.6, 26], [77, 32.6], [76.4, 39.4], [74.8, 44.4], [74.6, 47.6]] },
  { ancho: 1.4, monte: true, puntos: [[74, -9], [80, -9.3], [86, -9.2], [92, -7.2], [99, -5.6], [107, -6.2], [113, -10.4]] },
  { ancho: 1.2, monte: true, puntos: [[86, -9.2], [88.4, -14.4], [91, -21.6]] },
  { ancho: 1.4, monte: true, seco: true, puntos: [[3.4, 48.4], [-4, 47.9], [-10, 48.4], [-17, 48.2], [-23.6, 47.4], [-25.2, 44]] },
  // A Valdetoldos y sus calles. Van las últimas para no mover el resto
  { ancho: 1.4, monte: true, calle: true, puntos: [[5, 18.6], [3.2, 16.8], [2.3, 13], [2.5, 8.6], [2.2, 5.4], [0.9, 3.2], [-1, 2.6], [-4, 1.2], [-9, 0.5], [-14, 0.3], [-20, 0.4], [-25, 0.4]] },
  { ancho: 1.9, monte: true, calle: true, puntos: [[-14.1, 0.3], [-14.1, -8], [-14.1, -13], [-14.1, -18.6]] },
  { ancho: 1.6, monte: true, calle: true, puntos: [[-25, -9.7], [-20, -9.5], [-14.1, -9.3], [-8, -9.5], [-3, -9.7]] },
  { ancho: 1.6, monte: true, calle: true, puntos: [[-25, -18.7], [-20, -18.6], [-14.1, -18.6], [-8, -18.6], [-3, -18.7]] },
  // Al almendral, las termas y la mina, y hasta los andenes del tren. nuevo: se abrieron después de sembrar; no mueven ni un árbol de los de antes
  { ancho: 1.4, monte: true, nuevo: true, puntos: [[19, -14], [16.9, -18], [15.2, -22.6], [12.6, -26.8], [11.4, -31.4], [11, -36], [9, -42], [8, -47]] },
  { ancho: 1.3, monte: true, nuevo: true, puntos: [[10.6, -38.6], [17, -41.6], [26, -42.2], [34, -40.6], [41, -40], [48, -40], [55.6, -38]] },
  { ancho: 1.3, monte: true, nuevo: true, puntos: [[51, -8], [49, -13], [48.2, -20], [47.6, -26], [50, -31.4], [54, -36], [60, -38.4]] },
  { ancho: 1.3, monte: true, nuevo: true, puntos: [[60, -38.4], [70, -36.4], [80, -37.6], [90, -38.4], [98.4, -38.2]] },
  { ancho: 1.4, monte: true, nuevo: true, puntos: [[91, -21.6], [92, -26.6], [95.4, -31.4], [98.4, -38.2], [103, -43.4], [104, -46.6]] },
  { ancho: 1.2, monte: true, nuevo: true, puntos: [[-25, 0.4], [-29.6, 0.2]] }, { ancho: 1.2, monte: true, nuevo: true, seco: true, puntos: [[-17.4, 25], [-22.4, 26.8], [-29.6, 28]] },
  { ancho: 1.3, monte: true, nuevo: true, puntos: [[110, 11.4], [115, 13.8], [119.6, 15.8]] }, { ancho: 1.2, monte: true, nuevo: true, puntos: [[10.8, 47.8], [15, 47.9], [20, 47.6], [23.6, 47.4]] },
];
export const HUERTA = { x: 5, y: 21.4, ancho: 9, alto: 6 };   // esquina superior izquierda

// x,y: centro de la base de la fachada. "puerta" es donde se coloca quien llama.
export const EDIFICIOS = [
  { id: 'casa', tipo: 'casa', x: 9, y: 16, ancho: 5.4, fondo: 3.6, nombre: 'Tu casa', estilo: { pared: '#fff1dc', tejado: '#e79a78', puerta: '#6fae9e', postigo: '#8cc3b4', chimenea: true, flores: true }, interior: 'casa' },
  { id: 'local', tipo: 'casa', x: 24, y: 13, ancho: 5.8, fondo: 3.6, nombre: 'Local vacío', estilo: { pared: '#fbe3cf', tejado: '#d98c78', puerta: '#a9826a', postigo: '#d9a58f', toldo: '#f2b8a0', escaparate: true }, interior: 'local' },
  { id: 'pueblo', tipo: 'casa', x: 34, y: 13.8, ancho: 6, fondo: 3.6, nombre: 'Casa del Pueblo', estilo: { pared: '#fff6e6', tejado: '#dd9280', puerta: '#8a7fb0', postigo: '#b2a8d4', reloj: true },
    interior: 'pueblo', texto: 'La Casa del Pueblo. Aquí tienen Bruna su taller y Amadeo su biblioteca.' },
  { id: 'refugio', tipo: 'casa', x: 12.6, y: 31, ancho: 5.4, fondo: 3.2, nombre: 'Refugio de animales', estilo: { pared: '#e6eedd', tejado: '#a9c39a', puerta: '#c98b73', postigo: '#e2b08f', letrero: 'huella' },
    interior: 'refugio', texto: 'El refugio está abierto. Dentro se oye un maullido, un ladrido y algo que mordisquea una zanahoria.' },
  { id: 'vecina', tipo: 'casa', x: 33, y: 29.6, ancho: 4.8, fondo: 3.2, nombre: 'Casa azul', estilo: { pared: '#dcebf0', tejado: '#e2a184', puerta: '#e08f86', postigo: '#7fa9c4', flores: true, chimenea: true },
    interior: 'vecina', texto: 'La casa de Jacinta y Teo. Huele a flores y a merienda.' },
  // Estas las levanta el pueblo: aparecen al terminar la obra (datos/pueblo.js)
  { id: 'geranios', obra: 'geranios', tipo: 'casa', x: 19, y: 30.5, ancho: 4.8, fondo: 3.2, nombre: 'Casa de los geranios', estilo: { pared: '#f8d3d3', tejado: '#dd9280', puerta: '#6f8fc4', postigo: '#7fa9c4', flores: true, chimenea: true },
    interior: 'geranios', texto: 'La casa de Iker. En la puerta hay un ancla que no ancla nada.' },
  { id: 'panaderia', obra: 'panaderia', tipo: 'casa', x: 38.9, y: 18.1, ancho: 5.4, fondo: 3.4, nombre: 'Panadería', estilo: { pared: '#fff1dc', tejado: '#c9a06f', puerta: '#a9826a', postigo: '#e2b08f', toldo: '#f0c27a', escaparate: true, letrero: 'pan', chimenea: true },
    interior: 'panaderia', texto: 'La panadería de Carmela. El olor sale a la calle a buscarte.' },
  { id: 'vivero', obra: 'vivero', tipo: 'casa', x: 51, y: 17, ancho: 4.8, fondo: 3.2, nombre: 'Vivero', estilo: { pared: '#e6eedd', tejado: '#a9c39a', puerta: '#6fae9e', postigo: '#8cc3b4', flores: true, letrero: 'flor' },
    interior: 'vivero', texto: 'El vivero de Salma y Nadia. Hay más macetas que suelo.' },
  { id: 'molino', obra: 'molino', tipo: 'molino', x: 14, y: -15.7, ancho: 3.8, fondo: 3.8, nombre: 'El molino', estilo: { pared: '#fff6e6', tejado: '#d98c78', puerta: '#6f8fc4', postigo: '#7fa9c4', flores: true },
    interior: 'molino', texto: 'El molino de Fermín. Dentro, todo cruje a compás.' },
  // Valdetoldos. lejos: solo se dibujan de cerca. Los dos primeros locales se compran; en los lotes ponen tienda los vecinos (nucleo/comercios.js les da nombre y aspecto)
  { id: 'local2', lejos: true, tipo: 'casa', x: -9.6, y: -1.8, ancho: 5.4, fondo: 3.4, nombre: 'Local en venta', estilo: { pared: '#dcebf0', tejado: '#8fb0cc', puerta: '#a9826a', postigo: '#7fa9c4', toldo: '#8fb0cc', escaparate: true }, interior: 'local2' },
  { id: 'local3', lejos: true, tipo: 'casa', x: -18.6, y: -11, ancho: 5.4, fondo: 3.4, nombre: 'Local en venta', estilo: { pared: '#fbe9ae', tejado: '#e79a78', puerta: '#6fae9e', postigo: '#8cc3b4', toldo: '#e3b04f', escaparate: true, chimenea: true }, interior: 'local3' },
  ...[[-3.4, -1.8], [-9.6, -11], [-18.6, -1.8], [-3.4, -11], [-24.8, -11], [-24.8, -1.8], [-9.6, -20.2], [-18.6, -20.2], [-3.4, -20.2], [-24.8, -20.2]].map(([x, y], i) => ({ id: `c${i + 1}`, obra: `c${i + 1}`, lote: true, lejos: true, tipo: 'casa', x, y, ancho: 5.4, fondo: 3.4, nombre: '', texto: '', estilo: { escaparate: true }, interior: `c${i + 1}` })),
];

// Colores y añadidos para cambiar la fachada de cualquier edificio
export const FACHADA = {
  colores: {
    pared: ['#fff1dc', '#fbe3cf', '#fff6e6', '#e6eedd', '#dcebf0', '#f8d3d3', '#e6dcf0', '#fbe9ae'],
    tejado: ['#e79a78', '#d98c78', '#dd9280', '#a9c39a', '#e2a184', '#8fb0cc', '#a592c0', '#c9a06f'],
    puerta: ['#6fae9e', '#a9826a', '#8a7fb0', '#c98b73', '#e08f86', '#6f8fc4', '#e3b04f', '#7d5a63'],
    postigo: ['#8cc3b4', '#d9a58f', '#b2a8d4', '#e2b08f', '#7fa9c4', '#f0a9b4', '#f0d08a', '#fffaf2'],
  },
  nombres: { pared: 'Pared', tejado: 'Tejado', puerta: 'Puerta', postigo: 'Contraventanas' },
  extras: [['flores', 'Flores en las ventanas'], ['chimenea', 'Chimenea'], ['toldo', 'Toldo']],
};

// Objetos sueltos colocados a mano. Los que llevan "texto" o "accion" se pueden usar.
export const DECORACION = [
  { tipo: 'fuente', x: 24, y: 21.9, nombre: 'Fuente', verbo: 'Pedir un deseo', accion: 'fuente' },
  { tipo: 'cartel', id: 'cartel', x: 26.4, y: 36.4, nombre: 'Cartel', verbo: 'Leer', accion: 'bienvenida' },
  { tipo: 'cartel', x: 38, y: 22.3, nombre: 'Cartel', verbo: 'Leer', texto: ['Al otro lado del puente: el bosque.', 'Camina despacio, que las ardillas se asustan.'] },
  { tipo: 'puesto', id: 'puesto', x: 16.2, y: 19, nombre: 'Puesto del pueblo', verbo: 'Comprar y vender', accion: 'puesto' },
  { tipo: 'cartel', x: 15.2, y: 22.8, nombre: 'Cartel', verbo: 'Leer', texto: ['La huerta: ponte sobre una parcela y pulsa E. Primero se prepara la tierra, luego se planta y después se riega.', 'Lo regado crece cada noche. Si un día se te olvida, la planta espera sin estropearse.', 'Alguien ha añadido a lápiz: «Cuatro iguales en cuadrado, bien maduras, y paciencia».'] },
  { tipo: 'cartel', x: 36, y: 33.6, nombre: 'Cartel', verbo: 'Leer', texto: ['Muelle del río. Se puede pescar desde el borde. Amadeo suele estar aquí, por si te falta una caña.'] },
  { tipo: 'buzon', x: 12.6, y: 17.2, nombre: 'Buzón', verbo: 'Mirar', id: 'buzon', accion: 'buzon', texto: ['Vacío, salvo por una postal sin firma: «Qué alegría ver luz en esa casa».'] },
  { tipo: 'cartel', id: 'granja', x: 16.5, y: 34, nombre: 'Cartel', verbo: 'Leer', texto: ['La granja. Aquí caben un gallinero, un establo y un colmenar: acércate a cada estaca para construirlo.', 'Da de comer en el comedero, abre la puerta del prado y dedica un rato a cada animal. Si un día no puedes venir, no pasa nada: te esperan.'] },
  { tipo: 'banco', x: 19.8, y: 18.2, nombre: 'Banco', verbo: 'Descansar', texto: ['Te sientas un momento. El agua de la fuente suena bajito.'] },
  { tipo: 'banco', x: 28.4, y: 24.8, nombre: 'Banco', verbo: 'Descansar', texto: ['Desde aquí se ve toda la plaza. Hay sitio para mucha gente.'] },
  { tipo: 'tablon', id: 'tablon', x: 21.9, y: 17, nombre: 'Tablón', verbo: 'Leer recados', accion: 'tablon' },
  { tipo: 'aguaPesca', id: 'pesca', x: 40.7, y: 32.6, nombre: '', verbo: 'Pescar', accion: 'pescar' },
  { tipo: 'aguaPesca', x: 45, y: 25.4, nombre: '', verbo: 'Pescar', accion: 'pescar' },
  { tipo: 'tronco', x: 51, y: 28, nombre: 'Tronco caído', verbo: 'Mirar', texto: ['Entre el musgo crecen setas y alguna frambuesa. Cada mañana salen cosas nuevas por aquí.'] },
  { tipo: 'barca', x: 41.2, y: 34.4 },
  ...[[22.7, 34.4], [26.4, 28.4], [17.4, 22.6], [30.6, 22.6], [20.6, 16.4], [27.4, 16.4], [13, 18.6], [39.2, 22.4], [48, 18.4], [31, 32]].map(([x, y]) => ({ tipo: 'farola', x, y })),
  ...[[6.8, 16.5], [11.2, 16.5], [22.2, 13.5], [25.9, 13.5], [31.6, 14.4], [35.5, 14.4], [31.2, 30.1], [10.6, 31.5]].map(([x, y]) => ({ tipo: 'maceta', x, y })),
  ...[[4.4, 12], [11.7, 7.6], [20.8, 8], [38, 11.6], [31.4, 6.6], [28.1, 38.8]].map(([x, y]) => ({ tipo: 'cipres', x, y })),
  ...[[7.2, 29.6], [17.5, 25.8], [27.5, 35.4], [2.6, 21.2], [37.1, 27.8]].map(([x, y]) => ({ tipo: 'frutal', x, y })),
  ...[[6.4, 8.6], [28.6, 27], [25.8, 5.6], [9, 9.4]].map(([x, y]) => ({ tipo: 'roble', x, y })),
  ...[[31, 17.4], [27.2, 8.6], [20.2, 14.6], [8.6, 31.4], [15.9, 26.4], [35.8, 30], [22.4, 27.2]].map(([x, y]) => ({ tipo: 'arbusto', x, y })),
  ...[[51.4, 27.4], [55.8, 31.4], [49.6, 24]].map(([x, y]) => ({ tipo: 'setas', x, y })),
  { tipo: 'cruces', id: 'cruces', x: 15.3, y: 24.6, nombre: 'Mesa de cruces', verbo: 'Cruzar plantas', accion: 'cruces' },
  { tipo: 'plano', id: 'plano', x: 25.9, y: 17, nombre: 'Plano del pueblo', verbo: 'Mirar', accion: 'plano' },
  { tipo: 'taller', id: 'banco_trabajo', x: 33.9, y: 18.5, nombre: 'Banco de trabajo', verbo: 'Trabajar', accion: 'taller' },
  // La playa
  ...[[10.6, 49.6], [18.4, 51], [29.6, 50.4]].map(([x, y], i) => ({ tipo: 'sombrilla', i, x, y })),
  { tipo: 'barcaArena', x: 13.6, y: 51.6, nombre: 'Barca varada', verbo: 'Mirar', texto: ['Se llama «Mañana». Alguien dice que saldrá a navegar con ella mañana. Lleva años diciéndolo.'] },
  { tipo: 'banco', x: 28.2, y: 47.8, nombre: 'Banco', verbo: 'Descansar', texto: ['El mar viene y va. No parece tener prisa, y al rato tú tampoco.'] },
  { tipo: 'castillo', x: 21, y: 52, nombre: 'Castillo de arena', verbo: 'Mirar', texto: ['Tiene foso, tres torres y una bandera hecha con una ramita. Alguien ha escrito: «Se alquila».'] },
  { tipo: 'aguaPesca', mar: true, x: 16, y: orilla(16) + 0.75, nombre: '', verbo: 'Pescar en el mar', accion: 'pescar' },
  { tipo: 'aguaPesca', mar: true, x: 27.4, y: orilla(27.4) + 0.75, nombre: '', verbo: 'Pescar en el mar', accion: 'pescar' },
  ...[[2.4, 47.2], [5.6, 53.4], [33.8, 53.6], [35.2, 57], [41, 56.4], [42.4, 49], [8, 45.6]].map(([x, y]) => ({ tipo: 'roca', x, y })),
  // El bosque hondo
  { tipo: 'abuelo', id: 'abuelo', x: 70, y: 32.4, nombre: 'El roble abuelo', verbo: 'Mirar', texto: ['Harían falta seis personas para abrazarlo. En el tronco hay nombres tallados, algunos de hace cien años.', 'Pones la mano en la corteza. Está tibia. Parece que el bosque entero respira un poco más despacio.'] },
  ...[[66.4, 31.2], [67.2, 35.2], [70, 36.6], [73, 35], [73.6, 31]].map(([x, y]) => ({ tipo: 'menhir', x, y })),
  { tipo: 'tronco', x: 64.6, y: 26, nombre: 'Tronco con luces', verbo: 'Mirar', texto: ['De día parece un tronco cualquiera. De noche, las setas que crecen encima dan luz azul.'] },
  ...[[63, 20.6], [68.6, 23.4], [66.2, 28.6], [73.4, 10.6], [70.4, 16.2]].map(([x, y]) => ({ tipo: 'setasLuna', x, y })),
];

// Zonas donde el bosque se siembra solo. densidad: árboles por casilla.
export const BOSQUES = [
  { x: 47.6, y: 1, ancho: 12, alto: 43, densidad: 0.17, tipos: ['roble', 'roble', 'pino', 'arbusto'] },
  { x: 0, y: 1.6, ancho: 40, alto: 5.4, densidad: 0.2, tipos: ['pino', 'roble', 'pino', 'arbusto'] },
  { x: 0, y: 7, ancho: 2.8, alto: 33, densidad: 0.26, tipos: ['roble', 'pino', 'arbusto'] },
  { x: 17, y: 42.6, ancho: 4.4, alto: 1.2, densidad: 0.3, tipos: ['arbusto'] },
  { x: 0, y: 43, ancho: 16, alto: 0.8, densidad: 0.3, tipos: ['arbusto'] },   // delante del prado, nada que lo tape
  { x: 28, y: 42.6, ancho: 10, alto: 1.2, densidad: 0.3, tipos: ['arbusto'] },   // delante de la parcela del río, igual
  { x: 38.4, y: 40.6, ancho: 2.8, alto: 3.2, densidad: 0.3, tipos: ['roble', 'pino', 'arbusto'] },
  { x: 60.8, y: 1, ancho: 20.6, alto: 42.4, densidad: 0.19, tipos: ['roble', 'pino', 'abeto', 'abeto', 'arbusto'] },   // el bosque hondo
  { x: 58.8, y: 1, ancho: 1.6, alto: 20, densidad: 1.2, tipos: ['arbusto'], ralo: 6 }, { x: 58.8, y: 25, ancho: 1.6, alto: 18.4, densidad: 1.2, tipos: ['arbusto'], ralo: 6 },   // antes, una muralla de zarzas; ralo: solo se planta una de cada seis
  { x: 1, y: 44.6, ancho: 20, alto: 1.4, densidad: 0.16, tipos: ['pino', 'arbusto'] }, { x: 27.6, y: 44.6, ancho: 14, alto: 1.4, densidad: 0.16, tipos: ['arbusto'] },   // las dunas
];
// Claros sin árboles dentro del bosque: x, y, radio
export const CLAROS = [[52, 19, 3], [53, 29, 3], [54.6, 34.4, 2.6], [70, 33.4, 4.4], [72, 5, 4.6]];
// Nombres que aparecen en el mapa del menú
// El cuarto dato es la obra que hace falta para que aparezca
export const ROTULOS = [
  ['Tablón', 21.9, 14.8], ['Puesto', 16.2, 15.6], ['Tu casa', 9, 11.4], ['Local vacío', 24, 8.4], ['Casa del Pueblo', 34, 8.4], ['Plaza', 24, 26.6], ['Huerta', 9.5, 24.6],
  ['Casa azul', 33, 25.4], ['Refugio', 12.6, 26.6], ['Granja', 9.4, 38.4], ['Muelle', 37.6, 34.6], ['Bosque', 53.6, 15], ['Entrada', 24.4, 42.4], ['Parcela del río', 33.2, 37.2], ['Parcela', 19.2, 36.6], ['Prado alto', 16.2, 10],
  ['Geranios', 19.6, 29.8, 'geranios'], ['Panadería', 39.4, 12, 'panaderia'], ['Vivero', 51, 11.8, 'vivero'], ['Playa', 16, 48, 'playa'], ['Faro', 38, 51.4, 'faro'], ['Bosque hondo', 70, 24.6, 'bosque'], ['Roble abuelo', 70, 38, 'bosque'], ['Cueva', 72, 2.2, 'cueva'],
  ['Molino', 14, -21.6, 'molino'], ['Lavanda', 7.4, -11.6, 'molino'], ['Trigal', 23, -26.6, 'molino'], ['Petanca', 34.4, -6.6, 'petanca'], ['Lago', 63, -14.6, 'puente'], ['Cascada', 63.6, -24.4, 'puente'], ['Acampada', 70, -2.6, 'puente'], ['Olivar', -6, 29, 'olivar'], ['Teatro romano', -18.5, 8, 'olivar'], ['Mosaico', -17.6, 31, 'olivar'], ['Isla', 16, 82, 'embarcadero'], ['Embarcadero', 7.5, 61.4, 'embarcadero'], ['Parque', 33, 40.4, 'parque'],
  ['Viñedo', -7, 44, 'vinedo'], ['Sierra', 103, 28.6, 'sierra'], ['Cantera', 93, 2.6, 'sierra'], ['Salinas', 87, 48.4, 'salinas'], ['Dehesa', 100, -21.4, 'dehesa'], ['Valdetoldos', -14, -26, 'toldos'],
  ['El almendral', 6, -53.4, 'almendral'], ['Las termas', 62, -53, 'termas'], ['La mina', 104, -55.4, 'mina'],
];
