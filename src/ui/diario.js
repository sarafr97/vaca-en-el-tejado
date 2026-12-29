// Diario: misiones, vecinos y colección.
import { VECINOS, TRATO } from '../datos/vecinos.js';
import { MISIONES } from '../datos/misiones.js';
import { CULTIVOS } from '../datos/cultivos.js';
import { SILVESTRE, PECES } from '../datos/silvestre.js';
import { PRODUCTOS_GRANJA, COSAS_LANA } from '../datos/animales.js';
import { MATERIALES } from '../datos/construir.js';
import { RECETAS } from '../datos/recetas.js';
import { ESTACIONES } from '../datos/estaciones.js';
import { DULCES, FIESTAS } from '../datos/fiestas.js';
import { BOLLOS, OBRAS_PUEBLO } from '../datos/pueblo.js';
import { aMano, juego, levantada, llegado } from '../nucleo/estado.js';
import * as A from '../nucleo/amistad.js';
import { RAREZAS, SUCESOS } from '../datos/sucesos.js';
import { hojaSucesos } from './sucesos.js';
import { hojaHuerta } from './especiales.js';
import { avisar } from '../nucleo/eventos.js';
import { el } from '../nucleo/util.js';
import { icono } from '../arte/alimentos.js';
import { cara, corazones } from './charla.js';
import { conPestanas } from './tienda.js';
import { hojaAnimales } from './animales.js';
import { abrirVentana } from './ventana.js';

