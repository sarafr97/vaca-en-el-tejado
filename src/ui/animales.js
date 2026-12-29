// Ventanas de los animales: adopción, ficha de cada mascota, edificios de la granja y sus animales.
import { PARCELAS } from '../datos/construir.js';
import { MASCOTAS, GANADO, ACCESORIOS, COLORES_ACCESORIO, MAX_MASCOTAS, EDIFICIOS_GRANJA, CARACTERES, CARINO, DIAS_CRIA, FELIZ_CRIA, PRODUCTOS_GRANJA } from '../datos/animales.js';
import { DESPENSA } from '../datos/cultivos.js';
import { juego } from '../nucleo/estado.js';
import * as A from '../nucleo/animales.js';
import { dar, pagar, total, nombreDeCosa } from '../nucleo/inventario.js';
import { aceptar, estadoDe } from '../nucleo/amistad.js';
import { avisar } from '../nucleo/eventos.js';
import { suena } from '../nucleo/sonido.js';
import { el, elegir } from '../nucleo/util.js';
import { fotoBicho } from '../tres/estudio.js';
import { cara, luego } from './charla.js';
import { abrirVentana, hablar, aviso } from './ventana.js';
import { ICONOS } from './iconos.js';

const dinero = n => el('span', { class: 'precio' }, el('span', { svg: ICONOS.moneda }), n.toLocaleString('es-ES'));
const corazonesDe = m => { const n = A.carino(m); return el('span', { class: 'corazones', role: 'img', 'aria-label': `Cariño: ${n} de 5` }, [1, 2, 3, 4, 5].map(i => el('span', { class: i <= n ? 'lleno' : '', svg: ICONOS.corazon }))); };
/** Retrato fijo de un animal. */
export function carita(o, lado = 72) { const l = el('canvas', { width: lado * 2, height: lado * 2, class: 'cara', style: { width: `${lado}px`, height: `${lado}px` } }); fotoBicho(l, o.tipo, A.variedad(o), { acc: o.acc, cerca: true, giro: 0.4, triste: o.f < 45 ? 0.7 : 0 }); return l; }
const recortar = t => t.trim().replace(/\s+/g, ' ').slice(0, 16);

