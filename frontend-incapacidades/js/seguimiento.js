const $ = (id) => document.getElementById(id);

let incapacidades = [];
let usuariosAuth = [];

function nombreUsuario(usuario) {
    return usuario.nombre || usuario.usuario || usuario.correo || '';
}

function responsableSesion() {
    const usuario = obtenerUsuario();
    if (usuario) {
        return usuario.usuario || usuario.correo || String(usuario.id || '');
    }
    return '';
}

function responsableSesionNombre() {
    const usuario = obtenerUsuario();
    if (!usuario) {
        return '';
    }
    return nombreUsuario(usuario) || String(usuario.id || usuario.usuario || '');
}

function aplicarResponsableSesion() {
    $('usuario_responsable').value = responsableSesion();
    $('usuario_responsable_nombre').value = responsableSesionNombre();
}

function textoIncapacidad(incapacidad) {
    const empleado = incapacidad.empleado_nombre || ('Empleado ' + (incapacidad.empleado_id || ''));
    const diagnostico = incapacidad.diagnostico_general || 'Sin diagnóstico';
    return empleado + ' - ' + diagnostico;
}

function textoIncapacidadPorId(id) {
    const incapacidad = incapacidades.find((item) => String(item.id) === String(id));
    return incapacidad ? textoIncapacidad(incapacidad) : ('Incapacidad ' + (id || ''));
}

function limpiarFormulario() {
    $('titulo_form').textContent = 'Nuevo seguimiento';
    $('incapacidad_id').value = '';
    $('fecha').value = '';
    $('comentario').value = '';
    $('estado').value = '';
    aplicarResponsableSesion();
}

function limpiarFiltros() {
    $('filtroIncapacidad').value = '';
    $('filtroEstado').value = '';
    $('filtroResponsable').value = '';
}

function cargarSeguimientoEnFormulario(seguimiento) {
    $('titulo_form').textContent = 'Editar seguimiento: ' + textoIncapacidadPorId(seguimiento.incapacidad_id);
    $('incapacidad_id').value = seguimiento.incapacidad_id || '';
    $('fecha').value = seguimiento.fecha || '';
    $('comentario').value = seguimiento.comentario || '';
    $('estado').value = seguimiento.estado || '';
    aplicarResponsableSesion();
}

function llenarSelectIncapacidades(select, textoInicial, deshabilitarInicial) {
    const valorActual = select.value;

    select.innerHTML = '';

    const inicial = document.createElement('option');
    inicial.value = '';
    inicial.textContent = textoInicial;
    inicial.disabled = deshabilitarInicial;
    inicial.selected = true;
    select.appendChild(inicial);

    incapacidades.forEach((incapacidad) => {
        const opcion = document.createElement('option');
        opcion.value = incapacidad.id;
        opcion.textContent = textoIncapacidad(incapacidad);
        select.appendChild(opcion);
    });

    select.value = valorActual;
}

async function cargarDatosIncapacidades() {
    const empleados = await peticion(API.empleados + '/empleados');
    const lista = await peticion(API.incapacidades + '/incapacidades');

    const nombresEmpleados = {};
    if (Array.isArray(empleados)) {
        empleados.forEach((empleado) => {
            nombresEmpleados[empleado.id] = (empleado.nombres || '') + ' ' + (empleado.apellidos || '');
        });
    }

    incapacidades = Array.isArray(lista)
        ? lista.map((incapacidad) => ({
            ...incapacidad,
            empleado_nombre: nombresEmpleados[incapacidad.empleado_id] || ('Empleado ' + (incapacidad.empleado_id || ''))
        }))
        : [];

    llenarSelectIncapacidades($('incapacidad_id'), '--Seleccione una opción--', true);
    llenarSelectIncapacidades($('filtroIncapacidad'), 'Todas', false);
}

async function cargarUsuariosAuth() {
    const lista = await peticion(API.auth + '/auth/usuarios', {
        headers: { 'Authorization': 'Bearer ' + obtenerToken() }
    });
    usuariosAuth = Array.isArray(lista) ? lista : [];

    const select = $('filtroResponsable');
    const valorActual = select.value;

    select.innerHTML = '<option value="">Todos</option>';

    usuariosAuth.forEach((usuario) => {
        const opcion = document.createElement('option');
        opcion.value = usuario.id;
        opcion.textContent = nombreUsuario(usuario);
        select.appendChild(opcion);
    });

    select.value = valorActual;
}

