/* ═══════════════════════════════════════════════════════════
   Alva · Prototypes — single-page shell

   Routing is the hash, and nothing else:

     #/                 the list
     #/alpha-radar      that prototype, running

   On a desktop the list and the prototype are on screen together, so
   "#/" immediately resolves to the newest prototype — an empty right
   half is never a useful state. On a phone the two are separate views
   and the hash is a real history entry, so the system back gesture
   returns to the list without this page inventing a back button.

   Each prototype is mounted in its own iframe, sized to exactly one
   phone screen. That is what keeps this a single page: the prototypes
   keep their own document, their own CSS and their own globals, and can
   never collide with each other or with the shell.

   Which phone screen is the device switcher's business — see DEVICES.
   It is global on purpose: the size outlives the prototype you picked
   it on, so you can carry one size across the whole gallery.

   ── To add a prototype ──
   Drop its page in this folder and append one entry to PROTOTYPES.
   Nothing else needs to change, and it cannot affect an existing one.

   ── To add a device ──
   Append one entry to DEVICES. The segments, the readout, the stage
   fit and the metrics handed to the prototype all read from it.
   ═══════════════════════════════════════════════════════════ */

(function () {
  'use strict';

  const PROTOTYPES = [
    {
      title: 'Onboarding v4 · Create your first thesis',
      subtitle: 'Landing motion in four segments: Alva trades your thesis (the return grows), it reads the market (Signals), the signals fuse into the Overview, then the Leaderboard. Landing only for now.',
      edited: '2026-12-01',
      slug: 'thesis-onboarding-v4',
      href: 'onboarding/index.html?intro=v4&v=10',
      resetOnRestart: true,
      meta: 'Mobile · Draft · 9 steps + 6-step guide',
      figma: {
        label: 'Thesis MVP · Onboarding v4',
        url: 'https://www.figma.com/design/EHag6olZJxmlkf1hbAzSi7/Thesis-MVP?node-id=17617-186252',
      },
    },
    {
      title: 'iPhone Duo 适配',
      subtitle: 'Every Thesis page on iPhone Duo: outer and inner screens, Book, Split View and Picture in Picture, each at four turns.',
      edited: '2026-11-25',
      slug: 'iphone-duo',
      href: 'iphone-duo/index.html',
      page: true,   // its own full page (device, screen tabs, page list): the row opens it instead of mounting it in the phone
      meta: 'iPhone Duo · 13 pages · 6 screens × 4 turns',
      figma: {
        label: 'Thesis MVP · Duo 适配总表',
        url: 'https://www.figma.com/design/EHag6olZJxmlkf1hbAzSi7/Thesis-MVP?node-id=17123-135811',
      },
    },
    {
      title: 'onboarding-signal',
      subtitle: 'Log in, explore theses and signals, choose people, bookmark, and continue to For You.',
      edited: '2026-10-28',
      slug: 'thesis-onboarding',
      href: 'onboarding/index.html?v=21',
      resetOnRestart: true,
      meta: 'Mobile · Complete onboarding flow',
      figma: {
        label: 'Thesis MVP · Onboarding',
        url: 'https://www.figma.com/design/EHag6olZJxmlkf1hbAzSi7/Thesis-MVP?node-id=12552-199268',
      },
    },
    {
      title: 'onboarding-signal · Guided',
      subtitle: 'Three steps play automatically: one thesis, Alva analysis, then a live signal list. Each heading appears before its content.',
      edited: '2026-10-28',
      slug: 'thesis-onboarding-guided',
      href: 'onboarding/index.html?intro=guided&v=23',
      resetOnRestart: true,
      meta: 'Mobile · Automatic three-step introduction',
      figma: {
        label: 'Thesis MVP · Onboarding',
        url: 'https://www.figma.com/design/EHag6olZJxmlkf1hbAzSi7/Thesis-MVP?node-id=12807-289136',
      },
    },
    {
      title: 'onboarding-signal · Track',
      subtitle: 'Log in, follow people, bookmark their theses; the last bookmarked card stays while Alva analyzes it, then notifications and portfolio.',
      edited: '2026-10-29',
      slug: 'thesis-onboarding-track',
      href: 'onboarding/index.html?intro=track&v=19',
      resetOnRestart: true,
      meta: 'Mobile · Bookmark, then analysis in place',
      figma: {
        label: 'Thesis MVP · Onboarding · Section 18',
        url: 'https://www.figma.com/design/EHag6olZJxmlkf1hbAzSi7/Thesis-MVP?node-id=13105-104304',
      },
    },
    {
      title: 'Thesis · Generating signals',
      subtitle: 'Detail page right after creating a thesis: the Signals list is still being generated — shimmering placeholders and a step line that keeps changing.',
      edited: '2026-10-30',
      slug: 'thesis-generating',
      href: 'thesis-generating.html?v=10',
      meta: 'Mobile · Detail · loading state',
      figma: {
        label: 'Thesis MVP · Detail · signals generating',
        url: 'https://www.figma.com/design/EHag6olZJxmlkf1hbAzSi7/Thesis-MVP?node-id=12454-331346',
      },
    },
    {
      title: 'Thesis · Navigation motion',
      subtitle: 'For You, thesis detail and history, profile and ticker.',
      edited: '2026-10-22',
      slug: 'thesis-motion',
      href: 'thesis-motion.html?v=26',
      meta: 'Mobile · 5 screens',
      figma: {
        label: 'Feed Mobile MVP · For You / V5',
        url: 'https://www.figma.com/design/EHag6olZJxmlkf1hbAzSi7/Feed-Mobile-MVP?node-id=5742-114415',
      },
    },
    {
      title: 'Thesis',
      subtitle: 'Theses, sources, people and the markets they follow.',
      edited: '2026-09-16',
      slug: 'mvp-social',
      href: 'mvp.html?feed=social&v=91',
      meta: 'Mobile · For You · Search · Me',
      figma: {
        label: 'Feed Mobile MVP · Thesis',
        url: 'https://www.figma.com/design/EHag6olZJxmlkf1hbAzSi7/Feed-Mobile-MVP?node-id=5851-100223',
      },
    },
    {
      title: 'MVP onboarding',
      subtitle: 'Pick the tickers, themes, and people you want Alva to follow, then land in the MVP feed with context-ready alerts.',
      edited: '2026-08-31',
      href: 'mvp-onboarding.html',
      meta: 'Mobile · 4 screens · search + selection + login',
      figma: {
        label: 'Feed Mobile MVP · onboarding',
        url: 'https://www.figma.com/design/EHag6olZJxmlkf1hbAzSi7/Feed-Mobile-MVP?node-id=545-63760',
      },
    },
    {
      title: 'Alpha Radar mobile onboarding',
      subtitle: 'Build an Alpha Radar from FinTwit accounts, key figures, podcasts, news, and earnings. Collection cards open a member sheet.',
      edited: '2026-08-18',
      href: 'alpha-radar.html',
      meta: 'Mobile · 8 screens',
      figma: {
        label: 'Alpha Radar onboarding',
        url: 'https://www.figma.com/design/DJ9Acp13FruTilsTdrE0id/Draft?node-id=13241-205457',
      },
    },
    {
      title: 'Immersive onboarding',
      subtitle: 'FinTwit Digest path — welcome, pick a task, choose who Alva reads, confirm, first digest. Native-feeling iOS transitions.',
      edited: '2026-08-06',
      href: 'onboarding.html',
      meta: 'Mobile · 6 screens',
      figma: {
        label: 'Onboarding · Production v4 · FinTwit path',
        url: 'https://www.figma.com/design/A4jIwN4EMWr0fJVVGmCIsr/Mobile?node-id=1355-5243',
      },
    },
    {
      title: 'MVP',
      subtitle: 'The MVP end to end: the For You feed, Market, Alva and Me, plus the three things a card opens — its sources, a ticker, and the chart fullscreen. One switch puts all of it in dark mode.',
      edited: '2026-09-09',
      href: 'mvp.html',
      meta: 'Mobile · 4 screens · 3 overlays',
      figma: {
        label: 'Feed Mobile MVP · ⭐️ MVP',
        url: 'https://www.figma.com/design/EHag6olZJxmlkf1hbAzSi7/Feed-Mobile-MVP?node-id=1496-32177',
      },
    },
  ];

  /* ──────────────────────────────
     Devices

     Logical CSS pixels, portrait. Insets, platform chrome, camera cutout,
     bezel and corner geometry travel as one device record, so changing a
     model is more than resizing the iframe. The Android set covers the
     high-volume Galaxy A line, Samsung's large flagship and Xiaomi's global
     volume model; their viewport values are the physical panel resolution
     normalized to common Android density buckets.
     ────────────────────────────── */

  const DEVICES = [
    { id: 'iphone-17', name: 'iPhone 17', w: 402, h: 874, safeTop: 62, safeBottom: 34, platform: 'ios', cutout: 'island', nav: 'gesture', bezel: 16, phoneRadius: 68, screenRadius: 54, screenStroke: 6 },
    { id: 'iphone-air', name: 'iPhone Air', w: 420, h: 912, safeTop: 62, safeBottom: 34, platform: 'ios', cutout: 'island', nav: 'gesture', bezel: 16, phoneRadius: 68, screenRadius: 54, screenStroke: 6 },
    { id: 'iphone-17-pro-max', name: 'iPhone 17 Pro Max', w: 440, h: 956, safeTop: 62, safeBottom: 34, platform: 'ios', cutout: 'island', nav: 'gesture', bezel: 16, phoneRadius: 68, screenRadius: 54, screenStroke: 6 },
    { id: 'galaxy-a16-5g', name: 'Galaxy A16 5G', w: 412, h: 892, safeTop: 32, safeBottom: 24, platform: 'android', cutout: 'drop', nav: 'gesture', bezel: 11, phoneRadius: 46, screenRadius: 36, screenStroke: 4 },
    { id: 'galaxy-s25-ultra', name: 'Galaxy S25 Ultra', w: 412, h: 915, safeTop: 32, safeBottom: 24, platform: 'android', cutout: 'punch', nav: 'gesture', bezel: 8, phoneRadius: 34, screenRadius: 26, screenStroke: 4 },
    { id: 'redmi-14c', name: 'Redmi 14C', w: 360, h: 820, safeTop: 32, safeBottom: 24, platform: 'android', cutout: 'drop', nav: 'gesture', bezel: 11, phoneRadius: 48, screenRadius: 38, screenStroke: 5 },
  ];

  const SAFE_TOP_VARS = ['--status-h', '--sb-h'];
  const SAFE_BOTTOM_VARS = ['--home-h'];

  const DEVICE_KEY = 'alva.prototypes.device';
  const APPEARANCE_KEY = 'alva-mvp-appearance';
  const LEGACY_THEME_KEY = 'alva-mvp-theme';
  const byId = new Map(DEVICES.map(d => [d.id, d]));

  /* newest edit first, so the thing you were just working on is on top */
  const items = PROTOTYPES
    .slice()
    .sort((a, b) => b.edited.localeCompare(a.edited))
    .map(p => Object.assign({ slug: p.href.replace(/\.html?$/i, '') }, p));

  const bySlug = new Map(items.map(p => [p.slug, p]));

  /* ──────────────────────────────
     Edited-time formatting — relative while it is still fresh (how
     design tools phrase it), absolute once it is not
     ────────────────────────────── */

  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  }

  function formatEdited(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const then = new Date(y, m - 1, d);
    const days = Math.round((startOfDay(new Date()) - startOfDay(then)) / 86400000);

    if (days <= 0) return 'Edited today';
    if (days === 1) return 'Edited yesterday';
    if (days < 7) return `Edited ${days} days ago`;
    if (days < 14) return 'Edited last week';

    const sameYear = then.getFullYear() === new Date().getFullYear();
    return `Edited ${MONTHS[m - 1]} ${d}` + (sameYear ? '' : `, ${y}`);
  }

  /* ──────────────────────────────
     Render the list
     ────────────────────────────── */

  const listEl = document.getElementById('protoList');
  const rows = new Map();

  items.forEach(p => {
    const row = document.createElement('a');
    row.className = 'proto-item';
    row.href = p.page ? p.href : `#/${p.slug}`;
    row.setAttribute('aria-current', 'false');

    const meta = [formatEdited(p.edited)];
    if (p.meta) meta.push(p.meta);

    row.innerHTML = `
      <span class="pi-body">
        <span class="pi-title"></span>
        <span class="pi-sub"></span>
        <span class="pi-meta">${meta.join('<span class="dot">·</span>')}</span>
      </span>
      <span class="pi-go"><img src="assets/icon-arrow-right.svg" alt=""></span>`;

    row.querySelector('.pi-title').textContent = p.title;
    row.querySelector('.pi-sub').textContent = p.subtitle;

    /* a plain hash link already navigates; this only records that the
       move came from a click, so focus can be handed to the prototype
       and its own keyboard shortcuts (← / Esc) start working at once */
    /* Choosing a prototype from the list always starts it fresh, like
       Restart: the next route mounts it forced; clicking the one already
       showing restarts it in place (no hash change happens then). */
    row.addEventListener('click', () => {
      focusOnMount = true;
      if (mounted === p.slug && slugFromHash() === p.slug) { mount(p, true); return; }
      restartOnRoute = true;
    });

    rows.set(p.slug, row);
    listEl.appendChild(row);
  });

  /* ──────────────────────────────
     Filtering

     The query matches the title, the subtitle and the meta line — everything
     the row actually shows — so what you searched for is visible in what
     came back, rather than a row matching on something you cannot see.

     Filtering never touches what is mounted. A prototype you are looking at
     stays on the stage even when the query hides its row: this is a way to
     find things, not a way to navigate, and unmounting the stage because a
     search box no longer lists it would be the search deciding something it
     was not asked about.
     ────────────────────────────── */

  const searchEl = document.getElementById('protoSearch');
  const emptyEl = document.getElementById('protoEmpty');
  const footEl = document.getElementById('sbFoot');
  const total = items.length;

  const haystack = new Map(items.map(p =>
    [p.slug, `${p.title} ${p.subtitle} ${p.meta || ''}`.toLowerCase()]));

  function filterList() {
    const q = searchEl.value.trim().toLowerCase();
    let shown = 0;

    rows.forEach((row, slug) => {
      const hit = !q || haystack.get(slug).includes(q);
      row.hidden = !hit;
      if (hit) shown++;
    });

    emptyEl.hidden = shown > 0;
    if (!shown) emptyEl.textContent = `No prototypes match “${searchEl.value.trim()}”`;

    footEl.textContent = q
      ? `${shown} of ${total} prototype${total === 1 ? '' : 's'}`
      : `${total} prototype${total === 1 ? '' : 's'} · more will appear here as they are built`;
  }

  searchEl.addEventListener('input', filterList);
  searchEl.addEventListener('keydown', e => {
    /* Esc clears rather than a button in the field doing it */
    if (e.key === 'Escape' && searchEl.value) {
      e.preventDefault();
      searchEl.value = '';
      filterList();
    }
  });

  filterList();

  /* ──────────────────────────────
     Mounting
     ────────────────────────────── */

  const shell = document.getElementById('shell');
  const stage = document.getElementById('stage');
  const screenEl = document.getElementById('phoneScreen');
  const restartPill = document.getElementById('restartPill');
  const figmaPill = document.getElementById('figmaPill');
  const figmaPillText = document.getElementById('figmaPillText');
  const themePill = document.getElementById('themePill');
  const themeLabel = document.getElementById('themeLabel');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const systemTheme = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  const BASE_TITLE = 'Alva · Mobile prototypes';
  let mounted = null;        // slug currently in the iframe
  let focusOnMount = false;
  let appearance = readAppearance();
  let onboardingHandoff = null;
  let handoffSequence = 0;
  const handoffMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const HANDOFF_FADE_MS = 160;
  const HANDOFF_TIMEOUT_MS = 15000;
  const ONBOARDING_SLUGS = new Set(['thesis-onboarding', 'thesis-onboarding-guided', 'thesis-onboarding-track']);

  function cancelOnboardingHandoff(notifyFailure = false) {
    const handoff = onboardingHandoff;
    if (!handoff) return;
    onboardingHandoff = null;
    clearTimeout(handoff.timeout); clearTimeout(handoff.irisTimeout);
    handoff.events.abort();
    handoff.animation?.cancel();
    handoff.incoming.remove();
    handoff.outgoing.classList.remove('handoff-iris');
    handoff.outgoing.classList.remove('handoff-outgoing');
    handoff.outgoing.inert = false;
    screenEl.removeAttribute('aria-busy');
    if (notifyFailure && handoff.outgoing.isConnected) {
      handoff.outgoing.contentWindow.postMessage({ type: 'alva:handoff-failed', slug: 'thesis-motion' }, location.origin);
      try { handoff.outgoing.contentWindow.focus(); } catch (e) {}
    }
  }

  function completeOnboardingHandoff(handoff) {
    if (onboardingHandoff !== handoff) return;
    if (slugFromHash() !== handoff.originSlug) { cancelOnboardingHandoff(); return; }
    onboardingHandoff = null;
    clearTimeout(handoff.timeout); clearTimeout(handoff.irisTimeout);
    handoff.events.abort();
    handoff.animation?.cancel();
    handoff.outgoing.remove();
    handoff.incoming.classList.remove('handoff-incoming');
    handoff.incoming.inert = false;
    handoff.incoming.removeAttribute('aria-hidden');
    attachFrameLoad(handoff.incoming);
    screenEl.removeAttribute('aria-busy');
    mounted = 'thesis-motion';
    focusOnMount = false;
    window.location.hash = '#/thesis-motion';
    try { handoff.incoming.contentWindow.focus(); } catch (e) {}
  }

  function revealOnboardingHandoff(handoff) {
    if (onboardingHandoff !== handoff || handoff.revealing) return;
    if (slugFromHash() !== handoff.originSlug) { cancelOnboardingHandoff(); return; }
    handoff.revealing = true;
    clearTimeout(handoff.timeout);
    // The new Feed is opaque underneath the old page; only the old page fades.
    // This never exposes the empty phone background between the two documents.
    handoff.incoming.classList.add('ready');
    if (handoffMotion.matches) { completeOnboardingHandoff(handoff); return; }
    // Track onboarding opens its success circle onto For You itself: its
    // document turns see-through and reports back when the circle has opened.
    if (handoff.iris) {
      handoff.outgoing.classList.add('handoff-iris');
      handoff.outgoing.contentWindow.postMessage({ type: 'alva:handoff-reveal', token: handoff.token }, location.origin);
      handoff.irisTimeout = setTimeout(() => fadeOutOnboarding(handoff), 2500);
      return;
    }
    fadeOutOnboarding(handoff);
  }

  function fadeOutOnboarding(handoff) {
    if (onboardingHandoff !== handoff || handoff.animation) return;
    handoff.animation = handoff.outgoing.animate([{ opacity: 1 }, { opacity: 0 }], {
      duration: HANDOFF_FADE_MS, easing: 'ease-out', fill: 'forwards',
    });
    handoff.animation.finished.then(() => completeOnboardingHandoff(handoff), () => {});
  }

  function beginOnboardingHandoff(outgoing, payload, iris = false) {
    if (onboardingHandoff || !ONBOARDING_SLUGS.has(mounted) || slugFromHash() !== mounted) return;
    const incoming = document.createElement('iframe');
    incoming.title = bySlug.get('thesis-motion').title;
    incoming.setAttribute('scrolling', 'no');
    incoming.setAttribute('aria-hidden', 'true');
    incoming.classList.add('handoff-incoming');
    incoming.inert = true;
    const handoff = { outgoing, incoming, iris, onboarding: payload, originSlug: mounted, token: String(++handoffSequence), events: new AbortController() };
    onboardingHandoff = handoff;
    incoming.addEventListener('load', () => {
      if (onboardingHandoff !== handoff) return;
      pushMetrics(incoming);
      // The Feed acknowledges after applying this theme, fonts and initial DOM.
      incoming.contentWindow.postMessage({
        type: 'alva:prepare-handoff', token: handoff.token, appearance,
        ...(handoff.onboarding === undefined ? {} : { onboarding: handoff.onboarding }),
      }, location.origin);
    }, { once: true, signal: handoff.events.signal });
    incoming.addEventListener('error', () => {
      if (onboardingHandoff === handoff) cancelOnboardingHandoff(true);
    }, { once: true, signal: handoff.events.signal });
    incoming.src = bySlug.get('thesis-motion').href;
    outgoing.classList.add('handoff-outgoing');
    outgoing.inert = true;
    screenEl.setAttribute('aria-busy', 'true');
    // Keep the old iframe in place: detaching/reinserting it reloads its document.
    screenEl.append(incoming);
    handoff.timeout = setTimeout(() => {
      if (onboardingHandoff === handoff) cancelOnboardingHandoff(true);
    }, HANDOFF_TIMEOUT_MS);
  }

  handoffMotion.addEventListener('change', () => {
    if (handoffMotion.matches && onboardingHandoff?.revealing) completeOnboardingHandoff(onboardingHandoff);
  });

  function readAppearance() {
    let value = '';
    let legacy = '';
    try {
      value = localStorage.getItem(APPEARANCE_KEY) || '';
      legacy = localStorage.getItem(LEGACY_THEME_KEY) || '';
    } catch (e) {}
    if (value === 'system' || value === 'light' || value === 'dark') return value;
    return legacy === 'dark' ? 'dark' : 'system';
  }

  function resolvedTheme(preference) {
    if (preference === 'dark') return 'dark';
    if (preference === 'light') return 'light';
    return systemTheme && systemTheme.matches ? 'dark' : 'light';
  }

  function pushAppearance(frame) {
    try {
      frame.contentWindow.postMessage({ type: 'alva:set-appearance', appearance }, window.location.origin);
    } catch (e) {}
  }

  function attachFrameLoad(frame) {
    frame.addEventListener('load', function () {
      if (!frame.isConnected) return;
      pushMetrics(frame);
      pushAppearance(frame);
      frame.classList.add('ready');
      if (focusOnMount) { focusOnMount = false; try { frame.contentWindow.focus(); } catch (e) {} }
    });
  }

  function applyAppearance(preference, persist, notifyFrame) {
    appearance = preference === 'light' || preference === 'dark' ? preference : 'system';
    const mode = resolvedTheme(appearance);
    document.documentElement.dataset.theme = mode;
    themeLabel.textContent = mode === 'dark' ? 'Light mode' : 'Dark mode';
    themePill.setAttribute('aria-label', `Switch to ${mode === 'dark' ? 'light' : 'dark'} mode`);
    if (themeMeta) themeMeta.setAttribute('content', mode === 'dark' ? '#1c1d21' : '#f7f7f7');
    if (persist !== false) {
      try { localStorage.setItem(APPEARANCE_KEY, appearance); } catch (e) {}
    }
    if (notifyFrame !== false) {
      const frame = screenEl.firstElementChild;
      if (frame) pushAppearance(frame);
      if (onboardingHandoff) pushAppearance(onboardingHandoff.incoming);
    }
  }

  let restartOnRoute = false;
  function mount(p, force) {
    if (onboardingHandoff && (force || mounted !== p.slug)) cancelOnboardingHandoff();
    if (!force && mounted === p.slug) return;

    /* A fresh element rather than a reassigned src: setting src on a
       node that is not in the document yet adds no history entry, so
       the back gesture keeps meaning "back to the list" instead of
       stepping through prototypes the user never chose. It also
       guarantees a clean reset, which is exactly what Restart wants. */
    const frame = document.createElement('iframe');
    frame.title = p.title;
    frame.setAttribute('scrolling', 'no');
    attachFrameLoad(frame);
    if (force && p.resetOnRestart) {
      const restart = new URL(p.href, location.href);
      restart.searchParams.set('restart', String(Date.now()));
      frame.src = restart.href;
    } else frame.src = p.href;

    screenEl.replaceChildren(frame);
    mounted = p.slug;
  }

  function unmount() {
    /* prototypes run timers and animation loops; leaving one alive
       behind the list would also mean coming back to a half-finished
       flow rather than a fresh one */
    cancelOnboardingHandoff();
    screenEl.replaceChildren();
    mounted = null;
  }

  themePill.addEventListener('click', () => {
    applyAppearance(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  });

  window.addEventListener('message', e => {
    if (e.origin !== window.location.origin) return;
    const handoff = onboardingHandoff;
    if (handoff && e.source === handoff.incoming.contentWindow) {
      if (e.data?.type === 'alva:content-ready' && e.data.slug === 'thesis-motion' && e.data.token === handoff.token) revealOnboardingHandoff(handoff);
      if (e.data?.type === 'alva:content-failed' && e.data.slug === 'thesis-motion' && e.data.token === handoff.token) cancelOnboardingHandoff(true);
      return;
    }
    if (handoff && e.source === handoff.outgoing.contentWindow && e.data?.type === 'alva:handoff-revealed' && e.data.token === handoff.token) {
      clearTimeout(handoff.irisTimeout);
      completeOnboardingHandoff(handoff);
      return;
    }
    const frame = screenEl.firstElementChild;
    if (!frame || e.source !== frame.contentWindow) return;
    if (e.data?.type === 'alva:prototype-ready') {
      pushMetrics(frame);
      pushAppearance(frame);
      return;
    }
    if (e.data?.type === 'alva:open-prototype' && e.data.slug === 'thesis-motion' && bySlug.has(e.data.slug)) {
      if (ONBOARDING_SLUGS.has(mounted)) { beginOnboardingHandoff(frame, e.data.onboarding, e.data.iris === true); return; }
      window.location.hash = '#/' + e.data.slug;
      return;
    }
    if (!e.data || e.data.type !== 'alva:appearance-change') return;
    applyAppearance(e.data.appearance, false, false);
  });

  window.addEventListener('storage', e => {
    if (e.key === APPEARANCE_KEY) applyAppearance(readAppearance(), false);
  });

  if (systemTheme) {
    const followSystem = () => {
      if (appearance === 'system') applyAppearance('system', false);
    };
    if (systemTheme.addEventListener) systemTheme.addEventListener('change', followSystem);
    else if (systemTheme.addListener) systemTheme.addListener(followSystem);
  }

  /* ──────────────────────────────
     Device switcher

     The screen box is CSS (--screen-w / --screen-h, which the bezel and
     the stage fit both derive from), and the safe-area insets are handed
     to the prototype's own document. Together those are what a device
     is: a viewport of a certain size with a certain amount of it already
     spoken for by the OS.

     Switching never remounts the iframe. Remounting would throw away
     which of the eight screens you are on, and comparing the same screen
     at three sizes is the entire reason for the control — so the frame
     is resized underneath a running prototype and its own layout does
     the rest.
     ────────────────────────────── */

  const groupEl = document.getElementById('deviceGroup');
  const triggerEl = document.getElementById('deviceTrigger');
  const labelEl = document.getElementById('deviceLabel');
  const sizerEl = document.getElementById('deviceSizer');
  const menuEl = document.getElementById('deviceMenu');
  const options = new Map();   /* one menu option per device */

  let device = readStoredDevice();

  function readStoredDevice() {
    /* An id that no longer exists — a device removed from the table, or
       a half-typed value in devtools — is not an error state worth
       showing anyone; it just means the default. */
    let stored = null;
    try { stored = localStorage.getItem(DEVICE_KEY); } catch (e) {}
    return byId.get(stored) || DEVICES[0];
  }

  function pushMetrics(frame) {
    /* Same origin, so the shell can set the variables directly on the
       prototype's root. An inline property beats the stylesheet's :root,
       which is what makes this an override rather than a fight. A frame
       caught mid-navigation has no document yet — a normal race, not a
       failure.

       Below 900px there is no mockup and no switcher: the prototype is
       running on whatever phone is actually in someone's hand, and its
       insets are that phone's business. Handing it a chosen device's
       numbers there would be worse than not choosing — so the overrides
       are removed and the prototype's own :root value takes back over. */
    try {
      const root = frame.contentDocument.documentElement;
      const vars = [
        [SAFE_TOP_VARS, device.safeTop],
        [SAFE_BOTTOM_VARS, device.safeBottom],
      ];
      vars.forEach(([names, px]) => names.forEach(v => {
        if (wide.matches) root.style.setProperty(v, px + 'px');
        else root.style.removeProperty(v);
      }));
      const data = {
        devicePlatform: device.platform,
        deviceCutout: device.cutout,
        deviceNav: device.nav,
        deviceId: device.id,
      };
      Object.keys(data).forEach(key => {
        if (wide.matches) root.dataset[key] = data[key];
        else delete root.dataset[key];
      });
    } catch (e) {}
  }

  function applyDevice(d) {
    device = d;

    const root = document.documentElement;
    root.style.setProperty('--screen-w', d.w + 'px');
    root.style.setProperty('--screen-h', d.h + 'px');
    root.style.setProperty('--bezel', d.bezel + 'px');
    root.style.setProperty('--phone-radius', d.phoneRadius + 'px');
    root.style.setProperty('--screen-radius', d.screenRadius + 'px');
    root.style.setProperty('--screen-stroke', d.screenStroke + 'px');
    root.dataset.devicePlatform = d.platform;
    root.dataset.deviceCutout = d.cutout;
    root.dataset.deviceNav = d.nav;
    root.dataset.deviceId = d.id;

    labelEl.textContent = label(d);

    options.forEach((btn, id) => btn.setAttribute('aria-selected', String(id === d.id)));

    const frame = screenEl.firstElementChild;
    if (frame) pushMetrics(frame);
    if (onboardingHandoff) pushMetrics(onboardingHandoff.incoming);

    fit();
  }

  function selectDevice(d) {
    if (d.id === device.id) return;
    applyDevice(d);
    try { localStorage.setItem(DEVICE_KEY, d.id); } catch (e) {}
  }

  /* The widest label the trigger will ever hold, so its width is a constant */
  const label = d => `${d.name} · ${d.w} × ${d.h}`;
  sizerEl.textContent = DEVICES.map(label).reduce((a, b) => b.length > a.length ? b : a, '');

  DEVICES.forEach(d => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tb-option';
    btn.setAttribute('role', 'option');
    btn.setAttribute('aria-selected', 'false');
    /* model and size are the two things you are choosing between, so both
       are in the option rather than split across two controls */
    btn.innerHTML = '<span></span><span class="opt-size"></span>';
    btn.firstChild.textContent = d.name;
    btn.lastChild.textContent = `${d.w} × ${d.h}`;

    const choose = () => {
      /* A pointer selection closes the menu on pointerdown. Ignore the
         synthetic click that some browsers dispatch afterwards; keyboard
         activation still arrives here while the menu is open. */
      if (!menuOpen()) return;
      selectDevice(d);
      closeMenu(true);
    };

    btn.addEventListener('pointerdown', e => {
      if (e.button !== 0) return;
      e.preventDefault();
      choose();
    });
    btn.addEventListener('click', choose);
    options.set(d.id, btn);
    menuEl.appendChild(btn);
  });

  /* ── the menu ──
     Focus moves into the menu while it is open and returns to the trigger on
     close, so the keyboard never lands somewhere with nothing to do. */

  function menuOpen() { return triggerEl.getAttribute('aria-expanded') === 'true'; }

  function openMenu() {
    if (menuOpen()) return;
    triggerEl.setAttribute('aria-expanded', 'true');
    menuEl.hidden = false;
    (options.get(device.id) || menuEl.firstElementChild).focus();
  }

  function closeMenu(refocus) {
    if (!menuOpen()) return;
    triggerEl.setAttribute('aria-expanded', 'false');
    menuEl.hidden = true;
    if (refocus) triggerEl.focus();
  }

  triggerEl.addEventListener('click', () => menuOpen() ? closeMenu(true) : openMenu());

  triggerEl.addEventListener('keydown', e => {
    if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); openMenu(); }
  });

  menuEl.addEventListener('keydown', e => {
    const items = [...options.values()];
    const i = items.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); closeMenu(true); return; }
    if ((e.key === 'Enter' || e.key === ' ') && i >= 0) {
      e.preventDefault();
      items[i].click();
      return;
    }
    let next = null;
    if (e.key === 'ArrowDown') next = items[(i + 1) % items.length];
    else if (e.key === 'ArrowUp') next = items[(i - 1 + items.length) % items.length];
    else if (e.key === 'Home') next = items[0];
    else if (e.key === 'End') next = items[items.length - 1];
    if (!next) return;
    e.preventDefault();
    next.focus();
  });

  /* A click anywhere else closes it, and so does focus leaving the group —
     the latter is what makes Tab out of the menu behave. */
  document.addEventListener('pointerdown', e => {
    if (menuOpen() && !groupEl.contains(e.target)) closeMenu(false);
  });
  groupEl.addEventListener('focusout', () => {
    setTimeout(() => { if (menuOpen() && !groupEl.contains(document.activeElement)) closeMenu(false); }, 0);
  });

  /* ──────────────────────────────
     The list, collapsed

     A sidebar toggle, which is what the top-left of a two-pane layout is for.
     It replaced an "Open standalone" cell: that opened the prototype
     full-screen in a new tab, which is not a thing anyone wanted from a
     gallery whose whole point is the mockup in context.

     Collapsing narrows the sidebar to its own content — the mark and this
     button — rather than to a chosen width, so there is no rail measurement
     to keep in sync with what is in it.
     ────────────────────────────── */

  const SIDEBAR_KEY = 'alva.prototypes.sidebar';
  const brandEl = document.getElementById('brandToggle');
  const collapseEl = document.getElementById('collapseToggle');

  /* One control per state, and it is the one that state needs.

     Expanded, the affordance has to be DISCOVERABLE — nobody guesses that a
     wordmark collapses a list — so there is an explicit control at the
     header's far end. Collapsed, the list is gone and the mark is the only
     thing left, so clicking it is the obvious way back and a second glyph
     next to it would be decoration.

     `disabled` rather than pointer-events, so the inert one also leaves the
     tab order instead of being a focus stop that appears to do nothing. */

  function applySidebar(collapsed) {
    document.documentElement.dataset.sidebar = collapsed ? 'collapsed' : 'expanded';
    brandEl.disabled = !collapsed;
    collapseEl.hidden = collapsed;
    collapseEl.setAttribute('aria-expanded', String(!collapsed));
    fit();
  }

  function setSidebar(collapsed) {
    applySidebar(collapsed);
    try { localStorage.setItem(SIDEBAR_KEY, collapsed ? '1' : '0'); } catch (e) {}
  }

  collapseEl.addEventListener('click', () => setSidebar(true));
  brandEl.addEventListener('click', () => setSidebar(false));

  /* ──────────────────────────────
     Routing
     ────────────────────────────── */

  const wide = window.matchMedia('(min-width: 900px)');

  function slugFromHash() {
    const m = /^#\/?([\w-]+)/.exec(window.location.hash || '');
    return m && bySlug.has(m[1]) ? m[1] : null;
  }

  function route() {
    let slug = slugFromHash();

    /* Desktop shows both halves at once — resolve "the list" to the
       newest prototype so the stage is never blank. replaceState, not
       a new entry: the user did not navigate here. */
    /* A full-page entry is opened, not mounted. */
    if (slug && bySlug.get(slug).page) { location.replace(bySlug.get(slug).href); return; }

    const first = items.find(p => !p.page);
    if (!slug && wide.matches && first) {
      slug = first.slug;
      history.replaceState(null, '', `#/${slug}`);
    }

    document.documentElement.dataset.view = slug ? 'demo' : 'list';

    rows.forEach((row, s) => row.setAttribute('aria-current', String(s === slug)));

    if (!slug) {
      unmount();
      document.title = BASE_TITLE;
      return;
    }

    const p = bySlug.get(slug);
    mount(p, restartOnRoute);
    restartOnRoute = false;

    document.title = `${p.title} · Alva prototypes`;
    if (p.figma) {
      figmaPill.href = p.figma.url;
      figmaPillText.textContent = `Figma · ${p.figma.label}`;
      figmaPill.hidden = false;
    } else {
      figmaPill.hidden = true;
    }

    fit();
  }

  window.addEventListener('hashchange', route);
  wide.addEventListener('change', route);

  restartPill.addEventListener('click', () => {
    const p = bySlug.get(mounted);
    if (!p) return;
    focusOnMount = true;
    mount(p, true);
  });

  /* ──────────────────────────────
     Fit the mockup to the stage

     The iframe is always laid out at the device's true point size, so
     the prototype sees a real phone viewport (its own vh/dvh, media
     queries and full-screen mode all resolve correctly). Only the
     composited bezel is scaled, and never above 1:1.

     The phone box is measured rather than remembered — it changes with
     the device, and offsetWidth/Height are the pre-transform layout
     size, so reading them here does not compound the scale already
     applied.
     ────────────────────────────── */

  const fitEl = document.getElementById('stageFit');

  /* Crossing 900px turns the simulation on or off, and route() does not
     remount when only the width changed — so the insets have to be
     re-pushed. Keyed on the state rather than on a media-query event:
     whichever listener notices the width first, this corrects it once,
     and a listener that never fires cannot leave the prototype padded
     for a device that is no longer being simulated. */
  let simulating = null;

  function syncSimulation() {
    if (simulating === wide.matches) return;
    simulating = wide.matches;
    const frame = screenEl.firstElementChild;
    if (frame) pushMetrics(frame);
    if (onboardingHandoff) pushMetrics(onboardingHandoff.incoming);
  }

  function fit() {
    syncSimulation();
    if (!wide.matches) { stage.style.removeProperty('--fit'); return; }
    const cs = getComputedStyle(stage);
    const w = stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (w <= 0 || h <= 0) return;
    /* Measure the LARGEST device, not the current one. Fitting each device to
       the stage made every phone come out the same size on screen, so
       switching from a 402 to a 440 changed the readout and nothing else —
       the switcher looked broken because it had no visible effect. One shared
       scale means the big phone just fits and the smaller ones are visibly
       smaller, which is the whole point of a device switcher. */
    const refW = Math.max.apply(null, DEVICES.map(d => d.w + 2 * d.bezel));
    const refH = Math.max.apply(null, DEVICES.map(d => d.h + 2 * d.bezel));
    if (!refW || !refH) return;
    const s = Math.min(1, w / refW, h / refH);
    stage.style.setProperty('--fit', Math.max(0.4, s).toFixed(4));
  }

  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(stage);
  window.addEventListener('resize', fit);

  applyAppearance(appearance, false);
  applyDevice(device);
  applySidebar((() => { try { return localStorage.getItem(SIDEBAR_KEY) === '1'; } catch (e) { return false; } })());
  route();
  fit();
})();
