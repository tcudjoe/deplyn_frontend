# Deplyn Frontend

This repository contains the Angular web application for Deplyn. It runs in the browser and will provide the user interface for the separate Deplyn API. The current frontend runs locally on its own. API integration is still pending.

## Prerequisites

- Node.js 24.15.0, the version used in GitHub Actions. Run `node --version` to check your active version.
- npm 11.8.0, the version declared in `package.json`.
- Angular CLI 22.3.x, installed with the other dependencies by `npm ci`.

## Run locally

From the repository root, run:

```bash
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200). Angular reloads the page when source files change. The current local frontend runs without a backend, a database, or environment variables.

## Configuration and tests

Check formatting, run unit tests, and build for production.

```bash
npx --no-install prettier --check "src/**/*.{ts,html,css}"
npx --no-install ng test --watch=false --coverage --coverage-reporters=lcov
npm run build -- --configuration production
```

- Angular runs unit tests with Vitest and writes the LCOV report to `coverage/Deplyn-Frontend/lcov.info`.
- The production build writes its output to `dist/`.
- CI also invokes `ng lint`. Angular ESLint and the Angular `lint` target still need to be configured.

## CI, releases, and deployment

The [CI workflow](.github/workflows/build.yml) runs on pull requests targeting `develop`. Open the pull request's **Checks** tab to see the result and logs for each step. CI scans for leaked secrets with Gitleaks, checks formatting and linting, runs tests with coverage, builds Angular, and runs the Sonar scan. A failing unit test fails the build job.

Set up a separate SonarQube Cloud project for the frontend. Check that the organization and project keys match [sonar-project.properties](sonar-project.properties). Use CI-based analysis and disable **Automatic Analysis** if it is enabled. In the frontend repository, add a token with analysis permissions as `SONAR_TOKEN` under **Settings → Secrets and variables → Actions**.

Gitleaks uses the built-in `GITHUB_TOKEN`. The workflow requests write access to post findings as PR comments. GitHub may restrict this permission and withhold repository secrets for pull requests from forks.

The Release Please and deployment workflows are disabled. The active workflow builds and checks the frontend in GitHub Actions. Deployment to the shared development environment over HTTPS will follow later.
