// Ropa de los vecinos según la estación: solo lo que cambia respecto a su aspecto de siempre (datos/vecinos.js).
import { VECINOS } from '../datos/vecinos.js';
import { fiestaHoy, reunidos } from './fiestas.js';
import { fecha, juego } from './estado.js';

const ROPA = {
  jacinta: { primavera: { sombrero: 'flor' }, verano: { sombrero: 'paja' }, otono: { detalle: 'panuelo', ropa: 'jersey', colorAccesorio: '#d98463' }, invierno: { ropa: 'jersey', sombrero: 'gorro', detalle: 'bufanda', colorAccesorio: '#c9717f' } },
  teo: { verano: { ropa: 'camiseta', sombrero: 'paja', detalle: 'nada' }, otono: { detalle: 'panuelo', colorAccesorio: '#d98463' }, invierno: { sombrero: 'orejitas', detalle: 'bufanda' } },
  bruna: { verano: { ropa: 'camiseta', sombrero: 'paja' }, otono: { sombrero: 'boina', colorAccesorio: '#a9764f' }, invierno: { ropa: 'jersey', sombrero: 'gorro', detalle: 'bufanda' } },
  amadeo: { verano: { ropa: 'camiseta', sombrero: 'paja' }, otono: { colorAccesorio: '#a9764f', colorRopa: '#b98a62' }, invierno: { ropa: 'jersey', detalle: 'bufanda', colorAccesorio: '#5d7fb0' } },
  noor: { primavera: { sombrero: 'flor', detalle: 'nada' }, verano: { sombrero: 'paja', detalle: 'nada' }, otono: { ropa: 'jersey' }, invierno: { ropa: 'jersey', sombrero: 'orejitas' } },
  iker: { primavera: { sombrero: 'nada', ropa: 'chaleco' }, verano: { sombrero: 'nada', ropa: 'camiseta', detalle: 'panuelo' }, invierno: { detalle: 'bufanda' } },
  carmela: { verano: { sombrero: 'lazo', detalle: 'nada' }, otono: { ropa: 'chaleco', colorRopa: '#d98463' }, invierno: { ropa: 'jersey', colorRopa: '#d9534f', sombrero: 'gorro', detalle: 'bufanda', colorAccesorio: '#fbe3c0' } },
  salma: { primavera: { sombrero: 'flor' }, otono: { sombrero: 'boina', detalle: 'panuelo', colorAccesorio: '#c9854f' }, invierno: { ropa: 'jersey', sombrero: 'gorro', detalle: 'poncho', colorAccesorio: '#4f9a8a' } },
  nadia: { verano: { ropa: 'camiseta', detalle: 'gafasol', colorAccesorio: '#ffd766' }, otono: { ropa: 'jersey' }, invierno: { ropa: 'jersey', sombrero: 'gorro' } },
  fermin: { primavera: { sombrero: 'boina', colorAccesorio: '#7fa97c' }, verano: { sombrero: 'paja', ropa: 'camiseta' }, otono: { sombrero: 'boina', colorAccesorio: '#b9674f' }, invierno: { ropa: 'jersey', sombrero: 'gorro', detalle: 'bufanda' } },
  candela: { primavera: { sombrero: 'flor', detalle: 'nada' }, verano: { sombrero: 'paja', detalle: 'nada', ropa: 'vestido' }, otono: { sombrero: 'boina' }, invierno: { ropa: 'jersey', sombrero: 'orejitas' } },
};
/** Lo que se ponen por la tarde en cada fiesta. */
const GALA = {
  primavera: { jacinta: 'coronaflor', teo: 'coronaflor', noor: 'coronaflor', salma: 'coronaflor', nadia: 'coronaflor', candela: 'coronaflor' }, otono: { jacinta: 'coronahojas', teo: 'coronahojas', salma: 'coronahojas', candela: 'coronahojas', fermin: 'coronahojas' },
  invierno: { jacinta: 'navidad', teo: 'reno', bruna: 'navidad', amadeo: 'reno', noor: 'reno', iker: 'navidad', carmela: 'navidad', salma: 'navidad', nadia: 'reno', candela: 'navidad', fermin: 'reno' },
};
/** Fiesta para la que van vestidos ahora: por la tarde y, en Navidad, los dos últimos días enteros. */
export const gala = () => reunidos() || (fiestaHoy() === 'invierno' && fecha().diaEstacion > 5 ? 'invierno' : null);
/** Aspecto de un vecino ahora mismo. */
export function aspectoDe(id) {
  const V = VECINOS[id]; if (!juego.partida) return V.apariencia; const est = fecha().estacion.id, a = { ...V.apariencia, ...ROPA[id]?.[est] }, v = gala(), g = v && GALA[v]?.[id];
  if (g) { a.sombrero = g; if (v === 'invierno') a.colorAccesorio = '#d9534f'; } return a;
}
