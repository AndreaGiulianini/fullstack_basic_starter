<?php

namespace App\Http\Controllers;

use App\Http\Requests\UpdateUserRequest;
use App\Http\Resources\UserResource;
use Illuminate\Http\Request;

class UserController extends Controller
{
    /**
     * Display the authenticated user.
     */
    public function show(Request $request): UserResource
    {
        return UserResource::make($request->user());
    }

    /**
     * Update the authenticated user.
     */
    public function update(UpdateUserRequest $request): UserResource
    {
        $request->user()->update($request->validated());

        return UserResource::make($request->user());
    }
}
