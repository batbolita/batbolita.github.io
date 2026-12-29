// Lo que existe en Burbuja: especies de peces y lo que va apareciendo en la isla.

export const ESPECIES = {
  mandarino: { nombre: 'Mandarino', largo: 108 },
  celeste: { nombre: 'Celeste', largo: 74 },
  limon: { nombre: 'Limón', largo: 92 },
  farolillo: { nombre: 'Farolillo', largo: 92 },
  menta: { nombre: 'Menta', largo: 96 },
  globo: { nombre: 'Globo', largo: 98 },
  cometa: { nombre: 'Cometa', largo: 116 },
};

// Lo que va apareciendo, según las gotas que han caído en la isla.
export const HITOS = [
  { gotas: 4, id: 'hierba', texto: 'La primera hierba' },
  { gotas: 14, id: 'prado', texto: 'Todo el prado' },
  { gotas: 24, id: 'flores', texto: 'Flores' },
  { gotas: 36, id: 'pez-farolillo', pez: 'farolillo', texto: 'Un pez farolillo' },
  { gotas: 50, id: 'arboles', texto: 'Los primeros árboles' },
  { gotas: 72, id: 'molino', texto: 'Un molino de viento' },
  { gotas: 98, id: 'pez-menta', pez: 'menta', texto: 'Un pez menta' },
  { gotas: 128, id: 'bosque', texto: 'Un bosque' },
  { gotas: 165, id: 'paneles', texto: 'Paneles solares' },
  { gotas: 205, id: 'pez-globo', pez: 'globo', texto: 'Un pez globo' },
  { gotas: 255, id: 'molinos', texto: 'Dos molinos más' },
  { gotas: 315, id: 'delfines', texto: 'Delfines' },
  { gotas: 385, id: 'pez-cometa', pez: 'cometa', texto: 'Un pez cometa' },
  { gotas: 465, id: 'globos', texto: 'Globos en el cielo' },
  { gotas: 560, id: 'arcoiris', texto: 'El arcoíris' },
];

export const gotasDe = (id) => HITOS.find((h) => h.id === id).gotas;