const SUCESO = { obraTren: 'Obras del tren', viajarTren: 'Viajes en tren', estacionTren: 'Estaciones visitadas', terma: 'Baños en las termas', bancal: 'Bancales puestos', corral: 'Casas de animales', comercio: 'Compras en Valdetoldos', consejo: 'Consejos dados', encargo: 'Encargos entregados', segundoLocal: 'Locales comprados', leer: 'Libros leídos', saludar: 'Vecinos saludados', recolectar: 'Cosas recogidas', pescar: 'Peces pescados', cocinar: 'Platos cocinados', recoger: 'Cosechas', atender: 'Clientes atendidos', adoptar: 'Mascotas adoptadas', construir: 'Construcciones', producto: 'Productos recogidos', mimar: 'Mimos dados', tejer: 'Cosas tejidas', madera: 'Madera talada', casa: 'Casas terminadas', habitacion: 'Habitaciones nuevas', planta: 'Plantas de arriba', banar: 'Baños', gente: 'Personas en tu familia', tarea: 'Tareas repartidas', pintar: 'Piezas pintadas', obraPueblo: 'Obras terminadas', playa: 'Cosas de la playa', bosque: 'Cosas del bosque hondo', faro: 'Faro encendido', alfombra: 'Alfombras hechas', fuegos: 'Fuegos lanzados', uvas: 'Uvas pisadas', arbol: 'Adornos colgados', muneco: 'Muñecos de nieve', foto: 'Fotos hechas', fotoanimal: 'Animales en fotos', foto_jacinta: 'Fotos de Jacinta', foto_buho: 'Fotos del búho', foto_grupo: 'Fotos de grupo', hibrido: 'Híbridos descubiertos', gigante: 'Gigantes recogidas', raro: 'De colores raros', mutacion: 'Mutaciones', moler: 'Harina molida', pescarlago: 'Peces del lago', cometa: 'Cometas voladas', aceite: 'Aceite prensado', estatuas: 'Estatuas resueltas', mosaico: 'Teselas colocadas', remar: 'Viajes en barca', petanca: 'Partidas ganadas', columpio: 'Columpios', acampar: 'Noches de acampada', molino: 'Cosas del prado', puente: 'Cosas del lago', olivar: 'Cosas del olivar', embarcadero: 'Cosas de la isla', elaborar: 'Piezas del banco de trabajo', vinedo: 'Cosas del viñedo', sierra: 'Cosas de la sierra', salinas: 'Cosas de las salinas', dehesa: 'Cosas de la dehesa', marmol: 'Mármol', pizarra: 'Pizarra', arena: 'Arena', cana: 'Cañas', corcho: 'Corcho' };
export function abrirDiario(mundo, inicial = 0) {
  const donde = id => { const o = mundo.vecinos.lista.find(o => o.id === id); return mundo.vecinos.destino(o).hace; };
  const misiones = () => {
    const p = juego.partida, act = A.activas(), hechas = Object.keys(MISIONES).filter(id => A.estadoDe(id)?.e === 'hecha');
    return [act.length ? act.map(id => { const m = MISIONES[id], sigue = p.seguir === id; return el('article', { class: 'mision' + (m.historia ? ' historia' : '') }, m.quien ? cara(m.quien, 58) : icono('margarita', 58), el('div', {}, el('h3', {}, m.titulo), el('p', {}, m.texto),
      A.progreso(id).map(([k, n, t]) => el('div', { class: 'medida' }, el('span', {}, SUCESO[k] || A.nombreDe(k)), el('i', {}, el('b', { style: { width: `${n / t * 100}%` } })), el('span', {}, `${n}/${t}`))), A.lista(id) && m.quien && el('p', { class: 'listo' }, `Ya está. Habla con ${VECINOS[m.quien].nombre}.`)),
      el('button', { class: 'boton interruptor', 'aria-pressed': String(sigue), onclick: () => { p.seguir = sigue ? null : id; avisar('misiones'); h.pintar(); } }, sigue ? 'Siguiendo' : 'Seguir')); }) : el('p', { class: 'vacio' }, 'No tienes misiones ahora mismo. Habla con quien lleve una señal amarilla encima de la cabeza, o mira el tablón de la plaza.'),
    hechas.length && el('p', { class: 'nota' }, `Cumplidas (${hechas.length} de ${Object.keys(MISIONES).length}): ${hechas.map(id => MISIONES[id].titulo).join(', ')}.`)].flat();
  };
  const vecinos = () => Object.entries(VECINOS).filter(([id]) => llegado(id)).map(([id, V]) => { const v = juego.partida.vecinos[id], n = A.corazones(id); return el('article', { class: 'mision' }, v.visto ? cara(id, 72) : el('span', { class: 'incognita' }, '?'), el('div', {}, el('h3', {}, v.visto ? V.nombre : 'Por conocer', v.visto && corazones(id)), v.visto ? [el('p', {}, `${V.oficio}. ${V.caracter}`), el('p', {}, `Ahora ${donde(id)}. Le gusta: ${V.gusta.toLowerCase()}.`), el('p', { class: 'nota' }, `${TRATO[n]}. ${A.puedeRegalar(id) ? 'Hoy aún puedes hacerle un regalo.' : 'Ya le has regalado algo hoy.'}`)] : el('p', {}, `Ahora ${donde(id)}.`))); });
  const cuando = c => (c.estaciones ? c.estaciones.length === 4 ? 'Todo el año' : c.estaciones.map(e => ESTACIONES.find(x => x.id === e).nombre).join(', ') : '');
  const album = () => { const c = juego.partida.coleccion, grupo = (t, o, pista) => { const ks = Object.keys(o), n = ks.filter(k => c[k]).length; return el('section', {}, el('h3', {}, `${t}: ${n} de ${ks.length}`), el('div', { class: 'rejilla' }, ks.map(k => { const d = icono(RECETAS[k] ? `plato:${k}` : k, 58); if (!c[k]) d.classList.add('sombra'); return el('div', { class: 'celda' }, d, el('span', {}, c[k] ? o[k].nombre : '¿?'), el('small', {}, pista(o[k], c[k]))); }))); };
    return [grupo('Huerta', Object.fromEntries(Object.entries(CULTIVOS).filter(([, c]) => !c.rara)), cuando), grupo('Campo', SILVESTRE, (o, v) => (o.obra && !aMano(o.obra) ? `Pista: ${OBRAS_PUEBLO[o.obra].nombre.toLowerCase()}` : o === SILVESTRE.nenufar ? 'En el lago, desde la barca' : cuando(o))), grupo('Peces', PECES, (p, v) => (v > 1 ? `${v} cm` : ({ mar: 'En el mar. ', cueva: 'En la cueva. ', lago: 'En el lago. ', isla: 'En la isla. ' }[p.lugar] || '') + cuando(p) + (p.horas === 'noche' ? ', de noche' : p.horas === 'dia' ? ', de día' : ''))), grupo('Granja y telar', { ...PRODUCTOS_GRANJA, ...COSAS_LANA }, (o, v) => (v ? '' : o.nombre in { 'Bufanda de lana': 1, 'Calcetines gordos': 1 } ? 'Del telar' : 'De la granja')), grupo('Materiales', MATERIALES, o => o.donde), grupo('De la panadería', BOLLOS, () => ''), grupo('De las fiestas', DULCES, o => FIESTAS[o.de].nombre), grupo('Cosas raras', RAREZAS, (o, v) => (v ? SUCESOS[o.de].nombre : 'De un suceso')), grupo('Platos', RECETAS, (r, v) => (v ? '' : r.de && !juego.partida.sabidas.includes(Object.keys(RECETAS).find(k => RECETAS[k] === r)) ? `La sabe ${VECINOS[r.de].nombre}` : 'Sin cocinar'))]; };
  const h = conPestanas([['Misiones', misiones], ['Vecinos', vecinos], ['Animales', () => hojaAnimales(mundo, () => cerrar())], ['Sucesos', () => hojaSucesos(() => h.pintar())], ['Huerta rara', () => hojaHuerta(() => h.pintar())], ['Colección', album]], inicial);
  const cerrar = abrirVentana({ titulo: 'Diario', clase: 'puesto diario', contenido: el('div', { class: 'cuerpo-tienda' }, h.cab, h.cuerpo) });
}
