// Los vecinos. Los que llevan «llega» se mudan al terminar esa obra del pueblo ('parcela': cuando se les invita a una casa tuya).
// rutinaSi: otra rutina que siguen cuando cierta obra está hecha. Para cambiar a alguien, edita aquí su aspecto, gustos, rutina o frases.
// rutina: [hora, x, y, mirando, qué hace] en casillas del mapa; 'casa' = está dentro de su edificio.
// En las frases, {n} es el nombre de tu personaje y {p} el del pueblo.
export const NIVELES_AMISTAD = [0, 40, 100, 190, 300, 440]; // puntos para cada corazón
export const TRATO = ['Os acabáis de conocer', 'Buenos vecinos', 'Buen trato', 'Amistad', 'Gran amistad', 'Como de la familia'];
const ap = (piel, peinado, pelo, ropa, colorRopa, sombrero, detalle, colorAccesorio) => ({ piel, peinado, pelo, ropa, colorRopa, sombrero, detalle, colorAccesorio });

export const VECINOS = {
  jacinta: {
    nombre: 'Jacinta', oficio: 'Jardinera jubilada, o eso dice', hogar: 'vecina', dentro: [5, 3], tono: 330, escala: 1,
    apariencia: ap('#edb994', 'mono', '#b9b3bd', 'vestido', '#b79ad3', 'nada', 'gafas', '#f08f7c'),
    caracter: 'Habladora, irónica y con mano para las plantas.', gusta: 'Las flores, el dulce y las fresas', noGusta: 'Los cantos de río',
    encanta: ['margarita', 'mermelada', 'tarta', 'fresa'], agrada: ['frambuesa', 'romero', 'galletas', 'crema', 'acebo', 'miel', 'bizcocho', 'huevos'], rechaza: ['canto', 'rama'],
    rutina: [[7, 31.2, 30.9, 'abajo', 'riega sus macetas'], [10, 21.6, 23.6, 'derecha', 'toma el sol en la plaza'], [13, 'casa', 'come en casa'], [15.5, 16.4, 25.4, 'izquierda', 'opina sobre tu huerta'], [18, 26.8, 23.4, 'izquierda', 'charla junto a la fuente'], [21, 'casa', 'lee en su casa']],
    hola: ['¡Por fin! Llevo desde las siete mirando el camino con disimulo. Bueno, sin disimulo.', 'Soy Jacinta, vivo en la casa azul. Tú tienes que ser {n}. La casa del noroeste es tuya: tiene cocina, cama y una huerta con muy buena tierra.', 'En la mochila llevas semillas. Prepara la tierra, planta y riega, por ese orden. Las plantas aquí tienen paciencia: si un día se te olvidan, esperan.'],
    frases: [
      [0, 'A las plantas les hablo de tú. A los tomates, de usted, que se vienen arriba.'], [0, 'Teo es mi nieto. Si te enseña una piedra, di «oh». Con eso basta.'], [0, 'He enviudado dos veces y jubilado tres. Solo me arrepiento de una jubilación.'], [0, '¿Has visto el puesto? No hay dependiente. Aquí se dejan las monedas en la caja y ya está.'],
      [1, 'Antes la plaza se llenaba los domingos. Venía gente hasta de fuera, imagínate, a discutir por una silla.'], [1, 'Tienes buena mano, {n}. La tierra lo nota, y yo, que soy más cotilla que la tierra, también.'], [2, 'Las macetas de media plaza son mías. Las riego de madrugada para que parezca magia.'], [2, 'Si alguna noche la casa se te hace grande, abre la ventana. El río hace mucha compañía.'],
      [3, 'He guardado una silla para ti en mi cocina. No la usa nadie más. Ni Teo, y mira que lo intenta.'], [4, 'Te voy a contar un secreto: la postal sin firma del buzón era mía. No sé estarme quieta.'], [5, 'Cuando llegaste pensé: «a ver cuánto dura». Y mira, {n}, ahora no me imagino el pueblo sin ti.'],
    ],
    momentos: { manana: ['Buenos días. Para mí ya es media tarde, pero buenos días.'], noche: ['A estas horas solo estamos despiertas las lechuzas y yo.'], primavera: ['La primavera es la única estación que llega con ganas de trabajar.'], verano: ['Con este calor riego dos veces: una las plantas y otra a mí.'], otono: ['En otoño el pueblo cruje. Me gusta, parece que contesta.'], invierno: ['La nieve abriga las raíces. A mí me abriga el caldo.'] },
    gracias: { encanta: '¡Ay, {n}! ¿Quién te lo ha contado? Esto me vuelve loca.', agrada: 'Mira qué detalle. Lo pongo donde se vea.', normal: 'Gracias. Algo se me ocurrirá para esto.', rechaza: '¿Una... de estas? Qué original. La pondré con las otras catorce que me trae Teo.' },
  },
  teo: {
    nombre: 'Teo', oficio: 'Explorador, nueve años y tres cuartos', hogar: 'vecina', dentro: [3, 4], tono: 560, escala: 0.8,
    apariencia: ap('#edb994', 'revuelto', '#5e3d33', 'jersey', '#f2d272', 'nada', 'mochila', '#6f8fc4'),
    caracter: 'Curioso, veloz y muy serio con sus colecciones.', gusta: 'Las piedras, las setas y las tortitas', noGusta: 'Las espinacas',
    encanta: ['canto', 'tortitas', 'cangrejo', 'farolillo'], agrada: ['seta', 'pina', 'castana', 'galletas', 'panmaiz', 'fresa', 'calcetines', 'miel'], rechaza: ['espinaca', 'caldo', 'puerro'],
    rutinaSi: { obra: 'bosque', rutina: [[8, 25.6, 24.4, 'abajo', 'busca bichos en la plaza'], [10.5, 38, 26.4, 'derecha', 'cuenta ranas en la orilla'], [14, 65.4, 23.6, 'abajo', 'explora el bosque hondo'], [17.5, 20.6, 20, 'derecha', 'corre alrededor de la fuente'], [20.5, 'casa', 'ordena su colección']] },
    rutina: [[8, 25.6, 24.4, 'abajo', 'busca bichos en la plaza'], [10.5, 38, 26.4, 'derecha', 'cuenta ranas en la orilla'], [14, 51.6, 20.6, 'arriba', 'explora la entrada del bosque'], [17, 20.6, 20, 'derecha', 'corre alrededor de la fuente'], [20.5, 'casa', 'ordena su colección']],
    hola: ['¡Alto! ¿Eres {n}? Mi abuela ha dicho que venías. Yo soy Teo, jefe del Club de Exploradores.', 'De momento somos uno. Pero si vienes, seremos el doble.'],
    frases: [
      [0, 'He visto una rana con cara de profesor. Se lo he dicho a Amadeo y se ha puesto contento.'], [0, '¿Sabías que los caracoles tienen miles de dientes? Yo tengo veintidós y me sobran.'], [0, 'Cada mañana salen cosas nuevas en el campo. Yo creo que las pone alguien.'],
      [1, 'Mi mapa del bosque tiene tres zonas: conocida, desconocida y «mejor no, hay zarzas».'], [1, 'Bruna me dejó usar la lija. Lijé un palo hasta que no quedó palo.'], [2, 'En el club hay una norma: lo que se encuentra, se enseña. Tú enséñame lo que encuentres.'], [2, 'De noche he visto una luz moverse dentro del río. No era la luna. La luna no nada.'],
      [3, 'Te he hecho un carné del club. Pone «{n}, segundo jefe». Es el puesto más alto que quedaba.'], [4, 'Cuando sea mayor quiero hacer lo que haces tú, que no sé qué es, pero parece divertido.'], [5, 'Eres mi persona mayor favorita. No se lo digas a mi abuela. Bueno, ella ya lo sabe todo.'],
    ],
    momentos: { manana: ['He desayunado en cuatro minutos. Récord del pueblo.'], noche: ['Me quedan diez minutos antes de que me llamen para cenar. Nueve.'], primavera: ['¡Hay renacuajos! Les he puesto nombre a todos: Rena, Cuajo y Los Demás.'], verano: ['Mi abuela dice que con este sol se fríen las ideas. Yo tengo muchas, no pasa nada.'], otono: ['Estoy buscando la hoja más roja. Esta no. Esta tampoco.'], invierno: ['He hecho un muñeco de nieve con cara de Amadeo. Hasta las gafas le he puesto.'] },
    gracias: { encanta: '¡¡Hala!! Esto va directo a la vitrina. Bueno, a la caja. ¡Pero a la caja buena!', agrada: '¡Mola! Me lo quedo para el club.', normal: 'Gracias. Lo voy a investigar.', rechaza: 'Ah. Verde. Gracias... Mi abuela me obliga a decir gracias.' },
  },
  bruna: {
    nombre: 'Bruna', oficio: 'Carpintera, arregla lo que cruje', hogar: 'pueblo', dentro: [3, 3], tono: 250, escala: 1.04,
    apariencia: ap('#985f42', 'rizado', '#3a2b33', 'peto', '#f4b56a', 'nada', 'panuelo', '#6fae9e'),
    caracter: 'Directa, bromista y de risa fácil.', gusta: 'La madera, las setas y el pan recién hecho', noGusta: 'Los ramos de flores',
    encanta: ['setas', 'panmaiz', 'rama', 'castana', 'bufanda'], agrada: ['pina', 'tortilla', 'patata', 'pisto', 'seta', 'maiz', 'lana', 'queso'], rechaza: ['margarita', 'acebo'],
    rutina: [[7.5, 35.4, 16, 'abajo', 'saca las herramientas'], [11, 22.9, 37.8, 'izquierda', 'mide la parcela de la entrada'], [14, 28.6, 19.4, 'izquierda', 'descansa en la plaza'], [16.5, 39, 21.6, 'derecha', 'revisa el puente'], [19.5, 22.4, 18.9, 'abajo', 'cuenta chistes en la plaza'], [22, 'casa', 'guarda el taller']],
    hola: ['¡Buenas! Bruna, carpintera. Si algo cruje, es mío. Si no cruje, también, porque ya lo he arreglado.', 'Tú eres {n}, la gente nueva. Toda la gente nueva, vaya, que has venido sola. Bienvenida sea la mudanza.'],
    frases: [
      [0, 'Medir dos veces, cortar una. Y si sale mal, se dice que era decorativo.'], [0, 'El puente aguanta. Lo sé porque salto encima todos los jueves.'], [0, '¿Qué hace una puerta cuando está triste? Se cierra. Tengo más, no te vayas.'],
      [1, 'Hay dos parcelas libres en el pueblo. Me paso por allí a imaginar casas. Es gratis.'], [1, 'Me gusta tu casa. Tiene buenas esquinas. No le digo eso a cualquiera.'], [2, 'Me fui a la ciudad cinco años. Allí todo es de tornillo. Me volví.'], [2, 'Si mueves los muebles muy a menudo, al suelo no le importa. Se lo he preguntado.'],
      [3, 'Estoy haciendo una silla y me sale pensando en cómo te sientas tú. Es lo más bonito que he dicho en un mes.'], [4, 'El día que levantemos otra casa, la primera viga la clavas tú, {n}. Está decidido.'], [5, 'Tengo tu nombre tallado debajo del banco de la plaza, junto al mío. Vandalismo del bueno.'],
    ],
    momentos: { manana: ['Primero café. Luego martillo. Nunca al revés, que ya me pasó.'], noche: ['Hoy ya no clavo nada más. Mañana, quién sabe.'], primavera: ['En primavera la madera se mueve. Yo también, pero me quejo menos.'], verano: ['A la sombra se lija mejor. Y se duerme mejor. Hoy he hecho las dos.'], otono: ['Ahora se recogen buenas ramas. El bosque hace limpieza.'], invierno: ['La estufa del taller está encendida. Hay sitio para dos y un chiste.'] },
    gracias: { encanta: '¡Pero bueno! ¿Me lees el pensamiento o el menú? ¡Gracias!', agrada: '¡Buena pieza! Se agradece.', normal: 'Gracias, le buscaré un sitio.', rechaza: 'Es bonito, sí. Me va a hacer estornudar tres días, pero es bonito.' },
  },
  amadeo: {
    nombre: 'Amadeo', oficio: 'Maestro jubilado y pescador lento', hogar: 'pueblo', dentro: [6, 4], tono: 175, escala: 1.02,
    apariencia: ap('#f8d0b3', 'corto', '#b9b3bd', 'chaleco', '#6f8fc4', 'boina', 'gafas', '#7fa6c9'),
    caracter: 'Tranquilo, sabio y muy despistado.', gusta: 'La sopa, el pescado y los silencios largos', noGusta: 'Las prisas y las piñas',
    encanta: ['sopa', 'trucha', 'caldo', 'lucio', 'queso'], agrada: ['barbo', 'carpa', 'anguila', 'crema', 'romero', 'tortilla', 'calabazada', 'calcetines', 'tartaqueso'], rechaza: ['pina'],
    rutina: [[6.5, 38, 32, 'derecha', 'pesca en el muelle'], [12.5, 28.4, 26, 'arriba', 'lee en el banco'], [16, 38, 32, 'derecha', 'pesca en el muelle'], [20, 25.8, 18.6, 'abajo', 'mira las estrellas'], [22.5, 'casa', 'busca sus gafas']],
    hola: ['Buenos días. O buenas tardes. Llevo aquí desde que era una de las dos.', 'Soy Amadeo. Fui maestro de escuela; ahora los peces me enseñan a mí. Tú eres... no me lo digas... {n}. ¡Lo tenía apuntado en la mano!'],
    frases: [
      [0, 'He perdido las gafas. ¿Las ves por algún sitio? ...Ah. Gracias. En la cara, dices.'], [0, 'Pescar es una forma elegante de no hacer nada.'], [0, 'El río cambia con las estaciones, y de noche salen otros peces. Como en los bares.'],
      [1, 'Di clase treinta y ocho años. Nunca aprendí a pronunciar «albóndiga» delante de la clase sin que se rieran.'], [1, 'Cuando el flotador se hunde, tranquilidad. El pez ya ha tomado su decisión.'], [2, 'Bruna fue alumna mía. Me talló un pupitre a escondidas. La suspendí en disimulo.'], [2, 'Escribo un cuaderno sobre el río. Voy por la página once. Empecé hace seis años.'],
      [3, 'Hay silencios que molestan y silencios que acompañan. Contigo salen de los segundos.'], [4, 'He puesto tu nombre en la dedicatoria del cuaderno, {n}. Ahora ya tengo que terminarlo.'], [5, 'En todos mis años de maestro solo quise enseñar una cosa: a mirar despacio. Tú ya venías con eso aprendido.'],
    ],
    momentos: { manana: ['A primera hora el agua parece un espejo que aún no se ha peinado.'], noche: ['Aquella de allí es Vega. O un farol. Vega, seguramente.'], primavera: ['Las truchas están contentas. No lo dicen, pero se les nota en la cola.'], verano: ['Con el calor sube la perca sol. Es un pez vestido de fiesta.'], otono: ['En otoño hay que buscar al lucio. O dejar que te busque él.'], invierno: ['Con frío pesco menos y pienso más. Salgo ganando.'] },
    gracias: { encanta: 'Vaya, vaya. Esto merece una página entera del cuaderno.', agrada: 'Muy amable. Muy, muy amable.', normal: 'Gracias. Lo guardaré donde no se me olvide. Si encuentro ese sitio.', rechaza: 'Ah, una de estas. Me senté en una en 1987. Pero gracias.' },
  },
  noor: {
    nombre: 'Noor', oficio: 'Cuida del refugio de animales', hogar: 'refugio', dentro: [5, 3], tono: 400, escala: 0.98,
    apariencia: ap('#d99c73', 'trenzas', '#3a2b33', 'camiseta', '#9cc79a', 'nada', 'bufanda', '#f4b56a'),
    caracter: 'Tímida, observadora y muy tierna.', gusta: 'Las zanahorias, la calma y las galletas', noGusta: 'Los cangrejos',
    encanta: ['zanahoria', 'galletas', 'ensalada', 'romero'], agrada: ['espinaca', 'margarita', 'crema', 'calabaza', 'frambuesa', 'tarta', 'lana', 'leche', 'tartaqueso'], rechaza: ['cangrejo', 'anguila', 'trucha', 'barbo'],
    rutina: [[7.5, 14.8, 32.4, 'abajo', 'abre el refugio'], [11, 17.8, 20.4, 'arriba', 'compra en el puesto'], [13.5, 10, 32.6, 'abajo', 'cepilla a los conejos'], [17, 20, 32.8, 'abajo', 'pasea por el camino'], [19, 22.8, 24.6, 'arriba', 'escucha a los demás en la plaza'], [21.5, 'casa', 'da las buenas noches, uno a uno']],
    hola: ['Hola... Perdona, es que hablo más con conejos que con gente.', 'Me llamo Noor. Cuido del refugio. Dentro hay perros, gatos y conejos que buscan casa. Pasa a verlos cuando quieras.'],
    frases: [
      [0, 'Los conejos dan un golpe con la pata cuando algo no les convence. A veces me gustaría poder hacerlo.'], [0, 'Hay un gato que duerme encima del saco de pienso. Dice que lo está vigilando.'], [0, 'Me gusta cómo suena el pueblo desde que hay luz en tu ventana.'],
      [1, 'Los animales notan quién va sin prisa. El perro mueve la cola cuando pasas.'], [1, 'Vine para una semana. Hace cuatro años de eso.'], [2, 'A la plaza voy por Bruna. Bueno, por sus chistes. Son malísimos. No le digas que me gustan.'], [2, 'Hago una lista de cosas pequeñas y buenas. Hoy llevo seis, y es temprano.'],
      [3, 'Antes me costaba saludar. Contigo ya ni lo ensayo.'], [4, 'Cada vez que alguien encuentra casa, el refugio se queda un poco más callado. Y yo, un poco más contenta.'], [5, 'Hoy he puesto en la lista: «{n}». Así, sin explicar nada más.'],
    ],
    momentos: { manana: ['He repartido desayunos a tres animales y se me ha olvidado el mío.'], noche: ['Por la noche se oye respirar a todos a la vez. Es mi momento favorito.'], primavera: ['Las flores nuevas no se las comen los conejos. Casi ninguna. Alguna.'], verano: ['Les pongo agua fresca a la sombra. A los caracoles también.'], otono: ['He hecho una cama de hojas secas. La ha elegido el gato, claro.'], invierno: ['La bufanda me la tejí yo. Tiene un agujero para el hocico de alguien.'] },
    gracias: { encanta: '¿Para mí? ...¡Qué bien! De verdad. Muchas gracias, {n}.', agrada: 'Qué amable. Me ha alegrado el día.', normal: 'Gracias por acordarte de mí.', rechaza: 'Oh. Está... mirándome. Gracias. Creo que lo devolveré al río con cuidado.' },
  },
  // ---------- Los que llegan con el pueblo nuevo ----------
  iker: {
    nombre: 'Iker', oficio: 'Marinero en tierra firme', hogar: 'geranios', llega: 'geranios', dentro: [5, 4], tono: 190, escala: 1.05,
    apariencia: ap('#d99c73', 'corto', '#5e3d33', 'jersey', '#6f8fc4', 'gorro', 'nada', '#e8705c'),
    caracter: 'Grandullón, sereno y con miedo a las gaviotas.', gusta: 'Las caracolas, el pan y el pescado de mar', noGusta: 'Los pepinos y las tormentas',
    encanta: ['caracola', 'dorada', 'pan', 'sopa'], agrada: ['sardina', 'salmonete', 'lubina', 'concha', 'vidrio', 'empanadilla', 'queso', 'caldo'], rechaza: ['espinaca', 'canto'],
    rutina: [[7, 37.4, 30.8, 'derecha', 'mira el río como si fuera el mar'], [11, 20.8, 32.8, 'abajo', 'riega los geranios'], [13, 'casa', 'come en casa'], [15.5, 28.8, 22.4, 'izquierda', 'hace nudos en la plaza'], [19, 22.6, 33.4, 'abajo', 'mira cómo cae la tarde'], [21.5, 'casa', 'duerme como un barco amarrado']],
    rutinaSi: { obra: 'playa', rutina: [[7, 19.8, 49.6, 'abajo', 'pasea por la playa'], [11, 12.4, 50.2, 'derecha', 'repasa la barca varada'], [13.5, 'casa', 'come en casa'], [16, 28.8, 22.4, 'izquierda', 'hace nudos en la plaza'], [18.5, 25.4, 49.8, 'abajo', 'mira ponerse el sol en la playa'], [21.5, 'casa', 'duerme como un barco amarrado']] },
    hola: ['Buenas. Soy Iker. He pasado once años en un barco y todavía me balanceo cuando estoy quieto. Fíjate.', 'Me han dicho que esta casa la habéis levantado aquí, pieza a pieza. No se nota nada que se mueva. Es rarísimo. Me encanta. Gracias, {n}.'],
    frases: [
      [0, 'Los geranios venían con la casa. Les he puesto nombre de barco a todos.'], [0, 'A las gaviotas ni las mires. Se acuerdan de las caras.'], [0, 'El primer día pregunté a qué hora era la marea en el río. Amadeo me lo explicó con mucho cariño.'],
      [1, 'Sé hacer treinta y dos nudos. Deshacer, unos veinte.'], [1, 'En el mar no hay vecinos. Hay olas, que se parecen, pero no te traen sopa.'], [2, 'La barca de la arena se llama «Mañana». Cuando me preguntan cuándo saldré a navegar, siempre digo la verdad.'], [3, 'Anoche dormí ocho horas seguidas. No me pasaba desde que tenía bigote.'], [4, 'Le he escrito a mi hermana. Le he puesto que he encontrado puerto. Ha pensado que era una metáfora. Bueno, también.'], [5, 'Si algún día vuelvo a navegar, {n}, será para dar una vuelta corta. Ahora tengo a dónde volver.'],
    ],
    momentos: { manana: ['El sol sale por donde siempre. En un barco eso no lo puedes dar por hecho.'], noche: ['Las estrellas son las mismas aquí. Lo he comprobado una a una.'], primavera: ['En primavera el agua cambia de color. Hoy está verde botella.'], verano: ['Con este calor se está bien con los pies en el agua. Solo los pies.'], otono: ['Huele a tierra mojada. En alta mar nunca huele a eso.'], invierno: ['He tejido un gorro. Este no, otro. Este me queda pequeño, pero me da pena quitármelo.'] },
    gracias: { encanta: '¡Por todos los faros! Esto lo guardo en el arcón bueno.', agrada: 'Muy buen gusto, sí señor.', normal: 'Gracias. Le haré un nudo bonito alrededor.', rechaza: 'Ah... Gracias. En once años de barco nunca eché de menos una de estas.' },
  },
  carmela: {
    nombre: 'Carmela', oficio: 'Panadera desde antes de saber andar', hogar: 'panaderia', llega: 'panaderia', tienda: 'panaderia', dentro: [4, 1], tono: 360, escala: 1,
    apariencia: ap('#f8d0b3', 'mono', '#c9583f', 'peto', '#fffaf2', 'nada', 'panuelo', '#f4b56a'),
    caracter: 'Madrugadora, mandona y generosa con las raciones.', gusta: 'Los huevos frescos, la miel y los arándanos', noGusta: 'El pan de molde y las trufas',
    encanta: ['miel', 'arandano', 'huevos', 'bizcocho'], agrada: ['frambuesa', 'fresa', 'leche', 'queso', 'romero', 'mermelada', 'calabaza', 'margarita'], rechaza: ['trufa', 'anguila'],
    rutina: [[6, 'casa', 'amasa en la panadería'], [13.5, 36.8, 19.4, 'abajo', 'toma el aire en la puerta'], [15, 'casa', 'atiende el mostrador'], [19.5, 25.4, 25.4, 'arriba', 'reparte lo que ha sobrado en la plaza'], [21, 'casa', 'deja la masa reposando']],
    hola: ['¡Tú eres {n}! Pasa, pasa, que el horno ya está caliente. Soy Carmela. Has comido poco. Se te ve.', 'Tu gente me ha construido un horno de piedra. De piedra, {n}. He llorado encima y se ha evaporado al momento, de lo bien que calienta.'],
    frases: [
      [0, 'Me levanto a las cuatro. No por el pan: es que el gallo y yo competimos.'], [0, 'La masa se nota si estás enfadada. Por eso los lunes solo hago empanadillas.'], [0, 'El secreto del cruasán es la paciencia. Y la mantequilla. Sobre todo la mantequilla.'],
      [1, 'Jacinta dice que mi pan está «correcto». Lleva cuatro barras esta semana.'], [1, 'Si ves a Teo con azúcar en la nariz, no preguntes. Está todo pagado.'], [2, 'Mi abuela hacía ensaimadas tan grandes que las dejaba enfriar en la cama de invitados.'], [3, 'He puesto tu nombre a un pan. Es redondo y siempre se acaba el primero.'], [4, 'Tuve una panadería en la ciudad. Allí nadie se quedaba a charlar. Aquí no se va nadie. Me gusta más esto.'], [5, 'La primera hornada de cada día la hago pensando en ti, {n}. Sale mejor que las demás. Será casualidad.'],
    ],
    momentos: { manana: ['A esta hora el pan todavía canta. Acércate y escucha cómo cruje.'], noche: ['La masa ya duerme. Baja la voz.'], primavera: ['En primavera la masa sube sola. Hay que atarla.'], verano: ['Con este calor el horno está de más. No se lo digas.'], otono: ['Ahora pide el cuerpo cosas con calabaza. Y con más cosas.'], invierno: ['Pasa dentro, que aquí nunca es invierno.'] },
    gracias: { encanta: '¡Ay, qué joya! Con esto hago yo una maravilla. Mañana huele tú la calle.', agrada: 'Qué bien, qué bien. Esto acaba en un bollo.', normal: 'Gracias, cielo. Toma, llévate una servilleta por lo menos.', rechaza: 'Mmm. Huele a... carácter. Gracias, {n}. La pondré lejos del pan.' },
  },
  salma: {
    nombre: 'Salma', oficio: 'Cuida el vivero', hogar: 'vivero', llega: 'vivero', tienda: 'vivero', dentro: [2, 0], tono: 300, escala: 1.02,
    apariencia: ap('#985f42', 'melena', '#3a2b33', 'vestido', '#6fae9e', 'paja', 'nada', '#f2d272'),
    caracter: 'Calmada, precisa y optimista con las semillas.', gusta: 'Las trufas, las margaritas y el té', noGusta: 'Los cristales y las prisas',
    encanta: ['trufa', 'margarita', 'ensalada', 'seta'], agrada: ['romero', 'arandano', 'setaluna', 'calabaza', 'tomate', 'maiz', 'miel', 'pan', 'acebo'], rechaza: ['vidrio', 'cangrejo'],
    rutina: [[7.5, 49, 18.6, 'abajo', 'saca las macetas al sol'], [10, 'casa', 'atiende el vivero'], [14, 19, 24.6, 'arriba', 'mira tu huerta con buenos ojos'], [16.5, 'casa', 'trasplanta esquejes'], [19, 21.6, 25.6, 'arriba', 'descansa en la plaza'], [21, 'casa', 'da las buenas noches a los semilleros']],
    hola: ['Hola, {n}. Soy Salma. Hemos llegado con cuarenta macetas y una maleta. La maleta era de Nadia, y también llevaba macetas.', 'En el invernadero siempre es primavera, así que tengo semillas de cualquier estación. Crecen cuando les toca, eso sí. A las plantas no se les discute el calendario.'],
    frases: [
      [0, 'Una semilla es una planta que aún no se lo ha creído.'], [0, 'He visto tu huerta. La tierra te respeta.'], [0, 'El limonero es muy presumido. Si no le hablas en tres días, suelta una hoja. Solo una. Para que te enteres.'],
      [1, 'Jacinta y yo hemos intercambiado esquejes. Es lo más parecido a firmar un tratado de paz.'], [1, 'Nadia dice que las setas de luna son lámparas. Yo ya no se lo discuto.'], [2, 'Venimos de un sitio donde llovía ceniza en verano. Aquí llueve agua. Todavía salgo a mirarla.'], [3, 'He plantado algo detrás del vivero. No te digo qué. Tarda siete años. Quiero que lo veamos.'], [4, 'Cuando llegamos, Nadia no soltaba la maleta. Ayer la vi usándola de maceta.'], [5, 'Hay plantas que se arraigan enseguida y otras que tardan. Yo era de las segundas. Era, {n}.'],
    ],
    momentos: { manana: ['Se riega temprano, antes de que el sol se dé cuenta.'], noche: ['De noche las plantas crecen. Si te callas, casi se oye.'], primavera: ['Ahora todo tiene prisa por salir. Yo solo abro la puerta.'], verano: ['Riego al caer la tarde y a la sombra. Yo también voy a la sombra.'], otono: ['Es tiempo de guardar semillas. Y de barrer. Sobre todo de barrer.'], invierno: ['Las raíces no paran en invierno. Trabajan donde no se ve.'] },
    gracias: { encanta: 'Qué maravilla. La voy a mirar un rato largo antes de hacer nada.', agrada: 'Gracias. Esto alegra cualquier mesa.', normal: 'Muy amable, {n}. Seguro que sirve de abono. Perdón, de algo.', rechaza: 'Oh. No crece, ¿verdad? Gracias igualmente.' },
  },
  nadia: {
    nombre: 'Nadia', oficio: 'Inventora, ocho años recién cumplidos', hogar: 'vivero', llega: 'vivero', dentro: [6, 4], tono: 600, escala: 0.77,
    apariencia: ap('#985f42', 'coleta', '#3a2b33', 'peto', '#f28a5e', 'nada', 'gafas', '#8fc1dd'),
    caracter: 'Lista, preguntona y con un destornillador en el bolsillo.', gusta: 'Las amatistas, las setas de luna y los cruasanes', noGusta: 'Peinarse y las coles',
    encanta: ['amatista', 'setaluna', 'cruasan', 'farolillo'], agrada: ['cuarzo', 'vidrio', 'concha', 'galletas', 'tortitas', 'estrella', 'ensaimada', 'fresa'], rechaza: ['espinaca', 'puerro', 'caldo'],
    rutina: [[8, 52.6, 19.8, 'abajo', 'prueba un invento'], [11, 26.8, 19.2, 'izquierda', 'desmonta algo en la plaza'], [14, 'casa', 'merienda en el vivero'], [16, 23.4, 26.4, 'arriba', 'persigue a Teo'], [20, 'casa', 'dibuja planos en la cama']],
    hola: ['Hola. Soy Nadia. Tengo ocho años y un destornillador. ¿Tienes algo que se pueda desmontar?', 'Teo me ha enseñado el carné del club. Le he dicho que las letras están torcidas. Ahora somos amigos.'],
    frases: [
      [0, 'He inventado una máquina para regar. De momento, la máquina soy yo.'], [0, '¿Por qué los peces no pestañean? Se lo he preguntado a Amadeo. Se ha sentado a pensarlo.'], [0, 'El reloj de la Casa del Pueblo se atrasa un minuto. No lo arreglo porque me cae bien.'],
      [1, 'Estoy haciendo un farol sin fuego. Necesito una seta que brille o un rayo pequeño.'], [1, 'Mi madre habla con las plantas. Yo hablo con los tornillos. Contestan lo mismo.'], [2, 'Bruna me ha dejado una llave inglesa. Una de verdad. Pesa como un gato.'], [3, 'Te he puesto en mi lista de personas que no dicen «ten cuidado» antes que «qué bonito».'], [4, 'Cuando sea mayor haré un puente. O una tarta. Algo que aguante.'], [5, 'Te he hecho un plano de ti, {n}. En el corazón he puesto dos piezas, por si se gasta una.'],
    ],
    momentos: { manana: ['He soñado con engranajes. Muy bonitos.'], noche: ['No tengo sueño. Es un dato, no una opinión.'], primavera: ['He contado las flores del vivero. Son muchísimas. Aproximadamente.'], verano: ['Un ventilador es un molino al que le han dado la vuelta. Piénsalo.'], otono: ['Las hojas caen en espiral. Estoy investigando si a propósito.'], invierno: ['Cada copo es distinto. ¿Quién los diseña? ¿Aceptan gente?'] },
    gracias: { encanta: '¡¡Oh!! ¡Esto tiene muchísimas aplicaciones!', agrada: 'Me sirve. ¡Me sirve mucho!', normal: 'Gracias. Lo voy a medir.', rechaza: 'Mi madre me ha dicho que lo que cuenta es la intención. Así que gracias por la intención.' },
  },
  candela: {
    nombre: 'Candela', oficio: 'Música que iba de paso', hogar: 'parcela', llega: 'parcela', dentro: [4, 3], tono: 430, escala: 1,
    apariencia: ap('#edb994', 'rizado', '#c9583f', 'camiseta', '#f59db0', 'nada', 'bufanda', '#8a7fb0'),
    caracter: 'Soñadora, risueña y siempre medio tono por encima.', gusta: 'Las ensaimadas, las flores y los sitios con eco', noGusta: 'Los despertadores',
    encanta: ['ensaimada', 'margarita', 'tarta', 'vidrio'], agrada: ['concha', 'caracola', 'frambuesa', 'arandano', 'miel', 'cruasan', 'fresa', 'estrella', 'bufanda'], rechaza: ['cangrejo', 'cangrejomar'],
    rutina: [[9, 'casa', 'afina en casa'], [11.5, 26.4, 25, 'arriba', 'toca en la plaza'], [14.5, 'casa', 'compone con la ventana abierta'], [17, 37.8, 28.4, 'derecha', 'busca la melodía del río'], [19.5, 24.4, 25.6, 'arriba', 'canta bajito en la plaza'], [22, 'casa', 'toca muy muy bajito']],
    hola: ['¿Tú eres {n}? ¡La persona que me ha prestado una casa entera! Con puerta y todo.', 'Yo iba de paso. Llevo nueve años yendo de paso. Pero esta mañana he abierto la ventana, ha sonado el pueblo y he dicho: es en sol mayor. Me quedo.'],
    frases: [
      [0, 'El martillo de Bruna va a compás de tres por cuatro. No se lo digas, que se le va.'], [0, 'He probado a cantar en todas las habitaciones. La mejor es la tuya. Bueno, la mía. La nuestra.'], [0, 'La fuente da un si bemol. Un poco bajo, pero con personalidad.'],
      [1, 'He dormido con la ventana abierta y se ha colado una melodía. La tengo aquí, no te muevas.'], [1, 'Noor canta a los conejos cuando cree que no la oye nadie. Canta precioso.'], [2, 'Dicen que en la cueva hay un eco que responde más tarde de lo normal. Como Amadeo.'], [3, 'Le estoy escribiendo una canción al pueblo. De momento solo rima «puente» con «buena gente».'], [4, 'En esta casa cada pared la has puesto tú. Se nota. Suena a alguien.'], [5, 'La canción ya está, {n}. Se llama como tú. Me la guardo para un día que la necesites.'],
    ],
    momentos: { manana: ['Buenos días en voz baja, que todavía no ha calentado.'], noche: ['La noche es el mejor público. No tose.'], primavera: ['Los pájaros han vuelto con repertorio nuevo.'], verano: ['Las cigarras solo saben una canción, pero qué entrega.'], otono: ['Las hojas secas son percusión gratis.'], invierno: ['Con guantes solo puedo tocar despacio. Salen cosas muy bonitas despacio.'] },
    gracias: { encanta: '¡No me lo creo! Esto se merece una estrofa. ¡Dos!', agrada: 'Ay, qué bonito. Gracias, gracias.', normal: 'Gracias, {n}. Seguro que suena si le doy con algo.', rechaza: 'Me ha hecho pinza en el alma. Pero gracias.' },
  },
  fermin: {
    nombre: 'Fermín', oficio: 'Molinero y volador de cometas', hogar: 'molino', llega: 'molino', dentro: [5, 4], tono: 175, escala: 1.02,
    apariencia: ap('#e3ab82', 'rapado', '#8a6f63', 'chaleco', '#e8c05a', 'gorro', 'panuelo', '#6f8fc4'),
    caracter: 'Alegre, despistado con los sombreros y puntual con el viento.', gusta: 'La lavanda, el pan y las cometas', noGusta: 'Los días sin viento',
    encanta: ['pan', 'lavanda', 'trebol', 'bizcocho'], agrada: ['trigo', 'miel', 'ensaimada', 'galletas', 'queso', 'aceituna', 'nenufar', 'calabaza'], rechaza: ['anguila', 'trufa'],
    rutina: [[7, 18.8, -13.8, 'abajo', 'muele el trigo'], [10.5, 25.6, -11.8, 'abajo', 'prueba una cometa'], [13.5, 'casa', 'echa la siesta en el molino'], [16, 21.2, -13.6, 'arriba', 'mira cómo se mueve el trigo'], [18.3, 27.2, 26.2, 'izquierda', 'ha bajado a la plaza'], [21, 'casa', 'engrasa las aspas']],
    hola: ['¡Buenas! ¿Tú eres {n}? Me han dicho que este molino lo ha puesto en pie medio pueblo y que el otro medio aplaudía.', 'Soy Fermín. Muelo trigo, vuelo cometas y pierdo sombreros. El viento me da trabajo y me lo quita.'],
    frases: [
      [0, 'El trigo que recojas, a la piedra. Dos puñados dan un saco de harina. Es la única cuenta que me sale siempre.'], [0, 'He perdido tres sombreros desde que llegué. El viento ya tiene más ropa que yo.'], [0, 'Coge una cometa del perchero cuando quieras. Son del prado, no mías.'],
      [1, 'Mi abuelo decía que un molino es un barco que decidió quedarse.'], [1, 'Por la noche las aspas crujen. Al principio asusta. Luego ya no puedes dormir sin ello.'], [2, 'Al otro lado del río hay un lago. Los días claros se oye la cascada desde mi ventana.'], [3, 'Tuve un molino antes, en otro valle. Se quemó. No lo cuento mucho. Contigo se habla fácil.'], [4, 'He puesto tu nombre en una pala del molino. Así das vueltas conmigo.'], [5, 'Pensaba que ya no me quedaba ningún sitio donde empezar, {n}. Mira tú por dónde soplaba el viento.'],
    ],
    momentos: { manana: ['Buen viento hoy. Se nota en las cejas.'], noche: ['Las aspas también descansan. Ponen la oreja a las estrellas y ya está.'], primavera: ['El trigo está verde y se cree hierba. Ya se le pasará.'], verano: ['Con este sol el trigo cruje solo. Huele a pan sin hacer.'], otono: ['Viento de otoño: el mejor. Viene con hojas de regalo.'], invierno: ['La nieve en las aspas pesa. Le doy al molino un caldo. Es broma. Me lo tomo yo.'] },
    gracias: { encanta: '¡Anda! Esto lo guardo dentro del molino, donde no llegue el viento.', agrada: 'Muchas gracias. Me alegra la tarde.', normal: 'Gracias, {n}. Lo pondré de pisapapeles. Aquí hacen mucha falta.', rechaza: 'Vaya. Le buscaré... un sitio. Fuera.' },
  },
};
// Interiores de los vecinos: se pueden visitar, pero no se cambian. tienda: qué se vende en el mostrador.
const mu = (id, x, y, g, c) => ({ id, x, y, g, c });
export const CASAS_VECINOS = {
  vecina: { nivel: 1, suelo: { tipo: 'espiga', color: '#e0b98f' }, pared: { tipo: 'lunares', color: '#cfe3ee' }, muebles: [mu('cama', 0, 0, 0, '#b79ad3'), mu('fogones', 8, 0, 0, '#8fc1dd'), mu('encimera', 6, 0, 0, '#8fc1dd'), mu('estanteria', 2, 0, 0, '#d3a578'), mu('alfombra', 3, 3, 0, '#f4a89a'), mu('mesa', 7, 3, 0, '#f3e4cc'), mu('silla', 6, 3, 1, '#f3e4cc'), mu('jarron', 4, 0, 0, '#f59db0'), mu('jarron', 0, 4, 0, '#ffd766'), mu('planta', 9, 5, 0, '#d98f72'), mu('butaca', 0, 5, 1, '#f4a89a'), mu('ventana', 4, -1, 0, '#fffaf0'), mu('cuadro', 1, -1, 0, '#ffdf98')] },
  pueblo: { nivel: 1, tienda: 'pueblo', usos: { estanteria: { accion: 'biblioteca', verbo: 'Leer' } }, suelo: { tipo: 'tablas', color: '#c79a77' }, pared: { tipo: 'zocalo', color: '#e2d8ee' }, muebles: [mu('mostrador', 1, 1, 0, '#d3a578'), mu('comoda', 4, 0, 0, '#a9826a'), mu('estanteria', 6, 0, 0, '#a9826a'), mu('estanteria', 8, 0, 0, '#a9826a'), mu('mesa', 7, 3, 0, '#d3a578'), mu('silla', 6, 3, 1, '#a9826a'), mu('silla', 9, 3, 3, '#a9826a'), mu('sofa', 0, 5, 2, '#7d76a3'), mu('lampara', 9, 5, 0, '#ffdf98'), mu('lampara', 0, 0, 0, '#ffdf98'), mu('alfombrin', 3, 3, 0, '#8fc1dd'), mu('balda', 1, -1, 0, '#d3a578'), mu('ventana', 5, -1, 0, '#fffaf0')] },
  refugio: { nivel: 1, suelo: { tipo: 'baldosas', color: '#f0dcc0' }, pared: { tipo: 'zocalo', color: '#d5e8d8' }, muebles: [mu('cama', 8, 0, 0, '#a9d6bd'), mu('mostrador', 1, 1, 0, '#8cc3b4'), mu('estanteria', 5, 0, 0, '#d3a578'), mu('alfombrin', 1, 3, 0, '#ffdf98'), mu('alfombrin', 4, 3, 0, '#a9d6bd'), mu('butaca', 0, 5, 1, '#a9d6bd'), mu('planta', 0, 0, 0, '#d98f72'), mu('planta', 9, 5, 0, '#ffdf98'), mu('mesita', 8, 4, 0, '#f3e4cc'), mu('ventana', 2, -1, 0, '#fffaf0'), mu('cuadro', 7, -1, 0, '#f4a89a')] },
  geranios: { nivel: 1, suelo: { tipo: 'tablas', color: '#c79a77' }, pared: { tipo: 'rayas', color: '#cfe3ee' }, muebles: [mu('cama', 0, 0, 0, '#8fc1dd'), mu('comoda', 3, 0, 0, '#a9826a'), mu('fogones', 6, 0, 0, '#8fc1dd'), mu('encimera', 8, 0, 0, '#8fc1dd'), mu('alfombra', 3, 3, 0, '#f4a89a'), mu('mesa', 7, 3, 0, '#d3a578'), mu('silla', 6, 3, 1, '#d3a578'), mu('butaca', 0, 5, 1, '#8fc1dd'), mu('pecera', 9, 6, 0, '#f0914b'), mu('jarron', 0, 4, 0, '#f59db0'), mu('timon', 1, -1, 0, '#a9826a'), mu('ventana', 4, -1, 0, '#fffaf0'), mu('cuadro', 8, -1, 0, '#8fc1dd')] },
  panaderia: { nivel: 1, tienda: 'panaderia', suelo: { tipo: 'damero', color: '#f0dcc0' }, pared: { tipo: 'zocalo', color: '#fbe6a9' }, muebles: [mu('fogones', 0, 0, 0, '#f4a89a'), mu('encimera', 2, 0, 0, '#fbf1e2'), mu('estanteria', 6, 0, 0, '#d3a578'), mu('estanteria', 8, 0, 0, '#d3a578'), mu('mostrador', 3, 2, 0, '#d3a578'), mu('expositor', 0, 3, 0, '#d3a578'), mu('mesa', 7, 3, 0, '#f3e4cc'), mu('silla', 6, 4, 1, '#f3e4cc'), mu('silla', 9, 4, 3, '#f3e4cc'), mu('pizarra', 7, 2, 0, '#a9826a'), mu('alfombrin', 3, 4, 0, '#ffdf98'), mu('planta', 0, 6, 0, '#d98f72'), mu('balda', 4, -1, 0, '#d3a578'), mu('ventana', 1, -1, 0, '#fffaf0'), mu('guirnalda', 7, -1, 0, '#ffd76a')] },
  molino: { nivel: 1, suelo: { tipo: 'tablas', color: '#c79a77' }, pared: { tipo: 'zocalo', color: '#fbe6a9' }, muebles: [mu('cama', 8, 0, 0, '#8fc1dd'), mu('barril', 0, 0, 0, '#d3a578'), mu('barril', 1, 0, 0, '#d3a578'), mu('comoda', 5, 0, 0, '#d3a578'), mu('fogones', 2, 0, 0, '#8fc1dd'), mu('alfombra', 4, 3, 0, '#8fc1dd'), mu('mesa', 1, 3, 0, '#d3a578'), mu('silla', 0, 3, 1, '#d3a578'), mu('silla', 3, 3, 3, '#d3a578'), mu('butaca', 9, 4, 3, '#8fc1dd'), mu('cubos', 0, 5, 0, '#d3a578'), mu('jarron', 9, 6, 0, '#b79ad3'), mu('ventana', 3, -1, 0, '#fffaf0'), mu('ventana', 7, -1, 0, '#fffaf0'), mu('cuadro', 5, -1, 0, '#ffdf98')] },
  vivero: { nivel: 1, tienda: 'vivero', suelo: { tipo: 'baldosas', color: '#b9d2c4' }, pared: { tipo: 'zocalo', color: '#d5e8d8' }, muebles: [mu('mostrador', 1, 1, 0, '#8cc3b4'), mu('limonero', 5, 0, 0, '#d98f72'), mu('helecho', 7, 0, 0, '#fbf1e2'), mu('limonero', 9, 0, 0, '#d98f72'), mu('planta', 0, 3, 0, '#d98f72'), mu('helecho', 0, 4, 0, '#fbf1e2'), mu('planta', 0, 5, 0, '#b79ad3'), mu('jarron', 0, 6, 0, '#ffd766'), mu('cubos', 7, 2, 0, '#a9d6bd'), mu('planta', 9, 3, 0, '#ffdf98'), mu('helecho', 9, 5, 0, '#fbf1e2'), mu('jarron', 9, 6, 0, '#f59db0'), mu('mesita', 7, 5, 0, '#8cc3b4'), mu('alfombrin', 3, 3, 0, '#a9d6bd'), mu('ventana', 1, -1, 0, '#8cc3b4'), mu('ventana', 6, -1, 0, '#8cc3b4'), mu('balda', 4, -1, 0, '#8cc3b4')] },
};
