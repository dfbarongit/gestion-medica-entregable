<?php

// use Psr\Http\Message\ResponseInterface as Response;
// use Psr\Http\Message\ServerRequestInterface as Request;
use App\Presentation\Repositories\IncapacidadRepository;
use Slim\App;

return function (App $app) {
    // $app->get('/usuarios', function (Request $request, Response $response, $args) {
    //     $repository = new EmpleadoRepository();
    //     return $repository->all($request, $response, $args);
    // });
    
    $app->post('/incapacidades', [IncapacidadRepository::class, 'create']);
    $app->get('/incapacidades', [IncapacidadRepository::class, 'get']);
    $app->put('/incapacidades/{id}', [IncapacidadRepository::class, 'update']);
    $app->put('/incapacidades/finalizar/{id}', [IncapacidadRepository::class, 'setToFinalizada']);
    $app->put('/empleados/{id}/estado', [EmpleadoRepository::class, 'setEstado']);
};
