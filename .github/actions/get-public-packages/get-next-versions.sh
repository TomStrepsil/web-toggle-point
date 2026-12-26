for LOCATION in $(jq --raw-output '.[].location' <<< "$DETAILS"); do
  VERSION=$(get-next-version.sh "$LOCATION") || exit 1
  DETAILS=$(
    jq --compact-output --arg location "$LOCATION" --arg version "$VERSION" '
      map(if .location == $location then .version = $version else . end)
    ' <<< "$DETAILS")
done
echo "$DETAILS"
