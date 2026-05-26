const EntradaDelUsuario = document.getElementById('EntradaDelUsuario');
const EntradaDeTarea = document.getElementById('EntradaDeTarea');
const listado = document.getElementById('listado');
const Estatus = document.getElementById('Estatus');

let pendiente = 0;
let completado = 0;

function actualizarEstatus() {

  Estatus.textContent =
  `tareas pendientes: ${pendiente} Tareas completadas: ${completado}`;

}

function crearEntradaDeTarea(text) {

  const crear = document.createElement('div');

  crear.className = 'tarea';

  crear.innerHTML = `
    <label>
      <input type="checkbox" class="checkedbox">
      ${text}
    </label>

    <button class="eliminar">-</button>
  `;

  const verficacion = crear.querySelector('.checkedbox');

  verficacion.addEventListener('change', (e) => {

    if (verficacion.checked) {

      completado += 1;
      pendiente -= 1;

      crear.classList.add('done');

    } else {
      

      completado -= 1;
      pendiente += 1;

      crear.classList.remove('done');
    }

    actualizarEstatus();

  });

  // BOTÓN ELIMINAR
  const eliminar = crear.querySelector(".eliminar");

  eliminar.addEventListener("click", () => {

    crear.remove();

  });

  return crear;
}

// AGREGAR TAREAS
EntradaDelUsuario.addEventListener('submit', (evento) => {

  evento.preventDefault();

  const vacio = EntradaDeTarea.value.trim();

  if (!vacio) return;

  pendiente += 1;

  listado.appendChild(crearEntradaDeTarea(vacio));

  EntradaDeTarea.value = '';

  EntradaDeTarea.focus();

  actualizarEstatus();

});