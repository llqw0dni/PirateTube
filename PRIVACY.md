# WeTube privacy

This page describes the Android TV release distributed by the [WeTube GitHub project](https://github.com/llqw0dni/WeTube/releases) and its public website.

## On your TV

WeTube runs the YouTube TV interface inside Cobalt. YouTube handles video delivery, account sign-in, subscriptions, playback history, recommendations and native feedback through its own services. The upstream interface can store cookies and session data in the app’s local profile. Google’s privacy policy applies to those services. [Google Privacy Policy](https://policies.google.com/privacy)

WeTube stores preferences on the TV, including playback and appearance settings, channel IDs you block or pin, and sidebar preferences. Backup & Restore writes a versioned JSON file to Downloads or a location selected through Android’s picker. These backup files exclude Google credentials, cookies and session tokens. On Android 9, the direct Downloads option may ask for shared-storage permission.

## Network requests

| Service | When and why WeTube connects |
| --- | --- |
| YouTube and its media hosts | The TV interface loads content, images and streams. When original-title selection needs public metadata, WeTube may request YouTube’s public oEmbed endpoint without credentials. |
| SponsorBlock and DeArrow | When enabled, WeTube looks up segment and branding data using YouTube video identifiers. DeArrow may also retrieve an alternative thumbnail. The service receives normal network information such as the connecting IP address. |
| GitHub | The updater checks release metadata when invoked or on startup if enabled. Choosing to update downloads the release APK from GitHub. |

WeTube has no project-operated telemetry service or account backend. Some features rely on third-party services and their availability. The optional Support WeTube QR code is generated locally. A donation made through a wallet is handled by that wallet.

Android TV may offer microphone or camera permissions through upstream flows such as voice search or account setup. Grant permissions only for the features you use. This page does not audit all behavior of YouTube’s live web interface or Google’s services.

## Website

The static website is hosted on GitHub Pages. It includes no project analytics, tracking scripts, or application cookies. GitHub’s infrastructure handles ordinary web requests. Release data is retrieved by GitHub Actions when the site is built. Download and community links take visitors to the named third-party services. [GitHub Privacy Statement](https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement)
