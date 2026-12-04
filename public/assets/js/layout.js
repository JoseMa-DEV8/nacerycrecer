// Cabecera y pie reutilizables.
import { h, icon, img, modal, toast, boton, enlaceBtn, $, $$, fecha } from './ui.js';
import { haySesion, perfil, cerrarSesion } from './auth.js';
import { totalFavoritos } from './favorites.js';
import { get } from './storage.js';

const SERVICIOS = [['Pediatría', 'profesionales.html?especialidad=pediatria'], ['Matronas y lactancia', 'profesionales.html?especialidad=matronas'], ['Psicología perinatal', 'profesionales.html?especialidad=psicologia'], ['Preparación al parto', 'talleres.html'], ['Centros sanitarios', 'centros.html'], ['Nacer y Crecer Plus', 'plus.html']];
const MARKET = [['Todo el Marketplace', 'marketplace.html'], ['Productos recomendados', 'productos.html'], ['Segunda mano', 'segunda-mano.html'], ['Favoritos', 'panel.html#favoritos']];
const GRUPOS = { servicios: ['profesionales', 'profesional', 'reservar', 'videollamada', 'talleres', 'centros', 'plus'], marketplace: ['marketplace', 'productos', 'producto', 'segunda-mano', 'anuncio', 'publicar'], comunidad: ['comunidad', 'publicacion'], guias: ['guias', 'articulo'], inicio: ['index'], nosotros: ['nosotros'] };

const pagina = () => document.body.dataset.page;
const en = g => GRUPOS[g].includes(pagina());
const logo = () => h('a', { class: 'logo', href: 'index.html', 'aria-label': 'Nacer y Crecer, inicio' },
  h('img', { src: 'assets/img/branding/logo-simbolo.webp', alt: '', width: 50, height: 42 }),
  h('img', { src: 'assets/img/branding/logo-texto.webp', alt: 'Nacer y Crecer', width: 140, height: 22 }));
const link = (t, href, g) => h('li', {}, h('a', { href, 'aria-current': en(g) ? 'page' : null }, t));

function desplegable(texto, grupo, enlaces) {
  const id = 'sub-' + grupo;
  const li = h('li', {},
    h('button', { type: 'button', class: en(grupo) ? 'activo' : '', 'aria-expanded': 'false', 'aria-controls': id, onclick: () => {
      const abre = !li.classList.contains('abierto'); cierraSubmenus(); abrir(li, abre);
    } }, texto, icon('chevron-down')),
    h('ul', { class: 'sub', id }, enlaces.map(([t, u]) => h('li', {}, h('a', { href: u }, t)))));
  return li;
}
function abrir(li, si) { li.classList.toggle('abierto', si); li.querySelector('button').setAttribute('aria-expanded', String(si)); }
function cierraSubmenus() { $$('.menu .abierto').forEach(li => abrir(li, false)); }

function notificaciones() {
  const citas = get('appointments', []).filter(c => c.estado === 'confirmada');
  const lista = [
    ...citas.map(c => [`Consulta confirmada el ${fecha(c.fecha)} a las ${c.hora}.`, 'panel.html#consultas']),
    get('subscription', { plus: false }).plus && ['Tu plan Plus de demostración está activo.', 'panel.html#suscripcion'],
    ['Te damos la bienvenida a la comunidad.', 'comunidad.html']
  ].filter(Boolean);
  modal('Notificaciones', h('ul', {}, lista.map(([t, u]) => h('li', {}, h('a', { href: u }, t)))));
}

function acciones() {
  const total = totalFavoritos();
  const fav = h('a', { class: 'btn-ico acc-fav', href: 'panel.html#favoritos', 'aria-label': `Favoritos (${total})` }, icon('heart'), total > 0 && h('span', { class: 'contador' }, String(total)));
  if (!haySesion()) return [fav, h('a', { class: 'btn btn--suave btn--peq solo-ancho', href: 'acceso.html' }, 'Iniciar sesión'), h('a', { class: 'btn btn--rosa btn--peq', href: 'acceso.html#registro' }, 'Únete gratis')];
  const p = perfil();
  return [fav, h('button', { type: 'button', class: 'btn-ico', 'aria-label': 'Notificaciones', onclick: notificaciones }, icon('bell')),
    h('a', { href: 'panel.html', 'aria-label': `Mi panel, ${p.nombre}` }, h('img', { class: 'avatar', src: p.avatar, alt: '', width: 44, height: 44 })),
    h('a', { class: 'btn btn--peq solo-ancho', href: 'panel.html' }, 'Mi panel')];
}

