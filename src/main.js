// Arranque: crea el mundo en 3D, conecta el mundo con la interfaz y gestiona la partida.
import { SEGUNDOS_AUTOGUARDADO } from './config.js';
import { cultivos } from './nucleo/bancales.js';
import { juego, sesion, crearPartida, enPausa, personaje, fecha, levantada, vecinosAqui } from './nucleo/estado.js';
import { al, avisar } from './nucleo/eventos.js';
import { dormir } from './nucleo/reloj.js';
import { desdeTexto, guardar, leer } from './nucleo/guardado.js';
import { el, elegir } from './nucleo/util.js';
import { BIENVENIDA } from './datos/textos.js';
import { EscenaMundo } from './mundo/EscenaMundo.js';
import { ESTACIONES } from './datos/estaciones.js';
import { abrirCalendario, abrirMercadillo, actividad, hacerMuneco, montarFiestas } from './ui/fiestas.js';
import { montarHud, montarPista } from './ui/hud.js';
import { montarTactil } from './ui/tactil.js';
import { montarTutorial } from './ui/tutorial.js';
import { abrirCreador } from './ui/creador.js';
import { abrirMapa, abrirAjustes, preguntar } from './ui/menus.js';
import { abrirPuesto, abrirMochila, abrirTiendaVecina, elegirSemillas } from './ui/tienda.js';
import { abrirRecetario } from './ui/cocina.js';
import { abrirFachada } from './ui/fachada.js';
import { decorar } from './ui/decorar.js';
import { EDIFICIOS } from './datos/mapa.js';
import { madura } from './nucleo/huerta.js';
import { abrirVentana, hablar, aviso } from './ui/ventana.js';
import { charlar, conComercios, luego } from './ui/charla.js';
import { abrirNegocio, atender, montarNegocio } from './ui/negocio.js';
import { abrirDiario } from './ui/diario.js';
import { abrirTablon } from './ui/tablon.js';
import { abrirPesca } from './ui/pesca.js';
import { abrirAdopcion, abrirMascota, abrirEdificio, abrirGanado, abrirPienso, contarNovedad } from './ui/animales.js';
import { abrirTelar } from './ui/telar.js';
import { abrirTaller, construir } from './ui/construir.js';
import { abrirPlano, abrirObra, montarPueblo } from './ui/pueblo.js';
import { BOTELLAS } from './datos/pueblo.js';
import { abrirFuente, alCambiarFijos, montarSucesos, usarSuceso } from './ui/sucesos.js';
import { abrirBuzon, montarCorreo, usarRadio, volver } from './ui/correo.js';
import { abrirCamara, cerrarCamara } from './ui/camara.js';
import { abrirAlbum } from './ui/album.js';
import { abrirCruces, montarEspeciales } from './ui/especiales.js';
import { abrirEquipo, hablarCon, montarEquipo, proponer } from './ui/equipo.js';
import { abrirHogar } from './ui/hogar.js';
import { accionesZonas } from './ui/zonas.js';
import { abrirBiblioteca, abrirComercio, abrirRegistro, abrirTallerBruna, aconsejar, comprarLocal, hablarPaseante, hablarTendero, montarComercios } from './ui/comercio.js';
import { comprado, esLocal, negocio } from './nucleo/negocio.js';
import { accionesTren, montarTren } from './ui/tren.js';
import { DURA_AGUA } from './datos/zonas.js';
import { SILVESTRE } from './datos/silvestre.js';
import { contar } from './nucleo/amistad.js';
import { ficha } from './nucleo/inventario.js';
import { suena } from './nucleo/sonido.js';
import { cartaCasas, cartaComarca, cartaCruces, cartaToldos, cartaTren, cartaMapa, regaloCamara } from './nucleo/correo.js';
import { registrar } from './nucleo/solares.js';
import { unirNombres, viven } from './nucleo/hogar.js';
import { carino } from './nucleo/animales.js';
import { apartar, buscar, nube, ocupar, partidas, subir } from './nucleo/nube.js';

const $ = id => document.getElementById(id);
let mundo, hud, pista, tutorial;

