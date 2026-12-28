"""Build the static QingLan website with a manifest of public installers."""

import argparse
import json
from pathlib import Path
import re
import shutil
import subprocess
import tempfile


ROOT = Path(__file__).resolve().parents[1]
REPOSITORY = "sevenxplanet/qinglan-portal"
TAG = re.compile(
    r"v?([0-9]+\.[0-9]+\.[0-9]+)(?:-[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*)?"
)


def github_releases(repository):
    pages = json.loads(subprocess.check_output([
        "gh", "api", "--paginate", "--slurp", f"repos/{repository}/releases?per_page=100"
    ]))
    return [release for page in pages for release in page]


def release_entry(release, repository):
    tag = release["tag_name"]
    match = TAG.fullmatch(tag)
    if not match:
        return {}

    version = tag.removeprefix("v")
    # Published packages retain the whole tag, including a beta suffix.
    # Older CircleCI artifacts use the numeric version and a short commit.
    package_name = re.compile(
        rf"QingLan-({re.escape(version)}|{re.escape(match[1])}-[0-9a-f]{{8}})"
        r"-macos-(arm64|amd64)\.(dmg|zip)"
    )
    base = f"https://github.com/{repository}/releases"
    builds = {}
    checksums = None
    for asset in release.get("assets", []):
        name = asset["name"]
        if asset.get("state") != "uploaded" or asset.get("size", 0) <= 0:
            continue
        url = asset.get("browser_download_url")
        if url != f"{base}/download/{tag}/{name}":
            continue
        if name == "SHA256SUMS.txt":
            checksums = url
        elif package := package_name.fullmatch(name):
            build, arch, kind = package.groups()
            assets = builds.setdefault(build, {})
            assets.setdefault(arch, {})[kind] = url

    if not builds:
        return {}

    # Keep architectures and formats from one CircleCI build. Prefer broad
    # coverage, then DMGs, then ZIPs. Prefer tag filenames on ties.
    def coverage(build):
        assets = builds[build]
        return (
            len(assets),
            sum("dmg" in a for a in assets.values()),
            sum(len(a) for a in assets.values()),
            build == version,
        )

    entry = {
        "version": version,
        "prerelease": release["prerelease"],
        "releaseUrl": f"{base}/tag/{tag}",
        "assets": builds[max(builds, key=coverage)],
    }
    if checksums:
        entry["checksums"] = checksums
    return entry


def manifest(releases, repository=REPOSITORY):
    def published(release):
        return (
            release.get("published_at") or release.get("created_at") or "",
            release["id"],
        )

    # Treat v1.2.3 and 1.2.3 as the same version. Retain the newest usable
    # stable release for each version, falling back to a preview if needed.
    def priority(release):
        return not release["prerelease"], published(release)

    public = (release for release in releases if not release["draft"])
    selected = {}
    for release in sorted(public, key=priority, reverse=True):
        version = release["tag_name"].removeprefix("v")
        if version in selected:
            continue
        entry = release_entry(release, repository)
        if entry:
            selected[version] = (published(release), entry)

    if not selected:
        return {}
    _, primary = next(iter(selected.values()))
    history = sorted(selected.values(), key=lambda pair: pair[0], reverse=True)
    return {**primary, "releases": [entry for _, entry in history]}


def build_site(root, downloads):
    out = root / "dist"
    with tempfile.TemporaryDirectory(dir=root) as temp:
        stage = Path(temp) / "dist"
        stage.mkdir()
        for name in ("index.html", ".nojekyll"):
            shutil.copy2(root / name, stage / name)
        for name in ("portal", "demos"):
            shutil.copytree(root / name, stage / name)
        (stage / "downloads.json").write_text(
            json.dumps(downloads, indent=2) + "\n", encoding="utf-8"
        )
        if out.exists():
            shutil.rmtree(out)
        stage.rename(out)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group()
    source.add_argument("--repository", help="Fetch releases from OWNER/REPO via gh")
    source.add_argument("--releases", type=Path, help="Read a GitHub Releases JSON array")
    args = parser.parse_args()
    if args.repository:
        downloads = manifest(github_releases(args.repository), args.repository)
    elif args.releases:
        downloads = manifest(json.loads(args.releases.read_text(encoding="utf-8-sig")))
    else:
        downloads = {}
    build_site(ROOT, downloads)
    print("Built dist with", downloads.get("version", "no public installers"))


if __name__ == "__main__":
    main()
