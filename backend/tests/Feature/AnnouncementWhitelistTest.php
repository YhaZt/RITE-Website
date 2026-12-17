<?php

namespace Tests\Feature;

use App\Models\Announcement;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Carbon;
use Tests\TestCase;

class AnnouncementWhitelistTest extends TestCase
{
    use RefreshDatabase;

    /**
     * The exact set of keys the public active endpoint may expose.
     *
     * @var list<string>
     */
    private const WHITELIST = [
        'title',
        'content',
        'icon',
        'image',
        'type',
        'start_date',
        'end_date',
        'display_date',
    ];

    public function test_active_response_contains_only_whitelisted_fields(): void
    {
        Announcement::factory()->active()->create([
            'start_date' => Carbon::today(),
            'end_date' => Carbon::today()->addDays(5),
        ]);

        $response = $this->getJson('/api/announcements/active')->assertOk();

        $keys = array_keys($response->json());
        sort($keys);

        $expected = self::WHITELIST;
        sort($expected);

        $this->assertSame($expected, $keys, 'Active response keys must exactly match the whitelist.');

        foreach (['id', 'is_active', 'created_at', 'updated_at'] as $forbidden) {
            $response->assertJsonMissingPath($forbidden);
        }
    }

    public function test_display_date_equals_start_date_when_present(): void
    {
        $start = Carbon::today()->subDay();

        Announcement::factory()->active()->create([
            'start_date' => $start,
            'end_date' => Carbon::today()->addDays(5),
        ]);

        $this->getJson('/api/announcements/active')
            ->assertOk()
            ->assertJsonPath('display_date', $start->toDateString())
            ->assertJsonPath('start_date', $start->toDateString());
    }

    public function test_display_date_falls_back_to_created_at_date_when_start_date_null(): void
    {
        $createdAt = Carbon::create(2023, 6, 15, 9, 30, 0);
        Carbon::setTestNow($createdAt);

        try {
            $announcement = Announcement::factory()->active()->create([
                'start_date' => null,
                'end_date' => null,
            ]);
        } finally {
            Carbon::setTestNow();
        }

        $this->getJson('/api/announcements/active')
            ->assertOk()
            ->assertJsonPath('start_date', null)
            ->assertJsonPath('display_date', $announcement->created_at->toDateString());
    }
}
