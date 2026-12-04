// Panel privado: reutiliza la lógica de cada módulo.
import { get, set, resetDemo } from './storage.js';
import { h, icon, img, $, $$, fecha, boton, enlaceBtn, vacio, aviso, confirmar, campo, formulario, eligeImagen, toast } from './ui.js';
import { haySesion, perfil, nombrePila, entrarDemo, cerrarSesion, AVATARES } from './auth.js';
import { favoritos, totalFavoritos } from './favorites.js';
import { citas, filaCita } from './appointments.js';
import { montarCalendario } from './calendar.js';
import { montarChat, conversaciones, TIPOS } from './chat.js';
import { professionals, tarjetaPro } from './professionals.js';
import { products, tarjetaProducto, tarjetaAnuncio, anuncios, cambiarEstado, borrarAnuncio } from './marketplace.js';
import { guides, tarjetaGuia } from './guides.js';
import { publicaciones, tarjetaPost, editarPublicacion, borrarPublicacion } from './community.js';
import { controlesPlus, suscripcion } from './plus.js';

const SECCIONES = [['inicio', 'Panel', 'layout-dashboard'], ['bebe', 'Mi bebé', 'baby'], ['consultas', 'Mis consultas', 'stethoscope'], ['calendario', 'Calendario', 'calendar'], ['favoritos', 'Favoritos', 'heart'], ['mensajes', 'Mensajes', 'message-circle'], ['publicaciones', 'Mis publicaciones', 'users'], ['anuncios', 'Mis anuncios', 'tag'], ['suscripcion', 'Mi suscripción', 'crown'], ['ajustes', 'Ajustes', 'settings']];
const HITOS = ['Sonríe cuando le hablan', 'Sostiene la cabeza', 'Se gira sobre sí mismo', 'Se mantiene sentado con apoyo', 'Prueba sus primeros balbuceos', 'Gatea', 'Dice adiós con la mano'];
const bebe = () => get('baby', { nombre: 'Mateo', meses: 6, hitos: [0, 1, 2] });
const misAnuncios = () => anuncios().filter(a => a.vendedor === 'yo');
const misPosts = () => publicaciones().filter(p => p.autor === 'yo');
const titulo = (t, ...extra) => h('div', { class: 'fila fila--entre' }, h('h1', {}, t), ...extra);
const tarjetaBebe = () => h('div', { class: 'panel tono-azul bebe' }, img('assets/img/comunidad/avatar-bebe.svg', '', 96, 96, { class: 'avatar avatar--l' }), h('div', {}, h('h2', { class: 'h3' }, `${bebe().nombre} · ${bebe().meses} meses`), h('p', {}, 'Etapa actual: descubriendo el mundo (perfil ficticio).'), enlaceBtn('Ver perfil del bebé', '#bebe', 'btn--suave btn--peq')));

