'use strict';

(() => {
  const panel = document.getElementById('packages');
  const repo = 'https://github.com/sevenxplanet/qinglan-portal/releases/';
  const copy = (zh, en) => document.documentElement.lang === 'en' ? en : zh;
  let releases = [];
  let selected = 0;
  let failed = false;

  function element(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }

  function link(container, url, text, accessibleName) {
    if (!url || !url.startsWith(repo)) return;
    const anchor = element('a', text, 'text-link');
    anchor.href = url;
    if (accessibleName) anchor.setAttribute('aria-label', accessibleName);
    container.append(anchor);
  }

  function render() {
    const current = releases[selected];
    if (!current) {
      const empty = copy('暂无公开安装包', 'There are no public installers yet.');
      const error = copy('未能读取下载列表，请前往「所有版本」查看。', 'Could not load downloads. Check All releases.');
      panel.replaceChildren(element('p', failed ? error : empty));
      return;
    }

    const versionRow = element('label', copy('版本', 'Version'), 'versions');
    const picker = element('select');
    for (const [index, release] of releases.entries()) {
      const suffix = release.prerelease ? copy(' · 预发布版', ' · Pre-release') : '';
      picker.add(new Option('v' + release.version + suffix, index));
    }
    picker.value = String(selected);
    picker.addEventListener('change', () => {
      selected = picker.selectedIndex;
      render();
      panel.querySelector('select').focus({preventScroll: true});
    });
    versionRow.append(picker);
    panel.replaceChildren(versionRow);

    for (const [arch, name] of [['arm64', 'Apple Silicon'], ['amd64', 'Intel']]) {
      const files = current.assets[arch];
      if (!files) continue;
      const row = element('div', '', 'package');
      const buttons = element('div', '', 'package-links');
      for (const format of ['dmg', 'zip']) {
        const label = format.toUpperCase();
        link(buttons, files[format], label + ' ↓', copy('下载 ', 'Download ') + name + ' ' + label);
      }
      row.append(element('strong', name), buttons);
      panel.append(row);
    }
    const extras = element('div', '', 'file-links');
    link(extras, current.releaseUrl, copy('版本详情', 'Release details'));
    link(extras, current.checksums, copy('SHA-256 校验和', 'SHA-256 checksums'));
    panel.append(extras, element('p', copy('安装包采用本地签名，未经 Apple 公证。',
      'Installers are signed locally and have not been notarized by Apple.')));
  }

  document.getElementById('language').addEventListener('change', render);
  fetch('downloads.json', {cache: 'no-cache'})
    .then(response => {
      if (!response.ok) throw new Error('Manifest unavailable');
      return response.json();
    })
    .then(data => {
      releases = data.releases || [];
      selected = Math.max(0, releases.findIndex(entry => entry.version === data.version));
      render();
    })
    .catch(() => {
      releases = [];
      failed = true;
      render();
    });
})();
