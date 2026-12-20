<?php
namespace Database\Seeders;

use App\Models\Course;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class CourseCoverSeeder extends Seeder
{
    public const COVERS = [
        'Piano Foundations' => 'piano-foundations.jpg',
        'Piano Repertoire Workshop' => 'piano-repertoire-workshop.jpg',
        'Guitar for Beginners' => 'guitar-for-beginners.jpg',
        'Modern Guitar Techniques' => 'modern-guitar-techniques.jpg',
        'Violin Essentials' => 'violin-essentials.jpg',
        'Music Theory Lab' => 'music-theory-lab.jpg',
        'Oud for Beginners' => 'oud-for-beginners.jpg',
        'Drums for Beginners' => 'drums-for-beginners.jpg',
        'Cello Basics' => 'cello-basics.jpg',
        'Flute Fundamentals' => 'flute-fundamentals.jpg',
        'Oud Melodies' => 'oud-melodies.jpg',
        'Piano Basics with Maya' => 'piano-basics-with-maya.jpg',
        'Music Theory for Beginners with Maya' => 'music-theory-for-beginners-with-maya.jpg',
    ];

    public static function url(string $title): ?string
    {
        $file = self::COVERS[$title] ?? null;
        return $file ? rtrim(config('services.stripe.frontend'), '/').'/course-covers/'.$file : null;
    }

    public function run(): void
    {
        if (app()->environment('production')) {
            throw new \RuntimeException('Demo covers are for development only.');
        }
        DB::transaction(function () {
            foreach (self::COVERS as $title => $file) {
                Course::where('title', $title)
                    ->whereHas('instructor', fn ($q) => $q->whereIn('email', [
                        'instructor1@example.com', 'instructor2@example.com', 'maya@gmail.com',
                    ]))->update(['thumbnail' => self::url($title)]);
            }
        });
    }
}

