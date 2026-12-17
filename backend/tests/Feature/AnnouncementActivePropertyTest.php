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
 * Property 1: Active endpoint selects the correct single publishable record
 *
 * Validates: Requirements 7.2, 7.3, 7.4, 8.1, 8.2, 8.3, 8.4, 9.1, 9.2, 9.3
 */
class AnnouncementActivePropertyTest extends TestCase
{
    use DatabaseMigrations;
    use TestTrait;

    /**
     * For any set of announcements whose start_date/end_date each range over
     * {today-1, today, today+1, null} and whose is_active is arbitrary, the
     * public /active endpoint must return the single publishable record that
     * maximizes COALESCE(start_date, created_at) with the greater id as the
     * tie-breaker, or a literal `null` body when none is publishable.
     *
     * Feature: announcement-feature, Property 1: Active endpoint selects the correct single publishable record
     */
    public function test_active_endpoint_selects_correct_publishable_record(): void
    {
        // Date offsets in days relative to today, plus a null marker (encoded as
        // the sentinel 'n'). This enumerates every start/end boundary required.
        $dateChoices = Generators::elements(-1, 0, 1, 'n');

        // A record is a tuple: [is_active (bool), start offset, end offset].
        $recordGenerator = Generators::tuple(
            Generators::bool(),
            $dateChoices,
            $dateChoices,
        );

        // Between 1 and 5 records per iteration keeps the input space varied
        // while exercising selection/tie-breaking across multiple rows. Binding
        // a size to a fixed-length vector (rather than filtering an unbounded
        // sequence) keeps every generated input valid, so the full iteration
        // budget is spent on real cases.
        $records = Generators::bind(
            Generators::choose(1, 5),
            fn (int $count) => Generators::vector($count, $recordGenerator),
        );

        $this->forAll($records)
            ->then(function (array $records) {
                // Isolate each iteration: the database is migrated once per test
                // method, so clear rows created by prior forAll iterations.
                Announcement::query()->delete();

                $today = Carbon::today();

                // Materialize records with a strictly increasing created_at so
                // that id order and created_at order agree, matching how real
                // inserts behave.
                $created = [];
                foreach ($records as $i => [$isActive, $startOffset, $endOffset]) {
                    $startDate = $startOffset === 'n' ? null : $today->copy()->addDays($startOffset);
                    $endDate = $endOffset === 'n' ? null : $today->copy()->addDays($endOffset);

                    $model = Announcement::factory()->create([
                        'is_active' => $isActive,
                        'start_date' => $startDate,
                        'end_date' => $endDate,
                        'created_at' => $today->copy()->setTime(0, 0, $i),
                    ]);

                    $created[] = $model->fresh();
                }

                // Independently compute the expected winner.
                $expected = $this->computeExpectedWinner($created, $today);

                $response = $this->getJson('/api/announcements/active')->assertOk();

                if ($expected === null) {
                    $this->assertSame('null', $response->getContent());

                    return;
                }

                $response
                    ->assertJsonPath('title', $expected->title)
                    ->assertJsonPath('content', $expected->content);
            });
    }

    /**
     * Reference implementation of the publishable-selection rule, computed in
     * PHP independently of the Eloquent scopes under test.
     *
     * Publishable = is_active AND (start_date null OR start_date <= today)
     *   AND (end_date null OR end_date >= today), calendar-date granularity.
     * Winner = max COALESCE(start_date, created_at date), greater id wins ties.
     *
     * @param  array<int, Announcement>  $records
     */
    private function computeExpectedWinner(array $records, Carbon $today): ?Announcement
    {
        $publishable = array_filter($records, function (Announcement $a) use ($today) {
            if (! $a->is_active) {
                return false;
            }

            if ($a->start_date !== null && $a->start_date->startOfDay()->greaterThan($today)) {
                return false;
            }

            if ($a->end_date !== null && $a->end_date->startOfDay()->lessThan($today)) {
                return false;
            }

            return true;
        });

        if ($publishable === []) {
            return null;
        }

        usort($publishable, function (Announcement $x, Announcement $y) {
            $xDate = ($x->start_date ?? $x->created_at)->toDateString();
            $yDate = ($y->start_date ?? $y->created_at)->toDateString();

            if ($xDate !== $yDate) {
                // Descending by effective publication date.
                return strcmp($yDate, $xDate);
            }

            // Tie-breaker: greater id first (descending).
            return $y->id <=> $x->id;
        });

        return $publishable[0];
    }
}
