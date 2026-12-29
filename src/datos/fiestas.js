// Las cuatro fiestas del año: cuándo son, dónde se montan, qué se vende en su mercadillo y qué dice la gente.
//   dias: [primero, último] de la estación. sitio: centro de la fiesta, en casillas; si su obra está hecha, manda sitioSi.
//   puesto y juego: dónde están el mercadillo y la actividad. gente: dónde se pone cada vecino por la tarde, desde "hora" hasta "fin".
//   Para añadir una fiesta: su ficha aquí, su decorado en tres/fiestas.js y su actividad en ui/actividades.js.
export const FIESTAS = {
  primavera: {
    nombre: 'Fiesta de las Flores', dias: [5, 7], hora: 17, fin: 21.5, sitio: [20.4, 21.6], puesto: [29.4, 18.6], juego: [24, 25.2],
    lema: 'Arcos de flores, cintas y una alfombra de pétalos en la plaza.', actividad: 'alfombra', verbo: 'Hacer la alfombra de flores', color: '#f59db0',
    empieza: 'Hoy empieza la Fiesta de las Flores. Todo el mundo está en la plaza por la tarde',
    gente: { jacinta: [22.3, 24.9, 'derecha'], teo: [18.4, 22.9, 'derecha'], bruna: [28.2, 20, 'izquierda'], amadeo: [27.2, 24.4, 'izquierda'], noor: [18.8, 20.6, 'derecha'], iker: [28.4, 22.4, 'izquierda'], carmela: [26.6, 25.6, 'izquierda'], salma: [21.6, 20.2, 'izquierda'], nadia: [20.8, 23.2, 'arriba'], candela: [26.6, 18.8, 'abajo'], fermin: [23.6, 27.2, 'arriba'] },
  },
  verano: {
    nombre: 'Noche de San Juan', dias: [5, 7], hora: 19, fin: 23.7, sitio: [20.4, 21.6], puesto: [29.4, 18.6], juego: [21.4, 25],
    si: 'playa', sitioSi: [25, 50.4], puestoSi: [21.2, 48.7], juegoSi: [28, 48.8],
    lema: 'Una hoguera, farolillos y fuegos artificiales. Con el camino a la playa arreglado, se celebra junto al mar.', actividad: 'fuegos', verbo: 'Lanzar fuegos artificiales', color: '#f4934f',
    empieza: 'Hoy empieza la Noche de San Juan. La hoguera se enciende al caer el sol',
    gente: { jacinta: [22.6, 23.9, 'izquierda'], teo: [18.9, 22.9, 'derecha'], bruna: [21.9, 20.2, 'izquierda'], amadeo: [22.4, 25.4, 'izquierda'], noor: [18.6, 21.2, 'derecha'], iker: [19.8, 19.8, 'abajo'], carmela: [27.8, 19.9, 'abajo'], salma: [20.2, 24.3, 'arriba'], nadia: [18.7, 24.4, 'derecha'], candela: [26.6, 24.4, 'izquierda'], fermin: [18.4, 25.6, 'derecha'] },
    genteSi: { jacinta: [27, 51, 'izquierda'], teo: [23.2, 51.4, 'derecha'], bruna: [23, 50.2, 'derecha'], amadeo: [27.2, 49.9, 'izquierda'], noor: [23.4, 49.1, 'derecha'], iker: [25, 52, 'arriba'], carmela: [21.4, 49.6, 'abajo'], salma: [26.4, 51.9, 'arriba'], nadia: [23.4, 47.9, 'abajo'], candela: [26.6, 48.8, 'izquierda'], fermin: [28.4, 50.6, 'izquierda'] },
  },
  otono: {
    nombre: 'Fiesta de la Vendimia', dias: [5, 7], hora: 17, fin: 21.5, sitio: [20.4, 21.6], puesto: [29.4, 18.6], juego: [20.4, 22.9],
    lema: 'Calabazas, barriles y un lagar para pisar la uva.', actividad: 'uvas', verbo: 'Pisar la uva', color: '#8a5fa8',
    empieza: 'Hoy empieza la Fiesta de la Vendimia. En la plaza hay un lagar para pisar la uva',
    gente: { jacinta: [22.3, 23.8, 'izquierda'], teo: [18.7, 23.2, 'derecha'], bruna: [18.3, 21.6, 'derecha'], amadeo: [27.4, 24, 'izquierda'], noor: [22.6, 25.2, 'izquierda'], iker: [21.9, 19.9, 'izquierda'], carmela: [28, 20, 'abajo'], salma: [28.2, 22.4, 'izquierda'], nadia: [20.9, 24.6, 'arriba'], candela: [26.6, 18.8, 'abajo'], fermin: [25.2, 26.6, 'arriba'] },
  },
  invierno: {
    nombre: 'Navidad', dias: [1, 7], hora: 17, fin: 21.5, sitio: [20.4, 21.6], puesto: [29.4, 18.6], juego: [20.4, 22.9],
    lema: 'El gran árbol, luces en todas las casas, mercadillo, muñecos de nieve y regalos la mañana del día 7.', actividad: 'arbol', verbo: 'El árbol de la plaza', color: '#5fa277',
    empieza: 'Ya es Navidad en el pueblo: el árbol y el mercadillo están en la plaza',
    gente: { jacinta: [22.2, 24, 'izquierda'], teo: [18.8, 23.4, 'derecha'], bruna: [22.1, 20.2, 'izquierda'], amadeo: [27.4, 24, 'izquierda'], noor: [18.7, 20.9, 'derecha'], iker: [28.4, 22.4, 'izquierda'], carmela: [28, 20, 'abajo'], salma: [22.6, 25.2, 'izquierda'], nadia: [19.6, 24.5, 'arriba'], candela: [26.6, 18.8, 'abajo'], fermin: [25.2, 26.6, 'arriba'] },
  },
};
/** Nombre especial de algunos días: [estación, día]. */
export const DIAS_ESPECIALES = { 'invierno,6': 'Nochebuena', 'invierno,7': 'Navidad' };

