#!/bin/bash

set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost}"
ES_URL="${ES_URL:-http://localhost:9200}"

body=$(mktemp)
cookies=$(mktemp)
trap 'rm -f "$body" "$cookies"' EXIT

fail() { echo "FAIL: $*" >&2; exit 1; }
pass() { echo "  ok  $*"; }

# Send a request with the Origin header a browser adds by itself: Better Auth refuses the
# others. The status code goes to stdout, the body and the cookies to their files.
request() {
  curl -s -o "$body" -w '%{http_code}' -b "$cookies" -c "$cookies" -H "Origin: ${BASE_URL}" "$@" || true
}

# Check the status code of a request: expect STATUS METHOD PATH [curl options].
expect() {
  local expected=$1 method=$2 path=$3 code
  shift 3
  code=$(request -X "$method" "${BASE_URL}${path}" "$@")
  [ "$code" = "$expected" ] || fail "$method $path returned $code instead of $expected: $(cat "$body")"
  pass "$method $path returned $code"
}

echo "Smoke test against ${BASE_URL}"

# The containers need a moment after `up`; give them 2 minutes before giving up.
for _ in $(seq 1 60); do
  [ "$(request "${BASE_URL}/api/health")" = "200" ] && break
  sleep 2
done
expect 200 GET /api/health

email="smoke-$(date +%s)@example.com"
password="Smoke-Test-${RANDOM}${RANDOM}"
credentials="\"email\":\"$email\",\"password\":\"$password\""

expect 401 GET /api/users/me
expect 200 POST /api/auth/sign-up/email --json "{\"name\":\"Smoke Test\",$credentials}"
expect 200 GET /api/users/me
grep -q "$email" "$body" || fail "GET /api/users/me did not return the new user: $(cat "$body")"
expect 200 POST /api/auth/sign-out
expect 401 GET /api/users/me
expect 200 POST /api/auth/sign-in/email --json "{$credentials}"
expect 200 GET /api/users/me

expect 200 GET /reference/
expect 200 GET /

# Elasticsearch takes a while to show the first logs. In production it is an external service.
if [ "${SKIP_ES:-0}" = "1" ]; then
  echo "  skip  logs in Elasticsearch (SKIP_ES=1)"
else
  for _ in $(seq 1 30); do
    count=$(curl -s "${ES_URL}/api-logs/_count" | sed -n 's/.*"count":\([0-9]*\).*/\1/p' || true)
    [ "${count:-0}" -gt 0 ] && break
    sleep 4
  done
  [ "${count:-0}" -gt 0 ] || fail "no logs in Elasticsearch"
  pass "$count logs in Elasticsearch"
fi

echo "Smoke test passed."
