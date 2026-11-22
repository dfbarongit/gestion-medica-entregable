<?php

namespace App\Controllers;

use App\Models\User;
use Illuminate\Database\Eloquent\Collection;

class UsersController
{
    function get_users(): Collection
    {
        return User::all();
    }

    function findByIdentifier(string $identifier): ?User
    {
        $user = User::where('usuario', $identifier)->first();
        return $user ?? User::where('correo', $identifier)->first();
    }

    function verifyPassword(User $user, string $password): bool
    {
        $storedPassword = (string) $user->contrasena;
        if (password_verify($password, $storedPassword)) {
            return true;
        }

        // Upgrade existing plaintext passwords the first time their owner logs in.
        if (hash_equals($storedPassword, $password)) {
            $user->contrasena = password_hash($password, PASSWORD_DEFAULT);
            $user->save();
            return true;
        }

        return false;
    }

    function create(array $data): User
    {
        $user = new User();
        $user->nombre = $data["nombre"];
        $user->usuario = $data["usuario"] ?? $data["username"];
        $user->correo = $data["correo"] ?? $data["email"] ?? null;
        $user->contrasena = password_hash($data["contrasena"] ?? $data["password"], PASSWORD_DEFAULT);
        $user->save();
        return $user;
    }

    function update(int $id, array $data):User{
        $user = User::findOrFail($id);
        $user->nombre = $data["nombre"];
        $user->usuario = $data["usuario"] ?? $data["username"];
        $user->correo = $data["correo"] ?? $data["email"] ?? null;
        $user->contrasena = password_hash($data["contrasena"] ?? $data["password"], PASSWORD_DEFAULT);
        $user->save();
        return $user;
    }

    function delete(int $id):User{
        $user = User::findOrFail($id);
        $user->delete();
        return $user;
    }
}
