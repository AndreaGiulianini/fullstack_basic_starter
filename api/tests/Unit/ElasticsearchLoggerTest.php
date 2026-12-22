<?php

namespace Tests\Unit;

use App\Logging\ElasticsearchLogger;
use PHPUnit\Framework\TestCase;

class ElasticsearchLoggerTest extends TestCase
{
    public function test_without_a_host_nothing_is_sent(): void
    {
        $logger = (new ElasticsearchLogger)(['host' => null, 'port' => 9200]);

        $this->assertSame([], $logger->getHandlers());
    }

    public function test_an_unreachable_host_does_not_break_the_request(): void
    {
        $logger = (new ElasticsearchLogger)(['host' => '127.0.0.1', 'port' => 1]);

        $logger->info('This message is lost.');

        $this->assertCount(1, $logger->getHandlers());
    }
}
