<?php

use App\Http\Controllers\IdentityCountController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

// Fortify registers the authentication routes: /api/register, /api/login, /api/logout,
// /api/forgot-password and /api/reset-password (see config/fortify.php).

Route::post('/identity-count', IdentityCountController::class);

Route::middleware('auth:sanctum')->group(function () {
    Route::apiSingleton('user', UserController::class);
});
