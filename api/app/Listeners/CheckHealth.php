<?php

namespace App\Listeners;

use Illuminate\Foundation\Events\DiagnosingHealth;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;

class CheckHealth
{
    /**
     * Make the health route fail when the database or the cache cannot be reached.
     */
    public function handle(DiagnosingHealth $event): void
    {
        DB::select('select 1');

        Cache::get('health');
    }
}