// ---------- Refugio ----------
/** Elegir mascota, color, accesorio y nombre. Con m, cambia el nombre y el accesorio de una que ya tienes. */
export function abrirAdopcion(tipo = 'perro', variedad, m) {
  if (!m && !A.cabeMascota()) { hablar({ nombre: 'Casa llena', paginas: [`Ya vives con ${MAX_MASCOTAS} mascotas. No cabe una camita más, ni en casa ni debajo de la mesa.`] }); return; }
  const d = m ? { tipo: m.tipo, variedad: m.variedad, nombre: m.nombre, acc: { ...m.acc } } : { tipo, variedad: variedad || MASCOTAS[tipo].variedades[0].id, nombre: A.nombreLibre(tipo), acc: { tipo: 'collar', color: elegir(COLORES_ACCESORIO) } };
  let giro = 0.5, vuelta = 0.5, cuadro, escrito = !!m; const V = () => MASCOTAS[d.tipo].variedades.find(v => v.id === d.variedad), panel = el('div', { class: 'opciones-creador' });
  const modelo = el('canvas', { width: 440, height: 440, role: 'img', 'aria-label': 'Vista previa de la mascota. Arrastra para girarla.', style: { 'touch-action': 'none', cursor: 'grab' }, onpointermove: e => { if (e.buttons || e.pointerType === 'touch') vuelta += (e.movementX || 0) * 0.012; } });
  const t0 = performance.now(), animar = t => { const s = (t - t0) / 1000; giro += (vuelta - giro) * 0.14; fotoBicho(modelo, d.tipo, V(), { acc: d.acc, giro, t: s + 0.1, pose: s % 9 > 5 ? 'sentado' : 'pie', alegre: s % 9 < 1 ? 0.5 : 0 }); cuadro = requestAnimationFrame(animar); }; cuadro = requestAnimationFrame(animar);
  const mini = (texto, elegido, pone, foto, k) => { const l = el('canvas', { width: 160, height: 140 }); fotoBicho(l, ...foto); return el('button', { type: 'button', class: 'mini', 'data-k': k, 'aria-pressed': String(elegido), onclick: () => { pone(); pintar(); panel.querySelector(`[data-k="${k}"]`)?.focus({ preventScroll: true }); } }, l, el('span', {}, texto)); };
  const nombre = el('input', { id: 'nombre-animal', maxlength: 16, autocomplete: 'off', spellcheck: 'false', value: d.nombre, oninput: () => { escrito = true; d.nombre = nombre.value; } });
  const otro = tipo => { d.tipo = tipo; d.variedad = MASCOTAS[tipo].variedades[0].id; if (!escrito) nombre.value = d.nombre = A.nombreLibre(tipo); };
  function pintar() {
    const M = MASCOTAS[d.tipo], y = panel.scrollTop; panel.replaceChildren(...[
      !m && el('fieldset', {}, el('legend', {}, '¿Quién se viene a casa?'), el('div', { class: 'minis' }, Object.entries(MASCOTAS).map(([k, q]) => mini(q.nombre, k === d.tipo, () => otro(k), [k, q.variedades[k === d.tipo ? q.variedades.findIndex(v => v.id === d.variedad) : 0], { cerca: true }], `t${k}`)))),
      !m && el('fieldset', {}, el('legend', {}, 'Color'), el('div', { class: 'minis' }, M.variedades.map(v => mini(v.nombre, v.id === d.variedad, () => { d.variedad = v.id; }, [d.tipo, v, { giro: 0.7 }], `v${v.id}`)))),
      el('fieldset', {}, el('legend', {}, 'Nombre'), el('div', { class: 'fila junto' }, nombre, el('button', { type: 'button', class: 'boton', onclick: () => { nombre.value = d.nombre = A.nombreLibre(d.tipo); } }, 'Otro'))),
      el('fieldset', {}, el('legend', {}, 'Accesorio'), el('div', { class: 'minis' }, ACCESORIOS.map(([k, t]) => mini(t, d.acc.tipo === k, () => { d.acc.tipo = k; }, [d.tipo, V(), { acc: { ...d.acc, tipo: k }, cerca: true, giro: k === 'flor' ? 0.1 : 0.35 }], `a${k}`)))),
      d.acc.tipo !== 'nada' && el('fieldset', {}, el('legend', {}, 'Color del accesorio'), el('div', { class: 'colores' }, COLORES_ACCESORIO.map((c, i) => el('button', { type: 'button', class: 'color', 'data-k': `c${i}`, 'aria-label': `Color ${i + 1}`, 'aria-pressed': String(d.acc.color === c), style: { '--c': c }, onclick: () => { d.acc.color = c; pintar(); panel.querySelector(`[data-k="c${i}"]`).focus({ preventScroll: true }); } })))),
      !m && el('p', { class: 'nota' }, `${M.ayuda} Te seguirá por el pueblo y dormirá en tu casa.`)].filter(Boolean)); panel.scrollTop = y;
  }
  pintar();
  const listo = () => {
    const n = recortar(d.nombre) || A.nombreLibre(d.tipo); cerrar(); if (m) { Object.assign(m, { nombre: n, acc: d.acc }); avisar('mascotas'); return; }
    const nueva = A.adoptar({ ...d, nombre: n }); suena('premio'); setTimeout(() => suena(MASCOTAS[nueva.tipo].voz), 500);
    hablar({ nombre: n, retrato: carita(nueva, 112), extra: corazonesDe(nueva), paginas: [`¡${n} ya es de la familia! Te seguirá allá donde vayas. Acércate y pulsa E para acariciar, jugar o darle un premio.`, 'Tienes una camita en el baúl. Ponla en casa con Decorar y dormirá en ella por la noche.'], opciones: [{ texto: '¡Vamos!', principal: true }] });
  };
  const cerrar = abrirVentana({ titulo: m ? `${m.nombre}: nombre y accesorio` : 'Adoptar una mascota', clase: 'creador adopta', alCerrar: () => cancelAnimationFrame(cuadro), contenido: el('div', { class: 'cuerpo-creador' }, el('div', { class: 'modelo' }, modelo), el('div', { class: 'lado-creador' }, panel, el('footer', {}, el('button', { class: 'boton principal', onclick: listo }, m ? 'Guardar' : 'Adoptar')))) });
}

