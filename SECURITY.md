# Security policy

The latest stable Android TV release receives security fixes. Download from the [official GitHub releases](https://github.com/llqw0dni/WeTube/releases/latest). Published ARM64 APKs use the WeTube release signing identity.

Report suspected vulnerabilities privately through [GitHub’s security reporting form](https://github.com/llqw0dni/WeTube/security/advisories/new). Include the affected version, potential impact and reproduction steps. Use redacted logs and test data. Keep signing keys, account tokens and personal details out of reports.

## Verify the APK

Download `WeTube-arm64.apk` and `SHA256SUMS.txt` from the same GitHub release. Compare the downloaded bytes with:

```sh
sha256sum -c SHA256SUMS.txt
apksigner verify --verbose --print-certs WeTube-arm64.apk
```

The SHA-256 fingerprint of the 2.0.14 signing certificate is `c07cdb71f2b5f66e65b475e400eb60dfaf8254f83aa374855a79b6fecb11ca13`. The app uses package ID `io.github.llqw0dni.wetube`. Android requires a compatible signing identity for an in-place update. Use the same package and official signing lineage to preserve app data. A checksum confirms the downloaded bytes match the listed artifact and should be read alongside signature verification.

## Source and reproducibility

The [Android build guide](https://github.com/llqw0dni/WeTube/blob/build/wetube/android/README.md) documents the pinned upstream commit, bundled userscript, Android build and release signing. The pinned source and dependency lockfile provide a build baseline. Independent byte-for-byte reproduction of the published APK has not been established. A repeatable verification would need to capture exact host and toolchain inputs, compare two clean unsigned outputs, and account for packaging timestamps, alignment and the release signature.
