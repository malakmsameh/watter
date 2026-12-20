<?php
namespace Database\Seeders;

use App\Models\{Course, Category, Instructor};
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class AdditionalCoursesSeeder extends Seeder
{
    public const COURSES = [
        ['Advanced Piano Interpretation', 'التفسير الموسيقي للبيانو المتقدّم', 'piano', 'advanced', 49.99, 'piano-repertoire-workshop.jpg', [['WvWuco54FHg', 'Phrasing in Für Elise', 'صياغة الجمل في إلى إليزا'], ['5htpmcts1t0', 'Balance melody and accompaniment', 'التوازن بين اللحن والمرافقة'], ['o9sKRAgE4mo', 'Shape a dance phrase', 'صياغة جملة راقصة']]],
        ['Cello Spiccato Workshop', 'ورشة السبيكاتو للتشيلو', 'cello', 'advanced', 39.99, 'cello-basics.jpg', [['JAKpgboKPFE', 'Understand the bouncing bow', 'التعرّف إلى ارتداد القوس'], ['XebHK46KiQc', 'Build an even off-string stroke', 'تطوير ضربات متساوية بعيداً عن الوتر'], ['JAKpgboKPFE', 'Apply spiccato to a short phrase', 'تطبيق السبيكاتو على جملة قصيرة']]],
        ['Flute Vibrato Workshop', 'ورشة الفيبراتو للفلوت', 'flute', 'advanced', 34.99, 'flute-fundamentals.jpg', [['eMe8KDlsrQo', 'Control vibrato speed', 'التحكم بسرعة الفيبراتو'], ['Z7ElEOoOoLE', 'Support a sustained tone', 'دعم النغمة الممتدة'], ['eMe8KDlsrQo', 'Shape a phrase with vibrato', 'تشكيل الجملة باستخدام الفيبراتو']]],
        ['Acoustic Guitar Chord Practice', 'تطبيقات تآلفات القيتار الصوتي', 'guitar', 'beginner', 0, 'guitar-for-beginners.jpg', [['yh6sPqDEZCY', 'Clean D major chord', 'عزف تآلف ري بوضوح'], ['1X2rW5ATdLQ', 'Clean A major chord', 'عزف تآلف لا بوضوح'], ['mAgc7hr44WM', 'Change chords in time', 'تغيير التآلفات مع الإيقاع']]],
        ['Expressive Electric Guitar', 'التعبير بالقيتار الكهربائي', 'guitar', 'intermediate', 29.99, 'modern-guitar-techniques.jpg', [['7hDdZAjKBjY', 'Connect notes with hammer-ons', 'وصل النغمات بالهامر أون'], ['xGl0urYSuug', 'Reach the target bend', 'الوصول إلى النغمة المطلوبة بالبند'], ['WNWqobkgdBA', 'Develop steady vibrato', 'تطوير فيبراتو منتظم']]],
        ['Rhythm and Drum Coordination', 'الإيقاع والتنسيق على الطبول', 'drums', 'beginner', 19.99, 'drums-for-beginners.jpg', [['et9hU7QMDYU', 'Explore the drum kit', 'التعرف إلى مجموعة الطبول'], ['0_wgVPMRaiM', 'Alternate hands evenly', 'التناوب المنتظم بين اليدين'], ['ondTlJEmPYA', 'Build a complete groove', 'بناء إيقاع متكامل']]],
        ['Oud Practice Essentials', 'أساسيات التدريب على العود', 'oud', 'beginner', 0, 'oud-for-beginners.jpg', [['F-WVpZV7bN8', 'Posture and pick', 'الجلسة ومسكة الريشة'], ['_hpHTDaMDMw', 'Even right-hand strokes', 'ضربات منتظمة باليد اليمنى'], ['RGOUSfCfUaU', 'Repeat a guided exercise', 'تكرار تمرين تطبيقي']]],
        ['Harmony and Ear Training', 'الهارموني وتدريب السمع', 'music-theory', 'intermediate', 24.99, 'music-theory-lab.jpg', [['2V3bvZu2Xqo', 'Recognise intervals', 'تمييز المسافات الموسيقية'], ['WdUb5HUKAu0', 'Hear triad inversions', 'سماع انقلابات التآلفات'], ['O43EBVnwNvo', 'Connect keys with fifths', 'ربط السلالم بالخامسات']]],
    ];

    public function run(): void
    {
        if (app()->environment('production')) throw new \RuntimeException('Demo courses are for development only.');
        DB::transaction(function () {
            $teachers = Instructor::whereIn('email', ['instructor1@example.com', 'instructor2@example.com', 'maya@gmail.com'])->where('approval_status', 'approved')->orderBy('id')->get();
            if ($teachers->count() !== 3) throw new \RuntimeException('Seed demo instructors first.');
            foreach (self::COURSES as $index => [$title, $ar, $slug, $level, $price, $cover, $lessons]) {
                $teacher = $teachers[$index % 3];
                $category = Category::where('slug', $slug)->firstOrFail();
                $description = "Study {$title} through guided video demonstrations and three practical exercises.";
                $descriptionAr = "دورة {$ar} تضم ثلاثة دروس فيديو مع تطبيقات عملية وتدريب تدريجي.";
                $course = Course::updateOrCreate(['instructor_id' => $teacher->id, 'title' => $title], [
                    'category_id' => $category->id, 'title_en' => $title, 'title_ar' => $ar,
                    'description' => $description, 'description_en' => $description, 'description_ar' => $descriptionAr,
                    'thumbnail' => rtrim(config('services.stripe.frontend'), '/').'/course-covers/'.$cover,
                    'price' => $price, 'currency' => 'USD', 'level' => $level, 'status' => 'published',
                    'source_locale' => 'en', 'translation_status' => 'approved', 'is_featured' => $index < 3,
                ]);
                $teacher->categories()->syncWithoutDetaching([$category->id]);
                foreach ($lessons as $order => [$video, $name, $nameAr]) {
                    $exercise = "Watch the demonstration, then practise {$name} slowly for five minutes. Repeat the exercise three times, record the final attempt and listen for steady timing and clean tone.";
                    $exerciseAr = "شاهد الشرح ثم تدرّب على {$nameAr} ببطء لخمس دقائق. كرّر التمرين ثلاث مرات وسجّل المحاولة الأخيرة لمراجعة انتظام الإيقاع ووضوح الصوت.";
                    $course->lessons()->updateOrCreate(['order' => $order + 1], [
                        'title' => $name, 'title_en' => $name, 'title_ar' => $nameAr,
                        'description' => $exercise, 'description_en' => $exercise, 'description_ar' => $exerciseAr,
                        'content' => $exercise, 'content_en' => $exercise, 'content_ar' => $exerciseAr,
                        'content_type' => 'video', 'youtube_id' => $video,
                        'video_url' => 'https://www.youtube.com/watch?v='.$video,
                        'practice_instrument' => in_array($slug, ['piano','guitar','drums']) ? $slug : 'none',
                        'practice_piano' => $slug === 'piano', 'status' => 'published',
                        'source_locale' => 'en', 'translation_status' => 'approved',
                    ]);
                }
            }
        });
    }
}

