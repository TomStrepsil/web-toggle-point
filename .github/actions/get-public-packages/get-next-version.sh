LOCATION=$1
VERSION=$(jq --raw-output '.version' "$LOCATION")
UNRELEASED=$(awk '/^## \[/ && found++ { exit } found' "$(dirname "$LOCATION")/docs/CHANGELOG.md")
HEADING=$(head -n 1 <<< "$UNRELEASED")
ENTRIES=$(tail -n +2 <<< "$UNRELEASED" | tr -d '[:space:]')

if [[ "$HEADING" != "## [Unreleased]"* || -z "$ENTRIES" ]]; then
  echo "$VERSION"
  exit
fi

IFS=. read -r MAJOR MINOR PATCH <<< "$VERSION"
case "$HEADING" in
  "## [Unreleased] - major") echo "$((MAJOR + 1)).0.0" ;;
  "## [Unreleased] - minor") echo "$MAJOR.$((MINOR + 1)).0" ;;
  "## [Unreleased] - patch") echo "$MAJOR.$MINOR.$((PATCH + 1))" ;;
  *)
    echo "The changelog for $LOCATION has unreleased entries, so its \"## [Unreleased]\" heading must end with \" - major\", \" - minor\" or \" - patch\"" >&2
    exit 1
    ;;
esac
