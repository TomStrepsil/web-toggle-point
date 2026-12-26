TAG=$([ "$PRE_RELEASE" == "true" ] && echo "--tag=pre-release ")
npm publish --access public $TAG--dry-run=$DRY_RUN --workspace=$WORKSPACE 2> publish_stderr_digest.log
