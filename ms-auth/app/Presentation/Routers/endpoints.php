<?php
namespace App\Presentation\Routers;

use App\Presentation\Repositories\AuthRepository;
//use Psr\Http\Message\ResponseInterface as Response;
//use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\App;

return function (App $app) {
    $authMiddleware = require __DIR__ . '/../../Middlewares/auth_middleware.php';

    // Pública
    $app->post('/auth/login', [AuthRepository::class, 'login']);

    // Protegidas
    $app->post('/auth/logout', [AuthRepository::class, 'logout'])->add($authMiddleware);
    $app->get('/auth/validate', [AuthRepository::class, 'validate'])->add($authMiddleware);
    $app->get('/auth/usuarios', [AuthRepository::class, 'getUsuarios'])->add($authMiddleware);
};
