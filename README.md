<h1 align="center">
  <img src="portal/QingLan-mark-color.svg" width="80" alt=""><br>
  QingLan
</h1>

<p align="center">
  <strong>给 Mac 菜单栏留点空白</strong><br>
  QingLan 帮你收起菜单栏里不常用的图标。需要时，点一下双箭头就能展开。
</p>

<p align="center">
  <strong>简体中文</strong> · <a href="README.en.md">English</a>
</p>

<p align="center">
  <a href="https://sevenxplanet.github.io/qinglan-portal/#download"><strong>下载 QingLan</strong></a> ·
  <a href="https://sevenxplanet.github.io/qinglan-portal/">访问官网</a> ·
  <a href="https://sevenxplanet.github.io/qinglan-portal/#faq">常见问题</a> ·
  <a href="https://github.com/sevenxplanet/qinglan-portal/releases">所有版本</a>
</p>

<p align="center">
  <img src="demos/zh-Hans/drag-icons.gif" width="840" alt="按住 Command 把月亮图标拖到实线左侧，点双箭头收起。再次展开并把图标拖回双箭头右侧，收起后它依然可见。">
</p>

## 整理菜单栏

点双箭头展开菜单栏，按住 <kbd>⌘ Command</kbd> 拖动图标，就能决定它什么时候出现。

| 使用频率 | 把图标拖到 | 如何查看 |
| --- | --- | --- |
| 经常用 | 双箭头右侧 | 始终可见 |
| 偶尔用 | 实线左侧，有虚线时放在两线之间 | 点双箭头展开 |
| 很少用 | 虚线左侧 | 按住 <kbd>⌥ Option</kbd> 点双箭头 |

右键点双箭头，打开「偏好设置…」，可以按自己的习惯调整菜单栏。

- **持续隐藏**　在「通用」中开启「持续隐藏区域」，按住 <kbd>⌥ Option</kbd> 点双箭头就能看到虚线。放在虚线左侧的图标，平时展开菜单栏时也会保持隐藏。
- **自动收起**　默认 10 秒后收起。鼠标停在菜单栏上或菜单还开着时，QingLan 会等你用完。你可以在「通用」里调整等待时间或选择「从不」。
- **开机启动**　在「通用」中开启「开机启动」，登录 Mac 时 QingLan 会在菜单栏运行，不弹出偏好设置。手动启动时是否显示窗口可以单独设置。
- **按应用整理**　在「图标」中为每个应用指定分区，还能决定新图标出现时直接显示、隐藏，还是先询问你。

## 下载与安装

QingLan 支持 **macOS 15 或更高版本**，适用于 Apple Silicon 和 Intel Mac。

1. 打开苹果菜单 →「关于本机」。如果看到 Apple M 系列芯片，在[官网下载区](https://sevenxplanet.github.io/qinglan-portal/#download)选择 **Apple Silicon**（`arm64`），看到 Intel 处理器则选择 **Intel**（`amd64`）。
2. 打开 DMG 或解压 ZIP，把 `QingLan.app` 拖入「应用程序」。
3. 打开 QingLan，在屏幕顶部的菜单栏找到双箭头，就可以开始整理了。

下载区会标明所选版本的签名和 Apple 公证状态。macOS 可能会阻止打开未经公证的版本。

从 v0.1.7 起，官网版沿用同一张自签证书。请退出 QingLan 后在原位置替换应用。从 v0.1.6 或更早版本升级时，macOS 可能要求重新授予一次辅助功能权限。

从 v0.1.6 起，QingLan 会在启动时和之后每 6 小时静默检查正式版。发现新版时，菜单栏双箭头和「偏好设置 → 关于」会显示红点。右键点按双箭头，选「关于 QingLan」，再点「下载新版本」。安装包校验通过后会保存到「下载」文件夹，红点随即消失。

使用 v0.1.5 时，右键点按双箭头，选择「检查更新…」即可获取新版。更早的版本请从官网下载。

## 权限与帮助

按住 <kbd>⌘</kbd> 手动拖动图标无需授权。要自动移动图标、恢复分区或使用三指拖动，请在「偏好设置…」→「通用」中点「设置权限…」，为 QingLan 开启辅助功能权限。

三指拖动正常时，无需开启输入监控。若手势监听无法启动，且「通用」提示开启输入监控，可在「权限」中点「输入监控」旁的「申请权限…」。

找不到双箭头，或有图标无法移动？请查看[常见问题](https://sevenxplanet.github.io/qinglan-portal/#faq)。也欢迎[反馈问题或建议](https://github.com/sevenxplanet/qinglan-portal/issues)，遇到故障时请附上 macOS 和 QingLan 的版本号。
