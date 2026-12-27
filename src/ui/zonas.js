// Lo que se hace en las zonas de fuera del pueblo: moler, volar cometas, acampar, remar, prensar, las ruinas y la isla.
import { DURA_AGUA, MOSAICO } from '../datos/zonas.js';
import { ACERTIJO, HISTORIAS, RUMBOS, SOLUCION } from '../datos/ruinas.js';
import { VECINOS } from '../datos/vecinos.js';
import { juego, llegado, sesion } from '../nucleo/estado.js';
import { avisar } from '../nucleo/eventos.js';
import { contar } from '../nucleo/amistad.js';
import { cuantos, dar, ficha } from '../nucleo/inventario.js';
import { guardar } from '../nucleo/guardado.js';
import { luzEn } from '../nucleo/reloj.js';
import { suena } from '../nucleo/sonido.js';
import { elegir } from '../nucleo/util.js';
import { COMETAS } from '../mundo/Lugares.js';
import { cara, luego } from './charla.js';
import { jugarPetanca } from './petanca.js';
import { aviso, hablar } from './ventana.js';

const Z = () => juego.partida.zonas, plural = (n, una, varias) => `${n} ${n === 1 ? una : varias}`;
/** Baja el telón, hace algo a oscuras y lo sube. */
function telon(texto, hacer, luegoHacer) {
  const t = document.getElementById('telon'); sesion.ventanas++; t.textContent = texto; t.classList.add('ver');
  setTimeout(() => { hacer(); guardar(); }, 700); setTimeout(() => { t.classList.remove('ver'); sesion.ventanas--; setTimeout(() => { t.textContent = ''; }, 600); luegoHacer?.(); }, 1700);
}
/** Convierte una cosa del campo en otra de la despensa: tantos de la primera por cada una de la segunda. */
function taller({ nombre, de, a, cada, falta, listo, pregunta, sonido, cuenta }) {
  const hay = cuantos(de), max = Math.floor(hay / cada), hacer = n => { dar(de, -n * cada); dar(a, n); for (let i = 0; i < 4; i++) setTimeout(() => suena(sonido), i * 260); setTimeout(() => suena('recoger'), 1050); aviso(listo(n)); contar(cuenta, n); guardar(); };
  if (!max) { hablar({ nombre, paginas: [falta(hay)] }); return; }
  hablar({ nombre, paginas: [pregunta(hay, max)], opciones: [{ texto: max > 1 ? `Todo (${max})` : 'Adelante', principal: true, accion: () => hacer(max) }, max > 1 && { texto: 'Solo una vez', accion: () => hacer(1) }, { texto: 'Ahora no' }].filter(Boolean) });
}
const moler = () => taller({ nombre: 'Piedra de moler', de: 'trigo', a: 'harina', cada: 2, sonido: 'moler', cuenta: 'moler', falta: n => `Hacen falta dos espigas para un saco de harina${n ? ', y llevas una' : ''}. El trigo crece aquí detrás, junto al espantapájaros, de primavera a otoño.`, pregunta: (n, m) => `Llevas ${plural(n, 'espiga', 'espigas')} de trigo. Da para ${plural(m, 'saco', 'sacos')} de harina.`, listo: n => `Has molido ${plural(n, 'saco', 'sacos')} de harina` });
const prensar = () => taller({ nombre: 'Prensa de aceite', de: 'aceituna', a: 'aceite', cada: 3, sonido: 'moler', cuenta: 'aceite', falta: n => `Con tres aceitunas sale una botella de aceite. ${n ? `Llevas ${n}. ` : ''}Están por el suelo, entre los olivos.`, pregunta: (n, m) => `Llevas ${plural(n, 'aceituna', 'aceitunas')}. Da para ${plural(m, 'botella', 'botellas')} de aceite.`, listo: n => `Has sacado ${plural(n, 'botella', 'botellas')} de aceite` });

function cometa() {
  const z = Z(), coge = i => { z.cometa = i; suena('salto'); aviso('Corre y subirá más alto'); contar('cometa'); guardar(); }, NOMBRES = ['Roja', 'Azul', 'Violeta', 'Verde'];
  hablar({ nombre: 'Perchero de cometas', paginas: [z.cometa == null ? '¿Cuál te llevas? Vuela contigo por donde vayas. Se devuelve aquí o, si se te olvida, vuelve sola por la noche.' : 'Llevas una cometa. ¿La cambias o la dejas?'], opciones: [...COMETAS.map((_, i) => i !== z.cometa && { texto: NOMBRES[i], principal: z.cometa == null && !i, accion: () => coge(i) }), z.cometa != null && { texto: 'Dejarla', principal: true, accion: () => { z.cometa = null; guardar(); } }, z.cometa == null && { texto: 'Ninguna' }].filter(Boolean) });
}

