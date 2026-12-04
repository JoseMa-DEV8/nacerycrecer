// Contenido dinámico de la portada.
import { tarjetaPro, professionals } from './professionals.js';
import { products, tarjetaProducto, anuncios, tarjetaAnuncio } from './marketplace.js';
import { guides, tarjetaGuia } from './guides.js';
import { publicaciones, tarjetaPost } from './community.js';
import { $, acordeon } from './ui.js';

$('#pros').replaceChildren(...['1', '3', '5'].map(id => tarjetaPro(professionals.find(p => p.id === id))));
$('#posts').replaceChildren(...publicaciones().slice(0, 3).map(p => tarjetaPost(p)));
$('#productos').replaceChildren(...[1, 3, 5, 10].map(i => tarjetaProducto(products[i - 1])));
$('#usados').replaceChildren(...anuncios().filter(a => a.estado === 'disponible').slice(0, 3).map(tarjetaAnuncio));
$('#articulos').replaceChildren(...guides.slice(0, 3).map(tarjetaGuia));
$('#faq').replaceChildren(acordeon([
  ['¿Es gratis registrarse?', 'Sí. El plan gratuito incluye comunidad, foros, guías básicas, catálogo de productos y mercado de segunda mano. En este prototipo el registro es simulado.'],
  ['¿Cuánto cuestan las consultas?', 'Orientativamente, entre 15 y 30 € en pediatría y matronas, y entre 25 y 40 € en psicología perinatal. Se pagarían aparte; aquí no se cobra nada.'],
  ['¿Qué incluye Nacer y Crecer Plus?', 'Por 2,99 € al mes: contenido exclusivo, guías ampliadas, talleres especiales y ventajas comerciales de demostración.'],
  ['¿Cómo funciona la segunda mano?', 'Las familias publican artículos, otras contactan y compran. En la demostración las conversaciones y las compras son ficticias.'],
  ['¿Es una plataforma real?', 'No. Es un prototipo académico de la Universidad de Castilla-La Mancha. No presta asistencia sanitaria ni procesa pagos.']
]));
