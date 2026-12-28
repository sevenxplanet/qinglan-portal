import hashlib
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from scripts import build_site as site


BASE = f"https://github.com/{site.REPOSITORY}/releases"


def asset(tag, name):
    return {
        "name": name,
        "size": 1000,
        "state": "uploaded",
        "browser_download_url": f"{BASE}/download/{tag}/{name}",
    }


def release(tag="v0.1.0", *, revision="1234abcd", **fields):
    version = tag.removeprefix("v")
    if revision:
        version = version.split("-")[0] + "-" + revision
    assets = []
    for arch in ("arm64", "amd64"):
        for kind in ("dmg", "zip"):
            assets.append(asset(tag, f"QingLan-{version}-macos-{arch}.{kind}"))
    return {
        "tag_name": tag, "draft": False, "prerelease": False,
        "id": 1, "published_at": "2026-01-01T00:00:00Z", "assets": assets,
        **fields,
    }


def notarized_release():
    item = release("v1.2.3-beta.1", revision=None, prerelease=True, id=2)
    lines = []
    for file in item["assets"]:
        digest = hashlib.sha256(file["name"].encode()).hexdigest()
        file["digest"] = "sha256:" + digest
        lines.append(f"{digest}  {file['name']}\n")
    checksum = asset(item["tag_name"], "SHA256SUMS.txt")
    checksum["digest"] = "sha256:" + hashlib.sha256("".join(lines).encode()).hexdigest()
    item["assets"].append(checksum)
    item["body"] = ("macOS 15+ · Apple Silicon and Intel · SHA256SUMS.txt · "
                    f"Signed with Developer ID and notarized by Apple. <!-- qinglan-notarized:{checksum['digest']} -->")
    return item


