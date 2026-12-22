<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateUserRequest;
use App\Http\Requests\ResetPasswordRequest;
use App\Http\Requests\SignInRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    private const TOKEN_TTL_DAYS = 7;

    /**
     * POST /api/auth/sign-up/email
     */
    public function signUpEmail(CreateUserRequest $request): JsonResponse
    {
        $user = User::create($request->validated());

        $this->logAuth('sign-up', true, $request, $user->id);

        return response()->json($this->sessionPayload($user), 200);
    }

    /**
     * POST /api/auth/sign-in/email
     */
    public function signInEmail(SignInRequest $request): JsonResponse
    {
        $data = $request->validated();
        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            $this->logAuth('sign-in', false, $request);

            throw ValidationException::withMessages([
                'email' => ['Invalid email or password.'],
            ])->status(401);
        }

        $this->logAuth('sign-in', true, $request, $user->id);

        return response()->json($this->sessionPayload($user), 200);
    }

    /**
     * GET /api/auth/get-session (auth:sanctum)
     */
    public function getSession(Request $request): JsonResponse
    {
        $user = $request->user();
        $token = $user->currentAccessToken();

        return response()->json([
            'user' => UserResource::make($user),
            'session' => [
                'id' => (string) $token->id,
                'userId' => $user->id,
                'token' => null, // plaintext token is only returned at issue time
                'expiresAt' => $token->expires_at?->toIso8601String(),
            ],
        ]);
    }

    /**
     * POST /api/auth/sign-out (auth:sanctum)
     */
    public function signOut(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'success' => true,
            'message' => 'Signed out',
        ]);
    }

    /**
     * POST /api/auth/forgot-password
     */
    public function forgotPassword(Request $request): JsonResponse
    {
        $credentials = $request->validate(['email' => ['required', 'email']]);

        // Fire the reset link (mailer defaults to the 'log' driver). Respond generically
        // to avoid user enumeration.
        Password::sendResetLink($credentials);

        return response()->json([
            'success' => true,
            'message' => 'If the email exists, a reset link has been sent.',
        ]);
    }

    /**
     * POST /api/auth/reset-password
     */
    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $status = Password::reset($request->validated(), function (User $user, string $password) {
            $user->forceFill(['password' => $password])->save();
            $user->tokens()->delete();
        });

        if ($status !== Password::PasswordReset) {
            throw ValidationException::withMessages([
                'token' => ['Invalid or expired reset token.'],
            ])->status(401);
        }

        return response()->json([
            'success' => true,
            'message' => 'Password has been reset.',
        ]);
    }

    private function logAuth(string $event, bool $success, Request $request, ?string $userId = null): void
    {
        Log::info("Auth event: {$event} - ".($success ? 'success' : 'failed'), [
            'eventType' => 'authentication',
            'event' => $event,
            'success' => $success,
            'userId' => $userId,
            'ip' => $request->ip(),
            'userAgent' => $request->userAgent(),
        ]);
    }

    /**
     * Build the { user, session } payload that the frontend contract expects.
     *
     * @return array<string, mixed>
     */
    private function sessionPayload(User $user): array
    {
        $expiresAt = now()->addDays(self::TOKEN_TTL_DAYS);
        $newToken = $user->createToken('api', ['*'], $expiresAt);

        return [
            'user' => UserResource::make($user),
            'session' => [
                'id' => (string) $newToken->accessToken->id,
                'userId' => $user->id,
                'token' => $newToken->plainTextToken,
                'expiresAt' => $expiresAt->toIso8601String(),
            ],
        ];
    }
}
