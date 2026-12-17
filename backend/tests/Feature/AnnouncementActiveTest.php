<?php

namespace Tests\Feature;

use App\Models\Announcement;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class AnnouncementActiveTest extends TestCase
{
    use RefreshDatabase;

    public function test_returns_null_body_with_200_when_none_publishable(): void
    {
        // An inactive record exists but nothing is publishable.
        Announcement::factory()->inactive()->create();

        $response = $this->getJson('/api/announcements/active')->assertOk();
        $this->assertSame('null', $response->getContent());
    }

    public function test_returns_null_body_with_200_when_no_records_at_all(): void
    {
        $response = $this->getJson('/api/announcements/active');

        $response->assertOk();
        $this->assertSame('null', $response->getContent());
    }

    public function test_active_record_with_no_dates_is_included(): void
    {
        $a = Announcement::factory()->active()->create([
            'title' => 'No dates',
            'start_date' => null,
            'end_date' => null,
        ]);

        $this->getJson('/api/announcements/active')
            ->assertOk()
            ->assertJsonPath('title', 'No dates');
    }

    public function test_inactive_record_is_excluded(): void
    {
        Announcement::factory()->inactive()->create([
            'title' => 'Hidden',
            'start_date' => null,
            'end_date' => null,
        ]);

        $response = $this->getJson('/api/announcements/active')->assertOk();
        $this->assertSame('null', $response->getContent());
    }

    public function test_start_date_today_is_included(): void
    {
        Announcement::factory()->active()->create([
            'title' => 'Starts today',
            'start_date' => Carbon::today(),
            'end_date' => null,
        ]);

        $this->getJson('/api/announcements/active')
            ->assertOk()
            ->assertJsonPath('title', 'Starts today');
    }

    public function test_start_date_tomorrow_is_excluded(): void
    {
        Announcement::factory()->active()->startingInFuture()->create([
            'title' => 'Starts tomorrow',
            'end_date' => null,
        ]);

        $response = $this->getJson('/api/announcements/active')->assertOk();
        $this->assertSame('null', $response->getContent());
    }

    public function test_end_date_today_is_inclusive_and_included(): void
    {
        Announcement::factory()->active()->endingToday()->create([
            'title' => 'Ends today',
            'start_date' => null,
        ]);

        $this->getJson('/api/announcements/active')
            ->assertOk()
            ->assertJsonPath('title', 'Ends today');
    }

    public function test_end_date_yesterday_is_expired_and_excluded(): void
    {
        Announcement::factory()->active()->expired()->create([
            'title' => 'Expired',
            'start_date' => null,
        ]);

        $response = $this->getJson('/api/announcements/active')->assertOk();
        $this->assertSame('null', $response->getContent());
    }

    public function test_null_start_date_treated_as_no_lower_bound(): void
    {
        Announcement::factory()->active()->create([
            'title' => 'No start bound',
            'start_date' => null,
            'end_date' => Carbon::today()->addDay(),
        ]);

        $this->getJson('/api/announcements/active')
            ->assertOk()
            ->assertJsonPath('title', 'No start bound');
    }

    public function test_null_end_date_treated_as_no_upper_bound(): void
    {
        Announcement::factory()->active()->create([
            'title' => 'No end bound',
            'start_date' => Carbon::today()->subDay(),
            'end_date' => null,
        ]);

        $this->getJson('/api/announcements/active')
            ->assertOk()
            ->assertJsonPath('title', 'No end bound');
    }

    public function test_recency_tie_breaker_greater_id_wins_for_equal_effective_date(): void
    {
        $today = Carbon::today();

        // Two publishable records sharing the same effective publication date
        // (explicit start_date = today). The one created later (greater id) wins.
        $first = Announcement::factory()->active()->create([
            'title' => 'Older id',
            'start_date' => $today,
            'end_date' => null,
        ]);

        $second = Announcement::factory()->active()->create([
            'title' => 'Newer id',
            'start_date' => $today,
            'end_date' => null,
        ]);

        $this->assertGreaterThan($first->id, $second->id);

        $this->getJson('/api/announcements/active')
            ->assertOk()
            ->assertJsonPath('title', 'Newer id');
    }

    public function test_recency_tie_breaker_with_null_start_dates_uses_created_at_then_id(): void
    {
        // Both have null start_date; effective date falls back to created_at.
        // Created on the same calendar day, so the greater id wins.
        $createdAt = Carbon::today()->setTime(10, 0, 0);

        $first = Announcement::factory()->active()->create([
            'title' => 'Fallback older',
            'start_date' => null,
            'end_date' => null,
            'created_at' => $createdAt,
        ]);

        $second = Announcement::factory()->active()->create([
            'title' => 'Fallback newer',
            'start_date' => null,
            'end_date' => null,
            'created_at' => $createdAt,
        ]);

        $this->assertGreaterThan($first->id, $second->id);

        $this->getJson('/api/announcements/active')
            ->assertOk()
            ->assertJsonPath('title', 'Fallback newer');
    }

    public function test_most_recent_effective_date_wins_over_older(): void
    {
        $today = Carbon::today();

        Announcement::factory()->active()->create([
            'title' => 'Older start',
            'start_date' => $today->copy()->subDay(),
            'end_date' => null,
        ]);

        Announcement::factory()->active()->create([
            'title' => 'Newer start',
            'start_date' => $today,
            'end_date' => null,
        ]);

        $this->getJson('/api/announcements/active')
            ->assertOk()
            ->assertJsonPath('title', 'Newer start');
    }
}
