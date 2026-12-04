import { posts as POSTS, comments as COMMENTS, categories, groups } from '../data/posts.js';
import { families } from '../data/families.js';
import { get, set, nuevoId } from './storage.js';
import { h, icon, img, $, param, fecha, isoLocal, normaliza, debounce, boton, enlaceBtn, vacio, aviso, modal, confirmar, campo, formulario, eligeImagen, toast, noEncontrado } from './ui.js';
import { haySesion, perfil, requiereSesion } from './auth.js';
import { botonFav, quitarFavorito } from './favorites.js';

export const publicaciones = () => get('posts', POSTS);
const comentarios = () => get('comments', COMMENTS);
const ocultas = () => get('hidden', []);
const categoria = id => categories.find(c => c.id === id) || categories[0];
const FOTOS = ['', 'assets/img/comunidad/foto-habitacion.svg', 'assets/img/comunidad/foto-juego.svg', 'assets/img/comunidad/foto-paseo.svg'];
const REACCIONES = [['encanta', 'Me encanta', '💛'], ['acompano', 'Te acompaño', '🤝'], ['enhorabuena', 'Enhorabuena', '🎉']];
let repintar = () => {};

export function autorDe(x) {
  if (x.anonimo) return { nombre: 'Familia anónima', avatar: 'assets/img/comunidad/avatar-anonimo.svg' };
  if (x.autor === 'yo') return { nombre: `${perfil().nombre} (tú)`, avatar: perfil().avatar };
  const f = families.find(f => f.id === x.autor) || families[0];
  return { ...f, href: `comunidad.html?familia=${f.id}` };
}

function reacciones(p) {
  const mias = get('reactions', {})[p.id] || [];
  return h('div', { class: 'fila', role: 'group', 'aria-label': 'Reacciones' }, REACCIONES.map(([k, t, e]) => h('button', { type: 'button', class: 'chip', 'aria-pressed': String(mias.includes(k)), onclick: ev => {
    const todas = get('reactions', {}), l = todas[p.id] || [];
    todas[p.id] = l.includes(k) ? l.filter(x => x !== k) : [...l, k];
    set('reactions', todas);
    const grupo = ev.currentTarget.parentNode, i = REACCIONES.findIndex(r => r[0] === k), nuevo = reacciones(p);
    grupo.replaceWith(nuevo); nuevo.children[i].focus();
  } }, `${e} ${t} `, h('strong', {}, String((p.reacciones[k] || 0) + (mias.includes(k) ? 1 : 0))))));
}

export function editarPublicacion(original, alGuardar = () => repintar()) {
  if (!requiereSesion()) return;
  const anon = h('input', { type: 'checkbox', name: 'anonimo', checked: !!original?.anonimo, style: 'width:20px;height:20px' });
  const form = h('form', { class: 'pila' },
    campo('Título', 'titulo', { required: true, minlength: '4', maxlength: '90', valor: original?.titulo }),
    campo('Categoría', 'categoria', { tipo: 'select', required: true, valor: original?.categoria || '', opciones: [['', 'Elige una categoría'], ...categories.map(c => [c.id, c.nombre])] }),
    campo('Texto', 'texto', { tipo: 'textarea', required: true, minlength: '10', maxlength: '800', valor: original?.texto }),
    eligeImagen('imagen', FOTOS, original?.imagen || '', 'Imagen de ejemplo (opcional)'),
    h('label', { class: 'fila' }, anon, 'Publicar de forma anónima'),
    aviso('No incluyas datos personales ni información médica. La publicación se guarda solo en este navegador.'),
    h('button', { type: 'submit', class: 'btn btn--bloque' }, original ? 'Guardar cambios' : 'Publicar'));
  const m = modal(original ? 'Editar publicación' : 'Crear publicación', form);
  let enviado = false;
  formulario(form, v => {
    if (enviado) return; enviado = true;
    const datos = { titulo: v.titulo, categoria: v.categoria, texto: v.texto, imagen: v.imagen || '', anonimo: anon.checked };
    set('posts', original ? publicaciones().map(p => p.id === original.id ? { ...p, ...datos } : p)
      : [{ id: nuevoId('p'), autor: 'yo', fecha: isoLocal(new Date()), reacciones: { encanta: 0, acompano: 0, enhorabuena: 0 }, ...datos }, ...publicaciones()]);
    m.cerrar(); toast(original ? 'Publicación actualizada' : 'Publicación creada'); alGuardar();
  });
}

export function borrarPublicacion(p, despues) {
  confirmar({ titulo: 'Eliminar publicación', texto: `Se eliminará «${p.titulo}» y sus comentarios.`, ok: 'Eliminar publicación', alAceptar: () => {
    set('posts', publicaciones().filter(x => x.id !== p.id));
    set('comments', comentarios().filter(c => c.post !== p.id));
    quitarFavorito('post', p.id); toast('Publicación eliminada'); despues();
  } });
}

