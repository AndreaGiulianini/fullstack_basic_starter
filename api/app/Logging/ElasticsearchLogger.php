<?php

namespace App\Logging;

use Elastic\Elasticsearch\ClientBuilder;
use Monolog\Handler\ElasticsearchHandler;
use Monolog\Handler\WhatFailureGroupHandler;
use Monolog\Level;
use Monolog\Logger;

class ElasticsearchLogger
{
    /**
     * Create a Monolog logger that ships to Elasticsearch (index `api-logs`).
     * Wrapped in WhatFailureGroupHandler, and with short timeouts, so an ES outage
     * does not break a request, nor hold it for more than a moment.
     *
     * @param  array<string, mixed>  $config
     */
    public function __invoke(array $config): Logger
    {
        $logger = new Logger('elasticsearch');

        if (empty($config['host']) || empty($config['port'])) {
            return $logger; // ES not configured — no-op logger.
        }

        try {
            $builder = ClientBuilder::create()
                ->setHosts(["http://{$config['host']}:{$config['port']}"])
                ->setHttpClientOptions(['connect_timeout' => 1, 'timeout' => 2]);

            if (! empty($config['username'])) {
                $builder->setBasicAuthentication($config['username'], (string) $config['password']);
            }

            $handler = new ElasticsearchHandler(
                $builder->build(),
                ['index' => $config['index'] ?? 'api-logs', 'op_type' => 'index'],
                Level::fromName($config['level'] ?? 'info'),
            );

            // Swallow handler failures (ES warming up / unreachable) instead of throwing.
            $logger->pushHandler(new WhatFailureGroupHandler([$handler]));
        } catch (\Throwable) {
            // ES client could not be built — degrade to a no-op logger.
        }

        return $logger;
    }
}
