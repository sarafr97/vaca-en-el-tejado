// Materiales, piezas para construir, parcelas y planos. Aquí se amplía todo lo de levantar casas.
// usa: lo que cuesta cada pieza. Al quitarla se devuelve entero.
export const MATERIALES = {
  madera: { nombre: 'Madera', venta: 2, precio: 6, donde: 'Talando árboles' },
  piedra: { nombre: 'Piedra', venta: 2, precio: 6, donde: 'Picando rocas' },
  arcilla: { nombre: 'Arcilla', venta: 3, precio: 7, donde: 'En la orilla del río' },
  hierro: { nombre: 'Hierro', venta: 9, precio: 22, donde: 'En el bosque, piedras con vetas naranjas' },
  cuarzo: { nombre: 'Cuarzo', venta: 9, precio: 22, donde: 'En el bosque, cristales que brillan' },
  // Sin precio de compra: solo salen de la cueva
  amatista: { nombre: 'Amatista', venta: 24, donde: 'En la cueva de cristal' },
  fosil: { nombre: 'Fósil', venta: 38, donde: 'En la cueva, dentro de las piedras con dibujos' },
};

// ---------- Recolectar ----------
export const DIAS_ARBOL = { brote: 2, entero: 4 };   // noches hasta que rebrota y hasta que vuelve a ser grande
export const TALA = { golpes: 4, da: 5 };
const BOSQUE = [48, 3, 11, 38], PINAR = [3, 5, 34, 5], ORILLA = [[37.2, 21, 3, 17], [46.6, 21, 3, 16], [38.4, 6, 2.4, 11], [46.4, 5, 2.4, 12]], CLAROS = [[27, 7.4, 11, 2.4], [47.6, 14, 8, 10], [28, 32, 10, 8]];
/** Rocas y vetas. n: cuántas hay; da: material por roca; dias: noches que tarda en volver. */
export const VETAS = {
  piedra: { nombre: 'Roca', n: 14, da: 5, golpes: 4, dias: 2, zonas: [BOSQUE, PINAR, ...CLAROS, ...ORILLA] },
  arcilla: { nombre: 'Montón de arcilla', n: 11, da: 5, golpes: 3, dias: 2, zonas: ORILLA },
  hierro: { nombre: 'Veta de hierro', n: 7, da: 2, golpes: 5, dias: 3, zonas: [BOSQUE, BOSQUE, PINAR] },
  cuarzo: { nombre: 'Cristales de cuarzo', n: 7, da: 2, golpes: 4, dias: 3, zonas: [BOSQUE, BOSQUE, PINAR] },
  amatista: { nombre: 'Amatista', da: 2, golpes: 5, dias: 2 }, fosil: { nombre: 'Piedra con dibujos', da: 1, golpes: 5, dias: 3, justo: true },   // solo en la cueva
};

// ---------- Parcelas. x, y: esquina de arriba a la izquierda, en casillas. Acaban en .25 para que las paredes cuadren con los choques ----------
export const PARCELAS = {
  rio: { nombre: 'Parcela del río', x: 29.25, y: 34.25, ancho: 8, fondo: 6, cartel: [33.2, 33.5] },
  entrada: { nombre: 'Parcela de la entrada', x: 16.75, y: 34.75, ancho: 5, fondo: 4, cartel: [22.4, 36.9] },
  prado: { nombre: 'Prado alto', x: 12.75, y: 7.75, ancho: 7, fondo: 5, cartel: [16.2, 13.7] },
};
export const ALTO_MURO = 2.2, PENDIENTE = 0.72;

// ---------- Piezas ----------
export const PISOS = {
  tablas: { nombre: 'Tablas', usa: { madera: 1 }, color: '#d9ae82' }, barro: { nombre: 'Barro cocido', usa: { arcilla: 1 }, color: '#dd9577' }, losas: { nombre: 'Losas', usa: { piedra: 1 }, color: '#d9cfc6' },
};
export const MUROS = {
  madera: { nombre: 'Madera', usa: { madera: 2 }, color: '#cf9f73' }, cal: { nombre: 'Encalada', usa: { madera: 1, arcilla: 1 }, color: '#fff4e2' }, piedra: { nombre: 'Piedra', usa: { piedra: 2 }, color: '#d6cac0' },
  valla: { nombre: 'Valla', usa: { madera: 1 }, color: '#f3e4cc', baja: true },
};
export const HUECOS = {
  puerta: { nombre: 'Puerta', usa: { madera: 2, hierro: 1 }, color: '#6fae9e', paso: true }, ventana: { nombre: 'Ventana', usa: { madera: 1, cuarzo: 1 }, color: '#8cc3b4' }, arco: { nombre: 'Arco', usa: { piedra: 1 }, color: '#ddd0c4', paso: true },
};
export const TEJADOS = {
  teja: { nombre: 'Tejas', usa: { arcilla: 1 }, color: '#e08e6c' }, tablillas: { nombre: 'Tablillas', usa: { madera: 1 }, color: '#b98863' }, azotea: { nombre: 'Azotea', usa: { piedra: 1 }, color: '#fff1dc' },
};
export const ADORNOS = {
  jardinera: { nombre: 'Jardinera', usa: { arcilla: 1 }, en: 'ventana' }, farol: { nombre: 'Farol', usa: { hierro: 1, cuarzo: 1 }, en: 'muro' }, toldo: { nombre: 'Toldo de lana', usa: { lana: 1, madera: 1 }, en: 'muro' }, hiedra: { nombre: 'Hiedra', usa: { rama: 2 }, en: 'muro' }, chimenea: { nombre: 'Chimenea', usa: { piedra: 3 }, en: 'techo' },
};
export const PINTURAS = ['#fff4e2', '#fbdcc4', '#f8c9c4', '#f0a48c', '#fbe3a0', '#cfe3c0', '#a9d6bd', '#7fb9a8', '#cfe4ee', '#8fb6d6', '#cdbfe2', '#8a7fb0', '#d9ae82', '#a9745a', '#d6cac0', '#7d7486'];
export const PINCELADAS = 20; // piezas que se pintan con un bote. Cada bote se hace con una leche

