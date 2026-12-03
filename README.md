Reachability-aware autonomous dependency remediation. CLI + GitHub Action that scans your dependency tree, finds vulnerabilities actually exploitable from your own code, and generates fix PRs — version bumps + breaking-change code migrations + tests + changelog.

npm version 
License: MIT

The Problem

Tools like Dependabot, Snyk, yarn audit, and npm audit only alert you to vulnerable dependencies. They tell you that a package is vulnerable — but they don't tell you whether the vulnerability is actually reachable from your own code, and they don't fix it for you. You still must triage, research, write migration code, write tests, and open a PR by hand.

Most flagged vulnerabilities are unreachable — the vulnerable package isn't imported anywhere in your source. Fixing them is wasted effort.

The Solution: depmend

depmend closes that gap:

1. Scans your full dependency tree (package.json + package-lock.json)
2. Analyzes reachability — static import/call-graph analysis determines whether each vulnerability is actually exploitable from your source code
3. Prioritizes only real, reachable risk — filters out the noise
4. Generates a fix PR — version bump + breaking-change code migration + tests + changelog, ready for you to review and merge

Why depmend
	Dependabot / Snyk / npm audit	depmend
Detects vulnerable deps	✅	✅
Reachability analysis	❌	✅
Auto-generates fix PRs	❌	✅
Code migrations for breaking changes	❌	✅
Generates tests for each fix	❌	✅
Human reviews before merge	✅	✅

Installation

# CLI (global)

> **Install note (2026-12-03):** this project is not yet published to npm/PyPI. Source version is 0.1.0. Install directly from GitHub until the first registry release.
npm install -g github:zkzWilliamzhou/depmend

# Or use npx
npx depmend scan

Usage

CLI

# Scan a project for reachable vulnerabilities
depmend scan /path/to/project

# Generate a fix plan summary (no PR created)
depmend remediate /path/to/project

# Print a JSON report
depmend report /path/to/project

GitHub Action

Add .github/workflows/depmend.yml:

name: depmend
on:
  schedule:
    - cron: '0 0 * * *'  # daily
  push:
    branches: [main]

jobs:
  depmend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: ./
        with:
          github-token: ${{ secrets.GITHUB_TOKEN }}
          create-pr: true

When reachable vulnerabilities are found, depmend opens a pull request with:
- package.json version bumps
- Breaking-change code migration files
- Generated test files
- A changelog entry

Review the PR, adjust target versions if needed, and merge.

How It Works

scan → reachability analysis → filter reachable → generate fix plan → create PR

1. Scanner (@depmend/scanner): Parses package.json and package-lock.json into a dependency tree. Cross-references each dependency against a vulnerability database.
2. Reachability Engine (@depmend/reachability): Statically analyzes your source files for require() and import statements. Determines whether each vulnerable package is actually imported in your code.
3. Core Orchestrator (@depmend/core): Ties scanner → reachability → remediation into one pipeline. Filters to reachable vulnerabilities only.
4. Remediation Generator (@depmend/remediation): Generates version bumps, breaking-change migration suggestions, test cases, and changelog entries for each fix.
5. CLI (@depmend/cli): Command-line interface with scan, remediate, and report commands.
6. GitHub Action (@depmend/action): CI integration that autonomously creates fix PRs via the GitHub REST API.

Packages
Package	Description
@depmend/scanner	Dependency-tree parsing + vulnerability detection
@depmend/reachability	Static import/call-graph reachability analysis
@depmend/remediation	Version bumps, migrations, tests, changelog
@depmend/core	Pipeline orchestrator
@depmend/cli	Command-line interface
@depmend/action	GitHub Action

Security

- No runtime instrumentation — static analysis only
- No auto-merge — humans always review before merging
- No token leakage — GitHub tokens are never logged or surfaced in error output
- SSRF protection — GITHUB_API_URL is validated against an allowlist
- Path traversal protection — symlinks are skipped, .. segments are rejected
- Log sanitization — CLI output strips ANSI codes and control characters

Development

# Install dependencies
npm install

# Typecheck
npm run typecheck

# Run tests
npm test

# Lint
npm run lint

Roadmap

- [x] npm ecosystem (v1)
- [ ] pip / PyPI support
- [ ] cargo / Rust support
- [ ] maven / JVM support
- [ ] go module support
- [ ] Vulnerability database updates from remote feeds
- [ ] Auto-generated fix PRs with full migration code

License

MIT © 2026 depmend contributors

Contributing

Contributions are welcome! Please read CONTRIBUTING for details on our code of conduct and the process for submitting pull requests.

Acknowledgments

Built with the Superpowers agentic skills framework and Matt Pocock's skills for disciplined AI-assisted development.
