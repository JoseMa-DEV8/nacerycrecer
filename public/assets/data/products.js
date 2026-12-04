export const productCategories = [
  { id:'paseo', nombre:'Carritos y paseo' }, { id:'descanso', nombre:'Cunas y descanso' }, { id:'alimentacion', nombre:'Alimentación' },
  { id:'ropa', nombre:'Ropa infantil' }, { id:'juguetes', nombre:'Juguetes' }, { id:'higiene', nombre:'Higiene y cuidado' }
];
const P = (n, nombre, categoria, precio, nota, descripcion, caracteristicas) => ({ id:String(n), nombre, categoria, precio, nota, descripcion, caracteristicas, imagen:`assets/img/productos/prod-${n}.svg` });
export const products = [
  P(1,'Carrito urbano Nube','paseo',249,4.7,'Carrito ligero de ejemplo para paseos por la ciudad.',['Plegado compacto','Capota amplia','Cesta inferior']),
  P(2,'Mochila portabebés Abrazo','paseo',69,4.5,'Mochila acolchada para llevar al bebé cerca.',['Tirantes anchos','Tejido transpirable','Bolsillo frontal']),
  P(3,'Cuna de madera Sueño','descanso',159,4.8,'Cuna de líneas sencillas y acabado natural.',['Madera clara','Dos alturas','Montaje sencillo']),
  P(4,'Móvil de cuna Estrellas','descanso',24,4.4,'Móvil decorativo con figuras suaves.',['Colores pastel','Giro suave','Fácil de colocar']),
  P(5,'Trona evolutiva Brote','alimentacion',89,4.6,'Trona que acompaña distintas etapas.',['Bandeja extraíble','Altura regulable','Superficie lavable']),
  P(6,'Set de biberones Gota','alimentacion',19,4.3,'Conjunto de biberones de demostración.',['Tres tamaños','Boca ancha','Fácil limpieza']),
  P(7,'Body de algodón Mimo','ropa',14,4.7,'Body suave para el día a día.',['Tacto agradable','Broches inferiores','Tonos pastel']),
  P(8,'Abrigo acolchado Cielo','ropa',34,4.5,'Abrigo ligero para los días frescos.',['Cremallera frontal','Capucha','Lavable']),
  P(9,'Bloques blandos Arcoíris','juguetes',22,4.8,'Bloques para apilar y descubrir colores.',['Piezas grandes','Blandos','Varios colores']),
  P(10,'Peluche Oso Canelo','juguetes',18,4.9,'Un compañero suave de tamaño mediano.',['Tacto suave','Detalles bordados','30 cm']),
  P(11,'Bañera plegable Ola','higiene',32,4.4,'Bañera que ocupa poco al guardarse.',['Plegable','Tapón de desagüe','Base estable']),
  P(12,'Neceser de cuidado Calma','higiene',27,4.2,'Neceser organizador con básicos de higiene.',['Compartimentos','Asa cómoda','Interior lavable'])
];
