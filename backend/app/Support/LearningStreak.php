<?php
namespace App\Support;

use Carbon\CarbonImmutable;
use App\Models\User;
use App\Models\LessonProgress;

final class LearningStreak
{
    public static function forStudent(User $student, string $timezone): array
    {
        $dates = LessonProgress::where('is_completed', true)->whereNotNull('completed_at')
            ->whereHas('enrollment', fn ($q) => $q->where('user_id', $student->id))
            ->pluck('completed_at')->map(fn ($date) => CarbonImmutable::parse($date, config('app.timezone'))->setTimezone($timezone)->toDateString())->all();
        return self::summarize($dates, CarbonImmutable::now($timezone)->toDateString());
    }

    public static function summarize(array $dates, string $today): array
    {
        $dates = array_values(array_unique(array_filter($dates, fn ($date) => $date <= $today)));
        sort($dates);
        $set = array_fill_keys($dates, true);
        $now = CarbonImmutable::parse($today);
        $longest = $run = 0;
        $previous = null;
        foreach ($dates as $date) {
            $run = $previous && CarbonImmutable::parse($previous)->addDay()->toDateString() === $date ? $run + 1 : 1;
            $longest = max($longest, $run);
            $previous = $date;
        }
        $cursor = isset($set[$today]) ? $now : $now->subDay();
        $current = 0;
        while (isset($set[$cursor->toDateString()])) {
            $current++;
            $cursor = $cursor->subDay();
        }
        return [
            'current' => $current, 'longest' => $longest, 'active_today' => isset($set[$today]),
            'last_active_date' => $dates ? end($dates) : null,
            'week' => array_map(fn ($offset) => [
                'date' => $now->subDays($offset)->toDateString(),
                'active' => isset($set[$now->subDays($offset)->toDateString()]),
            ], range(6, 0)),
        ];
    }
}

