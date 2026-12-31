<?php

namespace App\Services;

use App\Models\Communication;
use Illuminate\Database\Eloquent\Model;

class StoreCommunication
{
    /**
     * @param  array{name: string, phone: string, email?: ?string, subject?: ?string, message: string}  $attributes
     */
    public function store(array $attributes, ?Model $source = null): Communication
    {
        unset($attributes['source_type'], $attributes['source_id'], $attributes['status'], $attributes['replied_via']);

        $communication = new Communication([
            ...$attributes,
            'status' => Communication::STATUS_NEW,
            'replied_via' => Communication::REPLIED_NONE,
        ]);

        if ($source === null) {
            $communication->source_type = Communication::SOURCE_CONTACT;
        } else {
            $communication->source()->associate($source);
        }

        $communication->save();

        return $communication;
    }
}
