<?php

namespace Tests\Feature\Auth;

use App\Models\User;
use Illuminate\Auth\Notifications\VerifyEmail;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Notification;
use Tests\TestCase;

class EmailVerificationTest extends TestCase
{
    use RefreshDatabase;

    public function test_new_users_receive_the_link(): void
    {
        Notification::fake();

        $this->postJson('/api/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password',
            'password_confirmation' => 'password',
        ]);

        Notification::assertSentTo(User::sole(), VerifyEmail::class);
    }

    public function test_the_link_can_be_sent_again(): void
    {
        Notification::fake();
        $user = User::factory()->unverified()->create();

        $this->actingAs($user)->postJson('/api/email/verification-notification')->assertAccepted();

        Notification::assertSentTo($user, VerifyEmail::class);
    }

    public function test_the_link_confirms_the_address(): void
    {
        $user = User::factory()->unverified()->create();

        $response = $this->actingAs($user)->get($this->linkFor($user));

        $response->assertRedirect('/profile?verified=1');
        $this->assertTrue($user->refresh()->hasVerifiedEmail());
    }

    public function test_guests_log_in_and_come_back_to_the_link(): void
    {
        $link = $this->linkFor(User::factory()->unverified()->create());

        $response = $this->get($link);

        $response->assertRedirect('/login?'.http_build_query([
            'redirect' => str_replace(config('app.url'), '', $link),
        ]));
    }

    public function test_a_link_that_has_expired_leads_to_the_profile(): void
    {
        $user = User::factory()->unverified()->create();
        $link = $this->linkFor($user);
        $this->travel(2)->hours();

        $this->actingAs($user)->get($link)->assertRedirect('/profile?error=INVALID_LINK');
        $this->assertFalse($user->refresh()->hasVerifiedEmail());
    }

    public function test_the_link_of_another_user_does_not_work(): void
    {
        $user = User::factory()->unverified()->create();
        $other = User::factory()->unverified()->create();

        $this->actingAs($user)->get($this->linkFor($other))->assertRedirect('/profile?error=INVALID_LINK');
        $this->assertFalse($user->refresh()->hasVerifiedEmail());
        $this->assertFalse($other->refresh()->hasVerifiedEmail());
    }

    /**
     * Get the link in the confirmation email of a user.
     */
    private function linkFor(User $user): string
    {
        return (new VerifyEmail)->toMail($user)->actionUrl;
    }
}
