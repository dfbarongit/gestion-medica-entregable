const $ = (id) => document.getElementById(id);

function limpiarFormulario() {
  $("titulo_form").textContent = "Nuevo empleado";
  $("id").value = "";
  $("nombres").value = "";
  $("apellidos").value = "";
  $("documento").value = "";
  $("correo").value = "";
  $("telefono").value = "";
  $("cargo").value = "";
  $("area").value = "";
  $("fecha_ingreso").value = "";
  $("fecha_ingreso").disabled = false;
  $("estado").value = "";
}

function cargarEmpleadoEnFormulario(empleado) {
  $("titulo_form").textContent =
    "Editar Empleado" +
    (empleado.nombres ? `: ${empleado.nombres} ${empleado.apellidos}` : "");

  $("id").value = empleado.id || "";
  $("nombres").value = empleado.nombres || "";
  $("apellidos").value = empleado.apellidos || "";
  $("documento").value = empleado.documento || "";
  $("correo").value = empleado.correo || "";
  $("telefono").value = empleado.telefono || "";
  $("cargo").value = empleado.cargo || "";
  $("area").value = empleado.area || "";
  $("fecha_ingreso").value = empleado.fecha_ingreso || "";
  $("fecha_ingreso").disabled = true;
  $("estado").value = empleado.estado || "";
}

function mostrarEmpleados(empleados) {
  const tbody = $("tEmpleados");
  tbody.innerHTML = "";

  if (!Array.isArray(empleados) || empleados.length === 0) {
    $("sinEmpleados").textContent = "No hay empleados para mostrar.";
    return;
  }

  $("sinEmpleados").textContent = "";

  empleados.forEach((empleado) => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
            <td>${empleado.nombres || ""}</td>
            <td>${empleado.apellidos || ""}</td>
            <td>${empleado.documento || ""}</td>
            <td>${empleado.correo || ""}</td>
            <td>${empleado.telefono || ""}</td>
            <td>${empleado.cargo || ""}</td>
            <td>${empleado.area || ""}</td>
            <td>${empleado.fecha_ingreso || ""}</td>
            <td>${empleado.estado || ""}</td>
            <td><button type="button" class="btnSeleccionar" data-id="${empleado.id || ""}">Editar</button></td>
        `;
    tbody.appendChild(fila);
  });

  document.querySelectorAll(".btnSeleccionar").forEach((boton) => {
    boton.addEventListener("click", () => {
      const empleado = empleados.find(
        (item) => String(item.id) === boton.dataset.id,
      );
      if (empleado) {
        cargarEmpleadoEnFormulario(empleado);
        toggleFormulario();
      }
    });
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
    } catch {
      datos = texto;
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

function valoresEmpleado() {
  return {
    nombres: $("nombres").value.trim(),
    apellidos: $("apellidos").value.trim(),
    documento: $("documento").value.trim(),
    correo: $("correo").value.trim(),
    telefono: $("telefono").value.trim(),
    cargo: $("cargo").value.trim(),
    area: $("area").value.trim(),
    fecha_ingreso: $("fecha_ingreso").value.trim(),
    estado: $("estado").value.trim(),
  };
}

function queryFiltros() {
  const parametros = new URLSearchParams();
  [
    ["documento", "filtro_documento"],
    ["area", "filtro_area"],
    ["estado", "filtro_estado"],
  ].forEach(([parametro, campo]) => {
    const valor = $(campo).value.trim();
    if (valor !== "") {
      parametros.append(parametro, valor);
    }
  });
  return parametros.toString();
}

async function listarEmpleados(aplicarFiltros = true) {
  const consulta = aplicarFiltros ? queryFiltros() : "";
  const url = API.empleados + "/empleados" + (consulta ? "?" + consulta : "");
  const datos = await peticion(url);
  if (Array.isArray(datos)) {
    mostrarEmpleados(datos);
  }
}

async function guardarEmpleado(evento) {
  evento.preventDefault();

  const id = $("id").value.trim();
  let resultado;
  if (id === "") {
    resultado = await peticion(API.empleados + "/empleados", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(valoresEmpleado()),
    });
  } else {
    resultado = await peticion(API.empleados + "/empleados/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(valoresEmpleado()),
    });
  }
  if (resultado === null) {
    return;
  }
  $("tEmpleados").innerHTML = "Cargando registros...";
  limpiarFormulario();
  await listarEmpleados();
  toggleFormulario();
}

$("btnEditar").form.addEventListener("submit", guardarEmpleado);

$("btnLimpiarEmpleado").addEventListener("click", () => {
  limpiarFormulario();
  $("resultado").textContent = "";
});

$("form_filtros").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  await listarEmpleados();
});

$("form_filtros").addEventListener("reset", (evento) => {
  evento.preventDefault();
  $("filtro_documento").value = "";
  $("filtro_area").value = "";
  $("filtro_estado").value = "";
  listarEmpleados();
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
    $("nombres").focus();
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
  limpiarFormulario();
  toggleFormulario();
});