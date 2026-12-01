<?php

namespace App\Presentation\Repositories;

use App\Controllers\SeguimientoController;
use DomainException;
use Exception;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class SeguimientoRepository
{
    public function create(Request $request, Response $response, $args): Response
    {
        try {
            $body = $request->getBody()->getContents();
            $data = json_decode($body, true);
            if (!is_array($data)) {
                $data = [];
            }

            $controller = new SeguimientoController();
            $row = $controller->create($data);
            $response->getBody()->write($row->toJson());
            return $response->withStatus(201)->withHeader("Content-Type", "application/json");
        } catch (ModelNotFoundException $ex) {
            return $this->errorResponse($response, "La incapacidad o el usuario responsable no existen.", 404);
        } catch (DomainException $ex) {
            return $this->errorResponse($response, $ex->getMessage(), 400);
        } catch (Exception $ex) {
            return $this->errorResponse($response, $ex->getMessage(), 400);
        }
    }

    public function get(Request $request, Response $response, $args): Response
    {
        $filters = $request->getQueryParams();
        $allowedFilters = ["incapacidad_id", "estado", "usuario_responsable", "fecha", "fecha_desde", "fecha_hasta"];

        foreach ($filters as $key => $value) {
            if (!in_array($key, $allowedFilters, true) || !is_string($value) || trim($value) === "") {
                $response->getBody()->write(json_encode([
                    "error" => "Use los filtros incapacidad_id, estado, usuario_responsable, fecha, fecha_desde o fecha_hasta con valores de texto no vacíos."
                ]));
                return $response->withStatus(400)->withHeader("Content-Type", "application/json");
            }
        }

        $controller = new SeguimientoController();
        $rows = $controller->get_historial($filters);
        $response->getBody()->write($rows->toJson());
        return $response->withHeader("Content-Type", "application/json");
    }

    public function getByIncapacidad(Request $request, Response $response, $args): Response
    {
        $filters = $request->getQueryParams();
        $filters["incapacidad_id"] = $args["id"];

        $request = $request->withQueryParams($filters);

        return $this->get($request, $response, $args);
    }

    public function updateEstado(Request $request, Response $response, $args): Response
    {
        try {
            $id = $args['id'];
            $body = $request->getBody()->getContents();
            $data = json_decode($body, true);
            if (!is_array($data)) {
                $data = [];
            }

            $controller = new SeguimientoController();
            $row = $controller->actualizarEstado((int) $id, $data);
            $response->getBody()->write($row->toJson());
            return $response->withHeader("Content-Type", "application/json");
        } catch (ModelNotFoundException $ex) {
            return $this->errorResponse($response, "La incapacidad o el usuario responsable no existen.", 404);
        } catch (DomainException $ex) {
            return $this->errorResponse($response, $ex->getMessage(), 400);
        } catch (Exception $ex) {
            return $this->errorResponse($response, $ex->getMessage(), 400);
        }
    }

    private function errorResponse(Response $response, string $mensaje, int $status): Response
    {
        $response->getBody()->write(json_encode(["error" => $mensaje]));
        return $response->withStatus($status)->withHeader("Content-Type", "application/json");
    }
}
