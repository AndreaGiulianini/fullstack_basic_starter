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
                // Scramble does not find all the fields of these routes: some are in the actions of Fortify.
                $fields = match ($routeInfo->route->getName()) {
                    'register.store' => ['name', 'email', 'password', 'password_confirmation'],
                    'password.update' => ['token', 'email', 'password', 'password_confirmation'],
                    default => null,
                };

                if ($fields) {
                    $operation->addRequestBodyObject($this->requestBody($fields));
                }
            });
    }

    /**
     * Describe a request made of texts, all of them required.
     *
     * @param  list<string>  $fields
     */
    private function requestBody(array $fields): RequestBodyObject
    {
        $body = (new ObjectType)->setRequired($fields);

        foreach ($fields as $field) {
            $body->addProperty($field, $field === 'email' ? (new StringType)->format('email') : new StringType);
        }

        return RequestBodyObject::make()->required()->setContent('application/json', Schema::fromType($body));
    }
}
