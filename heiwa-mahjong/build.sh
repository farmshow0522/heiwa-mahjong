#!/bin/bash
# 평화 리치마작 빌드 스크립트
# src/ 안의 part1.html + web_logic.js + part2.js를 합쳐 index.html 생성

set -e
cd "$(dirname "$0")"

if [ ! -d src ]; then
  echo "❌ src/ 폴더를 찾을 수 없습니다."
  exit 1
fi

# 조립
cat src/part1.html src/web_logic.js src/part2.js > index.html
echo "</script>" >> index.html
echo "</body>"    >> index.html
echo "</html>"    >> index.html

SIZE=$(wc -c < index.html)
SIZE_KB=$((SIZE / 1024))
echo "✅ Built index.html (${SIZE_KB} KB)"
