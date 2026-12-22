#!/bin/bash

set -eu

# Apply the pending Laravel migrations inside the api container.
docker compose exec -T api php artisan migrate --force