// ---------- Planos: casas ya pensadas, de una planta o de dos (alta), para ir poniendo piezas encima ----------
function casa({ w, h, piso, muro, techo, puerta, ventanas, adornos = {}, chimenea, fuera = [] }) {
  const o = { suelo: {}, muro: {}, techo: {} }, hay = (x, y) => x >= 0 && y >= 0 && x < w && y < h && !fuera.some(([a, b]) => a === x && b === y);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hay(x, y)) { o.suelo[`${x},${y}`] = { t: piso }; o.techo[`${x},${y}`] = { t: techo }; if (!hay(x, y - 1)) o.muro[`h,${x},${y}`] = { t: muro }; if (!hay(x, y + 1)) o.muro[`h,${x},${y + 1}`] = { t: muro }; if (!hay(x - 1, y)) o.muro[`v,${x},${y}`] = { t: muro }; if (!hay(x + 1, y)) o.muro[`v,${x + 1},${y}`] = { t: muro }; }
  if (puerta) o.muro[puerta].h = 'puerta'; for (const k of ventanas) o.muro[k].h = 'ventana'; for (const [k, a] of Object.entries(adornos)) o.muro[k].a = a; if (chimenea) o.techo[chimenea].a = 'chimenea'; return { w, h, ...o };
}
function conTerraza() { // la parte cerrada a la izquierda; a la derecha, valla y cielo
  const o = casa({ w: 4, h: 4, piso: 'tablas', muro: 'cal', techo: 'teja', puerta: 'v,4,2', ventanas: ['h,1,4', 'h,2,4', 'v,0,1'], adornos: { 'h,1,4': 'jardinera', 'h,2,4': 'jardinera' }, chimenea: '1,1' });
  for (let x = 4; x < 7; x++) { for (let y = 0; y < 4; y++) o.suelo[`${x},${y}`] = { t: 'barro' }; o.muro[`h,${x},0`] = o.muro[`h,${x},4`] = { t: 'valla' }; } for (let y = 0; y < 4; y++) o.muro[`v,7,${y}`] = { t: 'valla' }; o.w = 7; return o;
}
export const PLANOS = {
  cabana: { nombre: 'Cabaña de madera', texto: 'Pequeña y casi toda de madera. Ideal para empezar.', ...casa({ w: 4, h: 3, piso: 'tablas', muro: 'madera', techo: 'tablillas', puerta: 'h,1,3', ventanas: ['h,3,3', 'v,0,1'] }) },
  casita: { nombre: 'Casita encalada', texto: 'Paredes claras, tejas y flores en las ventanas.', ...casa({ w: 5, h: 4, piso: 'barro', muro: 'cal', techo: 'teja', puerta: 'h,2,4', ventanas: ['h,0,4', 'h,4,4', 'v,0,1', 'v,5,1'], adornos: { 'h,0,4': 'jardinera', 'h,4,4': 'jardinera' }, chimenea: '3,1' }) },
  dosplantas: { nombre: 'Casita de dos plantas', texto: 'Cocina abajo y dormitorio arriba. Con su escalera dentro.', ...casa({ w: 5, h: 4, piso: 'barro', muro: 'cal', techo: 'teja', puerta: 'h,2,4', ventanas: ['h,0,4', 'h,4,4', 'v,0,1', 'v,5,1'], adornos: { 'h,0,4': 'jardinera', 'h,4,4': 'jardinera' } }),
    alta: casa({ w: 5, h: 4, piso: 'tablas', muro: 'cal', techo: 'teja', ventanas: ['h,1,4', 'h,3,4', 'v,0,2', 'v,5,2'], adornos: { 'h,1,4': 'jardinera', 'h,3,4': 'jardinera' }, chimenea: '3,1' }) },
  terraza: { nombre: 'Caserón con terraza', texto: 'Arriba, media casa y media terraza para mirar el pueblo.', ...casa({ w: 7, h: 4, piso: 'tablas', muro: 'piedra', techo: 'teja', puerta: 'h,2,4', ventanas: ['h,0,4', 'h,4,4', 'h,6,4', 'v,0,1', 'v,7,1', 'h,3,0'], adornos: { 'h,0,4': 'jardinera', 'h,6,4': 'jardinera', 'h,3,4': 'farol' } }), alta: conTerraza() },
  piedra: { nombre: 'Casa de piedra en L', texto: 'Dos alas y un rincón para el jardín. Pide mucha piedra.', ...casa({ w: 7, h: 5, piso: 'losas', muro: 'piedra', techo: 'teja', puerta: 'h,5,3', ventanas: ['h,1,5', 'h,4,3', 'h,6,3', 'v,0,2', 'v,7,1', 'h,3,0'], adornos: { 'h,1,5': 'jardinera', 'h,4,3': 'hiedra' }, chimenea: '1,1', fuera: [[3, 3], [4, 3], [5, 3], [6, 3], [3, 4], [4, 4], [5, 4], [6, 4]] }) },
};
