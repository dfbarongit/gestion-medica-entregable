<?php

namespace App\Presentation\Repositories;

use App\Controllers\IncapacidadController;
use Exception;
use DomainException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class IncapacidadRepository
{

    public function create(Request $request, Response $response, $args): Response
    {
        try {
            $body = $request->getBody()->getContents();
            $data = json_decode($body, true);
            $controller = new IncapacidadController();
            $row = $controller->create($data);
            $response->getBody()->write($row->toJson());
            return $response->withStatus(201)->withHeader("Content-Type", "application/json");
        } catch (DomainException $ex) {
            // 409 Conflict: cuando se cruzan las fechas
            $response->getBody()->write(json_encode([
                    "error" => "Ya existe una incapacidad para el empleado en el rango de fechas proporcionado."
                ]));
            return $response->withStatus(409)->withHeader("Content-Type", "application/json");
        } catch (Exception $ex) {
            // 400 Bad Request: si faltan datos o fecha_inicio > fecha_fin
            return $response->withStatus(400)->withHeader("Content-Type", "application/json");
        }
    }

    public function get(Request $request, Response $response, $args): Response
    {

        $filters = $request->getQueryParams();
        $allowedFilters = ["empleado_id", "fecha", "tipo", "estado"];
        foreach ($filters as $key => $value) {
            if (!in_array($key, $allowedFilters, true) || !is_string($value) || trim($value) === "") {
                $response->getBody()->write(json_encode([
                    "error" => "Use los filtros documento, area o estado con valores de texto no vacíos."
                ]));
                return $response->withStatus(400)->withHeader("Content-Type", "application/json");
            }
        }

        $controller = new IncapacidadController();
        $rows = $controller->get_incapacidades($filters);
        $response->getBody()->write($rows->toJson());
        return $response->withHeader("Content-Type", "application/json");
    }

    public function update(Request $request, Response $response, $args): Response
    {
        try {
            $id = $args['id'];
            $body = $request->getBody()->getContents();
            $data = json_decode($body, true);
            $controller = new IncapacidadController();
            $row = $controller->update($id, $data);
            $response->getBody()->write($row->toJson());
            return $response->withHeader("Content-Type", "application/json");
        } catch (\DomainException $ex) {
            return $this->conflictResponse($response, $ex);
        } catch (ModelNotFoundException $ex) {
            return $response->withStatus(404);
        }
    }
    public function setToFinalizada(Request $request, Response $response, $args)
    {
        try {
            $id = $args['id'];
            $body = $request->getBody()->getContents();
            $data = json_decode($body, true);
            $controller = new IncapacidadController();
            $row = $controller->setToFinalizada($id);
            $response->getBody()->write($row->toJson());
            return $response->withHeader("Content-Type", "application/json");
        } catch (\DomainException $ex) {
            return $this->conflictResponse($response, $ex);
        } catch (ModelNotFoundException $ex) {
            return $response->withStatus(404);
        }
    }

    private function conflictResponse(Response $response, \DomainException $ex): Response
    {
        $response->getBody()->write(json_encode(["error" => $ex->getMessage()]));
        return $response->withStatus(409)->withHeader("Content-Type", "application/json");
    }


    public function setEstado(Request $request, Response $response, $args): Response
    {
        try {
            $id = $args['id'];
            $body = $request->getBody()->getContents();
            $controller = new EmpleadosController();
            $row = $controller->setEstado($id);
            $response->getBody()->write($row->toJson());
            return $response->withHeader("Content-Type", "application/json");
        } catch (ModelNotFoundException $ex) {
            return $response->withStatus(404);
        }
    }



    /*public function all(Request $request, Response $response, $args): Response
    {
        $controller = new UsersController();
        $rows = $controller->get_users();
        $response->getBody()->write($rows->toJson());
        return $response->withHeader("Content-Type", "application/json");
    }

    public function delete(Request $request, Response $response, $args): Response
    {
        try {
            $id = $args['id'];
            $controller = new UsersController();
            $row = $controller->delete($id);
            $response->getBody()->write($row->toJson());
            return $response->withHeader("Content-Type", "application/json");
        } catch (ModelNotFoundException $ex) {
            return $response->withStatus(404);
        }
    }*/
}
