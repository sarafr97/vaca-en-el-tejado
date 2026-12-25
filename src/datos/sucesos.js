// Los 18 sucesos sorpresa. Para añadir uno: su ficha aquí, su montaje en mundo/Sucesos.js y lo que se hace con él en ui/sucesos.js.
//   hora: [desde, hasta] en la que puede pasar (más de 24 = sigue de madrugada); pista: lo que se lee arriba mientras dura.
//   sin: estaciones en las que no ocurre; tranquilo: no ocurre en días de fiesta; chubasco: empieza con un rato de lluvia.
//   resumen: lo que queda escrito en el Diario; frases: lo que comentan los vecinos ese día.
export const SUCESOS = {
  patitos: { nombre: 'Familia de patitos', hora: [8, 18.5], pista: 'Una familia de patos cruza el pueblo', premio: 'pluma', resumen: 'Iban en fila, muy serios, hacia ninguna parte. Faltaba uno. Ya no.',
    frases: ['¿Has visto a los patos? Van en fila y no pagan peaje.', 'Una pata y cinco patitos. O cuatro. Yo juraría que falta uno.', 'He tenido que ceder el paso a un patito. Me ha mirado como si fuera lo normal.'] },
  gato: { nombre: 'Gato en el árbol', hora: [9, 19], pista: 'Alguien pide ayuda junto al roble de la plaza', premio: 'cascabel', resumen: 'Subió solo, no sabía bajar y nunca lo admitió.',
    frases: ['Hay un gato en el roble. Dice que está ahí porque quiere.', 'Los gatos suben por curiosidad y bajan por orgullo.'] },
  ovni: { nombre: 'Un OVNI se lleva una oveja', hora: [21.5, 24], noche: true, pista: 'Hay una luz rara sobre el prado de la entrada', premio: 'tornillo', resumen: 'Se la llevaron de noche. Volvió a los dos días, verde y con buen apetito.',
    frases: ['Anoche vi una luz verde. No era el faro. No era nada que yo conozca.', 'Falta una oveja. Y sobra un círculo perfecto en la hierba.', 'Yo no creo en esas cosas. Pero he metido las gallinas dentro.'] },
  ovejas: { nombre: 'Ovejas fugitivas', hora: [8.5, 18.5], tranquilo: true, pista: 'Tres ovejas se pasean por el pueblo', premio: 'lana_3', resumen: 'Se abrieron la puerta solas. Nadie sabe cómo. Ellas sí.',
    frases: ['Una oveja se ha comido mi recado. Literalmente, el papel.', 'Tres ovejas sueltas y ninguna con prisa.', 'Si te sigue una oveja, tú camina con seguridad. Lo notan.'] },
  globo: { nombre: 'El globo perdido', hora: [9, 18.5], tranquilo: true, pista: 'Un globo vuela bajo con un paquete colgado', premio: 'cinta', resumen: 'Llevaba un regalo sin remitente. Ponía «para quien me alcance».',
    frases: ['¡Un globo! Llevaba un paquete. O el paquete llevaba un globo.', 'He saltado tres veces a por el globo. Mis rodillas opinan que ya vale.'] },
  zorro: { nombre: 'El zorro de los huevos', hora: [20.7, 24], noche: true, pista: 'Alguien merodea por el gallinero', premio: 'huevopintado', resumen: 'Roba huevos con mucha educación. A veces los devuelve pintados.',
    frases: ['Hay pisadas pequeñas junto al gallinero. Muy finas. De persona elegante o de zorro.', 'El zorro no es malo. Es que le gustan las tortillas.'] },
  estrellas: { nombre: 'Lluvia de estrellas', hora: [21.7, 26], noche: true, pista: 'Llueven estrellas: hay una manta en la plaza', premio: 'meteorito', resumen: 'Toda la noche cayendo luces. Por la mañana, algunas seguían tibias.',
    frases: ['He pedido un deseo por cada estrella. Al final repetía.', 'Anoche se cayó medio cielo. Mira por el suelo, a ver.'] },
  vendaval: { nombre: 'El vendaval', hora: [7, 19], tranquilo: true, pista: 'El viento ha dejado cosas ajenas junto a tu casa', premio: 'mueble:veleta', resumen: 'El viento barajó las cosas de todo el pueblo y las repartió mal.',
    frases: ['Mi colada está en alguna parte. Yo no digo nada, pero mira en tu puerta.', 'Menudo viento. He tenido que sujetar el sombrero y el sombrero a mí.'] },
  ranas: { nombre: 'Invasión de ranas', hora: [9, 20], sin: ['invierno'], tranquilo: true, chubasco: true, pista: 'La plaza se ha llenado de ranas', premio: 'coronarana', resumen: 'Salieron con la lluvia. Una llevaba corona y mucha dignidad.',
    frases: ['Croac. Perdona, es que llevo un rato escuchándolas.', 'Hay una rana en mi bota. Le he cedido la bota.', 'Dicen que una lleva corona. Yo saludo a todas, por si acaso.'] },
  furgoneta: { nombre: 'La tienda ambulante', hora: [10, 20.5], tranquilo: true, pista: 'Ha llegado una furgoneta con cosas raras', premio: 'mueble:flamenco', resumen: 'Ramona vende lo que nadie sabía que necesitaba. Y nunca repite carretera.',
    frases: ['Ha venido Ramona con la furgoneta. Esconde el monedero.', 'Le compré un gnomo a Ramona hace años. Todavía me mira.'] },
  perro: { nombre: 'El perro sin nombre', hora: [8, 20], pista: 'Un perro sin collar ronda por la plaza', premio: null, resumen: 'Venía por la comida. Se quedó por ti.',
    frases: ['Hay un perro nuevo en la plaza. No es de nadie. Todavía.', 'Ese perro come y se va. Un día comerá y se quedará.'] },
  tesoro: { nombre: 'El tesoro enterrado', hora: [8, 20], tranquilo: true, pista: 'Amadeo ha encontrado algo y te busca en la plaza', premio: 'monedaantigua', resumen: 'El mapa estaba dentro de un libro que nadie había devuelto en cien años.',
    frases: ['Amadeo va con un papel viejo en la mano. Eso o es un mapa o es la cuenta.', 'Hace años cavé en medio pueblo. No encontré el tesoro, pero sí muchas lombrices.'] },
  patocasa: { nombre: 'El pato rebelde', hora: [8, 21], pista: 'Se oye un «cuac» dentro de tu casa', premio: 'maleta', resumen: 'Entró sin llamar, se instaló y solo se fue cuando le trataron de usted.',
    frases: ['¿Ese «cuac» viene de tu casa?', 'Los patos no se echan. Se negocia con ellos.'] },
  fantasma: { nombre: 'El fantasma del bosque', hora: [22.6, 29], noche: true, pista: 'Hay una luz en la casa abandonada del bosque', premio: 'vela', resumen: 'Lleva doscientos años jugando al escondite. Nadie le había encontrado.',
    frases: ['En la casa del bosque no vive nadie. Por eso me extraña la luz.', 'De noche, en la casa vieja, alguien cuenta hasta cien. Despacito.'] },
  enjambre: { nombre: 'El enjambre', hora: [10, 18.5], sin: ['invierno'], tranquilo: true, pista: '¡Un enjambre en la plaza!', premio: 'miel_3', resumen: 'Todo el pueblo corriendo, y las abejas solo buscaban piso.',
    frases: ['¡No corro! ¡Estoy andando muy deprisa!', '¡Abejas! ¡Muchas! ¡Todas!'] },
  arcoiris: { nombre: 'El final del arcoíris', hora: [9, 18], sin: ['invierno'], tranquilo: true, chubasco: true, pista: 'El arcoíris toca el suelo. ¿Qué habrá ahí?', premio: 'gotaarco', resumen: 'El arcoíris termina en un sitio concreto. Hay que llegar antes de que se vaya.',
    frases: ['Dicen que al final del arcoíris hay algo. Nadie llega nunca a tiempo.', 'He contado siete colores. Y uno que no sé decir.'] },
  bruja: { nombre: 'La bruja ambulante', hora: [18, 25], tranquilo: true, pista: 'Humo morado cerca del camino del refugio', premio: 'mueble:caldero', resumen: 'Vende semillas y no dice qué son. Lo peor es que lo avisa.',
    frases: ['Hay una señora con un caldero. Le he dicho buenas tardes y el caldero me ha contestado.', 'Planté una de sus semillas una vez. Todavía no hablamos de ello.'] },
  vaca: { nombre: 'La vaca del tejado', hora: [7, 20], pista: 'Hay una vaca en un tejado', premio: 'cencerro', resumen: 'No se sabe cómo subió. Tampoco cómo bajó. Dejó el cencerro.',
    frases: ['No preguntes por la vaca. Nadie sabe nada de la vaca.', 'Una vaca en el tejado. Bueno. Los lunes son así.', 'He mirado si hay escalera. No hay escalera.'] },
};
export const TOTAL_SUCESOS = Object.keys(SUCESOS).length;
export const PROBABILIDAD = 0.7, PRECIO_DESEO = 10; // de que un día traiga un suceso, y lo que cuesta pedir uno en la fuente
/** Premios del Diario por haber visto cierto número de sucesos distintos. */
export const HITOS = [{ n: 6, monedas: 150, mueble: 'telescopio' }, { n: 12, monedas: 300, mueble: 'gnomo' }, { n: 18, monedas: 800, mueble: 'ovnilampara' }];

