export RELEASED=$(
  jq --raw-output --arg date "$(date +%Y-%m-%d)" '
    .[] |
    (.location | ltrimstr("./") | rtrimstr("package.json")) as $directory |
    (.version | gsub("\\."; "")) as $version |
    "- [\(.name) \(.version)](../\($directory)docs/CHANGELOG.md#\($version)---\($date))"
  ' <<< "$PACKAGES"
)

awk '
  /^## \[Unreleased\]/ && !found_unreleased {
    found_unreleased = 1
    print (/ - /) ? $0 : $0 " - patch"
    print ""
    print "### Released"
    print ""
    print ENVIRON["RELEASED"]
    next
  }

  { print }
' docs/CHANGELOG.md > docs/CHANGELOG.md.tmp && mv docs/CHANGELOG.md.tmp docs/CHANGELOG.md
