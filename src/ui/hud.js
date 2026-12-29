// Lo único que se ve siempre: hora y día, monedas, personaje, barra de objetos y menú.
import { juego, sesion, personaje, fecha, horaTexto } from '../nucleo/estado.js';
import { al, avisar } from '../nucleo/eventos.js';
import { el } from '../nucleo/util.js';
import { tiempoAhora } from '../nucleo/clima.js';
import { diaEspecial } from '../nucleo/fiestas.js';
import { luzEn } from '../nucleo/reloj.js';
import { HUECOS_BARRA } from '../datos/objetos.js';
import { CULTIVOS } from '../datos/cultivos.js';
import { cuantos } from '../nucleo/inventario.js';
import { deTemporada } from '../nucleo/huerta.js';
import { icono } from '../arte/alimentos.js';
import { aviso } from './ventana.js';
import { TALENTOS } from '../datos/apariencia.js';
import { retrato } from '../tres/estudio.js';
import { ICONOS } from './iconos.js';
import { pantalla } from '../nucleo/pantalla.js';

export function montarHud(menu, alPersonaje, alCalendario, fotos) {
  const raiz = document.getElementById('hud');
  const cielo = el('span', { class: 'cielo' }), hora = el('strong'), dia = el('span');
  const monedas = el('strong'), cara = el('canvas', { width: 112, height: 112 }), nombre = el('strong'), talento = el('span');
  const barra = el('div', { class: 'barra', role: 'toolbar', 'aria-label': 'Barra de objetos' });
  raiz.append(
    el('button', { class: 'ficha reloj', 'aria-label': 'Hora y día. Abre el calendario de las estaciones', title: 'Calendario', onclick: e => { e.currentTarget.blur(); alCalendario(); } }, cielo, el('div', {}, hora, dia)),
    el('div', { class: 'ficha monedas', 'aria-label': 'Monedas' }, el('span', { svg: ICONOS.moneda }), monedas),
    el('button', { class: 'ficha activo', 'aria-label': 'Tu gente: tareas, casas y aspecto', title: 'Tu gente', onclick: e => { e.currentTarget.blur(); alPersonaje(); } }, cara, el('div', {}, nombre, talento)), barra,
    el('nav', { class: 'menu fotos-menu', 'aria-label': 'Fotos' }, fotos.map(m => el('button', { title: m.titulo, onclick: e => { e.currentTarget.blur(); m.abrir(); } }, el('span', { svg: ICONOS[m.icono] }), m.texto))),
    el('nav', { class: 'menu', 'aria-label': 'Menú' }, menu.map(m => el('button', { class: m.clase, onclick: m.abrir }, el('span', { svg: ICONOS[m.icono] }), m.texto))));

  // La barra se llena sola: el farol y las semillas que lleves
  // En el móvil solo se ven el farol y la semilla elegida; al tocarla salen las demás
  let huecos = []; const abrirBarra = v => barra.classList.toggle('abierta', v); addEventListener('pointerdown', e => { if (!e.target.closest?.('.barra')) abrirBarra(false); }, true);
  const pintarBarra = () => {
    const p = juego.partida; if (!p) return; huecos = ['farol', ...Object.keys(CULTIVOS).filter(c => cuantos(`s_${c}`)).sort((a, b) => deTemporada(b) - deTemporada(a))].slice(0, HUECOS_BARRA);
    const elegida = huecos.includes(p.semilla) ? p.semilla : huecos[1];
    barra.replaceChildren(...Array.from({ length: HUECOS_BARRA }, (_, i) => {
      const id = huecos[i], farol = id === 'farol', c = CULTIVOS[id], texto = farol ? 'Farol' : c && `${c.semillas || `Semillas de ${c.nombre.toLowerCase()}`}${deTemporada(id) ? '' : ' (otra estación)'}`;
      return el('button', { class: 'hueco' + (c && !deTemporada(id) ? ' fuera' : '') + (farol ? ' farol' : id && id === elegida ? ' elegida' : !id ? ' libre' : ''), disabled: !id, 'aria-pressed': id ? String(farol ? p.farol : p.semilla === id) : null, 'aria-label': id ? `${texto}, tecla ${i + 1}` : `Hueco ${i + 1}, vacío`, title: texto, onclick: e => { e.currentTarget.blur(); usar(i); } },
        farol ? el('span', { svg: ICONOS.farol }) : c && icono(`s_${id}`, 40), el('small', {}, i + 1), c && el('b', {}, cuantos(`s_${id}`)));
    }));
  };
  const usar = i => {
    const p = juego.partida, id = huecos[i]; if (!id) return; if (pantalla.movil && id !== 'farol') { const ver = !barra.classList.contains('abierta') && huecos.length > 2; abrirBarra(ver); if (ver) return; }
    if (id === 'farol') p.farol = !p.farol; else { p.semilla = id; aviso(deTemporada(id) ? `Vas a plantar: ${CULTIVOS[id].nombre.toLowerCase()}` : `${CULTIVOS[id].nombre}: esta no es su estación`); } pintarBarra();
  };
  const pintarPersona = () => { const p = personaje(); retrato(cara, p.apariencia, { enfoque: 'cara' }); nombre.textContent = p.nombre; talento.textContent = TALENTOS.find(t => t.id === p.talento).nombre; };
  let previo = '';
  const tic = () => {
    const p = juego.partida, f = fecha(p), k = horaTexto(p.minuto) + p.dia + p.monedas; if (k === previo) return; previo = k;
    hora.textContent = horaTexto(p.minuto); const q = tiempoAhora(); dia.textContent = diaEspecial() || `${f.semana} ${f.diaEstacion}, ${f.estacion.nombre.toLowerCase()}`;
    monedas.textContent = p.monedas.toLocaleString('es-ES'); cielo.innerHTML = q.lluvia > 0.1 ? ICONOS.lluvia : q.nieve > 0.1 ? ICONOS.nieve : q.nubes > 0.4 ? ICONOS.nube : luzEn(p.minuto).noche > 0.6 ? ICONOS.luna : ICONOS.sol;
  };
  const todo = () => { previo = ''; tic(); pintarPersona(); pintarBarra(); };
  al('apariencia', pintarPersona); al('mochila', pintarBarra); al('estacion', pintarBarra); al('usarHueco', usar);
  al('parcela', c => raiz.classList.toggle('en-parcela', !!c));
  al('lugar', l => raiz.classList.toggle('dentro', !!juego.partida?.interiores[l]));
  return { mostrar(v) { raiz.hidden = !v; if (v) todo(); }, tic };
}

