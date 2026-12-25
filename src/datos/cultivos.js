// Cultivos. Para añadir uno: una línea aquí y su dibujo en arte/alimentos.js.
// dias: noches regadas que necesita; rebrota: días hasta la siguiente cosecha.
const SIEMPRE = ['primavera', 'verano', 'otono', 'invierno'];
export const CULTIVOS = {
  rabano: { nombre: 'Rábano', dias: 1, semilla: 5, venta: 12, da: 1, estaciones: ['primavera', 'invierno'], hoja: '#86bd77' },
  zanahoria: { nombre: 'Zanahoria', dias: 2, semilla: 8, venta: 22, da: 1, estaciones: ['primavera', 'otono'], hoja: '#7fb86d' },
  patata: { nombre: 'Patata', dias: 3, semilla: 10, venta: 17, da: 2, estaciones: ['primavera', 'otono'], hoja: '#7aa66c' },
  fresa: { nombre: 'Fresa', dias: 3, semilla: 18, venta: 15, da: 2, rebrota: 2, estaciones: ['primavera'], hoja: '#74b070' },
  tomate: { nombre: 'Tomate', dias: 3, semilla: 18, venta: 16, da: 2, rebrota: 2, estaciones: ['verano'], hoja: '#6fa968' },
  calabacin: { nombre: 'Calabacín', dias: 2, semilla: 12, venta: 26, da: 1, estaciones: ['verano'], hoja: '#76b06a' },
  maiz: { nombre: 'Maíz', dias: 4, semilla: 15, venta: 24, da: 2, estaciones: ['verano'], hoja: '#8dbb63' },
  calabaza: { nombre: 'Calabaza', dias: 4, semilla: 20, venta: 58, da: 1, estaciones: ['otono'], hoja: '#7fa662' },
  cebolla: { nombre: 'Cebolla', dias: 2, semilla: 9, venta: 23, da: 1, estaciones: ['otono', 'invierno'], hoja: '#8fbf7f' },
  puerro: { nombre: 'Puerro', dias: 3, semilla: 11, venta: 32, da: 1, estaciones: ['invierno'], hoja: '#79ab78' },
  espinaca: { nombre: 'Espinaca', dias: 2, semilla: 8, venta: 21, da: 1, estaciones: ['invierno', 'primavera'], hoja: '#5f9f68' },
  // rara: no se vende en el puesto ni la pide nadie; solo la trae la bruja. Lo que da está en datos/sucesos.js
  misterio: { nombre: 'Planta misteriosa', semillas: 'Semilla misteriosa', rara: true, dias: 2, semilla: 30, venta: 40, da: 1, estaciones: ['primavera', 'verano', 'otono', 'invierno'], hoja: '#8a7fc0' },
  // Híbridos: salen de cruzar sus dos padres en la mesa de cruces. como: a qué planta se parece. Crecen todo el año
  fresabano: { nombre: 'Fresábano', semillas: 'Semillas de fresábano', rara: true, padres: ['fresa', 'rabano'], como: 'rabano', dias: 2, semilla: 0, venta: 48, da: 1, estaciones: SIEMPRE, hoja: '#8cbf6f', texto: 'La fresa puso el color y el rábano, el carácter.' },
  patahoria: { nombre: 'Patahoria', semillas: 'Semillas de patahoria', rara: true, padres: ['patata', 'zanahoria'], como: 'patata', dias: 3, semilla: 0, venta: 34, da: 2, estaciones: SIEMPRE, hoja: '#83b36c', texto: 'Se fríe sola si la miras fijamente. Es broma. Casi.' },
  tomaiz: { nombre: 'Tomaíz', semillas: 'Semillas de tomaíz', rara: true, padres: ['tomate', 'maiz'], como: 'maiz', dias: 3, semilla: 0, venta: 46, da: 2, estaciones: SIEMPRE, hoja: '#86b765', texto: 'Una mazorca de tomates. Las palomitas salen con salsa.' },
  calamate: { nombre: 'Calamate', semillas: 'Semillas de calamate', rara: true, padres: ['calabacin', 'tomate'], como: 'calabacin', dias: 3, semilla: 0, venta: 72, da: 1, estaciones: SIEMPRE, hoja: '#74ad6a', texto: 'Por fuera, tomate. Por dentro, un calabacín con complejo de tomate.' },
  calahoria: { nombre: 'Calahoria', semillas: 'Semillas de calahoria', rara: true, padres: ['calabaza', 'zanahoria'], como: 'calabaza', dias: 3, semilla: 0, venta: 92, da: 1, estaciones: SIEMPRE, hoja: '#86b066', texto: 'Una calabaza que quería crecer hacia abajo.' },
  cebollaza: { nombre: 'Cebollaza', semillas: 'Semillas de cebollaza', rara: true, padres: ['calabaza', 'cebolla'], como: 'calabaza', dias: 3, semilla: 0, venta: 98, da: 1, estaciones: SIEMPRE, hoja: '#8fb877', texto: 'Haces una sopa y llora toda la calle.' },
  puerraca: { nombre: 'Puerraca', semillas: 'Semillas de puerraca', rara: true, padres: ['puerro', 'espinaca'], como: 'espinaca', dias: 3, semilla: 0, venta: 70, da: 1, estaciones: SIEMPRE, hoja: '#6aa873', texto: 'Verde por arriba, verde por abajo y muy orgullosa.' },
  rabolla: { nombre: 'Rabolla', semillas: 'Semillas de rabolla', rara: true, padres: ['rabano', 'cebolla'], como: 'cebolla', dias: 2, semilla: 0, venta: 58, da: 1, estaciones: SIEMPRE, hoja: '#8abf80', texto: 'Pica y hace llorar. A la vez.' },
};
export const COLUMNAS = 6, FILAS = 4; // parcelas de la huerta
// Lo que se compra en el puesto para cocinar
export const DESPENSA = {
  harina: { nombre: 'Harina', precio: 6 }, huevos: { nombre: 'Huevos', precio: 8 }, leche: { nombre: 'Leche', precio: 7 },
  azucar: { nombre: 'Azúcar', precio: 5 }, aceite: { nombre: 'Aceite', precio: 6 }, pienso: { nombre: 'Pienso', precio: 3, texto: 'Para los animales de la granja' },
  abono: { nombre: 'Abono con purpurina', precio: 45, texto: 'Más rarezas en la huerta. Se echa en la mesa de cruces' },
};
// Lo que te espera al llegar
export const REGALO = { s_rabano: 6, s_zanahoria: 4, s_fresa: 3, zanahoria: 2, rabano: 1 };
