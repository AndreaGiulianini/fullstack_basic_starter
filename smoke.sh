#!/bin/bash

set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost}"
ES_URL="${ES_URL:-http://localhost:9200}"

body=$(mktemp)
cookies=$(mktemp)
trap 'rm -f "$body" "$cookies"' EXIT

fail() { echo "FAIL: $*" >&2; exit 1; }
pass() { echo "  ok  $*"; }

# Send a request with the headers a browser adds by itself: Sanctum reads them to recognise
# the frontend. The status code goes to stdout, the body and the cookies to their files.
request() {
  curl -s -o "$body" -w '%{http_code}' -b "$cookies" -c "$cookies" \
    -H "Origin: ${BASE_URL}" -H 'Sec-Fetch-Site: same-origin' \
    -H 'Accept: application/json' -H 'Content-Type: application/json' "$@" || true
}

# Check the status code of a request: expect STATUS METHOD PATH [curl options].
expect() {
  local expected=$1 method=$2 path=$3 code
  shift 3
  code=$(request -X "$method" "${BASE_URL}${path}" "$@")
  [ "$code" = "$expected" ] || fail "$method $path returned $code instead of $expected: $(cat "$body")"
  pass "$method $path returned $code"
}

# Count the logs that the API has sent to Elasticsearch.
count_logs() {
  curl -s "${ES_URL}/api-logs/_count" | sed -n 's/.*"count":\([0-9]*\).*/\1/p' || true
}

echo "Smoke test against ${BASE_URL}"

# The containers need a moment after `up`; give them 2 minutes before giving up. /reference tells
# when Traefik reaches the API: before that, /api goes through the frontend, which forwards it.
for _ in $(seq 1 60); do
  case "$(request "${BASE_URL}/reference")" in 200|403) break ;; esac
  sleep 2
done
expect 200 GET /api/up

# The logs sent before this test do not count.
[ "${SKIP_ES:-0}" = "1" ] || logs_before=$(count_logs)

email="smoke-$(date +%s)@example.com"
password="Smoke-Test-${RANDOM}${RANDOM}"
credentials="\"email\":\"$email\",\"password\":\"$password\""

expect 401 GET /api/user
expect 201 POST /api/register -d "{\"name\":\"Smoke Test\",$credentials,\"password_confirmation\":\"$password\"}"
expect 200 GET /api/user
grep -q "$email" "$body" || fail "GET /api/user did not return the registered user: $(cat "$body")"
expect 204 POST /api/logout
expect 401 GET /api/user
expect 200 POST /api/login -d "{$credentials}"
expect 200 GET /api/user

expect 200 GET /
# The frontend asks the API for the user of the cookie, and writes the page on the server
expect 200 GET /profile
grep -q "$email" "$body" || fail "GET /profile did not show the new user"

# A deployment may keep the API docs for itself.
if [ "${SKIP_DOCS:-0}" = "1" ]; then
  echo "  skip  API docs (SKIP_DOCS=1)"
else
  expect 200 GET /reference
fi

# Elasticsearch takes a while to show the new logs. In production it is an external service.
if [ "${SKIP_ES:-0}" = "1" ]; then
  echo "  skip  logs in Elasticsearch (SKIP_ES=1)"
else
  for _ in $(seq 1 30); do
    logs=$(count_logs)
    [ "${logs:-0}" -gt "${logs_before:-0}" ] && break
    sleep 4
  done
  [ "${logs:-0}" -gt "${logs_before:-0}" ] || fail "no new logs in Elasticsearch"
  pass "$((logs - ${logs_before:-0})) new logs in Elasticsearch"
fi

echo "Smoke test passed."