// ---------- Una mascota ----------
export function abrirMascota(m, mundo, frase) {
  const M = MASCOTAS[m.tipo], hoy = juego.partida.dia, o = mundo.animales.mascotas.find(o => o.m === m), premios = A.premiosDe(m), n = A.carino(m), va = mundo.lugar || m.sigue;
  const haz = que => { const nuevo = A.querer(m, que); if (o) { o.bicho.alegre = 2.5; mundo.animales.corazones(o, nuevo ? 8 : 3); o.quieto = 0; } suena(m.tipo === 'gato' ? 'ronronea' : M.voz); };
  hablar({
    nombre: m.nombre, retrato: carita(m, 112), extra: corazonesDe(m), paginas: [frase || (n >= 2 && m.mimo === hoy ? `${elegir(M.dice)} ${M.ayudaYa}` : elegir(M.dice))],
    opciones: [
      { texto: m.mimo === hoy ? 'Acariciar otra vez' : 'Acariciar', principal: m.mimo !== hoy, accion: () => haz('mimo') },
      va && { texto: M.juego, principal: m.mimo === hoy && m.jugo !== hoy, accion: () => mundo.animales.jugar(m) },
      premios.length > 0 && m.premio !== hoy && { texto: `Darle ${nombreDeCosa(premios[0]).toLowerCase()}`, accion: () => { const k = premios[0]; A.darPremio(m, k); if (o) { o.bicho.alegre = 3; mundo.animales.corazones(o, 9); } suena('amistad'); } },
      { texto: 'Nombre y accesorio', accion: () => abrirAdopcion(m.tipo, m.variedad, m) },
      { texto: m.sigue ? 'Espérame en casa' : 'Ven conmigo', accion: () => { m.sigue = !m.sigue; mundo.animales.repartir(); aviso(m.sigue ? `${m.nombre} vuelve a seguirte` : `${m.nombre} te espera en casa`); } },
      { texto: 'Hasta luego' }].filter(Boolean),
  });
}

// ---------- La granja ----------
export function abrirPienso(mundo) {
  const precio = DESPENSA.pienso.precio, n = Math.max(10, A.conHambre().length); hablar({ nombre: 'Comedero', paginas: [`No te queda pienso. Un saco de ${n} cuesta ${precio * n} monedas, y cada animal come uno al día. También lo hay en el puesto, en la pestaña Despensa.`], opciones: [{ texto: `Comprar ${n} y darles de comer`, principal: true, accion: () => { if (!pagar(precio * n)) { aviso('No te llegan las monedas. Si un día no comen pienso, puedes sacarlos al prado'); return; } dar('pienso', n); mundo.animales.comer(A.alimentar()); } }, { texto: 'Ahora no' }] });
}
const barraAnimo = a => el('div', { class: 'medida' }, el('span', {}, A.animo(a)), el('i', {}, el('b', { style: { width: `${Math.max(4, a.f)}%`, background: a.f >= 45 ? '' : '#f0b45e' } })));
const cuando = a => { const G = GANADO[a.tipo]; if (A.esCria(a)) return `Es una cría. Crece en ${DIAS_CRIA - a.edad} ${DIAS_CRIA - a.edad === 1 ? 'día' : 'días'}.`; if (a.listo) return `${PRODUCTOS_GRANJA[G.da].nombre} para recoger: ${a.listo}.`; const q = Math.max(1, G.cada - a.dias); return `Da ${PRODUCTOS_GRANJA[G.da].nombre.toLowerCase()} ${q === 1 ? 'mañana' : `dentro de ${q} días`}.`; };
const cuidados = a => { const hoy = juego.partida.dia, G = GANADO[a.tipo], l = [a.tipo !== 'abejas' && ['Comida', a.comio === hoy], [G.mimada, a.mimo === hoy], a.tipo !== 'abejas' && ['Prado', a.pasto === hoy || A.fuera(a)]].filter(Boolean); return el('div', { class: 'cuidados' }, l.map(([t, si]) => el('span', { class: si ? 'si' : '' }, `${si ? '✓ ' : ''}${t}`))); };

