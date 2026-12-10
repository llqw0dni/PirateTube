# WeTube for Android TV

The Android source preparation script pins the upstream Cobalt v2.0.3 release at
`9809b5aae6d820c852bc6cf7095304fb1c92f31a`. It embeds this repository's
Rollup output in the native client. Cobalt executes it in the main YouTube TV
document and the built app does not fetch a userscript from a CDN.

On the WeTube checkout, use Node.js 22 and build with the locked dependencies.

```powershell
Push-Location mods
npm ci
node --test features/dearrow.test.js
npm run build
Pop-Location
```

In the Linux build workspace, check out the pinned Cobalt commit and install
its Android build dependencies and depot_tools. Use the upstream checkout and
`gclient` setup from the [Cobalt Linux build guide](https://github.com/reisxd/TizenTubeCobalt/blob/9809b5aae6d820c852bc6cf7095304fb1c92f31a/cobalt/site/docs/development/setup-linux.md),
with `https://github.com/reisxd/TizenTubeCobalt.git` as the solution URL. Then run
the following from the Cobalt `src` directory. Replace the path with the
WeTube checkout containing the built bundle.

Set `target_os = ["android"]` in the workspace's `.gclient` file so that
`gclient` fetches the Android SDK, NDK and Java dependencies. On Ubuntu, install
the host dependencies with `build/install-build-deps.sh --android --no-prompt`.

```bash
git checkout --detach 9809b5aae6d820c852bc6cf7095304fb1c92f31a
gclient sync --no-history --nohooks -r "src@$(git rev-parse HEAD)"
gclient runhooks
node /path/to/WeTube/android/prepare-cobalt.cjs .
export PATH="$PWD/buildtools/linux64:$PATH"
python3 cobalt/build/gn.py -p android-arm64 -c gold --no-rbe
```

Cobalt's APK target uses the Android debug keystore during packaging. For a
workspace at `~/cobalt/src`, generate it once at `~/.android/debug.keystore`
if the file is absent. This key is independent of the WeTube signing key.

```bash
mkdir -p ~/.android
third_party/jdk/current/bin/keytool -genkeypair \
  -keystore ~/.android/debug.keystore -storepass android \
  -alias androiddebugkey -keypass android -keyalg RSA -keysize 2048 \
  -validity 10000 -dname CN=Android_Debug
```

Then compile and package the app.

```bash
third_party/ninja/ninja -C out/android-arm64_gold cobalt/android:cobalt_apk
```

For a diagnostic build, use `qa` in the GN command and in the output directory.
Use Android SDK Build Tools 36 to re-align and sign the resulting ARM64
`out/android-arm64_gold/apks/Cobalt.apk`. Set `WETUBE_STORE_PASSWORD` in the Windows process environment and keep the
signing keystore outside the checkout. Use `-KeyAlias` if your key uses an alias
other than `wetube`.

```powershell
./android/sign-apk.ps1 -InputApk ./Cobalt.apk -OutputApk ./WeTube-arm64.apk -BuildTools <build-tools-directory> -Keystore <private-keystore>
```

WeTube uses the Android application ID `io.github.llqw0dni.wetube` and has
its own app data. Android treats builds with a different application ID as
separate installs. Updates to WeTube must use the same signing key.

WeTube sets Android version name and code from [version.json](./version.json). Bump both before each public APK release and use the matching Git tag.

Before each release, review the Features section of the public README against
the shipped app. Update the default-branch and build-branch copies for additions,
removals, compatibility changes and new defaults. Summarize user-facing changes
in the GitHub release notes.

## Release verification and repeatable builds

Keep the release signing key outside the source tree. Use the same WeTube
release certificate and application ID when upgrading an official build in
place. The published certificate fingerprint and APK verification commands
are in [SECURITY.md](../SECURITY.md).

For an ARM64 release, verify signature at the minimum supported device
platform tested, verify ZIP alignment and Android package metadata, and check
the tag against the source used to build the embedded bundle. Generate a
checksum next to the signed APK and upload both as release assets.

```sh
sha256sum WeTube-arm64.apk > SHA256SUMS.txt
```

The pinned Cobalt revision and locked JavaScript dependencies improve
repeatability. The distribution APK has not been independently reproduced
byte-for-byte. The next verification step is to pin and record the clean
build environment, compare two unsigned APKs, and check signature
compatibility against the distributed artifact. See the [F-Droid
reproducible-build guide](https://f-droid.org/en/docs/Reproducible_Builds/).
