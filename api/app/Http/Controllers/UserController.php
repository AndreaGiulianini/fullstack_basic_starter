<?php

namespace App\Http\Controllers;

use App\Http\Requests\CreateUserRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Http\JsonResponse;

class UserController extends Controller
{
    /**
     * POST /api/users — create a user.
     */
    public function store(CreateUserRequest $request): JsonResponse
    {
        $user = User::create($request->validated());

        return response()->json([
            'success' => true,
            'data' => UserResource::make($user),
            'message' => 'User created successfully',
        ]);
    }

    /**
     * GET /api/users/{user} — fetch a user (auth:sanctum).
     */
    public function show(User $user): JsonResponse
    {
        return response()->json([
            'success' => true,
            'data' => UserResource::make($user),
        ]);
    }
}
