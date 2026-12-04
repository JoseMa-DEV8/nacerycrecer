const A = (n, titulo, categoria, precio, condicion, estado, ubicacion, vendedor, entrega, descripcion) => ({ id:`a${n}`, titulo, categoria, precio, condicion, estado, ubicacion, vendedor, entrega, descripcion, imagen:`assets/img/segunda-mano/anuncio-${n}.svg` });
export const listings = [
  A(1,'Carrito de paseo compacto','paseo',85,'Muy bueno','disponible','Albacete (ejemplo)','f2','Entrega en mano','Usado durante un año. Incluye burbuja de lluvia.'),
  A(2,'Minicuna de madera','descanso',55,'Bueno','disponible','Ciudad Real (ejemplo)','f1','Recogida en domicilio ficticio','Con pequeñas marcas de uso en una pata.'),
  A(3,'Trona plegable','alimentacion',30,'Muy bueno','reservado','Toledo (ejemplo)','f5','Entrega en mano','Ligera y fácil de limpiar.'),
  A(4,'Lote de bodies 3-6 meses','ropa',12,'Como nuevo','disponible','Cuenca (ejemplo)','f3','Envío ilustrativo','Cinco bodies lavados y guardados.'),
  A(5,'Bloques de construcción blandos','juguetes',9,'Bueno','disponible','Guadalajara (ejemplo)','f6','Entrega en mano','Conjunto completo.'),
  A(6,'Mochila portabebés','paseo',28,'Muy bueno','vendido','Albacete (ejemplo)','f4','Entrega en mano','Usada pocas veces.'),
  A(7,'Bañera con soporte','higiene',20,'Bueno','disponible','Toledo (ejemplo)','f5','Recogida en domicilio ficticio','Soporte estable y bañera sin grietas.'),
  A(8,'Oso de peluche','juguetes',7,'Como nuevo','disponible','Cuenca (ejemplo)','f1','Envío ilustrativo','Regalo repetido, sin uso.')
];
export const conditions = ['Como nuevo','Muy bueno','Bueno','Aceptable'];
export const demoImages = listings.map(a => a.imagen);
