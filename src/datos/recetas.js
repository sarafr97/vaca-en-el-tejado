// Recetas. pasos: [tipo, dato]. Los tipos de paso están en ui/pasosCocina.js.
//   lavar/cortar: ingrediente · echar: lista · mezclar/amasar: colores
//   pelar: ingrediente · cascar: cuántos huevos · estirar: color de la masa
//   fuego: 'olla' | 'sarten' | 'horno' · voltear: color · emplatar: adornos
// de: vecino que enseña la receta (sin él, se sabe desde el principio).
export const RECETAS = {
  ensalada: { nombre: 'Ensalada de la huerta', usa: { zanahoria: 1, rabano: 1 }, venta: 62, plato: 'ensalada',
    pasos: [['lavar', 'rabano'], ['cortar', 'zanahoria'], ['mezclar', ['#f29a55', '#e8798c', '#a8cf86']], ['emplatar', ['#f29a55', '#f7b7c2', '#8fc07c']]] },
  crema: { nombre: 'Crema de zanahoria', usa: { zanahoria: 2, leche: 1 }, venta: 88, plato: 'crema', color: '#f5b070',
    pasos: [['pelar', 'zanahoria'], ['cortar', 'zanahoria'], ['echar', ['zanahoria', 'zanahoria', 'leche']], ['fuego', 'olla'], ['emplatar', ['#fff6e6', '#8fc07c']]] },
  tortilla: { nombre: 'Tortilla de patatas', usa: { patata: 2, huevos: 1, aceite: 1 }, venta: 96, plato: 'tortilla', color: '#f6cf72',
    pasos: [['pelar', 'patata'], ['cortar', 'patata'], ['cascar', 2], ['mezclar', ['#f9dc7c', '#fff3cf', '#f0d49a']], ['voltear', '#f6cf72'], ['emplatar', ['#8fc07c', '#f08f7c']]] },
  tarta: { nombre: 'Tarta de fresas', usa: { fresa: 3, harina: 1, huevos: 1, azucar: 1 }, venta: 150, plato: 'tarta', color: '#f0c58c',
    pasos: [['lavar', 'fresa'], ['echar', ['harina', 'huevos', 'azucar']], ['mezclar', ['#fff4dd', '#f9dc7c', '#f3e2c0']], ['estirar', '#f3ddb0'], ['fuego', 'horno'], ['emplatar', ['#ec6a70', '#ec6a70', '#fffaf2']]] },
  pisto: { nombre: 'Pisto de verano', usa: { tomate: 2, calabacin: 1, aceite: 1 }, venta: 118, plato: 'crema', color: '#e88265',
    pasos: [['lavar', 'tomate'], ['cortar', 'calabacin'], ['echar', ['tomate', 'tomate', 'calabacin', 'aceite']], ['fuego', 'sarten'], ['emplatar', ['#8fc07c', '#f6d68a']]] },
  panmaiz: { nombre: 'Pan de maíz', usa: { maiz: 2, harina: 1, huevos: 1 }, venta: 116, plato: 'pan', color: '#eeb95f',
    pasos: [['echar', ['maiz', 'maiz', 'harina', 'huevos']], ['mezclar', ['#f6cf5e', '#fff4dd', '#f9dc7c']], ['amasar', '#f4d083'], ['fuego', 'horno'], ['emplatar', ['#fff4dd', '#f6cf5e']]] },
  calabazada: { nombre: 'Crema de calabaza', usa: { calabaza: 1, cebolla: 1, leche: 1 }, venta: 148, plato: 'crema', color: '#f0a04e',
    pasos: [['cortar', 'calabaza'], ['cortar', 'cebolla'], ['echar', ['calabaza', 'cebolla', 'leche']], ['fuego', 'olla'], ['emplatar', ['#fff6e6', '#a9753f']]] },
  caldo: { nombre: 'Caldo de invierno', usa: { puerro: 1, espinaca: 1, aceite: 1 }, venta: 102, plato: 'crema', color: '#c5d99a',
    pasos: [['lavar', 'espinaca'], ['cortar', 'puerro'], ['echar', ['puerro', 'espinaca', 'aceite']], ['fuego', 'olla'], ['emplatar', ['#6fae6e', '#fff6e6']]] },
  queso: { nombre: 'Queso fresco', usa: { leche: 2 }, venta: 96, plato: 'queso', color: '#fff3d2',
    pasos: [['echar', ['leche', 'leche']], ['fuego', 'olla'], ['mezclar', ['#fffaf0', '#f6e9c8', '#fff3d2']], ['amasar', '#fff3d2']] },
  // Recetas que enseñan los vecinos
  mermelada: { nombre: 'Mermelada de frambuesa', de: 'jacinta', usa: { frambuesa: 3, azucar: 1 }, venta: 92, plato: 'tarro', color: '#d2436c',
    pasos: [['lavar', 'frambuesa'], ['echar', ['frambuesa', 'frambuesa', 'frambuesa', 'azucar']], ['fuego', 'olla'], ['mezclar', ['#d2436c', '#e8708f', '#b93358']]] },
  setas: { nombre: 'Setas a la sartén', de: 'bruna', usa: { seta: 2, romero: 1, aceite: 1 }, venta: 98, plato: 'setas', color: '#d9ab78',
    pasos: [['lavar', 'seta'], ['cortar', 'seta'], ['fuego', 'sarten'], ['emplatar', ['#8fc07c', '#6f9f78']]] },
  sopa: { nombre: 'Sopa del muelle', de: 'amadeo', usa: { trucha: 1, patata: 1 }, venta: 124, plato: 'sopa', color: '#f0c27a',
    pasos: [['lavar', 'trucha'], ['pelar', 'patata'], ['cortar', 'patata'], ['echar', ['trucha', 'patata', 'patata']], ['fuego', 'olla'], ['emplatar', ['#8fc07c', '#f08f7c']]] },
  galletas: { nombre: 'Galletas de romero', de: 'noor', usa: { romero: 1, harina: 1, huevos: 1, azucar: 1 }, venta: 90, plato: 'galletas', color: '#efc27f',
    pasos: [['cascar', 1], ['mezclar', ['#fff4dd', '#f9dc7c', '#9bbf8f']], ['amasar', '#f3dcae'], ['estirar', '#f3dcae'], ['fuego', 'horno']] },
  tortitas: { nombre: 'Tortitas de la merienda', de: 'teo', usa: { harina: 1, huevos: 1, leche: 1 }, venta: 72, plato: 'tortitas', color: '#efb867',
    pasos: [['cascar', 2], ['mezclar', ['#fff4dd', '#f9dc7c', '#fffdf4']], ['voltear', '#efb867'], ['emplatar', ['#ec6a70', '#df4c76']]] },
  bizcocho: { nombre: 'Bizcocho de miel', de: 'jacinta', usa: { huevos: 1, miel: 1, harina: 1 }, venta: 128, plato: 'pan', color: '#e3a552',
    pasos: [['cascar', 2], ['echar', ['harina', 'miel']], ['mezclar', ['#fff4dd', '#f2b544', '#f9dc7c']], ['fuego', 'horno'], ['emplatar', ['#f2b544', '#fffaf2']]] },
  tartaqueso: { nombre: 'Tarta de queso', de: 'noor', usa: { queso: 1, huevos: 1, miel: 1 }, venta: 235, plato: 'tartaqueso', color: '#f8dc9a',
    pasos: [['echar', ['queso', 'huevos', 'miel']], ['mezclar', ['#fff3d2', '#f9dc7c', '#f2b544']], ['estirar', '#e2b478'], ['fuego', 'horno'], ['emplatar', ['#d2436c', '#ec6a70', '#fffaf2']]] },
};
