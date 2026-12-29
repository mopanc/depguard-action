# depguard GitHub Action

Fail the build when a lock file holds a known-malicious npm version, see whether the project's install settings resist a supply-chain attack, and send dependency findings to Code Scanning. It runs [depguard](https://depguard.dev), free and open source, with no account, token or API key.

```yaml
name: depguard
on: [push, pull_request]
permissions:
  contents: read
jobs:
  depguard:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: mopanc/depguard-action@v1
```

The job summary shows the result: CLEAN, INCOMPLETE, or EXPOSED with where each match is and what to rotate, and the install settings with a one-line fix for each gap.

## What it checks

| Step | Fails the job | Input |
|---|---|---|
| Known-malicious versions in your lock files, against 117,000+ known-malicious npm packages | yes, when one is found, or when a lock file cannot be read | `exposure` (default `true`) |
| Install settings: lock file committed, a wait for new releases, install scripts, `npm ci` in CI | only with `fail-on-check: true` | `check` (default `true`) |
| Dependency vulnerabilities and licenses, uploaded to Code Scanning | no. An incomplete audit gives a warning and is not uploaded, so earlier alerts are not closed by mistake | `sarif` (default `false`) |

## Inputs

| Input | Default | |
|---|---|---|
| `version` | the release this action was tested with | depguard-cli version. Exact versions only, so a new release never changes your build by surprise. |
| `path` | `.` | Project folder. |
| `exposure` | `true` | Fail on a known-malicious version in a lock file. |
| `check` | `true` | Report install settings in the job summary. |
| `fail-on-check` | `false` | Also fail when an install setting needs fixing. |
| `sarif` | `false` | Audit dependencies and upload to Code Scanning. Needs `permissions: security-events: write`. |

Outputs: `exposed` (`"true"` or `"false"`) and `to-fix` (number of install settings to fix).

## With Code Scanning

```yaml
permissions:
  contents: read
  security-events: write
steps:
  - uses: actions/checkout@v4
  - uses: mopanc/depguard-action@v1
    with:
      sarif: true
      fail-on-check: true
```

## Privacy and safety

- Your code never leaves the runner. The malware check runs against the database that ships with depguard. The SARIF audit asks the public npm registry and GitHub about your dependency names, as `npm audit` does.
- Inputs are passed through environment variables, never interpolated into shell commands.
- The one third-party action it uses (`github/codeql-action/upload-sarif`) is pinned by commit SHA.
- Nothing is called malicious unless an official advisory says so.

Made in Portugal. Apache-2.0. Issues and the full tool: [github.com/mopanc/depguard](https://github.com/mopanc/depguard).