const VISTAS = {
  inicio() {
    const prox = citas().filter(c => c.estado === 'confirmada');
    const acceso = (t, n, href, tono, ico) => h('a', { class: `acceso-r tono-${tono}`, href }, icon(ico), h('strong', {}, String(n)), t);
    return [h('h1', {}, `¡Hola, ${nombrePila()}! Un día más creciendo juntos`), tarjetaBebe(),
      h('div', { class: 'accesos' }, acceso('Consultas activas', prox.length, '#consultas', 'azul', 'stethoscope'), acceso('Citas en calendario', citas().filter(c => c.estado !== 'cancelada').length, '#calendario', 'lila', 'calendar'), acceso('Favoritos', totalFavoritos(), '#favoritos', 'rosa', 'heart'), acceso('Conversaciones', conversaciones().length, '#mensajes', 'menta', 'message-circle'), acceso('Mis anuncios', misAnuncios().length, '#anuncios', 'crema', 'tag'), acceso('Mis publicaciones', misPosts().length, '#publicaciones', 'azul', 'users')),
      h('div', { class: 'panel' }, h('h2', { class: 'h3' }, 'Próximas consultas'), prox.length ? prox.map(c => filaCita(c, render)) : [h('p', { class: 'suave' }, 'Todavía no tienes consultas reservadas.'), enlaceBtn('Buscar profesional', 'profesionales.html', 'btn--peq')]),
      h('div', { class: 'panel' }, h('h2', { class: 'h3' }, suscripcion().plus ? 'Tienes Nacer y Crecer Plus' : 'Estás en el plan gratuito'), enlaceBtn('Gestionar suscripción', '#suscripcion', 'btn--suave btn--peq', 'crown'))];
  },
  bebe() {
    const b = bebe();
    return [titulo('Mi bebé'), tarjetaBebe(), h('div', { class: 'panel' }, h('h2', { class: 'h3' }, 'Pequeños hitos'), h('p', { class: 'suave' }, `${b.hitos.length} de ${HITOS.length} marcados. Son ejemplos para recordar momentos, no una valoración del desarrollo.`),
      HITOS.map((t, i) => h('label', { class: 'hito' }, h('input', { type: 'checkbox', checked: b.hitos.includes(i), onchange: e => { const x = bebe(); x.hitos = e.target.checked ? [...x.hitos, i] : x.hitos.filter(n => n !== i); set('baby', x); render(); $$('.hito input')[i].focus(); } }), t)))];
  },
  consultas() {
    const orden = [...citas()].sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora));
    const act = orden.filter(c => c.estado === 'confirmada'), hist = orden.filter(c => c.estado !== 'confirmada').reverse();
    return [titulo('Mis consultas', enlaceBtn('Nueva reserva', 'profesionales.html', 'btn--peq', 'plus')),
      h('div', { class: 'panel' }, h('h2', { class: 'h3' }, 'Activas'), act.length ? act.map(c => filaCita(c, render)) : h('p', { class: 'suave' }, 'No tienes consultas activas.')),
      h('div', { class: 'panel' }, h('h2', { class: 'h3' }, 'Historial'), hist.length ? hist.map(c => filaCita(c, render)) : h('p', { class: 'suave' }, 'Aún no hay historial.'))];
  },
  calendario() { const c = h('div'); montarCalendario(c); return [titulo('Calendario'), c]; },
  favoritos() {
    const f = favoritos();
    const grupos = [['Profesionales', professionals, f.pro, tarjetaPro], ['Productos', products, f.producto, tarjetaProducto], ['Segunda mano', anuncios(), f.anuncio, tarjetaAnuncio], ['Publicaciones', publicaciones(), f.post, p => tarjetaPost(p)], ['Guías', guides, f.guia, tarjetaGuia]]
      .map(([t, datos, ids, pintar]) => [t, datos.filter(x => ids.includes(x.id)), pintar]).filter(g => g[1].length);
    return [titulo('Favoritos'), ...(grupos.length ? grupos.map(([t, l, pintar]) => h('section', {}, h('h2', { class: 'h3' }, `${t} (${l.length})`), h('div', { class: 'grid' }, l.map(x => pintar(x))))) : [vacio('Aún no tienes favoritos', 'Pulsa el corazón en cualquier ficha para guardarla.', enlaceBtn('Explorar productos', 'productos.html'))])];
  },
  mensajes() {
    const caja = h('div'); let tipo = '';
    const filtros = h('div', { class: 'fila', role: 'group', 'aria-label': 'Tipo de conversación' });
    const pinta = () => { filtros.replaceChildren(...[['', 'Todas'], ...Object.entries(TIPOS)].map(([k, t]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(tipo === k), onclick: () => { tipo = k; pinta(); } }, t))); montarChat(caja, { tipo }); };
    pinta();
    return [titulo('Mensajes'), filtros, caja];
  },
  publicaciones() {
    const l = misPosts();
    return [titulo('Mis publicaciones', boton('Crear publicación', () => editarPublicacion(null, render), 'btn--peq', 'plus')),
      ...(l.length ? l.map(p => h('div', { class: 'panel cita' }, h('span', { class: 'burbuja-ico tono-azul' }, icon('message-circle')), h('div', {}, h('a', { href: `publicacion.html?id=${p.id}` }, h('strong', {}, p.titulo)), h('div', { class: 'suave' }, `${fecha(p.fecha)}${p.anonimo ? ' · anónima' : ''}`)),
        h('div', { class: 'fila' }, boton('Editar', () => editarPublicacion(p, render), 'btn--suave btn--peq'), boton('Eliminar', () => borrarPublicacion(p, render), 'btn--suave btn--peq')))) : [vacio('No has publicado nada todavía', 'Comparte tu experiencia con la comunidad.', enlaceBtn('Ir a la comunidad', 'comunidad.html'))])];
  },
  anuncios() {
    const l = misAnuncios();
    return [titulo('Mis anuncios', enlaceBtn('Publicar artículo', 'publicar.html', 'btn--peq', 'plus')),
      ...(l.length ? l.map(a => {
        const sel = h('select', { class: 'entrada', style: 'width:auto', 'aria-label': `Estado de ${a.titulo}`, onchange: e => { cambiarEstado(a.id, e.target.value); toast('Estado actualizado'); render(); } }, ['disponible', 'reservado', 'vendido'].map(x => h('option', { value: x, selected: x === a.estado }, x)));
        return h('div', { class: 'panel cita' }, img(a.imagen, '', 72, 72, { style: 'border-radius:12px;width:72px' }), h('div', {}, h('a', { href: `anuncio.html?id=${a.id}` }, h('strong', {}, a.titulo)), h('div', { class: 'suave' }, `${a.precio} € · ${a.condicion}`)),
          h('div', { class: 'fila' }, sel, enlaceBtn('Editar', `publicar.html?id=${a.id}`, 'btn--suave btn--peq'), boton('Eliminar', () => borrarAnuncio(a, render), 'btn--suave btn--peq')));
      }) : [vacio('Todavía no tienes anuncios', 'Da una segunda vida a lo que ya no usáis.', enlaceBtn('Publicar artículo', 'publicar.html'))])];
  },
  suscripcion() { return [titulo('Mi suscripción'), h('div', { class: 'panel' }, h('h2', { class: 'h3' }, 'Nacer y Crecer Plus · 2,99 € al mes'), controlesPlus(render), aviso('Suscripción simulada, sin cobros ni renovaciones.'), h('a', { href: 'plus.html' }, 'Comparar planes'))]; },
  ajustes() {
    const p = perfil();
    const form = h('form', { class: 'panel pila' }, campo('Nombre ficticio', 'nombre', { required: true, minlength: '2', maxlength: '40', valor: p.nombre }), eligeImagen('avatar', AVATARES, p.avatar, 'Avatar de ejemplo'), h('button', { type: 'submit', class: 'btn' }, 'Guardar cambios'));
    formulario(form, v => { set('profile', { nombre: v.nombre, avatar: v.avatar || p.avatar }); toast('Perfil actualizado'); });
    return [titulo('Ajustes'), form, h('div', { class: 'panel' }, h('h2', { class: 'h3' }, 'Sesión y datos'), h('div', { class: 'fila' }, boton('Cerrar sesión', cerrarSesion, 'btn--suave', 'log-out'),
      boton('Restablecer demostración', () => confirmar({ titulo: 'Restablecer los datos', texto: 'Se borrarán las citas, publicaciones, anuncios, favoritos y ajustes de Nacer y Crecer en este navegador.', ok: 'Restablecer datos', alAceptar: () => { resetDemo(); location.href = 'index.html'; } }), 'btn--rosa', 'refresh-cw')))];
  }
};

const actual = () => VISTAS[location.hash.slice(1)] ? location.hash.slice(1) : 'inicio';
function render() {
  const s = actual();
  $$('.lateral a').forEach(a => a.setAttribute('aria-current', a.hash === `#${s}` ? 'page' : 'false'));
  $('#vista').replaceChildren(...VISTAS[s]());
}
function panel() {
  const main = $('main');
  if (!haySesion()) return main.replaceChildren(h('section', { class: 'seccion contenedor estrecho' }, vacio('Tu panel te espera', 'Inicia la demostración para ver tu área privada. No necesitas contraseña.', h('div', { class: 'fila centro' }, boton('Entrar en modo demostración', () => entrarDemo(null), 'btn--rosa'), enlaceBtn('Crear perfil ficticio', 'acceso.html#registro', 'btn--suave')))));
  main.replaceChildren(h('div', { class: 'contenedor app' }, h('nav', { class: 'lateral', 'aria-label': 'Panel privado' }, SECCIONES.map(([id, t, i]) => h('a', { href: `#${id}` }, icon(i), t))), h('div', { id: 'vista', class: 'pila' })));
  addEventListener('hashchange', () => { render(); scrollTo({ top: 0 }); $('.lateral [aria-current=page]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
  render();
}
panel();
