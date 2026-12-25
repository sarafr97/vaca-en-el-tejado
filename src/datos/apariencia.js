// Opciones del creador de personaje. Añade una línea para tener otra opción.
// Los peinados y las prendas nuevas necesitan además su dibujo en arte/personaje.js.
export const PIELES = ['#fde3d0', '#f8d0b3', '#edb994', '#d99c73', '#bd7d56', '#985f42', '#744732', '#553327'];

export const COLORES_PELO = ['#3a2b33', '#5e3d33', '#8a5638', '#b97a45', '#e3b565', '#f3dca0', '#c9583f', '#b9b3bd', '#e79bb0', '#7fa6c9'];

export const PEINADOS = [
  { id: 'corto', nombre: 'Corto' },
  { id: 'revuelto', nombre: 'Revuelto' },
  { id: 'bob', nombre: 'Media melena' },
  { id: 'melena', nombre: 'Melena larga' },
  { id: 'coleta', nombre: 'Coleta' },
  { id: 'mono', nombre: 'Moño' },
  { id: 'trenzas', nombre: 'Trenzas' },
  { id: 'rizado', nombre: 'Rizado' },
  { id: 'rapado', nombre: 'Rapado' },
];

export const ROPAS = [
  { id: 'camiseta', nombre: 'Camiseta' },
  { id: 'peto', nombre: 'Peto' },
  { id: 'vestido', nombre: 'Vestido' },
  { id: 'jersey', nombre: 'Jersey de rayas' },
  { id: 'chaleco', nombre: 'Camisa y chaleco' },
];
export const COLORES_ROPA = ['#f08f7c', '#f4b56a', '#f2d272', '#9cc79a', '#6fae9e', '#8fc1dd', '#6f8fc4', '#b79ad3', '#e8a0bd', '#a9826a', '#fbf1e2', '#5d5568'];

export const SOMBREROS = [
  { id: 'nada', nombre: 'Nada' },
  { id: 'paja', nombre: 'Sombrero de paja' },
  { id: 'boina', nombre: 'Boina' },
  { id: 'gorro', nombre: 'Gorro de lana' },
  { id: 'lazo', nombre: 'Lazo' },
  { id: 'flor', nombre: 'Flor' },
  { id: 'orejitas', nombre: 'Gorro con orejas', telar: true },
  // De los mercadillos de cada fiesta (datos/fiestas.js)
  { id: 'coronaflor', nombre: 'Corona de flores', telar: true },
  { id: 'coronahojas', nombre: 'Corona de hojas', telar: true },
  { id: 'navidad', nombre: 'Gorro de Navidad', telar: true },
  { id: 'reno', nombre: 'Cuernos de reno', telar: true },
];
export const DETALLES = [
  { id: 'nada', nombre: 'Nada' },
  { id: 'gafas', nombre: 'Gafas' },
  { id: 'bufanda', nombre: 'Bufanda' },
  { id: 'mochila', nombre: 'Mochila' },
  { id: 'panuelo', nombre: 'Pañuelo al cuello' },
  { id: 'poncho', nombre: 'Poncho', telar: true }, // telar: aparece al tejerlo o al comprarlo
  { id: 'gafasol', nombre: 'Gafas de sol', telar: true },
];

export const TALENTOS = [
  { id: 'huerta', nombre: 'Huerta', texto: 'A veces recoge una pieza de más.' },
  { id: 'cocina', nombre: 'Cocina', texto: 'Sus platos se venden un 20 % más caros.' },
  { id: 'comercio', nombre: 'Comercio', texto: 'Vende todo un 10 % más caro.' },
  { id: 'artesania', nombre: 'Artesanía', texto: 'Muebles un 20 % más baratos y más material al talar y picar.' },
];

export const APARIENCIA_INICIAL = {
  piel: '#f8d0b3', peinado: 'bob', pelo: '#8a5638',
  ropa: 'peto', colorRopa: '#6fae9e', sombrero: 'nada', detalle: 'nada', colorAccesorio: '#f08f7c',
};
