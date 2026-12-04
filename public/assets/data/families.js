const F = (id, nombre, avatar, descripcion) => ({ id, nombre, avatar:`assets/img/comunidad/avatar-${avatar}.svg`, descripcion });
export const families = [
  F('f1','Marta R.',1,'Mamá primeriza. Aprendiendo cada día.'),
  F('f2','Javier L.',2,'Padre de dos. Experto en paseos largos.'),
  F('f3','Sara M.',3,'Esperando a nuestro primer bebé.'),
  F('f4','Carmen y Luis',4,'Abuelos que cuidan por las tardes.'),
  F('f5','Ana P.',5,'Mamá de Vera, de ocho meses.'),
  F('f6','Diego S.',6,'Papá en permiso y con muchas preguntas.')
];
export const avatars = [1,2,3,4,5,6].map(n => `assets/img/comunidad/avatar-${n}.svg`);
