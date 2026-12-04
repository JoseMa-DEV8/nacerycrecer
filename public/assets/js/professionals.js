import { professionals, specialties } from '../data/professionals.js';
import { h, icon, img, $, param, euros, normaliza, debounce, enlaceBtn, boton, vacio, aviso, modal, noEncontrado } from './ui.js';
import { botonFav } from './favorites.js';
import { requiereSesion } from './auth.js';

export { professionals, specialties };
export const proPorId = id => professionals.find(p => p.id === id);

export function tarjetaPro(p) {
  return h('article', { class: 'tarjeta tarjeta--eleva' },
    h('a', { class: 'tarjeta__img', href: `profesional.html?id=${p.id}`, tabindex: '-1', 'aria-hidden': 'true' }, img(p.imagen, '', 400, 300)),
    botonFav('pro', p.id, p.nombre),
    h('div', { class: 'tarjeta__cuerpo' }, h('span', { class: 'etiqueta' }, p.especialidad),
      h('h3', {}, p.nombre), h('p', { class: 'suave' }, p.descripcion),
      h('p', { class: 'fila fila--entre' }, h('span', { class: 'precio' }, euros(p.precio)), h('span', { class: 'suave' }, `Disponibilidad simulada: ${p.disponibilidad.toLowerCase()}`)),
      h('div', { class: 'fila tarjeta__pie' }, enlaceBtn('Ver perfil', `profesional.html?id=${p.id}`, 'btn--suave btn--peq'), enlaceBtn('Reservar', `reservar.html?pro=${p.id}`, 'btn--peq', 'calendar'))));
}

function directorio() {
  const f = $('#filtros-pro'), lista = $('#lista-pro');
  const inicial = param('especialidad');
  if (specialties[inicial]) f.especialidad.value = inicial;
  f.q.value = param('q') || '';
  const pinta = () => {
    const q = normaliza(f.q.value.trim());
    const r = professionals.filter(p => normaliza(p.nombre).includes(q) && (!f.especialidad.value || p.tipo === f.especialidad.value));
    if (f.orden.value) r.sort((a, b) => (a.precio - b.precio) * (f.orden.value === 'asc' ? 1 : -1));
    $('#total-pro').textContent = `${r.length} ${r.length === 1 ? 'profesional' : 'profesionales'}`;
    lista.replaceChildren(...(r.length ? r.map(tarjetaPro) : [vacio('Sin resultados', 'Prueba con otro nombre o especialidad.', boton('Quitar filtros', () => { f.reset(); f.q.value = ''; f.especialidad.value = ''; pinta(); }))]));
  };
  f.addEventListener('input', debounce(pinta));
  f.addEventListener('submit', e => { e.preventDefault(); pinta(); });
  $('#buscador-portada')?.addEventListener('submit', e => { e.preventDefault(); f.q.value = e.target.q.value; pinta(); $('#directorio').scrollIntoView(); });
  pinta();
}

function ficha() {
  const main = $('main'), p = proPorId(param('id'));
  if (!p) return noEncontrado(main, 'este profesional', 'profesionales.html');
  document.title = `${p.nombre} · Nacer y Crecer`;
  const chatear = async () => {
    if (!requiereSesion()) return;
    const { abrirChat } = await import('./chat.js');
    abrirChat({ id: `pro-${p.id}`, tipo: 'profesional', nombre: p.nombre, avatar: p.imagen });
  };
  main.replaceChildren(h('section', { class: 'seccion contenedor' },
    h('p', {}, h('a', { href: 'profesionales.html' }, '← Volver al directorio')),
    h('div', { class: 'ficha' }, img(p.imagen, `Ilustración de ${p.nombre}`, 600, 600, { loading: 'eager' }),
      h('div', { class: 'pila' },
        h('div', {}, h('span', { class: 'etiqueta' }, p.especialidad), h('div', { class: 'fila fila--entre' }, h('h1', {}, p.nombre), botonFav('pro', p.id, p.nombre)), h('p', { class: 'lead' }, p.descripcion)),
        aviso('Perfil ficticio: el nombre, la experiencia, las valoraciones y la disponibilidad son simulados y no corresponden a credenciales reales.', 'shield-check'),
        h('div', { class: 'panel' }, h('h2', { class: 'h3' }, 'Presentación y experiencia'), h('p', {}, p.experiencia), h('h3', {}, 'Áreas de atención'), h('div', { class: 'fila' }, p.areas.map(a => h('span', { class: 'etiqueta' }, a)))),
        h('div', { class: 'panel fila fila--entre' }, h('div', {}, h('p', { class: 'precio' }, euros(p.precio)), h('p', { class: 'suave' }, `Consulta de ${p.duracion} minutos · pago simulado`)),
          h('div', { class: 'fila' }, enlaceBtn('Reservar consulta', `reservar.html?pro=${p.id}`, '', 'calendar'), boton('Abrir chat', chatear, 'btn--suave', 'message-circle'))),
        h('div', {}, h('h2', { class: 'h3' }, `Valoraciones de ejemplo · ${p.nota.toLocaleString('es-ES')} de 5`), p.opiniones.map(o => h('blockquote', { class: 'comentario' }, `«${o}» — Familia ficticia`)))))));
}

const pg = document.body.dataset.page;
if (pg === 'profesionales') {
  directorio();
  $('#inmediata').addEventListener('click', () => {
    if (!requiereSesion()) return;
    modal('Consulta inmediata de demostración', h('div', {}, h('p', {}, 'Representa el modelo previsto de atención 24/7. Se elegirá un profesional ficticio y pasarás a una sala de espera.'),
      aviso('No hay ningún profesional real conectado y no se ofrece asistencia sanitaria. Ante una emergencia, llama al 112.', 'triangle-alert'),
      enlaceBtn('Ir a la sala de espera', `videollamada.html?inmediata=${professionals[Math.floor(Math.random() * professionals.length)].id}`, 'btn--rosa', 'video')));
  });
}
if (pg === 'profesional') ficha();
