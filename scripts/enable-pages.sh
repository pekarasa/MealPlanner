#!/usr/bin/env bash
# Sets the GitHub Pages source of the repository to "GitHub Actions".
# Requires the GitHub CLI (gh) logged in as a user with admin rights on the repository.
# Usage: scripts/enable-pages.sh [owner/repo]
set -euo pipefail

REPO="${1:-pekarasa/MealPlanner}"

if ! command -v gh >/dev/null 2>&1; then
  echo "The GitHub CLI (gh) is required: https://cli.github.com/" >&2
  exit 1
fi

if gh api "repos/${REPO}/pages" >/dev/null 2>&1; then
  gh api -X PUT "repos/${REPO}/pages" -f build_type=workflow
else
  gh api -X POST "repos/${REPO}/pages" -f build_type=workflow
fi

gh api "repos/${REPO}/pages" --jq '"Pages source: \(.build_type), url: \(.html_url)"'
