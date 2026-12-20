<?php
namespace App\Http\Controllers;

use App\Support\{AccountContext, ApiResponse, LearningStreak};
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class LearningStreakController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $student = AccountContext::requireAccount();
        abort_unless(AccountContext::type() === 'student' && $student->status === 'active', 403);
        $input = $request->validate(['timezone' => ['sometimes', 'timezone']]);
        $timezone = $input['timezone'] ?? config('app.timezone');
        return ApiResponse::success(LearningStreak::forStudent($student, $timezone) + ['timezone' => $timezone]);
    }
}

