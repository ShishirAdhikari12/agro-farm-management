#!/bin/sh

set -e

php artisan storage:link || true

php artisan optimize:clear

php artisan migrate --force

php artisan optimize

php artisan queue:work database \
    --queue=image-processing,default \
    --sleep=1 \
    --tries=3 \
    --timeout=120 &

php artisan serve \
    --host=0.0.0.0 \
    --port=${PORT:-10000}