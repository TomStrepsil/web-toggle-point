PACKAGES=$(jq --raw-output '.workspaces[] | select(startswith("packages/")) + "/package.json"' package.json)
VERSIONS=$(jq '{ (.name): .version }' $PACKAGES | jq --slurp 'add')

for PACKAGE in $PACKAGES; do
  jq --argjson versions "$VERSIONS" '
    def compatibility: split(".") | if .[0] != "0" then .[:1] elif .[1] != "0" then .[:2] else . end;
    def is_outside($version):
      ($version | contains("-")) or
      (ltrimstr("^") | compatibility) != ($version | compatibility);
    (.dependencies, .peerDependencies | select(.)) |= with_entries(
      $versions[.key] as $version |
      if $version and (.value | is_outside($version))
      then .value = "^" + $version
      else .
      end
    )
  ' "$PACKAGE" > "$PACKAGE.tmp" && mv "$PACKAGE.tmp" "$PACKAGE"
done
