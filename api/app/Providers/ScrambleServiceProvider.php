<?php

namespace App\Providers;

use App\Models\User;
use Dedoc\Scramble\Scramble;
use Dedoc\Scramble\SecurityDocumentation\MiddlewareAuthSecurityStrategy;
use Dedoc\Scramble\Support\Generator\Operation;
use Dedoc\Scramble\Support\Generator\RequestBodyObject;
use Dedoc\Scramble\Support\Generator\Schema;
use Dedoc\Scramble\Support\Generator\SecurityScheme;
use Dedoc\Scramble\Support\Generator\Types\ObjectType;
use Dedoc\Scramble\Support\Generator\Types\StringType;
use Dedoc\Scramble\Support\RouteInfo;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class ScrambleServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        // configureRoutes() registers its own, where Traefik looks for them.
        Scramble::ignoreDefaultRoutes();
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        $this->configureRoutes();
        $this->configureDocument();

        // Everyone can read the documentation, in every environment: this is a starter template.
        Gate::define('viewApiDocs', fn (?User $user = null) => true);
    }

    /**
     * Configure the addresses of the documentation.
     */
    private function configureRoutes(): void
    {
        Scramble::registerUiRoute('reference')->name('scramble.docs.ui');
        Scramble::registerJsonSpecificationRoute('reference/openapi.json')->name('scramble.docs.document');
    }

    /**
     * Configure the content of the documentation.
     */
    private function configureDocument(): void
    {
        Scramble::configure()
            ->useConfig([
                ...config('scramble'),
                // The routes behind the auth middleware need the session cookie.
                'security_strategy' => [
                    MiddlewareAuthSecurityStrategy::class,
                    ['scheme' => SecurityScheme::apiKey('cookie', config('session.cookie'))],
                ],
            ])
            ->preferPatchMethod()
            ->withOperationTransformers(function (Operation $operation, RouteInfo $routeInfo): void {
                // Scramble does not find the fields of this route by itself: they are in CreateNewUser.
                if ($routeInfo->route->named('register.store')) {
                    $operation->addRequestBodyObject($this->registrationBody());
                }
            });
    }

    /**
     * Describe the fields of the registration.
     */
    private function registrationBody(): RequestBodyObject
    {
        $body = (new ObjectType)
            ->addProperty('name', new StringType)
            ->addProperty('email', (new StringType)->format('email'))
            ->addProperty('password', new StringType)
            ->addProperty('password_confirmation', new StringType)
            ->setRequired(['name', 'email', 'password', 'password_confirmation']);

        return RequestBodyObject::make()->required()->setContent('application/json', Schema::fromType($body));
    }
}
