#!/usr/bin/env bash
set -euo pipefail

ARGUMENTS=(--access public)
if [ "$IS_PRE_RELEASE" == "true" ]; then
  ARGUMENTS+=(--tag pre-release)
fi

PACKAGES=$(
  npm query ".workspace:not(:private)" |
  jq --raw-output '.[] | .name + "@" + .version'
)

echo "## 📤 Packages" >> "$GITHUB_STEP_SUMMARY"

for PACKAGE in $PACKAGES; do
  if [ -n "$(npm view "$PACKAGE" version --silent || true)" ]; then
    echo "- 👥 \`$PACKAGE\` was already published" >> "$GITHUB_STEP_SUMMARY"
    continue
  fi
  npm publish "${ARGUMENTS[@]}" --workspace "${PACKAGE%@*}"
  echo "- 📦 published \`$PACKAGE\`" >> "$GITHUB_STEP_SUMMARY"
done
