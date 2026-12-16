#!/usr/bin/env bash
# Run from the airlab repo root after copying the kit files there.
set -e
if [ ! -d .git ]; then echo "Run this inside the airlab repo root."; exit 1; fi
mkdir -p notes
for f in CLAUDE.md AGENTS.md CONTEXT.md PROMPTS.md SETUP.md setup.sh setup.ps1 notes/; do
  grep -qxF "$f" .git/info/exclude 2>/dev/null || echo "$f" >> .git/info/exclude
done
echo "Local excludes set. git status should list none of the kit files:"
git status --short