// Cosas raras que dejan los sucesos. Se guardan en la Colección, se regalan o se venden.
export const RAREZAS = {
  pluma: { nombre: 'Pluma de pato', venta: 30, de: 'patitos' }, cascabel: { nombre: 'Cascabel perdido', venta: 35, de: 'gato' }, tornillo: { nombre: 'Tornillo que flota', venta: 120, de: 'ovni' }, lanaverde: { nombre: 'Lana verde', venta: 90, de: 'ovni' },
  cinta: { nombre: 'Cinta del globo', venta: 28, de: 'globo' }, huevopintado: { nombre: 'Huevo pintado', venta: 60, de: 'zorro' }, meteorito: { nombre: 'Trozo de meteorito', venta: 85, de: 'estrellas' }, coronarana: { nombre: 'Corona de rana', venta: 110, de: 'ranas' },
  monedaantigua: { nombre: 'Moneda antigua', venta: 100, de: 'tesoro' }, maleta: { nombre: 'Maleta de pato', venta: 75, de: 'patocasa' }, vela: { nombre: 'Vela que no se apaga', venta: 95, de: 'fantasma' }, gotaarco: { nombre: 'Gota de arcoíris', venta: 130, de: 'arcoiris' }, cencerro: { nombre: 'Cencerro del tejado', venta: 80, de: 'vaca' },
  zanahoriaazul: { nombre: 'Zanahoria azul', venta: 48, de: 'bruja' }, tomatecuadrado: { nombre: 'Tomate cuadrado', venta: 55, de: 'bruja' }, florcantora: { nombre: 'Flor que tararea', venta: 70, de: 'bruja' },
};
/** Lo que puede salir de una semilla misteriosa: [cosa, cantidad]. */
export const MISTERIO = [['zanahoriaazul', 2], ['tomatecuadrado', 2], ['florcantora', 1], ['zanahoriaazul', 3], ['calabaza', 2], ['cuarzo', 3], ['tomatecuadrado', 1], ['florcantora', 2], ['s_calahoria', 2], ['s_rabolla', 2], ['abono', 2]];

