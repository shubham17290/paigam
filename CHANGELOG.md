# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Changed

- README rewritten from a project-report format into a professional project
  README (overview, features, architecture, API reference, deployment);
  fixed the duplicated deployment/environment section and documented the
  actual Vercel deployment.
- `package.json` metadata: author name and keywords completed.

### Added

- `.editorconfig` and `.github/CODEOWNERS`.
- `.env.example` now documents `TEST_MONGO_URI` alongside `PORT`/`MONGO_URI`.

## [1.0.0] - 2026-12-17

### Added

- Full WhatsApp-style chat CRUD app (view, create, edit, delete, like).
- Server-rendered EJS UI **and** a JSON API from the same routes.
- Relative time display, search, delete confirmation, and empty states.
- Live character counter and server-side validation (required + 1000-char limit).
- Consistent JSON / 404 error responses and a styled 404 page.
- Security headers via Helmet with a custom Content-Security-Policy.
- Request logging with Morgan (silenced under tests).
- Dark/light theming and a fully responsive layout.
- Sample-data seeding (`npm run seed`).
- **17 automated API tests** covering every route and error path.
- CI workflow running the test suite against a MongoDB service container.
- Repository documentation: `LICENSE`, `CONTRIBUTING.md`, `SECURITY.md`,
  `CODE_OF_CONDUCT.md`, issue/PR templates, and Dependabot config.

[1.0.0]: https://github.com/shubham17290/paigam/releases/tag/v1.0.0
