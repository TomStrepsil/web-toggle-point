DIRECTORY=$(dirname "${LOCATION#./}")/docs
SECTION=$(awk -v heading="## [$VERSION]" '/^## \[/ { found = index($0, heading) == 1 } found' "$DIRECTORY/CHANGELOG.md")

if [ -z "$SECTION" ]; then
  echo "No section for $VERSION found in $DIRECTORY/CHANGELOG.md" >&2
  exit 1
fi

DIRECTORY_URL="https://github.com/$GITHUB_REPOSITORY/blob/$NAME@$VERSION/$DIRECTORY"
CHANGELOG_URL="$DIRECTORY_URL/CHANGELOG.md"
ANCHOR=$(head -n 1 <<< "$SECTION" | sed 's/^## //; s/[].[]//g; s/ /-/g')

echo "[View on npm](https://www.npmjs.com/package/$NAME/v/$VERSION) | [View in changelog]($CHANGELOG_URL#$ANCHOR)"
tail -n +2 <<< "$SECTION" | sed "s|](#|]($CHANGELOG_URL#|g; s|](\.|]($DIRECTORY_URL/.|g"
