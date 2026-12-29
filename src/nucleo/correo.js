// El buzón: quién escribe, cuándo llega y qué trae cada carta.
import { CARTAS } from '../datos/correo.js';
import { juego, llegado } from './estado.js';
import { corazones } from './amistad.js';
import { dar } from './inventario.js';
import { avisar } from './eventos.js';
import { elegir } from './util.js';

const C = () => juego.partida.correo;
/** Cartas que ya han llegado y siguen sin abrir. */
export const porAbrir = () => C().cola.filter(q => q.dia <= juego.partida.dia);
/** Manda una carta. tarda: días que tarda en llegar (0: ya está en el buzón). */
export function enviar(k, tarda = 0) { const c = C(); if (c.cola.length > 11 || c.cola.some(q => q.k === k)) return; c.cola.push({ k, dia: juego.partida.dia + tarda }); if (!tarda) avisar('correo'); }
/** La carta que presenta la cámara: llega una vez, desde el segundo día. */
export function regaloCamara() { const c = C(); if (juego.partida.dia < 2 || c.enviadas.camara) return; c.enviadas.camara = 1; enviar('camara'); }
/** Cada mañana: a veces escribe alguien que te tiene cariño. */
export function repartirCorreo() {
  regaloCamara(); const p = juego.partida, c = C(); if (!c.enviadas.radio && p.dia >= 2) { c.enviadas.radio = 1; enviar('radio'); }
  else if (Math.random() < 0.4) { const l = Object.entries(CARTAS).filter(([k, q]) => q.corazones && !c.enviadas[k] && llegado(q.de) && p.vecinos[q.de].visto && corazones(q.de) >= q.corazones); if (l.length) { const [k] = elegir(l); c.enviadas[k] = 1; enviar(k); } }
  cartaCruces(); cartaMapa(); cartaCasas(); cartaComarca(); cartaToldos(); cartaTren(); if (porAbrir().length) avisar('correo');
}
/** La mesa de cruces se presenta por carta, una vez, desde el segundo día. */
export function cartaCruces() { const c = C(); if (juego.partida.dia < 2 || c.enviadas.cruces) return; c.enviadas.cruces = 1; enviar('cruces'); }
/** El plano ampliado se anuncia por carta, una vez: el segundo día, o al volver con una partida de antes. */
export function cartaMapa() { const c = C(); if (juego.partida.dia < 2 || c.enviadas.mapa) return; c.enviadas.mapa = 1; enviar('mapa'); }
/** Las habitaciones y las dos plantas se anuncian cuando ya se ha leído la carta del plano. */
export function cartaCasas() { const c = C(); if (juego.partida.dia < 2 || c.enviadas.casas || !c.enviadas.mapa || c.cola.some(q => q.k === 'mapa')) return; c.enviadas.casas = 1; enviar('casas'); }
/** Lo mismo con las zonas y los materiales nuevos. */
export function cartaComarca() { const c = C(); if (juego.partida.dia < 2 || c.enviadas.comarca || !c.enviadas.casas || c.cola.some(q => q.k === 'casas')) return; c.enviadas.comarca = 1; enviar('comarca'); }
/** Valdetoldos se anuncia el día que se abre, o al volver con una partida de antes. */
export function cartaToldos() { const c = C(); if (juego.partida.comercios.abre == null || c.enviadas.toldos) return; c.enviadas.toldos = 1; enviar('toldos'); }
/** El tren, el norte y las huertas y corrales en cualquier sitio: un día más tarde que lo demás, o al volver con una partida de antes. */
export function cartaTren() { const c = C(); if (juego.partida.dia < 3 || c.enviadas.tren || !c.enviadas.comarca || c.cola.some(q => q.k === 'comarca')) return; c.enviadas.tren = 1; enviar('tren'); }
/** Abre la primera carta y entrega lo que traiga. */
export function abrirCarta() {
  const q = porAbrir()[0]; if (!q) return null; const c = C(), K = CARTAS[q.k], p = juego.partida; c.cola.splice(c.cola.indexOf(q), 1); for (const [id, n] of Object.entries(K.da || {})) dar(id, n); if (K.mueble) p.baul[K.mueble] = (p.baul[K.mueble] || 0) + 1; p.monedas += K.monedas || 0; avisar('correo'); return K;
}
