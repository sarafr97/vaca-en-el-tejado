// Cartas y regalos que llegan al buzón. de: vecino o remite escrito; da: cosas; mueble: va al baúl.
// Las de vecinos llegan solas, una vez, a partir de cierta amistad. Las demás las manda el juego cuando toca.
const c = (de, corazones, texto, da) => ({ de, corazones, texto, da });
export const CARTAS = {
  jacinta1: c('jacinta', 1, 'Me sobraban semillas y no quería que se aburrieran en un cajón. Plántalas donde dé el sol y háblales un poco. De lo que sea.', { s_zanahoria: 3, s_rabano: 3 }),
  jacinta2: c('jacinta', 3, 'Hoy he cortado las primeras flores del año y la primera siempre se regala. Esta es la segunda. La primera me la he quedado yo.', { margarita: 2, miel: 1 }),
  teo1: c('teo', 1, 'ESTO ES SECRETO. He encontrado un canto con forma de casi un pato. Te lo mando para que lo guardes. Si lo miras de lado, es un pato entero.', { canto: 2 }),
  teo2: c('teo', 3, 'He decidido que eres de mi equipo de exploración. El equipo somos tú y yo. Aquí van las provisiones. Me he comido una por el camino.', { frambuesa: 4 }),
  bruna1: c('bruna', 1, 'Limpiando el taller han salido estos tablones. Son buenos, pero no pegan con nada mío. Seguro que contigo sí.', { madera: 6 }),
  bruna2: { mueble: 'cuadro', ...c('bruna', 3, 'He hecho un cuadrito y me ha salido torcido. Luego he visto que lo torcido era mi pared. Para ti.', null) },
  amadeo1: c('amadeo', 2, 'Releyendo un libro de peces me he acordado de ti. No por los peces. Por lo de tener paciencia. Va una trucha, que es lo que había.', { trucha: 1 }),
  amadeo2: c('amadeo', 4, 'A mi edad uno ya sabe a quién escribe. Te escribo a ti. No tengo nada más que contar, y eso es buena señal.', { calcetines: 1 }),
  noor1: c('noor', 1, 'Los del refugio te mandan saludos. El conejo ha mordido la carta, perdona. Va pienso para los tuyos.', { pienso: 10 }),
  noor2: c('noor', 3, 'Don Bigotes ha dejado esto en mi puerta. Creo que era para ti y se equivocó de casa. O eso me ha dado a entender.', { cascabel: 1 }),
  iker1: c('iker', 1, 'En tierra no hay olas, pero hay buzones. Me gustan los buzones. Pruebo el tuyo.', { sardina: 2 }),
  carmela1: c('carmela', 1, 'Hoy la masa ha subido de más, por presumir. Te guardo lo que ha sobrado. Cómelo templado y sin leer nada, que se enfría.', { cruasan: 2 }),
  salma1: c('salma', 1, 'Este bulbo no sabe en qué estación vive. Me recuerda a mí cuando llegué. Por eso te mando semillas de todo un poco.', { s_fresa: 2, s_tomate: 2, s_calabaza: 1 }),
  nadia1: c('nadia', 1, 'He inventado una carta que se abre sola. Si la has tenido que abrir tú, es que todavía es un prototipo.', { cuarzo: 1 }),
  candela1: c('candela', 1, 'Te he escrito una canción. No la he puesto en la carta porque no cabe. Asómate cuando me oigas y es esa.', { margarita: 1 }),
  fermin1: c('fermin', 1, 'Esta carta la iba a mandar por el aire, pero la última vez acabó en otro pueblo. Va harina recién molida. Si llega un sombrero, es mío.', { harina: 3 }),
  // Las que manda el juego
  mapa: { de: 'bruna', texto: 'He ampliado el plano de la plaza, que se nos había quedado pequeño. Al norte hay un prado con un molino, al oeste unas ruinas, más allá del río un lago y, enfrente de la playa, una isla. También se pueden poner un parque, fuentes, farolas y una pista de petanca. Va algo de madera para empezar. En el mapa, lo que está tapado es lo que aún no has pisado: ve cuando quieras, no hay nada que corte el paso.', da: { madera: 8, piedra: 6 } },
  comarca: { de: 'bruna', texto: 'El plano de la plaza se ha vuelto a quedar pequeño. Ahora salen una sierra con mármol y pizarra, unas salinas con flamencos, una dehesa de alcornoques y un viñedo junto al mar. En cada sitio hay una parcela para ti. Junto a la Casa del Pueblo he puesto mi banco de trabajo: con él la madera se hace tablón, la arcilla ladrillo y la arena cristal. Las casas nuevas piden más material, pero también lucen más. Las que ya tienes se quedan como están. Va algo para empezar.', da: { madera: 12, piedra: 8 } },
  toldos: { de: 'bruna', texto: 'El camino que sale junto a tu casa hacia el noroeste lleva a Valdetoldos, un pueblo pequeño que solo tiene tiendas. Ya hay tres, y cada pocos días alguien se anima a poner otra. Hay quien no sabe qué montar: si te preguntan, di lo que piensas. También se venden dos locales, por si el de la plaza se te queda corto. Y en la Casa del Pueblo he puesto mostrador, y Amadeo ha ordenado los libros. Pásate.', da: { cruasan: 1 } },
  casas: { de: 'bruna', texto: 'He mirado tu casa por fuera y por dentro le caben más cosas de las que parece. Entra, toca «Decorar» y luego «Ampliar»: hay sitio para habitaciones a los lados y para una planta entera arriba. En las parcelas también se puede subir un piso. Los tabiques los pongo yo. Las ideas, tú.' },
  radio: { de: 'amadeo', texto: 'Esta radio era de mi hermana. Solo coge una emisora, la del pueblo, y a veces la emisora la coge a ella. Ponla en casa y tendrás noticias cada mañana.', mueble: 'radio' },
  cruces: { de: 'jacinta', texto: 'He puesto junto a tu huerta la mesa de cruces de mi madre, que cogía polvo en mi cobertizo. Lleva dos cosechas distintas y prueba. Y si plantas cuatro iguales en cuadrado, no las recojas enseguida: a veces, de noche, pasan cosas. En el Diario, en «Huerta rara», se apunta todo.', da: { abono: 1 } },
  camara: { de: 'jacinta', texto: 'Para que no se te olvide nada de lo que pase por aquí, coge la cámara, que está arriba a la derecha. Apunta, dispara y lo guardas en el álbum. Te mando un marco: la primera foto que te guste, a la pared.', mueble: 'marco' },
  vuelta: { de: 'jacinta', texto: 'Hacía días que no se veía luz en tu casa. He regado lo que he podido y le he dicho a todo el mundo que estabas bien, que solo estabas descansando. Bienvenida sea la gente que vuelve.', da: { miel: 1, pan: 1 }, monedas: 40 },
  zorro: { de: 'Alguien con cuatro patas', texto: '(No hay letras. Solo una huella pequeña, muy bien puesta, y un paquete atado con hierba.)', da: { huevopintado: 1 } },
  zorroamigo: { de: 'Alguien con cuatro patas', texto: '(Tres huellas en fila y un dibujo hecho con barro. Podrías ser tú. Podría ser una patata. Lo que cuenta es el detalle.)', da: { huevopintado: 1, trufa: 1 } },
  ramona: { de: 'Ramona, desde la carretera', texto: 'Se me ha caído esto de la furgoneta al salir de tu pueblo. Volver a por ello es gastar gasolina, así que ahora es tuyo.', da: { cinta: 1 } },
};
/** Lo que dice cada vecino cuando se vuelve tras varios días sin jugar. {d}: días. */
export const AUSENCIA = {
  fermin: '{d} días. He contado las vueltas del molino mientras tanto y me he perdido en la tercera. Qué bien verte.',
  jacinta: '¡{n}! Llevaba {d} días mirando tu ventana. Con disimulo, eso sí. Bueno, casi.', teo: '¡Has tardado {d} días! He guardado todas las novedades en una lista. Tiene dos cosas. La otra se me ha olvidado.', bruna: '{d} días sin verte. He dejado de dar martillazos a las siete por si dormías. Hoy vuelvo a darlos.', amadeo: 'Ah, {n}. Hace {d} días que te guardo una conversación. Ya no recuerdo cuál, pero era buena.', noor: 'Los gatos han preguntado por ti. {d} días han preguntado. A su manera, que es no preguntar.',
  iker: '{d} días sin noticias. En el mar, a eso lo llamamos hacer una buena travesía. ¿Qué tal la tuya?', carmela: 'Te he guardado un pan cada día. Van {d}. Los primeros ya sirven para calzar mesas.', salma: 'Has estado fuera {d} días. Las plantas también paran a veces. Luego salen con más ganas.', nadia: 'Construí un aparato para detectar cuándo volvías. Ha pitado hace un momento. ¡Funciona! O tiene hambre.', candela: '{d} días, {n}. He tenido que tocar para las gallinas. Buen público, pero no hay bises.',
};
