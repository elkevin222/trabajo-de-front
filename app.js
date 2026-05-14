const rojo = document.getElementById("rojo");
const verde = document.getElementById("verde");
const azul = document.getElementById("azul");

const textoRojo = document.getElementById("texto-rojo");
const textoVerde = document.getElementById("texto-verde");
const textoAzul = document.getElementById("texto-azul");

function Color() {

  textoRojo.textContent = rojo.value;
  textoVerde.textContent = verde.value;
  textoAzul.textContent = azul.value;

  document.body.style.backgroundColor =
    `rgb(${rojo.value}, ${verde.value}, ${azul.value})`;
}

rojo.addEventListener("input", Color);
verde.addEventListener("input", Color);
azul.addEventListener("input", Color);

Color();