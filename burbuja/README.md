# Recreativos Burbuja

Una sala de máquinas de los 80 con dieciocho juegos propios. Es una web estática: HTML, CSS y JavaScript sin compilar, sin servidor y sin dependencias.

## Verla en local

Los módulos de JavaScript no cargan abriendo el archivo a pelo; hace falta un servidor cualquiera:

```
python3 -m http.server 8000
```

## Los juegos

| Juego | De qué va |
| --- | --- |
| La merienda | Juntar tres dulces, con especiales de línea, bomba y surtido |
| El churro | La serpiente |
| La frutería | Soltar frutas que se funden en otras más grandes |
| Derribo | Romper ladrillos, con mejoras que caen |
| Croqueta voladora | Un toque, un aletazo |
| Gaviotas | Defender el chiringuito a sifonazos |
| Burbujas | Lanzar y juntar tres |
| Operación salida | Carreras en falso 3D |
| Azulejos | Piezas que caen |
| Tira p'arriba | Una cabra que sube a saltos |
| La aspiradora | Laberinto con gatos |
| Macedonia | Cortar fruta al vuelo |
| Chatarra espacial | Partir trastos en órbita |
| El doble | Sumar fichas iguales |
| Cruza, abuela | Avenida, estanque y a casa |
| Tortitas | Apilar |
| Medusas | Buscaminas en la playa |
| ¡Que se escapa! | Correr detrás del autobús |

Con teclado: flechas para moverse, espacio para el botón rojo, X para el amarillo, P para la pausa y Escape para salir. En el móvil, los mandos salen en pantalla. Cada máquina tiene su enlace: `#churro`, `#merienda`…

## Cómo está hecha

- `js/main.js` pasea por la sala, entra y sale de las máquinas y lleva el bucle.
- `js/sala.js` y `js/mueble.js` dibujan la sala en 3D con WebGL 2, tubo de imagen incluido. `js/sala-simple.js` es el recambio para equipos sin WebGL.
- `js/maquina.js` pone la portada, el marcador, las iniciales y la tabla de récords.
- `js/pantalla.js` es el lápiz: 224 × 288 píxeles, paleta, letra y trozos que saltan.
- `js/mandos.js` junta teclado, ratón y dedos.
- `js/sonido.js` genera todos los sonidos; no hay archivos de audio.
- `js/juegos/` tiene un archivo por juego.

Los récords se guardan en `localStorage` (`recreativos:v1`). Si el navegador no deja, se juega igual y no se guarda nada.

### Añadir un juego

Un archivo en `js/juegos/` que exporte `id`, `nombre`, `lema`, `color`, `mando`, `emblema`, `ayuda`, `portada(p, t)` y `crear(k)`. Este último devuelve `avanzar(dt, m)` y `pintar(p, t)`. Después se apunta en `js/juegos.js` con los colores de su mueble.

`mando` decide qué controles salen en el móvil: `cruz`, `lados`, `nave`, `apunta`, `cursor`, `desliza` o `toque`.

## Subirla a Cloudflare

Es una carpeta de archivos sueltos: se publica tal cual con Cloudflare Pages, sin orden de compilación y con esta carpeta como directorio de salida.

## Créditos

Dibujos, sonidos, nombres y código propios. La letra de los textos es [Jersey 20](https://github.com/scfried/soft-type-jersey), con licencia SIL OFL 1.1 (`fonts/jersey-20-LICENSE.txt`).