function denunciar(p) {
  const form = h('form', { class: 'pila' }, campo('Motivo', 'motivo', { tipo: 'select', required: true, opciones: [['', 'Elige un motivo'], ['spam', 'Publicidad o spam'], ['respeto', 'Falta de respeto'], ['riesgo', 'Información que puede ser peligrosa']] }),
    aviso('Denuncia simulada: no se envía a ningún equipo de moderación.'), h('button', { type: 'submit', class: 'btn' }, 'Enviar denuncia simulada'));
  const m = modal(`Denunciar «${p.titulo}»`, form);
  formulario(form, () => { m.cerrar(); toast('Denuncia simulada registrada. Puedes ocultar la publicación.'); });
}

export function tarjetaPost(p, completa = false) {
  const a = autorDe(p), c = categoria(p.categoria), n = comentarios().filter(x => x.post === p.id).length;
  const mia = p.autor === 'yo' && haySesion();
  return h('article', { class: 'panel' },
    h('div', { class: 'fila fila--entre' }, h('div', { class: 'fila' }, img(a.avatar, '', 44, 44, { class: 'avatar' }), h('div', {}, a.href ? h('a', { href: a.href }, h('strong', {}, a.nombre)) : h('strong', {}, a.nombre), h('div', { class: 'suave' }, fecha(p.fecha)))), botonFav('post', p.id, p.titulo)),
    h('p', { class: 'mt' }, h('span', { class: `etiqueta tono-${c.tono}` }, icon(c.icono), c.nombre)),
    h(completa ? 'h1' : 'h3', {}, completa ? p.titulo : h('a', { href: `publicacion.html?id=${encodeURIComponent(p.id)}` }, p.titulo)),
    h('p', { style: 'white-space:pre-line;overflow-wrap:anywhere' }, p.texto),
    p.imagen && h('p', {}, img(p.imagen, 'Imagen de demostración de la publicación', 640, 360, { class: 'post__img' })),
    reacciones(p),
    h('div', { class: 'fila mt' }, !completa && enlaceBtn(`${n} comentarios`, `publicacion.html?id=${encodeURIComponent(p.id)}`, 'btn--suave btn--peq', 'message-circle'),
      mia ? [boton('Editar', () => editarPublicacion(p), 'btn--suave btn--peq', 'pencil'), boton('Eliminar', () => borrarPublicacion(p, () => completa ? location.href = 'comunidad.html' : repintar()), 'btn--suave btn--peq', 'trash-2')]
        : [boton('Denunciar', () => denunciar(p), 'btn--suave btn--peq', 'flag'), boton('Ocultar', () => { set('hidden', [...ocultas(), p.id]); toast('Publicación ocultada'); completa ? location.href = 'comunidad.html' : repintar(); }, 'btn--suave btn--peq', 'eye-off')]));
}

function listaGrupos(caja) {
  const mios = get('groups', []);
  caja.replaceChildren(...groups.map(g => {
    const dentro = mios.includes(g.id);
    return h('div', { class: 'cita' }, h('div', { style: 'width:100%' }, h('strong', {}, g.nombre), h('div', { class: 'suave' }, `${g.descripcion} ${g.miembros + (dentro ? 1 : 0)} miembros ficticios.`)),
      h('button', { type: 'button', class: `btn btn--peq ${dentro ? 'btn--suave' : ''}`, 'aria-label': `${dentro ? 'Abandonar' : 'Unirme a'} ${g.nombre}`, onclick: () => {
        if (!requiereSesion()) return;
        set('groups', dentro ? mios.filter(x => x !== g.id) : [...mios, g.id]); toast(dentro ? 'Has abandonado el grupo' : 'Te has unido al grupo'); listaGrupos(caja);
      } }, dentro ? 'Abandonar' : 'Unirme'));
  }));
}

async function mensajeFamilia(f) {
  if (!requiereSesion()) return;
  const { abrirChat } = await import('./chat.js');
  abrirChat(f ? { id: `fam-${f.id}`, tipo: 'familia', nombre: f.nombre, avatar: f.avatar } : { id: 'fam-f1', tipo: 'familia', nombre: families[0].nombre, avatar: families[0].avatar });
}

