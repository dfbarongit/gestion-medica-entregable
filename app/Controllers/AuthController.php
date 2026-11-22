<?php
namespace App\Controllers;

use App\Models\User;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

use Illuminate\Database\Eloquent\Collection;

class AuthController
{
    /**
     * Valida credenciales, genera token y activa la sesión en BD.
     * Retorna un arreglo con 'token' y 'usuario', o null si las credenciales fallan.
     */
    public function login(string $identificador, string $contrasena): ?array
    {
        $usuario = User::where('usuario', $identificador)
            ->orWhere('correo', $identificador)
            ->first();

        // Validar existencia y contraseña contra la columna 'contrasena'
        // (Si guardas claves en texto plano en pruebas, cambia password_verify(...) por: $contrasena !== $usuario->contrasena)
        if (!$usuario || $contrasena !== $usuario->contrasena) {
            return null;
        }

        // Generar token aleatorio de 64 caracteres
        $token = bin2hex(random_bytes(32));

        // Actualizar token y estado activo de sesión
        $usuario->token = $token;
        $usuario->sesion_activa = 1;
        $usuario->save();

        return [
            'token' => $token,
            'usuario' => [
                'id' => $usuario->id,
                'usuario' => $usuario->usuario,
                'correo' => $usuario->correo,
                'nombre' => $usuario->nombre ?? ''
            ]
        ];
    }

    /**
     * Invalida el token y marca la sesión como inactiva.
     */
    public function logout(int $usuarioId): bool
    {
        $usuario = User::find($usuarioId);

        if (!$usuario) {
            return false;
        }

        $usuario->token = null;
        $usuario->sesion_activa = 0;
        return $usuario->save();
    }
}