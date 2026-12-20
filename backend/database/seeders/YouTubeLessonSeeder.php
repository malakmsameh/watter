<?php

namespace Database\Seeders;

use App\Models\Course;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class YouTubeLessonSeeder extends Seeder
{
    private const LESSONS = [
        'Piano Repertoire Workshop' => [
            ['o9sKRAgE4mo', 'Minuet in G', 'مينويت في صول', 'Count three beats per bar as you play the opening.', 'عدّ ثلاث نبضات في كل مازورة أثناء عزف المقدمة.'],
            ['WvWuco54FHg', 'Für Elise', 'إلى إليزا', 'Play the opening phrase slowly with the right hand.', 'اعزف الجملة الأولى ببطء باليد اليمنى.'],
            ['5htpmcts1t0', 'Moonlight Sonata', 'سوناتا ضوء القمر', 'Keep the triplets even under the melody.', 'حافظ على انتظام الثلاثيات تحت اللحن.'],
        ],
        'Violin Essentials' => [
            ['JHlE6f6U7GQ', 'Holding the bow', 'مسكة القوس', 'Practise a relaxed grip with a curved thumb.', 'تدرّب على إمساك القوس بإبهام منحنٍ ويد مرتاحة.'],
            ['6SIXV19YZsg', 'Open strings', 'الأوتار المطلقة', 'Draw a long bow on each open string.', 'مرّر القوس ببطء على كل وتر دون ضغط الأصابع.'],
            ['JhlYIFhZfd0', 'First finger on the A string', 'الإصبع الأول على وتر لا', 'Alternate open A and first-finger B.', 'تناوب بين لا المطلقة وسي بالإصبع الأول.'],
        ],
        'Music Theory Lab' => [
            ['2V3bvZu2Xqo', 'Musical intervals', 'المسافات الموسيقية', 'Compare the sound of C–E with C–G.', 'قارن صوت المسافة بين دو ومي بالمسافة بين دو وصول.'],
            ['WdUb5HUKAu0', 'Major triad inversions', 'انقلابات التآلف الكبير', 'Rearrange C, E and G with each note in the bass.', 'رتّب دو ومي وصول بحيث تكون كل نغمة في القرار مرة.'],
            ['O43EBVnwNvo', 'Circle of fifths', 'دائرة الخامسات', 'Trace C, G and D and compare their key signatures.', 'تتبّع دو وصول وري وقارن علامات التحويل في كل سلم.'],
        ],
        'Oud for Beginners' => [
            ['F-WVpZV7bN8', 'Posture and pick grip', 'جلسة العود ومسكة الريشة', 'Set the oud on your thigh and relax your wrist.', 'ثبّت العود على فخذك وأرخِ معصمك.'],
            ['_hpHTDaMDMw', 'Right-hand movement', 'حركة اليد اليمنى', 'Play four even strokes on one string.', 'اعزف أربع ضربات متساوية على وتر واحد.'],
            ['RGOUSfCfUaU', 'Guided oud practice', 'تطبيق عملي على العود', 'Pause after each demonstration and repeat it slowly.', 'أوقف الفيديو بعد كل مثال وكرّره ببطء.'],
        ],
        'Piano Basics with Maya' => [
            ['7hcuDCTO3mU', 'Find middle C', 'تحديد دو الوسطى', 'Find middle C beside the pair of black keys.', 'حدّد دو الوسطى إلى يسار المفتاحين الأسودين.'],
            ['KKgVfob-wWk', 'C major scale', 'سلم دو الكبير', 'Play one octave up and down slowly.', 'اعزف السلم صعوداً وهبوطاً ضمن أوكتاف واحد.'],
            ['sSN6P3NXVzk', 'C, F and G chords', 'تآلفات دو وفا وصول', 'Hold each chord for four beats.', 'اعزف كل تآلف لأربع نبضات.'],
        ],
        'Music Theory for Beginners with Maya' => [
            ['n2z02J4fJwg', 'Notes and pitch', 'النغمات وطبقة الصوت', 'Listen to two notes and identify the higher one.', 'استمع إلى نغمتين وحدّد الأعلى بينهما.'],
            ['jiLTk60Kqak', 'Basic rhythms', 'الإيقاعات الأساسية', 'Clap the rhythm while counting to four.', 'صفّق الإيقاع مع العدّ إلى أربعة.'],
            ['eIRhynU5G1Y', 'Reading sheet music', 'قراءة النوتة الموسيقية', 'Name each note before playing it.', 'سمّ كل نغمة قبل عزفها.'],
        ],
    ];

    public function run(): void
    {
        if (app()->environment('production')) {
            throw new \RuntimeException('Demo lessons are for development only.');
        }

        DB::transaction(function () {
            foreach (self::LESSONS as $name => $rows) {
                $email = match ($name) {
                    'Piano Repertoire Workshop', 'Music Theory Lab' => 'instructor2@example.com',
                    'Violin Essentials', 'Oud for Beginners' => 'instructor1@example.com',
                    default => 'maya@gmail.com',
                };
                $course = Course::where('title', $name)->whereHas('instructor', fn ($q) => $q->where('email', $email))->firstOrFail();
                foreach ($rows as $index => [$id, $title, $ar, $exercise, $exerciseAr]) {
                    $order = $index + 1;
                    $lesson = $course->lessons()->firstOrNew(['order' => $order]);
                    if ($lesson->exists && ! in_array($lesson->title, ["{$name} - Lesson {$order}", $title], true)) {
                        continue;
                    }
                    if (str_starts_with($name, 'Piano ')) {
                        $lesson->practice_instrument = 'piano';
                        $lesson->practice_piano = true;
                    }
                    $lesson->fill([
                        'title' => $title, 'title_en' => $title, 'title_ar' => $ar,
                        'description' => $exercise, 'description_en' => $exercise, 'description_ar' => $exerciseAr,
                        'content' => $exercise, 'content_en' => $exercise, 'content_ar' => $exerciseAr,
                        'content_type' => 'video', 'youtube_id' => $id,
                        'video_url' => "https://www.youtube.com/watch?v={$id}",
                        'source_locale' => 'en', 'translation_status' => 'approved', 'status' => 'published',
                    ])->save();
                }
            }
        });
    }
}
