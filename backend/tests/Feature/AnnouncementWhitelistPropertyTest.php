<?php

namespace Tests\Feature;

use App\Models\Announcement;
use Eris\Generators;
use Eris\TestTrait;
use Illuminate\Foundation\Testing\DatabaseMigrations;
use Illuminate\Support\Carbon;
use Tests\TestCase;

/**
 * Feature: announcement-feature
 * Property 2: Public response exposes only whitelisted fields
 *
 * Validates: Requirements 7.5, 14.4
 */
class AnnouncementWhitelistPropertyTest extends TestCase
{
    use DatabaseMigrations;
    use TestTrait;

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

    /**
     * Fields that must never leak through the public active endpoint.
     *
     * @var list<string>
     */
    private const FORBIDDEN = [
        'id',
        'is_active',
        'created_at',
        'updated_at',
    ];

    /**
     * For any publishable Announcement, the public /active response keys are
     * exactly the whitelist (title, content, icon, image, type, start_date,
     * end_date, display_date) and never expose id, is_active, or the
     * created_at/updated_at timestamps. Generators vary start_date/end_date
     * over {null, today} and the nullable icon/image fields while keeping the
     * record publishable (active, started on/before today, not yet ended) so
     * the endpoint always returns an object rather than a null body.
     *
     * Feature: announcement-feature, Property 2: Public response exposes only whitelisted fields
     */
    public function test_active_response_exposes_only_whitelisted_fields(): void
    {
        // start_date ∈ {null, today} — both keep the record started-by-today.
        $startChoice = Generators::elements('n', 0);
        // end_date ∈ {null, today, today+1} — all keep the record un-expired.
        $endChoice = Generators::elements('n', 0, 1);
        // type ∈ the enum.
        $typeChoice = Generators::elements(...Announcement::TYPES);
        // icon/image may be absent (null) or a non-empty string.
        $iconChoice = Generators::elements('n', 'icon-megaphone');
        $imageChoice = Generators::elements('n', '/storage/announcements/a.png');

        $recordGenerator = Generators::tuple(
            $startChoice,
            $endChoice,
            $typeChoice,
            $iconChoice,
            $imageChoice,
        );

        $this->forAll($recordGenerator)
            ->then(function (array $record) {
                // Isolate each iteration: the database is migrated once per test
                // method, so clear rows created by prior forAll iterations.
                Announcement::query()->delete();

                [$startOffset, $endOffset, $type, $icon, $image] = $record;

                $today = Carbon::today();

                Announcement::factory()->active()->create([
                    'type' => $type,
                    'icon' => $icon === 'n' ? null : $icon,
                    'image' => $image === 'n' ? null : $image,
                    'start_date' => $startOffset === 'n' ? null : $today->copy()->addDays($startOffset),
                    'end_date' => $endOffset === 'n' ? null : $today->copy()->addDays($endOffset),
                ]);

                $response = $this->getJson('/api/announcements/active')->assertOk();

                // The endpoint must return a publishable object, not a null body.
                $this->assertNotSame('null', $response->getContent(), 'Generated record must be publishable.');

                $keys = array_keys($response->json());
                sort($keys);

                $expected = self::WHITELIST;
                sort($expected);

                $this->assertSame($expected, $keys, 'Active response keys must exactly match the whitelist.');

                foreach (self::FORBIDDEN as $forbidden) {
                    $response->assertJsonMissingPath($forbidden);
                }
            });
    }
}
