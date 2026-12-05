const $ = (id) => document.getElementById(id);

function limpiarFormulario() {
  $("titulo_form").textContent = "Nueva incapacidad";

  $("id").disabled = false;
  $("empleado_id").disabled = false;
  $("tipo").disabled = false;
  $("diagnostico_general").disabled = false;
  $("entidad_medica").disabled = false;

  $("id").value = "";
  $("empleado_id").value = "";
  $("fecha_inicio").value = "";
  $("fecha_fin").value = "";
  $("tipo").value = "";
  $("diagnostico_general").value = "";
  $("entidad_medica").value = "";
  $("observaciones").value = "";
  $("estado").value = "";
}

function limpiarFiltros() {
  $("filtroEmpleado").value = "";
  $("filtroFecha").value = "";
  $("filtroTipo").value = "";
  $("filtroEstado").value = "";
}

async function cargarIncapacidadEnFormulario(incapacidad) {
  const empleado = await getEmpleado(incapacidad.empleado_id);
  if (!empleado) {
    alert("El empleado no existe o no se pudo obtener su información.");
    return;
  }
  $("titulo_form").textContent =
    "Editar Incapacidad" +
    (empleado ? `: ${empleado.nombres} ${empleado.apellidos}` : "");

  $("id").disabled = true;
  $("empleado_id").disabled = true;
  $("tipo").disabled = true;
  $("diagnostico_general").disabled = true;
  $("entidad_medica").disabled = true;

  $("id").value = incapacidad.id || "";
  $("empleado_id").value = incapacidad.empleado_id || "";
  $("fecha_inicio").value = incapacidad.fecha_inicio || "";
  $("fecha_fin").value = incapacidad.fecha_fin || "";
  $("tipo").value = incapacidad.tipo || "";
  $("diagnostico_general").value = incapacidad.diagnostico_general || "";
  $("entidad_medica").value = incapacidad.entidad_medica || "";
  $("observaciones").value = incapacidad.observaciones || "";
  $("estado").value = incapacidad.estado || "";
}

async function getEmpleado(empleadoId) {
  const empleado = await peticion(API.empleados + "/empleados/" + empleadoId, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });
  if (!empleado) {
    alert("El empleado no existe o no se pudo obtener su información.");
    return null;
  }
  return empleado;
}

function mostrarIncapacidades(incapacidades) {
  const tbody = $("tIncapacidades");
  tbody.innerHTML = "";

  if (!Array.isArray(incapacidades) || incapacidades.length === 0) {
    $("sinIncapacidades").textContent = "No hay incapacidades para mostrar.";
    return;
  }

  $("sinIncapacidades").textContent = "";

  incapacidades.forEach(async (incapacidad) => {
    const fila = document.createElement("tr");

    const empleado = await getEmpleado(incapacidad.empleado_id);

    fila.innerHTML = `
            <td>${empleado.nombres + " " + empleado.apellidos || ""}</td>
            <td>${incapacidad.fecha_inicio || ""}</td>
            <td>${incapacidad.fecha_fin || ""}</td>
            <td>${incapacidad.tipo || ""}</td>
            <td>${incapacidad.diagnostico_general || ""}</td>
            <td>${incapacidad.entidad_medica || ""}</td>
            <td>${incapacidad.observaciones || ""}</td>
            <td>${incapacidad.estado || ""}</td>
            <td>${incapacidad.dias_incapacidad || ""}</td>
            <td><button type="button" class="btnSeleccionar" data-id="${incapacidad.id || ""}">Editar</button></td>
        `;
    fila.querySelector(".btnSeleccionar").addEventListener("click", () => {
      cargarIncapacidadEnFormulario(incapacidad);
      toggleFormulario();
    });
    tbody.appendChild(fila);
  });
}

async function peticion(url, opciones) {
  const autenticado = await requerirAutenticacion();
  if (!autenticado) {
    return null;
  }
  try {
    const respuesta = await fetch(url, opciones);
    const texto = await respuesta.text();
    let datos;
    try {
      datos = JSON.parse(texto);
    } catch (e) {
      datos = texto;
    }

    if (respuesta.status === 401) {
      borrarSesion();
      mostrarUsuarioActual();
      window.location.href = "auth.html";
    }
    if (!respuesta.ok || (datos && typeof datos === "object" && datos.error)) {
      alert(datos?.error || `Error HTTP ${respuesta.status}`);
      return null;
    }

    return datos;
  } catch (error) {
    alert("Error: " + error.message);
    return null;
  }
}

function valoresIncapacidad() {
  return {
    empleado_id: $("empleado_id").value.trim(),
    fecha_inicio: $("fecha_inicio").value.trim(),
    fecha_fin: $("fecha_fin").value.trim(),
    tipo: $("tipo").value.trim(),
    diagnostico_general: $("diagnostico_general").value.trim(),
    entidad_medica: $("entidad_medica").value.trim(),
    observaciones: $("observaciones").value.trim(),
    estado: $("estado").value.trim(),
  };
}

