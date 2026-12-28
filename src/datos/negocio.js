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
  heladeria: { nombre: 'Heladería', rotulo: 'Helados', texto: 'Cucuruchos, tarrinas y granizados. Cada cliente trae sus sabores pensados desde casa.', muestra: ['neg:cucurucho', 'neg:tarrina', 'neg:copa'], stock: [], lema: '',
    muebles: [['vitrina', 6, 1], ['mesa', 1, 3], ['silla', 0, 3, 1], ['silla', 3, 3, 3], ['mesa', 7, 3], ['silla', 6, 3, 1], ['silla', 9, 3, 3], ['pizarra', 0, 0]] },
  pasteleria: { nombre: 'Pastelería', rotulo: 'Pasteles', texto: 'Magdalenas, galletas, tartaletas y tartas de cumpleaños. También puedes vender bollos.', muestra: ['neg:magdalena', 'neg:tarta', 'neg:corazones'], stock: ['bollo'], lema: 'Vender también tus bollos',
    muebles: [['vitrina', 6, 1], ['mesa', 1, 3], ['silla', 0, 3, 1], ['silla', 3, 3, 3], ['mesa', 7, 3], ['silla', 6, 3, 1], ['silla', 9, 3, 3], ['pizarra', 0, 0]] },
  libreria: { nombre: 'Librería', rotulo: 'Libros', texto: 'Cuadernos cosidos a mano, cuentos ilustrados y marcapáginas de flores.', muestra: ['neg:cuaderno', 'neg:cuento', 'neg:marcapaginas'], stock: [], lema: '',
    muebles: [['estanteria', 0, 0], ['estanteria', 7, 0], ['expositor', 1, 3], ['butaca', 7, 3], ['lampara', 8, 3], ['pizarra', 6, 0]] },
  jugueteria: { nombre: 'Juguetería', rotulo: 'Juguetes', texto: 'Osos de trapo, peonzas de madera y cestas de sorpresas. Clientela pequeña y muy exigente.', muestra: ['neg:peluche', 'neg:peonza', 'neg:sorpresas'], stock: ['tejido'], lema: 'Vender también lo que tejas',
    muebles: [['juguetes', 0, 0], ['juguetes', 7, 0], ['caballito', 1, 3], ['expositor', 7, 3], ['pizarra', 6, 0]] },
  alfareria: { nombre: 'Alfarería', rotulo: 'Barro', texto: 'Tazas, jarrones y vajillas. Se levantan en el torno y se pintan a mano.', muestra: ['neg:tazabarro', 'neg:jarron', 'neg:vajilla'], stock: [], lema: '',
    muebles: [['torno', 7, 1], ['cacharros', 0, 0], ['cacharros', 7, 3], ['expositor', 1, 3], ['pizarra', 9, 0]] },
  perfumeria: { nombre: 'Perfumería', rotulo: 'Aromas', texto: 'Colonias, sales de baño y perfumes que se mezclan gota a gota al gusto de cada quien.', muestra: ['neg:colonia', 'neg:perfume', 'neg:saquito'], stock: [], lema: '',
    muebles: [['frascos', 0, 0], ['frascos', 7, 0], ['expositor', 1, 3], ['jarron', 7, 3], ['espejo', 6, 0], ['pizarra', 9, 3]] },
};
/** En estos la gente se sienta; en los demás se lleva lo que compra. */
export const CON_MESAS = ['cafeteria', 'heladeria', 'pasteleria'];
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
  cucurucho: { tipo: 'heladeria', nombre: 'Cucurucho a su gusto', precio: 28, nivel: 0, pasos: [['bolas', { en: 'cono', n: 3 }], ['espolvorear', { que: 'los fideos de colores' }]] },
  granizado: { tipo: 'heladeria', nombre: 'Granizado de naranja', precio: 32, nivel: 0, pasos: [['exprimir'], ['llenar', { k: '#ffb03f', de: 'jarra', en: 'vaso', que: 'granizado' }], ['adornar', { a: ['hielo', 'menta'], n: 5 }]] },
  tarrina: { tipo: 'heladeria', nombre: 'Tarrina grande', precio: 44, nivel: 1, pasos: [['bolas', { en: 'tarrina', n: 5 }], ['espolvorear', { que: 'las virutas de chocolate', k: ['#5b3a2b', '#8a5a42', '#fff6e4'] }]] },
  copa: { tipo: 'heladeria', nombre: 'Copa de fresas', precio: 88, nivel: 2, usa: { fresa: 2 }, pasos: [['lavar', 'fresa'], ['bolas', { en: 'copa', n: 4 }], ['decorar', { a: ['nata', 'fresa'], n: 6 }]] },
  corazones: { tipo: 'pasteleria', nombre: 'Galletas de corazón', precio: 28, nivel: 0, pasos: [['estirar', '#f0cf96'], ['espolvorear', { que: 'el azúcar de colores' }]] },
  magdalena: { tipo: 'pasteleria', nombre: 'Magdalena con nata', precio: 32, nivel: 0, pasos: [['mezclar', ['#fff3d6', '#f3d08c', '#f7dfae']], ['decorar', { a: ['nata', 'f0'], n: 5 }]] },
  tartaleta: { tipo: 'pasteleria', nombre: 'Tartaleta de fresa', precio: 80, nivel: 1, usa: { fresa: 2 }, pasos: [['lavar', 'fresa'], ['estirar', '#f0cf96'], ['decorar', { a: ['fresa', 'fresa', 'menta'], n: 7 }]] },
  tarta: { tipo: 'pasteleria', nombre: 'Tarta de cumpleaños', precio: 60, nivel: 2, pasos: [['mezclar', ['#fff3d6', '#f59db0', '#f9c9d2']], ['decorar', { a: ['nata', 'fresa'], n: 8 }], ['espolvorear', { que: 'los fideos de colores' }]] },
  cuaderno: { tipo: 'libreria', nombre: 'Cuaderno cosido', precio: 28, nivel: 0, pasos: [['coser', { que: 'el lomo del cuaderno', k: '#6fae9e' }], ['sello']] },
  marcapaginas: { tipo: 'libreria', nombre: 'Marcapáginas de flores', precio: 30, nivel: 0, pasos: [['decorar', { a: ['f0', 'f3', 'f2', 'f4'], n: 6 }], ['lazo']] },
  libro: { tipo: 'libreria', nombre: 'Libro sorpresa', precio: 40, nivel: 1, pasos: [['envolver', 'neg:libro'], ['sello']] },
  cuento: { tipo: 'libreria', nombre: 'Cuento ilustrado', precio: 58, nivel: 2, pasos: [['pintar', 'neg:cuento'], ['coser', { que: 'las páginas', k: '#e88a78' }]] },
  peluche: { tipo: 'jugueteria', nombre: 'Oso de trapo', precio: 34, nivel: 0, pasos: [['coser', { que: 'la barriga del oso', k: '#d9a273' }], ['lazo']] },
  peonza: { tipo: 'jugueteria', nombre: 'Peonza de madera', precio: 32, nivel: 0, pasos: [['torno', { forma: 'peonza', k: '#dcae7c' }], ['pintar', 'neg:peonza']] },
  sorpresas: { tipo: 'jugueteria', nombre: 'Cesta de sorpresas', precio: 60, nivel: 2, pasos: [['meter', { en: 'cesta', l: ['neg:peluche', 'neg:peonza', 'neg:cuento', 'neg:corazones'] }], ['lazo']] },
  tazabarro: { tipo: 'alfareria', nombre: 'Taza de barro', precio: 30, nivel: 0, pasos: [['torno', { forma: 'taza' }], ['pintar', 'neg:tazabarro']] },
  jarron: { tipo: 'alfareria', nombre: 'Jarrón pintado', precio: 42, nivel: 1, pasos: [['torno', { forma: 'jarron' }], ['pintar', 'neg:jarron']] },
  vajilla: { tipo: 'alfareria', nombre: 'Vajilla del pueblo', precio: 104, nivel: 2, usa: { arcilla: 3 }, pasos: [['torno', { forma: 'cuenco' }], ['pintar', 'neg:vajilla'], ['sello']] },
  colonia: { tipo: 'perfumeria', nombre: 'Colonia de azahar', precio: 28, nivel: 0, pasos: [['llenar', { k: '#ffd9a0', de: 'jarra', en: 'frasco', que: 'colonia' }], ['lazo']] },
  saquito: { tipo: 'perfumeria', nombre: 'Saquito de lavanda', precio: 30, nivel: 0, pasos: [['coser', { que: 'el saquito', k: '#cdb8e6' }], ['lazo']] },
  sales: { tipo: 'perfumeria', nombre: 'Sales de baño', precio: 38, nivel: 1, pasos: [['mezclar', ['#ffffff', '#b79ad3', '#dccbf3']], ['sello']] },
  perfume: { tipo: 'perfumeria', nombre: 'Perfume a su gusto', precio: 62, nivel: 2, pasos: [['esencias'], ['lazo']] },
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
