<?php

namespace Tests\Feature;

use App\Models\Announcement;
use App\Models\User;
use Eris\Generators;
use Eris\TestTrait;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Tests\TestCase;

/**
 * Feature: announcement-feature
 * Property 3: Invalid write payloads are rejected and persist nothing
 *
 * Validates: Requirements 1.11, 1.12, 10.1, 10.2, 10.3, 10.4, 10.5, 14.5
 */
class AnnouncementInvalidWritePropertyTest extends TestCase
{
    use DatabaseMigrations;
    use TestTrait;

    /**
     * A valid baseline payload that passes every FormRequest rule. Each
     * generated case mutates exactly one field to violate a single rule, so
     * the offending field is the only expected validation error.
     *
     * @return array<string, mixed>
     */
    private function validPayload(): array
    {
        return [
            'title' => 'Launch day',
            'content' => '<p>We are launching.</p>',
            'type' => 'general',
            'icon' => null,
            'image' => 'https://example.com/banner.png',
            'is_active' => true,
            'start_date' => '2025-01-01',
            'end_date' => '2025-12-31',
        ];
    }

    /**
     * For any payload that violates exactly one validation rule, both the
     * create (POST) and update (PUT) write paths must respond 422 with a
     * field-level error for the offending field under `errors`, and must
     * persist nothing: the create path leaves the table empty and the update
     * path leaves the target record byte-for-byte unchanged.
     *
     * The authenticated (actingAs) admin session ensures the request reaches
     * validation rather than the 401 auth boundary.
     *
     * Feature: announcement-feature, Property 3: Invalid write payloads are rejected and persist nothing
     */
    public function test_invalid_write_payloads_are_rejected_and_persist_nothing(): void
    {
        // Each case is a tuple: [violationName, fieldName, badValueGenerator-sample].
        // We enumerate every rule the task requires: missing title; title/content
        // out of bounds; image too long / bad format; type outside the enum;
        // end_date earlier than start_date.
        $violation = Generators::elements([
            'missing_title',
            'empty_title',
            'oversized_title',
            'empty_content',
            'image_too_long',
            'image_bad_format',
            'type_outside_enum',
            'end_date_before_start_date',
        ]);

        // Varied filler strings so repeated iterations exercise different
        // concrete values for the length/format mutations.
        $filler = Generators::choose(1, 50);

        // A disallowed type string that is never a member of the enum. Note an
        // empty string is intentionally excluded: prepareForValidation() treats
        // an absent/blank type as "default to general", so it is NOT a violation.
        $badType = Generators::elements([
            'promotion', 'news', 'alert', 'notice', 'GENERAL', 'Event', 'random',
        ]);

        // A badly-formatted image value (neither http(s):// nor /storage/...).
        $badImage = Generators::elements([
            'ftp://example.com/banner.png',
            'banner.png',
            'storage/banner.png',
            'data:image/png;base64,AAAA',
            'javascript:alert(1)',
            'file:///etc/passwd',
        ]);

        $this->forAll($violation, $filler, $badType, $badImage)
            ->then(function (string $kind, int $n, string $type, string $image) {
                [$payload, $field] = $this->mutate($kind, $n, $type, $image);

                $this->assertCreateRejected($payload, $field);
                $this->assertUpdateRejected($payload, $field);
            });
    }

    /**
     * Build an invalid payload for the given violation kind and return it with
     * the field name expected in the `errors` object.
     *
     * @return array{0: array<string, mixed>, 1: string}
     */
    private function mutate(string $kind, int $n, string $type, string $image): array
    {
        $payload = $this->validPayload();

        switch ($kind) {
            case 'missing_title':
                unset($payload['title']);

                return [$payload, 'title'];

            case 'empty_title':
                $payload['title'] = '';

                return [$payload, 'title'];

            case 'oversized_title':
                // Strictly greater than the 255 max.
                $payload['title'] = str_repeat('a', 256 + $n);

                return [$payload, 'title'];

            case 'empty_content':
                $payload['content'] = '';

                return [$payload, 'content'];

            case 'image_too_long':
                // Keep a valid https:// prefix so only the length rule fails.
                $payload['image'] = 'https://example.com/'.str_repeat('a', 2048 + $n);

                return [$payload, 'image'];

            case 'image_bad_format':
                $payload['image'] = $image;

                return [$payload, 'image'];

            case 'type_outside_enum':
                $payload['type'] = $type;

                return [$payload, 'type'];

            case 'end_date_before_start_date':
                $payload['start_date'] = '2025-06-15';
                // n >= 1 guarantees the end date is strictly before the start.
                $payload['end_date'] = '2025-06-'.str_pad((string) (14 - (($n - 1) % 14)), 2, '0', STR_PAD_LEFT);

                return [$payload, 'end_date'];
        }

        // Unreachable: every enumerated kind is handled above.
        return [$payload, 'title'];
    }

    /**
     * The create path must reject the payload and persist nothing.
     *
     * @param  array<string, mixed>  $payload
     */
    private function assertCreateRejected(array $payload, string $field): void
    {
        Announcement::query()->delete();

        $user = User::factory()->create();

        $this->actingAs($user)
            ->postJson('/api/announcements', $payload)
            ->assertStatus(422)
            ->assertJsonValidationErrors([$field]);

        $this->assertSame(0, Announcement::query()->count());
    }

    /**
     * The update path must reject the payload and leave the target record's
     * attributes unchanged.
     *
     * @param  array<string, mixed>  $payload
     */
    private function assertUpdateRejected(array $payload, string $field): void
    {
        $user = User::factory()->create();

        $existing = Announcement::factory()->create([
            'title' => 'Original title',
            'content' => '<p>Original content.</p>',
            'type' => 'general',
            'icon' => null,
            'image' => null,
            'is_active' => false,
            'start_date' => null,
            'end_date' => null,
        ]);

        // Snapshot the DB-persisted attributes (hydrated from storage) so the
        // comparison is against the same representation on both sides, isolating
        // genuine persistence changes from in-memory/DB marshalling differences.
        $before = $existing->fresh()->getAttributes();

        $this->actingAs($user)
            ->putJson("/api/announcements/{$existing->id}", $payload)
            ->assertStatus(422)
            ->assertJsonValidationErrors([$field]);

        $this->assertSame($before, $existing->fresh()->getAttributes());
    }
}
