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
  // Tampoco se venden en el puesto: cada uno sale de una zona de fuera
  marmol: { nombre: 'Mármol', venta: 7, donde: 'En la cantera de la sierra' },
  pizarra: { nombre: 'Pizarra', venta: 5, donde: 'En la sierra, piedras oscuras en láminas' },
  corcho: { nombre: 'Corcho', venta: 6, donde: 'En la dehesa, descorchando alcornoques' },
  arena: { nombre: 'Arena', venta: 2, donde: 'En las salinas, montones de arena fina' },
  cana: { nombre: 'Caña', venta: 3, donde: 'En el viñedo, en los cañaverales' },
  carbon: { nombre: 'Carbón', venta: 6, donde: 'En la mina vieja, al noreste' },
  // Se hacen en el banco de trabajo, con otros materiales
  tablon: { nombre: 'Tablón', venta: 5, donde: 'Se hace en el banco de trabajo, con madera' },
  ladrillo: { nombre: 'Ladrillo', venta: 7, donde: 'Se hace en el banco de trabajo, con arcilla' },
  cristal: { nombre: 'Cristal', venta: 9, donde: 'Se hace en el banco de trabajo, con arena y madera' },
  acero: { nombre: 'Acero', venta: 24, donde: 'Se hace en el banco de trabajo, con hierro y carbón' },
};
/** Banco de trabajo: lo que gasta cada material elaborado y cuántos salen de una vez. */
export const TALLER = {
  tablon: { usa: { madera: 2 }, da: 1 },
  ladrillo: { usa: { arcilla: 2 }, da: 1 },
  cristal: { usa: { arena: 2, madera: 1 }, da: 1 },
  acero: { usa: { hierro: 1, carbon: 2 }, da: 1 },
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
  // En las zonas de la comarca (mundo/Recursos.js, sembrarComarca). como: hacha en vez de pico; suena y salta: ruido y motas al golpear
  marmol: { nombre: 'Bloque de mármol', da: 4, golpes: 6, dias: 2 }, pizarra: { nombre: 'Peña de pizarra', da: 5, golpes: 4, dias: 2 },
  arena: { nombre: 'Montón de arena', verbo: 'Sacar arena', da: 6, golpes: 3, dias: 2, suena: 'masa', salta: 'tierra' },
  cana: { nombre: 'Cañaveral', verbo: 'Cortar cañas', da: 6, golpes: 3, dias: 2, como: 'hacha', suena: 'talar', salta: 'hojita' },
  carbon: { nombre: 'Veta de carbón', da: 4, golpes: 5, dias: 2 },   // la mina vieja
  corcho: { nombre: 'Alcornoque', verbo: 'Sacar corcho', da: 5, golpes: 4, dias: 4, como: 'hacha', suena: 'talar', salta: 'astilla', fijo: true },   // el árbol se queda
};

// ---------- Parcelas. x, y: esquina de arriba a la izquierda, en casillas. Acaban en .25 para que las paredes cuadren con los choques ----------
export const PARCELAS = {
  rio: { nombre: 'Parcela del río', x: 29.25, y: 34.25, ancho: 8, fondo: 6, cartel: [33.2, 33.5] },
  entrada: { nombre: 'Parcela de la entrada', x: 16.75, y: 34.75, ancho: 5, fondo: 4, cartel: [22.4, 36.9] },
  prado: { nombre: 'Prado alto', x: 12.75, y: 7.75, ancho: 7, fondo: 5, cartel: [16.2, 13.7] },
  // En las zonas de fuera: obra es la que hay que terminar para llegar
  vinedo: { nombre: 'Parcela del viñedo', obra: 'vinedo', x: -22.75, y: 40.75, ancho: 8, fondo: 6, cartel: [-13.9, 47.1] },
  costa: { nombre: 'Parcela de la costa', obra: 'salinas', x: 60.25, y: 45.75, ancho: 9, fondo: 6, cartel: [70.4, 50.4] },
  sierra: { nombre: 'Parcela de la sierra', obra: 'sierra', x: 90.25, y: 28.75, ancho: 7, fondo: 6, cartel: [98.4, 34] },
  dehesa: { nombre: 'Parcela de la dehesa', obra: 'dehesa', x: 96.25, y: -18.75, ancho: 12, fondo: 9, cartel: [102.2, -8.4] },
};
/** Las de cuerda, que están siempre. Las demás son obras sueltas de cada partida: las añade y las quita nucleo/solares.js. */
export const FIJAS = Object.keys(PARCELAS);
export const ALTO_MURO = 2.2, PENDIENTE = 0.72;

