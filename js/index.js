// Traigo los elementos del HTML
const formulario = document.querySelector('#formularioTarea');
const alertaError = document.querySelector('#alertaError');

const entradaNombre = document.querySelector('#entradaNombre');
const entradaDescripcion = document.querySelector('#entradaDescripcion');
const botonAgregarTarea = document.querySelector('#botonAgregarTarea');
const textoFechaSeleccionada = document.querySelector('#textoFechaSeleccionada');
const entradaEstado = document.querySelector('#entradaEstado');

// Creo el TaskManager que guarda las tareas
const taskManager = new TaskManager();
taskManager.load();
actualizarProgresoSemanal();
mostrarProximasTareas();
taskManager.render();
console.log(taskManager.tasks);

// Elementos del calendario
const mesActual = document.querySelector('#mesActual');
const calendarioDias = document.querySelector('#calendarioDias');
const botonMesAnterior = document.querySelector('#mesAnterior');
const botonMesSiguiente = document.querySelector('#mesSiguiente');

// Fecha para mostrar el calendario
const fechaCalendario = new Date();

//Fecha elegida del calendario
let fechaSeleccionada = null;

function actualizarProgresoSemanal() {
  const porcentajeProgreso = document.querySelector('#porcentajeProgreso');
  const barraProgreso = document.querySelector('#barraProgreso');
  const resumenProgreso = document.querySelector('#resumenProgreso');

  const hoy = new Date();

  // Calcular el lunes de la semana actual
  const lunes = new Date(hoy);
  const diaSemana = hoy.getDay();
  const diferencia = diaSemana === 0 ? -6 : 1 - diaSemana;

  lunes.setDate(hoy.getDate() + diferencia);
  lunes.setHours(0, 0, 0, 0);

  // Calcular el domingo de la semana actual
  const domingo = new Date(lunes);
  domingo.setDate(lunes.getDate() + 6);
  domingo.setHours(23, 59, 59, 999);

  // Filtrar las tareas de esta semana
  const tareasSemana = taskManager.tasks.filter(tarea => {
    const [anio, mes, dia] = tarea.dueDate.split('-').map(Number);
    const fechaTarea = new Date(anio, mes - 1, dia);

    return fechaTarea >= lunes && fechaTarea <= domingo;
  });

  const totalTareas = tareasSemana.length;

  const tareasCompletadas = tareasSemana.filter(
    tarea => tarea.status === 'Completada'
  ).length;

  const porcentaje = totalTareas === 0
    ? 0
    : Math.round((tareasCompletadas / totalTareas) * 100);

  // Actualizar los elementos del HTML
  porcentajeProgreso.textContent = `${porcentaje}%`;
  barraProgreso.style.width = `${porcentaje}%`;
  barraProgreso.setAttribute('aria-valuenow', porcentaje);

  resumenProgreso.textContent =
    `${tareasCompletadas} de ${totalTareas} tareas completadas`;
}

// Evita que los textos escritos por el usuario se interpreten como HTML.
function escaparHTML(texto) {
  return String(texto).replace(/[&<>"']/g, caracter => {
    const caracteres = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };

    return caracteres[caracter];
  });
}

// Mostrar las próximas tareas
function mostrarProximasTareas() {
  const contenedor = document.querySelector('#proximasTareas');

  // Obtener la fecha de hoy en formato YYYY-MM-DD.
  const hoy = new Date();
  const fechaHoy = [
    hoy.getFullYear(),
    String(hoy.getMonth() + 1).padStart(2, '0'),
    String(hoy.getDate()).padStart(2, '0')
  ].join('-');

  // Filtrar tareas pendientes o en proceso que no hayan vencido.
  const proximasTareas = taskManager.tasks
    .filter(tarea =>
      tarea.status !== 'Completada' &&
      tarea.dueDate >= fechaHoy
    )
    .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
    .slice(0, 5);

  // Si no hay próximas tareas, mostrar un mensaje.
  if (proximasTareas.length === 0) {
    contenedor.innerHTML = `
      <p class="texto-vacio mb-0">
        No tienes próximas tareas.
      </p>
    `;
    return;
  }

  // Construir las tarjetas.
  contenedor.innerHTML = proximasTareas.map(tarea => {
    const fecha = new Date(`${tarea.dueDate}T00:00:00`);

    const fechaFormateada = fecha.toLocaleDateString('es-CO', {
      day: 'numeric',
      month: 'short'
    });

    const claseEstado = tarea.status === 'En proceso'
      ? 'etiqueta-proceso'
      : 'etiqueta-pendiente';

    return `
      <div class="card tarjeta-tarea">
        <div class="card-body">
          <div class="d-flex justify-content-between align-items-start gap-2">
            <h3 class="card-title h6 mb-1">
              ${escaparHTML(tarea.name)}
            </h3>

            <span class="badge ${claseEstado}">
              ${escaparHTML(tarea.status)}
            </span>
          </div>

          <p class="card-text small mb-1">
            ${escaparHTML(tarea.description)}
          </p>

          <small class="text-muted">
            <i class="bi bi-calendar3"></i>
            ${fechaFormateada}
          </small>
        </div>
      </div>
    `;
  }).join('');
}

