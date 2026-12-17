<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Carbon;

class Announcement extends Model
{
    use HasFactory;

    public const TYPES = ['general', 'event', 'urgent'];

    protected $fillable = [
        'title',
        'content',
        'icon',
        'image',
        'type',
        'is_active',
        'start_date',
        'end_date',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'start_date' => 'date',
        'end_date' => 'date',
    ];

    /**
     * Scope to announcements eligible to be shown publicly today.
     *
     * Active, started on/before today (or no start date), and not yet
     * ended before today (or no end date). Calendar-date granularity in
     * the application timezone, with an inclusive end date.
     */
    public function scopePublishable($query)
    {
        $today = Carbon::today();

        return $query->where('is_active', true)
            ->where(fn ($q) => $q->whereNull('start_date')->orWhereDate('start_date', '<=', $today))
            ->where(fn ($q) => $q->whereNull('end_date')->orWhereDate('end_date', '>=', $today));
    }

    /**
     * Scope ordering by effective date (start_date, falling back to the
     * creation date) descending, then by id descending as a tie-breaker.
     */
    public function scopeRecent($query)
    {
        // DATE(start_date) normalizes the stored value (which the `date` cast
        // persists as "Y-m-d 00:00:00") to a calendar date so it collates
        // identically to the DATE(created_at) fallback. Without it, an explicit
        // start_date would sort after a null-start fallback on the same day and
        // defeat the greater-id tie-breaker (design Property 1).
        return $query->orderByRaw('COALESCE(DATE(start_date), DATE(created_at)) DESC')
            ->orderByDesc('id');
    }
}
