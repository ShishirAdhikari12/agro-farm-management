<?php

return [
    'accounts' => [
        'admin' => [
            'name' => 'Sample Admin',
            'email' => env('ROLE_ADMIN_EMAIL', 'admin@sirjanshil.com'),
            'password' => env('ROLE_ADMIN_PASSWORD'),
        ],
        'staff' => [
            'name' => 'Sample Staff',
            'email' => env('ROLE_STAFF_EMAIL', 'staff@sirjanshil.com'),
            'password' => env('ROLE_STAFF_PASSWORD'),
        ],
        'editor' => [
            'name' => 'Sample Editor',
            'email' => env('ROLE_EDITOR_EMAIL', 'editor@sirjanshil.com'),
            'password' => env('ROLE_EDITOR_PASSWORD'),
        ],
    ],
];