// Muestra las tareas correspondientes al día seleccionado
function mostrarTareasDelDia() {
  const contenedorTareas = document.querySelector('#tareasDelDia');

  const tareasDelDia = taskManager.tasks.filter(function (tarea) {
    return tarea.dueDate === fechaSeleccionada;
  });

  if (tareasDelDia.length === 0) {
    contenedorTareas.innerHTML = `
      <p class="texto-vacio mb-0">
        No tienes tareas para este día.
      </p>
    `;
    return;
  }

  let html = '';

  tareasDelDia.forEach(function (tarea) {
    let claseEstado = 'etiqueta-pendiente';

    if (tarea.status === 'En proceso') {
      claseEstado = 'etiqueta-proceso';
    } else if (tarea.status === 'Completada') {
      claseEstado = 'etiqueta-completada';
    }

    const estaCompletada = tarea.status === 'Completada';

    html += `
      <div class="card tarjeta-tarea mb-2">
        <div class="card-body" data-task-id="${tarea.id}">
          <h3 class="card-title h6">${tarea.name}</h3>

          <p class="card-text">${tarea.description}</p>

          <span class="badge ${claseEstado}">
            ${tarea.status}
          </span>

          <div class="mt-3">
            <button
              type="button"
              class="btn btn-sm boton-lavanda done-button">
              ${estaCompletada ? 'Marcar como pendiente' : 'Marcar como completada'}
            </button>

            <button
              type="button"
              class="btn btn-sm btn-danger delete-button">
              Eliminar
            </button>
          </div>
        </div>
      </div>
    `;
  });

  contenedorTareas.innerHTML = html;
}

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

    const fechaFormateada = formatearFecha(fechaDia);

    const claseSeleccionado =
      fechaSeleccionada === fechaFormateada ? 'dia-seleccionado' : '';

    const tieneTareas = taskManager.tasks.some(function (tarea) {
      return tarea.dueDate === fechaFormateada;
    });

    html += `
      <td>
        <button
          type="button"
          class="dia ${claseOtroMes} ${claseSeleccionado}"
          data-fecha="${fechaFormateada}">
          <span>${numeroDia}</span>
          ${tieneTareas ? '<span class="indicador-tarea"></span>' : ''}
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

// Seleccionar un día del calendario
// Seleccionar un día del calendario
calendarioDias.addEventListener('click', function (evento) {

  // Identificar el botón del día, aunque se haga clic sobre el número
  const botonDia = evento.target.closest('.dia');

  if (!botonDia) return;

  fechaSeleccionada = botonDia.dataset.fecha;
  botonAgregarTarea.disabled = false;

  const fecha = new Date(`${fechaSeleccionada}T00:00:00`);

  textoFechaSeleccionada.textContent = fecha.toLocaleDateString('es-CO', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  fechaCalendario.setFullYear(
    fecha.getFullYear(),
    fecha.getMonth(),
    1
  );

  generarCalendario();
  mostrarTareasDelDia();
});

// Mostrar el mes anterior
botonMesAnterior.addEventListener('click', function () {
  fechaCalendario.setMonth(fechaCalendario.getMonth() - 1);
  generarCalendario();
});

// Mostrar el mes siguiente
botonMesSiguiente.addEventListener('click', function () {
  fechaCalendario.setMonth(fechaCalendario.getMonth() + 1);
  generarCalendario();
});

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
    fecha: fechaSeleccionada,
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
    actualizarProgresoSemanal(); 
    mostrarProximasTareas();
    taskManager.render();
    generarCalendario();
    mostrarTareasDelDia();

    console.log(taskManager.tasks);

    formulario.reset();
  }
});

// Eventos de los botones de las tareas del día
const contenedorTareas = document.querySelector('#tareasDelDia');

contenedorTareas.addEventListener('click', function (event) {

  const boton = event.target;

  const tarjeta = boton.closest('[data-task-id]');

  if (!tarjeta) return;

  const taskId = Number(tarjeta.dataset.taskId);
  const tarea = taskManager.getTaskById(taskId);

  if (!tarea) return;

  // Completar o volver a poner como pendiente
  if (boton.classList.contains('done-button')) {

    if (tarea.status === 'Completada') {
      tarea.status = 'Pendiente';
    } else {
      tarea.status = 'Completada';
    }
  }

  // Eliminar tarea
  if (boton.classList.contains('delete-button')) {
    taskManager.deleteTask(taskId);
  }

  taskManager.save();
  actualizarProgresoSemanal();
  mostrarProximasTareas();
  mostrarTareasDelDia();
  generarCalendario();
});