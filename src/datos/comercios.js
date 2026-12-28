// Valdetoldos: quién pone tienda, qué vende cada una y qué piden. Los solares están en datos/mapa.js (c1 a c10).
import { azarCon } from '../nucleo/util.js';
const ap = (piel, peinado, pelo, ropa, colorRopa, sombrero, detalle, colorAccesorio) => ({ piel, peinado, pelo, ropa, colorRopa, sombrero, detalle, colorAccesorio });

export const DIA_APERTURA = 3, NOCHES_OBRA = 2, NOCHES_DUDA = 2; // cuándo se abre el pueblo, lo que tarda una tienda y lo que alguien espera tu consejo
export const LOTES = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10'];
/** Locales que se pueden comprar. */
export const EN_VENTA = { local2: { precio: 900, nota: 'Está en la entrada del pueblo: lo primero que ve quien llega.' }, local3: { precio: 1500, nota: 'Da a la plaza de la fuente. Es el mejor sitio de Valdetoldos.' } };

/** Quienes vienen de fuera a poner su tienda: no viven en el pueblo, pero están siempre detrás del mostrador. */
export const TENDEROS = {
  rosa: { nombre: 'Rosa', tono: 350, apariencia: ap('#edb994', 'coleta', '#c9583f', 'vestido', '#f4a89a', 'nada', 'panuelo', '#fffaf2'), frases: ['Vengo del otro valle con dos maletas. En una traigo ropa y en la otra, moldes.', 'Me preguntaron si aquí habría clientela. Dije que donde hay vacas en los tejados hay de todo.', 'Hoy he vendido tres y me he comido uno. Voy ganando.'] },
  olmo: { nombre: 'Olmo', tono: 190, apariencia: ap('#c98d62', 'corto', '#5a4a44', 'peto', '#8fc1b0', 'nada', 'bufanda', '#d98f72'), frases: ['El barro no se enfada nunca. Se rompe, que es distinto.', 'Si una taza sale torcida, le pongo un nombre y la vendo más cara.', 'Tengo las manos limpias. Este color ya es mío.'] },
  remedios: { nombre: 'Remedios', tono: 300, apariencia: ap('#f8d0b3', 'mono', '#b9b3bd', 'vestido', '#8fc1dd', 'nada', 'gafas', '#f2d272'), frases: ['Mi nombre ya era un anuncio. Solo faltaba la tienda.', 'Aquí se viene a oler, a probar y a contarme cosas. Comprar es opcional, pero lo miro mal.', 'He tenido cuatro tiendas. Las tres primeras fueron ensayo.'] },
  martin: { nombre: 'Martín', tono: 220, apariencia: ap('#d99c73', 'rizado', '#4a3a3a', 'jersey', '#f2d272', 'nada', 'nada', '#6f8fc4'), frases: ['Si no lo tengo, no hace falta. Y si hace falta, lo tengo el jueves.', 'He puesto el toldo tres veces. La cuarta fue Bruna.', 'Me gusta este sitio. La gente entra a mirar y se queda a hablar.'] },
};
/** Por orden: quien quiere poner tienda, entre qué dos cosas duda y cómo la llamaría. Se salta a quien aún no vive en el pueblo. */
export const PROYECTOS = [
  { quien: 'jacinta', dudas: { floristeria: 'La Regadera', perfumeria: 'Agua de Jacinta' } },
  { quien: 'rosa', dudas: { heladeria: 'Helados Rosa', pasteleria: 'Dulces Rosa' } },
  { quien: 'amadeo', dudas: { libreria: 'El Renglón Torcido', tienda: 'Cosas de Amadeo' } },
  { quien: 'olmo', dudas: { alfareria: 'Barro y Paciencia', tienda: 'Lo de Olmo' } },
  { quien: 'teo', dudas: { jugueteria: 'El Club del Juguete', heladeria: 'Teo sobre Hielo' }, pide: ['¡{n}! Mi abuela me deja poner una tienda si ella lleva las cuentas. ¡Una tienda MÍA!', 'Estoy entre una juguetería y una heladería. Llevo dos noches sin dormir. Bueno, una. ¿Tú qué pondrías?'], gracias: '¡Eso! ¡Era eso! Voy a decírselo a Bruna antes de que se me olvide.' },
  { quien: 'noor', dudas: { perfumeria: 'Flor de Noor', libreria: 'Páginas Quietas' }, pide: ['He estado pensando en una tienda pequeña. Con poca gente y sin música alta.', 'Me gustan los libros y me gustan los perfumes suaves. No me decido. ¿Qué dices tú?'], gracias: 'Gracias. Creo que ya lo sabía, pero me hacía falta oírlo.' },
  { quien: 'remedios', dudas: { pasteleria: 'La Tarta de Remedios', perfumeria: 'Remedios y Aromas' }, pide: ['Quiero abrir aquí. Sé hacer tartas y sé hacer colonias, y no quiero mezclar las dos cosas otra vez.', '¿Qué le falta más a Valdetoldos?'], gracias: 'Hecho. Te guardaré una muestra.' },
  { quien: 'martin', dudas: { cafeteria: 'El Rato de Martín', tienda: 'El Jueves Llega' }, pide: ['He visto un solar con buena sombra. Podría poner un café, con sillas fuera del camino.', 'O una tienda de todo un poco. Tú que conoces a la gente: ¿café o tienda?'], gracias: 'Me fío. Empiezo mañana, que hoy ya he hablado mucho.' },
  { quien: 'carmela', dudas: { pasteleria: 'Dulce Carmela', cafeteria: 'El Segundo Café' }, pide: ['El horno de la panadería se me queda pequeño. Quiero otro sitio, solo para caprichos.', '¿Pastelería o café? Piénsalo como cliente. Como cliente con hambre.'], gracias: '¡Marchando! Y no se lo digas a los cruasanes, que se ponen celosos.' },
  { quien: 'iker', dudas: { tienda: 'El Ancla', heladeria: 'Bajo Cero' }, pide: ['En los puertos siempre hay una tienda donde encuentras de todo. Aquí falta.', 'Aunque un helado mirando a tierra también tiene su aquel. ¿Qué rumbo pongo?'], gracias: 'Rumbo puesto. Gracias, capitán. O capitana. O lo que te guste más.' },
  { quien: 'candela', dudas: { libreria: 'La Última Página', cafeteria: 'Café con Eco' }, pide: ['Me gustaría un sitio donde tocar flojito mientras la gente hace otra cosa.', '¿Entre libros o entre tazas?'], gracias: 'Suena bien. Ya le estoy oyendo la melodía.' },
  { quien: 'nadia', dudas: { jugueteria: 'Inventos Sin Peligro', alfareria: 'Torno Turbo' }, pide: ['Tengo un plan de negocio de once páginas. Diez son dibujos.', '¿Juguetes que se mueven solos o un torno a toda velocidad?'], gracias: 'Anotado. Riesgo de explosión: bajísimo.' },
  { quien: 'bruna', dudas: { alfareria: 'Manos a la Tierra', jugueteria: 'Madera que Rueda' }, pide: ['He levantado todas las tiendas de aquí menos una: la mía.', '¿Me ves con barro o con juguetes de madera?'], gracias: 'Pues ya está. Esta la hago con tablón del bueno.' },
];
/** Fachada, interior y género de cada tipo. da: lo que vende de la mochila; muebles: los que vende; compra: lo que te compra, con su nombre; sirve: lo que se toma allí. */
export const OFICIO = {
  cafeteria: { estilo: { pared: '#fbe3cf', tejado: '#d98c78', puerta: '#a9826a', postigo: '#d9a58f', toldo: '#c98b73' }, sala: ['tablas', '#c79a77', 'zocalo', '#fdebd3'], da: ['pan', 'cruasan'], muebles: ['cafetera', 'silla', 'mesa'], compra: [['plato', 'bollo'], 'platos y bollos'], sirve: ['Tomar un café', 14] },
  floristeria: { estilo: { pared: '#e6eedd', tejado: '#a9c39a', puerta: '#6fae9e', postigo: '#8cc3b4', toldo: '#8fc58c', flores: true }, sala: ['baldosas', '#b9d2c4', 'zocalo', '#d5e8d8'], da: ['margarita'], muebles: ['jarron', 'planta', 'cubos'], compra: [['silvestre'], 'flores y cosas del campo'] },
  tienda: { estilo: { pared: '#fff6e6', tejado: '#c9a06f', puerta: '#6f8fc4', postigo: '#7fa9c4', toldo: '#6f8fc4' }, sala: ['tablas', '#e0b98f', 'lisa', '#fbe6a9'], da: ['harina', 'azucar', 'aceite'], muebles: ['lampara', 'comoda', 'cuadro'], compra: [['cosecha', 'pez'], 'verdura y pescado'] },
  heladeria: { estilo: { pared: '#dcebf0', tejado: '#e2a184', puerta: '#e08f86', postigo: '#f0a9b4', toldo: '#f0a9b4' }, sala: ['damero', '#c3cfe0', 'rayas', '#cfe3ee'], da: ['leche'], muebles: ['vitrina', 'silla'], compra: [['granja', 'cosecha'], 'leche, huevos y fruta'], sirve: ['Tomar un helado', 14] },
  pasteleria: { estilo: { pared: '#f8d3d3', tejado: '#dd9280', puerta: '#e08f86', postigo: '#fffaf2', toldo: '#f59db0' }, sala: ['damero', '#d9c3dd', 'lunares', '#f8d3c5'], da: ['ensaimada', 'cruasan'], muebles: ['vitrina', 'mesa'], compra: [['granja', 'silvestre'], 'huevos, leche y frutos del campo'], sirve: ['Merendar algo', 16] },
  libreria: { estilo: { pared: '#e6dcf0', tejado: '#8fb0cc', puerta: '#8a7fb0', postigo: '#b2a8d4', toldo: '#8a7fb0' }, sala: ['espiga', '#c79a77', 'zocalo', '#e2d8ee'], da: [], muebles: ['estanteria', 'butaca', 'lampara'], compra: [['rareza', 'silvestre'], 'rarezas y hojas del campo'] },
  jugueteria: { estilo: { pared: '#fbe9ae', tejado: '#e79a78', puerta: '#6f8fc4', postigo: '#f0d08a', toldo: '#e3b04f' }, sala: ['tablas', '#e0b98f', 'lunares', '#fbe6a9'], da: [], muebles: ['juguetes', 'caballito', 'camita'], compra: [['tejido', 'material'], 'lana tejida y materiales'] },
  alfareria: { estilo: { pared: '#fbe3cf', tejado: '#c9a06f', puerta: '#7d5a63', postigo: '#e2b08f', toldo: '#d98c78' }, sala: ['baldosas', '#e2a78c', 'lisa', '#fdebd3'], da: ['arcilla'], muebles: ['cacharros', 'torno', 'jarron'], compra: [['material'], 'arcilla, piedra y otros materiales'] },
  perfumeria: { estilo: { pared: '#e6dcf0', tejado: '#a592c0', puerta: '#e08f86', postigo: '#fffaf2', toldo: '#b2a8d4', flores: true }, sala: ['espiga', '#d9c3dd', 'rayas', '#e2d8ee'], da: ['romero'], muebles: ['frascos', 'espejo', 'jarron'], compra: [['silvestre', 'granja'], 'flores, hierbas y miel'] },
};
/** Regalos de tienda que le gustan a cada cual, por el tipo de tienda donde se compran. */
export const GUSTA_DE = { jacinta: ['floristeria', 'perfumeria', 'alfareria'], teo: ['jugueteria', 'heladeria'], bruna: ['alfareria', 'cafeteria'], amadeo: ['libreria', 'cafeteria'], noor: ['libreria', 'perfumeria', 'jugueteria'], iker: ['tienda', 'heladeria'], carmela: ['pasteleria', 'alfareria'], salma: ['floristeria', 'libreria'], nadia: ['jugueteria', 'libreria'], candela: ['perfumeria', 'libreria', 'heladeria'], fermin: ['tienda', 'pasteleria'] };
/** Quienes pasean por las calles. */
export const PASEANTES = ['He venido a por una cosa y ya llevo cinco.', 'En mi valle hay una tienda. Una. Y cierra.', 'Lo mejor son los toldos. Dan sombra y conversación.', 'Me han dicho que el truco es entrar en todas y no decidir nada.', '¿Tú también tienes tienda aquí? Qué suerte, con esta plaza.', 'He dejado el burro en la entrada. Es una bicicleta, pero la llamo así.', 'Vengo cada semana. Un día compraré algo.', 'Huele a pan, a flores y a tejado recién puesto.'];

