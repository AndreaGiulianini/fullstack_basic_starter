<?php

namespace App\Http\Responses;

use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;
use Laravel\Fortify\Contracts\FailedPasswordResetResponse;

/**
 * Refuses a wrong link and an unknown address in the same way, so that it does not tell who has an account.
 */
class PasswordResetFailedResponse implements FailedPasswordResetResponse
{
    /**
     * Create an HTTP response that represents the object.
     *
     * @throws ValidationException
     */
    public function toResponse($request): never
    {
        throw ValidationException::withMessages(['email' => __(Password::INVALID_TOKEN)]);
    }
}
