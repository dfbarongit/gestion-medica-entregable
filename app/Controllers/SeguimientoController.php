<?php

namespace App\Controllers;

use App\Models\Incapacidad;
use App\Models\Seguimiento;
use App\Models\User;
use DateTime;
use DomainException;
use Exception;
use Illuminate\Database\Eloquent\Collection;

class SeguimientoController
{
    public function create(array $data): Seguimiento
    {
        $this->validaciones($data);

        $incapacidad = Incapacidad::findOrFail((int) $data["incapacidad_id"]);
        $this->validarUsuarioResponsable($data["usuario_responsable"]);

        $estado = trim((string) $data["estado"]);

        // El estado informado en el seguimiento queda reflejado en la incapacidad.
        $incapacidad->estado = $estado;
        $incapacidad->save();

        $seguimiento = new Seguimiento();
        $seguimiento->incapacidad_id = (int) $data["incapacidad_id"];
        $seguimiento->fecha = new DateTime($data["fecha"]);
        $seguimiento->comentario = trim((string) $data["comentario"]);
        $seguimiento->estado = $estado;
        $seguimiento->usuario_responsable = $data["usuario_responsable"];
        $seguimiento->save();

        return $seguimiento;
    }

    public function get_historial(array $filters = []): Collection
    {
        $query = Seguimiento::query();

        foreach (["incapacidad_id", "estado", "usuario_responsable"] as $field) {
            if (!empty($filters[$field])) {
                $query->where($field, $filters[$field]);
            }
        }

        if (!empty($filters["fecha"])) {
            $query->whereDate('fecha', $filters["fecha"]);
        }

        if (!empty($filters["fecha_desde"])) {
            $query->whereDate('fecha', '>=', $filters["fecha_desde"]);
        }

        if (!empty($filters["fecha_hasta"])) {
            $query->whereDate('fecha', '<=', $filters["fecha_hasta"]);
        }

        return $query->orderBy('fecha', 'desc')
            ->orderBy('id', 'desc')
            ->get();
    }

    public function actualizarEstado(int $id, array $data): Seguimiento
    {
        $data["incapacidad_id"] = $id;

        return $this->create($data);
    }

    private function validaciones(array $data): void
    {
        $campos = ["incapacidad_id", "fecha", "comentario", "estado", "usuario_responsable"];

        foreach ($campos as $campo) {
            if (!array_key_exists($campo, $data) || trim((string) $data[$campo]) === "") {
                throw new DomainException("El campo $campo es obligatorio.");
            }
        }

        if ((int) $data["incapacidad_id"] <= 0) {
            throw new DomainException("La incapacidad indicada no es válida.");
        }

        new DateTime($data["fecha"]);
    }

    private function validarUsuarioResponsable($usuarioResponsable): void
    {
        $valor = trim((string) $usuarioResponsable);

        $query = User::query();
        if (is_numeric($valor)) {
            $query->where('id', (int) $valor)
                ->orWhere('usuario', $valor)
                ->orWhere('correo', $valor);
        } else {
            $query->where('usuario', $valor)
                ->orWhere('correo', $valor);
        }

        $query->firstOrFail();
    }
}
