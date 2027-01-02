<?php

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;

class EnsureDemoIsReadOnly
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user instanceof User
            && $user->isDemo()
            && ! $request->routeIs('logout')
            && ! in_array($request->method(), ['GET', 'HEAD', 'OPTIONS'], true)) {
            $message = 'Demo accounts are read-only. You cannot upload images, save changes, or delete your account.';

            if ($request->expectsJson()) {
                return response()->json(['message' => $message], Response::HTTP_FORBIDDEN);
            }

            Inertia::flash('toast', [
                'type' => 'warning',
                'message' => $message,
            ]);

            return redirect()->back(Response::HTTP_SEE_OTHER);
        }

        return $next($request);
    }
}
