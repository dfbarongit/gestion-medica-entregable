<?php

// use Psr\Http\Message\ResponseInterface as Response;
// use Psr\Http\Message\ServerRequestInterface as Request;
use App\Presentation\Repositories\SeguimientoRepository;
use Slim\App;

return function (App $app) {
    // $app->get('/seguimientos', function (Request $request, Response $response, $args) {
    //     $repository = new SeguimientoRepository();
    //     return $repository->all($request, $response, $args);
    // });

    $app->post('/seguimientos', [SeguimientoRepository::class, 'create']);
    $app->get('/seguimientos', [SeguimientoRepository::class, 'get']);
    $app->get('/incapacidades/{id}/seguimientos', [SeguimientoRepository::class, 'getByIncapacidad']);
    $app->put('/incapacidades/{id}/estado', [SeguimientoRepository::class, 'updateEstado']);
};
