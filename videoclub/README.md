# El videoclub

Mis películas de Letterboxd convertidas en un videoclub en pixel art. Cada peli vista es una cinta: la sacas de la estantería y ves cuándo la vi y qué nota le puse.

Web estática, sin dependencias ni paso de compilación. Lo que se publica es la carpeta `web`.

## Verla en local

Hace falta Node 20.6 o superior.

```
npm run ver
```

Y se abre en <http://localhost:8080>. Ahora trae todas mis películas, pero sin los datos de TMDB: faltan pósters, títulos en español, dirección, género y duración. Hasta que se pase el guion con la clave, la web esconde esos órdenes. Para probar con más, `node guion/muestra.mjs` pone cintas de muestra con notas y fechas inventadas.

## Poner mis películas

1. En la web de Letterboxd: **Settings → Data → Export your data**. Se descarga un ZIP.
2. En themoviedb.org: **Ajustes → API**, y se pide una clave gratuita para uso no comercial.
3. Se copia `.env.ejemplo` como `.env` y se pega la clave.
4. Se pasa el guion:

```
node --env-file=.env guion/convertir.mjs letterboxd-export.zip
```

El guion escribe `web/datos/peliculas.json` y dice el total y la nota media, para compararlos con el perfil. Opciones:

| Opción | Qué hace |
|---|---|
| `--con-resenas` | Publica también las reseñas. Sin ella no salen. |
| `--sin-tmdb` | No consulta TMDB: las cintas van sin póster, dirección, género ni duración. |

### Añadir lo último sin exportar otra vez

```
node --env-file=.env guion/actualizar.mjs batbolita
```

Lee el RSS del perfil y añade lo nuevo sin repetir. El RSS solo trae las entradas más recientes y no incluye las pelis marcadas como vistas sin fecha, así que conviene pasar la exportación completa cada pocos meses.

### Las que no casan

Las que no coinciden por título y año salen al final y en `guion/sin-casar.json`, con candidatas. Se arreglan en `correcciones.json` y se vuelve a pasar el guion:

```json
{
  "Título en Letterboxd (2015)": { "tmdb": 12345 },
  "Una miniserie (2019)": { "tmdb": "tv/6789" },
  "Un corto que no está (2020)": { "tmdb": null },
  "Otra (2001)": { "titulo": "El título que quiero que salga" }
}
```

## Lo que no se sube

El ZIP y sus CSV llevan datos de la cuenta, correo incluido. Están en `.gitignore`, igual que `.env`, la caché de TMDB y la lista de las que no casan. Del perfil, el guion lee solo las favoritas.

## Los datos de TMDB caducan

TMDB no deja guardar sus datos más de 6 meses. El guion los reutiliza durante 90 días y, al terminar, dice la fecha límite para volver a pasarlo.

## Cómo está hecho

| Archivo | Qué hay |
|---|---|
| `guion/convertir.mjs` | El que lo pone todo. Se apoya en `zip`, `csv`, `letterboxd` y `tmdb` |
| `guion/actualizar.mjs` | Añade lo último del diario con el RSS (`rss.mjs`) |
| `guion/muestra.mjs` | Pone las cintas de muestra |
| `web/js/almacen.js` | Ordenar, agrupar y buscar |
| `web/js/dibujos.js` | Colores de los lomos, carátulas sin póster y el gato |
| `web/js/calle.js` | La fachada, la noche, la acera mojada y la lluvia |
| `web/js/ficha.js` | Sacar y devolver una cinta |
| `web/js/principal.js` | Estanterías, lista, vitrina y mostrador |

Pruebas del guion: `npm test`.

El dibujo va en píxeles de 3 × 3. La letra Jersey 10 solo cae clavada en ellos a 18,667, 37,333 y 56 px (o múltiplos), así que conviene no usar otros tamaños.

## Falta

- Cifras, «¿Qué nota le puse?» y torneo de favoritas.
- El expositor de novedades (la tele ya enseña la última vista), pendientes, dependiente y sonido.
- Que el RSS se lea solo cada día (GitHub Action).

## Créditos

- Letra: [Jersey](https://github.com/scfried/soft-type-jersey), licencia OFL (`web/fuentes/LICENCIA-OFL.txt`).
- Dibujos: propios.
- Datos, pósters y logo (`web/img/tmdb.svg`): TMDB. *This product uses the TMDB API but is not endorsed or certified by TMDB.*
