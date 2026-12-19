#!/bin/sh
# Rebuild the feature docs from the Markdown source and push if anything changed.
set -e
cd "$(dirname "$0")"
node build.js "$@"
cd ../..
git add docs/features
if git diff --cached --quiet; then echo "No changes."; exit 0; fi
git commit -qm "Update feature docs from docs/features Markdown

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
git push -q origin main
git log --oneline -1
