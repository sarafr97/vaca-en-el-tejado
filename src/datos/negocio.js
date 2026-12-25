// Tu negocio: tipos de local, productos, fama, mejoras y gente que viene de fuera.
// Producto: precio, nivel (fama necesaria), usa (cosas de la mochila) y pasos: [tipo, dato].
// Los pasos están en ui/pasosNegocio.js; también valen los de la cocina.
export const HORA_ABRIR = 8, HORA_CERRAR = 21;
export const TIPOS = {
  cafeteria: { nombre: 'Cafetería', rotulo: 'Café', texto: 'Café, té, zumos y los platos que cocines en casa. La gente se sienta a disfrutarlos.', muestra: ['neg:cafe', 'neg:zumo', 'neg:chocolate'], stock: ['plato', 'bollo'], lema: 'Servir tus platos y bollos',
    muebles: [['cafetera', 6, 1], ['mesa', 1, 3], ['silla', 0, 3, 1], ['silla', 3, 3, 3], ['mesa', 7, 3], ['silla', 6, 3, 1], ['silla', 9, 3, 3], ['pizarra', 0, 0]] },
  floristeria: { nombre: 'Floristería', rotulo: 'Flores', texto: 'Ramos, macetas pintadas y coronas. Cada ramo se monta flor a flor, como lo pida cada cliente.', muestra: ['neg:ramito', 'neg:maceta', 'neg:corona'], stock: [], lema: '',
    muebles: [['cubos', 1, 3], ['cubos', 7, 3], ['cubos', 0, 1], ['jarron', 9, 0], ['pizarra', 7, 0]] },
  tienda: { nombre: 'Tienda', rotulo: 'Tienda', texto: 'Velas, jabones, postales y lo que traigas de la huerta, de la granja, del campo o del río, bien envuelto.', muestra: ['neg:vela', 'neg:jabon', 'neg:cesta'], stock: ['cosecha', 'especial', 'silvestre', 'pez', 'plato', 'granja', 'tejido', 'bollo'], lema: 'Vender también lo de tu mochila',
    muebles: [['expositor', 1, 3], ['expositor', 7, 3], ['estanteria', 0, 0], ['pizarra', 7, 0]] },
};
export const PRODUCTOS = {
  cafe: { tipo: 'cafeteria', nombre: 'Café con leche', precio: 24, nivel: 0, pasos: [['moler'], ['llenar', { k: '#7a4a33', de: 'cafetera', que: 'café' }], ['trazar']] },
  te: { tipo: 'cafeteria', nombre: 'Té con limón', precio: 20, nivel: 0, pasos: [['llenar', { k: '#d98f3e', de: 'tetera', que: 'té' }], ['adornar', { a: ['limon', 'menta'], n: 4 }]] },
  zumo: { tipo: 'cafeteria', nombre: 'Zumo de naranja', precio: 30, nivel: 1, pasos: [['exprimir'], ['llenar', { k: '#ffb03f', de: 'jarra', en: 'vaso', que: 'zumo' }], ['adornar', { a: ['hielo', 'menta'], n: 4 }]] },
  chocolate: { tipo: 'cafeteria', nombre: 'Chocolate con nubes', precio: 38, nivel: 2, pasos: [['mezclar', ['#5b3426', '#a0694a', '#7b4a34']], ['llenar', { k: '#6b3d2b', de: 'jarra', que: 'chocolate' }], ['adornar', { a: ['nube', 'canela'], n: 6 }]] },
  batido: { tipo: 'cafeteria', nombre: 'Batido de fresa', precio: 74, nivel: 1, usa: { fresa: 2 }, pasos: [['lavar', 'fresa'], ['llenar', { k: '#f7a3b0', de: 'jarra', en: 'vaso', que: 'batido' }], ['adornar', { a: ['nata', 'fresa'], n: 5 }]] },
  ramito: { tipo: 'floristeria', nombre: 'Ramo a su gusto', precio: 34, nivel: 0, pasos: [['ramo'], ['tallos'], ['lazo']] },
  maceta: { tipo: 'floristeria', nombre: 'Maceta pintada', precio: 30, nivel: 0, pasos: [['pintar', 'maceta'], ['meter', { en: 'maceta', l: ['neg:tierra', 'neg:planton'] }]] },
  silvestre: { tipo: 'floristeria', nombre: 'Ramo silvestre', precio: 82, nivel: 1, usa: { margarita: 2, romero: 1 }, pasos: [['tallos', 'silvestre'], ['lazo']] },
  corona: { tipo: 'floristeria', nombre: 'Corona de flores', precio: 52, nivel: 2, pasos: [['adornar', { a: ['f0', 'f3', 'f1', 'f4'], n: 10, aro: true }], ['lazo']] },
  vela: { tipo: 'tienda', nombre: 'Vela de miel', precio: 26, nivel: 0, pasos: [['llenar', { k: '#ffd98a', de: 'jarra', en: 'tarro', que: 'cera' }], ['sello']] },
  jabon: { tipo: 'tienda', nombre: 'Jabón de lavanda', precio: 28, nivel: 0, pasos: [['envolver', 'neg:jabon'], ['sello']] },
  postal: { tipo: 'tienda', nombre: 'Postal pintada', precio: 34, nivel: 1, pasos: [['pintar', 'postal'], ['sello']] },
  cesta: { tipo: 'tienda', nombre: 'Cesta de regalo', precio: 62, nivel: 2, pasos: [['meter', { en: 'cesta', l: ['neg:vela', 'neg:jabon', 'plato:mermelada', 'plato:galletas'] }], ['lazo']] },
};
export const MARGEN_STOCK = 1.35; // lo de la mochila se paga mejor aquí que en el puesto
export const FAMA = [0, 40, 110, 220, 380, 600];
export const NOMBRES_FAMA = ['Recién abierto', 'Con clientela', 'Conocido en el pueblo', 'Muy querido', 'Famoso en el valle', 'Leyenda del lugar'];
export const MEJORAS = {
  cartel: { nombre: 'Cartel en el camino', texto: 'La gente entra más a menudo.', precio: 180, dibujo: 'neg:cartel' },
  utensilios: { nombre: 'Buenos utensilios', texto: 'Las marcas de cada paso son más anchas. Es más fácil lograr tres estrellas.', precio: 240, dibujo: 'neg:utensilios' },
  gramola: { nombre: 'Gramola', texto: 'Con música, las propinas suben.', precio: 320, dibujo: 'neg:gramola' },
  ayudante: { nombre: 'Lía, tu ayudante', texto: 'Atiende por su cuenta a quien lleve un rato esperando.', precio: 480, nivel: 2, dibujo: null },
};
export const LIA = { piel: '#d99c73', peinado: 'coleta', pelo: '#c9583f', ropa: 'peto', colorRopa: '#6f8fc4', sombrero: 'nada', detalle: 'panuelo', colorAccesorio: '#f2d272' };
// Visitantes: nombre y manera de hablar. Su aspecto se inventa al llegar.
export const VISITANTES = ['Rosa', 'Martín', 'Olmo', 'Carmela', 'Iker', 'Salma', 'Tomás', 'Violeta', 'Hugo', 'Remedios', 'Nadia', 'Fermín', 'Alba', 'Santi', 'Yolanda', 'Bao', 'Candela', 'Leo'];
export const PEDIR = ['Hola. Me han hablado muy bien de este sitio. ¿Me pones {c}?', 'Buenas. Hoy me apetece {c}.', 'Vengo andando desde el otro valle. Creo que me he ganado {c}.', 'Qué bien huele aquí. {C}, por favor.', 'Es para darme un capricho: {c}.', 'No tengo ninguna prisa. {C}, cuando puedas.', 'Mi hermana me dijo: «pide {c}». Y yo le hago caso en todo.'];
export const PEDIR_VECINO = {
  jacinta: '¡Mira qué local! Ya era hora de que esto tuviera vida. {C}, y no me cobres de menos, que me enfado.', teo: '¡Hola! Vengo como cliente de verdad. Con dinero y todo. ¡{C}, por favor!', bruna: 'Ese mostrador aguanta un terremoto, que lo sé yo. ¿Me pones {c}?',
  amadeo: 'Buenas... Yo venía a pedir algo. Ah, sí. {C}.', noor: 'Hola. Qué sitio tan tranquilo. ¿Podría ser {c}? Sin prisa.',
  fermin: 'Buenas. Vengo con el viento a favor y hambre en contra. {C}, por favor.',
  iker: 'Buenas. En mi barco no había nada como esto. {C}, por favor.', carmela: 'Vengo a espiar a la competencia. Es broma. O no. ¿Me pones {c}?', salma: 'He dejado las plantas solas cinco minutos. {C}, y vuelvo corriendo. Despacio, vaya.', nadia: 'Hola. {C}, por favor. ¿Y puedo ver cómo funciona por dentro?', candela: 'Qué bien suena este sitio. ¿Podría ser {c}?',
};
export const CONTENTO = [['Está bien, gracias.', 'Muchas gracias. Volveré.'], ['¡Qué bueno! Muchas gracias.', 'Justo lo que quería.'], ['¡Es perfecto! Se lo voy a contar a todo el mundo.', 'Nunca me lo habían hecho tan bien.', 'Esto es una maravilla. Quédate con la vuelta.']];
export const crearNegocio = () => ({ tipo: null, nombre: '', fama: 0, clientes: 0, quita: [], stock: true, mejoras: [], maestria: {}, puestos: [], hoy: { dia: 0, clientes: 0, ventas: 0, propinas: 0, vecinos: [] } });