/** Construir donde se está: en una parcela, en una obra suelta de al lado o en un claro nuevo. */
function construirAqui() { if (enPausa() || !mundo.obras.cerca || mundo.trepa || mundo.obras.modo) return; const id = mundo.obras.empezarAqui(); if (id) construir(mundo, id); else aviso('Ya tienes muchas obras repartidas por el mapa. Vacía alguna para empezar otra'); }
function montar() {
  const opciones = [
    { icono: 'mapa', texto: 'Mapa', clase: 'solo-fuera', abrir: () => abrirMapa(mundo) },
    { icono: 'construir', texto: 'Construir', clase: 'solo-parcela', abrir: construirAqui },
    { icono: 'decorar', texto: 'Decorar', clase: 'solo-dentro', abrir: () => (sesion.negocio ? aviso('Cierra el local antes de mover los muebles') : decorar(mundo)) },
    { icono: 'diario', texto: 'Diario', abrir: () => abrirDiario(mundo) },
    { icono: 'mochila', texto: 'Mochila', abrir: () => abrirMochila(colocarMuebles) },
    { icono: 'ajustes', texto: 'Ajustes', abrir: () => abrirAjustes({ cargar: traida, alTitulo: inicio, aspecto: cambiarAspecto, mundo }) },
  ], fotos = [{ icono: 'camara', texto: 'Cámara', titulo: 'Hacer fotos (tecla F)', abrir: () => abrirCamara(mundo) }, { icono: 'album', texto: 'Álbum', titulo: 'Tus fotos y recuerdos', abrir: () => abrirAlbum(mundo) }], tuGente = () => { if (!enPausa() && !mundo.fotos.on) abrirEquipo(mundo); };
  hud = montarHud(opciones, tuGente, () => abrirCalendario(mundo), fotos); montarTactil(mundo, [...opciones, ...fotos], tuGente);
  window.addEventListener('keydown', e => { if (e.code !== 'KeyF' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || enPausa() || mundo.fotos.on || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; e.preventDefault(); abrirCamara(mundo); });
  pista = montarPista(mundo); tutorial = montarTutorial(mundo); montarNegocio(mundo); montarPueblo(mundo); montarTren(); montarFiestas(mundo); montarSucesos(mundo); montarCorreo(); montarEquipo(mundo); montarEspeciales(); montarComercios(); conComercios(id => abrirComercio(id, mundo), aconsejar); alCambiarFijos(() => mundo.sucesos.ponerFijos());
  let acumulado = 0;
  mundo.events.on('postupdate', (_, ms) => {
    pista(); if (!sesion.jugando) return; hud.tic();
    if ((acumulado += ms / 1000) > SEGUNDOS_AUTOGUARDADO) { acumulado = 0; guardar(); }
  });
  mundo.precarga.calentar().then(() => { inicio(); vigilarGraficos(); mundo.arrancar(); }); // con el aviso de carga puesto
}
/** Si el móvil corta los gráficos por falta de memoria: se guarda, se avisa y se recuperan solos; si no vuelven, se abre de nuevo por donde se iba. */
const VUELTA = 'brisalta.vuelta', memoria = { lee: () => { try { return JSON.parse(sessionStorage.getItem(VUELTA)); } catch { return null; } }, pon: v => { try { sessionStorage.setItem(VUELTA, JSON.stringify(v)); } catch { /* sin memoria de sesión */ } } };
function vigilarGraficos() {
  const caja = $('rescate'), antes = memoria.lee(); let reloj = 0, espera = 0;
  const abrir = () => { guardar(); memoria.pon({ n: (memoria.lee()?.n || 0) + 1, seguir: sesion.jugando, t: Date.now() }); location.reload(); };
  mundo.motor.vigilar(() => {
    guardar(); espera = 0; caja.replaceChildren(el('p', {}, 'Un momento, volviendo a pintar el pueblo…'), el('button', { class: 'boton', onclick: abrir }, 'Volver a abrir')); caja.hidden = false; clearInterval(reloj);
    reloj = setInterval(() => { if (document.hidden || ++espera < 4) return; clearInterval(reloj); const m = memoria.lee(); if ((m?.n || 0) < 3 || Date.now() - m.t > 600000) abrir(); else caja.firstChild.textContent = 'El móvil se ha quedado sin memoria para el pueblo. Tu partida está guardada: cierra otras aplicaciones y vuelve a abrir.'; }, 1000);
  }, () => { clearInterval(reloj); caja.hidden = true; aviso('Pueblo recuperado. Los gráficos van en ligera para que no se repita'); });
  if (!antes) return; mundo.motor.aflojar(); const p = antes.seguir && leer(); if (p) { memoria.pon({ ...antes, seguir: false }); jugar(p); }
}

// ---------- Partida ----------
function inicio() {
  cerrarCamara(); mundo.clientes.cerrar(); guardar(); sesion.jugando = false; juego.partida = null; registrar();
  mundo.verJugador(false); mundo.vecinos.mostrar(false); mundo.campo.vaciar(); mundo.animales.vaciar(); mundo.equipo.vaciar(); mundo.sucesos.vaciar(); mundo.recursos.dejar(); mundo.recursos.pintar(); mundo.obras.pintarTodo(); mundo.pueblo.pintar(); EDIFICIOS.forEach(b => b.obra && mundo.pintarEdificio(b)); if (mundo.lugar) mundo.salir(false); mundo.cambiarEstacion(); mundo.huerta.pintar();
  hud.mostrar(false); tutorial.ocultar();
  pintarInicio(); if (!['bien', 'no'].includes(nube.estado)) buscar();
  $('cargando').hidden = true; $('inicio').hidden = false; $('botones-inicio').firstChild.focus({ preventScroll: true });
}
/** Botones de la portada: la partida más reciente, esté en este navegador o en la cuenta, y las demás a un toque. */
function pintarInicio() {
  const l = partidas(), p = l[0], bs = $('botones-inicio'), crear = () => { $('inicio').hidden = true; abrirCreador({ nuevo: true, alCancelar: inicio, listo: d => traida(crearPartida(d)) }); };
  bs.replaceChildren(...[
    p && el('button', { class: 'boton principal', onclick: () => seguirCon(p) }, `Seguir con ${p.nombre}, día ${p.dia}`),
    el('button', { class: 'boton' + (p ? '' : ' principal'), onclick: () => (p ? preguntar('¿Empezar una partida nueva?', `La partida de ${p.nombre} (día ${p.dia}) no se borra: la tendrás en «Otras partidas».`, 'Empezar', crear) : crear()) }, 'Nueva partida'),
    l.length > 1 && el('button', { class: 'boton', onclick: () => elegirPartida(l) }, `Otras partidas (${l.length - 1})`),
  ].filter(Boolean));
  $('nube-inicio').replaceChildren(...(nube.estado === 'buscando' ? ['Buscando tus partidas guardadas…'] : nube.estado === 'fallo' ? ['Ahora no llego a tu cuenta, así que la partida se guarda solo en este aparato. ', el('button', { class: 'enlace', onclick: () => { buscar(); pintarInicio(); } }, 'Buscar otra vez')] : nube.estado === 'no' ? ['Tu partida se guarda solo en este aparato. Para tener una copia: Ajustes, «Copiar como texto».'] : nube.estado === 'bien' && l.length ? ['Tu partida se guarda en tu cuenta.'] : []));
}
al('nube', () => { if (!$('inicio').hidden && !sesion.jugando) pintarInicio(); });
function elegirPartida(l) {
  const hace = t => (t ? new Date(t).toLocaleString('es', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) : 'sin fecha');
  const cerrar = abrirVentana({ titulo: 'Tus partidas', clase: 'pregunta', contenido: el('div', { class: 'cuerpo partidas' }, l.map(f => el('button', { class: 'boton', onclick: () => { cerrar(); seguirCon(f); } }, el('strong', {}, `${f.nombre}, día ${f.dia}`), el('span', {}, `${f.pueblo}, ${hace(f.ultima)}`)))) });
}
/** Sigue una partida de la lista. Si no es la de este navegador, la que hubiera se guarda aparte antes. */
function seguirCon(f) {
  let p; try { p = desdeTexto(f.texto); } catch (e) { aviso(e.message); return; }
  if (f.donde !== 'aqui') { if (!apartar()) { aviso('No queda sitio en este navegador para cambiar de partida'); return; } ocupar(f); } jugar(p);
}
/** Una partida nueva o traída de fuera: va a su propia ranura. */
function traida(p) { if (!apartar()) { aviso('No queda sitio para otra partida. Exporta la tuya en Ajustes'); inicio(); return; } ocupar(); jugar(p); }
function jugar(p) {
  juego.partida = p; registrar(); $('inicio').hidden = true; volver(p);
  mundo.empezar(); mundo.verJugador(true); sesion.jugando = true;
  regaloCamara(); cartaCruces(); cartaMapa(); cartaCasas(); cartaComarca(); cartaToldos(); cartaTren(); hud.mostrar(true); avisar('lugar', p.lugar); avisar('tutorial'); avisar('misiones'); guardar(); const sinNotas = p.novedad && p.crece.nota; contarNovedad(); if (sinNotas) proponer(mundo); // de una en una
}
/** Del baúl a casa: entra si hace falta y abre Decorar. */
function colocarMuebles() {
  if (sesion.negocio) { aviso('Cierra el local antes de ir a casa'); return; }
  if (mundo.lugar !== 'casa') { if (mundo.lugar) mundo.salir(false); mundo.entrar('casa'); } setTimeout(() => decorar(mundo), 350); // cuando ya se ve la habitación
}
function cambiarAspecto() {
  const p = personaje();
  abrirCreador({ inicial: p, nuevo: false, listo: d => { Object.assign(p, { nombre: d.nombre, talento: d.talento, apariencia: d.apariencia }); avisar('apariencia'); guardar(); } });
}

// ---------- Acciones del mundo ----------
const ACCIONES = {
  ...accionesZonas(() => mundo, noche), ...accionesTren(() => mundo),
  cruces: () => abrirCruces(mundo), calendario: () => abrirCalendario(mundo), mercadillo: abrirMercadillo, fiesta: () => actividad(mundo), monton: i => hacerMuneco(i, mundo), gato: i => mundo.gatos.acariciar(i),
  plano: () => abrirPlano(mundo), taller: abrirTaller, obraPueblo: i => abrirObra(i.obraPueblo, mundo), cueva: () => mundo.entrar('cueva'), tiendaVecina: i => (i.tienda === 'pueblo' ? abrirTallerBruna() : /^c\d/.test(i.tienda) ? abrirComercio(i.tienda, mundo) : abrirTiendaVecina(i.tienda)),
  biblioteca: abrirBiblioteca, registro: abrirRegistro, tendero: i => hablarTendero(i, mundo), paseante: hablarPaseante,
  faro: () => hablar({ nombre: 'Faro', paginas: [levantada('faro') ? 'La lente gira despacio y hace un ruido como de reloj contento. De noche, su luz pasa por encima de todo el pueblo.' : 'La puerta está atascada y la lente, rota. Aun así, sigue mirando al mar, por si acaso.'] }),
  botella: () => { const p = juego.partida; p.crece.botella = p.dia; p.monedas += 25; mundo.pueblo.sucio = true; suena('recoger'); hablar({ nombre: 'Botella con mensaje', paginas: [elegir(BOTELLAS), 'En el fondo hay unas monedas antiguas. Te las cambian por 25 de las de ahora.'] }); },
  fuente: () => abrirFuente(mundo), suceso: i => usarSuceso(i, mundo), fauna: i => mundo.fauna.saludar(i), buzon: () => abrirBuzon(mundo), radio: usarRadio,
  bienvenida: i => hablar({ nombre: i.nombre, paginas: BIENVENIDA(juego.partida.pueblo, vecinosAqui().length) }),
  vecino: i => charlar(i.id), companero: i => hablarCon(i, mundo), tablon: abrirTablon,
  pescar: i => (juego.partida.cana ? abrirPesca(i.agua ? i.agua : i.mar ? 'mar' : i.cueva ? 'cueva' : 'rio') : hablar({ nombre: 'Buen sitio para pescar', paginas: ['Se ven sombras bajo el agua, pero te falta una caña. Amadeo pesca en el muelle: seguro que sabe hacer una.'] })),
  adoptar: i => abrirAdopcion(i.tipo, i.V.id), mascota: i => abrirMascota(i.m, mundo), edificio: i => abrirEdificio(i.edificio, mundo), ganado: i => abrirGanado(i.a, mundo), comedero: () => abrirPienso(mundo), tejer: abrirTelar,
  negocio: () => abrirNegocio(mundo), cliente: i => atender(i, mundo),
  puesto: abrirPuesto, cocinar: abrirRecetario, espejo: cambiarAspecto, salir: () => mundo.salir(),
  hogar: i => abrirHogar(mundo, i.obra),
  escalera: i => mundo.usarEscalera(i),
  piano: () => { suena('piano'); aviso(elegir(['Suena de maravilla, sobre todo la parte fácil', 'Una nota se ha escapado, pero nadie lo ha notado', 'En la calle alguien tararea'])); },
  terma: () => hablar({ nombre: 'Agua caliente', paginas: ['El agua humea y huele un poco a cerilla. Dicen que quita el cansancio, el frío y las ganas de discutir.'], opciones: [{ texto: 'Al agua', principal: true, accion: () => { contar('terma'); banar(); } }, { texto: 'Ahora no' }] }),
  banar: () => hablar({ nombre: 'Bañera', paginas: ['Agua calentita, espuma y un pato que no opina. ¿Un baño de media hora?'], opciones: [{ texto: 'Al agua', principal: true, accion: banar }, { texto: 'Ahora no' }] }),
  dormir: () => hablar({ nombre: 'Cama', paginas: ['¿Dormir hasta mañana? Lo que hayas regado crecerá esta noche.'], opciones: [{ texto: 'Dormir', principal: true, accion: noche }, { texto: 'Ahora no' }] }),
};
function puerta(i) { // todos los edificios admiten cambios de fachada; en algunos se puede entrar
  if (esLocal(i.id) && !comprado(i.id)) { comprarLocal(i.id, () => mundo.entrar(i.interior)); return; }
  const h = juego.partida.minuto / 60, tarde = !juego.partida.interiores[i.interior] && (h >= 23 || h < 6); if (tarde) i = { ...i, interior: null, texto: ['Es tarde y está todo apagado. Mejor volver por la mañana.'] };
  const pintar = { texto: 'Cambiar la fachada', accion: () => abrirFachada(EDIFICIOS.find(b => b.id === i.id), mundo) };
  hablar(i.interior ? { nombre: i.nombre, paginas: [esLocal(i.id) ? negocio(i.id).tipo ? 'Tu negocio. Ve al mostrador para abrirlo y atender.' : 'Este local es tuyo. Entra y ve al mostrador para elegir qué montar: hay nueve negocios distintos.' : i.texto || (i.id === 'casa' && viven('casa').length ? `Hogar, dulce hogar. Aquí ${viven('casa').length > 1 ? 'viven' : 'vive'} ${unirNombres(viven('casa').map(p => p.nombre))}.` : 'Hogar, dulce hogar.')], opciones: [{ texto: 'Entrar', principal: true, accion: () => mundo.entrar(i.interior) }, pintar] }
    : { nombre: i.nombre, paginas: i.texto, opciones: [{ texto: 'Vale', principal: true }, pintar] });
}
al('usar', i => (i.estilo ? puerta(i) : i.accion ? ACCIONES[i.accion](i) : hablar({ nombre: i.nombre, paginas: i.texto })));
// ---------- Sucesos: sonidos, misiones y hallazgos ----------
al('huerta', q => { suena(q); if (q === 'recoger') contar('recoger'); });
al('recolectar', id => { suena('recoger'); contar('recolectar'); if (SILVESTRE[id]?.obra) contar(SILVESTRE[id].obra); }); al('cocinar', () => contar('cocinar')); al('saludar', () => contar('saludar')); al('vender', () => suena('moneda')); al('lugar', () => suena('puerta'));
al('hallazgo', id => { if (sesion.jugando && ['silvestre', 'cosecha', 'granja', 'tejido', 'material', 'bollo', 'rareza'].includes(ficha(id).tipo) && !mundo.barca.on) aviso(`Nuevo en tu colección: ${ficha(id).nombre.toLowerCase()}`); });
document.addEventListener('click', e => { if (e.target.closest?.('button')) suena('boton'); });
al('material', ({ id, n }) => contar(id, n));
al('casaHecha', () => luego(() => { suena('premio'); aviso('¡Casa terminada! Entra a estrenarla'); }));
al('plantaHecha', () => luego(() => { suena('premio'); aviso('¡Casa de dos plantas! Sube por la escalera'); }));
al('fiesta', () => { // fundido y todo el mundo a la mesa
  const t = $('telon'), p = juego.partida; sesion.ventanas++; t.textContent = 'La merienda de la plaza'; t.classList.add('ver');
  setTimeout(() => { if (mundo.lugar) mundo.salir(false); p.fiesta = p.dia; p.minuto = Math.min(Math.max(p.minuto, 18.6 * 60), 22 * 60); mundo.pintarFiesta(); mundo.vecinos.colocar(); [mundo.jug.x, mundo.jug.y] = [24 * 32, 26.6 * 32]; Object.assign(personaje(), { x: mundo.jug.x, y: mundo.jug.y }); mundo.parar(); mundo.mirar('arriba'); mundo.encuadrar(); guardar(); }, 800);
  setTimeout(() => { t.classList.remove('ver'); sesion.ventanas--; setTimeout(() => { t.textContent = ''; }, 600); luego(() => aviso('Las luces de la plaza se quedan para siempre')); }, 2600);
});
al('elegirSemillas', elegirSemillas); al('tutorial', () => { if (sesion.jugando) contarNovedad(); });
al('carino', m => luego(() => { suena('amistad'); aviso(carino(m) === 2 && m.tipo !== 'gato' ? `${m.nombre} te quiere más: ahora te traerá cosas` : `${m.nombre} te quiere un poco más`); }));
al('nacimiento', a => luego(() => { suena('premio'); aviso(`Ha nacido una cría en la granja: ${a.nombre}`); })); al('crecido', a => luego(() => aviso(`${a.nombre} ya ha crecido`))); al('trae', o => aviso(`${o.m.nombre} ha encontrado algo`));
al('telar', () => luego(() => { suena('premio'); aviso('Con tu primera oveja viene un telar. Está en tu baúl: colócalo con Decorar'); }));
al('estacion', () => { // el paisaje se rehace con el telón echado
  const e = fecha().estacion, t = $('telon'), echado = t.classList.contains('ver'); if (echado) mundo.cambiarEstacion(); else { sesion.ventanas++; t.classList.add('ver'); setTimeout(() => { mundo.cambiarEstacion(); sesion.ventanas--; t.classList.remove('ver'); }, 650); }
  setTimeout(() => aviso(`Empieza la estación: ${e.nombre.toLowerCase()}`), 900); });
al('guardado', bien => { if (!bien && !sesion.avisado) { sesion.avisado = true; aviso('Este navegador no deja guardar. Exporta la partida en Ajustes.'); } });

/** Media hora de baño: se sale con más ganas de andar. */
function banar() {
  contar('banar');
  const t = $('telon'); sesion.ventanas++; t.textContent = 'Blub, blub'; t.classList.add('ver'); suena('bano');
  setTimeout(() => { juego.partida.minuto = Math.min(1430, juego.partida.minuto + 30); mundo.fresco = DURA_AGUA; hud.tic(); }, 700);
  setTimeout(() => { t.classList.remove('ver'); sesion.ventanas--; setTimeout(() => { t.textContent = ''; }, 600); luego(() => aviso('Qué gusto: andas más deprisa un buen rato')); }, 2100);
}
function noche() { // fundido, salto a la mañana y guardado
  const t = $('telon'); sesion.ventanas++; t.classList.add('ver');
  setTimeout(() => { dormir(); mundo.mirar('abajo'); mundo.encuadrar(); hud.tic(); guardar(); const f = fecha(); t.textContent = `${f.semana} ${f.diaEstacion}, ${f.estacion.nombre.toLowerCase()}`; }, 650);
  setTimeout(() => { t.classList.remove('ver'); sesion.ventanas--; setTimeout(() => { t.textContent = ''; }, 600);
    avisar('dormir'); const n = cultivos().filter(madura).length; if (n && !sesion.brotes) setTimeout(() => aviso(n === 1 ? 'Hay una planta lista para recoger' : `Hay ${n} plantas listas para recoger`), 700); }, 1900);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) guardar(); });
window.addEventListener('pagehide', () => { guardar(); subir(true); });
window.brisalta = { juego, sesion, get mundo() { return mundo; } }; // para curiosear desde la consola

// Se deja pintar antes el aviso de carga: montar el pueblo lleva un momento
setTimeout(() => {
  const p = leer(), d = p ? fecha(p).indice : 0;
  try { mundo = new EscenaMundo($('juego'), ESTACIONES[d]); } catch (e) { $('cargando').textContent = 'No se ha podido abrir el pueblo: este navegador no puede mostrar gráficos 3D.'; throw e; }
  montar();
}, 60);
