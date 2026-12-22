#!/bin/bash

set -eu

# Apply the Drizzle schema (api/src/db/schema.ts) to the database, from the api container.
docker compose exec -T api npm run push
