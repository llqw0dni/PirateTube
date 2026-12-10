# Contributing to WeTube

WeTube is in maintenance following the 2.0.14 release. The current priorities are bug fixes, upstream compatibility, security updates, and community feedback.

- Use the [bug report form](https://github.com/llqw0dni/WeTube/issues/new?template=bug.yml) for reproducible issues. Include the app version, device model, Android version, expected result and actual result. Remove account information and credentials from attachments.
- Use the [feature request form](https://github.com/llqw0dni/WeTube/issues/new?template=feature.yml) to describe a use case for future consideration. The [roadmap](ROADMAP.md) tracks priorities.
- Target code changes at [build/wetube](https://github.com/llqw0dni/WeTube/tree/build/wetube). The [Android build guide](https://github.com/llqw0dni/WeTube/blob/build/wetube/android/README.md) covers the pinned Cobalt checkout, the userscript and signing. Run the existing tests and describe which behaviors you verified on hardware.
- The website source lives under `site/` on `main`. Its GitHub Actions workflow renders the current stable release and publishes only the generated Pages directory. It supports a manual run and refreshes daily in case a release event is missed.
- Keep upstream attribution and license notices with any reused work. Open a focused pull request with the scope, reason and verification.

Report suspected vulnerabilities through the [private security reporting process](SECURITY.md).
