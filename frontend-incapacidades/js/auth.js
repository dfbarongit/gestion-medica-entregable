const $ = (id) => document.getElementById(id);

function cargarTokenGuardado() {
  const token = obtenerToken();
  if (token) {
    window.location.href = "empleados.html";
    $("token").value = token;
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
    alert("Error: " + error.message);
  }
}

$("btnLogin").form.addEventListener("submit", iniciarSesion);

$("btnLimpiarAuth").addEventListener("click", () => {
  $("token").value = "";
  $("resultado").textContent = "";
});

cargarTokenGuardado();
