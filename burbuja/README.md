# Burbuja

Un escritorio vivo de cristal, agua y burbujas. Web estática: HTML, CSS y JavaScript sin dependencias ni compilación.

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
| `js/fondo.js` | Cielo, mar y agua (WebGL, con plan B sin él) |
| `js/pecera.js` | Peces, comida, algas, delfines |
| `js/isla.js` | La isla y la lista de lo que va apareciendo |
| `js/dibujos.js` | Especies de peces, pompas, gotas y bolas de gel |
| `js/guardado.js` | Lo que se guarda en `localStorage` y las reglas de gotas y crecimiento |
| `js/ventanas.js` | Abrir, mover, apilar y cerrar ventanas |
| `js/app-*.js` | El contenido de cada ventana |
| `js/efectos.js`, `gotas.js`, `sonido.js`, `avisos.js`, `iconos.js` | Lo que indica su nombre |

## Reglas

- Un pez se llena con tres bocados y vuelve a tener hambre a las 3 horas. Al llenarse da 2 gotas.
- Crece una vez por cada día real que come. Nunca encoge ni muere.
- Burbujas da 1 gota cada 200 puntos, hasta 15 por partida.
- Volver otro día da 10 gotas.
- Las gotas regadas en la isla no se pierden.

## Créditos

Dibujos y sonidos propios, hechos con código. Tipografía [M PLUS Rounded 1c](https://github.com/coz-m/MPLUS_FONTS), con licencia SIL Open Font (`fonts/mplus-rounded-LICENSE.txt`).
