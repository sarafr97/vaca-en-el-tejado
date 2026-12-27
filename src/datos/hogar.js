// La vida en casa: la placa de la puerta, cuánto para en casa cada persona y qué le gusta hacer allí.
export const MAX_NOMBRE_CASA = 22;
/** Placa de la puerta: [fondo, letras]. */
export const COLORES_PLACA = [['#fff6e6', '#a5503f'], ['#c99b72', '#fff8ea'], ['#a9d6bd', '#2f5a4c'], ['#8fc1dd', '#2e4a63'], ['#f4a89a', '#6b2f35'], ['#ffdf98', '#7a4a30'], ['#c9b2e0', '#4b3566'], ['#5d5568', '#ffe9c4']];
export const DIBUJOS_PLACA = { corazon: 'Corazón', flor: 'Flor', sol: 'Sol', luna: 'Luna', gato: 'Gato', pez: 'Pez', hoja: 'Hoja', estrella: 'Estrella' };
export const PLACA_INICIAL = { nombre: '', color: 0, dibujo: 'corazon' };
/** casa: horas en las que está en casa si no tiene trabajo. De noche van siempre. */
export const RUTINAS = {
  casera: { nombre: 'Muy de casa', texto: 'Sale un rato a mediodía y vuelve', casa: [[0, 11], [13, 24]] },
  mixta: { nombre: 'Un poco de todo', texto: 'Mañanas de paseo, siestas y tardes en casa', casa: [[0, 9.5], [13.5, 17], [19.5, 24]] },
  calle: { nombre: 'Siempre por ahí', texto: 'Solo va a casa a dormir', casa: [[0, 8.5], [21, 24]] },
};
export const SUENO = [23, 7.4]; // se acuestan y se levantan
/**
 * Lo que más hace cada persona en casa. usa: muebles con los que lo hace, el primero mejor; sentada: si puede, se sienta; falta: lo que se echa de menos.
 * hace: cómo se cuenta. senal: lo que flota encima.
 */
export const AFICIONES = {
  leer: { nombre: 'Leer', hace: 'leyendo', usa: ['estanteria', 'escritorio'], sentada: true, falta: 'una estantería', senal: 'libro', frases: ['Voy por el capítulo doce. El asesino es el gato, ya verás.', 'Leo dos páginas y miro por la ventana tres. Es mi ritmo.'] },
  cocinar: { nombre: 'Cocinar', hace: 'cocinando', usa: ['fogones', 'encimera', 'caldero'], falta: 'una cocina', senal: 'olla', frases: ['Es una receta de mi abuela. Ella tampoco sabía qué llevaba.', 'Si huele a quemado, es a propósito.'] },
  plantas: { nombre: 'Cuidar plantas', hace: 'cuidando las plantas', usa: ['planta', 'jarron', 'limonero', 'helecho', 'macetahibrida', 'arbolito'], falta: 'una planta', senal: 'hojita', frases: ['A esta le he puesto nombre. No te lo digo, que se le sube.', 'Riego poco y hablo mucho.'] },
  musica: { nombre: 'Escuchar música', hace: 'con la música puesta', usa: ['piano', 'radio'], falta: 'una radio o un piano', senal: 'nota', frases: ['Me sé la mitad de la canción. La otra mitad la invento.', 'Los vecinos no se han quejado. Aún.'] },
  siesta: { nombre: 'Echar la siesta', hace: 'echando la siesta', usa: ['cama', 'tumbona', 'sofa', 'butaca'], falta: 'una cama', senal: 'zeta', frases: ['No dormía. Descansaba los ojos con mucha intensidad.'] },
  bailar: { nombre: 'Bailar', hace: 'bailando', usa: ['alfombra', 'alfombrin', 'alfombralana'], falta: 'una alfombra', senal: 'nota', frases: ['¡Un, dos, tres! O cuatro. No llevo la cuenta.', 'Bailo como si no me vieras. Así que no mires.'] },
};
export const DE_TALENTO = { huerta: 'plantas', cocina: 'cocinar', comercio: 'musica', artesania: 'leer' };
export const ASIENTOS = ['butaca', 'sofa', 'sillonfresa', 'puf', 'silla'];
export const EN_CASA = {
  sentar: { hace: 'descansando', frases: ['Pasa, pasa. Tú como en tu casa, pero esta es la mía.', 'Estoy pensando en levantarme. De momento, solo pensando.'] },
  estar: { hace: 'en casa', frases: ['¡Has venido! Iba a barrer, pero ya no.', 'Aquí se está de maravilla.'] },
  puerta: { hace: 'tomando el aire en la puerta', frases: ['Aquí fuera, viendo pasar el pueblo. Hoy va despacio.', 'Si te vas, avisa. Si te quedas, también.'] },
  dormir: { hace: 'durmiendo', senal: 'zeta', frases: ['Zzz... cinco minutos más... zzz...', 'Zzz... la cabra no... la cabra otra vez no...'] },
};
