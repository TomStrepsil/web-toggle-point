for CHANGELOG in $(git ls-files 'packages/*/docs/CHANGELOG.md'); do
  LOCATION=${CHANGELOG%docs/CHANGELOG.md}package.json
  NEXT_VERSION=$(get-next-version.sh "$LOCATION") || exit 1
  if [ "$NEXT_VERSION" == "$(jq --raw-output '.version' "$LOCATION")" ]; then
    continue
  fi

  jq --arg version "$NEXT_VERSION" '.version = $version' "$LOCATION" > "$LOCATION.tmp" && mv "$LOCATION.tmp" "$LOCATION"

  awk -v version="$NEXT_VERSION" -v date="$(date +%Y-%m-%d)" '
    BEGIN { found_unreleased = 0; seen_content = 0 }

    /^## \[Unreleased\]/ && !found_unreleased {
      found_unreleased = 1
      print "## [Unreleased]"
      print ""
      print "## [" version "] - " date
      print ""
      next
    }

    found_unreleased && /^$/ && !seen_content {
      next
    }

    found_unreleased && /./ {
      seen_content = 1
    }

    { print }
  ' "$CHANGELOG" > "$CHANGELOG.tmp" && mv "$CHANGELOG.tmp" "$CHANGELOG"
done
