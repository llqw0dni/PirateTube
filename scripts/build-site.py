"""Render public Pages assets from verified GitHub release metadata."""
import html
import json
from pathlib import Path
import re
import shutil
import sys

def render_notes(body):
    """Render the subset used in the public changelog, escaping all release text."""
    sections = []
    items = []

    def flush_list():
        if items:
            sections.append("<ul>" + "".join(items) + "</ul>")
            items.clear()

    for line in body.splitlines():
        content = html.escape(line.strip().replace("**", ""))
        if content.startswith("- "):
            items.append("<li>" + content[2:] + "</li>")
            continue
        flush_list()
        if content.startswith("## "):
            sections.append("<h3>" + content[3:] + "</h3>")
        elif content and not content.startswith("[Full changelog]"):
            sections.append("<p>" + content + "</p>")
    flush_list()
    return "".join(sections)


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
    "screenshot": url + "assets/wetube-settings-android-tv.jpg",
    "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"},
}
values = {
    "APK_URL": apk,
    "VERSION": tag[1:],
    "CHECKSUM_URL": checksum,
    "CHECKSUM_LABEL": "SHA-256 checksum" if "SHA256SUMS.txt" in asset_names else "Release assets",
    "RELEASE_URL": release_url,
    "RELEASE_DATE": release["published_at"][:10],
}
template = (repo / "site/index.html").read_text()
fragments = {key: html.escape(value) for key, value in values.items()}
fragments["APP_JSON"] = json.dumps(app).replace("<", r"\u003c")
fragments["RELEASE_NOTES"] = render_notes(release["body"] or "See GitHub for the release notes.")
result = re.sub(r"@@([A-Z_]+)@@", lambda marker: fragments[marker[1]], template)
output.mkdir(parents=True, exist_ok=True)
(output / "index.html").write_text(result)
for name in ("style.css", "comparison.js", "robots.txt", "sitemap.xml"):
    shutil.copyfile(repo / "site" / name, output / name)
(output / "assets").mkdir(exist_ok=True)
for name in ("wetube-mark.svg", "wetube-settings-android-tv.jpg", "backup-restore-android-tv.png"):
    shutil.copyfile(repo / "assets" / name, output / "assets" / name)

shutil.copytree(repo / "assets/showcase", output / "assets/showcase", dirs_exist_ok=True)
