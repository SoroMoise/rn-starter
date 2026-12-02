#!/usr/bin/env bash
#
#   scripts/check-16kb-alignment.sh <app.aab | app.apk | directory>
#
# Play refuses a bundle targeting Android 15+ unless every 64-bit native library (arm64-v8a, x86_64)
# has its LOAD segments aligned to at least 0x4000, and a 16 KB device cannot load one that is not.
# The prebuilt libraries (React Native, Hermes, fbjni, libc++_shared) are only found on the finished
# bundle. 32-bit ABIs (armeabi-v7a, x86) are outside the rule and skipped. A directory is searched
# for lib/arm64-v8a and lib/x86_64 anywhere below it.
#
# Exit status: 0 every library is aligned, 1 at least one is not (or none was found), 2 the input or
# the tooling is unusable.

set -euo pipefail

MIN_ALIGN=$((0x4000))

usage() {
  echo "usage: $(basename "$0") <app.aab | app.apk | directory>" >&2
  exit 2
}

[ "$#" -eq 1 ] || usage
input="$1"
[ -e "$input" ] || { echo "error: $input does not exist" >&2; exit 2; }

on_github=false
[ "${GITHUB_ACTIONS:-}" = "true" ] && on_github=true

report_failure() {
  echo "FAIL $1"
  if [ "$on_github" = true ]; then
    echo "::error::$1"
  fi
}

find_readelf() {
  local candidate
  if command -v llvm-readelf > /dev/null 2>&1; then
    command -v llvm-readelf
    return 0
  fi
  for root in "${ANDROID_HOME:-}" "${ANDROID_SDK_ROOT:-}"; do
    [ -n "$root" ] || continue
    for candidate in "$root"/ndk/*/toolchains/llvm/prebuilt/*/bin/llvm-readelf; do
      if [ -x "$candidate" ]; then
        echo "$candidate"
        return 0
      fi
    done
  done
  if command -v readelf > /dev/null 2>&1; then
    command -v readelf
    return 0
  fi
  return 1
}

readelf_bin="$(find_readelf)" || {
  echo "error: neither llvm-readelf nor readelf is available. Install binutils or LLVM, or set ANDROID_HOME to an SDK that holds an NDK (it ships llvm-readelf under ndk/*/toolchains/llvm/prebuilt/*/bin)." >&2
  exit 2
}

work=""
cleanup() {
  [ -z "$work" ] || rm -rf "$work"
}
trap cleanup EXIT

if [ -d "$input" ]; then
  root="${input%/}"
else
  command -v unzip > /dev/null 2>&1 || { echo "error: unzip is required to read $input" >&2; exit 2; }
  work="$(mktemp -d)"
  if ! entries="$(unzip -Z1 "$input" 2> /dev/null)"; then
    echo "error: $input could not be read as a zip archive" >&2
    exit 2
  fi
  names=()
  while IFS= read -r entry; do
    names+=("$entry")
  done < <(printf '%s\n' "$entries" | grep -E '(^|/)lib/(arm64-v8a|x86_64)/[^/]+\.so$' || true)
  if [ "${#names[@]}" -gt 0 ]; then
    unzip -q -o "$input" -d "$work" "${names[@]}"
  fi
  root="$work"
fi

libraries="$(find "$root" -type f -name '*.so' \( -path '*/lib/arm64-v8a/*' -o -path '*/lib/x86_64/*' \) | LC_ALL=C sort)"

if [ -z "$libraries" ]; then
  report_failure "no 64-bit native library (lib/arm64-v8a, lib/x86_64) found in $input: a build for this app always holds some, so the wrong file was given or the build is broken."
  exit 1
fi

checked=0
failed=0

while IFS= read -r library; do
  shown="${library#"$root"/}"
  checked=$((checked + 1))

  if ! headers="$("$readelf_bin" -lW "$library" 2>&1)"; then
    report_failure "$shown: not a readable ELF library ($(basename "$readelf_bin") could not read its program headers)."
    failed=$((failed + 1))
    continue
  fi

  alignments="$(printf '%s\n' "$headers" | awk '$1 == "LOAD" { print $NF }')"
  if [ -z "$alignments" ]; then
    report_failure "$shown: no LOAD segment found, so it is not a loadable ELF library."
    failed=$((failed + 1))
    continue
  fi

  smallest=""
  library_ok=true
  for alignment in $alignments; do
    if ! [[ "$alignment" =~ ^0x[0-9a-fA-F]+$ ]]; then
      library_ok=false
      smallest="$alignment"
      break
    fi
    value=$((alignment))
    if [ "$value" -lt "$MIN_ALIGN" ] || [ $((value % MIN_ALIGN)) -ne 0 ]; then
      library_ok=false
    fi
    if [ -z "$smallest" ] || [ "$value" -lt "$((smallest))" ]; then
      smallest="$alignment"
    fi
  done

  if [ "$library_ok" = true ]; then
    echo "ok   $shown (LOAD align $smallest)"
  else
    report_failure "$shown: LOAD segment aligned to $smallest, under 0x4000. Relink it with -DANDROID_SUPPORT_FLEXIBLE_PAGE_SIZES=ON (CMake, NDK r27) or -Wl,-z,max-page-size=16384, or update the package that ships it."
    failed=$((failed + 1))
  fi
done <<< "$libraries"

echo
if [ "$failed" -gt 0 ]; then
  echo "$failed of $checked 64-bit native libraries are not 16 KB aligned: Play will refuse this build, and a 16 KB device cannot load them."
  exit 1
fi

echo "All $checked 64-bit native libraries are aligned to 16 KB or more."
