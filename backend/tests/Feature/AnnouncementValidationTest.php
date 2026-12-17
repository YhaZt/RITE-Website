<?php

namespace Tests\Feature;

use App\Models\Announcement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

/**
 * Validation feature tests for the Announcement write endpoints (task 4.5).
 *
 * Each case authenticates with Sanctum (actingAs) so the request reaches
 * FormRequest validation rather than the 401 auth boundary, then asserts a
 * 422 response with the offending field present under `errors` and that
 * nothing was persisted.
 */
class AnnouncementValidationTest extends TestCase
{
    use RefreshDatabase;

    /**
     * A valid baseline payload. Individual tests override a single field to
     * isolate the rule under test.
     *
     * @param  array<string, mixed>  $overrides
     * @return array<string, mixed>
     */
    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Launch day',
            'content' => '<p>We are launching.</p>',
            'type' => 'general',
            'icon' => null,
            'image' => 'https://example.com/banner.png',
            'is_active' => true,
            'start_date' => '2025-01-01',
            'end_date' => '2025-12-31',
        ], $overrides);
    }

    public function test_store_rejects_missing_title(): void
    {
        $user = User::factory()->create();
        $payload = $this->validPayload();
        unset($payload['title']);

        $this->actingAs($user)
            ->postJson('/api/announcements', $payload)
            ->assertStatus(422)
            ->assertJsonValidationErrors(['title']);

        $this->assertDatabaseCount('announcements', 0);
    }

    public function test_store_rejects_oversized_title(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/announcements', $this->validPayload([
                'title' => str_repeat('a', 256),
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['title']);

        $this->assertDatabaseCount('announcements', 0);
    }

    public function test_store_rejects_image_that_is_too_long(): void
    {
        $user = User::factory()->create();

        // Absolute URL whose total length exceeds the 2048 max.
        $tooLong = 'https://example.com/'.str_repeat('a', 2048);

        $this->actingAs($user)
            ->postJson('/api/announcements', $this->validPayload([
                'image' => $tooLong,
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['image']);

        $this->assertDatabaseCount('announcements', 0);
    }

    public function test_store_rejects_image_with_bad_format(): void
    {
        $user = User::factory()->create();

        // Neither an absolute http(s):// URL nor a root-relative /storage/... path.
        $this->actingAs($user)
            ->postJson('/api/announcements', $this->validPayload([
                'image' => 'ftp://example.com/banner.png',
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['image']);

        $this->assertDatabaseCount('announcements', 0);
    }

    public function test_store_rejects_type_outside_enum(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/announcements', $this->validPayload([
                'type' => 'promotion',
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['type']);

        $this->assertDatabaseCount('announcements', 0);
    }

    public function test_store_rejects_end_date_before_start_date(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/announcements', $this->validPayload([
                'start_date' => '2025-06-01',
                'end_date' => '2025-05-01',
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['end_date']);

        $this->assertDatabaseCount('announcements', 0);
    }

    public function test_update_rejects_invalid_payload_and_persists_nothing(): void
    {
        $user = User::factory()->create();

        $existing = Announcement::factory()->create([
            'title' => 'Original title',
            'type' => 'general',
        ]);

        // end_date before start_date should be rejected, and the existing
        // record must remain unchanged.
        $this->actingAs($user)
            ->putJson("/api/announcements/{$existing->id}", $this->validPayload([
                'title' => 'Changed title',
                'start_date' => '2025-06-01',
                'end_date' => '2025-05-01',
            ]))
            ->assertStatus(422)
            ->assertJsonValidationErrors(['end_date']);

        $this->assertDatabaseHas('announcements', [
            'id' => $existing->id,
            'title' => 'Original title',
        ]);
        $this->assertDatabaseMissing('announcements', [
            'id' => $existing->id,
            'title' => 'Changed title',
        ]);
    }
}