// ---------- Piezas ----------
export const PISOS = {
  tablas: { nombre: 'Tablas', usa: { madera: 2 }, color: '#d9ae82' }, barro: { nombre: 'Barro cocido', usa: { arcilla: 2 }, color: '#dd9577' }, losas: { nombre: 'Losas', usa: { piedra: 2 }, color: '#d9cfc6' },
  espiga: { nombre: 'Tarima en espiga', usa: { tablon: 2 }, color: '#c99263' }, ladrillo: { nombre: 'Ladrillo', usa: { ladrillo: 1 }, color: '#c9775a' }, hidraulica: { nombre: 'Baldosa hidráulica', usa: { arcilla: 1, arena: 2 }, color: '#7fa9b8' },
  damero: { nombre: 'Damero', usa: { marmol: 1, pizarra: 1 }, color: '#f3ece4' }, marmol: { nombre: 'Mármol', usa: { marmol: 2 }, color: '#f3ece6' }, corcho: { nombre: 'Corcho', usa: { corcho: 2 }, color: '#c99a6c' }, grava: { nombre: 'Grava de jardín', usa: { arena: 1, piedra: 1 }, color: '#e6d9c2' },
  bancal: { nombre: 'Bancal de huerta', usa: { madera: 1, arcilla: 1 }, color: '#a97c5b' },
};
/** baja: murete o valla, no sostiene ni cierra. vidriada: pared de cristal, solo admite puertas. */
export const MUROS = {
  madera: { nombre: 'Madera', usa: { madera: 4 }, color: '#cf9f73' }, cal: { nombre: 'Encalada', usa: { madera: 2, arcilla: 2 }, color: '#fff4e2' }, piedra: { nombre: 'Piedra', usa: { piedra: 4 }, color: '#d6cac0' },
  troncos: { nombre: 'Troncos', usa: { madera: 6 }, color: '#b98660' }, ladrillo: { nombre: 'Ladrillo', usa: { ladrillo: 3 }, color: '#c9775a' }, entramado: { nombre: 'Entramado', usa: { tablon: 2, arcilla: 2 }, color: '#fbeedb' },
  cana: { nombre: 'Caña', usa: { cana: 4, madera: 1 }, color: '#dcc182' }, pizarra: { nombre: 'Pizarra', usa: { pizarra: 4 }, color: '#8b8aa0' }, marmol: { nombre: 'Mármol', usa: { marmol: 4 }, color: '#f3ece6' }, vidrio: { nombre: 'Cristalera', usa: { cristal: 2, tablon: 1 }, color: '#fffaf0', vidriada: true },
  valla: { nombre: 'Valla', usa: { madera: 2 }, color: '#f3e4cc', baja: true }, murete: { nombre: 'Murete', usa: { piedra: 2 }, color: '#d6cac0', baja: true }, seto: { nombre: 'Seto', usa: { rama: 3 }, color: '#86b57f', baja: true }, verja: { nombre: 'Verja', usa: { hierro: 1 }, color: '#6d6480', baja: true },
};
/** paso: se puede cruzar. ventana: admite adornos de ventana. baja: va en vallas, muretes, setos y verjas, y solo en ellos. */
export const HUECOS = {
  puerta: { nombre: 'Puerta', usa: { madera: 4, hierro: 1 }, color: '#6fae9e', paso: true }, ventana: { nombre: 'Ventana', usa: { madera: 2, cuarzo: 1 }, color: '#8cc3b4', ventana: true }, arco: { nombre: 'Arco', usa: { piedra: 3 }, color: '#ddd0c4', paso: true },
  acristalada: { nombre: 'Puerta acristalada', usa: { tablon: 2, cristal: 1, hierro: 1 }, color: '#8fb6d6', paso: true }, ventanal: { nombre: 'Ventanal', usa: { tablon: 1, cristal: 2 }, color: '#fffaf0', ventana: true },
  cancela: { nombre: 'Portón de valla', usa: { madera: 2, hierro: 1 }, color: '#b98660', paso: true, baja: true },
  ojo: { nombre: 'Ojo de buey', usa: { cristal: 1, hierro: 1 }, color: '#8fb6d6', ventana: true }, vidriera: { nombre: 'Vidriera', usa: { cristal: 1, amatista: 1, hierro: 1 }, color: '#8a7fb0', ventana: true },
};
export const TEJADOS = {
  teja: { nombre: 'Tejas', usa: { arcilla: 2 }, color: '#e08e6c' }, tablillas: { nombre: 'Tablillas', usa: { madera: 2 }, color: '#b98863' }, azotea: { nombre: 'Azotea', usa: { piedra: 2 }, color: '#fff1dc', plano: true },
  pizarra: { nombre: 'Pizarra', usa: { pizarra: 2 }, color: '#77788f' }, paja: { nombre: 'Tejado de caña', usa: { cana: 3 }, color: '#d9bd7c' }, vidrio: { nombre: 'Cristal', usa: { cristal: 1, tablon: 1 }, color: '#bfe2ec' }, pergola: { nombre: 'Pérgola', usa: { tablon: 1, cana: 1 }, color: '#c89a72', plano: true },
};
export const ADORNOS = {
  jardinera: { nombre: 'Jardinera', usa: { arcilla: 2 }, en: 'ventana' }, farol: { nombre: 'Farol', usa: { hierro: 1, cuarzo: 1 }, en: 'muro' }, toldo: { nombre: 'Toldo de lana', usa: { lana: 1, madera: 2 }, en: 'muro' }, hiedra: { nombre: 'Hiedra', usa: { rama: 3 }, en: 'muro' }, chimenea: { nombre: 'Chimenea', usa: { piedra: 8 }, en: 'techo' },
  reja: { nombre: 'Reja', usa: { hierro: 1 }, en: 'ventana' }, buganvilla: { nombre: 'Buganvilla', usa: { rama: 3, cana: 1 }, en: 'muro' }, macetas: { nombre: 'Macetas', usa: { arcilla: 3 }, en: 'muro' }, azulejos: { nombre: 'Azulejos', usa: { arcilla: 1, arena: 2 }, en: 'muro' }, luces: { nombre: 'Luces', usa: { cristal: 1, cana: 1 }, en: 'muro' },
  veleta: { nombre: 'Veleta', usa: { hierro: 2 }, en: 'techo' }, claraboya: { nombre: 'Claraboya', usa: { cristal: 2, tablon: 1 }, en: 'techo' },
};
export const esVentana = h => !!HUECOS[h]?.ventana;
export const PINTURAS = ['#fff4e2', '#fbdcc4', '#f8c9c4', '#f0a48c', '#fbe3a0', '#cfe3c0', '#a9d6bd', '#7fb9a8', '#cfe4ee', '#8fb6d6', '#cdbfe2', '#8a7fb0', '#d9ae82', '#a9745a', '#d6cac0', '#7d7486'];
export const PINCELADAS = 20; // piezas que se pintan con un bote. Cada bote se hace con una leche

