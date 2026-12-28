// La radio del pueblo y las rebajas: todo sale de lo que de verdad ha pasado en la partida.
import { CULTIVOS, DESPENSA } from '../datos/cultivos.js';
import { BOLLOS } from '../datos/pueblo.js';
import { OBRAS_PUEBLO } from '../datos/pueblo.js';
import { SUCESOS } from '../datos/sucesos.js';
import { VECINOS } from '../datos/vecinos.js';
import { TIEMPO } from '../datos/estaciones.js';
import { juego, fecha, levantada, vecinosAqui } from './estado.js';
import { tiempoHoy } from './clima.js';
import { diaEspecial, faltan } from './fiestas.js';
import { sucesoHoy, vistos } from './sucesos.js';
import { ficha } from './inventario.js';
import { loMasRaro, nombrePieza } from './especiales.js';
import { azarCon, elegir } from './util.js';

// ---------- Rebajas: cuando sobra mercancía, se vende más barata ----------
const REBAJA = 0.4;
/** Lo que sobra hoy en una tienda: conjunto de ids. */
export function sobra(tienda) {
  const p = juego.partida, r = azarCon(p.dia * 193 + { puesto: 1, panaderia: 2, vivero: 3 }[tienda] * 7717), est = fecha().estacion.id; for (let i = 0; i < 3; i++) r(); if (r() > { puesto: 0.55, panaderia: 0.7, vivero: 0.5 }[tienda]) return [];
  const semillas = Object.keys(CULTIVOS).filter(k => !CULTIVOS[k].rara && CULTIVOS[k].estaciones.includes(est)).map(k => `s_${k}`); return tienda === 'puesto' ? [elegir(semillas, r), elegir(Object.keys(DESPENSA).filter(k => k !== 'pienso'), r)] : [elegir(tienda === 'panaderia' ? Object.keys(BOLLOS) : semillas, r)];
}
/** Precio de algo hoy, con la rebaja si sobra. */
export const conRebaja = (tienda, id, precio) => (sobra(tienda).includes(id) ? Math.max(1, Math.round(precio * (1 - REBAJA))) : precio);

// ---------- Noticias ----------
const DICE = { sol: 'Sol todo el día, así que pónganse algo en la cabeza', nublado: 'Nubes sueltas, sin intención de llover', lluvia: 'Lluvia', nieve: 'Nieve' };
const parte = t => (t ? (t.que === 'nublado' ? DICE.nublado : `${DICE[t.que]} desde las ${Math.floor(t.desde)} hasta las ${Math.floor(t.hasta)}`) : DICE.sol);
function manana() { const f = fecha(), d = f.diaEstacion % 7 + 1; if (d === 1) return null; const l = TIEMPO[f.estacion.id], q = l[(f.anio - 1) % l.length].find(x => x[0] === d); return q ? { que: q[1], desde: q[2], hasta: q[3] } : null; }
const CHISTES = ['Se ha perdido un calcetín en la plaza. Su pareja está desolada y ofrece recompensa.', 'Un oyente pregunta si el río va siempre hacia el mismo lado. Hemos ido a mirar: sí.', 'El concurso de estarse quieto lo ha vuelto a ganar el roble de la plaza.', 'Alguien ha escrito «hola» en la arena. El mar ha contestado borrándolo. Se investiga.', 'La fuente ha recogido hoy once deseos. Ocho eran el mismo. No diremos cuál, pero lleva queso.', 'Aviso a quien silba por las mañanas: desafina, pero siga.', 'Los gatos del pueblo han celebrado su reunión semanal. No ha trascendido nada. Había sardinas.'];
/** Páginas del programa de hoy. */
export function programa() {
  const p = juego.partida, f = fecha(), r = azarCon(p.dia * 41 + Math.floor(p.minuto / 240)), l = [], s = sucesoHoy(), h = p.minuto / 60, quien = VECINOS[elegir(vecinosAqui(), r)].nombre;
  l.push(`${h < 12 ? 'Buenos días' : h < 20.5 ? 'Buenas tardes' : 'Buenas noches'}, ${p.pueblo}. Es ${f.semana.toLowerCase()}, día ${f.diaEstacion} de ${f.estacion.nombre.toLowerCase()}, y esta es la única radio que se oye aquí.`);
  if (s) l.push(`Última hora: ${s.id === 'patocasa' ? 'nos dicen que hay un pato instalado en casa ajena' : SUCESOS[s.id].pista.toLowerCase().replace('¡', '').replace('!', '').replace(' tu casa', ' una casa del pueblo').replace(' y te busca', ' y busca a alguien')}. Mantengan la calma y miren por la ventana.`);
  else if (p.sucesos.meteoritos.length) l.push('Siguen apareciendo piedras del cielo por el pueblo. Están tibias. Se pueden tocar. Nadie ha dicho que se deba.'); else if (p.sucesos.oveja) l.push('Continúa la búsqueda de una oveja vista por última vez a ocho metros de altura.');
  l.push(`El tiempo. Hoy: ${parte(tiempoHoy()).toLowerCase()}. Mañana: ${parte(manana()) === parte(tiempoHoy()) ? 'más de lo mismo' : parte(manana()).toLowerCase()}.`);
  const o = [['puesto', 'el puesto'], ...(levantada('panaderia') ? [['panaderia', 'la panadería']] : []), ...(levantada('vivero') ? [['vivero', 'el vivero']] : [])].flatMap(([t, n]) => sobra(t).map(id => `${ficha(id).nombre.toLowerCase()} en ${n}`)); if (o.length) l.push(`Rebajas por exceso de mercancía: ${o.join(', ')}. Un cuarenta por ciento menos, solo hoy.`);
  const nueva = Object.entries(p.crece.hechas).find(([, d]) => p.dia - d < 3), falta = faltan(f.indice), pueblo = [nueva && `Obra terminada: ${OBRAS_PUEBLO[nueva[0]].nombre.toLowerCase()}. Dicen que ha quedado mejor que en el plano.`, ...(p.comercios.nuevas || []).filter(t => !t.startsWith('Lía')).map(t => `Comercio local: ${t}.`), diaEspecial() ? `Hoy es ${diaEspecial().toLowerCase()}. Nos vemos allí.` : falta > 0 && falta < 5 && `Quedan ${falta} ${falta === 1 ? 'día' : 'días'} para la fiesta de la estación. Vayan eligiendo sombrero.`, p.negocio.tipo && p.negocio.clientes > 0 && `El local de la plaza ha atendido ya a ${p.negocio.clientes} clientes. Uno de ellos repite mucho y es de esta emisora.`, p.granja.animales.length > 2 && `La granja va por ${p.granja.animales.length} animales. Ellos dicen que son más.`, loMasRaro() && `Atención, huertas: nos hablan de ${nombrePieza(loMasRaro()).toLowerCase()} al oeste de la plaza. Se ruega no pedirle autógrafos.`, vistos().length > 2 && `En este pueblo se han visto ya ${vistos().length} cosas inexplicables. Esta redacción explica cero.`].filter(Boolean); if (pueblo.length) l.push(elegir(pueblo, r));
  l.push(elegir(CHISTES, r)); l.push(`${quien} dedica la canción de hoy «a quien la esté escuchando». Es decir, a ti. Les dejamos con la música.`); return l;
}
