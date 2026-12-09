<p align="center"><img src="./assets/wetube-mark.svg" width="112" alt="WeTube logo"></p>

# WeTube

WeTube is an independently developed, community-oriented Android TV project based on TizenTube Cobalt. It aims to bring uninterrupted viewing, advanced customization, content controls, privacy and quality-of-life improvements to the familiar YouTube TV interface.

WeTube is free and developed independently of YouTube.

**2.0.10 review build** adds local JSON Backup & Restore in WeTube Settings. The
backup excludes YouTube account and session data. On the tested Android 9 Shield,
the system Files window required pointer input to activate Save. The in-app
restore confirmation supports the TV remote. This build is still in review.

## Download
On your TV, open **Downloader by AFTVnews**, enter code [`3577273`](https://aftv.news/3577273), and select **Go** to download the latest ARM64 APK.

Download [WeTube-arm64.apk from GitHub Releases](https://github.com/llqw0dni/WeTube/releases/latest). The signed release targets ARM64 Android TV. The tested device is an NVIDIA Shield TV Pro running Android 9. Other ARM64 Android TV devices may work, subject to hardware and Android version compatibility. Install the APK using your device’s sideloading flow, or run `adb install -r WeTube-arm64.apk` over an authorized ADB connection to install or update it.

## Features

Open **WeTube Settings** in the YouTube TV settings menu.

| Area | Features |
| --- | --- |
| Ads | Toggle ad blocking. |
| SponsorBlock | Automatic or manual segment skipping, per-category controls, skip notifications, highlights, and a whole-video Exclusive Access label. Timed categories cover sponsors, self-promotion, interaction reminders, intros and intermissions, outros and credits, previews and recaps, filler, and off-topic music. |
| DeArrow | Community titles and thumbnails on supported video cards in Home, Search, channel shelves, and the player's Up next shelf. Toggle thumbnails separately or show the red crossed-out DeArrow badge when a video has no available branding. Starting in 2.0.4, the badge sits in the top-right corner. |
| Playback | Preferred video quality and codec, playback speed with configurable increments, a stutter workaround, previous and next buttons, mini player, picture-in-picture where supported, and optional automatic frame-rate matching with a configurable pause on compatible devices. Player settings also control related videos, end-screen cards, and the Super Thanks and Ask buttons where available. |
| Video tools | Chapter navigation when available, a playback queue, and QR-code sharing. Long-press a video card for actions such as playing, queuing, saving to a playlist or Watch Later, opening the channel, and adjusting recommendations where those actions are available. |
| Subtitles | Remember caption styling, surface the local language for auto-translation, and show additional subtitle languages. |
| Sidebar and startup | Pin channels with their avatars, reorder or hide sidebar items, hide sidebar channels, sort subscriptions alphabetically, choose the startup page, and optionally reload Home on startup. Reopen an older pinned channel to refresh its avatar. |
| TV interface | Hide watched videos on selected pages with a configurable threshold. Control Shorts, video previews, thumbnail quality and focus sizing, layout fixes, the clock, screen dimming, the screen-off playback action, viewing prompts, the paid promotion overlay, profile selection, and welcome or guest sign-in reminders. |
| App updates | Manually check for a new WeTube version or enable startup checks. The Android updater can download the ARM64 release from GitHub. |
| Optional support | Open **Support WeTube** in Settings to scan the locally generated Monero donation QR code. All features are free. |


See the [changelog](./CHANGELOG.md) for recent updates.

## Roadmap and contributions

See the [public roadmap](./ROADMAP.md) for priorities beyond the current release. Share feature requests and bug reports in [GitHub Issues](https://github.com/llqw0dni/WeTube/issues). Include your WeTube version, TV model, Android version and the steps to reproduce the issue. Please remove any account details from logs and screenshots.

Send code or documentation changes through a pull request against the [active build branch](https://github.com/llqw0dni/WeTube/tree/build/wetube). The Android build guide below explains how to build and test your changes.

## Source and credits

- WeTube builds on [TizenTube Cobalt](https://github.com/reisxd/TizenTubeCobalt) and [TizenTube](https://github.com/reisxd/TizenTube) by Reis Can (reisxd) and their contributors. The WeTube fork is maintained by [@llqw0dni](https://github.com/llqw0dni).
- The Android client uses [Cobalt](https://github.com/youtube/cobalt) and Chromium. [SponsorBlock](https://sponsor.ajay.app/) and [DeArrow](https://dearrow.ajay.app/) supply community-contributed segment and branding data.
- The crossed-out badge uses the [DeArrow logo](https://dearrow.ajay.app/logo.svg), based on Twemoji by Twitter, Inc. and contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). WeTube adds a slash and red background.
- The settings support image uses [Monero artwork from the Monero GUI project](https://github.com/monero-project/monero-gui/blob/master/images/monero-vector.svg). See the [Monero GUI license notice](./licenses/monero-gui.txt).
- The WeTube modifications are distributed under the [GNU General Public License, version 3](./LICENSE). The app includes upstream attribution and the license in **About and Licenses**.

See the [Android TV build and signing guide](./android/README.md) for the corresponding source and pinned Cobalt revision. The [Tizen installation guide](./docs/README.md) covers the separate standalone Samsung TV build.
