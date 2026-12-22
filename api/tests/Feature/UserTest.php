<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class UserTest extends TestCase
{
    use RefreshDatabase;

    public function test_guests_are_unauthorized(): void
    {
        $this->getJson('/api/user')->assertUnauthorized();

        // A browser gets the same answer: there is no login page to send it to.
        $this->get('/api/user', ['Accept' => 'text/html'])->assertUnauthorized();
    }

    public function test_users_can_read_their_account(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->getJson('/api/user');

        $response->assertOk()
            ->assertJsonPath('data.id', $user->id)
            ->assertJsonPath('data.email', $user->email)
            ->assertJsonMissingPath('data.password');
    }

    public function test_users_can_change_their_name(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->patchJson('/api/user', ['name' => 'New Name']);

        $response->assertOk()->assertJsonPath('data.name', 'New Name');
        $this->assertSame('New Name', $user->refresh()->name);
    }

    public function test_the_name_is_required(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->patchJson('/api/user', ['name' => '']);

        $response->assertUnprocessable()->assertJsonValidationErrors('name');
    }
}
