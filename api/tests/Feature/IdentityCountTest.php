<?php

namespace Tests\Feature;

use Tests\TestCase;

class IdentityCountTest extends TestCase
{
    public function test_the_amount_is_sent_back(): void
    {
        $this->postJson('/api/identity-count', ['amount' => 5])->assertOk()->assertExactJson(['amount' => 5]);
    }

    public function test_the_amount_can_not_be_negative(): void
    {
        $this->postJson('/api/identity-count', ['amount' => -1])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('amount');
    }
}
