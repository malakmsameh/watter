<?php

namespace Database\Seeders;

class GroupNotes
{
    private const EXERCISES = [
        'Piano Foundations' => [
            ['ابحث عن مجموعتي المفتاحين الأسودين، ثم اضغط المفتاح الأبيض الذي يقع مباشرةً إلى يسارهما. هذا هو مفتاح دو. اعزف دو وري ومي، ثم عد إلى دو.', 'اعزف دو وري ومي وفا وصول ثم عُد نزولاً. كرّر النمط ببطء مرتين، ثم حافظ على نبض ثابت.'],
            ['اعزف مي وري ودو، ثم غنّ النغمات وأعد عزفها. هل استطعت الحفاظ على الترتيب نفسه؟', 'اعزف مي وري ودو وري، ثم مي ثلاث مرات واترك نبضة. كرّر النمط أربع مرات مع الحفاظ على الإيقاع.'],
            ['اعزف دو ومي وصول كل نغمة على حدة، ثم جرّب عزفها معاً واستمع إلى امتزاجها.', 'اعزف وتري دو الكبير وفا الكبير لأربع نبضات لكل منهما. اترك فاصلاً قصيراً قبل الانتقال بينهما.'],
        ],
        'Guitar for Beginners' => [
            ['Choose D. Tap strings 4, 3, 2 and 1 like a countdown. Now tap Strum. Can you hear the notes together?', 'Select D. Pick strings 4, 3, 2, 1 and then strum twice. Repeat the pattern without losing the beat.'],
            ['Choose A. Find string 5 and play it. Walk down to string 1, then give the chord a big strum!', 'Try A with a steady bass note on string 5. Alternate one bass note and one strum for eight beats.'],
            ['Choose D and strum twice. Choose A and strum twice. Play the same game one more time.', 'Set a one-minute timer. Alternate D and A with four beats per chord. Count smooth changes and try to beat your score.'],
        ],
        'Modern Guitar Techniques' => [
            ['Choose Open and Pick. Tap string 1. Now choose Hammer-on and tap it again. Did you hear the note jump?', 'Compare Pick and Hammer-on on string 1. Copy the two pitches on a guitar using the open string and fret 2.'],
            ['Choose Bend and tap string 2. Sing along as the sound slides up like a kite.', 'Use Bend on string 2. Sing the target note before the pitch reaches it, then check against C♯.'],
            ['Tap string 3 with Pick. Try Vibrato next. Which sound wiggles?', 'Switch between Pick and Vibrato on string 3. Play a four-note phrase and add vibrato only to the ending.'],
        ],
        'Drums for Beginners' => [
            ['Tap Kick and say “boom”. Tap Snare and say “tap”. Play boom, tap, boom, tap!', 'Make a four-beat loop. Play kick on 1 and 3, snare on 2 and 4. Add an extra kick just before beat 3.'],
            ['Tap Snare L with your left hand, then Snare R with your right. Go left, right, left, right. Now freeze!', 'Alternate S and D for sixteen strokes. Make the first hit in each group of four stand out.'],
            ['Play Kick, Snare, Kick, Tom. Repeat it twice and end with a big Kick!', 'Play a four-beat hi-hat pulse over alternating kick and snare. Replace beat four with two tom hits every fourth bar.'],
        ],
    ];

    public static function forLesson(string $course, int $order): ?array
    {
        if ($course === 'أساسيات البيانو') {
            $course = 'Piano Foundations';
        }

        $pair = self::EXERCISES[$course][$order - 1] ?? null;

        return $pair ? ['kids' => $pair[0], 'teen' => $pair[1]] : null;
    }
}
