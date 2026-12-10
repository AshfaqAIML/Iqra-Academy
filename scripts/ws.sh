#!/usr/bin/env bash
# web-search helper: ws.sh "query" [num] — prints name / snippet / url
Q="$1"; N="${2:-10}"
z-ai function -n web_search -a "{\"query\": $(python3 -c "import json,sys;print(json.dumps(sys.argv[1]))" "$Q"), \"num\": $N}" 2>/dev/null \
| sed -n '/^\[/,$p' | python3 -c "
import json,sys
raw = sys.stdin.read()
dec = json.JSONDecoder()
data, _ = dec.raw_decode(raw)
for r in data:
    print('*', r['name'][:110])
    print(' ', r['snippet'][:280].replace(chr(10),' '))
    print(' ', r['url'])
"