class ReleaseTests(unittest.TestCase):
    def test_notarization_is_per_version_and_independent_of_asset_order(self):
        local = release(revision=None, body="macOS 15+ · Apple Silicon and Intel · SHA256SUMS.txt")
        signed = notarized_release()
        signed["assets"].reverse()
        downloads = site.manifest([signed, local])
        self.assertIs(downloads["notarized"], False)
        self.assertEqual([r["notarized"] for r in downloads["releases"]], [True, False])

    def test_incomplete_mismatched_or_unrecognized_markers_never_claim_notarization(self):
        for change in (
            lambda r: r["assets"].pop(),
            lambda r: r["assets"].pop(0),
            lambda r: r["assets"][1].pop("digest"),
            lambda r: r["assets"][2].update(digest="sha256:" + "0" * 64),
            lambda r: r["assets"][-1].update(digest="sha256:" + "0" * 64),
            lambda r: r.update(body="Signed with Developer ID and notarized by Apple."),
            lambda r: r.update(body="Unrelated text " + r["body"]),
        ):
            item = notarized_release()
            change(item)
            self.assertNotIn("notarized", site.manifest([item]))
        other = release("v0.1.2", revision=None, body=notarized_release()["body"])
        self.assertNotIn("notarized", site.manifest([other]))

    def test_circleci_and_plain_packages(self):
        for revision in ("1234abcd", None):
            with self.subTest(revision=revision):
                item = release(revision=revision)
                urls = [a["browser_download_url"] for a in item["assets"]]
                expected = {
                    "version": "0.1.0", "prerelease": False,
                    "releaseUrl": f"{BASE}/tag/v0.1.0",
                    "assets": {
                        "arm64": {"dmg": urls[0], "zip": urls[1]},
                        "amd64": {"dmg": urls[2], "zip": urls[3]},
                    },
                }
                self.assertEqual(site.manifest([item]), {**expected, "releases": [expected]})

    def test_newest_available_stable_by_publication_time_then_id(self):
        items = [
            release("0.5.0", draft=True, id=5),
            release("0.4.0", prerelease=True, id=4),
            release("0.3.0", assets=[], id=3),
            release("0.1.0", id=1),
            release("0.2.0", id=2),
            release("0.0.1", published_at="2025-12-31T00:00:00Z", id=6),
        ]
        downloads = site.manifest(items)
        self.assertEqual(downloads["version"], "0.2.0")
        self.assertEqual(
            [entry["version"] for entry in downloads["releases"]],
            ["0.4.0", "0.2.0", "0.1.0", "0.0.1"],
        )

    def test_prerelease_fallback_with_partial_assets(self):
        item = release("v0.1.0-beta.2", prerelease=True)
        item["assets"] = item["assets"][-1:]
        expected = {
            "version": "0.1.0-beta.2", "prerelease": True,
            "releaseUrl": f"{BASE}/tag/v0.1.0-beta.2",
            "assets": {"amd64": {"zip": item["assets"][0]["browser_download_url"]}},
        }
        self.assertEqual(site.manifest([item]), {**expected, "releases": [expected]})

    def test_public_packages_keep_prerelease_suffix_and_checksums(self):
        beta = release("v1.2.3-beta.1", revision=None, prerelease=True, id=2)
        stable = release("1.2.2", revision=None)
        for item in (beta, stable):
            item["assets"].append(asset(item["tag_name"], "SHA256SUMS.txt"))
        downloads = site.manifest([stable, beta])
        self.assertEqual(downloads["version"], "1.2.2")
        self.assertEqual(downloads["checksums"], f"{BASE}/download/1.2.2/SHA256SUMS.txt")
        preview, current = downloads["releases"]
        self.assertEqual(downloads, {**current, "releases": [preview, current]})
        self.assertNotIn("releases", current)
        self.assertNotIn("releases", preview)
        self.assertEqual(preview["version"], "1.2.3-beta.1")
        self.assertTrue(preview["prerelease"])
        self.assertEqual(preview["releaseUrl"], f"{BASE}/tag/v1.2.3-beta.1")
        self.assertEqual(preview["checksums"], f"{BASE}/download/v1.2.3-beta.1/SHA256SUMS.txt")
        for arch in ("arm64", "amd64"):
            for kind in ("dmg", "zip"):
                self.assertEqual(
                    preview["assets"][arch][kind],
                    f"{BASE}/download/v1.2.3-beta.1/QingLan-1.2.3-beta.1-macos-{arch}.{kind}",
                )

    def test_version_aliases_keep_stable_then_newest_usable_without_merging(self):
        items = [
            release("1.0.0", id=1),
            release("v1.0.0", id=6, prerelease=True),
            release("2.0.0", id=2),
            release("v2.0.0", id=3),
            release("3.0.0", id=4),
            release("v3.0.0", id=5, assets=[]),
        ]
        items[3]["assets"] = items[3]["assets"][:1]
        downloads = site.manifest(items)
        self.assertEqual(
            [entry["releaseUrl"] for entry in downloads["releases"]],
            [f"{BASE}/tag/3.0.0", f"{BASE}/tag/v2.0.0", f"{BASE}/tag/1.0.0"],
        )
        self.assertNotIn("amd64", downloads["releases"][1]["assets"])

    def test_checksums_alone_and_unrelated_beta_are_not_downloads(self):
        tag = "v1.2.3-beta.1"
        assets = [
            asset(tag, "SHA256SUMS.txt"),
            asset(tag, "QingLan-1.2.3-beta.2-macos-arm64.dmg"),
            asset(tag, "QingLan-1.2.3-macos-amd64.zip"),
        ]
        self.assertEqual(site.manifest([release(tag, assets=assets)]), {})
        item = release(tag, revision=None)
        invalid = asset(tag, "SHA256SUMS.txt")
        invalid["browser_download_url"] = f"{BASE}/download/other/SHA256SUMS.txt"
        item["assets"].append(invalid)
        self.assertNotIn("checksums", site.manifest([item]))

    def test_incomplete_builds_are_never_combined(self):
        item = release()
        original = item["assets"]
        alternate = release(revision="900dcafe")["assets"]
        item["assets"] = [alternate[0], alternate[1], original[0], original[3]]
        self.assertEqual(site.manifest([item])["assets"], {
            "arm64": {"dmg": original[0]["browser_download_url"]},
            "amd64": {"zip": original[3]["browser_download_url"]},
        })

    def test_invalid_packages_and_drafts_leave_manifest_empty(self):
        item = release()
        assets = item["assets"]
        assets[0]["size"] = 0
        assets[1]["state"] = "starter"
        assets[2]["browser_download_url"] = "https://other.example/file.dmg"
        assets[3]["name"] = "QingLan-1.0.0-macos-amd64.zip"
        assets.append({"name": "SHA256SUMS.txt"})
        self.assertEqual(site.manifest([item, release(draft=True)]), {})
        self.assertEqual(site.manifest([]), {})

    @patch("scripts.build_site.subprocess.check_output")
    def test_paginated_api(self, gh):
        items = [release(), release("v0.2.0", id=2)]
        gh.return_value = json.dumps([[item] for item in items]).encode()
        self.assertEqual(site.github_releases(site.REPOSITORY), items)


class SiteTests(unittest.TestCase):
    def test_offline_cli_and_clean_output(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            script = root / "scripts" / "build_site.py"
            script.parent.mkdir()
            script.write_bytes(Path(site.__file__).read_bytes())
            for name in ("index.html", ".nojekyll", "private.txt"):
                (root / name).touch()
            for name in ("portal", "demos"):
                (root / name).mkdir()
                (root / name / "asset").touch()
            fixture = root / "releases.json"
            items = [release(), release("v1.2.3-beta.1", revision=None, prerelease=True, id=2)]
            items[1]["assets"].append(asset(items[1]["tag_name"], "SHA256SUMS.txt"))
            fixture.write_text(json.dumps(items), encoding="utf-8")
            out = root / "dist"
            downloads = out / "downloads.json"
            command = [sys.executable, str(script)]
            subprocess.run([*command, "--releases", str(fixture)], check=True, capture_output=True)
            data = json.loads(downloads.read_text())
            self.assertEqual(data, site.manifest(items))
            self.assertEqual(data["releases"][0]["version"], "1.2.3-beta.1")
            self.assertTrue(data["releases"][0]["checksums"].endswith("/SHA256SUMS.txt"))
            (out / "stale.txt").touch()
            subprocess.run(command, check=True, capture_output=True)
            self.assertEqual(json.loads(downloads.read_text()), {})
            files = {p.relative_to(out).as_posix() for p in out.rglob("*") if p.is_file()}
            self.assertEqual(files, {
                "index.html", ".nojekyll", "portal/asset", "demos/asset", "downloads.json"
            })