async function listarEmpleados() {
  const datos = await peticion(API.empleados + "/empleados");
  if (Array.isArray(datos)) {
    mostrarEmpleados(datos);
  }
}

async function mostrarEmpleados(empleados) {
  const select = $("empleado_id");
  const filtro = $("filtroEmpleado");

  select.innerHTML =
    '<option value="" selected disabled>--Seleccione una opción--</option>';
  filtro.innerHTML = '<option value="">Todos</option>';

  empleados.forEach((empleado) => {
    const nombre = empleado.nombres + " " + empleado.apellidos;

    const option = document.createElement("option");
    option.value = empleado.id;
    option.textContent = nombre;
    select.appendChild(option);

    const opcionFiltro = document.createElement("option");
    opcionFiltro.value = empleado.id;
    opcionFiltro.textContent = nombre;
    filtro.appendChild(opcionFiltro);
  });
}

function queryFiltros() {
  const parametros = new URLSearchParams();
  [
    ["empleado_id", $("filtroEmpleado").value.trim()],
    ["fecha", $("filtroFecha").value.trim()],
    ["tipo", $("filtroTipo").value.trim()],
    ["estado", $("filtroEstado").value.trim()],
  ].forEach(([campo, valor]) => {
    if (valor !== "") {
      parametros.append(campo, valor);
    }
  });
  return parametros.toString();
}

async function listarIncapacidades() {
  const consulta = queryFiltros();
  const url =
    API.incapacidades + "/incapacidades" + (consulta ? "?" + consulta : "");
  const datos = await peticion(url);
  if (Array.isArray(datos)) {
    mostrarIncapacidades(datos);
  }
}

async function guardarIncapacidad(evento) {
  evento.preventDefault();

  const id = $("id").value.trim();
  try {
    if ($("fecha_inicio").value.trim() > $("fecha_fin").value.trim()) {
      alert("La fecha de inicio no puede ser posterior a la fecha de fin.");
      return;
    }
    if (id === "") {
      await peticion(API.incapacidades + "/incapacidades", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(valoresIncapacidad()),
      });
    } else {
      await peticion(API.incapacidades + "/incapacidades/" + id, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fecha_inicio: $("fecha_inicio").value.trim(),
          fecha_fin: $("fecha_fin").value.trim(),
          observaciones: $("observaciones").value.trim(),
          estado: $("estado").value.trim(),
        }),
      });
    }
  } catch (error) {
    alert("Error al guardar la incapacidad: " + error.message);
  }
  $("tIncapacidades").innerHTML = "Cargando registros...";
  await listarIncapacidades();
  toggleFormulario();
}

$("btnGuardar").form.addEventListener("submit", guardarIncapacidad);

$("btnLimpiarIncapacidad").addEventListener("click", () => {
  limpiarFormulario();
});

$("btnBuscar").addEventListener("click", listarIncapacidades);

$("btnLimpiarFiltros").addEventListener("click", () => {
  limpiarFiltros();
  listarIncapacidades();
});

$("btnCerrarSesion").addEventListener("click", async () => {
  await cerrarSesionActual(alert);
});

document.addEventListener("DOMContentLoaded", async () => {
  mostrarUsuarioActual();
  const autenticado = await requerirAutenticacion();
  if (!autenticado) {
    return;
  }
  listarEmpleados();
  listarIncapacidades();
});

//logica css
function actualizarFondoFormulario() {
  const formularioAbierto = $("formulario-principal").classList.contains(
    "panel-formulario-open",
  );
  $("formulario-backdrop").classList.toggle(
    "formulario-backdrop-visible",
    formularioAbierto,
  );
  document
    .querySelectorAll(
      "header, footer, main > :not(#formulario-principal):not(#formulario-backdrop)",
    )
    .forEach((elemento) => {
      elemento.inert = formularioAbierto;
    });

  if (formularioAbierto) {
    $("empleado_id").focus();
  } else {
    $("btnForm").focus();
  }
}

function toggleFormulario() {
  if ($("formulario-principal").classList.contains("panel-formulario-close")) {
    $("formulario-principal").classList.replace(
      "panel-formulario-close",
      "panel-formulario-open",
    );
  } else {
    $("formulario-principal").classList.replace(
      "panel-formulario-open",
      "panel-formulario-close",
    );
  }
  actualizarFondoFormulario();
}

$("btnForm").addEventListener("click", () => {
  toggleFormulario();
});
$("btnFormClose").addEventListener("click", () => {
  toggleFormulario();
  limpiarFormulario();
});
