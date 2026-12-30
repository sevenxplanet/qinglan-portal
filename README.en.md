<h1 align="center">
  <img src="portal/QingLan-mark-color.svg" width="80" alt=""><br>
  QingLan
</h1>

<p align="center">
  <strong>Give your Mac menu bar some space</strong><br>
  QingLan hides the icons you rarely use. Click the double arrow to bring them back.
</p>

<p align="center">
  <a href="README.md">简体中文</a> · <strong>English</strong>
</p>

<p align="center">
  <a href="https://sevenxplanet.github.io/qinglan-portal/#download"><strong>Download QingLan</strong></a> ·
  <a href="https://sevenxplanet.github.io/qinglan-portal/">Website</a> ·
  <a href="https://sevenxplanet.github.io/qinglan-portal/#faq">FAQ</a> ·
  <a href="https://github.com/sevenxplanet/qinglan-portal/releases">All releases</a>
</p>

<p align="center">
  <img src="demos/en/drag-icons.gif" width="840" alt="Hold Command and drag the moon icon to the left of the solid line. Click the double arrow to hide it. Expand the bar and drag the moon back to the right of the arrow to keep it visible.">
</p>

## Organize your menu bar

Click the double arrow to expand the menu bar. Hold <kbd>⌘ Command</kbd> and drag an icon to choose when it appears.

| How often you use it | Where to drop it | How to see it |
| --- | --- | --- |
| Often | To the right of the double arrow | Always visible |
| Sometimes | To the left of the solid line, between the two lines if both appear | Click the double arrow |
| Rarely | To the left of the dashed line | Hold <kbd>⌥ Option</kbd> and click the double arrow |

Right-click the double arrow and choose **Settings…** to customize how QingLan works.

- **Keep icons hidden.** In **General**, turn on **Always hidden section**. Hold <kbd>⌥ Option</kbd> and click the double arrow to reveal the dashed line. Icons to its left stay hidden when you expand the bar with a regular click.
- **Hide icons automatically.** QingLan waits 10 seconds by default. If your pointer is over the menu bar or a menu is open, it waits until you’re done. Go to **General → Hide icons again** to change the delay or choose **Never**.
- **Launch at login.** Turn on **General → Launch at login** to start QingLan in the menu bar without opening Settings. You can choose separately whether Settings opens when you start QingLan manually.
- **Organize by app.** In **Icons**, choose a section for each app. You can also tell QingLan to show new icons, hide them, or ask you each time.

## Download and install

QingLan runs on Apple silicon and Intel Macs with **macOS 15 or later**.

1. Open the Apple menu and choose **About This Mac**. On the [download page](https://sevenxplanet.github.io/qinglan-portal/#download), choose **Apple Silicon** (`arm64`) for an Apple M-series chip or **Intel** (`amd64`) for an Intel processor.
2. Open the DMG or unzip the ZIP file, then drag `QingLan.app` into **Applications**.
3. Open QingLan and look for the double arrow in the menu bar at the top of your screen.

The download page shows the signing and Apple notarization status of the selected version. macOS may block versions that Apple hasn’t notarized.

Starting with v0.1.7, QingLan uses the same self-signed certificate for each release. Quit QingLan and replace the app in its original location. When upgrading from v0.1.6 or earlier, you may need to grant Accessibility access once more.

Starting with v0.1.6, QingLan silently checks for stable releases at launch and every six hours. A red dot on the menu bar arrow and **Settings → About** indicates an update. Right-click the arrow, choose **About QingLan**, then click **Download Update**. The dot disappears once QingLan verifies the installer and saves it in Downloads.

On v0.1.5, right-click the arrow and choose **Check for Updates…** to get the new version. For earlier versions, download the latest installer from the website.

## Permissions and help

You can drag icons while holding <kbd>⌘</kbd> without granting any permissions. To move icons automatically, restore sections or drag with three fingers, open **Settings… → General**, click **Allow Access…**, and grant QingLan Accessibility access.

If three-finger drag works, you can leave Input Monitoring off. If gesture detection fails and **General** suggests Input Monitoring, open **Permissions** and click **Request Access…** next to **Input Monitoring**.

Can’t find the double arrow or move an icon? Check the [FAQ](https://sevenxplanet.github.io/qinglan-portal/#faq). You can also [report a problem or suggest a feature](https://github.com/sevenxplanet/qinglan-portal/issues). For bug reports, please include your macOS and QingLan versions.
