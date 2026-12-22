<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class UserTest extends TestCase
{
    use RefreshDatabase;

    public function test_create_validates_the_input(): void
    {
        $this->postJson('/api/users', ['name' => 'Ada', 'email' => 'nope', 'password' => 'short'])
            ->assertUnprocessable()
            ->assertJsonPath('error.message', 'Validation failed')
            ->assertJsonCount(2, 'error.details');
    }

    public function test_create_never_returns_the_password(): void
    {
        $this->postJson('/api/users', ['name' => 'Ada', 'email' => 'ada@example.com', 'password' => 'password123'])
            ->assertOk()
            ->assertJsonPath('data.email', 'ada@example.com')
            ->assertJsonMissingPath('data.password');
    }

    public function test_show_requires_authentication(): void
    {
        $user = User::factory()->create();

        $this->getJson("/api/users/{$user->id}")->assertUnauthorized();

        Sanctum::actingAs($user);
        $this->getJson("/api/users/{$user->id}")->assertOk()->assertJsonPath('data.id', $user->id);
    }

    public function test_an_unknown_or_malformed_id_is_not_found(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/users/x')->assertNotFound()->assertJsonPath('error.message', 'Resource not found');
        $this->getJson('/api/users/01a29b0a-0000-7000-8000-000000000000')->assertNotFound();
    }
}