function cabecera() {
  const nav = h('nav', { class: 'nav', id: 'nav', 'aria-label': 'Principal' }, h('ul', { class: 'menu' },
    link('Inicio', 'index.html', 'inicio'), desplegable('Servicios', 'servicios', SERVICIOS), link('Comunidad', 'comunidad.html', 'comunidad'),
    desplegable('Marketplace', 'marketplace', MARKET), link('Guías y consejos', 'guias.html', 'guias'), link('Sobre nosotras', 'nosotros.html', 'nosotros'),
    h('li', { class: 'extra' }, h('a', { href: haySesion() ? 'panel.html' : 'acceso.html' }, haySesion() ? 'Mi panel' : 'Iniciar sesión')),
    !haySesion() && h('li', { class: 'extra' }, h('a', { href: 'acceso.html#registro' }, 'Únete gratis')),
    haySesion() && h('li', { class: 'extra' }, h('button', { type: 'button', onclick: cerrarSesion }, 'Cerrar sesión'))));
  const zona = h('div', { class: 'acciones' });
  const burger = h('button', { type: 'button', class: 'btn-ico hamburguesa', 'aria-label': 'Abrir menú', 'aria-expanded': 'false', 'aria-controls': 'nav' }, icon('menu'));
  const menu = si => {
    nav.classList.toggle('abierta', si); burger.setAttribute('aria-expanded', String(si));
    burger.setAttribute('aria-label', si ? 'Cerrar menú' : 'Abrir menú'); burger.replaceChildren(icon(si ? 'x' : 'menu'));
  };
  burger.addEventListener('click', () => menu(!nav.classList.contains('abierta')));
  const pinta = () => zona.replaceChildren(...acciones(), burger);
  pinta();
  const header = h('header', { class: 'cabecera' }, h('div', { class: 'cabecera__in' }, logo(), nav, zona));
  document.addEventListener('nc:cambio', e => { if (['favorites', 'profile', 'session'].includes(e.detail)) pinta(); });
  document.addEventListener('click', e => {
    if (!e.target.closest('.menu li')) cierraSubmenus();
    if (!header.contains(e.target) && e.target.isConnected) menu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const abierto = $('.menu .abierto button', header);
    cierraSubmenus(); abierto?.focus();
    if (nav.classList.contains('abierta')) { menu(false); burger.focus(); }
  });
  const scroll = () => header.classList.toggle('con-scroll', scrollY > 8);
  addEventListener('scroll', scroll, { passive: true }); scroll();
  return header;
}

const demo = (texto, mensaje) => h('li', {}, h('button', { type: 'button', class: 'enlace', onclick: () => toast(mensaje, 'info') }, texto));
const legal = (titulo, texto) => h('li', {}, h('button', { type: 'button', class: 'enlace', onclick: () => modal(titulo, h('p', {}, texto)) }, titulo));
const columna = (t, items) => h('div', {}, h('h4', {}, t), h('ul', {}, items));
const li = ([t, u]) => h('li', {}, h('a', { href: u }, t));

function pie() {
  return h('footer', { class: 'pie' }, h('div', { class: 'contenedor' },
    h('div', { class: 'pie__grid' },
      h('div', {}, img('assets/img/branding/logo-completo.webp', 'Logotipo de Nacer y Crecer', 130, 126, { class: 'pie__logo' }), h('p', {}, h('strong', {}, 'Cuidamos de quienes cuidan.'))),
      columna('Explora', [['Comunidad', 'comunidad.html'], ['Marketplace', 'marketplace.html'], ['Guías y consejos', 'guias.html'], ['Sobre nosotras', 'nosotros.html'], ['Contacto y ayuda', 'contacto.html']].map(li)),
      columna('Servicios', SERVICIOS.map(li)),
      columna('Legal y redes', [
        legal('Aviso legal', 'Nacer y Crecer es un prototipo académico sin actividad comercial. No presta servicios sanitarios ni realiza ventas.'),
        legal('Privacidad', 'Los datos de demostración se guardan únicamente en este navegador y puedes borrarlos desde Ajustes. No introduzcas datos personales reales.'),
        ...['Instagram', 'TikTok', 'LinkedIn'].map(r => demo(`${r} (demo)`, `El perfil de ${r} es un elemento de demostración: no existe una cuenta real.`))])),
    h('p', { class: 'pie__legal' }, 'Proyecto académico de la Universidad de Castilla-La Mancha. Prototipo con profesionales, productos y datos ficticios. No ofrece asistencia sanitaria: ante una emergencia, llama al 112.')));
}

export function initLayout() {
  const main = $('main');
  main.id = 'contenido';
  document.body.prepend(h('a', { class: 'salto', href: '#contenido' }, 'Saltar al contenido'),
    h('div', { class: 'aviso-proto' }, 'Prototipo académico · Todas las operaciones son simuladas'), cabecera());
  main.after(pie());
}
