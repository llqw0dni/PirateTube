"""Exercise release refresh without creating a GitHub release or publishing a fixture."""
from html.parser import HTMLParser
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest


class Page(HTMLParser):
    def __init__(self):
        super().__init__()
        self.links = []
        self.canonical = None
        self.open_graph = {}
        self.app_data = None
        self.reading_app_data = False

    def handle_starttag(self, tag, raw_attributes):
        attrs = dict(raw_attributes)
        if tag == "a":
            self.links.append(attrs.get("href"))
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonical = attrs["href"]
        if tag == "meta" and attrs.get("property", "").startswith("og:"):
            self.open_graph[attrs["property"]] = attrs.get("content")
        if tag == "script":
            self.reading_app_data = attrs.get("type") == "application/ld+json"

    def handle_data(self, data):
        if self.reading_app_data:
            self.app_data = json.loads(data)

    def handle_endtag(self, tag):
        if tag == "script":
            self.reading_app_data = False


class ReleaseRefreshTest(unittest.TestCase):
    def test_future_stable_release_refresh(self):
        release = {
            "tag_name": "v2.0.15",
            "draft": False,
            "prerelease": False,
            "published_at": "2027-01-02T03:04:05Z",
            "body": "## Fixed\n\n- Release fixture & <script>literal text</script>",
            "assets": [{"name": "WeTube-arm64.apk"}, {"name": "SHA256SUMS.txt"}],
        }
        builder = Path(__file__).with_name("build-site.py")
        with tempfile.TemporaryDirectory() as output:
            command = [sys.executable, str(builder), output]
            subprocess.run(command, input=json.dumps(release), text=True, check=True)
            generated = (Path(output) / "index.html").read_text()
            page = Page()
            page.feed(generated)
            canonical = "https://llqw0dni.github.io/WeTube/"
            assets = "https://github.com/llqw0dni/WeTube/releases/download/v2.0.15/"
            notes = "https://github.com/llqw0dni/WeTube/releases/tag/v2.0.15"
            self.assertIn("Stable 2.0.15", generated)
            self.assertIn("2027-01-02", generated)
            self.assertIn('<li>Release fixture &amp; &lt;script&gt;literal text&lt;/script&gt;</li>', generated)
            self.assertIn(assets + "WeTube-arm64.apk", page.links)
            self.assertIn(assets + "SHA256SUMS.txt", page.links)
            self.assertIn(notes, page.links)
            self.assertEqual(page.canonical, canonical)
            self.assertEqual(page.open_graph["og:url"], canonical)
            self.assertEqual(page.app_data["softwareVersion"], "2.0.15")
            self.assertEqual(page.app_data["downloadUrl"], assets + "WeTube-arm64.apk")
            self.assertIn(canonical, (Path(output) / "sitemap.xml").read_text())

            for field in ("draft", "prerelease"):
                with self.subTest(field=field):
                    result = subprocess.run(
                        command, input=json.dumps({**release, field: True}), text=True,
                        capture_output=True,
                    )
                    self.assertNotEqual(result.returncode, 0)
                    self.assertEqual((Path(output) / "index.html").read_text(), generated)


if __name__ == "__main__":
    unittest.main()
