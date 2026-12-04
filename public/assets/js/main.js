// Inicialización común a todas las páginas.
import { initLayout } from './layout.js';
import { initAnimations } from './animations.js';
import { entrarDemo } from './auth.js';
import { icon, $$ } from './ui.js';

initLayout();
$$('[data-ico]').forEach(el => el.prepend(icon(el.dataset.ico)));
$$('[data-demo]').forEach(el => el.addEventListener('click', () => entrarDemo()));
// Se ejecuta cuando todos los módulos de la página han pintado su contenido
document.addEventListener('DOMContentLoaded', initAnimations, { once: true });
