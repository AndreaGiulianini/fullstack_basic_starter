<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\TransformsRequest;
use Illuminate\Support\Str;

/**
 * PostgreSQL compares text case-sensitively: without this, someone who signs up
 * as Ada@example.com could not sign in as ada@example.com.
 */
class LowercaseEmail extends TransformsRequest
{
    protected function transform($key, $value): mixed
    {
        return $key === 'email' && is_string($value) ? Str::lower($value) : $value;
    }
}
