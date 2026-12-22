<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class PasswordResetTest extends TestCase
{
    use RefreshDatabase;

    public function test_reset_link_leads_to_the_frontend(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        $this->postJson('/api/forgot-password', ['email' => $user->email])->assertOk();

        Notification::assertSentTo($user, ResetPassword::class, function (ResetPassword $notification) use ($user) {
            return $notification->toMail($user)->actionUrl === config('app.url').'/reset-password?'.http_build_query([
                'token' => $notification->token,
                'email' => $user->email,
            ]);
        });
    }

    public function test_the_answer_does_not_tell_who_has_an_account(): void
    {
        Notification::fake();
        $user = User::factory()->create();

        $known = $this->postJson('/api/forgot-password', ['email' => $user->email])->assertOk();
        $unknown = $this->postJson('/api/forgot-password', ['email' => 'nobody@example.com'])->assertOk();

        $this->assertSame($known->json(), $unknown->json());
    }

    public function test_password_can_be_reset_with_a_valid_token(): void
    {
        Notification::fake();
        $user = User::factory()->create();
        $this->postJson('/api/forgot-password', ['email' => $user->email]);

        $response = $this->postJson('/api/reset-password', [
            'token' => Notification::sent($user, ResetPassword::class)->sole()->token,
            'email' => $user->email,
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

        $response->assertOk();
        $this->assertTrue(Hash::check('new-password', $user->refresh()->password));
    }

    public function test_an_invalid_token_does_not_tell_who_has_an_account(): void
    {
        $user = User::factory()->create();
        $reset = fn (string $email) => $this->postJson('/api/reset-password', [
            'token' => 'invalid-token',
            'email' => $email,
            'password' => 'new-password',
            'password_confirmation' => 'new-password',
        ]);

        $known = $reset($user->email)->assertUnprocessable()->assertJsonValidationErrors('email');
        $unknown = $reset('nobody@example.com')->assertUnprocessable();

        $this->assertSame($known->json(), $unknown->json());
    }
}
