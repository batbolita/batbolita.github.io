// Mensajes breves de cristal, abajo en el centro.

const caja = document.getElementById('avisos');
let reloj = 0;

export function avisar(texto) {
  clearTimeout(reloj);
  caja.textContent = texto;
  caja.classList.add('visible');
  reloj = setTimeout(() => caja.classList.remove('visible'), 4200);
}
