<?php

namespace App\Providers;

use App\Models\User;
use Dedoc\Scramble\Scramble;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // The default link needs a named web route, which a token API does not have.
        ResetPassword::createUrlUsing(fn (User $user, string $token): string => config('app.url').'/reset-password?'.http_build_query([
            'token' => $token,
            'email' => $user->email,
        ]));

        // Traefik routes /reference to this container, so the API docs live there.
        Scramble::registerUiRoute(path: 'reference');
        Scramble::registerJsonSpecificationRoute(path: 'reference/openapi.json');

        // Allow viewing the API docs in all environments (this is a starter template).
        Gate::define('viewApiDocs', fn ($user = null) => true);
    }
}
