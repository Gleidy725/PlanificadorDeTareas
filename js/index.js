// Traigo los elementos del HTML
const formulario = document.querySelector('#formularioTarea');
const alertaError = document.querySelector('#alertaError');

const entradaNombre = document.querySelector('#entradaNombre');
const entradaDescripcion = document.querySelector('#entradaDescripcion');
const entradaFecha = document.querySelector('#entradaFecha');
const entradaEstado = document.querySelector('#entradaEstado');

// Creo el TaskManager que guarda las tareas
const taskManager = new TaskManager();
taskManager.load();
taskManager.render();
console.log(taskManager.tasks);

// Elementos del calendario
const mesActual = document.querySelector('#mesActual');
const calendarioDias = document.querySelector('#calendarioDias');

// Fecha para mostrar el calendario
const fechaCalendario = new Date();

// Convierte una fecha en formato YYYY-MM-DD
function formatearFecha(fecha) {
  const anio = fecha.getFullYear();
  const mes = String(fecha.getMonth() + 1).padStart(2, '0');
  const dia = String(fecha.getDate()).padStart(2, '0');

  return `${anio}-${mes}-${dia}`;
}


// Genera los días del calendario
function generarCalendario() {
  const anio = fechaCalendario.getFullYear();
  const mes = fechaCalendario.getMonth();

  // Mostrar el nombre del mes y el año
  const nombreMes = fechaCalendario.toLocaleDateString('es-CO', {
    month: 'long',
    year: 'numeric'
  });

  mesActual.textContent =
    nombreMes.charAt(0).toUpperCase() + nombreMes.slice(1);

  // Primer día del mes
  const primerDia = new Date(anio, mes, 1);

  // Último día del mes
  const ultimoDia = new Date(anio, mes + 1, 0);

  // Ajustar para que la semana comience el lunes
  const diaInicio = (primerDia.getDay() + 6) % 7;

  const totalDias = ultimoDia.getDate();

  // Cantidad de filas necesarias
  const totalCeldas = Math.ceil((diaInicio + totalDias) / 7) * 7;

  let html = '';

  for (let i = 0; i < totalCeldas; i++) {
    if (i % 7 === 0) {
      html += '<tr>';
    }

    const fechaDia = new Date(anio, mes, 1 - diaInicio + i);
    const numeroDia = fechaDia.getDate();

    const esOtroMes = fechaDia.getMonth() !== mes;
    const claseOtroMes = esOtroMes ? 'dia-otro-mes' : '';

    html += `
      <td>
        <button
          type="button"
          class="dia ${claseOtroMes}"
          data-fecha="${formatearFecha(fechaDia)}">
          ${numeroDia}
        </button>
      </td>
    `;

    if (i % 7 === 6) {
      html += '</tr>';
    }
  }

  calendarioDias.innerHTML = html;
}

generarCalendario();

// Revisa los datos del formulario.
// Devuelve un texto con los errores. Si no hay errores devuelve "".
function validFormFieldInput(datos) {
  let mensaje = "";

  if (datos.nombre.trim() == "") {
    mensaje = mensaje + "El nombre no puede estar vacío.<br>";
  }

  if (datos.descripcion.trim() == "") {
    mensaje = mensaje + "La descripción no puede estar vacía.<br>";
  }

  if (datos.fecha == "") {
    mensaje = mensaje + "Debes seleccionar una fecha de entrega.<br>";
  }

  if (datos.estado == "") {
    mensaje = mensaje + "Debes seleccionar un estado.<br>";
  }

  return mensaje;
}


// Muestra la alerta con el mensaje
function mostrarAlerta(mensaje) {
  alertaError.innerHTML = mensaje;
  alertaError.classList.remove('d-none');
}

// Oculta la alerta
function ocultarAlerta() {
  alertaError.classList.add('d-none');
}


// Cuando se envía el formulario
formulario.addEventListener('submit', function (evento) {
  evento.preventDefault();

  const datos = {
    nombre: entradaNombre.value,
    descripcion: entradaDescripcion.value,
    fecha: entradaFecha.value,
    estado: entradaEstado.value
  };

  // para comprobar que se leen los datos
  console.log("nombre: " + datos.nombre);
  console.log("descripcion: " + datos.descripcion);
  console.log("fecha: " + datos.fecha);
  console.log("estado: " + datos.estado);

  const errores = validFormFieldInput(datos);

  if (errores != "") {
    mostrarAlerta(errores);
  } else {
    ocultarAlerta();

    // los datos son válidos, entonces se agrega la tarea
    taskManager.addTask(datos.nombre, datos.descripcion, datos.fecha, datos.estado);
    taskManager.save();
    taskManager.render();
    console.log(taskManager.tasks);

    formulario.reset();
  }
});

// Click en la lista de tareas (sirve para los botones de cada tarjeta)
const listaTareas = document.querySelector('#listaTareas');

if (listaTareas) {
  listaTareas.addEventListener('click', function (event) {

    // Botón Mark As Done
    if (event.target.classList.contains('done-button')) {
      const parentTask = event.target.parentElement;
      const taskId = Number(parentTask.dataset.taskId);
      const task = taskManager.getTaskById(taskId);

      if (task.status === 'DONE') {
        task.status = 'PORHACER';
      } else {
        task.status = 'DONE';
      }

      taskManager.save();
      taskManager.render();
    }

    // Botón de eliminar
    if (event.target.classList.contains('delete-button')) {
      const parentTask = event.target.parentElement;
      const taskId = Number(parentTask.dataset.taskId);

      taskManager.deleteTask(taskId);
      taskManager.save();
      taskManager.render();
    }
  })
};
