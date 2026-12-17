<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateAnnouncementRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'title' => 'required|string|max:255',
            'content' => 'required|string',
            'type' => 'nullable|in:general,event,urgent',
            'icon' => 'nullable|string|max:255',
            // Array form so the alternation `|` inside the regex is not
            // misread as a rule separator by the pipe-delimited parser.
            'image' => ['nullable', 'string', 'max:2048', 'regex:/^(https?:\/\/.+|\/storage\/.+)$/'],
            'is_active' => 'boolean',
            'start_date' => 'nullable|date',
            'end_date' => 'nullable|date|after_or_equal:start_date',
        ];
    }

    protected function prepareForValidation(): void
    {
        if (! $this->has('type')) {
            $this->merge(['type' => 'general']);
        }
    }
}
