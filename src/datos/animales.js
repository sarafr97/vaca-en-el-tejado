// Animales: mascotas del refugio y animales de la granja. Aquí se amplían variedades, nombres, precios y frases.
// Variedad: a = color principal, b = barriga y hocico, c = detalles (orejas, manchas, cola), dibujo: 'liso', 'manchas' o 'rayas'.
const v = (id, nombre, a, b, c, dibujo = 'liso') => ({ id, nombre, a, b, c, dibujo });
export const CARINO = [0, 30, 80, 150, 240, 350]; // puntos para cada corazón
export const MAX_MASCOTAS = 4;
export const MASCOTAS = {
  perro: {
    nombre: 'Perro', un: 'un perro', voz: 'ladra', mueble: 'camita', juego: 'Lanzarle la pelota', vel: 1.15,
    variedades: [v('canela', 'Canela', '#d99a5e', '#fff0d9', '#b06f3f'), v('chocolate', 'Chocolate', '#8a5a44', '#e8c9a4', '#6b4335'), v('manchado', 'Manchado', '#fff6ea', '#ffffff', '#7a5a54', 'manchas'), v('gris', 'Gris', '#a7a0ac', '#f4eef0', '#7f7889'), v('negro', 'Negro', '#544a58', '#f0d3b0', '#433a48')],
    nombres: ['Canelo', 'Lola', 'Bruno', 'Nuez', 'Pipo', 'Tila', 'Coco', 'Migas'],
    premios: ['queso', 'galletas', 'calabaza', 'zanahoria', 'huevos'], ayuda: 'Cuando te tenga cariño, encontrará cosas por el camino.', ayudaYa: 'De vez en cuando olfatea algo y te lo trae.',
    dice: ['Mueve la cola tan fuerte que mueve también el resto del perro.', 'Te trae un palo. Luego se lo lleva. Luego te lo trae.', 'Se sienta muy recto, como si le fueras a hacer una foto.', 'Ladea la cabeza. Está pensando en algo, o en nada.'],
  },
  gato: {
    nombre: 'Gato', un: 'un gato', voz: 'maulla', mueble: 'camita', juego: 'Jugar con el ovillo', vel: 1.05,
    variedades: [v('naranja', 'Naranja', '#eda55f', '#fff1dc', '#cc7a3d', 'rayas'), v('atigrado', 'Atigrado', '#a99a8f', '#f6ebdf', '#75675f', 'rayas'), v('blanco', 'Blanco', '#fffaf2', '#ffffff', '#f0cdb8'), v('siames', 'Siamés', '#f3e2c9', '#fff7ea', '#7d5f58'), v('tricolor', 'Tricolor', '#fff6ea', '#ffffff', '#d98a4e', 'manchas'), v('negro', 'Negro', '#4c4454', '#6a6072', '#3d3645')],
    nombres: ['Misi', 'Bigotes', 'Luna', 'Aceituna', 'Simón', 'Croqueta', 'Nube', 'Garbanzo'],
    premios: ['trucha', 'barbo', 'carpa', 'percasol', 'salvelino', 'leche', 'queso'], ayuda: 'Cuando te tenga cariño, su fama atraerá clientes a tu negocio.', ayudaYa: 'La gente entra más en tu negocio para ver si está.',
    dice: ['Te mira, parpadea despacio y decide que eres de los suyos.', 'Se tumba justo encima de lo que ibas a usar.', 'Ronronea como un motor muy pequeño.', 'Finge que no te ha visto. Te ha visto.'],
  },
  conejo: {
    nombre: 'Conejo', un: 'un conejo', voz: 'chilla', mueble: 'camita', juego: 'Echar una carrera', vel: 1.1, salta: true,
    variedades: [v('arena', 'Arena', '#dcb68a', '#fff4e2', '#c2936a'), v('blanco', 'Blanco', '#fffaf4', '#ffffff', '#f7c9c4'), v('gris', 'Gris', '#a9a6b3', '#f2eef2', '#86828f'), v('dalmata', 'Moteado', '#fff8ee', '#ffffff', '#6f6068', 'manchas'), v('cacao', 'Cacao', '#93685a', '#e9cdb6', '#74503f')],
    nombres: ['Trébol', 'Pelusa', 'Botón', 'Lino', 'Canica', 'Zapatilla', 'Rábano', 'Almendra'],
    premios: ['zanahoria', 'espinaca', 'rabano', 'fresa', 'margarita'], ayuda: 'Cuando te tenga cariño, encontrará semillas de la estación.', ayudaYa: 'Escarba aquí y allá y te trae semillas.',
    dice: ['Mueve la nariz. Es un sí.', 'Da un salto torcido en el aire. Eso es alegría de conejo.', 'Se lava la cara con las dos patas, con mucha dignidad.', 'Apoya la barbilla en tu zapato. Ahora el zapato es suyo.'],
  },
};
export const ACCESORIOS = [['nada', 'Nada'], ['collar', 'Collar'], ['panuelo', 'Pañuelo'], ['lazo', 'Lazo'], ['flor', 'Flor']];
export const COLORES_ACCESORIO = ['#e8607c', '#f4a24e', '#f6d15c', '#6fb58a', '#5fa8c9', '#7f78c4', '#fffaf2', '#5d5568'];

