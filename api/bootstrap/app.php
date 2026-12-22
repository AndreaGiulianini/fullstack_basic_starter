<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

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

        // The pages are in the frontend: guests who open the link of the confirmation email log in there and come back.
        // The other requests of the guests get a 401. A login by someone already logged in leads to their account,
        // while the other forms of the guests, such as the one of the forgotten password, are refused.
        $middleware->redirectTo(
            guests: fn (Request $request) => '/login?'.http_build_query(['redirect' => $request->getRequestUri()]),
            users: fn (Request $request) => $request->routeIs('login.store') ? '/api/user' : abort(409),
        );
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // The link of the confirmation email is the only address of the API that people open in the browser.
        $isConfirmationLink = fn (Request $request): bool => $request->routeIs('verification.verify') && ! $request->expectsJson();

        $exceptions->shouldRenderJsonWhen(
            fn (Request $request) => $request->expectsJson() || ($request->is('api', 'api/*') && ! $isConfirmationLink($request)),
        );

        // A link that is no longer valid leads to the profile too: the user can ask for another one there.
        $exceptions->render(
            fn (HttpExceptionInterface $exception, Request $request) => $isConfirmationLink($request) ? redirect('/profile?error=INVALID_LINK') : null,
        );
    })
    ->prefersJsonResponses()
    ->create();
