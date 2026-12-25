// Cultivos especiales: colores raros, gigantes, híbridos y mutaciones. Las reglas están en nucleo/especiales.js.
// En la mochila, una pieza especial es "clase:cultivo" ("raro:tomate", "giga:calabaza", "oro:patata").
import { CULTIVOS } from './cultivos.js';

/** Los cultivos corrientes: solo ellos cambian de color, crecen de más o mutan. */
export const CORRIENTES = Object.keys(CULTIVOS).filter(k => !CULTIVOS[k].rara);
/** Color raro de cada cultivo. k: su color (el maíz lleva todos los del arcoíris). */
export const RAROS = {
  rabano: { nombre: 'Rábano negro', k: '#54465f' }, zanahoria: { nombre: 'Zanahoria morada', k: '#8a4fae' }, patata: { nombre: 'Patata azul', k: '#5f78cc' },
  fresa: { nombre: 'Fresa blanca', k: '#fff1ea' }, tomate: { nombre: 'Tomate a rayas verdes', k: '#9ccf4a', k2: '#4f8f3c' }, calabacin: { nombre: 'Calabacín amarillo', k: '#f7cf3f' },
  maiz: { nombre: 'Maíz arcoíris', k: '#e8607c', arco: true }, calabaza: { nombre: 'Calabaza celeste', k: '#8fc6dc' }, cebolla: { nombre: 'Cebolla violeta', k: '#a4437f' },
  puerro: { nombre: 'Puerro rosa', k: '#f58fb4' }, espinaca: { nombre: 'Espinaca granate', k: '#a8325a' },
};
export const ARCO = ['#f0605f', '#f7a043', '#f9dc5c', '#7cc46a', '#5fb3df', '#8f78d6'];
/** Mutaciones: rarísimas. de: cómo se añade al nombre; peso: cuánto sale respecto a las demás. */
export const MUTACIONES = {
  cara: { nombre: 'Con cara', de: 'con cara', venta: 350, peso: 5, pista: 'Te mira desde la tierra', texto: 'Tiene ojos, tiene boca y tiene opiniones. No parpadea nunca.' },
  vaca: { nombre: 'Vaca', de: 'vaca', venta: 420, peso: 4, pista: 'A veces, algo sube a un tejado y deja huella', texto: 'Blanca con manchas. Si la aprietas, muge. No la aprietes.' },
  cristal: { nombre: 'De cristal', de: 'de cristal', venta: 520, peso: 3, pista: 'Le sienta bien el frío', texto: 'Se ve el otro lado. Suena a copa fina cuando sopla el viento.' },
  luna: { nombre: 'De luna', de: 'de luna', venta: 600, peso: 3, pista: 'De noche se encuentra sin farol', texto: 'Da una luz suave. Los búhos la respetan.' },
  galaxia: { nombre: 'Con galaxia', de: 'con galaxia', venta: 800, peso: 2, pista: 'Cuando caen cosas del cielo, conviene regar', texto: 'Dentro hay estrellas. Una se ha movido. Seguro.' },
  oro: { nombre: 'De oro', de: 'de oro', venta: 1000, peso: 1.5, pista: 'La que todo el mundo busca y casi nadie ve', texto: 'Oro macizo. O casi. Pesa como si lo fuera.' },
};
/** Kilos que puede pesar cada gigante. */
export const KILOS = { rabano: [18, 46], zanahoria: [22, 60], patata: [30, 85], fresa: [12, 38], tomate: [25, 70], calabacin: [35, 95], maiz: [20, 55], calabaza: [90, 320], cebolla: [24, 66], puerro: [16, 44], espinaca: [10, 30] };
export const PRECIO_RARO = 3, PRECIO_GIGANTE = 8; // veces lo que vale uno corriente
/** Probabilidad, por planta que madura (o por cuadrado de cuatro, cada noche). Con abono y con el talento de la huerta suben. */
export const AZAR = { raro: 0.07, gigante: 0.3, mutacion: 0.004, abeja: 0.12, seguro: 200, conAbono: 3, conTalento: 1.4 };
export const HIBRIDOS = Object.keys(CULTIVOS).filter(k => CULTIVOS[k].padres);
/** Cultivo que sale de cruzar dos, o undefined. */
export const cruce = (a, b) => HIBRIDOS.find(k => { const [x, y] = CULTIVOS[k].padres; return (x === a && y === b) || (x === b && y === a); });
export const TOTAL_ESPECIALES = CORRIENTES.length * 2 + HIBRIDOS.length + Object.keys(MUTACIONES).length;
/** Premios del Diario por número de hallazgos distintos. */
export const HITOS_HUERTA = [{ n: 5, monedas: 150, mueble: 'macetahibrida' }, { n: 15, monedas: 400, mueble: 'sillonfresa' }, { n: 30, monedas: 1200, mueble: 'calabazavaca' }];
/** Lo que se dice al ver que un cruce no funciona. */
export const NO_CASAN = ['Se han mirado, se han saludado y cada una ha seguido con su vida.', 'Ha salido una pasta marrón con mucha personalidad. Como abono, eso sí, es de primera.', 'No se gustan. Nadie tiene la culpa. Queda un abono estupendo.', 'El resultado olía a lunes. Lo hemos convertido en abono.'];
/** Comentarios de los vecinos cuando hay algo raro en la huerta. {c}: lo que es. */
export const FRASES_RARAS = {
  jacinta: ['He visto lo de tu huerta. {c}. Yo no digo nada, pero he pasado tres veces.', '¿Tú qué les das de beber? Que mis geranios preguntan.'], teo: ['¡{c}! ¡Lo he visto! ¿Puedo ser su padrino?', 'He medido lo de tu huerta con pasos. No me caben más pasos.'], bruna: ['Eso de tu huerta necesita un andamio. O un nombre.', '{c}. Y yo toda la mañana pensando que era un tejado.'],
  amadeo: ['{c}. Lo he apuntado en el cuaderno. Luego he comprobado que no lo había soñado.', 'He leído algo sobre lo de tu huerta. No me acuerdo de qué ponía, pero salía un dibujo.'], noor: ['Los conejos llevan un rato mirando hacia tu huerta. Muy callados.', '{c}. Es bonito que salga algo que no se parece a nada.'], iker: ['Vi una medusa así de rara una vez. Pero la tuya se está quieta. Es una ventaja.'],
  carmela: ['Con lo de tu huerta me salen empanadas para todo el pueblo. Tú avisa.'], salma: ['{c}. Llevo toda la vida entre plantas y he tenido que sentarme.', 'Las raras no salen porque sí. Salen donde se riega.'], nadia: ['Necesito una muestra de lo de tu huerta. Pequeña. Bueno, mediana.'], fermin: ['He visto lo de tu huerta. {c}. Ni el viento se atreve a moverlo.'], candela: ['Lo de tu huerta tiene un sonido. Es bajito. Creo que es un do.'],
};
