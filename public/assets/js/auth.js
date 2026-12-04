// Sesión ficticia: solo un estado local, sin autenticación real ni contraseñas.
import { get, set, remove } from './storage.js';
import { h, modal, boton, enlaceBtn } from './ui.js';

export const AVATARES = [1, 2, 3, 4, 5, 6].map(i => `assets/img/comunidad/avatar-${i}.svg`);
const LAURA = { nombre: 'Laura Martínez', avatar: AVATARES[0] };

export const haySesion = () => get('session', { activa: false }).activa === true;
export const perfil = () => get('profile', LAURA);
export const nombrePila = () => perfil().nombre.split(' ')[0];

export function iniciarSesion(datos) {
  if (datos) set('profile', datos);
  set('session', { activa: true });
}
export function entrarDemo(destino = 'panel.html') {
  iniciarSesion(LAURA);
  if (destino) location.href = destino; else location.reload();
}
export function cerrarSesion() { remove('session'); location.href = 'index.html'; }

export function requiereSesion() {
  if (haySesion()) return true;
  modal('Entra en la demostración', h('div', {},
    h('p', {}, 'Para continuar necesitas una sesión de demostración. No se piden contraseñas ni datos reales.'),
    h('div', { class: 'fila' }, boton('Entrar en modo demostración', () => entrarDemo(null), 'btn--rosa'),
      enlaceBtn('Crear perfil ficticio', 'acceso.html#registro', 'btn--suave'))));
  return false;
}
