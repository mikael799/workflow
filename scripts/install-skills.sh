#!/bin/bash
set -euo pipefail

# Install the agent skills pipeline into the current directory.
#
# Usage:
#   ./install-skills.sh
#
# Or via curl:
#   curl -sSL https://raw.githubusercontent.com/mikael799/workflow/main/scripts/install-skills.sh | bash
#
# Set SKILLS_REPO to use a fork:
#   SKILLS_REPO=https://github.com/yourname/workflow.git curl ... | bash

REPO_URL="${SKILLS_REPO:-https://github.com/mikael799/workflow.git}"
TARGET_DIR="${1:-.}"

echo "Installing agent skills pipeline from $REPO_URL into $TARGET_DIR..."

# Clone to temp
TMPDIR=$(mktemp -d)
git clone --depth 1 "$REPO_URL" "$TMPDIR/skills"

# Skills
mkdir -p "$TARGET_DIR/.agents/skills"
cp -R "$TMPDIR/skills/.agents/skills/"* "$TARGET_DIR/.agents/skills/"

# AGENTS.md (project instructions)
cp "$TMPDIR/skills/AGENTS.md" "$TARGET_DIR/"

# .commandcode config
mkdir -p "$TARGET_DIR/.commandcode/taste"
cp "$TMPDIR/skills/.commandcode/settings.json" "$TARGET_DIR/.commandcode/"

# .github templates
cp -R "$TMPDIR/skills/.github" "$TARGET_DIR/"

# .gitignore (only if not already present)
if [ ! -f "$TARGET_DIR/.gitignore" ]; then
  cp "$TMPDIR/skills/.gitignore" "$TARGET_DIR/"
fi

rm -rf "$TMPDIR"

echo ""
echo "Done!"
echo ""
echo "Next steps:"
echo "  1. Review .commandcode/settings.json for permissions"
echo "  2. git init && git add -A && git commit"
echo "  3. gh repo create yourname/repo --private --source=. --push"
echo "  4. /ci-cd to create the test workflow"
echo "  5. /to-spec to start your first feature"
