#!/usr/bin/env bash
# Makes the given APK the one behind the landing page's "Download Android app" link.
# The file is swapped in place, so the link keeps working throughout.
set -euo pipefail
apk="$1"
note="$2"
gh release view android-latest >/dev/null 2>&1 ||
  gh release create android-latest --title "MyRoots: latest Android build" --notes "" --latest=false
gh release upload android-latest "$apk" --clobber
gh release edit android-latest --title "MyRoots: latest Android build" \
  --notes "The build that the download link gives people. $note"