function foro() {
  const centro = $('#feed'), cats = $('#categorias'), buscador = $('#q-foro');
  const fam = families.find(f => f.id === param('familia'));
  if (param('familia') && !fam) return noEncontrado($('main'), 'este perfil', 'comunidad.html');
  let cat = categories.some(c => c.id === param('categoria')) ? param('categoria') : '';
  if (fam) $('#perfil-familia').replaceChildren(h('div', { class: 'panel bebe' }, img(fam.avatar, '', 96, 96, { class: 'avatar avatar--l' }),
    h('div', {}, h('h2', {}, fam.nombre), h('p', { class: 'suave' }, `${fam.descripcion} Perfil ficticio.`), h('div', { class: 'fila' }, boton('Enviar mensaje', () => mensajeFamilia(fam), 'btn--peq', 'message-circle'), enlaceBtn('Ver toda la comunidad', 'comunidad.html', 'btn--suave btn--peq')))));
  const pintaCats = () => cats.replaceChildren(...[{ id: '', nombre: 'Todas', icono: 'sparkles', tono: 'azul' }, ...categories].map(c => h('button', { type: 'button', class: `chip tono-${c.tono}`, 'aria-pressed': String(cat === c.id), onclick: () => { cat = c.id; pintaCats(); repintar(); } }, icon(c.icono), c.nombre)));
  repintar = () => {
    const q = normaliza(buscador.value.trim()), oc = ocultas();
    const l = publicaciones().filter(p => !oc.includes(p.id) && (!cat || p.categoria === cat) && (!fam || (p.autor === fam.id && !p.anonimo)) && normaliza(p.titulo + ' ' + p.texto).includes(q));
    centro.replaceChildren(...(l.length ? l.map(p => tarjetaPost(p)) : [vacio('No hay publicaciones aquí', 'Cambia los filtros o escribe la primera.', boton('Crear publicación', () => editarPublicacion()))]),
      ...(oc.length ? [boton(`Mostrar publicaciones ocultas (${oc.length})`, () => { set('hidden', []); repintar(); }, 'btn--suave')] : []));
  };
  buscador.addEventListener('input', debounce(() => repintar()));
  $('#crear').addEventListener('click', () => editarPublicacion());
  $('#mensajes').addEventListener('click', () => mensajeFamilia());
  $('#destacados').replaceChildren(...[...POSTS].sort((a, b) => b.reacciones.encanta - a.reacciones.encanta).slice(0, 3).filter(p => publicaciones().some(x => x.id === p.id)).map(p => h('li', {}, h('a', { href: `publicacion.html?id=${p.id}` }, p.titulo))));
  listaGrupos($('#grupos'));
  pintaCats(); repintar();
}

function detalle() {
  const main = $('main'), id = param('id');
  const p = publicaciones().find(x => x.id === id);
  if (!p) return noEncontrado(main, 'esta publicación', 'comunidad.html');
  const caja = h('div', { class: 'pila' });
  let respondeA = null;
  const pinta = () => {
    const actual = publicaciones().find(x => x.id === id);
    if (!actual) return;
    const l = comentarios().filter(c => c.post === id);
    const uno = c => { const a = autorDe(c); return h('div', { class: `comentario${c.padre ? ' comentario--resp' : ''}` }, h('strong', {}, a.nombre), h('div', {}, c.texto), h('button', { type: 'button', class: 'enlace', onclick: () => { respondeA = c; pinta(); $('textarea', caja).focus(); } }, 'Responder')); };
    const form = h('form', { class: 'pila' },
      respondeA && h('p', { class: 'suave' }, `Respondiendo a ${autorDe(respondeA).nombre}. `, h('button', { type: 'button', class: 'enlace', onclick: () => { respondeA = null; pinta(); } }, 'Quitar respuesta')),
      campo('Tu comentario', 'texto', { tipo: 'textarea', required: true, minlength: '2', maxlength: '400' }), h('button', { type: 'submit', class: 'btn' }, 'Publicar comentario'));
    formulario(form, v => {
      if (!requiereSesion()) return;
      set('comments', [...comentarios(), { id: nuevoId('c'), post: id, autor: 'yo', texto: v.texto, padre: respondeA ? respondeA.padre || respondeA.id : null, fecha: isoLocal(new Date()) }]);
      respondeA = null; toast('Comentario publicado'); pinta();
    });
    caja.replaceChildren(tarjetaPost(actual, true), h('section', { class: 'panel' }, h('h2', { class: 'h3' }, `Comentarios (${l.length})`),
      l.filter(c => !c.padre).flatMap(c => [uno(c), ...l.filter(r => r.padre === c.id).map(uno)]), h('div', { class: 'mt' }, form)));
  };
  repintar = pinta;
  main.replaceChildren(h('section', { class: 'seccion contenedor estrecho' }, h('p', {}, h('a', { href: 'comunidad.html' }, '← Volver a la comunidad')), caja));
  pinta();
}

if (document.body.dataset.page === 'comunidad') foro();
if (document.body.dataset.page === 'publicacion') detalle();
