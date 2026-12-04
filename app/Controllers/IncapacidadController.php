<?php

namespace App\Controllers;

use App\Models\Incapacidad;
use DomainException;
use Exception;
use Illuminate\Database\Eloquent\Collection;
use DateTime;

class IncapacidadController
{
    public function create(array $data): Incapacidad
    {
        $this->validaciones($data);

        $incapacidad = new Incapacidad();
        $incapacidad->empleado_id = (int) $data["empleado_id"];
        $incapacidad->fecha_inicio = new DateTime($data["fecha_inicio"]);
        $incapacidad->fecha_fin = new DateTime($data["fecha_fin"]);
        $incapacidad->tipo = $data["tipo"];
        $incapacidad->diagnostico_general = $data["diagnostico_general"];
        $incapacidad->entidad_medica = $data["entidad_medica"];
        $incapacidad->observaciones = $data["observaciones"] ?? null;
        $incapacidad->estado = $data["estado"];
        $incapacidad->dias_incapacidad = $incapacidad->fecha_inicio->diff($incapacidad->fecha_fin)->days + 1;
        $incapacidad->save();

        return $incapacidad;
    }
    public function get_incapacidades(array $filters = []): Collection
    {
        $query = Incapacidad::query();

        // 1. Filtros de coincidencia exacta
        foreach (["empleado_id", "tipo", "estado"] as $field) {
            if (!empty($filters[$field])) {
                $query->where($field, $filters[$field]);
            }
        }

        // 2. Filtro de rango: verifica que la fecha consultada esté dentro del periodo de la incapacidad
        if (!empty($filters["fecha"])) {
            $fecha = $filters["fecha"];
            $query->whereDate('fecha_inicio', '<=', $fecha)
                ->whereDate('fecha_fin', '>=', $fecha);
        }

        return $query->get();
    }
    function update(int $id, array $data): Incapacidad
    {
        $incapacidad = Incapacidad::findOrFail($id);
        //$this->ensureUniqueFields($data, $id);

        $incapacidad->fecha_inicio = new DateTime($data["fecha_inicio"]);
        $incapacidad->fecha_fin = new DateTime($data["fecha_fin"]);
        $incapacidad->observaciones = $data["observaciones"];
        $incapacidad->estado = $data["estado"];
        $incapacidad->dias_incapacidad = $incapacidad->fecha_inicio->diff($incapacidad->fecha_fin)->days + 1;

        $incapacidad->save();
        return $incapacidad;
    }

    function setToFinalizada(int $id): Incapacidad
    {
        $incapacidad = Incapacidad::findOrFail($id);
        //$this->ensureUniqueFields($data, $id);
        $incapacidad->estado = "finalizada";
        $incapacidad->save();
        return $incapacidad;
    }

    private function validaciones(array $data): void
    {
        $empleado_id = $data["empleado_id"];
        $fecha_inicio = $data["fecha_inicio"];
        $fecha_fin = $data["fecha_fin"];

        if ($fecha_inicio > $fecha_fin) {
            throw new Exception("La fecha de inicio no puede ser mayor a la fecha de fin");
        }

        // Solo validamos el cruce de fechas para ese empleado
        $existeCruce = Incapacidad::where('empleado_id', $empleado_id)
            ->whereDate('fecha_inicio', '<=', $fecha_fin)
            ->whereDate('fecha_fin', '>=', $fecha_inicio)
            ->exists();

        if ($existeCruce) {
            throw new DomainException("Ya existe una incapacidad para el empleado sobre la fecha indicada");
        }
    }

    function setEstado(int $id): Incapacidad
    {
        $incapacidad = Incapacidad::findOrFail($id);
        if ($incapacidad->estado == "activo") {
            $incapacidad->estado = "inactivo";
        } else if ($incapacidad->estado == "inactivo") {
            $incapacidad->estado = "activo";
        } else {
            throw new Exception("El estado no es válido");
        }

        $incapacidad->save();
        return $incapacidad;
    }

    function delete(int $id): User
    {
        $user = User::findOrFail($id);
        $user->delete();
        return $user;
    }
}
