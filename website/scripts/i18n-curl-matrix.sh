#!/usr/bin/env bash
# Bilingual platform curl matrix — every page × both locales (§11 QA).
# Public pages expect 200; private areas expect 307 to same-locale login.
BASE=http://127.0.0.1:3000
PASS=0; FAIL=0
check() { # path expected
  local p="$1" exp="$2" code loc
  for L in ur en; do
    read -r code loc < <(curl -s -o /dev/null --max-time 90 -w '%{http_code} %{redirect_url}' "$BASE/$L$p")
    if [ "$code" = "$exp" ]; then PASS=$((PASS+1)); printf 'OK   %-4s %-42s %s\n' "$code" "/$L$p" "${loc:+-> $loc}"
    else FAIL=$((FAIL+1)); printf 'FAIL %-4s %-42s %s (expected %s)\n' "$code" "/$L$p" "$loc" "$exp"; fi
  done
}
# public
for p in "" /about /academic-disclaimer /contact /faq /privacy /terms /resources /teachers /search /curricula /curricula/compare /subjects /subjects/ilm-us-sarf /subjects/ilm-un-nahw /programmes/three-year /programmes/five-year /programmes/seven-year /programmes/eight-year /programmes/fifteen-year /programmes/five-year/curriculum /programmes/seven-year/years/1 /programmes/eight-year/years/1 /library /library/mizan-as-sarf /library/mizan-as-sarf/chapters /read/SARF-MZ-CH01-L01 /exam/mizan-as-sarf-01 /login /register /nonexistent-xyz; do check "$p" 200; done
# private (session-gated)
for p in /dashboard /profile /notes /vocabulary /study /study/bookmarks /study/completed /study/goals /study/history /study/revision /admin /admin/curriculum /admin/lessons /admin/library /admin/reviews /admin/import /admin/editor; do check "$p" 307; done
echo "-----"
echo "PASS=$PASS FAIL=$FAIL"