/** Los otros edificios con sitio a los que puede mudarse un animal. */
function mudanza(a, hecho) {
  const l = A.otrasCasas(a); if (!l.length) return ''; let n = 0; const t = EDIFICIOS_GRANJA[GANADO[a.tipo].casa].nombre;
  return el('div', {}, el('h3', {}, 'Mudarse'), el('div', { class: 'fila' }, l.map(e => { const c = A.casasFuera().find(q => q.e === e), P = c && PARCELAS[c.id]; return el('button', { class: 'boton', onclick: () => { A.mudar(a, e); hecho(); } }, c ? `${t} ${++n}: ${rumbo(P.x + c.m.x, P.y + c.m.y)}` : 'A la granja de siempre'); })));
}
const rumbo = (x, y) => { const a = x - 24, b = y - 25, q = [b < -9 ? 'norte' : b > 9 ? 'sur' : '', a < -12 ? 'oeste' : a > 12 ? 'este' : ''].filter(Boolean); return q.length ? `al ${q.join(' y al ')} del pueblo` : 'cerca de la plaza'; };
/** Ficha de un animal de la granja: nombre, carácter y cómo está. */
export function abrirGanado(a, mundo) {
  const G = GANADO[a.tipo], C = CARACTERES[a.caracter], nombre = el('input', { maxlength: 16, 'aria-label': 'Nombre', autocomplete: 'off', spellcheck: 'false', value: a.nombre, oninput: () => { const n = recortar(nombre.value); if (n) a.nombre = n; } });
  const cuerpo = el('div', { class: 'cuerpo' }), pintar = () => { const [que, texto] = A.toca(a); cuerpo.replaceChildren(el('div', { class: 'ficha-animal' }, carita(a, 128), el('div', {}, nombre, el('p', {}, `${G.nombre} ${A.variedad(a).nombre.toLowerCase()}. ${C.nombre}: ${C.texto[0].toLowerCase()}${C.texto.slice(1)}`), barraAnimo(a), el('p', { class: 'nota' }, cuando(a)))), el('div', {}, el('h3', {}, 'Hoy'), cuidados(a)), el('div', { class: 'fila' }, que !== 'ficha' && el('button', { class: 'boton principal', onclick: () => { mundo.animales.cuidar(a, que); pintar(); } }, texto), el('button', { class: 'boton', onclick: () => { cerrar(); abrirEdificio(A.casaDe(a), mundo); } }, `Ver ${EDIFICIOS_GRANJA[G.casa].nombre.toLowerCase()}`)), mudanza(a, () => { suena(G.voz); aviso(`${a.nombre} se ha mudado`); pintar(); })); };
  pintar(); const cerrar = abrirVentana({ titulo: a.nombre, clase: 'animal', contenido: cuerpo });
}

