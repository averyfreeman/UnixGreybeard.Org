#!/usr/bin/env bash

set -euo pipefail

quality="${WEBP_QUALITY:-70}"
roots=("public")

if [ "$#" -gt 0 ]; then
  roots=("$@")
fi

for root in "${roots[@]}"; do
  [ -d "$root" ] || continue

  while IFS= read -r -d '' input; do
    case "$(basename "$input")" in
      android-chrome-192x192.png|android-chrome-512x512.png|apple-touch-icon.png|favicon-16x16.png|favicon-32x32.png)
        continue
        ;;
    esac

    output="${input%.*}.webp"
    [ -e "$output" ] && continue

    echo "Converting $input -> $output"
    cwebp -quiet -mt -q "$quality" "$input" -o "$output"
  done < <(
    find "$root" -type f \( \
      -iname '*.png' -o \
      -iname '*.jpg' -o \
      -iname '*.jpeg' \
    \) -print0
  )
done
