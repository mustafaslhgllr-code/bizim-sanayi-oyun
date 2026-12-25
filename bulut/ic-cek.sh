#!/bin/sh
# ic-cek.js'i en çok 3'ü aynı anda çalışacak şekilde sıraya sokar (yazılımla 3D çizim işlemciyi doldurur)
cd "$(dirname "$0")/.." || exit 1; export NODE_PATH="$(npm root -g)"; i=0
while :; do for s in 1 2 3; do exec 9>"/tmp/ic-cek.$s"; if flock -n 9; then timeout 100 node bulut/ic-cek.js "$@"; exit $?; fi; done; i=$((i+1)); [ $i -gt 180 ] && { echo "sıra gelmedi"; exit 1; }; sleep 1; done
