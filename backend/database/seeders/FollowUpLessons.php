<?php

namespace Database\Seeders;

use App\Models\Course;

class FollowUpLessons
{
    private const LESSONS = [
        'Piano Foundations' => ['روتينك التدريبي الأول', 'bzNKQ2FkEJI', 'piano',
            'اجمع بين تمرين الخمس نغمات ووتري دو وفا في تدريب قصير.',
            'اعزف دو وري ومي ثم اختم بالعودة إلى دو. كرّر التمرين مع التركيز على مواضع المفاتيح.',
            'أنشئ مقطعاً من أربع موازير يتناوب فيه وترا دو وفا، وأضف لحناً مختلفاً في المازورة الأخيرة.',
            'ابدأ بتمرين السلم ذي الخمس نغمات، ثم بدّل بين وتري دو وفا لثماني موازير مع الحفاظ على نبض ثابت.'],
        'Guitar for Beginners' => ['Build a strumming pattern', 'n45PDizCRLw', 'guitar',
            'Keep your strumming hand moving through a chord change.',
            'Choose D. Strum twice, wait one beat and strum again.',
            'Try four strums on D and four on A. Leave beat three silent on the next round.',
            'Practise continuous down and up motions on D. Switch to A every two bars without interrupting the pulse.'],
        'Modern Guitar Techniques' => ['Shape a blues phrase', 'LcOempNj6_g', 'guitar',
            'Combine bends and vibrato to give a phrase a clear ending.',
            'Choose Bend. Play a note, wait, then answer it with a second note.',
            'Play a two-note call with a bend. Answer it with a sustained note and vibrato.',
            'Learn one short lick from the demonstration. Slow it down, check the bent pitch and vary the ending.'],
        'Drums for Beginners' => ['Finish a bar with a fill', 'qRsvkSJ_27g', 'drums',
            'Use a short fill to lead back into the groove.',
            'Play kick, snare, tom, tom. Start again on kick.',
            'Keep three beats of your groove. Fill the last beat with two tom hits.',
            'Play three bars of groove and one bar ending with a fill. Return to the kick exactly on beat one.'],
    ];

    public static function add(Course $course): void
    {
        $courseTitle = $course->title === 'أساسيات البيانو' ? 'Piano Foundations' : $course->title;
        $spec = self::LESSONS[$courseTitle] ?? null;
        if (! $spec) {
            return;
        }
        [$title, $video, $instrument, $description, $kids, $teen, $content] = $spec;
        $lesson = $course->lessons()->where('order', 4)->first();
        $data = [
            'title' => $title, 'youtube_id' => $video, 'practice_instrument' => $instrument,
            'content_type' => 'video', 'description' => $description, 'content' => $content,
            'group_notes' => compact('kids', 'teen'), 'status' => 'published',
        ];

        if ($courseTitle !== 'Piano Foundations') {
            $course->lessons()->firstOrCreate(['order' => 4], $data);

            return;
        }

        $data += [
                'title_ar' => $title, 'title_en' => $title,
                'description_ar' => $description, 'description_en' => $description,
                'content_ar' => $content, 'content_en' => $content,
                'learning_objectives' => ['اعزف تمريناً قصيراً يجمع بين اللحن والأوتار.'],
                'learning_objectives_ar' => ['اعزف تمريناً قصيراً يجمع بين اللحن والأوتار.'],
                'learning_objectives_en' => ['اعزف تمريناً قصيراً يجمع بين اللحن والأوتار.'],
                'source_locale' => 'ar', 'translation_status' => 'approved',
        ];

        // Translate only the known demo lesson, preserving an instructor's edits.
        if ($lesson && ! in_array($lesson->title, ['Your first practice routine', $title], true)) {
            return;
        }

        if ($lesson) {
            $lesson->update($data);
        } else {
            $course->lessons()->create(['order' => 4, ...$data]);
        }
    }
}