// ---------- Planos: casas ya pensadas, de una planta o de dos (alta), para ir poniendo piezas encima ----------
function casa({ w, h, piso, muro, techo, puerta, ventanas, adornos = {}, chimenea, fuera = [], hoja = 'puerta', ventana = 'ventana', huecos = {}, tejado = {} }) {
  const o = { suelo: {}, muro: {}, techo: {} }, hay = (x, y) => x >= 0 && y >= 0 && x < w && y < h && !fuera.some(([a, b]) => a === x && b === y);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (hay(x, y)) { o.suelo[`${x},${y}`] = { t: piso }; o.techo[`${x},${y}`] = { t: techo }; if (!hay(x, y - 1)) o.muro[`h,${x},${y}`] = { t: muro }; if (!hay(x, y + 1)) o.muro[`h,${x},${y + 1}`] = { t: muro }; if (!hay(x - 1, y)) o.muro[`v,${x},${y}`] = { t: muro }; if (!hay(x + 1, y)) o.muro[`v,${x + 1},${y}`] = { t: muro }; }
  if (puerta) o.muro[puerta].h = hoja; for (const k of ventanas) o.muro[k].h = ventana; for (const [k, a] of Object.entries(huecos)) o.muro[k].h = a; for (const [k, a] of Object.entries(adornos)) o.muro[k].a = a; for (const [k, a] of Object.entries(tejado)) o.techo[k].a = a; if (chimenea) o.techo[chimenea].a = 'chimenea'; return { w, h, ...o };
}
/** Añade un patio a una casa: suelo sin techo de (x0, y0) a (x1, y1) y su cerca por los bordes libres. entrada: el borde que se deja abierto. */
function patio(o, x0, y0, x1, y1, piso, cerca, entrada, pergola = []) {
  const dentro = (x, y) => (x >= x0 && x <= x1 && y >= y0 && y <= y1) || !!o.suelo[`${x},${y}`]; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) o.suelo[`${x},${y}`] ||= { t: piso };
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) for (const [k, a, b] of [[`h,${x},${y}`, x, y - 1], [`h,${x},${y + 1}`, x, y + 1], [`v,${x},${y}`, x - 1, y], [`v,${x + 1},${y}`, x + 1, y]]) if (!dentro(a, b) && !o.muro[k] && k !== entrada) o.muro[k] = { t: cerca };
  for (const k of pergola) o.techo[k] = { t: 'pergola' }; o.w = Math.max(o.w, x1 + 1); o.h = Math.max(o.h, y1 + 1); return o;
}
function conTerraza() { // la parte cerrada a la izquierda; a la derecha, valla y cielo
  const o = casa({ w: 4, h: 4, piso: 'tablas', muro: 'cal', techo: 'teja', puerta: 'v,4,2', ventanas: ['h,1,4', 'h,2,4', 'v,0,1'], adornos: { 'h,1,4': 'jardinera', 'h,2,4': 'jardinera' }, chimenea: '1,1' });
  for (let x = 4; x < 7; x++) { for (let y = 0; y < 4; y++) o.suelo[`${x},${y}`] = { t: 'barro' }; o.muro[`h,${x},0`] = o.muro[`h,${x},4`] = { t: 'valla' }; } for (let y = 0; y < 4; y++) o.muro[`v,7,${y}`] = { t: 'valla' }; o.w = 7; return o;
}
/** Un cercado con su portón. bancales: [x0, y0, x1, y1] */
function cercado(w, h, porton, bancales) {
  const o = { w, h, cerca: true, suelo: {}, muro: {}, techo: {} }; for (let x = 0; x < w; x++) for (const y of [0, h]) o.muro[`h,${x},${y}`] = { t: 'valla' }; for (let y = 0; y < h; y++) for (const x of [0, w]) o.muro[`v,${x},${y}`] = { t: 'valla' };
  o.muro[porton].h = 'cancela'; if (bancales) for (let y = bancales[1]; y <= bancales[3]; y++) for (let x = bancales[0]; x <= bancales[2]; x++) o.suelo[`${x},${y}`] = { t: 'bancal' }; return o;
}
export const PLANOS = {
  cabana: { nombre: 'Cabaña de madera', texto: 'Pequeña y casi toda de madera. Ideal para empezar.', ...casa({ w: 4, h: 3, piso: 'tablas', muro: 'madera', techo: 'tablillas', puerta: 'h,1,3', ventanas: ['h,3,3', 'v,0,1'] }) },
  casita: { nombre: 'Casita encalada', texto: 'Paredes claras, tejas y flores en las ventanas.', ...casa({ w: 5, h: 4, piso: 'barro', muro: 'cal', techo: 'teja', puerta: 'h,2,4', ventanas: ['h,0,4', 'h,4,4', 'v,0,1', 'v,5,1'], adornos: { 'h,0,4': 'jardinera', 'h,4,4': 'jardinera' }, chimenea: '3,1' }) },
  dosplantas: { nombre: 'Casita de dos plantas', texto: 'Cocina abajo y dormitorio arriba. Con su escalera dentro.', ...casa({ w: 5, h: 4, piso: 'barro', muro: 'cal', techo: 'teja', puerta: 'h,2,4', ventanas: ['h,0,4', 'h,4,4', 'v,0,1', 'v,5,1'], adornos: { 'h,0,4': 'jardinera', 'h,4,4': 'jardinera' } }),
    alta: casa({ w: 5, h: 4, piso: 'tablas', muro: 'cal', techo: 'teja', ventanas: ['h,1,4', 'h,3,4', 'v,0,2', 'v,5,2'], adornos: { 'h,1,4': 'jardinera', 'h,3,4': 'jardinera' }, chimenea: '3,1' }) },
  terraza: { nombre: 'Caserón con terraza', texto: 'Arriba, media casa y media terraza para mirar el pueblo.', ...casa({ w: 7, h: 4, piso: 'tablas', muro: 'piedra', techo: 'teja', puerta: 'h,2,4', ventanas: ['h,0,4', 'h,4,4', 'h,6,4', 'v,0,1', 'v,7,1', 'h,3,0'], adornos: { 'h,0,4': 'jardinera', 'h,6,4': 'jardinera', 'h,3,4': 'farol' } }), alta: conTerraza() },
  piedra: { nombre: 'Casa de piedra en L', texto: 'Dos alas y un rincón para el jardín. Pide mucha piedra.', ...casa({ w: 7, h: 5, piso: 'losas', muro: 'piedra', techo: 'teja', puerta: 'h,5,3', ventanas: ['h,1,5', 'h,4,3', 'h,6,3', 'v,0,2', 'v,7,1', 'h,3,0'], adornos: { 'h,1,5': 'jardinera', 'h,4,3': 'hiedra' }, chimenea: '1,1', fuera: [[3, 3], [4, 3], [5, 3], [6, 3], [3, 4], [4, 4], [5, 4], [6, 4]] }) },
  troncos: { nombre: 'Refugio de troncos', texto: 'Troncos enteros, chimenea y tejado de tablillas. Pide mucha madera.', ...casa({ w: 5, h: 4, piso: 'tablas', muro: 'troncos', techo: 'tablillas', puerta: 'h,2,4', ventanas: ['h,0,4', 'h,4,4', 'v,0,2', 'v,5,1'], adornos: { 'h,1,4': 'farol' }, chimenea: '3,1' }) },
  invernadero: { nombre: 'Invernadero', texto: 'Todo de cristal, para llenarlo de plantas.', ...casa({ w: 5, h: 4, piso: 'grava', muro: 'vidrio', techo: 'vidrio', puerta: 'h,2,4', hoja: 'acristalada', ventanas: [], tejado: { '2,1': 'veleta' } }) },
  playera: { nombre: 'Casa de caña', texto: 'Fresca y ligera, con un porche a la sombra.', ...patio(casa({ w: 5, h: 4, piso: 'corcho', muro: 'cana', techo: 'paja', puerta: 'h,2,4', ventanas: ['v,0,1', 'v,5,1'], huecos: { 'h,0,4': 'ventanal', 'h,4,4': 'ventanal' }, adornos: { 'h,1,4': 'luces', 'h,3,4': 'luces' } }), 0, 4, 4, 4, 'espiga', 'valla', 'h,2,5', ['0,4', '1,4', '2,4', '3,4', '4,4']) },
  serrana: { nombre: 'Casa de la sierra', texto: 'Dos plantas de pizarra y entramado, hechas para la nieve.', ...casa({ w: 6, h: 5, piso: 'losas', muro: 'pizarra', techo: 'pizarra', puerta: 'h,2,5', ventanas: ['h,0,5', 'h,4,5', 'v,0,1', 'v,0,3', 'v,6,2'], adornos: { 'h,3,5': 'farol', 'h,1,5': 'hiedra' } }),
    alta: casa({ w: 6, h: 5, piso: 'espiga', muro: 'entramado', techo: 'pizarra', ventanas: ['h,1,5', 'h,4,5', 'v,0,2', 'v,6,2'], huecos: { 'h,2,5': 'ojo', 'h,3,5': 'ojo' }, adornos: { 'h,1,5': 'jardinera', 'h,4,5': 'jardinera' }, chimenea: '4,1' }) },
  bodega: { nombre: 'Casa de la viña', texto: 'Ladrillo, un arco y una terraza con pérgola para las cenas largas.', ...patio(casa({ w: 5, h: 5, piso: 'ladrillo', muro: 'ladrillo', techo: 'teja', puerta: 'v,5,3', hoja: 'acristalada', ventanas: ['h,1,5', 'h,3,5', 'v,0,1', 'v,0,3', 'v,5,1'], adornos: { 'h,1,5': 'reja', 'h,3,5': 'reja', 'h,2,5': 'buganvilla', 'h,4,5': 'macetas' }, chimenea: '1,2' }), 5, 1, 7, 4, 'hidraulica', 'murete', 'h,6,5', ['5,1', '6,1', '7,1', '5,2', '6,2', '7,2']) },
  marmol: { nombre: 'Villa de mármol', texto: 'Mármol, ventanales y suelo de damero, con azotea para ver el mar.', ...casa({ w: 7, h: 5, piso: 'damero', muro: 'marmol', techo: 'azotea', puerta: 'h,3,5', hoja: 'acristalada', ventana: 'ventanal', ventanas: ['h,1,5', 'h,5,5', 'v,0,2', 'v,7,2', 'h,3,0'], huecos: { 'v,0,0': 'ojo', 'v,7,0': 'ojo' }, adornos: { 'h,2,5': 'azulejos', 'h,4,5': 'azulejos', 'h,0,5': 'buganvilla', 'h,6,5': 'buganvilla' } }) },
  cortijo: { nombre: 'Cortijo con patio', texto: 'Tres alas alrededor de un patio con pérgola. La casa más grande de todas.',
    ...patio(casa({ w: 11, h: 8, piso: 'hidraulica', muro: 'cal', techo: 'teja', puerta: 'h,5,3', hoja: 'acristalada', ventanas: ['h,1,8', 'h,9,8', 'v,0,2', 'v,0,5', 'v,11,2', 'v,11,5', 'h,3,0', 'h,7,0', 'v,3,5', 'v,8,5'], huecos: { 'h,4,3': 'ventanal', 'h,6,3': 'ventanal' }, adornos: { 'h,1,8': 'reja', 'h,9,8': 'reja', 'h,0,8': 'hiedra', 'h,10,8': 'buganvilla', 'h,2,8': 'macetas', 'v,3,5': 'jardinera', 'v,8,5': 'jardinera', 'h,3,3': 'farol', 'h,7,3': 'farol' }, chimenea: '1,4', tejado: { '9,1': 'veleta' }, fuera: [3, 4, 5, 6, 7].flatMap(x => [3, 4, 5, 6, 7].map(y => [x, y])) }), 3, 3, 7, 7, 'ladrillo', 'murete', 'h,5,8', ['3,3', '4,3', '5,3', '6,3', '7,3']) },
  huerto: { nombre: 'Huerto vallado', texto: 'Doce bancales con su valla y su portón. Se cultiva igual que tu huerta.', ...cercado(6, 5, 'h,3,5', [1, 1, 4, 3]) },
  corral: { nombre: 'Corral', texto: 'Valla y portón. Dentro caben un gallinero o un establo, que están en «Huerta y animales».', ...cercado(8, 6, 'h,4,6') },
};
