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
  const guides = [...document.querySelectorAll('.guide-list article')].map(entry => {
    const image = new Image();
    image.fetchPriority = 'low';
    const name = document.createElement('span');
    const caption = document.createElement('span');
    find('#demo-name').append(name);
    find('#demo-text').append(caption);
    return { entry, image, name, caption, demo: entry.querySelector('button').dataset.demo };
  });
  let current = 0;

  function showDemo(index) {
    current = (index + guides.length) % guides.length;
    guides.forEach(({ name, caption }, i) => {
      name.setAttribute('aria-hidden', i !== current);
      caption.setAttribute('aria-hidden', i !== current);
    });
    find('#progress').textContent = (current + 1) + ' / ' + guides.length;
    const { image } = guides[current];
    if (image.complete && !image.naturalWidth) image.src = image.src; // Retry a failed preload.
    tutorial.replaceChildren(image);
    if (!player.open) player.showModal();
    player.scrollTop = 0;
  }

  document.querySelectorAll('[data-demo]').forEach(button => {
    button.addEventListener('click', () => {
      showDemo(guides.findIndex(guide => guide.demo === button.dataset.demo));
    });
  });
  find('#previous').onclick = () => showDemo(current - 1);
  find('#next').onclick = () => showDemo(current + 1);
  player.addEventListener('click', event => {
    const rect = player.getBoundingClientRect();
    if (event.target === player && (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom)) player.close();
  });
  player.addEventListener('keydown', event => {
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

  function localize() {
    document.documentElement.lang = language.value;
    document.title = en() ? 'QingLan · Menu bar manager for Mac' : title;
    translated.forEach((element, i) => {
      element.textContent = en() ? element.dataset.en : chinese[i];
    });
    for (const { entry, image, name, caption, demo } of guides) {
      name.textContent = entry.querySelector('h3').textContent;
      caption.textContent = entry.querySelector('p').textContent;
      image.alt = name.textContent;
      image.src = 'demos/' + language.value + '/' + demo + '.gif';
    }
    after.querySelectorAll(':scope > div').forEach(el => el.remove());
    for (const source of document.querySelectorAll('.before > div:not(.chevrons)')) {
      const clone = source.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      after.insertBefore(clone, source.matches('.system') ? null : fold);
    }
    setFoldLabel();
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
