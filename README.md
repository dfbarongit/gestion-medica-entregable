# ms-auth
Microservicio de autenticación

## Sesiones

Las sesiones usan las columnas existentes `token` y `sesion_activa` de `usuarios`; no requieren crear otra tabla. Se genera un token Bearer aleatorio, se almacena su hash SHA-256 y el logout invalida el token y pone la sesión como inactiva. Un nuevo inicio de sesión reemplaza el token anterior de ese usuario. Las contraseñas nuevas se guardan con `password_hash`; las contraseñas existentes en texto plano se convierten a hash cuando el usuario inicia sesión correctamente.

### Iniciar sesión

`POST /auth/login` acepta JSON con `identifier` (o `usuario`, `username`, `correo` o `email`) y `password` (o `contrasena`). El identificador se busca primero en `usuario` y luego en `correo` de `usuarios`.

Una respuesta correcta contiene `access_token`, `token_type` y `user`. Credenciales incorrectas devuelven `401`; campos faltantes o JSON inválido devuelven `400`.

### Validar sesión en otros microservicios

En cada solicitud protegida, el microservicio debe enviar el token recibido del frontend a `GET /auth/validate` en el encabezado `Authorization: Bearer <token>`. Solo debe continuar la solicitud si recibe `200` con `authenticated: true`; `401` significa que el token falta, fue invalidado o no corresponde a una sesión activa. No se debe confiar en un token sin validar su estado activo en este endpoint.

### Cerrar sesión

`POST /auth/logout` recibe el encabezado `Authorization: Bearer <token>` y desactiva la sesión. Las validaciones posteriores del mismo token devolverán `401`.

Los ejemplos de solicitudes están en [endpoints.http](endpoints.http).
