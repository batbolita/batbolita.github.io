# Burbuja

Un escritorio vivo de cristal, agua y burbujas. Web estática: HTML, CSS y JavaScript sin dependencias ni compilación. La escena se pinta en vivo con WebGL 2: agua, luz y peces en 3D sobre un cielo, una isla y un fondo marino renderizados antes con Blender.

## Probarla

Los módulos de JavaScript necesitan un servidor; abrir `index.html` a pelo no basta.

```
python3 -m http.server 8000
```

- `#isla-300` al final de la dirección enseña la isla con 300 gotas (vale cualquier número; con 560 está entera). En ese modo no se guarda nada.
- `?calidad=0`, `1` o `2` fija la calidad gráfica. Sin eso, baja sola si el equipo va justo.

## Qué hay en esta primera versión

Pecera, escritorio con ventanas, juego de burbujas e isla. Falta: reproductor, reloj y tiempo, notas y fotos, puzle, temas, salvapantallas, varias ventanas y sacudir.

## Archivos

| Archivo | Qué hace |
|---|---|
| `js/main.js` | Arranque, bucle y calidad gráfica |
| `js/escena.js` | El motor: cielo, mar, isla, agua, luz, burbujas (sin WebGL 2 queda una foto fija) |
| `js/peces3d.js`, `js/gl.js` | Los peces en 3D y las utilidades de WebGL |
| `js/pecera.js` | Cómo se mueven peces, comida y delfines |
| `js/mundo.js` | Especies de peces y lista de lo que va apareciendo en la isla |
| `js/guardado.js` | Lo que se guarda en `localStorage` y las reglas de gotas y crecimiento |
| `js/juego-explosiones.js` | Las explosiones del juego: qué suelta cada bola y cómo se mueve |
| `js/juego-pintor.js` | Cómo se pinta el tablero: cristal, luces y ondas (sin WebGL 2, con imágenes) |
| `js/ventanas.js` | Abrir, mover, apilar y cerrar ventanas |
| `js/app-*.js` | El contenido de cada ventana |
| `js/efectos.js`, `gotas.js`, `sonido.js`, `avisos.js` | Lo que indica su nombre |

| `img/`, `peces/` | Imágenes y modelos ya hechos, listos para la web |
| `taller/` | Los programas que los generan; la web no los usa |

La isla tiene nueve imágenes, una por etapa. Solo se descargan la que toca y la siguiente.

### Rehacer las imágenes

Hace falta Python 3.13 con `bpy`, `numpy`, `scipy` y `Pillow`, y los modelos de Poly Haven del apartado de créditos en una carpeta (`modelos`). Desde `taller/`:

```
python peces.py ../peces
python cielo.py modelos/kloofendal_48d_partly_cloudy_puresky_8k.hdr ../img
python fondo_marino.py renders 1 128
python isla.py modelos renders 1 64
python empaquetar.py renders ../img
python objetos.py modelos ../img --muestras 128
python juego.py modelos ../img --muestras 28
node retratos.js http://localhost:8000 ..     # con la web servida y Playwright instalado
```

## Reglas

- Un pez se llena con tres bocados y vuelve a tener hambre a las 3 horas. Al llenarse da 2 gotas.
- Crece una vez por cada día real que come. Nunca encoge ni muere.
- Burbujas da 1 gota cada 200 puntos, hasta 15 por partida.
- Volver otro día da 10 gotas.
- Las gotas regadas en la isla no se pierden.

## Créditos

- Peces, isla, fondo marino, objetos y sonidos: propios, hechos con código (`taller/` y `js/sonido.js`).
- Cielo: [Kloofendal 48d Partly Cloudy (Pure Sky)](https://polyhaven.com/a/kloofendal_48d_partly_cloudy_puresky), de Poly Haven, CC0.
- Árboles: [Jacaranda Tree](https://polyhaven.com/a/jacaranda_tree), [Island Tree 01](https://polyhaven.com/a/island_tree_01), [Island Tree 02](https://polyhaven.com/a/island_tree_02), [Tree Small 02](https://polyhaven.com/a/tree_small_02) y [Searsia burchellii](https://polyhaven.com/a/searsia_burchellii), de Poly Haven, CC0.
- Tipografía: [M PLUS Rounded 1c](https://github.com/coz-m/MPLUS_FONTS), licencia SIL Open Font (`fonts/mplus-rounded-LICENSE.txt`).
