"""Render public Pages assets from verified GitHub release metadata."""
import html
import json
from pathlib import Path
import re
import shutil
import sys

repo = Path(__file__).resolve().parents[1]
output = Path(sys.argv[1])
release = json.load(sys.stdin)
tag = release["tag_name"]
if release["draft"] or release["prerelease"] or not re.fullmatch(r"v\d+\.\d+\.\d+", tag):
    raise SystemExit("Expected a stable versioned release")
prefix = "https://github.com/llqw0dni/WeTube/releases/"
asset_names = {asset["name"] for asset in release["assets"]}
if "WeTube-arm64.apk" not in asset_names:
    raise SystemExit("Stable release is missing the canonical ARM64 asset")
url = "https://llqw0dni.github.io/WeTube/"
apk = prefix + f"download/{tag}/WeTube-arm64.apk"
release_url = prefix + f"tag/{tag}"
checksum = prefix + f"download/{tag}/SHA256SUMS.txt" if "SHA256SUMS.txt" in asset_names else release_url
app = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": "WeTube",
    "description": "YouTube on your terms. A community-oriented Android TV client based on TizenTube Cobalt.",
    "applicationCategory": "MultimediaApplication",
    "operatingSystem": "Android TV",
    "softwareVersion": tag[1:],
    "url": url,
    "downloadUrl": apk,
    "screenshot": url + "assets/backup-restore-android-tv.png",
    "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
}
values = {
    "APK_URL": apk,
    "VERSION": tag[1:],
    "CHECKSUM_URL": checksum,
    "RELEASE_URL": release_url,
    "RELEASE_DATE": release["published_at"][:10],
    "RELEASE_NOTES": (release["body"] or "See GitHub for the release notes.").strip().replace("**", ""),
}
template = (repo / "site/index.html").read_text()
result = re.sub(r"@@([A-Z_]+)@@", lambda m: json.dumps(app).replace("<", r"\u003c")
                if m[1] == "APP_JSON" else html.escape(values[m[1]]), template)
output.mkdir(parents=True, exist_ok=True)
(output / "index.html").write_text(result)
for name in ("style.css", "robots.txt", "sitemap.xml"):
    shutil.copyfile(repo / "site" / name, output / name)
(output / "assets").mkdir(exist_ok=True)
for name in ("wetube-mark.svg", "backup-restore-android-tv.png"):
    shutil.copyfile(repo / "assets" / name, output / "assets" / name)
