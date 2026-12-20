<?php

namespace Tests\Feature;

use App\Models\Admin;
use App\Models\Category;
use App\Models\Commission;
use App\Models\Course;
use App\Models\Enrollment;
use App\Models\Instructor;
use App\Models\Lesson;
use App\Models\Question;
use App\Models\Quiz;
use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class DevelopmentSeedAccountsTest extends TestCase
{
    use RefreshDatabase;

    public function test_development_accounts_are_repeatable_hashed_and_authenticate_on_their_guards(): void
    {
        $this->seed(DatabaseSeeder::class);
        $this->seed(DatabaseSeeder::class);

        $this->assertSame(1, Admin::query()->where('email', 'admin@example.com')->count());
        $this->assertSame(3, Instructor::query()->whereIn('email', [
            'instructor1@example.com',
            'instructor2@example.com',
            'instructor3@example.com',
        ])->count());
        $this->assertSame(5, User::query()->where('email', 'like', 'student%@example.com')->count());
        $this->assertSame(17, Category::query()->where('status', 'active')->count());
        $this->assertSame(1, Course::query()->where('status', 'pending_review')->count());
        $this->assertSame(16, Category::query()->where('category_type', 'instrument')->count());
        $this->assertDatabaseHas('categories', ['slug' => 'accordion', 'name_ar' => 'أكورديون']);

        foreach (Commission::query()->with('enrollment.payments')->get() as $commission) {
            $this->assertTrue($commission->enrollment->payments->contains('status', 'completed'));
        }
        $pendingPaymentEnrollment = Enrollment::query()->where('status', 'pending')->firstOrFail();
        $this->assertGreaterThan(0, (float) $pendingPaymentEnrollment->price_at_enrollment);
        $this->assertTrue($pendingPaymentEnrollment->payments()->whereIn('status', ['pending', 'failed'])->exists());

        $this->assertTrue(Hash::check('Admin@12345', Admin::query()->where('email', 'admin@example.com')->firstOrFail()->password));
        $this->assertTrue(Hash::check('Instructor@12345', Instructor::query()->where('email', 'instructor1@example.com')->firstOrFail()->password));
        $this->assertTrue(Hash::check('Student@12345', User::query()->where('email', 'student1@example.com')->firstOrFail()->password));

        $this->assertTrue(Auth::guard('admin')->attempt(['email' => 'admin@example.com', 'password' => 'Admin@12345']));
        Auth::guard('admin')->logout();
        $this->assertTrue(Auth::guard('instructor')->attempt(['email' => 'instructor1@example.com', 'password' => 'Instructor@12345']));
        Auth::guard('instructor')->logout();
        $this->assertTrue(Auth::guard('web')->attempt(['email' => 'student1@example.com', 'password' => 'Student@12345']));
    }

    public function test_seeded_test_student_can_see_the_test_instructors_published_lessons(): void
    {
        $this->seed(DatabaseSeeder::class);
        $student = User::query()->where('email', 'student.test1@gmail.com')->firstOrFail();
        $course = Course::query()->where('title', 'Essential Music Theory')->firstOrFail();

        $this->actingAs($student, 'web')
            ->getJson('/api/v1/courses/'.$course->id.'/lessons')
            ->assertOk()
            ->assertJsonCount(3, 'data');
    }

    public function test_seeded_piano_quiz_is_arabic_lesson_specific_and_grades_correct_positions(): void
    {
        $this->seed(DatabaseSeeder::class);
        $student = User::query()->where('email', 'student1@example.com')->firstOrFail();
        $course = Course::query()->where('title', 'أساسيات البيانو')->firstOrFail();
        $lesson = Lesson::query()->where('course_id', $course->id)->where('order', 1)->firstOrFail();
        $quiz = Quiz::query()->where('lesson_id', $lesson->id)->firstOrFail();
        $questions = $quiz->questions()->with('options')->orderBy('order')->get();

        $this->assertSame(3, $questions->count());
        $this->assertSame(3, $questions->pluck('question_text')->unique()->count());
        $this->assertNotContains('السؤال 1: أي العبارات الآتية صحيحة؟', $questions->pluck('question_text')->all());
        $this->assertSame([0, 1, 2], $questions->map(fn (Question $question) => $question->options
            ->values()->search(fn ($option) => $option->is_correct))->all());
        $this->assertTrue($questions->every(fn (Question $question) => filled($question->explanation)));
        $this->assertSame('ar', $lesson->source_locale);

        $this->actingAs($student, 'web')
            ->getJson('/api/v1/lessons/'.$lesson->id)
            ->assertOk()
            ->assertJsonPath('data.title', 'اعثر على دو الوسطى واعزف خمس نغمات')
            ->assertJsonPath('data.description', 'تعرّف إلى ترتيب المفاتيح السوداء واستخدمه لتحديد نغمة البداية.')
            ->assertJsonPath('data.content', $lesson->content_ar)
            ->assertDontSee('Find middle C');

        $attemptId = $this->postJson('/api/v1/quizzes/'.$quiz->id.'/attempts')
            ->assertCreated()->json('data.attempt.id');
        $answers = $questions->map(fn (Question $question) => [
            'question_id' => $question->id,
            'selected_option_id' => $question->options->firstWhere('is_correct', true)->id,
        ])->all();
        $this->putJson('/api/v1/quiz-attempts/'.$attemptId.'/answers', ['answers' => $answers])->assertOk();
        $this->postJson('/api/v1/quiz-attempts/'.$attemptId.'/submit')
            ->assertOk()->assertJsonPath('data.score', 30)->assertJsonPath('data.percentage', 100)
            ->assertJsonPath('data.answers.0.question.explanation', $questions->first()->explanation);
    }

    public function test_seeded_quizzes_have_distinct_arabic_questions_and_matching_lesson_material(): void
    {
        $this->seed(DatabaseSeeder::class);

        foreach (Course::query()->whereIn('title', [
            'أساسيات البيانو', 'Piano Repertoire Workshop', 'Guitar for Beginners',
            'Modern Guitar Techniques', 'Violin Essentials', 'Music Theory Lab',
            'Oud for Beginners', 'Drums for Beginners',
        ])->get() as $course) {
            $lesson = Lesson::query()->where('course_id', $course->id)->where('order', 1)->firstOrFail();
            $quiz = Quiz::query()->where('lesson_id', $lesson->id)->firstOrFail();
            $questions = $quiz->questions()->with('options')->orderBy('order')->get();

            $this->assertSame(3, $questions->count(), $course->title);
            $this->assertSame(3, $questions->pluck('question_text')->unique()->count(), $course->title);
            $this->assertFalse($questions->contains(fn (Question $question) => str_contains($question->question_text, 'أي العبارات الآتية صحيحة؟')));
            $this->assertTrue($questions->every(fn (Question $question) => preg_match('/\p{Arabic}/u', $question->question_text) === 1));
            $this->assertTrue($questions->every(fn (Question $question) => filled($question->explanation)));
            $this->assertTrue(preg_match('/\p{Arabic}/u', $lesson->content_ar) === 1, $course->title);
            $this->assertSame(1, $questions->first()->options->where('is_correct', true)->count());
        }
    }
}
