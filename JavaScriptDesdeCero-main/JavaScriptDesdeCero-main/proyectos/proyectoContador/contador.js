let cuenta = 0;
const fondoInicial = "#eef5fb";
const fondodep = [
    "linear-gradient(135deg, #ffa8a8 0%, #ffd86f 100%)",
    "linear-gradient(135deg, #a8d1ff 0%, #75a9ff 100%)",
    "linear-gradient(135deg, #b8ffb8 0%, #7ed87e 100%)",
    "linear-gradient(135deg, #ffd7a8 0%, #ff9a77 100%)",
    "linear-gradient(135deg, #dca8ff 0%, #a37cff 100%)"
];

function actualizarPantalla() {
    document.getElementById("numero").innerHTML = cuenta;
    document.getElementById("mensaje").style.display = cuenta === 10 ? "block" : "none";

    console.log("Cuenta actual:", cuenta);

    // Remover todas las clases de fondo
    document.body.classList.remove("fondo-inicial", "fondo-10", "fondo-multiplo");

    if (cuenta === 10) {
        console.log("Aplicando clase fondo-10");
        document.body.classList.add("fondo-10");
        return;
    }

    if (cuenta === 0) {
        console.log("Aplicando clase fondo-inicial");
        document.body.classList.add("fondo-inicial");
        return;
    }

    if (cuenta % 10 === 0) {
        const cambiocolor = Math.abs(cuenta / 10 - 1) % fondodep.length;
        console.log("Aplicando clase fondo-multiplo con índice:", cambiocolor);
        document.body.classList.add("fondo-multiplo");
        document.body.style.setProperty("--fondo-multiplo", fondodep[cambiocolor]);
        return;
    }

    console.log("Aplicando clase fondo-inicial por defecto");
    document.body.classList.add("fondo-inicial");
}

function aumentar() {
    cuenta++;
    actualizarPantalla();
}

function decrementar() {
    cuenta--;
    actualizarPantalla();
}

function resetear() {
    cuenta = 0;
    actualizarPantalla();
}