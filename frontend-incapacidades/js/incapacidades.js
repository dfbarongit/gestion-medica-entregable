const $ = (id) => document.getElementById(id);

function mostrar(texto) {
  $("resultado").textContent = texto;
}

function limpiarFormulario() {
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

function cargarIncapacidadEnFormulario(incapacidad) {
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

function mostrarIncapacidades(incapacidades) {
  const tbody = $("tIncapacidades");
  tbody.innerHTML = "";

  if (!Array.isArray(incapacidades) || incapacidades.length === 0) {
    $("sinIncapacidades").textContent = "No hay incapacidades para mostrar.";
    return;
  }

  $("sinIncapacidades").textContent = "";

  incapacidades.forEach((incapacidad) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
            <td>${incapacidad.empleado_id || ""}</td>
            <td>${incapacidad.fecha_inicio || ""}</td>
            <td>${incapacidad.fecha_fin || ""}</td>
            <td>${incapacidad.tipo || ""}</td>
            <td>${incapacidad.diagnostico_general || ""}</td>
            <td>${incapacidad.entidad_medica || ""}</td>
            <td>${incapacidad.observaciones || ""}</td>
            <td>${incapacidad.estado || ""}</td>
            <td>${incapacidad.dias_incapacidad || ""}</td>
            <td><button type="button" class="btnSeleccionar" data-id="${incapacidad.id || ""}">Seleccionar</button></td>
        `;
    tbody.appendChild(fila);
  });

  document.querySelectorAll(".btnSeleccionar").forEach((boton) => {
    boton.addEventListener("click", () => {
      const incapacidad = incapacidades.find(
        (item) => String(item.id) === boton.dataset.id,
      );
      if (incapacidad) {
        cargarIncapacidadEnFormulario(incapacidad);
        mostrar("Incapacidad seleccionada. Puede actualizarla o finalizarla.");
      }
    });
  });
}

async function peticion(url, opciones) {
  const autenticado = await requerirAutenticacion();
  if (!autenticado) {
    return null;
  }

  mostrar("Cargando...");
  try {
    const respuesta = await fetch(url, opciones);
    const texto = await respuesta.text();
    let datos;
    try {
      datos = JSON.parse(texto);
    } catch (e) {
      datos = texto;
    }

    mostrar(JSON.stringify(datos, null, 2));

    if (respuesta.status === 401) {
      borrarSesion();
      mostrarUsuarioActual();
      window.location.href = "auth.html";
    }

    return datos;
  } catch (error) {
    mostrar("Error: " + error.message);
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

  listarIncapacidades();
}

$("btnGuardar").form.addEventListener("submit", guardarIncapacidad);

$("btnFinalizar").addEventListener("click", async () => {
  const id = $("id").value.trim();
  if (id === "") {
    mostrar("Debe seleccionar una incapacidad para finalizarla.");
    return;
  }

  await peticion(API.incapacidades + "/incapacidades/finalizar/" + id, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ estado: "finalizada" }),
  });
  listarIncapacidades();
});

$("btnLimpiarIncapacidad").addEventListener("click", () => {
  limpiarFormulario();
  $("resultado").textContent = "";
});

$("btnBuscar").addEventListener("click", listarIncapacidades);

$("btnLimpiarFiltros").addEventListener("click", () => {
  limpiarFiltros();
  listarIncapacidades();
});

$("btnValidarSesion").addEventListener("click", async () => {
  const valida = await validarSesionActual(mostrar);
  if (valida === false) {
    window.location.href = "auth.html";
  }
});

$("btnCerrarSesion").addEventListener("click", async () => {
  await cerrarSesionActual(mostrar);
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
