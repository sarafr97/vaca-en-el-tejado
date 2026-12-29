// Lo que el pueblo puede levantar con lo que se recolecta. Se aporta poco a poco y no caduca nunca.
import { OBRAS_TREN } from './tren.js';
//   usa: materiales; antes: obras que tienen que estar terminadas; sitio: [x, y] del cartel, en casillas;
//   'monedas' en usa es dinero;
//   mira: [x, y] de lo que se enseña al terminar; da: qué cambia; llegan: quién se muda a la mañana siguiente.
export const OBRAS_PUEBLO = {
  playa: { nombre: 'Camino a la playa', texto: 'Arreglar el camino del sur, con un arco, faroles y una pasarela hasta la arena.', da: 'Un paseo iluminado hasta el mar, y la playa se añade a «Ir a», en el mapa. San Juan se celebra en la arena.', usa: { madera: 12, piedra: 8 }, sitio: [26.4, 43.1], mira: [24, 45], zona: true },
  geranios: { nombre: 'Casa de los geranios', texto: 'Una casa pequeña, de camino al refugio, para quien quiera quedarse.', da: 'Se muda Iker, un marinero que busca tierra firme.', usa: { madera: 18, arcilla: 12, piedra: 8, cuarzo: 2 }, sitio: [19, 31.2], mira: [19, 30], llegan: ['iker'] },
  bosque: { nombre: 'Camino del bosque hondo', texto: 'Allanar el camino del bosque y levantar un arco de ramas con faroles.', da: 'El bosque hondo queda a un paso: por el camino se anda más deprisa y se añade a «Ir a», en el mapa.', usa: { madera: 16, piedra: 14, hierro: 2 }, sitio: [58.2, 21.9], mira: [60, 23], zona: true },
  panaderia: { nombre: 'Panadería', texto: 'Un horno de piedra y un mostrador, entre la Casa del Pueblo y el río.', da: 'Se muda Carmela y abre una tienda de pan y dulces.', usa: { madera: 20, piedra: 18, arcilla: 16, hierro: 3 }, antes: ['geranios'], sitio: [38.9, 18.8], mira: [38.9, 17.7], llegan: ['carmela'] },
  cueva: { nombre: 'Entrada de la cueva', texto: 'Retirar las piedras de la entrada y sujetar el techo con vigas.', da: 'Se abre la cueva de cristal: amatistas, fósiles y un lago escondido.', usa: { madera: 22, hierro: 4 }, sitio: [73.7, 6.3], mira: [72, 5], zona: true },
  vivero: { nombre: 'Vivero', texto: 'Un invernadero al otro lado del puente, con sitio para mil macetas.', da: 'Se mudan Salma y su hija Nadia. Venden plantas y semillas de cualquier estación.', usa: { madera: 24, arcilla: 14, cuarzo: 6, hierro: 3 }, antes: ['panaderia'], sitio: [51, 17.8], mira: [51, 17], llegan: ['salma', 'nadia'] },
  empedrar: { nombre: 'Caminos empedrados', texto: 'Cubrir de piedra todos los caminos del pueblo.', da: 'Los caminos quedan preciosos y por ellos se anda más deprisa.', usa: { piedra: 34, arcilla: 12 }, antes: ['geranios'], mira: [24, 28] },
  faro: { nombre: 'El faro', texto: 'Reparar el faro viejo de la playa y volver a encenderlo.', da: 'Su luz se ve desde todo el pueblo, y de noche atrae peces raros.', usa: { piedra: 30, hierro: 8, cuarzo: 6, amatista: 5 }, antes: ['playa', 'cueva'], sitio: [35.4, 55.6], mira: [38, 56] },
  // Más allá del pueblo (datos/zonas.js)
  molino: { nombre: 'Camino del molino', texto: 'Arreglar el camino del norte y poner en pie el molino viejo del prado.', da: 'El molino vuelve a girar y se muda Fermín, el molinero. Además, por el camino se anda más deprisa y el prado se añade a «Ir a», en el mapa.', usa: { madera: 18, piedra: 14, hierro: 2, monedas: 200 }, sitio: [31.2, 2.6], mira: [15, -14.6], zona: true, llegan: ['fermin'] },
  puente: { nombre: 'Puente de piedra', texto: 'Tender un puente sobre el río, al final del prado del molino.', da: 'Se cruza el río por el norte, y en el lago hay un muelle con su barca. Se añade a «Ir a», en el mapa.', usa: { piedra: 28, arcilla: 10, hierro: 3, monedas: 300 }, antes: ['molino'], sitio: [37.4, -10.2], mira: [44, -12], zona: true },
  olivar: { nombre: 'Camino de las ruinas', texto: 'Arreglar el camino al oeste de tu casa y levantar un arco con columnas.', da: 'Las ruinas quedan más cerca: por el camino se anda más deprisa y se añade a «Ir a», en el mapa.', usa: { madera: 14, piedra: 20, monedas: 200 }, sitio: [1.6, 16.6], mira: [-3, 18], zona: true },
  embarcadero: { nombre: 'Embarcadero', texto: 'Un muelle en la playa, otro en la isla y una barca de remos entre los dos.', da: 'Ya se puede remar hasta la isla: palmeras, cabras, corales y alguna perla.', usa: { madera: 30, hierro: 4, monedas: 300 }, antes: ['playa'], sitio: [10, 53], mira: [8, 57], zona: true },
  vinedo: { nombre: 'Camino del viñedo', texto: 'Arreglar el camino que sale de la playa hacia el oeste, con su arco y sus faroles.', da: 'El viñedo queda más cerca: por el camino se anda más deprisa y se añade a «Ir a», en el mapa.', usa: { madera: 24, piedra: 16, monedas: 250 }, antes: ['playa'], sitio: [3.6, 47.4], mira: [-5, 46], zona: true },
  sierra: { nombre: 'Camino de la sierra', texto: 'Arreglar la subida, al este del bosque hondo, y poner un arco con faroles.', da: 'Se llega antes a la sierra: por el camino se anda más deprisa y se añade a «Ir a», en el mapa.', usa: { madera: 28, piedra: 24, hierro: 6, monedas: 350 }, antes: ['bosque'], sitio: [79.6, 23.4], mira: [87, 23], zona: true },
  salinas: { nombre: 'Bajada a las salinas', texto: 'Arreglar la bajada desde el bosque hondo hasta la costa, con su arco y sus faroles.', da: 'Se llega antes a las salinas: por el camino se anda más deprisa y se añade a «Ir a», en el mapa.', usa: { madera: 30, piedra: 20, monedas: 300 }, antes: ['bosque'], sitio: [77.9, 41.6], mira: [76, 46.6], zona: true },
  dehesa: { nombre: 'Camino de la dehesa', texto: 'Arreglar el camino que sale del lago hacia el este y levantar un arco con faroles.', da: 'La dehesa queda más cerca: por el camino se anda más deprisa y se añade a «Ir a», en el mapa.', usa: { madera: 30, piedra: 28, arcilla: 12, monedas: 400 }, antes: ['puente'], sitio: [76.2, -11], mira: [87, -10], zona: true },
  // Mejoras: no abren zonas, pero hacen la vida más agradable
  parque: { nombre: 'Parque infantil', texto: 'Columpio, tobogán, balancín y arenero, al lado de la entrada del pueblo.', da: 'Ya puedes columpiarte. Teo ha pedido turno para los próximos ocho años.', usa: { madera: 20, hierro: 4, monedas: 250 }, sitio: [28.2, 41.4], mira: [33, 41.6] },
  farolas: { nombre: 'Farolas en los caminos', texto: 'Llevar la luz del pueblo hasta los caminos de fuera.', da: 'Los caminos hacia el molino, el lago y las ruinas quedan iluminados de noche.', usa: { hierro: 6, cuarzo: 6, monedas: 200 }, mira: [30, 9] },
  fuentes: { nombre: 'Fuentes de azulejos', texto: 'Dos fuentes para beber: una en el camino de la entrada y otra al cruzar el puente.', da: 'Bebe un trago y andarás más deprisa un buen rato.', usa: { piedra: 14, arcilla: 12, monedas: 200 }, mira: [26, 33] },
  petanca: { nombre: 'Campo de petanca', texto: 'Una pista de arena en el prado del molino, con su marcador y sus bolas.', da: 'Juega a la petanca con quien ande por allí. Si ganas, hay premio.', usa: { madera: 10, piedra: 10, monedas: 150 }, antes: ['molino'], sitio: [30.4, -5], mira: [34.4, -4.6] },
  // El tren, que se construye en su taller (datos/tren.js)
  ...OBRAS_TREN,
};
/** Cuánto más deprisa se anda por los caminos empedrados. */
export const PRISA_EMPEDRADO = 1.22;
export const FARO = { x: 38, y: 56.4 }, CUEVA = { x: 72, y: 4.6 };

