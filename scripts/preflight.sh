#!/usr/bin/env bash
# Validates the engineering environment before building.
# Run at the start of every agent run — catches the most common failure modes.
set -euo pipefail

REPO="Agilish-organization/joygather"
ERRORS=0

check() {
  local desc="$1"; shift
  if "$@" &>/dev/null; then
    echo "  OK  $desc"
  else
    echo "FAIL  $desc"
    ERRORS=$((ERRORS+1))
  fi
}

echo "=== Joygather preflight ==="

# 1. GitHub token
check "GITHUB_TOKEN set" test -n "${GITHUB_TOKEN:-}"

# 2. Git remote wired
if ! git remote get-url origin &>/dev/null; then
  echo "WARN  No remote — wiring now"
  git remote add origin "https://x-access-token:${GITHUB_TOKEN}@github.com/${REPO}.git"
fi
check "git remote origin" git remote get-url origin

# 3. Can reach GitHub
check "GitHub reachable" git ls-remote origin HEAD

# 4. Working directory is clean enough to push
check "Not on detached HEAD" git symbolic-ref HEAD

echo "==="
if [ "$ERRORS" -gt 0 ]; then
  echo "Preflight FAILED ($ERRORS checks). Fix above before building."
  exit 1
fi
echo "Preflight passed — safe to build."
