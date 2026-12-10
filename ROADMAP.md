# WeTube roadmap

WeTube aims to make YouTube on Android TV easier to watch and easier to control while keeping the familiar TV interface. We prioritize uninterrupted playback, useful customization, content controls, privacy and reliable remote navigation.

## Maintenance priorities

- Keep playback, sponsor skipping, community branding, and TV navigation compatible with upstream YouTube TV changes.
- Apply relevant Cobalt and Android security updates. Verify upgrades on the Shield before publishing.
- Triage reproducible issues and community contributions. Prefer targeted fixes to feature expansion.
- Expand regression testing to other ARM64 Android TV devices when available.

Watch Later is integrated into the TV sidebar, and 2.0.14 supports local JSON backup and restore from Downloads with the D-pad. See [Releases](https://github.com/llqw0dni/WeTube/releases) for what is publicly available.

Known areas for verification include original language metadata coverage, channel blocking on shelves that omit channel IDs, and caption selection. Behavior can vary with YouTube’s available tracks and metadata.

Suggest ideas and report reproducible problems in [GitHub Issues](https://github.com/llqw0dni/WeTube/issues). Contributions are welcome through pull requests against [build/wetube](https://github.com/llqw0dni/WeTube/tree/build/wetube).

## Future ideas

- Evaluate Return YouTube Dislike in a future milestone. It is not available in WeTube 2.0.14.
