# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.6] - 2026-12-23

### Changed

- updated [Playwright](https://playwright.dev/) to 1.66

### Added

- a config for merging reports recorded on different operating systems
- tag tests with the `CI_ENVIRONMENT_NAME` environment variable, when set, to identify the example and operating system of each test in the merged report

## [0.1.5] - 2025-11-14

### Changed

- update [`@playwright/test`](https://github.com/microsoft/playwright/tree/main/packages/playwright-test) to 1.56.0

## [0.1.4] - 2025-09-29

### Fixed

- removed `keywords` from `package.json`, since serving no purpose in a private package

## [0.1.3] - 2025-08-21

### Changed

- move to import type for `ReporterDescription`

## [0.1.2] - 2024-12-18

### Fixed

- install dependencies properly, and include missing `path-exists-cli` dependency in `package.json`

## [0.1.1] - 2024-12-09

### Changed

- ensured `test:express` builds the express server, since that's no longer part of the playwright `webServer` setup, due to the need to run multiple servers on different ports (so can't build each in parallel)

## [0.1.0] - 2024-11-27

### Added

- Initial project with scripts to trigger `next`, `serve` and `express` examples.
