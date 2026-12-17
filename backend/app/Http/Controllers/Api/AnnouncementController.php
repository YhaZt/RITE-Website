<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreAnnouncementRequest;
use App\Http\Requests\UpdateAnnouncementRequest;
use App\Models\Announcement;

class AnnouncementController extends Controller
{
    public function index()
    {
        return response()->json(Announcement::latest()->get());
    }

    public function store(StoreAnnouncementRequest $request)
    {
        $item = Announcement::create($request->validated());

        return response()->json(['message' => 'Announcement created successfully', 'data' => $item], 201);
    }

    public function show(string $id)
    {
        $item = Announcement::findOrFail($id);

        return response()->json($item);
    }

    public function update(UpdateAnnouncementRequest $request, string $id)
    {
        $item = Announcement::findOrFail($id);
        $item->update($request->validated());

        return response()->json(['message' => 'Announcement updated successfully', 'data' => $item]);
    }

    public function destroy(string $id)
    {
        $item = Announcement::findOrFail($id);
        $item->delete();

        return response()->json(['message' => 'Announcement deleted successfully']);
    }

    public function active()
    {
        $a = Announcement::publishable()->recent()->first();

        if (! $a) {
            // response()->json(null) serializes to "{}"; emit a literal JSON null body.
            return response()->json()->setContent('null');
        }

        return response()->json([
            'title' => $a->title,
            'content' => $a->content,
            'icon' => $a->icon,
            'image' => $a->image,
            'type' => $a->type,
            'start_date' => optional($a->start_date)->toDateString(),
            'end_date' => optional($a->end_date)->toDateString(),
            'display_date' => optional($a->start_date ?? $a->created_at)->toDateString(),
        ]);
    }
}
