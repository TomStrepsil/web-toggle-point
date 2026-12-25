# Contributing to this repository

First of all, thanks for taking the time to read this document and contributing to our codebase! 🎉 🍻

## Getting started

If you're working on an existing issue then awesome! Let us know by dropping a comment in the issue.

If it's a new bug fix or feature that you would like to contribute, then please raise an issue so it can be tracked (and to help out others who are experiencing the same issue / want the new thing know that it's being looked at!). Be sure to check for existing issues before raising your own!

## Working on your feature

### Branching

On this project we follow mainline development (or trunk based development), and our default branch is `main`.

Therefore you need to branch / fork from `main` and merge into `main`.

> [!NOTE]
> To contribute a pull request, [you will need to fork the repository](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request-from-a-fork) or be given [write access](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request), so get in touch to discuss the latter!

### Coding style

Generally try to match the style and conventions of the code around your changes. Ultimately we want code that is clear, concise, consistent and easy to read.

You can format the code with:

```console
npm run lint:fix
```

### Tests

Before opening a PR, please run the following command to make sure your branch will build and pass all the tests & requirements of the monorepo:

```console
npm run test:unit
npm run test:automation
npm run danger:local
```
> [!NOTE]
> N.B. The `danger:local` script requires staged changes to be committed, otherwise you will receive the message:
>
> `No git changes detected between head and main`
>
> If you'd like to check just staged commits, you can instead run `npm run danger:local:staged`

### Changelogs

The packages, examples, automation tests and the repo root each have a `docs/CHANGELOG.md`. Add an entry to the `[Unreleased]` section of each one that your change affects.

The heading ends with how much the version should increase when next released: `major`, `minor` or `patch`. Set it if there are no other entries, or raise it if your change needs a bigger increase than the changes already there:

```markdown
## [Unreleased] - minor
```

> [!NOTE]
> Don't update the `version` in any `package.json`. Versions and dates are set by [the release workflow](#releasing).

If a new version of a package will be outside of the range that another package depends on, that package also needs an entry, since it must be released too. You can check for this, and see the versions that would be released, with:

```console
npm run release:plan
```

## Opening a PR

Once you're confident your branch is ready to review, open a PR against `main` on this repo.

Please use the PR template as a guide, but if your change doesn't quite fit it, feel free to customize! 🙃

## Merging and publishing

When your feature branch / PR has been tested and has an approval, it is then ready to merge. Please contact the maintainer to action the merge.

Merging doesn't publish anything. Changes collect in the `[Unreleased]` sections until the next release.

### Releasing

1. Run the [Release workflow](https://github.com/TomStrepsil/web-toggle-point/actions/workflows/release.yaml) on `main`. This will:
    - set the versions of everything with unreleased changes, and update the ranges of packages that depend on each other
    - move the unreleased changes to a dated section of each changelog
    - commit and tag the above, using the version of the repo root
    - draft a GitHub release
2. Review the [draft release](https://github.com/TomStrepsil/web-toggle-point/releases), and publish it. This runs the [Publish workflow](https://github.com/TomStrepsil/web-toggle-point/actions/workflows/publish.yaml), which publishes any package with a version that isn't already on npm. It can be re-run if it fails part-way.

The Release workflow has two options, which can both be used from any branch:

- `dry_run` shows what would change in the job summary, without pushing or releasing
- `prerelease` makes beta versions, published with the `pre-release` tag on npm. Only a git tag is pushed, so the changes remain unreleased on the branch

#### Publishing a new package

Packages are published using [trusted publishing](https://docs.npmjs.com/trusted-publishers), so there are no npm tokens to maintain. This can only be set up for a package that already exists on npm, so the first version must be published by hand:

1. Run the Release workflow with the `prerelease` option, to tag a beta version
2. Check out the tag, and publish the package from it:

    ```console
    npm ci
    npm publish --workspace packages/features --access public --tag pre-release
    ```

3. Allow the Publish workflow to publish the package:

    ```console
    npm trust github @web-toggle-point/features --repo TomStrepsil/web-toggle-point --file publish.yaml --allow-publish
    ```

4. Release within 2 days, since npm expires a trusted publisher that hasn't been used by then

#### Protecting `main`

If `main` is protected, the Release workflow needs a GitHub App that can bypass this to push the release commit, with its details in an `APP_CLIENT_ID` variable and `APP_PRIVATE_KEY` secret.
