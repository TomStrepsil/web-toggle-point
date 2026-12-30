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
> To contribute a pull request, [you will need to fork the repository](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/creating-a-pull-request-from-a-fork).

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

Tests of types use Vitest's [`expectTypeOf`](https://vitest.dev/api/expect-typeof), alongside the other tests of the same code. They are checked by `npm run typecheck`, rather than when the tests run. `npm run check:attw` uses [Are The Types Wrong?](https://github.com/arethetypeswrong/arethetypeswrong.github.io) to check that the published types match the published code, for ES modules and CommonJS. If you add an entry point to the `features` package, add it to [`.attw.json`](../packages/features/.attw.json).

If you change anything under `.github/`, also run [arbitre](https://arbitre.jdx.dev), which checks the workflows and actions for mistakes and security problems. Install the version in [`.tool-versions`](../.tool-versions) with mise (`mise install`), pipx or the other [installation methods](https://arbitre.jdx.dev/install). The configuration is in `.github/arbitre.yaml`:

```console
arbitre --online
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
> Don't update the `version` in the `package.json` of a package. Versions and dates are set when releasing.

If a new version of a package will be outside of the range that another package depends on, that package also needs an entry, since it must be released too. The `danger:local` script checks for this.

#### Repo root, examples and automation tests

These are never released, so don't have an `[Unreleased]` section. Add a new version with today's date:

```markdown
## [0.15.0] - 2026-12-26
```

Set the same `version` in the `package.json`, then run `npm install` to update `package-lock.json`.

A breaking change is one that needs people working in this repo to do something differently, such as using a new version of Node or a renamed script. While the version is below `1.0.0`, increase the minor version for these.

#### Dependabot updates

PRs from [Dependabot](https://docs.github.com/en/code-security/dependabot) don't need changelog updates, unless they change the `dependencies`, `optionalDependencies` or `peerDependencies` of a package. Those affect people using the package, so push an entry for its `[Unreleased]` section to the PR.

## Opening a PR

Once you're confident your branch is ready to review, open a PR against `main` on this repo.

Please use the PR template as a guide, but if your change doesn't quite fit it, feel free to customize! 🙃

## Merging

When your feature branch / PR has been tested and has an approval, it is then ready to merge. Please contact the maintainer to action the merge.

Merging doesn't publish anything. Changes to packages collect in their `[Unreleased]` sections until the next release.
