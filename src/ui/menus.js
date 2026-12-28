// Ventanas del menú: mapa y ajustes (con guardar, exportar e importar).
import { nube, subir } from '../nucleo/nube.js';
import { CASILLA as T } from '../config.js';
import { juego, personaje, fecha, levantada, sesion } from '../nucleo/estado.js';
import { guardar, comoTexto, desdeTexto, descargar } from '../nucleo/guardado.js';
import { el } from '../nucleo/util.js';
import { avisar } from '../nucleo/eventos.js';
import { ROTULOS, EDIFICIOS } from '../datos/mapa.js';
import { CUEVA, OBRAS_PUEBLO } from '../datos/pueblo.js';
import { ZONAS } from '../datos/zonas.js';
import { PLANO } from '../mundo/EscenaMundo.js';
import { nombreLocal } from '../nucleo/negocio.js';
import { retrato } from '../tres/estudio.js';
import { CALIDADES } from '../mundo/Motor.js';
import { pantalla } from '../nucleo/pantalla.js';
import { abrirVentana, aviso } from './ventana.js';

const CERCANIA = [[0.75, 'Lejos'], [1, 'Normal'], [1.5, 'Cerca'], [2.8, 'A pie de calle']];
// Lo que aún no se ve: [zona, izquierda, arriba, ancho, alto], en casillas
const NIEBLA = [['molino', -30, -30, 71, 29], ['puente', 41, -30, 41, 29], ['olivar', -30, -1, 29, 40], ['bosque', 63, -1, 19, 44], ['vinedo', -30, 40, 31, 15], ['sierra', 83, 0, 37, 43], ['salinas', 47, 45, 73, 10], ['dehesa', 83, -30, 37, 29], ['playa', 2, 47, 44, 9], ['playa', -30, 56, 150, 36], ['embarcadero', 2, 71, 28, 21], ['toldos', -30, -30, 29, 34]];
const nombreDe = id => OBRAS_PUEBLO[id]?.nombre || ZONAS[id].nombre;
/** Sitios a los que se puede ir desde el mapa: [nombre, x, y, obra que lo abre]. */
const VIAJES = [['Tu casa', 9, 17.4], ['Plaza', 24, 25.6], ['Playa', 20, 48.6, 'playa'], ['Bosque hondo', 64, 22.6, 'bosque'], ...Object.entries(ZONAS).map(([id, z]) => [z.nombre, ...z.ir, id])];
export function abrirMapa(escena) {
  const lienzo = el('canvas', { width: PLANO.ancho * 12, height: PLANO.alto * 12 }); escena.plano(lienzo);
  const pos = (x, y) => ({ left: `${(x / T - PLANO.x) / PLANO.ancho * 100}%`, top: `${(y / T - PLANO.y) / PLANO.alto * 100}%` });
  const cara = el('canvas', { width: 88, height: 88 }); retrato(cara, personaje().apariencia, { enfoque: 'cara' });
  const gente = escena.vecinos.aqui.filter(o => !o.dentro && !escena.lugar).map(o => { const l = el('canvas', { width: 64, height: 64 }); retrato(l, o.cuerpo.ap, { enfoque: 'cara' }); return el('div', { class: 'aqui vecino', style: pos(o.x, o.y - 14), title: o.nombre, 'aria-label': o.nombre }, l); });
  for (const o of escena.equipo.lista) if (!o.dentro && !escena.lugar) { const l = el('canvas', { width: 64, height: 64 }); retrato(l, o.p.apariencia, { enfoque: 'cara' }); gente.push(el('div', { class: 'aqui vecino', style: pos(o.x, o.y - 14), title: o.nombre, 'aria-label': o.nombre }, l)); }
  // Dentro de una casa o de la cueva, se marca la entrada
  const casa = escena.lugar && (escena.lugar === 'cueva' ? CUEVA : EDIFICIOS.find(b => b.interior === escena.lugar)), [x, y] = casa ? [casa.x * T, casa.y * T] : [escena.jug.x, escena.jug.y];
  const nubes = NIEBLA.filter(([id]) => !levantada(id) && !(id === 'embarcadero' && !levantada('playa'))).map(([id, a, b, w, h]) => el('div', { class: 'niebla', title: nombreDe(id), style: { ...pos(a * T, b * T), width: `${w / PLANO.ancho * 100}%`, height: `${h / PLANO.alto * 100}%` } }, id === 'playa' && b > 50 ? null : el('em', {}, 'Por descubrir', el('small', {}, nombreDe(id)))));
  const hoja = el('div', { class: 'hoja-mapa' }, lienzo, nubes, ROTULOS.filter(r => !r[3] || levantada(r[3])).map(([t, x, y]) => el('span', { style: pos(x * T, y * T) }, t === 'Local vacío' ? nombreLocal() : t)), gente, el('div', { class: 'aqui', style: pos(x, y - 20), 'aria-label': 'Estás aquí' }, cara)), marco = el('div', { class: 'plano', tabindex: '0', 'aria-label': 'Mapa. Se puede desplazar' }, hoja);
  const puede = !escena.lugar && !escena.barca.on && !sesion.negocio, ir = (nombre, a, b) => { cerrar(); escena.parar(); escena.fundir(); escena.situar(a * T, b * T, 'abajo'); const p = juego.partida; p.minuto = Math.min(1430, p.minuto + 15); escena.zonas.repasar(false, true); guardar(); aviso(nombre); };
  const viajes = el('div', { class: 'viajes' }, puede ? [el('span', {}, 'Ir a'), ...VIAJES.filter(v => !v[3] || levantada(v[3])).map(([n, a, b]) => el('button', { class: 'boton', onclick: () => ir(n, a, b) }, n))] : el('span', { class: 'nota' }, escena.barca.on ? 'Atraca en un muelle para poder ir a otro sitio desde aquí.' : 'Desde la calle se puede ir a cualquier sitio con un toque.'), Object.keys(ZONAS).some(id => !levantada(id) && ZONAS[id].abre !== 'solo') && el('p', { class: 'nota' }, 'Lo que está tapado se abre con las obras del plano, en la plaza.'));
  const cerrar = abrirVentana({ titulo: juego.partida.pueblo, clase: 'mapa', contenido: el('div', {}, marco, viajes) }); marco.scrollTop = parseFloat(pos(x, y).top) / 100 * hoja.offsetHeight - marco.clientHeight / 2; marco.scrollLeft = parseFloat(pos(x, y).left) / 100 * hoja.offsetWidth - marco.clientWidth / 2;
}

