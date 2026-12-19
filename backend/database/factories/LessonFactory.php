<?php

namespace Database\Factories;

use App\Models\Course;
use App\Models\Lesson;
use Illuminate\Database\Eloquent\Factories\Factory;

/** @extends Factory<Lesson> */
class LessonFactory extends Factory
{
    public function definition(): array
    {
        return [
            'course_id' => Course::factory(),
            'title' => 'الدرس الأول',
            'title_ar' => 'الدرس الأول',
            'description' => 'تعلّم المهارة الموسيقية خطوة بخطوة.',
            'description_ar' => 'تعلّم المهارة الموسيقية خطوة بخطوة.',
            'content' => 'ابدأ بالتدرّب على الأساسيات.',
            'content_ar' => 'ابدأ بالتدرّب على الأساسيات.',
            'source_locale' => 'ar',
            'order' => 1,
            'duration' => fake()->numberBetween(300, 3600),
            'learning_objectives' => ['التعرّف إلى النغمات', 'التدرّب على الإيقاع'],
            'learning_objectives_ar' => ['التعرّف إلى النغمات', 'التدرّب على الإيقاع'],
            'status' => 'draft',
        ];
    }
}
