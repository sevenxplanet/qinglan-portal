# QingLan 官网

QingLan 是一款适用于 macOS 15 及以上版本的菜单栏管理工具。按住 ⌘ 拖动图标即可调整常驻位置，点双箭头可展开或收起隐藏区。

[访问官网](https://sevenxplanet.github.io/qinglan-portal/) · [下载与历史版本](https://github.com/sevenxplanet/qinglan-portal/releases) · [问题反馈](https://github.com/sevenxplanet/qinglan-portal/issues)

## 本地预览与测试

网站使用静态 HTML、CSS 和 JavaScript。用 Python 3.12 在仓库根目录运行以下命令，打开 [本地预览](http://localhost:8000/)。

```sh
python -m unittest discover -s tests -v
python scripts/build_site.py
python -m http.server 8000 --bind 127.0.0.1 --directory dist
```

默认构建完全离线，重新生成 `dist/`，下载清单为空。要预览有安装包的页面，将本仓库 GitHub Releases API 响应数组保存为 `releases.json`，再用 `python scripts/build_site.py --releases releases.json` 构建。

## 发布到 GitHub Pages

首次部署时，在 **Settings → Pages → Source** 选择 **GitHub Actions**。[Deploy QingLan Portal](.github/workflows/pages.yml) 在推送到 `main`、收到 `release-published` 仓库事件或手动运行时触发。工作流测试并构建 `main` 上的站点，读取本仓库的公开版本，仅发布 `dist/`。

手动新增、修改或撤回 Release 后，请在 **Actions → Deploy QingLan Portal → Run workflow** 重新部署，以刷新下载链接。

## 下载清单

[构建脚本](scripts/build_site.py) 生成 `downloads.json`。没有可用安装包时，清单为 `{}`。有安装包时，顶层默认推荐最新正式版，只有测试版时推荐最新测试版。

- 每个版本包含 `version`、`prerelease`、`releaseUrl` 和 `assets`。若发布了 `SHA256SUMS.txt`，`checksums` 指向该文件。
- `notarized` 按版本记录 Apple 公证状态。仅当发布说明中的公证标记与两种架构的四个安装包及校验文件的 SHA-256 摘要一致时，网站才显示已公证。保留原有本地签名说明的版本显示未公证，信息不足时显示尚未确认。
- `assets` 按 `arm64`（Apple Silicon）和 `amd64`（Intel）分组，组内仅列出实际可用的 `dmg` 和 `zip` 下载链接。同一版本不混用不同构建的文件。
- 顶层 `releases` 数组按发布时间从新到旧列出所有可下载版本，包含推荐版和测试版。移除标签开头的 `v` 后，同一版本优先保留正式版，同类保留最新发布的一条。

安装包命名示例为 `QingLan-1.2.3-macos-arm64.dmg` 和 `QingLan-1.2.3-beta.1-macos-amd64.zip`。构建脚本也兼容版本号后带 8 位提交哈希的旧版安装包。
