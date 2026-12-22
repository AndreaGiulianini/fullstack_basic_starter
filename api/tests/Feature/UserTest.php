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

    public function test_users_can_change_their_profile(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->patchJson('/api/user', [
            'name' => 'New Name',
            'image' => 'https://example.com/image.png',
        ]);

        $response->assertOk()
            ->assertJsonPath('data.name', 'New Name')
            ->assertJsonPath('data.image', 'https://example.com/image.png');
        $this->assertSame('New Name', $user->refresh()->name);
    }

    public function test_users_can_remove_their_image(): void
    {
        $user = User::factory()->create(['image' => 'https://example.com/image.png']);

        $response = $this->actingAs($user)->patchJson('/api/user', ['image' => null]);

        $response->assertOk()->assertJsonPath('data.name', $user->name);
        $this->assertNull($user->refresh()->image);
    }

    public function test_the_profile_is_validated(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->patchJson('/api/user', [
            'name' => '',
            'image' => 'javascript:alert(1)',
        ]);

        $response->assertUnprocessable()->assertJsonValidationErrors(['name', 'image']);
    }
}
