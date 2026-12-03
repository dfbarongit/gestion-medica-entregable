const $ = (id) => document.getElementById(id);

async function cargarTokenGuardado() {
  const token = obtenerToken();
  if (token) {
    const valida = await validarSesionActual((mensaje) => {
      $("error_credenciales").textContent = mensaje;
    });
    if (valida) {
      window.location.href = "empleados.html";
      return;
    }
  }
  mostrarUsuarioActual();
}

async function iniciarSesion(evento) {
  evento.preventDefault();
  try {
    const respuesta = await fetch(API.auth + "/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuario: $("usuario").value.trim(),
        contrasena: $("contrasena").value,
      }),
    });

    const datos = await respuesta.json();
    if (!respuesta.ok || (datos && typeof datos === "object" && datos.error)) {
        $("error_credenciales").textContent = datos?.error || `Error HTTP ${respuesta.status}`;
      return null;
    }

    if (respuesta.ok && datos.token) {
      guardarSesion(datos.token, datos.usuario);
      mostrarUsuarioActual();
      window.location.href = "empleados.html";
    }
  } catch (error) {
    $("error_credenciales").textContent =
      "No hay conexión con el servicio de autenticación. Verifica que los microservicios estén iniciados.";
  }
}

$("btnLogin").form.addEventListener("submit", iniciarSesion);

$("btnLimpiarAuth").addEventListener("click", () => {
  $("token").value = "";
  $("resultado").textContent = "";
});

cargarTokenGuardado();
