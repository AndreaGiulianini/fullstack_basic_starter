<?php

use App\Http\Middleware\LowercaseEmail;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpExceptionInterface;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        // Traefik is the only way in, so its X-Forwarded-* headers can be trusted.
        $middleware->trustProxies(at: '*');

        // There is no login page to redirect to: unauthenticated requests get a 401.
        $middleware->redirectGuestsTo(fn () => null);

        $middleware->api(append: [LowercaseEmail::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Uniform JSON error envelope for all /api/* responses: { success: false, error: { ... } }.
        // Laravel has already turned missing models and denied actions into HTTP exceptions.
        $exceptions->render(function (Throwable $e, Request $request) {
            if (! $request->is('api/*')) {
                return null;
            }

            $statusCode = match (true) {
                $e instanceof ValidationException => $e->status,
                $e instanceof AuthenticationException => 401,
                $e instanceof HttpExceptionInterface => $e->getStatusCode(),
                default => 500,
            };

            $error = [
                'message' => match (true) {
                    $e instanceof ValidationException => 'Validation failed',
                    $statusCode === 404 => 'Resource not found', // the original message names the model class
                    $statusCode === 500 && ! config('app.debug') => 'Internal server error',
                    default => $e->getMessage(),
                },
                'code' => class_basename($e),
                'statusCode' => $statusCode,
                'timestamp' => now()->toIso8601String(),
                'path' => '/'.ltrim($request->path(), '/'),
            ];

            if ($e instanceof ValidationException) {
                $error['details'] = collect($e->errors())
                    ->flatMap(fn (array $messages, string $field) => array_map(
                        fn (string $message) => ['field' => $field, 'message' => $message, 'code' => 'invalid'],
                        $messages,
                    ))
                    ->values()
                    ->all();
            }

            return response()->json(['success' => false, 'error' => $error], $statusCode);
        });
    })->create();
