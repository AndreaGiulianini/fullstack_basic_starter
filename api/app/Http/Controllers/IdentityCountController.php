<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IdentityCountController extends Controller
{
    /**
     * Send back the amount, for the asynchronous counter of the home page.
     */
    public function __invoke(Request $request): JsonResponse
    {
        $request->validate([
            'amount' => ['required', 'integer', 'min:0'],
        ]);

        return response()->json(['amount' => $request->integer('amount')]);
    }
}
