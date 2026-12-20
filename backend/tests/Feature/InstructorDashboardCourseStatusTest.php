<?php

namespace Tests\Feature;

use App\Models\Course;
use App\Models\Instructor;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class InstructorDashboardCourseStatusTest extends TestCase
{
    use RefreshDatabase;

    public function test_course_status_summary_includes_all_rows_and_reconciles_with_total(): void
    {
        $instructor = Instructor::factory()->approved()->create();
        foreach (['published', 'draft', 'pending_review', 'archived', 'rejected', 'paused'] as $status) {
            Course::factory()->create(['instructor_id' => $instructor->id, 'status' => $status]);
        }

        $statuses = $this->actingAs($instructor, 'instructor')
            ->getJson('/api/v1/instructor/dashboard-summary')
            ->assertOk()
            ->json('data.courses');

        $this->assertSame(6, $statuses['total']);
        $this->assertSame(1, $statuses['published']);
        $this->assertSame(1, $statuses['drafts']);
        $this->assertSame(1, $statuses['pending_review']);
        $this->assertSame(1, $statuses['archived']);
        $this->assertSame(1, $statuses['rejected']);
        $this->assertSame(1, $statuses['other']);
        $this->assertSame($statuses['total'], array_sum([
            $statuses['published'], $statuses['drafts'], $statuses['pending_review'],
            $statuses['archived'], $statuses['rejected'], $statuses['other'],
        ]));
    }
}