// ---------- Lo que se vende en los mercadillos ----------
export const DULCES = {
  rosquilla: { nombre: 'Rosquilla de anís', precio: 14, venta: 9, de: 'primavera' }, limonada: { nombre: 'Limonada de flores', precio: 12, venta: 8, de: 'primavera' }, torrija: { nombre: 'Torrija', precio: 20, venta: 13, de: 'primavera' },
  helado: { nombre: 'Helado de dos bolas', precio: 16, venta: 10, de: 'verano' }, sandia: { nombre: 'Raja de sandía', precio: 10, venta: 6, de: 'verano' }, coca: { nombre: 'Coca de San Juan', precio: 24, venta: 16, de: 'verano' },
  cucurucho: { nombre: 'Castañas asadas', precio: 14, venta: 9, de: 'otono' }, bunuelo: { nombre: 'Buñuelos de viento', precio: 18, venta: 12, de: 'otono' }, mosto: { nombre: 'Mosto recién pisado', precio: 26, venta: 18, de: 'otono' },
  turron: { nombre: 'Turrón de almendra', precio: 22, venta: 14, de: 'invierno' }, polvoron: { nombre: 'Polvorón', precio: 10, venta: 6, de: 'invierno' }, churros: { nombre: 'Churros con chocolate', precio: 20, venta: 13, de: 'invierno' }, roscon: { nombre: 'Roscón', precio: 38, venta: 25, de: 'invierno' },
};
/** Muebles de cada mercadillo: [mueble, precio]. Sus modelos están en tres/muebles.js. */
export const MUEBLES_FIESTA = {
  primavera: [['coronaflores', 45], ['arcoflores', 90]], verano: [['tumbona', 70], ['farolillos', 55]],
  otono: [['calabazafarol', 40], ['barril', 60]], invierno: [['arbolito', 95], ['calcetin', 35], ['coronanavidad', 45], ['munequito', 60]],
};
/** Ropa de cada fiesta: [campo de la apariencia, id, nombre, precio]. */
export const ROPA_FIESTA = {
  primavera: [['sombrero', 'coronaflor', 'Corona de flores', 60]], verano: [['detalle', 'gafasol', 'Gafas de sol', 60]],
  otono: [['sombrero', 'coronahojas', 'Corona de hojas', 60]], invierno: [['sombrero', 'navidad', 'Gorro de Navidad', 50], ['sombrero', 'reno', 'Cuernos de reno', 70]],
};
/** Recuerdo que se consigue la primera vez que se hace la actividad de cada fiesta. */
export const RECUERDO = { primavera: 'coronaflores', verano: 'farolillos', otono: 'calabazafarol', invierno: 'coronanavidad' };

