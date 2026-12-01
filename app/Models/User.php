<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class User extends Model
{
    protected $connection = 'ms_auth';
    protected $table = 'usuarios';
    protected $hidden = ['contrasena', 'token'];
}