// Lo que vende Carmela. También se puede regalar o servir en tu local.
export const BOLLOS = {
  pan: { nombre: 'Pan de pueblo', precio: 14, venta: 10 }, cruasan: { nombre: 'Cruasán', precio: 18, venta: 13 }, ensaimada: { nombre: 'Ensaimada', precio: 22, venta: 16 }, empanadilla: { nombre: 'Empanadilla', precio: 26, venta: 19 },
};
// Lo que vende Salma, además de semillas de todo el año
export const PLANTAS_VIVERO = [['limonero', 70], ['helecho', 45], ['planta', 18], ['jarron', 22]];
export const RECARGO_VIVERO = 1.5; // las semillas de otra estación salen más caras

// Botellas que trae el mar de vez en cuando
export const BOTELLAS = [
  'Un papel enrollado: «Si lees esto, el mar funciona. Hola».', 'Una receta de sopa con la mitad de las palabras borradas. La otra mitad dice «mucho ajo».', 'Un mapa del tesoro. La equis está justo donde estás tú.', '«Se busca gaviota. Responde al nombre de Pilar. Tiene mis llaves».',
  'Una carta de amor sin nombre. Termina con «y si no eres tú, guárdala igualmente».', 'Una lista de la compra: pan, cuerda, valor.', '«Aquí hace sol. ¿Y ahí?». No hay remite.',
];