// ---------- Actividades ----------
export const PETALOS = [{ id: 'rosa', nombre: 'Rosas', k: '#f07f9c' }, { id: 'amarillo', nombre: 'Margaritas amarillas', k: '#ffd04f' }, { id: 'blanco', nombre: 'Jazmín', k: '#fffaf0' }, { id: 'morado', nombre: 'Lavanda', k: '#a583d6' }, { id: 'naranja', nombre: 'Caléndulas', k: '#f58f4a' }, { id: 'verde', nombre: 'Hojas', k: '#7dbb74' }];
export const ANILLOS = 6, UNICAS = 3, GAJOS = 24; // anillos de la alfombra y piezas distintas en cada uno: el resto se repite en simetría
export const ALFOMBRA_VACIA = () => Array(ANILLOS * UNICAS + 1).fill(-1);
export const FORMAS_FUEGO = [['palmera', 'Palmera'], ['bola', 'Bola'], ['anillo', 'Anillo'], ['estrella', 'Estrella'], ['corazon', 'Corazón'], ['gato', 'Gato']];
export const COLORES_FUEGO = ['#ff7f9c', '#ffd35c', '#7fd8ff', '#8ff0a4', '#c79bff', '#ff9f57'];
export const ADORNOS_ARBOL = { bola: 'Bola roja', dorada: 'Bola dorada', azul: 'Bola azul', campana: 'Campana', galleta: 'Galleta', lazo: 'Lazo', copo: 'Copo', caramelo: 'Caramelo' }, MAX_ADORNOS = 30;
export const LUCES_ARBOL = [['calida', 'Cálidas'], ['colores', 'De colores'], ['azul', 'Azules']];
/** Montones de nieve con los que se hace un muñeco, en casillas. */
export const MONTONES = [[26.6, 32.6], [15.2, 19.2], [33.4, 23.2], [12.8, 25.4], [28.2, 14.6]];

export const crearFiestas = () => ({
  vista: {}, hecho: {},                                                // último año en que se anunció cada fiesta y en que se dio su recuerdo
  alfombra: ALFOMBRA_VACIA(), arbol: { adornos: [], luces: 'calida' }, // cómo quedaron la alfombra y el árbol
  munecos: { anio: 0, hechos: [] }, regalos: 0, pisada: 0,             // muñecos de este invierno: [montón, aspecto]; último año en que se abrieron los regalos; último día en que se ganó mosto
});

