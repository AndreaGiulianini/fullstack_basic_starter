<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/api/up', // Traefik only sends /api and /reference to Laravel
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // The frontend is on the same domain: Sanctum authenticates it with the session cookie.
        $middleware->statefulApi();

        // Traefik is the only way in, so its X-Forwarded-* headers can be trusted.
        $middleware->trustProxies(at: '*');

        // Laravel has no pages: guests get a 401, and a login by someone already logged in leads to their account.
        $middleware->redirectTo(guests: fn () => null, users: '/api/user');
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->is('api', 'api/*') || $request->expectsJson(),
        );
    })
    ->prefersJsonResponses()
    ->create();
