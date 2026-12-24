// Llena el videoclub con cintas de muestra mientras no hay exportación de Letterboxd.
// Las películas existen; las notas y las fechas son INVENTADAS y la web lo avisa.
//   node guion/muestra.mjs
import { writeFileSync } from "node:fs";
import { escribirJson } from "./convertir.mjs";

// título | título original (si cambia) | año | dirección | géneros | países | minutos
const LISTA = `
El espíritu de la colmena||1973|Víctor Erice|Drama,Fantasía|ES|98
Mujeres al borde de un ataque de nervios||1988|Pedro Almodóvar|Comedia,Drama|ES|89
Todo sobre mi madre||1999|Pedro Almodóvar|Drama|ES,FR|101
Volver||2006|Pedro Almodóvar|Comedia,Drama|ES|121
Hable con ella||2002|Pedro Almodóvar|Drama,Romance|ES|112
El día de la bestia||1995|Álex de la Iglesia|Comedia,Terror|ES,IT|103
La comunidad||2000|Álex de la Iglesia|Comedia,Suspense|ES|110
Tesis||1996|Alejandro Amenábar|Suspense,Terror|ES|125
Abre los ojos||1997|Alejandro Amenábar|Misterio,Ciencia ficción|ES,FR,IT|117
Los otros|The Others|2001|Alejandro Amenábar|Terror,Misterio|ES,US|101
Mar adentro||2004|Alejandro Amenábar|Drama|ES|125
El laberinto del fauno||2006|Guillermo del Toro|Fantasía,Drama,Bélica|ES,MX|118
El espinazo del diablo||2001|Guillermo del Toro|Terror,Drama|ES,MX|106
Bienvenido, Mister Marshall||1953|Luis García Berlanga|Comedia|ES|78
Plácido||1961|Luis García Berlanga|Comedia|ES|85
El verdugo||1963|Luis García Berlanga|Comedia,Drama|ES,IT|87
Viridiana||1961|Luis Buñuel|Drama|ES,MX|90
El ángel exterminador||1962|Luis Buñuel|Drama,Fantasía|MX|95
Amanece, que no es poco||1989|José Luis Cuerda|Comedia,Fantasía|ES|110
La lengua de las mariposas||1999|José Luis Cuerda|Drama|ES|96
Los santos inocentes||1984|Mario Camus|Drama|ES|107
Arrebato||1979|Iván Zulueta|Terror|ES|105
[REC]||2007|Jaume Balagueró,Paco Plaza|Terror|ES|78
Celda 211||2009|Daniel Monzón|Acción,Suspense,Drama|ES,FR|113
La isla mínima||2014|Alberto Rodríguez|Crimen,Misterio,Suspense|ES|105
Relatos salvajes||2014|Damián Szifron|Comedia,Drama|AR,ES|122
El secreto de sus ojos||2009|Juan José Campanella|Crimen,Misterio,Drama|AR,ES|129
Nueve reinas||2000|Fabián Bielinsky|Crimen,Drama|AR|114
As bestas||2022|Rodrigo Sorogoyen|Suspense,Drama|ES,FR|137
Alien, el octavo pasajero|Alien|1979|Ridley Scott|Terror,Ciencia ficción|GB,US|117
Blade Runner||1982|Ridley Scott|Ciencia ficción,Drama|US|117
Thelma y Louise|Thelma & Louise|1991|Ridley Scott|Drama,Crimen|US,FR|130
Terminator|The Terminator|1984|James Cameron|Acción,Ciencia ficción|US,GB|107
Aliens: El regreso|Aliens|1986|James Cameron|Acción,Ciencia ficción|US,GB|137
Titanic||1997|James Cameron|Drama,Romance|US|194
La cosa|The Thing|1982|John Carpenter|Terror,Ciencia ficción|US|109
La noche de Halloween|Halloween|1978|John Carpenter|Terror|US|91
Están vivos|They Live|1988|John Carpenter|Ciencia ficción,Acción|US|94
Tiburón|Jaws|1975|Steven Spielberg|Terror,Aventura|US|124
Encuentros en la tercera fase|Close Encounters of the Third Kind|1977|Steven Spielberg|Ciencia ficción,Drama|US|138
E.T., el extraterrestre|E.T. the Extra-Terrestrial|1982|Steven Spielberg|Ciencia ficción,Aventura,Familia|US|115
Parque Jurásico|Jurassic Park|1993|Steven Spielberg|Aventura,Ciencia ficción|US|127
La lista de Schindler|Schindler's List|1993|Steven Spielberg|Drama,Historia,Bélica|US|195
Atrápame si puedes|Catch Me If You Can|2002|Steven Spielberg|Drama,Crimen|US,CA|141
Regreso al futuro|Back to the Future|1985|Robert Zemeckis|Aventura,Comedia,Ciencia ficción|US|116
Los cazafantasmas|Ghostbusters|1984|Ivan Reitman|Comedia,Fantasía|US|105
Los Goonies|The Goonies|1985|Richard Donner|Aventura,Comedia,Familia|US|114
Gremlins||1984|Joe Dante|Fantasía,Terror,Comedia|US|106
Jungla de cristal|Die Hard|1988|John McTiernan|Acción,Suspense|US|132
Depredador|Predator|1987|John McTiernan|Acción,Ciencia ficción|US|107
La princesa prometida|The Princess Bride|1987|Rob Reiner|Aventura,Familia,Fantasía|US|98
Cuenta conmigo|Stand by Me|1986|Rob Reiner|Drama,Aventura|US|89
Cuando Harry encontró a Sally|When Harry Met Sally...|1989|Rob Reiner|Comedia,Romance|US|96
Dentro del laberinto|Labyrinth|1986|Jim Henson|Fantasía,Aventura,Familia|GB,US|101
Bitelchús|Beetlejuice|1988|Tim Burton|Fantasía,Comedia|US|92
Eduardo Manostijeras|Edward Scissorhands|1990|Tim Burton|Fantasía,Drama,Romance|US|105
Ed Wood||1994|Tim Burton|Comedia,Drama|US|127
El resplandor|The Shining|1980|Stanley Kubrick|Terror,Suspense|GB,US|144
2001: Una odisea del espacio|2001: A Space Odyssey|1968|Stanley Kubrick|Ciencia ficción,Misterio|GB,US|149
¿Teléfono rojo? Volamos hacia Moscú|Dr. Strangelove or: How I Learned to Stop Worrying and Love the Bomb|1964|Stanley Kubrick|Comedia,Bélica|GB,US|95
Psicosis|Psycho|1960|Alfred Hitchcock|Terror,Suspense|US|109
Vértigo (De entre los muertos)|Vertigo|1958|Alfred Hitchcock|Misterio,Romance,Suspense|US|128
La ventana indiscreta|Rear Window|1954|Alfred Hitchcock|Suspense,Misterio|US|112
Con la muerte en los talones|North by Northwest|1959|Alfred Hitchcock|Suspense,Misterio|US|136
El padrino|The Godfather|1972|Francis Ford Coppola|Drama,Crimen|US|175
Apocalypse Now||1979|Francis Ford Coppola|Bélica,Drama|US|147
Taxi Driver||1976|Martin Scorsese|Crimen,Drama|US|114
Uno de los nuestros|GoodFellas|1990|Martin Scorsese|Drama,Crimen|US|145
¡Jo, qué noche!|After Hours|1985|Martin Scorsese|Comedia,Suspense|US|97
Reservoir Dogs||1992|Quentin Tarantino|Crimen,Suspense|US|99
Pulp Fiction||1994|Quentin Tarantino|Suspense,Crimen|US|154
Jackie Brown||1997|Quentin Tarantino|Crimen,Drama|US|154
Fargo||1996|Joel Coen|Crimen,Drama,Suspense|US,GB|98
El gran Lebowski|The Big Lebowski|1998|Joel Coen|Comedia,Crimen|US,GB|117
Seven|Se7en|1995|David Fincher|Crimen,Misterio,Suspense|US|127
El club de la lucha|Fight Club|1999|David Fincher|Drama|US,DE|139
Zodiac||2007|David Fincher|Crimen,Misterio|US|157
Terciopelo azul|Blue Velvet|1986|David Lynch|Misterio,Suspense|US|120
Mulholland Drive||2001|David Lynch|Suspense,Drama,Misterio|US,FR|147
Una historia verdadera|The Straight Story|1999|David Lynch|Drama|US,FR,GB|112
Atrapado en el tiempo|Groundhog Day|1993|Harold Ramis|Romance,Fantasía,Comedia|US|101
El silencio de los corderos|The Silence of the Lambs|1991|Jonathan Demme|Crimen,Drama,Suspense|US|119
Cadena perpetua|The Shawshank Redemption|1994|Frank Darabont|Drama,Crimen|US|142
Matrix|The Matrix|1999|Lana Wachowski,Lilly Wachowski|Acción,Ciencia ficción|US,AU|136
El show de Truman|The Truman Show|1998|Peter Weir|Comedia,Drama|US|103
Scream||1996|Wes Craven|Terror,Misterio|US|112
Pesadilla en Elm Street|A Nightmare on Elm Street|1984|Wes Craven|Terror|US|91
Poltergeist||1982|Tobe Hooper|Terror|US|114
La matanza de Texas|The Texas Chain Saw Massacre|1974|Tobe Hooper|Terror|US|83
Con faldas y a lo loco|Some Like It Hot|1959|Billy Wilder|Comedia,Romance|US|122
El apartamento|The Apartment|1960|Billy Wilder|Comedia,Drama,Romance|US|125
Perdición|Double Indemnity|1944|Billy Wilder|Crimen,Suspense|US|107
Cantando bajo la lluvia|Singin' in the Rain|1952|Stanley Donen,Gene Kelly|Comedia,Música,Romance|US|103
Casablanca||1943|Michael Curtiz|Drama,Romance|US|102
Ciudadano Kane|Citizen Kane|1941|Orson Welles|Misterio,Drama|US|119
Tiempos modernos|Modern Times|1936|Charles Chaplin|Comedia,Drama|US|87
Metrópolis|Metropolis|1927|Fritz Lang|Drama,Ciencia ficción|DE|153
El bueno, el feo y el malo|Il buono, il brutto, il cattivo|1966|Sergio Leone|Western|IT,ES|161
Hasta que llegó su hora|C'era una volta il West|1968|Sergio Leone|Western,Drama|IT,US|166
Sin perdón|Unforgiven|1992|Clint Eastwood|Western|US|130
Suspiria||1977|Dario Argento|Terror|IT|99
Cinema Paradiso|Nuovo Cinema Paradiso|1988|Giuseppe Tornatore|Drama,Romance|IT,FR|124
Los 400 golpes|Les Quatre Cents Coups|1959|François Truffaut|Drama|FR|99
Cléo de 5 a 7|Cléo de 5 à 7|1962|Agnès Varda|Drama|FR,IT|90
Amélie|Le Fabuleux Destin d'Amélie Poulain|2001|Jean-Pierre Jeunet|Comedia,Romance|FR,DE|122
El odio|La Haine|1995|Mathieu Kassovitz|Drama|FR|98
Retrato de una mujer en llamas|Portrait de la jeune fille en feu|2019|Céline Sciamma|Drama,Romance|FR|122
Stalker|Сталкер|1979|Andréi Tarkovski|Ciencia ficción,Drama|SU|162
Los siete samuráis|七人の侍|1954|Akira Kurosawa|Acción,Drama|JP|207
Cuentos de Tokio|東京物語|1953|Yasujirō Ozu|Drama|JP|137
Akira|アキラ|1988|Katsuhiro Otomo|Animación,Ciencia ficción,Acción|JP|124
Mi vecino Totoro|となりのトトロ|1988|Hayao Miyazaki|Fantasía,Animación,Familia|JP|86
La princesa Mononoke|もののけ姫|1997|Hayao Miyazaki|Aventura,Fantasía,Animación|JP|134
El viaje de Chihiro|千と千尋の神隠し|2001|Hayao Miyazaki|Animación,Familia,Fantasía|JP|125
Perfect Blue|パーフェクトブルー|1998|Satoshi Kon|Animación,Suspense|JP|82
Deseando amar|花樣年華|2000|Wong Kar-wai|Drama,Romance|HK,FR|99
Chungking Express|重慶森林|1994|Wong Kar-wai|Drama,Comedia,Romance|HK|103
Oldboy|올드보이|2003|Park Chan-wook|Drama,Suspense,Misterio|KR|120
Memories of Murder (Crónica de un asesino en serie)|살인의 추억|2003|Bong Joon-ho|Crimen,Drama,Suspense|KR|131
Parásitos|기생충|2019|Bong Joon-ho|Comedia,Suspense,Drama|KR|133
Toy Story||1995|John Lasseter|Animación,Aventura,Familia|US|81
WALL·E||2008|Andrew Stanton|Animación,Familia,Ciencia ficción|US|98
Pesadilla antes de Navidad|The Nightmare Before Christmas|1993|Henry Selick|Animación,Fantasía|US|76
El gigante de hierro|The Iron Giant|1999|Brad Bird|Animación,Ciencia ficción,Familia|US|86
Lost in Translation||2003|Sofia Coppola|Drama,Romance|US,JP|102
Las vírgenes suicidas|The Virgin Suicides|1999|Sofia Coppola|Drama,Romance|US|97
¡Olvídate de mí!|Eternal Sunshine of the Spotless Mind|2004|Michel Gondry|Ciencia ficción,Drama,Romance|US|108
Antes del amanecer|Before Sunrise|1995|Richard Linklater|Drama,Romance|US,AT|101
Zombies Party|Shaun of the Dead|2004|Edgar Wright|Terror,Comedia|GB,FR|99
Mad Max: Furia en la carretera|Mad Max: Fury Road|2015|George Miller|Acción,Aventura,Ciencia ficción|AU,US|121
Déjame salir|Get Out|2017|Jordan Peele|Terror,Misterio|US|104
La llegada|Arrival|2016|Denis Villeneuve|Ciencia ficción,Drama|US,CA|116
Lady Bird||2017|Greta Gerwig|Drama,Comedia|US|94
Hereditary||2018|Ari Aster|Terror,Misterio|US|127
Aftersun||2022|Charlotte Wells|Drama|GB,US|101
Stop Making Sense||1984|Jonathan Demme|Documental,Música|US|88
`;