// ---------- El lago ----------
function acampar(noche, mundo) {
  const p = juego.partida, tarde = luzEn(p.minuto).noche > 0.7, dormir = { texto: tarde ? 'Dormir aquí' : 'Dormir hasta mañana', principal: tarde, accion: () => { contar('acampar'); noche(); } };
  hablar({ nombre: 'Tienda de campaña', paginas: [tarde ? 'Dentro hay una manta, una linterna y silencio con grillos.' : 'La tienda está montada. ¿Esperas a que salgan las estrellas o duermes ya?'], opciones: [!tarde && { texto: 'Esperar a la noche', principal: true, accion: () => { contar('acampar'); telon('Cae la tarde...', () => { p.minuto = Math.max(p.minuto, 22 * 60); mundo.vecinos.colocar(); mundo.gatos.colocar(); mundo.encuadrar(); }, () => aviso('Se ha encendido la fogata')); } }, dormir, { texto: 'Ahora no' }].filter(Boolean) });
}
function fogata(mundo) {
  if (luzEn(juego.partida.minuto).noche < 0.25) { hablar({ nombre: 'Fogata', paginas: ['Las brasas están frías. Se enciende al anochecer. En la tienda de al lado puedes esperar.'] }); return; }
  suena('hervir'); hablar({ nombre: 'Junto al fuego', paginas: elegir(HISTORIAS) }); mundo.mirar('arriba');
}

// ---------- Las ruinas ----------
const placa = () => hablar({ nombre: 'Lápida', paginas: ACERTIJO });
function estatua(i, mundo) {
  const z = Z(), n = ['pescador', 'molinera', 'pastora', 'viejo'].indexOf(i.estatua); if (z.cofre) { hablar({ nombre: i.nombre, paginas: ['Está donde quería estar. Mejor no moverla.'] }); return; }
  z.estatuas[n] = (z.estatuas[n] + 1) % 4; mundo.zonas.girar(i.estatua, z.estatuas[n]); suena('moler'); const bien = resuelto(); aviso(`${i.nombre} mira al ${RUMBOS[z.estatuas[n]]}`); guardar();
  if (bien) setTimeout(() => { suena('cae'); suena('premio'); luego(() => hablar({ nombre: 'Clac', paginas: ['Las cuatro estatuas miran a su sitio. Algo se ha movido bajo tierra, justo en medio.'] })); }, 700);
}
const resuelto = () => Z().estatuas.every((g, i) => g === SOLUCION[i]);
function cofre(mundo) {
  const z = Z(), p = juego.partida; if (!resuelto()) { hablar({ nombre: 'Trampilla', paginas: ['No se abre. Tiene grabados un pez, una espiga, un sol y una luna, y alrededor hay cuatro estatuas.', 'En la lápida de la entrada quizá ponga algo.'] }); return; }
  z.cofre = true; p.monedas += 600; dar('monedaantigua', 1); dar('perla', 2); p.baul.telescopio = (p.baul.telescopio || 0) + 1; mundo.zonas.pintar(); suena('premio'); contar('estatuas'); guardar();
  hablar({ nombre: 'El tesoro de las ruinas', paginas: ['Dentro hay 600 monedas, dos perlas, una moneda antigua y un telescopio envuelto en tela.', 'También una nota: «Para quien se pare a leer. Los demás pasan de largo».', 'El telescopio está en tu baúl: Mochila, «Baúl de muebles».'] });
}
function mosaico(mundo) {
  const z = Z(), t = MOSAICO.teselas, hay = Math.min(cuantos('tesela'), t - z.mosaico); if (z.mosaico >= t) { hablar({ nombre: 'Mosaico', paginas: ['Una vaca en un tejado, mirando al mar. Tiene casi dos mil años.', 'Así que no era la primera vez que pasaba.'] }); return; }
  if (!hay) { hablar({ nombre: 'Mosaico roto', paginas: [`Le faltan ${plural(t - z.mosaico, 'pieza', 'piezas')}. Las teselas aparecen cada mañana por las ruinas, entre la hierba.`] }); return; }
  hablar({ nombre: 'Mosaico roto', paginas: [`Llevas ${plural(hay, 'tesela que encaja', 'teselas que encajan')}. Quedarían ${t - z.mosaico - hay} por encontrar.`], opciones: [{ texto: 'Colocar', principal: true, accion: () => {
    dar('tesela', -hay); z.mosaico += hay; mundo.zonas.pintar(); suena('poner'); contar('mosaico', hay); if (z.mosaico < t) { aviso(`Mosaico: ${z.mosaico} de ${t} teselas`); guardar(); return; }
    const p = juego.partida; p.monedas += 500; p.baul.tapiz = (p.baul.tapiz || 0) + 1; suena('premio'); guardar(); hablar({ nombre: '¡Mosaico completo!', paginas: ['Con la última pieza se ve entero: es una vaca en un tejado.', 'El pueblo te da 500 monedas por arreglarlo. Y Bruna, un tapiz para tu casa: está en tu baúl.'] });
  } }, { texto: 'Ahora no' }] });
}