/** Panel de un edificio: construir, ampliar, traer animales, crías y cuidados. */
export function abrirEdificio(e, mundo) {
  const E = EDIFICIOS_GRANJA[A.tipoCasa(e)], otro = e.includes('#'), hoja = el('div', { class: 'cuerpo' }), color = Object.fromEntries(E.de.map(t => [t, GANADO[t].variedades[0].id])), p = juego.partida;
  const obra = () => { const n = A.siguienteNivel(e), nuevo = !A.nivelDe(e); if (!n) return null; return el('button', { class: 'boton' + (nuevo ? ' principal grande' : ''), disabled: p.monedas < n.precio, onclick: () => { if (!A.construir(e)) return; suena('martillo'); mundo.fundir(); aviso(nuevo ? `${E.nombre} construido` : `${E.nombre} ampliado: caben ${A.plazas(e)}`); pintar(); } }, `${nuevo ? 'Construir' : `Ampliar a ${n.plazas} plazas`} `, dinero(n.precio)); };
  const fila = a => { const [que, texto] = A.toca(a); return el('div', { class: 'articulo res' }, carita(a, 66), el('div', {}, el('strong', {}, a.nombre), el('span', {}, cuando(a)), barraAnimo(a)), el('div', { class: 'acciones' }, que !== 'ficha' && el('button', { class: 'boton' + (que === 'coger' ? ' principal' : ''), onclick: () => { mundo.animales.cuidar(a, que); pintar(); } }, texto.replace(` ${a.nombre}`, '').replace(/ (a|de)$/, '')), el('button', { class: 'boton', 'aria-label': `Ficha de ${a.nombre}`, onclick: () => { cerrar(); abrirGanado(a, mundo); } }, 'Ficha'))); };
  const traer = t => { const G = GANADO[t], V = G.variedades.find(v => v.id === color[t]), l = el('canvas', { width: 132, height: 132, style: { width: '66px', height: '66px' }, class: 'cara' }), sin = A.sitioEn(e) < 1; fotoBicho(l, t, V, { giro: 0.6 }); return el('div', { class: 'articulo' }, l, el('div', {}, el('strong', {}, `${G.nombre} ${V.nombre.toLowerCase()}`), el('div', { class: 'colores chicos' }, G.variedades.filter(v => !v.rara).map(v => el('button', { class: 'color', 'aria-label': v.nombre, title: v.nombre, 'aria-pressed': String(v.id === V.id), style: { '--c': v.dibujo === 'manchas' ? `linear-gradient(120deg, ${v.a} 50%, ${v.c} 50%)` : v.id === 'carinegra' ? `linear-gradient(120deg, ${v.a} 50%, ${v.b} 50%)` : v.a }, onclick: () => { color[t] = v.id; pintar(); } })))), el('div', { class: 'acciones' }, el('button', { class: 'boton', disabled: sin || p.monedas < G.precio, onclick: () => { const a = A.traer(t, V.id, e); if (!a) return; suena(G.voz); aviso(`${a.nombre} ya está en ${otro ? 'su nueva casa' : 'la granja'}`); pintar(); } }, sin ? 'Sin sitio' : 'Traer ', !sin && dinero(G.precio)))); };
  const crias = () => E.de.filter(t => !GANADO[t].sinCrias).map(t => { const G = GANADO[t], n = A.parejas(t).length, tiene = p.granja.animales.filter(a => a.tipo === t).length; if (p.granja.cria === t && (p.granja.criaEn || A.tipoCasa(e)) === e) return el('p', { class: 'listo' }, `Mañana nacerá una cría de ${G.nombre.toLowerCase()}.`); if (tiene < 2) return null; return el('div', { class: 'articulo' }, el('div', {}, el('strong', {}, `Cría de ${G.nombre.toLowerCase()}`), el('span', {}, A.puedeCriar(t, e) ? `Nacerá mañana y crecerá en ${DIAS_CRIA} días.` : A.sitioEn(e) < 1 ? 'Hace falta una plaza libre.' : n < 2 ? `Hacen falta dos adultas con el ánimo por encima de ${FELIZ_CRIA} de 100.` : 'Ya hay otra cría en camino.')), el('div', { class: 'acciones' }, el('button', { class: 'boton', disabled: !A.puedeCriar(t, e), onclick: () => { A.criar(t, e); suena('amistad'); pintar(); } }, 'Preparar el nido'))); }).filter(Boolean);
  function pintar() {
    const y = hoja.scrollTop, n = A.nivelDe(e), l = A.deEdificio(e); if (!n) { hoja.replaceChildren(el('p', {}, E.texto), el('div', { class: 'fila' }, E.de.map(t => { const c = el('canvas', { width: 220, height: 200, class: 'cara', style: { width: '110px', height: '100px' } }); fotoBicho(c, t, GANADO[t].variedades[0], { giro: 0.6 }); return c; })), el('p', { class: 'nota' }, `Tienes ${p.monedas.toLocaleString('es-ES')} monedas. Caben ${E.niveles[0].plazas} al principio y luego se puede ampliar.`), el('div', { class: 'fila' }, obra())); return; }
    const cr = crias(); hoja.replaceChildren(...[el('div', { class: 'cabecera' }, el('p', {}, `${l.length} de ${A.plazas(e)} plazas ocupadas`), obra()), otro && e.startsWith('colmenar') === false && el('p', { class: 'nota', style: { flex: 'none' } }, 'Aquí salen a pastar solos por la mañana. Pon vallas con un portón alrededor si quieres que no se alejen.'), l.length ? el('div', { class: 'lista-animales' }, l.map(fila)) : el('p', { class: 'vacio' }, 'Todavía no vive nadie aquí. Trae al primero de la lista de abajo.'), el('div', { class: 'lista-animales' }, el('h3', {}, otro ? 'Traer aquí' : 'Traer a la granja'), E.de.map(traer)), cr.length && el('div', { class: 'lista-animales' }, el('h3', {}, 'Crías'), cr)].filter(Boolean)); hoja.scrollTop = y;
  }
  pintar(); const cerrar = abrirVentana({ titulo: E.nombre, clase: 'puesto edificio', contenido: hoja });
}

