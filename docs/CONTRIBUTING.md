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

[oxlint](https://oxc.rs/docs/guide/usage/linter) and [oxfmt](https://oxc.rs/docs/guide/usage/formatter) check the code, configured by [`oxlint.config.mts`](../oxlint.config.mts) and [`.oxfmtrc.json`](../.oxfmtrc.json). To fix what can be fixed automatically, and format the code:

```console
npm run lint:fix
```

To check lint and formatting, without changing anything:

```console
npm run lint
```

### Tests

Before opening a PR, please run the following command to make sure your branch will build and pass all the tests & requirements of the monorepo:

```console
npm run lint
npm run typecheck
npm run test:unit
npm run test:automation
npm run check:attw
npm run danger:local
```
> [!NOTE]
> N.B. The `danger:local` script requires staged changes to be committed, otherwise you will receive the message:
>
> `No git changes detected between head and main`
>
> If you'd like to check just staged commits, you can instead run `npm run danger:local:staged`

Tests of types use Vitest's [`expectTypeOf`](https://vitest.dev/api/expect-typeof), alongside the other tests of the same code. They are checked by `npm run typecheck`, rather than when the tests run. `npm run check:attw` uses [Are The Types Wrong?](https://github.com/arethetypeswrong/arethetypeswrong.github.io) to check that the published types match the published code, for ES modules and CommonJS. If you add an entry point to the `features` package, add it to [`.attw.json`](../packages/features/.attw.json).

If you change anything under `.github/`, also run [jactionlint](https://jactionlint.jdx.dev), which checks the workflows and actions for mistakes and security problems. Install the version in [`.tool-versions`](../.tool-versions) with mise (`mise install`), pipx or the other [installation methods](https://jactionlint.jdx.dev/install). The configuration is in `.github/jactionlint.yaml`:

```console
jactionlint --online
```

### Documentation

[The documentation site](https://tomstrepsil.github.io/web-toggle-point/) is made from the markdown files in this repository, along with an API reference generated from the types and comments of each package by [TypeDoc](https://typedoc.org/). To view it, and see changes to markdown files as you make them:

```console
npm run docs:dev
```

Describe anything that a package exports with a [TSDoc](https://tsdoc.org/) comment. Restart the command to see changes to these.

To check for broken links, and for exports without a description:

```console
npm run docs
```

A new markdown file needs a page in [`docs/.vitepress/pages.mts`](./.vitepress/pages.mts), and a link in the sidebar in [`docs/.vitepress/config.mts`](./.vitepress/config.mts).

### Changelogs

The packages, examples, automation tests and the repo root each have a `docs/CHANGELOG.md`. Update each one that your change affects.

#### Packages

Add an entry to the `[Unreleased]` section.

The heading ends with how much the version should increase when next released: `major`, `minor` or `patch`. Set it if there are no other entries, or raise it if your change needs a bigger increase than the changes already there. It can only be lowered when removing an entry:

```markdown
## [Unreleased] - minor
```

> [!NOTE]
> Don't update the `version` in the `package.json` of a package. Versions and dates are set by [the release workflow](#releasing).

If a new version of a package will be outside of the range that another package depends on, that package also needs an entry, since it must be released too. The `danger:local` script checks for this.

#### Repo root, examples and automation tests

These are never released, so don't have an `[Unreleased]` section. Add a new version with today's date:

```markdown
## [0.15.0] - 2026-12-26
```

Set the same `version` in the `package.json`, then run `npm install` to update `package-lock.json`.

A breaking change is one that needs people working in this repo to do something differently, such as using a new version of Node or a renamed script. While the version is below `1.0.0`, increase the minor version for these.

## Opening a PR

Once you're confident your branch is ready to review, open a PR against `main` on this repo.

Please use the PR template as a guide, but if your change doesn't quite fit it, feel free to customize! 🙃

## Merging and publishing

When your feature branch / PR has been tested and has an approval, it is then ready to merge. Please contact the maintainer to action the merge.

Merging doesn't publish anything. Changes to packages collect in their `[Unreleased]` sections until the next release.

### Releasing

Run the [Release workflow](https://github.com/TomStrepsil/web-toggle-point/actions/workflows/release.yaml):

- on `main`, to release every package with unreleased changes. This will:
    - set new versions, and update the ranges with which packages depend on each other
    - move their unreleased changes to a dated section of each changelog
    - commit the above, with a tag for each package, such as `@web-toggle-point/webpack@0.10.0`
    - publish the packages to npm
    - draft a [GitHub release](https://github.com/TomStrepsil/web-toggle-point/releases) for each package, to edit and publish when ready. The notes are its changes, with links to the version on npm and in the changelog
- on any other branch, to publish beta versions with the `pre-release` tag on npm. The branch isn't changed

The `dry_run` option shows what would be released in the job summary, without pushing or publishing.

If publishing a package or drafting its GitHub release fails, re-run the failed jobs. Releases are only drafted once every package is published.

#### Publishing a new package

Packages are published using [trusted publishing](https://docs.npmjs.com/trusted-publishers), so there are no npm tokens to maintain. This can only be set up for a package that already exists on npm, so the first version must be published by hand:

1. Run the Release workflow on a branch with the `dry_run` option, to prepare beta versions
2. Check out that branch, then download the prepared versions from [the workflow run](https://github.com/TomStrepsil/web-toggle-point/actions/workflows/release.yaml) and publish the package:

    ```console
    gh run download <run id> --name packages
    npm ci
    npm publish --workspace packages/features --access public --tag pre-release
    git restore .
    ```

3. Allow the Release workflow to publish the package:

    ```console
    npm trust github @web-toggle-point/features --repo TomStrepsil/web-toggle-point --file release.yaml --allow-publish
    ```

4. Release within 2 days, since npm expires a trusted publisher that hasn't been used by then

#### Protecting `main`

If `main` is protected, the Release workflow needs a GitHub App that can bypass this to push the release commit, with its details in an `APP_CLIENT_ID` variable and `APP_PRIVATE_KEY` secret.
