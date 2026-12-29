// Ventana «Pecera»: tus peces, uno a uno, y el bote de comida.

import { registrar, pequena, cerrar } from './ventanas.js';
import { estado, guardar, alCambiar, tieneHambre, edad, crecido, talla } from './guardado.js';
import { ESPECIES, dibujarPez } from './dibujos.js';
import { HITOS } from './isla.js';
import { echarComida, hayHambre, proximaComida } from './pecera.js';
import { avisar } from './avisos.js';

registrar('pecera', {
  titulo: 'Pecera',
  ancho: 408,
  sitio: [0.94, 0.42],
  montar(cuerpo) {
    cuerpo.innerHTML = `
      <div class="fila-principal">
        <button class="gel verde grande" type="button" id="dar-comida">Dar de comer</button>
        <p class="nota" id="hambre"></p>
      </div>
      <ul class="peces panel"></ul>
      <p class="nota pie" id="pez-siguiente"></p>`;
    const lista = cuerpo.querySelector('.peces');
    const filas = new Map();

    cuerpo.querySelector('#dar-comida').addEventListener('click', () => {
      if (!hayHambre()) avisar(`Ya están llenos. Vuelven a tener hambre en ${proximaComida()}.`);
      echarComida();
      if (pequena.matches) cerrar('pecera'); // en el móvil, para verlos comer
    });

    const poner = () => {
      for (const p of estado.peces) {
        if (!filas.has(p.id)) filas.set(p.id, crearFila(lista, p));
        filas.get(p.id)();
      }
      const n = estado.peces.filter(tieneHambre).length;
      cuerpo.querySelector('#hambre').textContent = n === 0
        ? `Llenos. Hambre en ${proximaComida()}.`
        : n === 1 ? 'Hay un pez con hambre.' : `Hay ${n} peces con hambre.`;
      const h = HITOS.find((x) => x.pez && x.gotas > estado.regadas);
      cuerpo.querySelector('#pez-siguiente').textContent = h
        ? `El próximo pez llega cuando la isla tenga ${h.gotas} gotas. Lleva ${estado.regadas}.`
        : 'Ya tienes todos los peces.';
    };
    poner();
    const quitar = alCambiarMientras(poner);
    const reloj = setInterval(poner, 30e3);
    return { alCerrar() { quitar(); clearInterval(reloj); } };
  },
});

function alCambiarMientras(f) {
  let vivo = true;
  alCambiar(() => { if (vivo) f(); });
  return () => { vivo = false; };
}

function crearFila(lista, p) {
  const li = document.createElement('li');
  li.innerHTML = `
    <canvas width="176" height="128" aria-hidden="true"></canvas>
    <div>
      <input type="text" maxlength="16" autocomplete="off" spellcheck="false">
      <p></p>
      <div class="barrita" role="img"><i></i></div>
    </div>`;
  lista.append(li);
  const lienzo = li.querySelector('canvas');
  const c = lienzo.getContext('2d');
  const nombre = li.querySelector('input');
  nombre.id = `nombre-${p.id}`;
  nombre.setAttribute('aria-label', `Nombre del pez ${ESPECIES[p.especie].nombre.toLowerCase()}`);
  nombre.addEventListener('change', () => {
    p.nombre = nombre.value.trim() || ESPECIES[p.especie].nombre;
    nombre.value = p.nombre;
    guardar();
  });
  nombre.addEventListener('keydown', (e) => { if (e.key === 'Enter') nombre.blur(); });

  return () => {
    if (document.activeElement !== nombre) nombre.value = p.nombre;
    li.querySelector('p').textContent = `${edad(p)}. ${tieneHambre(p) ? 'Tiene hambre' : 'Está lleno'}`;
    const pct = Math.round(8 + crecido(p) * 92);
    li.querySelector('i').style.width = `${pct}%`;
    li.querySelector('.barrita').setAttribute('aria-label', `Ha crecido un ${Math.round(crecido(p) * 100)} %`);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, 176, 128);
    const e = ESPECIES[p.especie];
    const L = Math.min(118, 104 * (0.8 + 0.25 * talla(p)));
    c.translate(e.cola === 'velo' ? 104 : 94, 64);
    dibujarPez(c, p.especie, e.cola === 'velo' ? L * 0.9 : L, 1.2, 0.8);
  };
}
