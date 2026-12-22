<?php

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use RuntimeException;
use Tests\TestCase;

class HealthTest extends TestCase
{
    public function test_the_application_is_up(): void
    {
        $this->getJson('/api/up')->assertOk()->assertExactJson(['status' => 'up']);
    }

    public function test_the_application_is_down_without_the_database(): void
    {
        config(['app.debug' => false]);
        DB::shouldReceive('select')->andThrow(new RuntimeException('Connection refused'));

        $this->getJson('/api/up')->assertInternalServerError()->assertExactJson(['status' => 'down']);
    }
}
