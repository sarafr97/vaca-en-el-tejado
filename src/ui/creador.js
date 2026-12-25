// Creador de personaje: se usa al empezar y, después, para cambiar de aspecto.
import * as A from '../datos/apariencia.js';
import { el, elegir } from '../nucleo/util.js';
import { juego } from '../nucleo/estado.js';
import { retrato } from '../tres/estudio.js';
import { abrirVentana } from './ventana.js';
import { ICONOS } from './iconos.js';

/** inicial: datos de partida; nuevo: si es una partida nueva; listo(datos) al aceptar. */
export function abrirCreador({ inicial, nuevo, otra, listo, alCancelar }) { // otra: una persona más en una partida que ya existe
  const d = { nombre: '', talento: 'huerta', pueblo: 'Brisalta', ...inicial, apariencia: { ...A.APARIENCIA_INICIAL, ...inicial?.apariencia } };
  let vuelta = 0.35, giro = 0.35, pestana = 0, aceptado = false;
  const modelo = el('canvas', { width: 420, height: 560, role: 'img', 'aria-label': 'Vista previa del personaje. Arrastra para girarlo.', style: { 'touch-action': 'none', cursor: 'grab' }, onpointermove: e => { if (e.buttons || e.pointerType === 'touch') vuelta += (e.movementX || 0) * 0.012; } });
  const panel = el('div', { class: 'opciones-creador' }), pestanas = el('div', { class: 'pestanas', role: 'tablist' });

  const tengo = l => l.filter(o => !o.telar || juego.partida?.prendas.includes(o.id));
  // Animación de la vista previa
  const t0 = performance.now(); let cuadro;
  const animar = t => {
    const s = (t - t0) / 1000; giro += (vuelta - giro) * 0.14; retrato(modelo, d.apariencia, { giro, anda: Math.max(0, Math.min(1, (s % 6 - 4) * 4)) * (s % 6 > 5.8 ? 0 : 1), t: s });
    cuadro = requestAnimationFrame(animar);
  };
  cuadro = requestAnimationFrame(animar);

  // Grupo de opciones: muestras de color o miniaturas del personaje
  function grupo(titulo, lista, campo, { enfoque, prueba } = {}) {
    const botones = lista.map((o, i) => {
      const valor = o.id ?? o, elige = () => { d.apariencia[campo] = valor; pintar(); panel.querySelector(`[data-k="${campo}${i}"]`)?.focus({ preventScroll: true }); };
      const props = { type: 'button', 'data-k': campo + i, 'aria-pressed': String(d.apariencia[campo] === valor), onclick: elige };
      if (!o.id) return el('button', { ...props, class: 'color', 'aria-label': `${titulo} ${i + 1}`, style: { '--c': o } });
      const mini = el('canvas', { width: 116, height: enfoque === 'cara' ? 116 : 150 });
      retrato(mini, { ...d.apariencia, ...prueba, [campo]: valor }, { enfoque, giro: campo === 'peinado' ? 0.75 : campo === 'detalle' && valor === 'mochila' ? 2.4 : undefined });
      return el('button', { ...props, class: 'mini' }, mini, el('span', {}, o.nombre));
    });
    return el('fieldset', {}, el('legend', {}, titulo), el('div', { class: lista[0].id ? 'minis' : 'colores' }, botones));
  }
  const campo = (id, texto, clave, max, ejemplo) => el('label', { class: 'campo', for: id }, texto, el('input', { id, maxlength: max, placeholder: ejemplo, autocomplete: 'off', spellcheck: 'false', value: d[clave], oninput: e => { d[clave] = e.target.value; e.target.removeAttribute('aria-invalid'); } }));

  const PAGINAS = [
    ['Cara y pelo', () => [grupo('Piel', A.PIELES, 'piel'), grupo('Peinado', A.PEINADOS, 'peinado', { enfoque: 'cara', prueba: { sombrero: 'nada' } }), grupo('Color de pelo', A.COLORES_PELO, 'pelo')]],
    ['Ropa', () => [grupo('Prenda', A.ROPAS, 'ropa', {}), grupo('Color de la ropa', A.COLORES_ROPA, 'colorRopa')]],
    ['Accesorios', () => [grupo('En la cabeza', tengo(A.SOMBREROS), 'sombrero', { enfoque: 'cara' }), grupo('Otro detalle', tengo(A.DETALLES), 'detalle', {}), grupo('Color de los accesorios', A.COLORES_ROPA, 'colorAccesorio')]],
    ['Nombre y talento', () => [campo('nombre', 'Nombre', 'nombre', 14, 'Escribe un nombre'), nuevo && !otra && campo('pueblo', 'Nombre del pueblo', 'pueblo', 18, 'Brisalta'),
      el('fieldset', {}, el('legend', {}, 'Talento'), el('div', { class: 'talentos' }, A.TALENTOS.map(t => el('button', { type: 'button', 'data-k': t.id, 'aria-pressed': String(d.talento === t.id), onclick: () => { d.talento = t.id; pintar(); panel.querySelector(`[data-k="${t.id}"]`).focus(); } }, el('strong', {}, t.nombre), el('span', {}, t.texto)))))]],
  ];
  const aceptar = el('button', { class: 'boton principal', onclick: () => {
    if (pestana < PAGINAS.length - 1 && nuevo) { pestana++; pintar(); panel.scrollTop = 0; return; }
    if (!d.nombre.trim()) { pestana = PAGINAS.length - 1; pintar(); const n = panel.querySelector('#nombre'); n.setAttribute('aria-invalid', 'true'); n.placeholder = 'Falta el nombre'; n.focus(); return; }
    aceptado = true; cerrar(); listo({ ...d, nombre: d.nombre.trim(), pueblo: d.pueblo.trim() || 'Brisalta' });
  } });
  function pintar() {
    pestanas.replaceChildren(...PAGINAS.map(([t], i) => el('button', { type: 'button', role: 'tab', 'aria-selected': String(i === pestana), onclick: () => { pestana = i; pintar(); pestanas.children[i].focus(); } }, t)));
    panel.replaceChildren(...PAGINAS[pestana][1]().filter(Boolean));
    aceptar.textContent = !nuevo ? 'Guardar cambios' : pestana < PAGINAS.length - 1 ? 'Siguiente' : otra ? 'Que venga' : 'Llegar al pueblo';
  }
  const alAzar = () => { const a = d.apariencia, u = l => { const x = elegir(l); return x.id ?? x; }; Object.assign(a, { piel: u(A.PIELES), peinado: u(A.PEINADOS), pelo: u(A.COLORES_PELO), ropa: u(A.ROPAS), colorRopa: u(A.COLORES_ROPA), sombrero: u(tengo(A.SOMBREROS)), detalle: u(tengo(A.DETALLES)), colorAccesorio: u(A.COLORES_ROPA) }); pintar(); };
  const gira = n => () => { vuelta += n * Math.PI / 4; };
  pintar();
  const cerrar = abrirVentana({
    titulo: otra ? '¿Quién viene a vivir?' : nuevo ? 'Crea tu personaje' : 'Cambiar de aspecto', clase: 'creador', alCerrar: () => { cancelAnimationFrame(cuadro); if (!aceptado) alCancelar?.(); },
    contenido: el('div', { class: 'cuerpo-creador' },
      el('div', { class: 'modelo' }, modelo, el('div', { class: 'giros' }, el('button', { class: 'redondo', 'aria-label': 'Girar a la izquierda', svg: ICONOS.girarI, onclick: gira(-1) }), el('button', { class: 'boton', onclick: alAzar }, 'Al azar'), el('button', { class: 'redondo', 'aria-label': 'Girar a la derecha', svg: ICONOS.girarD, onclick: gira(1) }))),
      el('div', { class: 'lado-creador' }, pestanas, panel, el('footer', {}, aceptar))),
  });
}
