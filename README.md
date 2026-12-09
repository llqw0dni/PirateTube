> **Personal project.** WeTube is an experimental fork built for a Shield TV. Much of the fork was developed with AI assistance. Use the upstream project if you want its supported builds.

# WeTube

WeTube is an Android TV app with SponsorBlock, DeArrow titles and thumbnails, and playback controls.

## Download
On your TV, open **Downloader by AFTVnews**, enter code [`3577273`](https://aftv.news/3577273), and select **Go** to download the latest ARM64 APK.

Download [WeTube-arm64.apk from GitHub Releases](https://github.com/llqw0dni/WeTube/releases/latest). The release was tested on an NVIDIA Shield TV Pro running Android 9. It requires a device that can run ARM64 Android apps. Install the APK using your device’s sideloading flow, or run `adb install -r WeTube-arm64.apk` over an authorized ADB connection to install or update it.

Open **WeTube Settings** in the YouTube TV settings menu to manage DeArrow and SponsorBlock. The default timed skips cover sponsors, self-promotion, interaction reminders, intros, outros, previews and filler. Exclusive Access appears as a whole-video label.

## Source and credits

- WeTube builds on [TizenTube Cobalt](https://github.com/reisxd/TizenTubeCobalt) and [TizenTube](https://github.com/reisxd/TizenTube) by Reis Can (reisxd) and their contributors. The WeTube fork is maintained by [@llqw0dni](https://github.com/llqw0dni).
- The Android client uses [Cobalt](https://github.com/youtube/cobalt) and Chromium. [SponsorBlock](https://sponsor.ajay.app/) and [DeArrow](https://dearrow.ajay.app/) supply community-contributed segment and branding data.
- The crossed-out badge uses the [DeArrow logo](https://dearrow.ajay.app/logo.svg), based on Twemoji by Twitter, Inc. and contributors under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). WeTube adds a slash and red background.
- The WeTube modifications are distributed under the [GNU General Public License, version 3](./LICENSE). The app includes upstream attribution and the license in **About and Licenses**.

See the [Android TV build and signing guide](https://github.com/llqw0dni/WeTube/blob/build/wetube/android/README.md) for the corresponding source and pinned Cobalt revision. The [Tizen installation guide](https://github.com/llqw0dni/WeTube/blob/build/wetube/docs/README.md) covers the separate standalone Samsung TV build.

The active source is on the [build/wetube branch](https://github.com/llqw0dni/WeTube/tree/build/wetube).
