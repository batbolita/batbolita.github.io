// Las máquinas de la sala, en el orden en que están puestas. Cada una lleva
// los colores y el dibujo de su mueble.

import merienda from './juegos/merienda.js';
import churro from './juegos/churro.js';
import fruteria from './juegos/fruteria.js';
import derribo from './juegos/derribo.js';
import croqueta from './juegos/croqueta.js';
import gaviotas from './juegos/gaviotas.js';
import burbujas from './juegos/burbujas.js';
import salida from './juegos/salida.js';
import azulejos from './juegos/azulejos.js';
import cabra from './juegos/cabra.js';
import aspiradora from './juegos/aspiradora.js';
import macedonia from './juegos/macedonia.js';
import chatarra from './juegos/chatarra.js';
import doble from './juegos/doble.js';
import abuela from './juegos/abuela.js';
import tortitas from './juegos/tortitas.js';
import medusas from './juegos/medusas.js';
import autobus from './juegos/autobus.js';

const mueble = (juego, dibujo, base, a, b) => ({ ...juego, corto: juego.corto || juego.nombre, mueble: { dibujo, base, a, b } });

export const JUEGOS = [
  mueble(merienda, 'lunares', '#8c2f6b', '#ff8fc6', '#ffe9c0'),
  mueble(churro, 'rayos', '#0d5a5c', '#f2a03c', '#ffe9c0'),
  mueble(fruteria, 'toldo', '#1f5a3a', '#e84a3c', '#fff3d6'),
  mueble(derribo, 'ladrillo', '#3a2a55', '#e8602c', '#ffc23a'),
  mueble(croqueta, 'madera', '#6b3f1f', '#f2b45c', '#ffe9c0'),
  mueble(gaviotas, 'olas', '#12508c', '#7fd0f0', '#ffffff'),
  mueble(burbujas, 'lunares', '#14265e', '#45e0ff', '#ff7ac8'),
  mueble(salida, 'sol', '#5a1f5e', '#ff6a3c', '#ffd23a'),
  mueble(azulejos, 'damero', '#e8dfc8', '#2a5fc0', '#c23a2e'),
  mueble(cabra, 'montes', '#2f6f96', '#8fd06a', '#ffffff'),
  mueble(aspiradora, 'rombos', '#3f3a5c', '#a8e05a', '#ff9a4a'),
  mueble(macedonia, 'madera', '#5a3018', '#e8433c', '#8fd04a'),
  mueble(chatarra, 'estrellas', '#0c1230', '#7bea3c', '#ffffff'),
  mueble(doble, 'damero', '#3a1f6e', '#ffc23a', '#9a5bff'),
  mueble(abuela, 'zigzag', '#7a1f56', '#ff8fc6', '#ffd23a'),
  mueble(tortitas, 'toldo', '#2f8f8a', '#ffd86a', '#fff3d6'),
  mueble(medusas, 'olas', '#0f5f94', '#ff8fc6', '#f0d79a'),
  mueble(autobus, 'zigzag', '#a3262a', '#ffe9c0', '#ffc23a'),
];