/** Bocadillo "E · Leer" sobre lo que se puede usar. */
export function montarPista(escena) {
  const texto = el('span'), n = document.getElementById('pista'); let escrito = null, ancho = 0; /* medir en cada cuadro obligaba a recolocar la página */ n.append(el('kbd', {}, 'E'), texto);
  n.addEventListener('click', () => escena.foco && escena.usar(escena.foco));
  return () => {
    let f = sesion.jugando && !sesion.ventanas && escena.foco; if (pantalla.movil && f && !f.nombre && !f.verbo?.includes(':')) f = null; n.hidden = !f; if (!f) return;
    const dicho = pantalla.movil ? f.nombre || f.verbo : f.nombre ? `${f.verbo}: ${f.nombre}` : f.verbo; if (escrito !== dicho) { escrito = texto.textContent = dicho; ancho = n.offsetWidth; }
    const p = escena.aPantalla(f, f.globo ? 0.3 : 0.2), borde = pantalla.movil ? ancho / 2 + 8 : 90, x = Math.max(borde, Math.min(innerWidth - borde, p.x)), y = Math.max(pantalla.movil && !pantalla.dePie ? 70 : 120, Math.min(innerHeight - (pantalla.movil && !pantalla.dePie ? 60 : 130), p.y));
    n.style.transform = `translate(${x}px, ${y}px) translate(-50%, -100%)`;
  };
}