export function abrirAjustes({ cargar, alTitulo, aspecto, mundo }) {
  const p = juego.partida, a = p.ajustes, bloque = (t, ...h) => el('section', {}, el('h3', {}, t), ...h);
  const elegirUno = (nombre, lista, valor, fn) => { const g = el('div', { class: 'segmentos', role: 'group', 'aria-label': nombre }); const pinta = v => g.replaceChildren(...lista.map(([id, t]) => el('button', { 'aria-pressed': String(id === v), onclick: () => { fn(id); pinta(id); [...g.children][lista.findIndex(l => l[0] === id)].focus(); } }, t))); pinta(valor); return g; };
  const nota = el('p', { class: 'nota', 'aria-live': 'polite' }, p.guardada ? '' : nube.estado === 'bien' ? 'La partida se guarda sola, aquí y en tu cuenta. Las fotos del álbum, solo en este aparato.' : nube.estado === 'no' ? 'La partida se guarda sola, pero solo en este aparato. Usa «Copiar como texto» y pégala en una nota: con «Traer una partida» la recuperas aquí o en otro aparato.' : 'La partida se guarda sola en este aparato. Ahora no llego a tu cuenta: puedes copiarla como texto para tener una copia.');
  const traer = el('textarea', { id: 'traer', rows: 3, placeholder: 'Pega aquí el texto de una partida', spellcheck: 'false' });
  const intenta = t => { try { const d = desdeTexto(t); preguntar('¿Cargar esta partida?', `${d.personajes[d.activo].nombre}, en ${d.pueblo}, día ${d.dia}. La de ahora no se pierde: la tendrás en la portada.`, 'Cargar', () => { cerrar(); cargar(d); aviso('Partida cargada'); }); } catch (e) { nota.textContent = e.message; } };
  const archivo = el('input', { type: 'file', accept: '.json,application/json', hidden: true, onchange: async e => { const f = e.target.files[0]; e.target.value = ''; if (f) intenta(await f.text()); } });
  const copiar = async () => { try { await navigator.clipboard.writeText(comoTexto()); nota.textContent = 'Partida copiada. Pégala en una nota para conservarla.'; } catch { traer.value = comoTexto(); traer.select(); nota.textContent = 'No se pudo copiar solo. El texto está en el recuadro: cópialo a mano.'; } };
  const baja = async () => { try { nota.textContent = await descargar() ? 'Partida exportada.' : 'Aquí no se pueden descargar archivos. Usa «Copiar como texto».'; } catch { nota.textContent = 'No se ha descargado el archivo. También puedes copiar la partida como texto.'; } };
  const f = fecha();
  const cerrar = abrirVentana({
    titulo: 'Ajustes', clase: 'ajustes', alCerrar: guardar, contenido: el('div', { class: 'cuerpo' },
      bloque('Duración del día', elegirUno('Duración del día', [['corto', '9 min'], ['normal', '14 min'], ['largo', '22 min']], a.dia, v => { a.dia = v; })),
      bloque('Cámara', elegirUno('Cercanía de la cámara', CERCANIA, CERCANIA.reduce((m, c) => (Math.abs(c[0] - a.zoom) < Math.abs(m - a.zoom) ? c[0] : m), 1), v => { a.zoom = v; mundo.cam.extra = 0; }), el('p', { class: 'nota' }, pantalla.tactil ? 'Arrastra el dedo para girarla. Con dos dedos se acerca y se aleja.' : 'Arrastra para girarla (o Q y R). La rueda, o dos dedos, la acercan. C baja a pie de calle.')),
      bloque('Gráficos', elegirUno('Gráficos', [['auto', 'Auto'], ['alta', 'Alta'], ['media', 'Media'], ['ligera', 'Ligera']], a.graficos || 'auto', v => { a.graficos = v; mundo.motor.ajustar(v); }), el('p', { class: 'nota' }, mundo.motor.fps ? `Ahora: ${mundo.motor.fps} imágenes por segundo, calidad ${CALIDADES[mundo.motor.nivel]}.` : 'En automático, la calidad baja sola si hace falta.')),
      bloque('Sonido', elegirUno('Sonido', [[true, 'Encendido'], [false, 'Apagado']], a.sonido, v => { a.sonido = v; })),
      bloque('Tu partida', el('p', {}, `Día ${p.dia} en ${p.pueblo}, año ${f.anio}.`),
        el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => { const bien = guardar(); subir(true); nota.textContent = bien ? 'Partida guardada.' : 'Este navegador no permite guardar. Exporta la partida para no perderla.'; } }, 'Guardar'), el('button', { class: 'boton', onclick: baja }, 'Exportar archivo'), el('button', { class: 'boton', onclick: copiar }, 'Copiar como texto')), nota),
      bloque('Traer una partida', traer, el('div', { class: 'fila' }, el('button', { class: 'boton', onclick: () => intenta(traer.value) }, 'Cargar texto'), el('button', { class: 'boton', onclick: () => archivo.click() }, 'Elegir archivo'), archivo)),
      bloque('Otros', el('div', { class: 'fila' }, el('button', { class: 'boton', onclick: () => { cerrar(); aspecto(); } }, 'Cambiar tu personaje'), el('button', { class: 'boton', onclick: () => { p.tutorial = 0; cerrar(); avisar('tutorial'); } }, 'Repetir el tutorial'), el('button', { class: 'boton', onclick: () => { cerrar(); alTitulo(); } }, 'Volver al inicio'), el('claude-share')))),
  });
}
export function preguntar(titulo, texto, si, accion) {
  const cerrar = abrirVentana({ titulo, clase: 'pregunta', contenido: el('div', { class: 'cuerpo' }, el('p', {}, texto), el('div', { class: 'fila' }, el('button', { class: 'boton principal', onclick: () => { cerrar(); accion(); } }, si), el('button', { class: 'boton', onclick: () => cerrar() }, 'Cancelar'))) });
}