// ---------- La biblioteca de Amadeo, en la Casa del Pueblo ----------
/** Cada libro da por un día el talento que trae. */
export const LIBROS = {
  huerta: { titulo: 'La paciencia del rábano', texto: 'Trata de una semilla que no tenía prisa. Hoy recogerás a veces una pieza de más.', k: '#8fc58c' },
  cocina: { titulo: 'Doce maneras de no quemar el arroz', texto: 'La trece viene en blanco, para apuntar la tuya. Hoy tus platos se venden un 20 % más caros.', k: '#f4a89a' },
  comercio: { titulo: 'El cliente siempre tiene sed', texto: 'Memorias de un vendedor de botijos. Hoy vendes todo un 10 % más caro.', k: '#f2d272' },
  artesania: { titulo: 'Clavos: una historia de amor', texto: 'Hay un capítulo entero sobre el martillo. Hoy los muebles te salen un 20 % más baratos y sacas más material.', k: '#8fc1dd' },
};
export const LEIDO = ['Amadeo ha escrito en el margen: «Muy cierto».', 'Entre las páginas hay una hoja seca y un billete de autobús de hace treinta años.', 'Falta la última página. Alguien ha apuntado cómo cree que acaba.', 'Está subrayado casi entero. Lo que no está subrayado tiene un signo de interrogación.', 'En la primera hoja pone: «Devolver cuando se acabe la merienda».'];
/** Lo que vende Bruna en su taller: materiales ya trabajados, muebles de madera a buen precio. */
export const TALLER_BRUNA = { materiales: ['madera', 'piedra', 'tablon', 'ladrillo', 'cristal'], recargo: 1.6, muebles: ['mesa', 'silla', 'estanteria', 'comoda', 'escritorio', 'armario', 'caballito', 'balda'], descuento: 0.75 };

/** abre: día en que se abrió Valdetoldos; lotes: { quien, tipo, dia, hecha, consejo } de cada tienda; propuesta: quién duda ahora; compras: lo comprado y servido hoy; libro: el leído hoy; nuevas: lo que contar por la mañana. */
export const crearComercios = () => ({ abre: null, lotes: {}, propuesta: null, hoy: { dia: 0, encargos: [], tomado: [], vendido: {} }, libro: { dia: 0, id: null }, nuevas: [] });
/** Azar que vale para todo un día en una tienda. */
export const azarDe = (lote, dia, n = 0) => azarCon(dia * 389 + LOTES.indexOf(lote) * 71 + n * 7 + 5);
