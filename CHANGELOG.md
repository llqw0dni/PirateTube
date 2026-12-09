# WeTube changelog

## 2.0.11 · In development

### Fixed

- Route **Don’t recommend channel** through YouTube TV’s own confirmation action when the video menu provides it. Show a message when YouTube omits the selected action.

## 2.0.10 · Review candidate

### Added

- Export and restore a versioned JSON file from **WeTube Settings → Backup & Restore**. WeTube validates imports before asking for confirmation. Backups exclude YouTube account and session data. The Shield’s Android Files picker may require pointer input for Save.

### Changed

- Open the sidebar Watch Later entry through YouTube TV’s top-level guide and keep using the signed-in account’s playlist. Back from the video list returns to the Watch Later sidebar row in the Shield diagnostic. Home scroll and recommendation retention remain under test.

## 2.0.8 · In development

### Added

- Add an optional Watch Later sidebar shortcut with a clock icon and local channel blocklist management. Filtering uses the canonical channel ID. Cards with no verifiable channel identity may remain visible.
- Add independent original audio and original title preferences. When automatic title translations are disabled, DeArrow still takes priority. WeTube falls back to original metadata from YouTube, then the standard TV title. Restricted videos can lack public original-title metadata. The audio setting uses the original track when the TV player identifies one.
- Add an opt-in control to suppress auto-generated captions.
- Add the optional OLED black theme in User Interface Settings.
- Add dedicated WeTube branding for the Android application icon.

### Changed

- Provide direct access to Support WeTube from the top of both settings menus.

### Fixed

- Restore YouTube’s **Not interested** and **Don’t recommend channel** actions alongside WeTube’s local blocking action when YouTube provides the native feedback options.
- Show WeTube branding in the welcome-message control.

## 2.0.5

### Added

- Added **Support WeTube** in WeTube Settings for optional Monero donations. The app displays the Monero logo and an offline payment QR code when you open the section. All features remain free.

[Monero artwork license notice](./licenses/monero-gui.txt)
