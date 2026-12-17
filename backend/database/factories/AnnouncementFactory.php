<?php

namespace Database\Factories;

use App\Models\Announcement;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Carbon;

/**
 * @extends Factory<Announcement>
 */
class AnnouncementFactory extends Factory
{
    /**
     * The model the factory corresponds to.
     *
     * @var class-string<Announcement>
     */
    protected $model = Announcement::class;

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'title' => fake()->sentence(),
            'content' => '<p>'.fake()->paragraph().'</p>',
            'icon' => null,
            'image' => null,
            'type' => fake()->randomElement(Announcement::TYPES),
            'is_active' => false,
            'start_date' => null,
            'end_date' => null,
        ];
    }

    /**
     * Indicate that the announcement is active.
     */
    public function active(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => true,
        ]);
    }

    /**
     * Indicate that the announcement is inactive.
     */
    public function inactive(): static
    {
        return $this->state(fn (array $attributes) => [
            'is_active' => false,
        ]);
    }

    /**
     * Indicate that the announcement starts in the future (tomorrow).
     */
    public function startingInFuture(): static
    {
        return $this->state(fn (array $attributes) => [
            'start_date' => Carbon::today()->addDay(),
        ]);
    }

    /**
     * Indicate that the announcement has expired (ended yesterday).
     */
    public function expired(): static
    {
        return $this->state(fn (array $attributes) => [
            'end_date' => Carbon::today()->subDay(),
        ]);
    }

    /**
     * Indicate that the announcement ends today (inclusive boundary).
     */
    public function endingToday(): static
    {
        return $this->state(fn (array $attributes) => [
            'end_date' => Carbon::today(),
        ]);
    }
}
