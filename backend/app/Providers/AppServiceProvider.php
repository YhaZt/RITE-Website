<?php

namespace App\Providers;

use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Str;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        ResetPassword::createUrlUsing(function (object $notifiable, string $token) {
            $frontend = rtrim(env('FRONTEND_URL', 'http://localhost:5173'), '/');

            return $frontend.'/reset-password?token='.$token.'&email='.urlencode($notifiable->getEmailForPasswordReset());
        });

        // The public forms are unauthenticated and write to the database, so
        // they get a per-IP budget. Kept generous enough for a shared campus
        // network while still stopping scripted floods.
        RateLimiter::for('public-writes', function (Request $request) {
            return [
                Limit::perMinute(8)->by($request->ip()),
                Limit::perHour(120)->by($request->ip()),
            ];
        });

        // Login is throttled per email + IP so credential stuffing is slowed
        // without locking out everyone behind one NAT address.
        RateLimiter::for('login', function (Request $request) {
            $email = Str::lower((string) $request->input('email'));

            return [
                Limit::perMinute(6)->by($email.'|'.$request->ip()),
                Limit::perHour(30)->by($email.'|'.$request->ip()),
            ];
        });

        RateLimiter::for('password-reset', function (Request $request) {
            return [
                Limit::perMinute(4)->by($request->ip()),
                Limit::perHour(20)->by($request->ip()),
            ];
        });
    }
}
