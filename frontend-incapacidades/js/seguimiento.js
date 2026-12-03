const $ = (id) => document.getElementById(id);

function mostrar(texto) {
    $('resultado').textContent = texto;
}

function responsableSesion() {
    const usuario = obtenerUsuario();
    if (usuario && (usuario.id || usuario.usuario)) {
        return usuario.id || usuario.usuario;
    }
    return '';
}

function limpiarFormulario() {
    $('incapacidad_id').value = '';
    $('fecha').value = '';
    $('comentario').value = '';
    $('estado').value = '';
    $('usuario_responsable').value = responsableSesion();
}

function limpiarFiltros() {
    $('filtroIncapacidad').value = '';
    $('filtroEstado').value = '';
    $('filtroResponsable').value = '';
    $('filtroFechaDesde').value = '';
    $('filtroFechaHasta').value = '';
}

function cargarSeguimientoEnFormulario(seguimiento) {
    $('incapacidad_id').value = seguimiento.incapacidad_id || '';
    $('fecha').value = seguimiento.fecha || '';
    $('comentario').value = seguimiento.comentario || '';
    $('estado').value = seguimiento.estado || '';
    $('usuario_responsable').value = seguimiento.usuario_responsable || '';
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
            <td>${seguimiento.incapacidad_id || ''}</td>
            <td>${seguimiento.fecha || ''}</td>
            <td>${seguimiento.comentario || ''}</td>
            <td>${seguimiento.estado || ''}</td>
            <td>${seguimiento.usuario_responsable || ''}</td>
            <td>${seguimiento.created_at || ''}</td>
            <td>${seguimiento.updated_at || ''}</td>
            <td><button type="button" class="btnSeleccionar" data-id="${seguimiento.id || ''}">Seleccionar</button></td>
        `;
        tbody.appendChild(fila);
    });

    document.querySelectorAll('.btnSeleccionar').forEach((boton) => {
        boton.addEventListener('click', () => {
            const seguimiento = seguimientos.find((item) => String(item.id) === boton.dataset.id);
            if (seguimiento) {
                cargarSeguimientoEnFormulario(seguimiento);
                mostrar('Seguimiento seleccionado en el formulario.');
            }
        });
    });
}

async function peticion(url, opciones) {
    const autenticado = await requerirAutenticacion();
    if (!autenticado) {
        return null;
    }

    mostrar('Cargando...');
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
            window.location.href = 'auth.html';
        }

        return datos;
    } catch (error) {
        mostrar('Error: ' + error.message);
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

function queryFiltros() {
    const parametros = new URLSearchParams();
    [
        ['incapacidad_id', $('filtroIncapacidad').value.trim()],
        ['estado', $('filtroEstado').value.trim()],
        ['usuario_responsable', $('filtroResponsable').value.trim()],
        ['fecha_desde', $('filtroFechaDesde').value.trim()],
        ['fecha_hasta', $('filtroFechaHasta').value.trim()]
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
        ['incapacidad_id', 'Debe indicar el id de la incapacidad.'],
        ['fecha', 'Debe indicar la fecha del seguimiento.'],
        ['comentario', 'Debe escribir un comentario.'],
        ['estado', 'Debe seleccionar un estado.'],
        ['usuario_responsable', 'Debe indicar el usuario responsable.']
    ];

    for (const [campo, mensaje] of campos) {
        if ($(campo).value.trim() === '') {
            mostrar(mensaje);
            return false;
        }
    }

    if (Number.isNaN(Date.parse($('fecha').value))) {
        mostrar('La fecha del seguimiento no es válida.');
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

    await peticion(API.seguimiento + '/seguimientos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            incapacidad_id: incapacidadId,
            ...valoresSeguimiento()
        })
    });

    listarSeguimientos();
}

$('btnGuardar').form.addEventListener('submit', registrarSeguimiento);

$('btnCambiarEstado').addEventListener('click', async () => {
    if (!validarSeguimiento()) {
        return;
    }

    const incapacidadId = $('incapacidad_id').value.trim();

    await peticion(API.seguimiento + '/incapacidades/' + incapacidadId + '/estado', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(valoresSeguimiento())
    });
    listarSeguimientos();
});

$('btnHistorial').addEventListener('click', async () => {
    const incapacidadId = $('incapacidad_id').value.trim();
    if (incapacidadId === '') {
        mostrar('Debe indicar el id de la incapacidad.');
        return;
    }

    const datos = await peticion(API.seguimiento + '/incapacidades/' + incapacidadId + '/seguimientos');
    if (Array.isArray(datos)) {
        mostrarSeguimientos(datos);
    }
});

$('btnBuscarHistorial').addEventListener('click', listarSeguimientos);

$('btnLimpiarFiltrosHistorial').addEventListener('click', () => {
    limpiarFiltros();
    listarSeguimientos();
});

$('btnGuardar').form.addEventListener('reset', (evento) => {
    evento.preventDefault();
    limpiarFormulario();
    $('resultado').textContent = '';
});

$('btnValidarSesion').addEventListener('click', async () => {
    const valida = await validarSesionActual(mostrar);
    if (valida === false) {
        window.location.href = 'auth.html';
    }
});

$('btnCerrarSesion').addEventListener('click', async () => {
    await cerrarSesionActual(mostrar);
});

document.addEventListener('DOMContentLoaded', async () => {
    mostrarUsuarioActual();
    const autenticado = await requerirAutenticacion();
    if (!autenticado) {
        return;
    }

    $('usuario_responsable').value = responsableSesion();

    listarSeguimientos();
});