function mostrarSeguimientos(seguimientos) {
    const tbody = $('tSeguimientos');
    tbody.innerHTML = '';

    if (!Array.isArray(seguimientos) || seguimientos.length === 0) {
        $('sinSeguimientos').textContent = 'No hay seguimientos para mostrar.';
        return;
    }

    $('sinSeguimientos').textContent = '';

    seguimientos.forEach((seguimiento) => {
        const fila = document.createElement('tr');
        fila.innerHTML = `
            <td>${textoIncapacidadPorId(seguimiento.incapacidad_id)}</td>
            <td>${seguimiento.fecha || ''}</td>
            <td>${seguimiento.comentario || ''}</td>
            <td>${seguimiento.estado || ''}</td>
            <td>${seguimiento.usuario_responsable || ''}</td>
            <td><button type="button" class="btnSeleccionar" data-id="${seguimiento.id || ''}">Editar</button></td>
        `;
        tbody.appendChild(fila);
    });

    document.querySelectorAll('.btnSeleccionar').forEach((boton) => {
        boton.addEventListener('click', () => {
            const seguimiento = seguimientos.find((item) => String(item.id) === boton.dataset.id);
            if (seguimiento) {
                cargarSeguimientoEnFormulario(seguimiento);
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
        } catch (e) {
            datos = texto;
        }

        if (respuesta.status === 401) {
            borrarSesion();
            mostrarUsuarioActual();
            window.location.href = 'auth.html';
        }
        if (!respuesta.ok || (datos && typeof datos === 'object' && datos.error)) {
            alert(datos?.error || `Error HTTP ${respuesta.status}`);
            return null;
        }

        return datos;
    } catch (error) {
        alert('Error: ' + error.message);
        return null;
    }
}

function valoresSeguimiento() {
    return {
        fecha: $('fecha').value.trim(),
        comentario: $('comentario').value.trim(),
        estado: $('estado').value.trim(),
        usuario_responsable: $('usuario_responsable').value.trim()
    };
}

function valorFiltroResponsable() {
    const id = $('filtroResponsable').value.trim();
    if (id === '') {
        return '';
    }

    const usuario = usuariosAuth.find((item) => String(item.id) === id);
    return usuario ? (usuario.usuario || usuario.correo || id) : id;
}

function queryFiltros() {
    const parametros = new URLSearchParams();
    [
        ['incapacidad_id', $('filtroIncapacidad').value.trim()],
        ['estado', $('filtroEstado').value.trim()],
        ['usuario_responsable', valorFiltroResponsable()]
    ].forEach(([campo, valor]) => {
        if (valor !== '') {
            parametros.append(campo, valor);
        }
    });
    return parametros.toString();
}

async function listarSeguimientos() {
    const consulta = queryFiltros();
    const url = API.seguimiento + '/seguimientos' + (consulta ? '?' + consulta : '');
    const datos = await peticion(url);
    if (Array.isArray(datos)) {
        mostrarSeguimientos(datos);
    }
}

function validarSeguimiento() {
    const campos = [
        ['incapacidad_id', 'Debe seleccionar una incapacidad.'],
        ['fecha', 'Debe indicar la fecha del seguimiento.'],
        ['comentario', 'Debe escribir un comentario.'],
        ['estado', 'Debe seleccionar un estado.'],
        ['usuario_responsable', 'Debe indicar el usuario responsable.']
    ];

    for (const [campo, mensaje] of campos) {
        if ($(campo).value.trim() === '') {
            alert(mensaje);
            return false;
        }
    }

    if (Number.isNaN(Date.parse($('fecha').value))) {
        alert('La fecha del seguimiento no es válida.');
        return false;
    }

    return true;
}

async function registrarSeguimiento(evento) {
    evento.preventDefault();

    if (!validarSeguimiento()) {
        return;
    }

    const incapacidadId = $('incapacidad_id').value.trim();

    const resultado = await peticion(API.seguimiento + '/seguimientos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            incapacidad_id: incapacidadId,
            ...valoresSeguimiento()
        })
    });

    if (resultado === null) {
        return;
    }

    limpiarFormulario();
    await listarSeguimientos();
    toggleFormulario();
}

$('btnGuardar').form.addEventListener('submit', registrarSeguimiento);

$('btnBuscarHistorial').addEventListener('click', listarSeguimientos);

$('btnLimpiarFiltrosHistorial').addEventListener('click', () => {
    limpiarFiltros();
    listarSeguimientos();
});

$('btnGuardar').form.addEventListener('reset', (evento) => {
    evento.preventDefault();
    limpiarFormulario();
});

$('btnCerrarSesion').addEventListener('click', async () => {
    await cerrarSesionActual();
});

document.addEventListener('DOMContentLoaded', async () => {
    mostrarUsuarioActual();
    const autenticado = await requerirAutenticacion();
    if (!autenticado) {
        return;
    }

    aplicarResponsableSesion();

    await cargarDatosIncapacidades();
    await cargarUsuariosAuth();
    listarSeguimientos();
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
    $("incapacidad_id").focus();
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