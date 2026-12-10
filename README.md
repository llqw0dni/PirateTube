<p align="center"><img src="./assets/wetube-mark.svg" width="112" alt="WeTube logo"></p>
<h1 align="center">WeTube</h1>
<p align="center">An independently developed YouTube experience for Android TV.</p>
<p align="center"><a href="https://github.com/llqw0dni/WeTube/releases/tag/v2.0.11">Download WeTube</a> · <a href="./CHANGELOG.md">Changelog</a> · <a href="./ROADMAP.md">Roadmap</a> · <a href="https://github.com/llqw0dni/WeTube/issues">Issues</a></p>

WeTube is an independently developed, community-oriented Android TV project based on TizenTube Cobalt. It aims to bring uninterrupted viewing, advanced customization, content controls, privacy and quality-of-life improvements to the familiar YouTube TV interface.

WeTube is free and developed independently of YouTube.

The [WeTube 2.0.11](https://github.com/llqw0dni/WeTube/releases/tag/v2.0.11) for ARM64 Android TV includes Backup & Restore, OLED black, and sidebar improvements. It was tested on NVIDIA Shield TV Pro with Android 9.

The 2.0.14 candidate adds TV-remote backup export and restore. The GitHub download below points to the current stable release.

## Download
On your TV, open **Downloader by AFTVnews**, enter code [`3577273`](https://aftv.news/3577273), and select **Go** to download the latest ARM64 APK.

Download the [2.0.11 APK](https://github.com/llqw0dni/WeTube/releases/download/v2.0.11/WeTube-2.0.11-review-arm64.apk). The signed release targets ARM64 Android TV. The tested device is an NVIDIA Shield TV Pro running Android 9. Other ARM64 Android TV devices may work, subject to hardware and Android version compatibility. Install the APK using your device’s sideloading flow, or run `adb install -r WeTube-2.0.11-review-arm64.apk` over an authorized ADB connection to install or update it.

## Features

Open **WeTube Settings** in the YouTube TV settings menu.

| Area | Features |
| --- | --- |
| Ads | Toggle ad blocking. |
| SponsorBlock | Automatic or manual segment skipping, per-category controls, skip notifications, highlights, and a whole-video Exclusive Access label. Timed categories cover sponsors, self-promotion, interaction reminders, intros and intermissions, outros and credits, previews and recaps, filler, and off-topic music. |
| DeArrow | Community titles and thumbnails on supported video cards in Home, Search, channel shelves, and the player's Up next shelf. Toggle thumbnails separately or show the red crossed-out DeArrow badge when a video has no available branding. Starting in 2.0.4, the badge sits in the top-right corner. |
| Playback | Preferred video quality and codec, playback speed with configurable increments, a stutter workaround, previous and next buttons, mini player, picture-in-picture where supported, and optional automatic frame-rate matching with a configurable pause on compatible Android 11 and newer devices. Player settings also control related videos, end-screen cards, and the Super Thanks and Ask buttons where available. |
| Video tools | Chapter navigation when available, a playback queue, and QR-code sharing. Long-press a video card for actions such as playing, queuing, saving to a playlist or Watch Later, opening the channel, and adjusting recommendations where those actions are available. |
| Backup & Restore | Export and restore versioned local JSON backups for WeTube settings. The 2.0.14 candidate can save timestamped backups directly to Downloads and restore them with the TV remote. Backups exclude account and session data. |
| Appearance and support | Optional OLED black theme, TV-focused menus, and an optional Support WeTube page with a locally generated Monero QR code. |
| Subtitles | Remember caption styling, surface the local language for auto-translation, and show additional subtitle languages. |
| Sidebar and startup | Open the signed-in account’s Watch Later playlist from the configurable sidebar shortcut. Pin channels with their avatars, reorder or hide sidebar items, hide sidebar channels, sort subscriptions alphabetically, choose the startup page, and optionally reload Home on startup. Reopen an older pinned channel to refresh its avatar. |
| TV interface | Hide watched videos on selected pages with a configurable threshold. Control Shorts, video previews, thumbnail quality and focus sizing, layout fixes, the clock, screen dimming, the screen-off playback action, viewing prompts, the paid promotion overlay, profile selection, and welcome or guest sign-in reminders. |
| App updates | Manually check for a new WeTube version or enable startup checks. The Android updater can download the ARM64 release from GitHub. |


## Roadmap and contributions

See the [public roadmap](./ROADMAP.md) for priorities beyond the current release. Share feature requests and bug reports in [GitHub Issues](https://github.com/llqw0dni/WeTube/issues). Include your WeTube version, TV model, Android version and the steps to reproduce the issue. Please remove any account details from logs and screenshots.

Send code or documentation changes through a pull request against the [active build branch](https://github.com/llqw0dni/WeTube/tree/build/wetube). The Android build guide below explains how to build and test your changes.

## Source and credits

- WeTube builds on [TizenTube Cobalt](https://github.com/reisxd/TizenTubeCobalt) and [TizenTube](https://github.com/reisxd/TizenTube) by Reis Can (reisxd) and their contributors. The WeTube fork is maintained by [@llqw0dni](https://github.com/llqw0dni).
- The Android client uses [Cobalt](https://github.com/youtube/cobalt) and Chromium. [SponsorBlock](https://sponsor.ajay.app/) and [DeArrow](https://dearrow.ajay.app/) supply community-contributed segment and branding data.
- The crossed-out badge uses the [DeArrow logo](https://dearrow.ajay.app/logo.svg), based on Twemoji by Twitter, Inc. and contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). WeTube adds a slash and red background.
- The WeTube modifications are distributed under the [GNU General Public License, version 3](./LICENSE). The app includes upstream attribution and the license in **About and Licenses**.

See the [Android TV build and signing guide](https://github.com/llqw0dni/WeTube/blob/build/wetube/android/README.md) for the corresponding source and pinned Cobalt revision. The [Tizen installation guide](https://github.com/llqw0dni/WeTube/blob/build/wetube/docs/README.md) covers the separate standalone Samsung TV build.

The active source is on the [build/wetube branch](https://github.com/llqw0dni/WeTube/tree/build/wetube).
