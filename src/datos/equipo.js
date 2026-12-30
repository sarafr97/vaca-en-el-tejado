// Las personas de la partida: tareas que hacen por su cuenta, cuánto les cunde y qué dicen.
export const MAX_PERSONAS = 4, POR_CASA = 2;
export const JORNADA = [8, 20];        // horas de trabajo
export const HORA_CASA = [21.5, 7.5];  // se van a casa y salen de ella
/** talentos: a quién se le da bien (trabaja más deprisa y le cunde más). tope: cuántas veces al día; sin tope, mientras haya. seg: lo que tarda cada una. */
export const TAREAS = {
  libre: { nombre: 'Tiempo libre', hace: 'Pasea por el pueblo', talentos: [], cuenta: '' },
  conmigo: { nombre: 'Venir conmigo', hace: 'Va contigo a todas partes', talentos: [], cuenta: '' },
  huerta: { nombre: 'Huerta', hace: 'Cuida la huerta', talentos: ['huerta'], seg: 1.5, dibujo: 'zanahoria' },
  animales: { nombre: 'Animales', hace: 'Atiende la granja', talentos: ['huerta'], seg: 1.8, dibujo: 'huevos' },
  madera: { nombre: 'Madera', hace: 'Tala árboles', talentos: ['artesania'], tope: 5, dibujo: 'madera' },
  piedra: { nombre: 'Piedra', hace: 'Pica piedra', talentos: ['artesania'], tope: 5, dibujo: 'piedra' },
  construir: { nombre: 'Construir', hace: 'Levanta tu plano', talentos: ['artesania'], tope: 24, seg: 2, dibujo: 'hacha' },
  campo: { nombre: 'Campo', hace: 'Recoge cosas del campo', talentos: ['cocina'], tope: 7, seg: 1.4, dibujo: 'frambuesa' },
  negocio: { nombre: 'Negocio', hace: 'Atiende tu negocio', talentos: ['comercio', 'cocina'], tope: 6, dibujo: 'tienda' },
};
/** Zonas del mapa donde se puede mandar a alguien a una huerta o una granja. */
export const LUGARES = { molino: 'del molino', puente: 'del lago', olivar: 'del olivar', bosque: 'del bosque', vinedo: 'del viñedo', sierra: 'de la sierra', salinas: 'de las salinas', dehesa: 'de la dehesa', playa: 'de la playa', embarcadero: 'de la isla', toldos: 'de Valdetoldos', almendral: 'del almendral', termas: 'de las termas', mina: 'de la mina' };
export const MAS_CON_TALENTO = 1.5;
/** Lo hecho en el día: [una, varias]. */
export const CUENTAS = {
  regar: ['planta regada', 'plantas regadas'], recoger: ['planta recogida', 'plantas recogidas'], plantar: ['semilla plantada', 'semillas plantadas'], comida: ['ración de pienso', 'raciones de pienso'], mimar: ['mimo', 'mimos'], producto: ['producto de la granja', 'productos de la granja'],
  madera: ['de madera', 'de madera'], piedra: ['de piedra', 'de piedra'], arcilla: ['de arcilla', 'de arcilla'], hierro: ['de hierro', 'de hierro'], cuarzo: ['de cuarzo', 'de cuarzo'], pieza: ['pieza colocada', 'piezas colocadas'], campo: ['cosa del campo', 'cosas del campo'], venta: ['venta', 'ventas'], monedas: ['moneda', 'monedas'],
};
/** Por dónde andan en su tiempo libre: x, y, hacia dónde miran. */
export const PASEOS = [[22.2, 25, 'arriba'], [26.4, 25.2, 'arriba'], [20.4, 19.3, 'abajo'], [28.6, 25.9, 'abajo'], [36.6, 32.2, 'derecha'], [17.8, 20.6, 'arriba'], [11, 18.6, 'abajo'], [25.4, 30, 'abajo'], [30.4, 20.4, 'izquierda'], [15.6, 24.2, 'izquierda']];
export const FRASES = {
  libre: ['Hoy no hago nada. Se me está dando muy bien.', 'He dado dos vueltas a la plaza y he saludado tres veces a la misma paloma.', '¿Trabajar? Llámame cuando la fuente se ponga a barrer.'],
  conmigo: ['Tú delante, que yo me pierdo con mucho estilo.', 'Vamos donde quieras. Pero si hay cuesta, protesto.', 'Si te paras, me paro. Si corres, ya veremos.'],
  huerta: ['Les hablo a las zanahorias. Ellas crecen y yo me desahogo.', 'Todo regado. O casi. O estoy en ello.', 'Hay un caracol que me mira como si la huerta fuera suya.'],
  animales: ['Una gallina me ha elegido. No sé para qué.', 'He peinado a una oveja y ahora me siento peor por mi pelo.', 'Aquí huele a granja. Creo que ya soy yo.'],
  madera: ['¡Árbol va! Siempre he querido decirlo.', 'No te preocupes, vuelven a crecer. Los árboles. Mis brazos, ya veremos.', 'Tengo serrín en sitios que no sabía que tenía.'],
  piedra: ['Le he puesto nombre a esta roca. Ahora me da pena.', 'Pico, pico y vuelvo a picar. Es casi una canción.', 'Una piedra más y me hago un collar. Pesado.'],
  construir: ['Según el plano, esto es una pared. Según yo, también.', 'Mido dos veces, corto una y luego me invento el resto.', 'Si queda torcido, lo llamamos carácter.'],
  campo: ['Solo recojo lo que no me mira.', 'He encontrado algo rico y algo que prefiero no describir.', 'El campo está lleno de cosas gratis. Alguien debería avisar.'],
  negocio: ['El cliente siempre tiene razón. Menos el de las once.', 'He vendido algo que no sabía que vendíamos. Todo bien.', 'Sonrío tanto que ya me sale solo.'],
};