// ---------- La granja, junto al refugio. Medidas en casillas del mapa ----------
export const GRANJA = { x: 3.2, y: 33.6, ancho: 12.4, alto: 9.5, entrada: [13.4, 15.4] }; // valla exterior y hueco por donde se entra
export const CORRAL = { x: 3.9, y: 37, ancho: 8.6, alto: 1.5 };              // donde esperan por la mañana
export const PRADO = { x: 3.9, y: 40, ancho: 8.6, alto: 2.5 };               // donde pastan
export const DIVISION = { y: 39.2, x0: 3.2, x1: 13.2, puerta: [7.4, 9.2] };  // valla del prado y su puerta
export const COMEDERO = { x: 12.2, y: 37 };
/** Edificios que se construyen y amplían. x, y: centro de la base de la fachada. */
export const EDIFICIOS_GRANJA = {
  gallinero: { nombre: 'Gallinero', x: 5.4, y: 36.2, ancho: 3, fondo: 2, de: ['gallina'], alto3: 1.9, texto: 'Para gallinas. Cada una pone un huevo al día.', niveles: [{ precio: 60, plazas: 2 }, { precio: 140, plazas: 4 }, { precio: 240, plazas: 6 }] },
  establo: { nombre: 'Establo', x: 9.6, y: 36.2, ancho: 4.4, fondo: 2.4, de: ['vaca', 'oveja'], alto3: 2.6, texto: 'Para vacas y ovejas: leche cada día y lana cada dos.', niveles: [{ precio: 180, plazas: 2 }, { precio: 260, plazas: 4 }, { precio: 380, plazas: 6 }] },
  colmenar: { nombre: 'Colmenar', x: 14.9, y: 38.6, ancho: 1.2, fondo: 0.3, de: ['abejas'], alto3: 1.5, texto: 'Para abejas. Cada colmena da miel cada dos días.', niveles: [{ precio: 90, plazas: 1 }, { precio: 130, plazas: 2 }, { precio: 180, plazas: 3 }] },
};
export const SITIOS_COLMENA = [[14.9, 40.1], [14.9, 41.4], [14.9, 42.7]];
/** Animales de granja. cada: días entre un producto y el siguiente. */
export const GANADO = {
  gallina: {
    nombre: 'Gallina', casa: 'gallinero', precio: 40, da: 'huevos', cada: 1, coger: 'Coger el huevo de', mimar: 'Acariciar a', mimada: 'Acariciada', voz: 'cacarea', vel: 0.8,
    variedades: [v('rubia', 'Rubia', '#e0a765', '#f3d3a0', '#b8743f'), v('blanca', 'Blanca', '#fffaf0', '#ffffff', '#e4d8cc'), v('castana', 'Castaña', '#a9674a', '#d29a72', '#7a4636'), v('gris', 'Gris', '#a6a3b0', '#d9d6df', '#7d7988')],
    nombres: ['Clotilde', 'Paquita', 'Turuleta', 'Yema', 'Remedios', 'Pía', 'Marisol', 'Caty', 'Doña Pluma'],
  },
  vaca: {
    nombre: 'Vaca', casa: 'establo', precio: 150, da: 'leche', cada: 1, coger: 'Ordeñar a', mimar: 'Cepillar a', mimada: 'Cepillada', voz: 'muge', vel: 0.55,
    variedades: [v('manchada', 'Manchada', '#fffaf2', '#f7c4ba', '#6b5560', 'manchas'), v('canela', 'Canela', '#d4a071', '#f7cdb9', '#fff3e0', 'manchas'), v('crema', 'Crema', '#f5dfbd', '#f7c4ba', '#dcb98d'), v('chocolate', 'Chocolate', '#8f6251', '#eab6a5', '#74493c')],
    nombres: ['Margarita', 'Nata', 'Blanquita', 'Estrella', 'Mantequilla', 'Flora', 'Domitila', 'Vainilla'],
  },
  oveja: {
    nombre: 'Oveja', casa: 'establo', precio: 110, da: 'lana', cada: 2, coger: 'Esquilar a', mimar: 'Cepillar a', mimada: 'Cepillada', voz: 'bala', vel: 0.6,
    variedades: [v('blanca', 'Blanca', '#fffaf0', '#f3d9c4', '#e9c9b4'), v('carinegra', 'Carinegra', '#fdf6ea', '#6a5a64', '#584a54'), v('parda', 'Parda', '#cdb097', '#8d6a58', '#7a5a4b'), v('gris', 'Gris', '#c9c5cd', '#8b8590', '#77717d'), { ...v('verde', 'Verde', '#8fdc86', '#5f8f78', '#4f7a68'), rara: true }],
    nombres: ['Nube', 'Algodón', 'Merengue', 'Beatriz', 'Rizos', 'Manta', 'Espuma', 'Doña Lana'],
  },
  abejas: {
    nombre: 'Enjambre', casa: 'colmenar', precio: 60, da: 'miel', cada: 2, coger: 'Recoger la miel de', mimar: 'Poner flores a', mimada: 'Con flores', voz: 'zumba', vel: 0, sinCrias: true,
    variedades: [v('amarilla', 'Amarilla', '#f6cf6a', '#fff3d0', '#d99a3f'), v('azul', 'Azul', '#9cc4d6', '#eaf5f8', '#6f9fb8'), v('rosa', 'Rosa', '#f4b1a6', '#fdeae4', '#d98476'), v('verde', 'Verde', '#a9d0a0', '#eff8e8', '#78a874')],
    nombres: ['Las Zumbonas', 'Reina Pepa', 'Las Atareadas', 'Dulce Hogar', 'Reina Sol', 'Las del Romero'],
  },
};
// Cada personalidad agradece más un cuidado: comida, mimo o prado
export const CARACTERES = {
  glotona: { nombre: 'Glotona', prefiere: 'comida', texto: 'Lo que más agradece es la comida.' }, mimosa: { nombre: 'Mimosa', prefiere: 'mimo', texto: 'Lo que más agradece son los mimos.' }, aventurera: { nombre: 'Aventurera', prefiere: 'prado', texto: 'Lo que más agradece es salir al prado.' },
  dormilona: { nombre: 'Dormilona', prefiere: 'mimo', texto: 'Se duerme mientras la cepillas.' }, curiosa: { nombre: 'Curiosa', prefiere: 'prado', texto: 'Tiene que olerlo todo dos veces.' }, presumida: { nombre: 'Presumida', prefiere: 'mimo', texto: 'Sabe perfectamente que es guapa.' }, tranquila: { nombre: 'Tranquila', prefiere: 'comida', texto: 'Mastica como si no existiera el lunes.' },
};
export const DIAS_CRIA = 4, FELIZ_CRIA = 60; // días que tarda en crecer y felicidad necesaria para tener crías
export const ANIMOS = [[75, 'Feliz'], [45, 'Contenta'], [20, 'Un poco triste'], [0, 'Triste']];
// Productos. La calidad, de 1 a 3, va detrás: leche_3. Los del puesto no llevan calidad.
export const PRODUCTOS_GRANJA = {
  huevos: { nombre: 'Huevos', venta: 20 }, leche: { nombre: 'Leche', venta: 32 }, lana: { nombre: 'Lana', venta: 46 }, miel: { nombre: 'Miel', venta: 48 },
};
export const CALIDAD = ['', '', ' buena', ' excelente'], PRECIO_CALIDAD = [0, 0.7, 1, 1.4];
// Lo que se teje en el telar. da: mueble (al baúl), prenda (al armario del creador) o cosa (a la mochila)
export const TEJIDOS = {
  bufanda: { nombre: 'Bufanda de lana', lana: 1, cosa: 'bufanda', texto: 'Para vender o regalar.', k: '#e8806f' },
  calcetines: { nombre: 'Calcetines gordos', lana: 1, cosa: 'calcetines', texto: 'Para vender o regalar.', k: '#7fb3c9' },
  puf: { nombre: 'Puf de lana', lana: 2, mueble: 'puf', texto: 'Para tu casa o tu negocio.', k: '#f2c14e' },
  tapiz: { nombre: 'Tapiz', lana: 2, mueble: 'tapiz', texto: 'Se cuelga en la pared.', k: '#8a7fb0' },
  alfombralana: { nombre: 'Alfombra de lana', lana: 3, mueble: 'alfombralana', texto: 'Muy mullida. A los gatos les encanta.', k: '#fbf1e2' },
  poncho: { nombre: 'Poncho', lana: 3, prenda: ['detalle', 'poncho'], texto: 'Ropa nueva: se pone en el espejo, en Accesorios.', k: '#6fae9e' },
  orejitas: { nombre: 'Gorro con orejas', lana: 2, prenda: ['sombrero', 'orejitas'], texto: 'Ropa nueva: se pone en el espejo, en Accesorios.', k: '#e8a0bd' },
};
export const COSAS_LANA = { bufanda: { nombre: 'Bufanda de lana', venta: 92 }, calcetines: { nombre: 'Calcetines gordos', venta: 84 } };
