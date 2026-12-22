<?php

namespace App\Listeners;

use Illuminate\Auth\Events\Failed;
use Illuminate\Auth\Events\Login;
use Illuminate\Auth\Events\Logout;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class LogAuthentication
{
    /**
     * Create the event listener.
     */
    public function __construct(private Request $request) {}

    /**
     * Log who did what, and from where.
     */
    public function handle(Registered|Login|Failed|Logout|PasswordReset $event): void
    {
        $name = class_basename($event);

        Log::log($event instanceof Failed ? 'warning' : 'info', "Authentication: {$name}", [
            'event' => $name,
            'user_id' => $event->user?->getAuthIdentifier(),
            'ip' => $this->request->ip(),
            'user_agent' => $this->request->userAgent(),
        ]);
    }
}
