#!/bin/sh
set -e

php artisan config:clear
php artisan migrate --force

# Isi data awal hanya jika diminta (set SEED_DATABASE=true pada deploy pertama)
if [ "$SEED_DATABASE" = "true" ]; then
    php artisan db:seed --force
fi

exec php artisan serve --host=0.0.0.0 --port="${PORT:-10000}"