// ---------- Lo que dice la gente ----------
export const FRASES_DE_FIESTA = {
  primavera: {
    jacinta: ['La mitad de estas flores son mías. La otra mitad son hijas de las mías.', 'Pisa la alfombra si quieres. Las flores se han vestido para eso.'], teo: ['He dado veintitrés vueltas al palo de las cintas. Ahora el palo da vueltas solo.'], bruna: ['Los arcos aguantan un caballo encima. No tenemos caballo, pero aguantan.'], amadeo: ['Una abeja se ha sentado en mi boina. No quiero molestarla.'], noor: ['He traído a los conejos en pensamiento. En persona se comerían la fiesta.'],
    iker: ['En el mar no hay primavera. Hay olas un poco más templadas.'], carmela: ['Las rosquillas llevan anís. Por eso habla tan alto Jacinta.'], salma: ['Huele a que todo ha salido bien.'], nadia: ['La alfombra tiene simetría de orden ocho. Es lo más bonito que he dicho hoy.'], candela: ['Las cintas llevan el compás. Fíjate en la amarilla.'], fermin: ['He traído viento del bueno. Sin él, las cintas no saben qué hacer.'],
  },
  verano: {
    jacinta: ['La primera hoguera la salté con quince años. La última, ayer. En sueños, pero la salté.', 'Quema aquí lo que no quieras llevarte al otoño.'], teo: ['¡Hoy me dejan acostarme TARDE! He preparado un horario de cosas que hacer despierto.'], bruna: ['He puesto la leña yo. Está tan bien colocada que da pena quemarla.'], amadeo: ['Pide un deseo. El fuego tiene mejor memoria que yo.'], noor: ['He dejado a los animales con música bajita, por los cohetes. Al gato le ha gustado el disco.'],
    iker: ['Desde el mar, esta noche, la costa parecía un collar. Nunca la había visto desde este lado.'], carmela: ['He hecho coca para treinta. Llévate dos, que no me gusta volver con peso.'], salma: ['Es la noche más corta. Las plantas ni se han acostado.'], nadia: ['El verde de los cohetes es bario. El rojo, estroncio. El «ooooh» es de Teo.'], candela: ['El fuego canta en do. Un do que cruje.'], fermin: ['He pedido el deseo de siempre: que mañana sople.', 'El fuego y el viento se llevan regular. Hoy los vigilo yo.'],
  },
  otono: {
    jacinta: ['Pisar uva rejuvenece los pies. El resto sigue igual, pero los pies...', 'La calabaza grande es mía. La he pesado contra Teo y ha ganado.'], teo: ['Tengo los pies morados. ¡Y no me voy a lavar en una semana!'], bruna: ['El lagar es de roble. Yo también, los días buenos.'], amadeo: ['El mosto de este año tiene notas de... uva. Sí. Uva.'], noor: ['He puesto una calabaza en el refugio. Hay un conejo dentro. No sé cómo ha entrado.'],
    iker: ['Cruje todo. Es como un barco, pero que no se mueve.'], carmela: ['Buñuelos de viento: el viento lo pongo yo, a base de brazo.'], salma: ['La vid es paciente. Da las gracias en septiembre por lo de marzo.'], nadia: ['He calculado cuántas uvas caben en el lagar. Teo, que se ha comido las muestras, dice que menos.'], candela: ['Escucha: plas, plas, plas. La uva marca el ritmo mejor que yo.'], fermin: ['El primer pan de la cosecha es para compartir. El segundo también.'],
  },
  invierno: {
    jacinta: ['¿Has visto el árbol? Todos los años digo que es el más bonito. Todos los años tengo razón.', 'Acércate, que con esta bufanda cabemos dos. ¡Feliz Navidad, {n}!'], teo: ['He escrito la carta de los regalos. Tiene anexos.', '¡Se me ha pegado la lengua a un polvorón!'], bruna: ['He colgado las luces de medio pueblo. La otra media me la ha sujetado la escalera.'], amadeo: ['Feliz Navidad, {n}. Este año sí me he acordado. Lo llevo escrito en la mano.'], noor: ['El gato ha dormido en el pesebre del refugio. Le queda muy bien el papel.'],
    iker: ['Once Navidades en alta mar. Esta es la primera que no se cae la sopa.'], carmela: ['El roscón lleva sorpresa. No te digo dónde. Muerde con cuidado.'], salma: ['El abeto está plantado en maceta. En enero vuelve al bosque y lo cuenta todo.'], nadia: ['Las luces del árbol van en paralelo. Si se funde una, las demás siguen. Como nosotros.'], candela: ['Llevo todo el día con el mismo villancico en la cabeza. Ahora te lo paso a ti. De nada.'], fermin: ['He colgado una cometa del árbol. Dicen que no toca. Queda preciosa.'],
  },
};
/** Regalo de cada vecino la mañana de Navidad, con su nota. da: mochila; mueble: baúl. */
export const REGALOS_NAVIDAD = {
  jacinta: { nota: '«Para que cuelgues algo en la puerta. Se nota que tus paredes tienen frío. Jacinta»', mueble: 'coronanavidad' }, teo: { nota: '«Es un calcetín. Dentro había una piedra, pero me la he quedado. Teo»', mueble: 'calcetin' }, bruna: { nota: '«Madera seca y de la buena. No es romántico, pero es verdad. Bruna»', da: { madera: 8, hierro: 2 } },
  amadeo: { nota: '«Creo que esto era para ti. O para mí. Feliz Navidad. Amadeo»', da: { turron: 2, lucio: 1 } }, noor: { nota: '«Lo he hecho con lana de verdad. Pica un poquito. Noor»', da: { bufanda: 1, calcetines: 1 } }, iker: { nota: '«La encontré el día que llegué. Suena a sitio donde quedarse. Iker»', da: { caracola: 2 } }, carmela: { nota: '«COME. Carmela»', da: { roscon: 1, polvoron: 3 } },
  salma: { nota: '«Florece hasta en invierno, si le cantas. Salma»', mueble: 'jarron' }, nadia: { nota: '«Es un muñeco de nieve que no se derrite. Ciencia. Nadia»', mueble: 'munequito' }, fermin: { nota: '«Un poco de harina, un poco de miel y mucho aire. Feliz Navidad. Fermín»', da: { harina: 3, miel: 1 } }, candela: { nota: '«No sabía cómo envolver una canción. He envuelto dulces. Candela»', da: { polvoron: 2, churros: 1 } },
};