// ---------- Diario ----------
export function hojaAnimales(mundo, cerrar) {
  const p = juego.partida, g = p.granja, hoy = p.dia, siguiente = m => { const n = A.carino(m); return n >= 5 ? 'Te adora.' : `${m.p - CARINO[n]} de ${CARINO[n + 1] - CARINO[n]} para el siguiente corazón.`; };
  return [
    ...p.mascotas.map(m => el('article', { class: 'mision' }, carita(m, 72), el('div', {}, el('h3', {}, m.nombre, corazonesDe(m)), el('p', {}, `${siguiente(m)} ${A.carino(m) >= 2 ? MASCOTAS[m.tipo].ayudaYa : MASCOTAS[m.tipo].ayuda}`), el('div', { class: 'cuidados' }, [['Caricias', m.mimo], ['Juego', m.jugo], ['Premio', m.premio]].map(([t, d]) => el('span', { class: d === hoy ? 'si' : '' }, `${d === hoy ? '✓ ' : ''}${t}`))), el('p', { class: 'nota' }, `Premios que le gustan: ${MASCOTAS[m.tipo].premios.slice(0, 5).map(k => nombreDeCosa(k).toLowerCase()).join(', ')}.`)), el('button', { class: 'boton', onclick: () => { m.sigue = !m.sigue; mundo.animales.repartir(); cerrar(); aviso(m.sigue ? `${m.nombre} te sigue` : `${m.nombre} te espera en casa`); } }, m.sigue ? 'Que espere en casa' : 'Que me siga'))),
    !p.mascotas.length && el('p', { class: 'vacio' }, 'Todavía no tienes mascota. En el refugio, al suroeste de la plaza, hay perros, gatos y conejos. Adoptar no cuesta nada.'),
    ...g.animales.map(a => el('article', { class: 'mision' }, carita(a, 72), el('div', {}, el('h3', {}, a.nombre), el('p', {}, cuando(a)), barraAnimo(a), cuidados(a)), el('button', { class: 'boton', onclick: () => { cerrar(); abrirGanado(a, mundo); } }, 'Ficha'))),
    el('p', { class: 'nota' }, g.animales.length ? `Tienes ${total('pienso')} de pienso. Cada mañana: comedero, una caricia a cada animal y abrir la puerta del prado. Lo que más agradece cada uno sale en su ficha.` : 'Junto al refugio está la granja. Acércate a las estacas para construir un gallinero, un establo o un colmenar.')];
}

/** Aviso, una sola vez, de que el refugio ya está abierto. */
let recien = false; // una nota de Bruna por visita
export function contarNovedad() {
  const p = juego.partida; if (!p || p.tutorial >= 0) return;
  if (p.notaBruna && !recien && !p.crece.nota) { p.crece.nota = true; if (!estadoDe('v1')) luego(() => hablar({ nombre: 'Otra nota de Bruna', retrato: cara('bruna', 112), paginas: ['He colgado un plano en la plaza, junto al tablón. Con lo que recojas podemos levantar cosas para todo el pueblo.', 'Casas para gente nueva, una panadería, el camino a la playa... y hay una cueva que lleva cerrada un siglo. ¿Le echas un vistazo?'], opciones: [{ texto: '¡Vamos!', principal: true, accion: () => { aceptar('v1'); p.seguir = 'v1'; avisar('misiones'); aviso('Sigue la flecha hasta el plano de la plaza'); } }, { texto: 'Más tarde' }] })); }
  if (!p.notaBruna) { p.notaBruna = recien = true; if (!estadoDe('c1')) luego(() => hablar({ nombre: 'Una nota de Bruna', retrato: cara('bruna', 112), paginas: ['¡Buenas! Te he dejado un hacha y un pico en la puerta. Acércate a un árbol o a una roca, pulsa E y a trabajar.', 'Las tres parcelas con cuerdas son tuyas. Con madera, piedra y arcilla puedes levantar tu propia casa desde cero, pieza a pieza.'], opciones: [{ texto: '¡A por madera!', principal: true, accion: () => { aceptar('c1'); p.seguir = 'c1'; avisar('misiones'); aviso('Tala un roble o un pino: acércate y pulsa E'); } }, { texto: 'Más tarde' }] })); }
  if (p.novedad) return; p.novedad = true; if (p.mascotas.length || estadoDe('p1')) return;
  luego(() => hablar({ nombre: 'Una nota de Noor', retrato: cara('noor', 112), paginas: ['¡Hola! Ya hemos abierto el refugio. Hay perros, gatos y conejos que buscan casa, y adoptar no cuesta nada.', 'Además, el terreno de al lado es tuyo si lo quieres: caben gallinas, vacas, ovejas y abejas. ¿Te acercas a conocerlos?'], opciones: [{ texto: '¡Voy para allá!', principal: true, accion: () => { aceptar('p1'); p.seguir = 'p1'; avisar('misiones'); aviso('Sigue la flecha hasta el refugio'); } }, { texto: 'Más tarde' }] }));
}
