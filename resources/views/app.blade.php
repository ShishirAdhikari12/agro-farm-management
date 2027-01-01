<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}" @class(['dark' => ($appearance ?? 'system') == 'dark'])>
    @php($seo = $page['props']['seo'] ?? null)
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        @if ($page['props']['siteSettings']['favicon'] ?? null)
            <link rel="icon" href="{{ $page['props']['siteSettings']['favicon'] }}" data-inertia="site-favicon">
        @endif
        @if ($page['props']['siteSettings']['logo'] ?? null)
            <link rel="preload" as="image" href="{{ $page['props']['siteSettings']['logo'] }}" fetchpriority="high">
        @endif
        @if (($page['component'] ?? null) === 'public/Home' && ($page['props']['siteSettings']['hero_image'] ?? null))
            <link rel="preload" as="image" href="{{ $page['props']['siteSettings']['hero_image'] }}" fetchpriority="high">
        @endif

        {{-- Inline script to detect system dark mode preference and apply it immediately --}}
        <script>
            (function() {
                const appearance = '{{ $appearance ?? "system" }}';

                if (appearance === 'system') {
                    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

                    if (prefersDark) {
                        document.documentElement.classList.add('dark');
                    }
                }
            })();
        </script>

        {{-- Inline style to set the HTML background color based on our theme in app.css --}}
        <style>
            html {
                background-color: oklch(1 0 0);
            }

            html.dark {
                background-color: oklch(0.145 0 0);
            }
        </style>

        <link rel="apple-touch-icon" href="/apple-touch-icon.png">

        @fonts

        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx', "resources/js/pages/{$page['component']}.tsx"])
        <x-inertia::head>
            @if (is_array($seo))
                <title data-inertia="">{{ $seo['title'] }}</title>
                <meta data-inertia="description" name="description" content="{{ $seo['description'] }}">
                <meta data-inertia="keywords" name="keywords" content="{{ $seo['keywords'] }}">
                <link data-inertia="canonical" rel="canonical" href="{{ $seo['canonical_url'] }}">
                <meta data-inertia="og-title" property="og:title" content="{{ $seo['title'] }}">
                <meta data-inertia="og-description" property="og:description" content="{{ $seo['description'] }}">
                <meta data-inertia="og-type" property="og:type" content="{{ $seo['og_type'] }}">
                <meta data-inertia="og-url" property="og:url" content="{{ $seo['canonical_url'] }}">
                <meta data-inertia="og-site-name" property="og:site_name" content="{{ $page['props']['siteSettings']['farm_name'] }}">
                <meta data-inertia="og-image" property="og:image" content="{{ $seo['image_url'] }}">
                <meta data-inertia="twitter-card" name="twitter:card" content="summary_large_image">
                <meta data-inertia="twitter-title" name="twitter:title" content="{{ $seo['title'] }}">
                <meta data-inertia="twitter-description" name="twitter:description" content="{{ $seo['description'] }}">
                <meta data-inertia="twitter-image" name="twitter:image" content="{{ $seo['image_url'] }}">
                @foreach ($seo['structured_data'] as $index => $schema)
                    <script data-inertia="seo-schema-{{ $index }}" type="application/ld+json">{!! json_encode($schema, JSON_HEX_TAG | JSON_HEX_APOS | JSON_HEX_AMP | JSON_HEX_QUOT) !!}</script>
                @endforeach
            @else
                <title data-inertia="">{{ config('app.name', 'Laravel') }}</title>
            @endif
        </x-inertia::head>
    </head>
    <body class="font-sans antialiased">
        <x-inertia::app />
    </body>
</html>