// ---------- Sitios, en casillas ----------
export const LUGARES = {
  patitos: { ruta: [[37.6, 25.4], [33.4, 22], [28.2, 23.6], [24, 25.2], [19.6, 22.8], [19.8, 19], [25, 18.4], [29.6, 19.8], [34.4, 21.4]], perdido: [[15.4, 20.6], [22.8, 30], [31.6, 25.2], [17.6, 24.4]] },
  gato: { arbol: [28.6, 27], pide: [27.4, 28.4] }, ovni: [21.8, 38.4],
  ovejas: [[26.6, 18.6], [19.4, 23.4], [32.6, 24.4]], granja: [15, 33.2],
  globo: [[17.4, 21.6], [21.6, 25.4], [28.6, 19.2], [31.6, 23.6], [24.6, 28.4], [22, 31.6]], manta: [24, 27.6],
  viento: [[6.6, 18.2], [8.4, 19.2], [10.6, 18.3], [7.4, 20.2]], ranas: [[21.4, 24.2], [26.8, 24], [28.4, 21.6], [19.8, 21.2], [21, 18.4], [26.4, 18.2], [24, 25.4]],
  furgoneta: [26.8, 30.9], perro: [[20.2, 25.2], [28.6, 23.2], [17.4, 20.8], [25.4, 28.6]], amadeo: [24.8, 25.2],
  ruina: [54.6, 33.6], escondites: [[52.2, 32.4], [57, 34.4], [53.2, 36.2], [56.6, 31.4]], enjambre: [24.4, 24.8], frutal: [16.4, 25.6],
  arcoiris: [[29.4, 37.6], [21.2, 32.4], [33.4, 38], [31.2, 32.2]], bruja: [20.6, 33.6], tejado: 'pueblo',
};
/** Dónde puede estar el tesoro: [x, y, acertijo]. */
export const TESOROS = [
  [28.4, 36.8, 'Desde el cartel que da la bienvenida, tres pasos hacia donde sale el sol.'], [31, 24.8, 'Entre la casa azul y la plaza, donde nadie barre.'], [25.8, 27, 'Dando la espalda a la fuente, camino del sur, un poco a la izquierda.'],
  [30.4, 10.4, 'Detrás de los tejados del norte, entre dos cipreses.'], [48.8, 27.4, 'Cruza el puente. Donde el árbol se tumbó a dormir, un poco antes.'], [8.4, 11.2, 'A la sombra de tu propia casa, por la espalda.'],
];
/** Lo que trae el viento: de quién es y cómo se nota. dib: dibujo de la mochila que se le parece. */
export const PERDIDOS = [
  { id: 'regadera', de: 'jacinta', nombre: 'Una regadera con lunares', pista: 'Pesa poco y huele a geranio. En el mango pone «No tocar, que nos conocemos».' },
  { id: 'cometa', de: 'teo', nombre: 'Una cometa con ojos', pista: 'Está remendada con esparadrapo. En la cola hay un mapa del tesoro hecho con ceras.' },
  { id: 'metro', de: 'bruna', nombre: 'Una caja de clavos', pista: 'Todo está ordenado por tamaños. Hay serrín hasta en la etiqueta.' },
  { id: 'gorro', de: 'amadeo', nombre: 'Un sombrero de pescar', pista: 'Lleva tres anzuelos en el ala y un billete de autobús de 1974 como marcapáginas.' },
  { id: 'manta', de: 'noor', nombre: 'Una mantita con pelos', pista: 'Hay pelos de tres colores distintos. Y una galleta con forma de hueso.' },
];
// ---------- La furgoneta ----------
export const FURGONETA = { muebles: [['gnomo', 140], ['flamenco', 120], ['lavalampara', 160], ['globos', 90], ['caldero', 180], ['telescopio', 260]], caja: 60, rarezas: ['cinta', 'cascabel', 'pluma'] };
export const VARIEDAD_VERDE = 'verde', DIAS_OVNI = 2, COMIDAS_PERRO = 3, PRECIO_MISTERIO = 30;
