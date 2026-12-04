<?php

namespace App\Presentation\Repositories;

use App\Controllers\AuthController;
use App\Models\User;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class AuthRepository
{
    private AuthController $controller;

    public function __construct()
    {
        $this->controller = new AuthController();
    }

    /**
     * 8.1.1 Inicio de sesión (POST /login)
     */
    public function login(Request $request, Response $response): Response
    {
        try {
            $body = $request->getBody()->getContents();
            $data = json_decode($body, true) ?? [];

            $identificador = trim($data['identificador'] ?? $data['usuario'] ?? $data['correo'] ?? '');
            $contrasena = $data['contrasena'] ?? $data['password'] ?? '';

            if (empty($identificador) || empty($contrasena)) {
                $response->getBody()->write(json_encode([
                    'error' => 'Debe ingresar usuario/correo y contraseña'
                ]));
                return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
            }

            $resultado = $this->controller->login($identificador, $contrasena);

            if (!$resultado) {
                $response->getBody()->write(json_encode([
                    'error' => 'Credenciales incorrectas'
                ]));
                return $response->withStatus(401)->withHeader('Content-Type', 'application/json');
            }

            $response->getBody()->write(json_encode([
                'mensaje' => 'Inicio de sesión exitoso',
                'token' => $resultado['token'],
                'usuario' => $resultado['usuario']
            ]));
            return $response->withStatus(200)->withHeader('Content-Type', 'application/json');

        } catch (\Throwable $e) {
            $response->getBody()->write(json_encode([
                'error' => 'Error interno en el servidor de autenticación',
                'detalle' => $e->getMessage()
            ]));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }

    /**
     * 8.1.2 Cierre de sesión (POST /logout)
     */
    public function logout(Request $request, Response $response): Response
    {
        try {
            // El middleware ya validó el token y adjuntó el usuario autenticado
            $usuario = $request->getAttribute('usuario');

            if ($usuario) {
                $this->controller->logout($usuario->id);
            }

            $response->getBody()->write(json_encode([
                'mensaje' => 'Sesión cerrada correctamente'
            ]));
            return $response->withStatus(200)->withHeader('Content-Type', 'application/json');

        } catch (\Throwable $e) {
            $response->getBody()->write(json_encode([
                'error' => 'Error al cerrar sesión',
                'detalle' => $e->getMessage()
            ]));
            return $response->withStatus(500)->withHeader('Content-Type', 'application/json');
        }
    }

    /**
     * 8.1.3 Validación de sesión (GET /validate)
     */
    public function validate(Request $request, Response $response): Response
    {
        $usuario = $request->getAttribute('usuario');

        $response->getBody()->write(json_encode([
            'autenticado' => true,
            'usuario' => [
                'id' => $usuario->id,
                'usuario' => $usuario->usuario,
                'correo' => $usuario->correo,
                'nombre' => $usuario->nombre ?? ''
            ]
        ]));

        return $response->withStatus(200)->withHeader('Content-Type', 'application/json');
    }

    public function getUsuarios(Request $request, Response $response): Response
    {
        $usuarios = User::select('id', 'usuario', 'nombre', 'correo')->get();
        $response->getBody()->write($usuarios->toJson());
        return $response->withHeader('Content-Type', 'application/json');
    }
}
