// Acceso, talleres, centros, contacto y portada del Marketplace.
import { h, icon, $, $$, param, boton, aviso, modal, formulario, toast, acordeon } from './ui.js';
import { iniciarSesion, haySesion, perfil, cerrarSesion } from './auth.js';

const pg = document.body.dataset.page;

if (pg === 'acceso') {
  const login = $('#login'), registro = $('#registro');
  const pinta = () => {
    const reg = location.hash === '#registro';
    login.hidden = reg; registro.hidden = !reg;
    $$('[data-vista]').forEach(a => a.setAttribute('aria-pressed', String((a.dataset.vista === 'registro') === reg)));
  };
  addEventListener('hashchange', pinta); pinta();
  $$('[data-vista]').forEach(b => b.addEventListener('click', () => { history.replaceState(null, '', '#' + b.dataset.vista); pinta(); }));
  if (haySesion()) $('#sesion').replaceChildren(h('div', { class: 'alerta' }, icon('user'), h('span', {}, `Ya tienes una sesión como ${perfil().nombre}. `, h('a', { href: 'panel.html' }, 'Ir al panel'), ' · ', h('button', { type: 'button', class: 'enlace', onclick: cerrarSesion }, 'Cerrar sesión'))));
  formulario(registro, v => { iniciarSesion({ nombre: v.nombre, avatar: v.avatar }); location.href = 'panel.html'; });
  formulario(login, () => { iniciarSesion(); location.href = 'panel.html'; });
}

if (pg === 'talleres') {
  const { workshops } = await import('../data/workshops.js');
  $('#lista').replaceChildren(...workshops.map(t => h('article', { class: 'panel' }, h('span', { class: 'burbuja-ico tono-rosa' }, icon(t.icono)), h('h2', { class: 'h3 mt' }, t.titulo), h('p', {}, t.descripcion), h('p', { class: 'suave' }, `${t.formato} · ${t.precio}`),
    boton('Más información', () => modal(t.titulo, h('div', {}, h('p', {}, t.descripcion), aviso('Taller de demostración: no hay inscripciones, fechas ni cobros reales.'))), 'btn--suave btn--peq'))));
}

if (pg === 'centros') {
  const { centers } = await import('../data/centers.js');
  $('#lista').replaceChildren(...centers.map(c => h('article', { class: 'panel' }, h('span', { class: 'burbuja-ico tono-azul' }, icon('hospital')), h('h2', { class: 'h3 mt' }, c.nombre), h('p', { class: 'suave fila' }, icon('map-pin'), c.ubicacion), h('p', {}, c.descripcion), h('div', { class: 'fila' }, c.especialidades.map(e => h('span', { class: 'etiqueta' }, e))))));
}

if (pg === 'contacto') {
  $('#faq').replaceChildren(acordeon([
    ['¿Podéis resolver una duda médica?', 'No. Esta web no presta asistencia sanitaria. Consulta con tu equipo sanitario y, ante una emergencia, llama al 112.'],
    ['¿Dónde se guardan mis datos de prueba?', 'Solo en este navegador. No se sincronizan entre dispositivos ni se envían a ningún servidor.'],
    ['¿Cómo borro la demostración?', 'Entra en tu panel, abre Ajustes y pulsa «Restablecer demostración».'],
    ['¿Los profesionales y productos son reales?', 'No. Todos son ficticios y sirven para presentar el modelo de negocio.']
  ]));
  const form = $('#contacto'), ok = $('#contacto-ok');
  formulario(form, () => { form.reset(); form.hidden = true; ok.hidden = false; toast('Formulario de demostración completado'); ok.focus(); });
  $('#otro').addEventListener('click', () => { ok.hidden = true; form.hidden = false; });
}
