<?php
namespace Tests\Feature;

use App\Models\{User, Enrollment, LessonProgress, Lesson};
use App\Support\LearningStreak;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LearningStreakTest extends TestCase
{
    use RefreshDatabase;

    public function test_consecutive_days_ignore_duplicates_and_keep_yesterday_until_midnight(): void
    {
        $result = LearningStreak::summarize(['2026-12-18','2026-12-19','2026-12-19'], '2026-12-20');
        $this->assertSame(2, $result['current']);
        $this->assertSame(2, $result['longest']);
        $this->assertFalse($result['active_today']);
        $this->assertCount(7, $result['week']);
        $this->assertSame(3, LearningStreak::summarize(['2026-12-18','2026-12-19','2026-12-20'], '2026-12-20')['current']);
    }

    public function test_gap_resets_current_and_preserves_longest_and_empty_is_zero(): void
    {
        $result = LearningStreak::summarize(['2026-12-14','2026-12-15','2026-12-16','2026-12-20'], '2026-12-20');
        $this->assertSame(1, $result['current']);
        $this->assertSame(3, $result['longest']);
        $this->assertSame(0, LearningStreak::summarize(['2026-12-17'], '2026-12-20')['current']);
        $this->assertSame(0, LearningStreak::summarize([], '2026-12-20')['longest']);
    }

    public function test_endpoint_requires_student_and_scopes_completions_to_account_and_timezone(): void
    {
        $this->getJson('/api/v1/student/streak')->assertUnauthorized();
        $student = User::factory()->create(['status'=>'active']);
        $enrollment = Enrollment::factory()->create(['user_id'=>$student->id]);
        $lesson = Lesson::factory()->create(['course_id'=>$enrollment->course_id]);
        LessonProgress::create(['enrollment_id'=>$enrollment->id,'lesson_id'=>$lesson->id,'is_completed'=>true,'completed_at'=>'2026-12-19 23:30:00']);
        $this->travelTo(CarbonImmutable::parse('2026-12-20 01:00:00','UTC'));
        $this->actingAs($student, 'web')->getJson('/api/v1/student/streak?timezone=Asia/Amman')
            ->assertOk()->assertJsonPath('data.current',1)->assertJsonPath('data.active_today',true);
        $this->getJson('/api/v1/student/streak?timezone=UTC')->assertJsonPath('data.active_today',false);
        $this->actingAs(User::factory()->create(['status'=>'active']),'web')
            ->getJson('/api/v1/student/streak')->assertOk()->assertJsonPath('data.current',0);
        $this->getJson('/api/v1/student/streak?timezone=invalid')->assertUnprocessable();
        $this->travelBack();
    }
}

