'use strict';

(() => {
  const find = selector => document.querySelector(selector);
  const language = find('#language');
  const translated = [...document.querySelectorAll('[data-en]')];
  const chinese = translated.map(element => element.textContent);
  const title = document.title;
  const en = () => language.value === 'en';
  const menu = find('.hamburger');
  const player = find('#player');
  const tutorial = find('#tutorial');
  const zoom = find('#zoom');
  const demos = [...player.querySelectorAll('[data-clip]')].map((name, index) => {
    const image = new Image();
    image.fetchPriority = 'low';
    return { image, name, caption: find('#demo-text').children[index] };
  });
  let current = 0;

  function setZoom(expanded, x = .5, y = .5) {
    zoom.setAttribute('aria-expanded', expanded);
    tutorial.tabIndex = expanded ? 0 : -1;
    if (expanded) {
      // Keep the point the viewer clicked in view, even on a narrow screen.
      tutorial.scrollLeft = x * tutorial.scrollWidth - tutorial.clientWidth / 2;
      tutorial.scrollTop = y * tutorial.scrollHeight - tutorial.clientHeight / 2;
    } else {
      tutorial.scrollTo(0, 0);
    }
  }

  const zoomed = () => zoom.getAttribute('aria-expanded') === 'true';
  zoom.onclick = () => setZoom(!zoomed());
  tutorial.addEventListener('click', event => {
    if (event.target.tagName !== 'IMG') return;
    const rect = event.target.getBoundingClientRect();
    setZoom(!zoomed(), (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
  });
  player.addEventListener('cancel', event => {
    if (zoomed()) {
      event.preventDefault();
      setZoom(false);
    }
  });

  function showDemo(index) {
    setZoom(false);
    current = (index + demos.length) % demos.length;
    demos.forEach(({ name, caption }, i) => {
      name.setAttribute('aria-hidden', i !== current);
      caption.setAttribute('aria-hidden', i !== current);
    });
    find('#progress').textContent = (current + 1) + ' / ' + demos.length;
    const { image } = demos[current];
    if (image.complete && !image.naturalWidth) image.src = image.src; // Retry a failed preload.
    tutorial.replaceChildren(image);
    if (!player.open) player.showModal();
    player.scrollTop = 0;
  }

  document.querySelectorAll('button[aria-controls="player"]').forEach(button => {
    button.addEventListener('click', () => showDemo(0));
  });
  find('#previous').onclick = () => showDemo(current - 1);
  find('#next').onclick = () => showDemo(current + 1);
  player.addEventListener('click', event => {
    if (event.target !== player) return;
    const rect = player.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) player.close();
  });
  player.addEventListener('keydown', event => {
    if (event.target === tutorial && zoomed()) return;
    if (event.key === 'ArrowLeft') showDemo(current - 1);
    if (event.key === 'ArrowRight') showDemo(current + 1);
  });

  menu.addEventListener('click', () => {
    menu.setAttribute('aria-expanded', menu.getAttribute('aria-expanded') !== 'true');
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) menu.setAttribute('aria-expanded', 'false');
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
      menu.setAttribute('aria-expanded', 'false');
      menu.focus();
    }
  });

  const comparison = find('.comparison');
  const fold = find('#fold');
  const trails = find('.trails');
  const apps = [...document.querySelectorAll('.before .apps .icon')];
  const after = find('.after');

  function drawRoutes() {
    const rect = trails.getBoundingClientRect();
    const target = fold.getBoundingClientRect();
    const end = target.left + target.width / 2 - rect.left;
    const h = rect.height;
    const fragment = document.createDocumentFragment();
    for (const app of [...apps, find('.before .chevrons')]) {
      const icon = app.getBoundingClientRect();
      if (!icon.width) continue;
      const x = icon.left + icon.width / 2 - rect.left;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', 'M ' + x + ' 0 C ' + x + ' ' + h * .64 + ', ' +
        end + ' ' + h * .38 + ', ' + end + ' ' + h);
      fragment.append(path);
    }
    trails.replaceChildren(fragment);
  }

  function setFoldLabel() {
    const open = fold.getAttribute('aria-expanded') === 'true';
    fold.setAttribute('aria-label', en() ? (open ? 'Hide icons' : 'Show icons') : (open ? '收起图标' : '展开图标'));
  }
  fold.addEventListener('click', () => {
    const expand = fold.getAttribute('aria-expanded') !== 'true';
    fold.setAttribute('aria-expanded', expand);
    comparison.classList.add('tried');
    find('#fold-status').textContent = en() ? (expand ? 'Icons revealed' : 'Icons hidden') :
      (expand ? '图标已展开' : '图标已收起');
    setFoldLabel();
  });

  const preview = find('#guide-preview');
  const guideToggle = find('#guide-toggle');
  const modes = document.querySelectorAll('[data-guide-mode]');

  function showGuideMode(mode) {
    preview.dataset.mode = mode;
    modes.forEach(button => button.setAttribute('aria-pressed', button.dataset.guideMode === mode));
    const folded = mode === 'folded';
    guideToggle.setAttribute('aria-expanded', !folded);
    guideToggle.setAttribute('aria-label', en() ? (folded ? 'Expand icons' : 'Collapse icons') :
      (folded ? '展开图标' : '折叠图标'));
    const status = {
      folded: en() ? 'Only E and F are visible.' : '已折叠，仅显示 E 和 F。',
      expanded: en() ? 'C, D, E and F are visible.' : '已展开，显示 C、D、E 和 F。',
      all: en() ? 'All six icons are visible.' : '已显示全部六个图标。'
    };
    find('#guide-status').textContent = status[mode];
  }
  modes.forEach(button => button.addEventListener('click', () => showGuideMode(button.dataset.guideMode)));
  guideToggle.addEventListener('click', event => {
    const mode = preview.dataset.mode;
    if (event.altKey) showGuideMode(mode === 'all' ? 'expanded' : 'all');
    else showGuideMode(mode === 'folded' ? 'expanded' : 'folded');
  });

  function localize() {
    document.documentElement.lang = language.value;
    document.title = en() ? 'QingLan · Menu bar manager for Mac' : title;
    translated.forEach((element, i) => {
      element.textContent = en() ? element.dataset.en : chinese[i];
    });
    for (const { image, name } of demos) {
      image.alt = name.textContent;
      image.src = 'demos/' + language.value + '/' + name.dataset.clip + '.gif';
    }
    after.querySelectorAll(':scope > div').forEach(el => el.remove());
    for (const source of document.querySelectorAll('.before > div:not(.chevrons)')) {
      const clone = source.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      after.insertBefore(clone, source.matches('.system') ? null : fold);
    }
    setFoldLabel();
    showGuideMode(preview.dataset.mode);
    requestAnimationFrame(drawRoutes);
  }
  try {
    const saved = localStorage.getItem('qinglan-language');
    if (saved === 'en' || saved === 'zh-Hans') language.value = saved;
  } catch { /* A blocked storage backend should not prevent switching languages. */ }
  language.addEventListener('change', () => {
    localize();
    try { localStorage.setItem('qinglan-language', language.value); } catch { /* Session only. */ }
  });
  localize();
  new ResizeObserver(drawRoutes).observe(comparison);
  document.fonts.ready.then(drawRoutes);
})();
