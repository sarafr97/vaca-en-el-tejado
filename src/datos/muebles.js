// Muebles: w y f son ancho y fondo en casillas. tipo: 'alfombra' se pisa, 'pared' se cuelga.
// accion: lo que hace al usarlo. colores: el primero es el de serie.
const MADERAS = ['#d3a578', '#a9826a', '#f3e4cc', '#8cc3b4', '#8a7fb0', '#f08f7c'];
const TELAS = ['#8fc1dd', '#f4a89a', '#a9d6bd', '#ffdf98', '#b79ad3', '#fbf1e2', '#7d76a3'];
export const MUEBLES = {
  cama: { nombre: 'Cama', w: 2, f: 3, precio: 90, colores: TELAS, accion: 'dormir', verbo: 'Dormir' },
  fogones: { nombre: 'Cocina', w: 2, f: 1, precio: 120, colores: ['#a9d6bd', '#f4a89a', '#8fc1dd', '#fbf1e2', '#ffdf98'], accion: 'cocinar', verbo: 'Cocinar' },
  encimera: { nombre: 'Encimera', w: 2, f: 1, precio: 45, colores: ['#a9d6bd', '#f4a89a', '#8fc1dd', '#fbf1e2', '#ffdf98'] },
  mesa: { nombre: 'Mesa', w: 2, f: 2, precio: 40, colores: MADERAS },
  mesita: { nombre: 'Mesita', w: 1, f: 1, precio: 22, colores: MADERAS },
  silla: { nombre: 'Silla', w: 1, f: 1, precio: 18, colores: MADERAS },
  sofa: { nombre: 'Sofá', w: 3, f: 1, precio: 110, colores: TELAS },
  butaca: { nombre: 'Butaca', w: 1, f: 1, precio: 55, colores: TELAS },
  comoda: { nombre: 'Cómoda', w: 2, f: 1, precio: 60, colores: MADERAS },
  estanteria: { nombre: 'Estantería', w: 2, f: 1, precio: 75, colores: MADERAS },
  espejo: { nombre: 'Espejo', w: 1, f: 1, precio: 50, colores: MADERAS, accion: 'espejo', verbo: 'Cambiar de aspecto' },
  lampara: { nombre: 'Lámpara', w: 1, f: 1, precio: 35, colores: ['#ffdf98', '#f4a89a', '#a9d6bd', '#fbf1e2'], luz: 105 },
  planta: { nombre: 'Planta', w: 1, f: 1, precio: 20, colores: ['#d98f72', '#8fc1dd', '#fbf1e2', '#ffdf98', '#b79ad3'] },
  jarron: { nombre: 'Flores', w: 1, f: 1, precio: 16, colores: ['#f59db0', '#ffd766', '#fffaf0', '#c3a4e0', '#ff9d7a'] },
  mostrador: { nombre: 'Mostrador', w: 3, f: 1, precio: 85, colores: MADERAS, accion: 'negocio', verbo: 'Tu negocio' },
  cafetera: { nombre: 'Cafetera', w: 2, f: 1, precio: 130, colores: ['#e88a78', '#a9d6bd', '#8fc1dd', '#fbf1e2', '#8a7fb0'] },
  cubos: { nombre: 'Cubos de flores', w: 2, f: 1, precio: 70, colores: ['#9cc4d6', '#f4a89a', '#a9d6bd', '#ffdf98'] },
  expositor: { nombre: 'Expositor', w: 2, f: 1, precio: 80, colores: MADERAS },
  pizarra: { nombre: 'Pizarra', w: 1, f: 1, precio: 34, colores: MADERAS },
  alfombra: { nombre: 'Alfombra', w: 3, f: 2, precio: 38, colores: TELAS, tipo: 'alfombra' },
  alfombrin: { nombre: 'Alfombra redonda', w: 2, f: 2, precio: 30, colores: TELAS, tipo: 'alfombra' },
  cuadro: { nombre: 'Cuadro', w: 1, f: 1, precio: 24, colores: TELAS, tipo: 'pared' },
  ventana: { nombre: 'Ventana', w: 2, f: 1, precio: 30, colores: ['#fffaf0', '#d3a578', '#8cc3b4', '#f4a89a'], tipo: 'pared' },
  guirnalda: { nombre: 'Guirnalda de luces', w: 2, f: 1, precio: 34, colores: ['#ffd76a', '#f4a89a', '#a9d6bd', '#b79ad3'], tipo: 'pared', luz: 80 },
  pecera: { nombre: 'Pecera', w: 1, f: 1, precio: 95, colores: ['#f0914b', '#6fb0a8', '#b79ad3', '#e8607c'] },
  balda: { nombre: 'Balda', w: 2, f: 1, precio: 28, colores: MADERAS, tipo: 'pared' },
  camita: { nombre: 'Camita de mascota', w: 1, f: 1, precio: 26, colores: TELAS },
  telar: { nombre: 'Telar', w: 2, f: 1, precio: 160, colores: MADERAS, accion: 'tejer', verbo: 'Tejer' },
  // De los oficios nuevos
  vitrina: { nombre: 'Vitrina', w: 2, f: 1, precio: 140, colores: ['#8cc3b4', '#f4a89a', '#8fc1dd', '#b79ad3', '#d3a578'], luz: 70 },
  juguetes: { nombre: 'Balda de juguetes', w: 2, f: 1, precio: 110, colores: MADERAS },
  cacharros: { nombre: 'Balda de cerámica', w: 2, f: 1, precio: 105, colores: MADERAS },
  frascos: { nombre: 'Balda de frascos', w: 2, f: 1, precio: 115, colores: MADERAS },
  caballito: { nombre: 'Caballito de madera', w: 1, f: 1, precio: 75, colores: ['#e6c49c', '#fffaf2', '#8fc1dd', '#f4a89a', '#b79ad3'] },
  torno: { nombre: 'Torno de alfarero', w: 2, f: 1, precio: 130, colores: MADERAS },
  // Para llenar las habitaciones nuevas
  banera: { nombre: 'Bañera', w: 2, f: 1, precio: 140, colores: ['#fffaf2', '#f4a89a', '#a9d6bd', '#8fc1dd', '#ffdf98', '#b79ad3'], accion: 'banar', verbo: 'Darse un baño' },
  lavabo: { nombre: 'Lavabo con espejo', w: 1, f: 1, precio: 65, colores: ['#a9d6bd', '#f4a89a', '#8fc1dd', '#fbf1e2', '#d3a578'] },
  armario: { nombre: 'Armario', w: 2, f: 1, precio: 95, colores: MADERAS },
  escritorio: { nombre: 'Escritorio', w: 2, f: 1, precio: 85, colores: MADERAS },
  hogar: { nombre: 'Chimenea', w: 2, f: 1, precio: 180, colores: ['#e6dacd', '#d98f72', '#8a7fb0', '#fbf1e2', '#8cc3b4'], luz: 110 },
  piano: { nombre: 'Piano', w: 2, f: 1, precio: 260, colores: ['#6b4a3c', '#d3a578', '#fffaf2', '#5a4668', '#8cc3b4'], accion: 'piano', verbo: 'Tocar el piano' },
  // fijo: no se vende ni va al baúl. Sale al construir la planta de arriba
  escalera: { nombre: 'Escalera', w: 3, f: 1, precio: 0, tejido: true, fijo: true, colores: MADERAS, accion: 'escalera', verbo: 'Subir' },
  // No están en el catálogo (tejido): son de Salma, premios de misiones o cosas de la cueva
  limonero: { nombre: 'Limonero', w: 1, f: 1, precio: 70, tejido: true, colores: ['#d98f72', '#8fc1dd', '#fbf1e2', '#ffdf98', '#b79ad3'] },
  helecho: { nombre: 'Helecho', w: 1, f: 1, precio: 45, tejido: true, colores: ['#fbf1e2', '#d98f72', '#8fc1dd', '#ffdf98', '#b79ad3'] },
  timon: { nombre: 'Timón', w: 1, f: 1, precio: 0, tejido: true, colores: MADERAS, tipo: 'pared' },
  lamparacristal: { nombre: 'Lámpara de cristal', w: 1, f: 1, precio: 0, tejido: true, colores: ['#b08cf0', '#8fb8ff', '#8fe0e6', '#f7a3c0'], luz: 105 },
  // De los mercadillos de cada fiesta
  coronaflores: { nombre: 'Corona de flores', w: 1, f: 1, precio: 0, tejido: true, colores: ['#f59db0', '#ffd766', '#c3a4e0', '#fffaf0'], tipo: 'pared' },
  arcoflores: { nombre: 'Arco de flores', w: 2, f: 1, precio: 0, tejido: true, colores: ['#f59db0', '#ffd766', '#c3a4e0', '#fffaf0'] },
  tumbona: { nombre: 'Tumbona', w: 1, f: 2, precio: 0, tejido: true, colores: TELAS },
  farolillos: { nombre: 'Farolillos', w: 2, f: 1, precio: 0, tejido: true, colores: ['#f4934f', '#f4a89a', '#8fc1dd', '#a9d6bd'], tipo: 'pared', luz: 80 },
  calabazafarol: { nombre: 'Calabaza farol', w: 1, f: 1, precio: 0, tejido: true, colores: ['#f0914b', '#e8a94f', '#f3e4cc', '#8fb573'], luz: 80 },
  barril: { nombre: 'Barril', w: 1, f: 1, precio: 0, tejido: true, colores: MADERAS },
  arbolito: { nombre: 'Árbol de Navidad', w: 1, f: 1, precio: 0, tejido: true, colores: ['#5fa277', '#8fc1b0', '#f5f8f6', '#f4a89a'], luz: 105 },
  calcetin: { nombre: 'Calcetines de Navidad', w: 1, f: 1, precio: 0, tejido: true, colores: ['#d9534f', '#5fa277', '#8fc1dd', '#ffdf98'], tipo: 'pared' },
  coronanavidad: { nombre: 'Corona de Navidad', w: 1, f: 1, precio: 0, tejido: true, colores: ['#5fa277', '#8fc1b0', '#f5f8f6'], tipo: 'pared' },
  munequito: { nombre: 'Muñeco de nieve', w: 1, f: 1, precio: 0, tejido: true, colores: ['#e2604f', '#8fc1dd', '#a9d6bd', '#ffdf98'] },
  // De los sucesos sorpresa: la furgoneta, la bruja, el correo y los premios del Diario
  radio: { nombre: 'Radio', w: 1, f: 1, precio: 0, tejido: true, colores: ['#e8806f', '#8cc3b4', '#8fc1dd', '#ffdf98', '#a9826a'], accion: 'radio', verbo: 'Escuchar la radio' },
  gnomo: { nombre: 'Gnomo que mira', w: 1, f: 1, precio: 0, tejido: true, colores: ['#e2604f', '#6fa877', '#8a7fb0', '#f2c14e'] },
  flamenco: { nombre: 'Flamenco de jardín', w: 1, f: 1, precio: 0, tejido: true, colores: ['#f58fa8', '#f4a89a', '#8fc1dd', '#ffdf98'] },
  lavalampara: { nombre: 'Lámpara de lava', w: 1, f: 1, precio: 0, tejido: true, colores: ['#f2745f', '#b08cf0', '#6fd0c0', '#f5b84a'], luz: 90 },
  globos: { nombre: 'Ramo de globos', w: 1, f: 1, precio: 0, tejido: true, colores: ['#e8705c', '#8fc1dd', '#f59db0', '#f2c14e'] },
  caldero: { nombre: 'Caldero', w: 1, f: 1, precio: 0, tejido: true, colores: ['#5b5068', '#4f6b62', '#8a5a44'], luz: 70 },
  telescopio: { nombre: 'Telescopio', w: 1, f: 1, precio: 0, tejido: true, colores: ['#7d9cc0', '#d9a94e', '#e8806f', '#8cc3b4'] },
  veleta: { nombre: 'Veleta', w: 1, f: 1, precio: 0, tejido: true, colores: ['#d9a94e', '#7d9cc0', '#e2604f', '#5a5068'] },
  cofre: { nombre: 'Cofre del tesoro', w: 1, f: 1, precio: 0, tejido: true, colores: MADERAS },
  ovnilampara: { nombre: 'Lámpara platillo', w: 1, f: 1, precio: 0, tejido: true, colores: ['#c9d4e6', '#a9d6bd', '#e8c9f0', '#ffdf98'], luz: 120 },
  // De la huerta rara
  macetahibrida: { nombre: 'Maceta indecisa', w: 1, f: 1, precio: 0, tejido: true, colores: ['#e8806f', '#8fc1dd', '#8a7fb0', '#f2c14e'] },
  sillonfresa: { nombre: 'Sillón fresa', w: 1, f: 1, precio: 0, tejido: true, colores: ['#ec4f5c', '#fff1ea', '#f59db0', '#8a4fae'] },
  calabazavaca: { nombre: 'Calabaza que muge', w: 1, f: 1, precio: 0, tejido: true, colores: ['#4a3b45', '#a9764f', '#e8607c', '#5f78cc'] },
  // Para las fotos
  marco: { nombre: 'Marco de fotos', w: 1, f: 1, precio: 25, colores: ['#b98a5f', '#fffaf2', '#6b5560', '#8cc3b4', '#f08f7c', '#f2c14e'], tipo: 'pared' },
  tendedero: { nombre: 'Tendedero de fotos', w: 2, f: 1, precio: 0, tejido: true, colores: ['#e8806f', '#8fc1dd', '#f2c14e', '#a9d6bd'], tipo: 'pared' },
  tripode: { nombre: 'Cámara antigua', w: 1, f: 1, precio: 0, tejido: true, colores: ['#a9764f', '#6b5560', '#8a7fb0'] },
  // Para fuera de casa: se ponen al construir, en «Huerta y animales». casa: el edificio de la granja que hacen
  gallinerito: { nombre: 'Gallinero', w: 3, f: 2, precio: 60, colores: ['#f4c9a4'], casa: 'gallinero', fuera: true },
  establito: { nombre: 'Establo', w: 5, f: 3, precio: 180, colores: ['#fff4e2'], casa: 'establo', fuera: true },
  colmenita: { nombre: 'Colmena', w: 1, f: 1, precio: 90, colores: ['#f6c95a', '#8fc1dd', '#f4a89a', '#a9d6bd'], casa: 'colmenar', fuera: true },
  comederito: { nombre: 'Comedero', w: 2, f: 1, precio: 35, colores: ['#c99b72'], fuera: true },
  // Se hacen en el telar: no se venden
  puf: { nombre: 'Puf de lana', w: 1, f: 1, precio: 0, tejido: true, colores: ['#f2c14e', ...TELAS] },
  tapiz: { nombre: 'Tapiz', w: 1, f: 1, precio: 0, tejido: true, colores: ['#8a7fb0', ...TELAS], tipo: 'pared' },
  alfombralana: { nombre: 'Alfombra de lana', w: 3, f: 2, precio: 0, tejido: true, colores: ['#fbf1e2', ...TELAS.filter(c => c !== '#fbf1e2')], tipo: 'alfombra' },
};
export const SUELOS = [
  { id: 'tablas', nombre: 'Tablas' }, { id: 'baldosas', nombre: 'Baldosas' }, { id: 'damero', nombre: 'Damero' }, { id: 'espiga', nombre: 'Espiga' },
];
export const COLORES_SUELO = ['#e0b98f', '#c79a77', '#f0dcc0', '#e2a78c', '#b9d2c4', '#c3cfe0', '#d9c3dd'];
export const PAREDES = [
  { id: 'lisa', nombre: 'Lisa' }, { id: 'rayas', nombre: 'Rayas' }, { id: 'lunares', nombre: 'Lunares' }, { id: 'zocalo', nombre: 'Con zócalo' },
];
export const COLORES_PARED = ['#fdebd3', '#f8d3c5', '#d5e8d8', '#cfe3ee', '#e2d8ee', '#fbe6a9', '#fffaf2'];
// Tamaños de cada interior: ancho, fondo y precio de la ampliación
export const NIVELES = [{ ancho: 8, fondo: 6 }, { ancho: 10, fondo: 7, precio: 250 }, { ancho: 13, fondo: 8, precio: 600 }];
// Las habitaciones de los lados son más pequeñas. Las de arriba miden siempre lo mismo que las de debajo
export const ESCALERA_OBRA = { madera: 16 }; // lo que cuesta la escalera de una casa construida
export const NIVELES_ALA = [{ ancho: 5, fondo: 5 }, { ancho: 7, fondo: 6, precio: 180 }, { ancho: 9, fondo: 7, precio: 380 }];
/** Lo que se le puede añadir a tu casa. lado: -1 izquierda, 1 derecha, 0 en el centro. antes: lo que hace falta tener ya. */
export const SALAS = {
  principal: { nombre: 'Sala', corto: 'Sala', planta: 0, lado: 0 },
  izq: { nombre: 'Habitación izquierda', corto: 'Izquierda', planta: 0, lado: -1, usa: { madera: 14, piedra: 8 }, precio: 250 },
  der: { nombre: 'Habitación derecha', corto: 'Derecha', planta: 0, lado: 1, usa: { madera: 14, piedra: 8 }, precio: 250 },
  alta: { nombre: 'Sala de arriba', corto: 'Arriba', planta: 1, lado: 0, usa: { madera: 26, piedra: 12 }, precio: 500 },
  altaIzq: { nombre: 'Arriba, a la izquierda', corto: 'Arriba izquierda', planta: 1, lado: -1, sobre: 'izq', antes: ['alta', 'izq'], usa: { madera: 14, piedra: 8 }, precio: 250 },
  altaDer: { nombre: 'Arriba, a la derecha', corto: 'Arriba derecha', planta: 1, lado: 1, sobre: 'der', antes: ['alta', 'der'], usa: { madera: 14, piedra: 8 }, precio: 250 },
};
export const BAUL_INICIAL = { silla: 1, planta: 1, cuadro: 1 };
const m = (id, x, y, g = 0, c) => ({ id, x, y, g, c: c || MUEBLES[id].colores[0] });
export const INTERIORES = {
  casa: () => ({ nivel: 0, suelo: { tipo: 'tablas', color: '#e0b98f' }, pared: { tipo: 'zocalo', color: '#fdebd3' }, muebles: [m('cama', 0, 0), m('fogones', 6, 0), m('ventana', 3, -1), m('mesa', 5, 3), m('silla', 4, 3, 1), m('alfombrin', 2, 3), m('espejo', 2, 0)] }),
  local: () => ({ nivel: 1, suelo: { tipo: 'baldosas', color: '#f0dcc0' }, pared: { tipo: 'lisa', color: '#f8d3c5' }, muebles: [m('mostrador', 3, 1), m('ventana', 1, -1), m('ventana', 7, -1)] }),
  local2: () => ({ nivel: 1, suelo: { tipo: 'tablas', color: '#c79a77' }, pared: { tipo: 'zocalo', color: '#d5e8d8' }, muebles: [m('mostrador', 3, 1), m('ventana', 1, -1), m('ventana', 7, -1)] }),
  local3: () => ({ nivel: 1, suelo: { tipo: 'espiga', color: '#e0b98f' }, pared: { tipo: 'rayas', color: '#cfe3ee' }, muebles: [m('mostrador', 3, 1), m('ventana', 1, -1), m('ventana', 7, -1)] }),
};