// Azar con semilla: siempre salen las mismas cintas.
let semilla = 1988;
const azar = () => {
  semilla = (semilla * 1103515245 + 12345) % 2147483648;
  return semilla / 2147483648;
};
const fechaAlAzar = () => new Date(Date.UTC(2022, 0, 1) + Math.floor(azar() * 1080) * 86400000).toISOString().slice(0, 10);

const FAVORITAS = ["El espíritu de la colmena", "La cosa", "Deseando amar", "Amanece, que no es poco"];

const peliculas = LISTA.trim().split("\n").map((linea, i) => {
  const [titulo, otroTitulo, anio, directores, generos, paises, duracion] = linea.split("|");
  const peli = { id: `muestra-${i + 1}`, titulo };
  if (otroTitulo) peli.otroTitulo = otroTitulo;
  peli.anio = Number(anio);
  // De 2 a 5 estrellas, y alguna sin nota
  peli.nota = azar() < 0.05 ? null : Math.min(5, Math.round((2 + (azar() + azar()) * 1.75) * 2) / 2);
  const veces = azar() < 0.12 ? 0 : azar() < 0.15 ? 2 : 1;
  peli.vistas = Array.from({ length: veces }, fechaAlAzar).sort().map((fecha, n) => (n ? { fecha, repetida: true } : { fecha }));
  const puesto = FAVORITAS.indexOf(titulo);
  if (puesto >= 0) Object.assign(peli, { nota: 5, favorita: puesto + 1 });
  return Object.assign(peli, {
    poster: null,
    directores: directores.split(","),
    generos: generos.split(","),
    paises: paises.split(","),
    duracion: Number(duracion),
  });
});

writeFileSync(new URL("../web/datos/peliculas.json", import.meta.url),
  escribirJson({ generado: "2026-12-24", muestra: true, peliculas }));
console.log(`${peliculas.length} cintas de muestra en web/datos/peliculas.json`);
