#!/usr/bin/env bash
# Smoke tests of the API image (CI job "docker"): runs against `docker compose up`, converts small
# generated fixtures through every native codec and checks the output's magic bytes.
#   docker/smoke-test.sh [api-url]
set -euo pipefail

API="${1:-http://localhost:4000}"
COMPOSE=(docker compose -f "$(dirname "$0")/docker-compose.yml")
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
API_FIXTURES="$ROOT/apps/api/test/fixtures"
WEB_FIXTURES="$ROOT/apps/web/e2e/fixtures"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
FAILED=0

pass() { printf '  \033[32mok\033[0m   %s\n' "$*"; }
fail() { printf '  \033[31mFAIL\033[0m %s\n' "$*"; FAILED=1; }

echo "Waiting for $API/v1/health"
for _ in $(seq 1 60); do
  curl -fsS "$API/v1/health" > /dev/null 2>&1 && break
  sleep 2
done
curl -fsS "$API/v1/health"; echo

echo "Capabilities"
FORMATS="$(curl -fsS "$API/v1/formats")"
for check in 'heic read true' 'heic write false' 'jxl read true' 'jxl write true' \
  'pdf read true' 'raw read true' 'psd read true' 'ico write true' 'gif write true' \
  'svg read false'; do
  set -- $check
  value="$(echo "$FORMATS" | jq -r --arg id "$1" --arg key "$2" '.formats[] | select(.id == $id) | .[$key]')"
  if [ "$value" = "$3" ]; then pass "$1 $2 = $3"; else fail "$1 $2 = $value (expected $3)"; fi
done

# convert <file> <to> <expected hex prefix> [offset]
convert() {
  local file="$1" to="$2" magic="$3" offset="${4:-0}" name
  name="$(basename "$file") -> $to"
  local res job_id status url out="$WORK/out"
  res="$(curl -sS -F "to=$to" -F "file=@$file" "$API/v1/convert")"
  job_id="$(echo "$res" | jq -r '.jobId // empty')"
  if [ -z "$job_id" ]; then fail "$name: $res"; return; fi
  # Server-sent events: one request that ends when the job does (no polling loop).
  res="$(curl -fsSN --max-time 90 "$API/v1/jobs/$job_id/events" | sed -n 's/^data: //p' | tail -n 1)"
  status="$(echo "$res" | jq -r '.status // empty')"
  if [ "$status" != done ]; then fail "$name: $res"; return; fi
  url="$(echo "$res" | jq -r '.result.url // empty')"
  if [ -z "$url" ]; then fail "$name: done without a download URL: $res"; return; fi
  curl -fsS -o "$out" "$API$url"
  local got
  got="$(dd if="$out" bs=1 skip="$offset" count=$(( ${#magic} / 2 )) 2>/dev/null | od -An -tx1 | tr -d ' \n')"
  if [ "$got" = "$magic" ]; then
    pass "$name ($(wc -c < "$out" | tr -d ' ') bytes, $(echo "$res" | jq -r '"\(.result.width)x\(.result.height)"'))"
  else
    fail "$name: output starts with $got, expected $magic"
  fi
  curl -fsS -o /dev/null -X DELETE "$API/v1/jobs/$job_id"
}

JPEG=ffd8ff
PNG=89504e47
echo "Conversions"
convert "$API_FIXTURES/sunset.dng" jpg $JPEG          # RAW (LibRaw)
convert "$API_FIXTURES/sunset.psd" png $PNG           # PSD (ImageMagick)
convert "$API_FIXTURES/sunset.pdf" jpg $JPEG          # PDF (PDFium)
convert "$WEB_FIXTURES/sunset.heic" jpg $JPEG         # HEIC (libheif + libde265)
convert "$WEB_FIXTURES/sunset.jxl" png $PNG           # JPEG XL decode
convert "$API_FIXTURES/sunset.jpg" jxl ff0a           # JPEG XL encode
convert "$API_FIXTURES/sunset.tga" webp 52494646      # TGA
convert "$API_FIXTURES/sunset.bmp" avif 66747970 4    # BMP -> AVIF (ftyp)
convert "$API_FIXTURES/sunset.ico" png $PNG           # ICO
convert "$API_FIXTURES/sunset.jpg" ico 00000100       # ICO output (ImageMagick)
convert "$API_FIXTURES/sunset.jpg" bmp 424d           # BMP output
convert "$API_FIXTURES/sunset.jpg" gif 474946         # GIF output (ImageMagick quantizer)
convert "$WEB_FIXTURES/two-pages.tif" png $PNG        # TIFF

echo "Limits"
limit="$(curl -fsS -D - -o /dev/null "$API/v1/formats" | tr -d '\r' | awk -F': ' 'tolower($1) == "x-ratelimit-limit" { print $2 }')"
if [ -n "$limit" ]; then
  pass "rate limiter active (x-ratelimit-limit: $limit; 429 itself is covered by the API tests)"
else
  fail "no x-ratelimit-limit header"
fi

echo "Refusals"
code="$(curl -s -o "$WORK/heic.json" -w '%{http_code}' -F to=heic -F "file=@$API_FIXTURES/sunset.jpg" "$API/v1/convert")"
if [ "$code" = 422 ] && jq -e '.error.code == "UNSUPPORTED_OUTPUT"' "$WORK/heic.json" > /dev/null; then
  pass "HEIC output refused (no HEVC encoder)"
else
  fail "HEIC output: HTTP $code $(cat "$WORK/heic.json")"
fi

echo "Codec versions"
vips="$("${COMPOSE[@]}" exec -T api node -e "process.stdout.write(require('sharp').versions.vips)")"
if [ "$vips" = 8.18.8 ]; then pass "sharp uses the compiled libvips $vips"; else fail "libvips $vips (expected 8.18.8)"; fi

echo "Container hardening"
uid="$("${COMPOSE[@]}" exec -T api id -u)"
if [ "$uid" != 0 ]; then pass "runs as uid $uid"; else fail "runs as root"; fi
if "${COMPOSE[@]}" exec -T api sh -c 'touch /app/x' 2> /dev/null; then
  fail "application folder is writable"
else
  pass "read-only filesystem"
fi
if "${COMPOSE[@]}" exec -T api magick -size 1x1 xc:red png:/tmp/x.png 2> /dev/null; then
  fail "ImageMagick policy allows the XC coder"
else
  pass "ImageMagick policy refuses coders outside the allow-list"
fi
if "${COMPOSE[@]}" exec -T api sh -c 'printf "push graphic-context\nviewbox 0 0 1 1\npop graphic-context\n" > /tmp/a.mvg && magick mvg:/tmp/a.mvg png:/tmp/a.png' 2> /dev/null; then
  fail "ImageMagick policy allows MVG"
else
  pass "ImageMagick policy refuses MVG"
fi
if "${COMPOSE[@]}" logs api 2>&1 | grep -qE 'remoteAddress|/files/ey'; then
  fail "logs contain IPs or download tokens"
else
  pass "logs contain no IPs or download tokens"
fi

if [ "$FAILED" != 0 ]; then
  echo "Smoke tests failed"
  exit 1
fi
echo "All smoke tests passed"
