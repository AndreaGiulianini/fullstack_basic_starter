<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_sign_up_returns_a_token_that_opens_the_session(): void
    {
        $token = $this->postJson('/api/auth/sign-up/email', [
            'name' => 'Ada',
            'email' => 'ada@example.com',
            'password' => 'password123',
        ])->assertOk()->assertJsonPath('user.email', 'ada@example.com')->json('session.token');

        $this->withToken($token)->getJson('/api/auth/get-session')
            ->assertOk()
            ->assertJsonPath('user.email', 'ada@example.com');
    }

    public function test_sign_in_with_a_wrong_password_is_unauthorized(): void
    {
        $user = User::factory()->create();

        $this->postJson('/api/auth/sign-in/email', ['email' => $user->email, 'password' => 'wrong'])
            ->assertUnauthorized()
            ->assertJsonPath('success', false)
            ->assertJsonPath('error.statusCode', 401);
    }

    public function test_emails_are_case_insensitive(): void
    {
        $this->postJson('/api/auth/sign-up/email', ['name' => 'Ada', 'email' => 'Ada@Example.com', 'password' => 'password123'])
            ->assertOk()
            ->assertJsonPath('user.email', 'ada@example.com');

        $this->postJson('/api/auth/sign-in/email', ['email' => 'ADA@example.com', 'password' => 'password123'])->assertOk();
        $this->postJson('/api/users', ['name' => 'Ada', 'email' => 'ADA@EXAMPLE.COM', 'password' => 'password123'])->assertUnprocessable();
    }

    public function test_sign_out_revokes_the_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('api')->plainTextToken;

        $this->withToken($token)->postJson('/api/auth/sign-out')->assertOk();

        $this->assertSame(0, $user->tokens()->count());
    }

    public function test_forgot_password_sends_a_link_and_does_not_reveal_accounts(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        $known = $this->postJson('/api/auth/forgot-password', ['email' => $user->email])->assertOk();
        $unknown = $this->postJson('/api/auth/forgot-password', ['email' => 'nobody@example.com'])->assertOk();

        $this->assertSame($known->json(), $unknown->json());
        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user) {
            return str_contains($notification->toMail($user)->actionUrl, '/reset-password?token='.$notification->token);
        });
    }

    public function test_reset_password_changes_the_password_and_revokes_tokens(): void
    {
        Notification::fake();
        $user = User::factory()->create();
        $user->createToken('api');
        $this->postJson('/api/auth/forgot-password', ['email' => $user->email]);
        $token = Notification::sent($user, ResetPassword::class)->first()->token;

        $this->postJson('/api/auth/reset-password', [
            'token' => $token,
            'email' => $user->email,
            'password' => 'new-password',
        ])->assertOk();

        $this->assertSame(0, $user->tokens()->count());
        $this->postJson('/api/auth/sign-in/email', ['email' => $user->email, 'password' => 'new-password'])->assertOk();
    }
}
