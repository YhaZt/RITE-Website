<?php

namespace Tests\Feature;

use App\Models\Announcement;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AnnouncementAdminCrudTest extends TestCase
{
    use RefreshDatabase;

    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'title' => 'Launch Event',
            'content' => '<p>Join us for the launch.</p>',
            'type' => 'event',
            'icon' => 'calendar',
            'image' => '/storage/announcements/launch.png',
            'is_active' => true,
            'start_date' => '2025-01-01',
            'end_date' => '2025-12-31',
        ], $overrides);
    }

    // ----------------------------------------------------------------
    // Authenticated success paths
    // ----------------------------------------------------------------

    public function test_authenticated_user_can_create_announcement(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)
            ->postJson('/api/announcements', $this->validPayload())
            ->assertCreated() // 201
            ->assertJsonPath('message', 'Announcement created successfully')
            ->assertJsonPath('data.title', 'Launch Event')
            ->assertJsonPath('data.type', 'event');

        $this->assertNotNull($response->json('data.id'));
        $this->assertDatabaseHas('announcements', [
            'title' => 'Launch Event',
            'type' => 'event',
            'is_active' => true,
        ]);
    }

    public function test_authenticated_user_can_update_announcement_with_put(): void
    {
        $user = User::factory()->create();
        $announcement = Announcement::factory()->active()->create([
            'title' => 'Original title',
            'type' => 'general',
        ]);

        $this->actingAs($user)
            ->putJson("/api/announcements/{$announcement->id}", $this->validPayload([
                'title' => 'Updated title',
                'type' => 'urgent',
            ]))
            ->assertOk() // 200
            ->assertJsonPath('message', 'Announcement updated successfully')
            ->assertJsonPath('data.title', 'Updated title')
            ->assertJsonPath('data.type', 'urgent');

        $this->assertDatabaseHas('announcements', [
            'id' => $announcement->id,
            'title' => 'Updated title',
            'type' => 'urgent',
        ]);
    }

    public function test_authenticated_user_can_update_announcement_with_patch(): void
    {
        $user = User::factory()->create();
        $announcement = Announcement::factory()->create(['title' => 'Before patch']);

        $this->actingAs($user)
            ->patchJson("/api/announcements/{$announcement->id}", $this->validPayload([
                'title' => 'After patch',
            ]))
            ->assertOk()
            ->assertJsonPath('message', 'Announcement updated successfully')
            ->assertJsonPath('data.title', 'After patch');

        $this->assertDatabaseHas('announcements', [
            'id' => $announcement->id,
            'title' => 'After patch',
        ]);
    }

    public function test_authenticated_user_can_delete_announcement(): void
    {
        $user = User::factory()->create();
        $announcement = Announcement::factory()->create();

        $this->actingAs($user)
            ->deleteJson("/api/announcements/{$announcement->id}")
            ->assertOk() // 200
            ->assertJsonPath('message', 'Announcement deleted successfully');

        $this->assertDatabaseMissing('announcements', ['id' => $announcement->id]);
    }

    public function test_authenticated_user_can_show_announcement(): void
    {
        $user = User::factory()->create();
        $announcement = Announcement::factory()->create(['title' => 'Shown']);

        $this->actingAs($user)
            ->getJson("/api/announcements/{$announcement->id}")
            ->assertOk()
            ->assertJsonPath('id', $announcement->id)
            ->assertJsonPath('title', 'Shown');
    }

    // ----------------------------------------------------------------
    // Unauthenticated security boundary: 401 + DB unchanged
    // ----------------------------------------------------------------

    public function test_unauthenticated_cannot_create_announcement(): void
    {
        $this->assertDatabaseCount('announcements', 0);

        $this->postJson('/api/announcements', $this->validPayload())
            ->assertUnauthorized(); // 401

        // Nothing persisted.
        $this->assertDatabaseCount('announcements', 0);
    }

    public function test_unauthenticated_cannot_update_announcement(): void
    {
        $announcement = Announcement::factory()->create([
            'title' => 'Immutable title',
            'type' => 'general',
        ]);

        $this->putJson("/api/announcements/{$announcement->id}", $this->validPayload([
            'title' => 'Hacked title',
            'type' => 'urgent',
        ]))->assertUnauthorized(); // 401

        // Record unchanged.
        $this->assertDatabaseHas('announcements', [
            'id' => $announcement->id,
            'title' => 'Immutable title',
            'type' => 'general',
        ]);
        $this->assertDatabaseMissing('announcements', ['title' => 'Hacked title']);
    }

    public function test_unauthenticated_cannot_delete_announcement(): void
    {
        $announcement = Announcement::factory()->create();
        $this->assertDatabaseCount('announcements', 1);

        $this->deleteJson("/api/announcements/{$announcement->id}")
            ->assertUnauthorized(); // 401

        // Record still present.
        $this->assertDatabaseCount('announcements', 1);
        $this->assertDatabaseHas('announcements', ['id' => $announcement->id]);
    }

    // ----------------------------------------------------------------
    // Unknown id -> 404
    // ----------------------------------------------------------------

    public function test_show_unknown_id_returns_404(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->getJson('/api/announcements/999999')
            ->assertNotFound(); // 404
    }

    public function test_update_unknown_id_returns_404(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->putJson('/api/announcements/999999', $this->validPayload())
            ->assertNotFound(); // 404
    }

    public function test_destroy_unknown_id_returns_404(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)
            ->deleteJson('/api/announcements/999999')
            ->assertNotFound(); // 404
    }

    // ----------------------------------------------------------------
    // Admin index includes ALL records (expired + inactive)
    // ----------------------------------------------------------------

    public function test_admin_index_includes_expired_and_inactive_records(): void
    {
        $user = User::factory()->create();

        $active = Announcement::factory()->active()->create(['title' => 'Active one']);
        $inactive = Announcement::factory()->inactive()->create(['title' => 'Inactive one']);
        $expired = Announcement::factory()->active()->expired()->create(['title' => 'Expired one']);

        $response = $this->actingAs($user)
            ->getJson('/api/announcements')
            ->assertOk()
            ->assertJsonCount(3);

        $ids = collect($response->json())->pluck('id')->all();

        $this->assertContains($active->id, $ids);
        $this->assertContains($inactive->id, $ids);
        $this->assertContains($expired->id, $ids);
    }

    public function test_unauthenticated_cannot_list_announcements(): void
    {
        Announcement::factory()->count(2)->create();

        $this->getJson('/api/announcements')
            ->assertUnauthorized(); // 401
    }
}
