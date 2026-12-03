function obtenerToken() {
    return localStorage.getItem('token') || '';
}

function obtenerUsuario() {
    const datos = localStorage.getItem('usuario');
    if (!datos) {
        return null;
    }
    try {
        return JSON.parse(datos);
    } catch (e) {
        return null;
    }
}

function guardarSesion(token, usuario) {
    localStorage.setItem('token', token);
    localStorage.setItem('usuario', JSON.stringify(usuario || {}));
}

function borrarSesion() {
    localStorage.removeItem('token');
    localStorage.removeItem('usuario');
}

function mostrarUsuarioActual() {
    const elemento = document.getElementById('usuarioActual');
    if (!elemento) {
        return;
    }
    const usuario = obtenerUsuario();
    if (usuario && (usuario.usuario || usuario.nombre || usuario.correo)) {
        elemento.textContent = usuario.usuario || usuario.nombre || usuario.correo;
    } else {
        elemento.textContent = 'No autenticado';
    }
}

async function validarSesionActual(mostrarMensaje) {
    const token = obtenerToken();
    if (!token) {
        borrarSesion();
        mostrarUsuarioActual();
        if (mostrarMensaje) {
            mostrarMensaje('No hay una sesión activa.');
        }
        return false;
    }

    try {
        const respuesta = await fetch(API.auth + '/auth/validate', {
            method: 'GET',
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });

        const datos = await respuesta.json();

        if (!respuesta.ok) {
            if (respuesta.status === 401 || respuesta.status === 403) {
                borrarSesion();
                mostrarUsuarioActual();
                if (mostrarMensaje) {
                    mostrarMensaje(JSON.stringify(datos, null, 2));
                }
                return false;
            }

            if (mostrarMensaje) {
                mostrarMensaje('El servicio de autenticación no está disponible (HTTP ' + respuesta.status + ').');
            }
            return null;
        }

        if (datos.usuario) {
            guardarSesion(token, datos.usuario);
        }
        mostrarUsuarioActual();
        if (mostrarMensaje) {
            //mostrarMensaje('Sesión válida.');
            //mostrarMensaje(JSON.stringify(datos, null, 2));
        }
        return true;
    } catch (error) {
        if (mostrarMensaje) {
            mostrarMensaje('No hay conexión con el servicio de autenticación. Verifica que los microservicios estén iniciados.');
        }
        return null;
    }
}

async function requerirAutenticacion() {
    const token = obtenerToken();
    if (!token) {
        window.location.href = 'auth.html';
        return false;
    }

    const valida = await validarSesionActual(alert);
    if (valida === false) {
        window.location.href = 'auth.html';
    }

    return valida === true;
}

async function cerrarSesionActual(mostrarMensaje) {
    const token = obtenerToken();

    if (token) {
        try {
            const respuesta = await fetch(API.auth + '/auth/logout', {
                method: 'POST',
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            });
            const datos = await respuesta.json();
            if (mostrarMensaje) {
                mostrarMensaje('Sesión cerrada correctamente.');
                //mostrarMensaje(JSON.stringify(datos, null, 2));
            }
        } catch (error) {
            if (mostrarMensaje) {
                mostrarMensaje('Error: ' + error.message);
            }
        }
    }

    borrarSesion();
    mostrarUsuarioActual();
    window.location.href = 'auth.html';
}
