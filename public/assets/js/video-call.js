// Videollamada simulada: no accede a la cámara ni al micrófono.
import { proPorId } from './professionals.js';
import { citaPorId, actualizarCita, crearCita } from './appointments.js';
import { h, icon, img, $, param, isoLocal, boton, enlaceBtn, aviso, modal, toast, noEncontrado } from './ui.js';
import { haySesion, entrarDemo } from './auth.js';
import { abrirChat } from './chat.js';

function sala() {
  const caja = $('#sala');
  const cita = param('cita') ? citaPorId(param('cita')) : null;
  const inmediata = !cita && !param('cita');
  const p = proPorId(cita ? cita.pro : param('inmediata'));
  if (!haySesion()) return caja.replaceChildren(h('div', { class: 'vacio' }, h('h2', {}, 'Necesitas la sesión de demostración'), boton('Entrar en modo demostración', () => entrarDemo(null))));
  if (!p || (cita && cita.estado !== 'confirmada')) return noEncontrado($('main'), 'una consulta activa', 'panel.html#consultas');

  let reloj, espera, segundos = 0;
  const limpia = () => { clearInterval(reloj); clearTimeout(espera); };
  addEventListener('pagehide', limpia);

  function esperar() {
    const estado = h('p', { role: 'status' }, 'Preparando la sala virtual…');
    const entrar = h('button', { type: 'button', class: 'btn', disabled: true, onclick: llamada }, 'Entrar en la sala virtual');
    caja.replaceChildren(h('div', { class: 'panel sala' }, h('div', {},
      img(p.imagen, '', 150, 150, { class: 'pulso', loading: 'eager', style: 'margin:0 auto 2rem' }),
      h('h2', {}, `Sala de espera · ${p.nombre}`), estado,
      h('p', { class: 'escribiendo', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
      aviso('Simulación: no existe ningún profesional real conectado y no se ofrece asistencia sanitaria.', 'triangle-alert'), entrar)));
    espera = setTimeout(() => { estado.textContent = 'La sala de demostración está lista.'; entrar.disabled = false; $('.escribiendo', caja)?.remove(); }, 4000);
  }

  function llamada() {
    const tiempo = h('span', { role: 'timer' }, '00:00');
    const yo = h('div', { class: 'llamada__yo' }, 'Tu vista (simulada)');
    const alternador = (nombre, on, off, alCambiar) => {
      const b = h('button', { type: 'button', class: 'btn-ico', 'aria-pressed': 'false', 'aria-label': `Desactivar ${nombre}` }, icon(on));
      b.addEventListener('click', () => {
        const apagado = b.getAttribute('aria-pressed') !== 'true';
        b.setAttribute('aria-pressed', String(apagado)); b.setAttribute('aria-label', `${apagado ? 'Activar' : 'Desactivar'} ${nombre}`);
        b.replaceChildren(icon(apagado ? off : on)); toast(`${nombre[0].toUpperCase() + nombre.slice(1)} ${apagado ? 'desactivado' : 'activado'} (solo visual)`, 'info'); alCambiar?.(apagado);
      });
      return b;
    };
    caja.replaceChildren(h('div', { class: 'llamada paso-anim' },
      h('div', { class: 'llamada__info' }, h('strong', {}, `${p.nombre} · ${p.especialidad}`), tiempo),
      h('div', { class: 'llamada__video' }, img(p.imagen, `Ilustración de ${p.nombre}`, 600, 600, { loading: 'eager' }), yo),
      h('div', { class: 'llamada__barra' },
        alternador('micrófono', 'mic', 'mic-off'),
        alternador('cámara', 'video', 'video-off', off => { yo.textContent = off ? 'Cámara apagada (simulado)' : 'Tu vista (simulada)'; }),
        h('button', { type: 'button', class: 'btn-ico', 'aria-label': 'Abrir chat', onclick: () => abrirChat({ id: `pro-${p.id}`, tipo: 'profesional', nombre: p.nombre, avatar: p.imagen }) }, icon('message-circle')),
        boton('Finalizar llamada', finalizar, 'btn--rosa', 'phone-off'))),
      aviso('Videollamada de demostración: no se usan dispositivos reales ni hay nadie al otro lado.'));
    reloj = setInterval(() => { segundos++; tiempo.textContent = `${String(segundos / 60 | 0).padStart(2, '0')}:${String(segundos % 60).padStart(2, '0')}`; }, 1000);
  }

  function finalizar() {
    limpia();
    if (inmediata) {
      const ahora = new Date();
      crearCita({ pro: p.id, fecha: isoLocal(ahora), hora: ahora.toTimeString().slice(0, 5), modalidad: 'Videollamada', precio: 0, estado: 'finalizada' });
    } else actualizarCita(cita.id, { estado: 'finalizada' });
    const gracias = h('p', { role: 'status' });
    caja.replaceChildren(h('div', { class: 'panel centro paso-anim' }, h('div', { class: 'exito' }, icon('check')), h('h2', {}, 'Consulta de demostración finalizada'),
      h('p', {}, 'Valora la experiencia de la demostración (opcional):'),
      h('div', { class: 'fila centro', role: 'group', 'aria-label': 'Valoración' }, [1, 2, 3, 4, 5].map(n => h('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', 'aria-label': `${n} de 5`, onclick: e => {
        [...e.currentTarget.parentNode.children].forEach((c, i) => c.setAttribute('aria-pressed', String(i === n - 1)));
        if (cita) actualizarCita(cita.id, { valoracion: n });
        gracias.textContent = `Gracias. Has valorado la demostración con ${n} de 5.`;
      } }, icon('star'), String(n)))), gracias,
      h('div', { class: 'fila centro' }, enlaceBtn('Ir a mis consultas', 'panel.html#consultas'), enlaceBtn('Volver a profesionales', 'profesionales.html', 'btn--suave'))));
  }

  if (inmediata) esperar();
  else caja.replaceChildren(h('div', { class: 'panel centro' }, h('h2', {}, `Tu consulta con ${p.nombre}`), aviso('Sala de demostración sin profesional real ni asistencia sanitaria.'), boton('Pasar a la sala de espera', esperar, '', 'video')));
}
sala();