// ---------- La isla y el agua ----------
const hamaca = mundo => hablar({ nombre: 'Hamaca', paginas: ['Se mece sola. Dice «ven» bastante claro.'], opciones: [{ texto: 'Echar una siesta', principal: true, accion: () => telon('Zzz...', () => { juego.partida.minuto = Math.min(1425, juego.partida.minuto + 60); mundo.encuadrar(); }, () => aviso('Has dormido una hora. O eso dice el sol')) }, { texto: 'Ahora no' }] });
function campana(mundo) { mundo.zonas.tocarCampana(); suena('campana'); aviso(elegir(['Tolón. Las cabras ni se inmutan', 'Tolón. En el pueblo alguien ha levantado la cabeza', 'Tolón. Una gaviota contesta'])); }
function cabra(c, mundo) { c.mimo = 2.2; suena(c.cerdo ? 'ronca' : 'bala'); mundo.animales.corazones(c, 3); contar('mimar'); aviso(elegir(c.cerdo ? [`${c.nombre} gruñe bajito, de contento`, `${c.nombre} te ha revisado los bolsillos por si había bellotas`, `${c.nombre} se tumba panza arriba`] : [`${c.nombre} te ha dejado acariciarla`, `${c.nombre} se ha comido un botón de tu ropa`, `${c.nombre} te mira como si le debieras algo`])); }
function barca(i, mundo) {
  mundo.fundir(); mundo.barca.subir(i.amarre); const c = juego.partida.coleccion; if (!sesion.remado) { sesion.remado = true; luego(() => aviso(i.amarre === 'lago' ? 'Rema como si andaras. Los nenúfares se cogen al pasar' : c.coral ? 'Rema como si andaras' : 'Rema como si andaras. La isla está al sur')); }
}
function flota(o, mundo) { const q = mundo.barca.coger(o); if (!q) return; const [id, n] = q; if (id !== 'madera') avisar('recolectar', id); aviso(`${o.mar ? 'En la caja había' : 'Has cogido'}: ${ficha(id).nombre.toLowerCase()}${n > 1 ? `, ${n}` : ''}`); guardar(); }

// ---------- Mejoras del pueblo ----------
function columpio(mundo) {
  const { x, y } = mundo.zonas.sitioColumpio, j = mundo.jug, vuelta = [j.x, j.y]; mundo.zonas.columpiar(7); mundo.mirar('abajo'); suena('salto'); contar('columpio'); let t = mundo.tiempo;
  mundo.montado = p => { const q = mundo.zonas.asientoAhora(); if (!q || mundo.tiempo - t > 7.2) { [j.x, j.y] = vuelta; return false; } [j.x, j.y] = [x, y]; p.x = q.x; p.z = q.z; p.alto = q.y; p.gesto = 0; p.anda = 0; return true; };
}
function beber(mundo) { mundo.fresco = DURA_AGUA; suena('chof'); aviso('Agua fresca: andas más deprisa un buen rato'); }
function petanca(mundo) {
  const h = juego.partida.minuto / 60, l = Object.keys(VECINOS).filter(id => llegado(id) && juego.partida.vecinos[id].visto), quien = llegado('fermin') && Math.random() < 0.4 ? 'fermin' : elegir(l.length ? l : ['jacinta']); if (h >= 23 || h < 6) { hablar({ nombre: 'Campo de petanca', paginas: ['A estas horas no hay con quien jugar. Mejor por la mañana.'] }); return; }
  hablar({ nombre: VECINOS[quien].nombre, retrato: cara(quien, 112), paginas: [elegir(['¿Una partida? Tres bolas cada uno. Gana quien se acerque más a la pequeña.', 'Llevo un rato mirando la arena. ¿Jugamos?', 'Yo no suelo ganar. Eso es lo que digo siempre antes de ganar.'])], opciones: [{ texto: 'Jugar', principal: true, accion: () => jugarPetanca(quien) }, { texto: 'Ahora no' }] });
}
/** Acciones de las zonas. noche: pasa a la mañana siguiente. */
export const accionesZonas = (mundo, noche) => ({
  moler, prensar, cometa, acampar: () => acampar(noche, mundo()), fogata: () => fogata(mundo()), placa, estatua: i => estatua(i, mundo()), cofre: () => cofre(mundo()), mosaico: () => mosaico(mundo()), hamaca: () => hamaca(mundo()), campana: () => campana(mundo()), cabra: i => cabra(i, mundo()),
  barca: i => barca(i, mundo()), atracar: i => { mundo().fundir(); mundo().barca.atracar(i.amarre); guardar(); }, flota: i => flota(i, mundo()), columpio: () => columpio(mundo()), beber: () => beber(mundo()), petanca: () => petanca(mundo()),
});
