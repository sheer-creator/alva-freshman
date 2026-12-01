/* Onboarding v4 · PC web demo
 * Figma: Thesis MVP · PC Thesis page, Onboarding v4 PC rows (PV1a–PV23, 2026-11-27 → 12-01).
 * Reuses the mobile v4 demo (v4.js): the Landing teaching animation is the mobile one, mounted in
 * the login modal's left 560 column; helpers, copy and content come from the same module.
 *
 * Flow: BL2 landing + login modal (teaching left / login right)
 *   → Invite code (440) ─ Join → C1 Create your first thesis (960)
 *                       └ Request one → Request (440) → On the list (440)
 *                            → Notify me: browser prompt Allow / Block
 *                            → approved: system notification (Allow) or mail (Block) → You’re in (440) → Chat
 *                            → declined (demo branch): Not approved this time → Request again / invite code
 *   → Chat (560) → Profile (960) → Follow (960; X login = connected import, other logins = Connect)
 *   → Notifications (960; browser prompt; skipped when allowed on the list page)
 *   → Portfolio (960) → You’re all set (960, m1) → For You with the new thesis pinned
 *   → coach marks 1–6 continuing on the Thesis page.
 */
import { renderV4Page, feedCard, people, chip, ic, ICON, IMG, LOGO, avatarImg, meAvatar, alvaMark, tween,
  EASE, EASE_IO, SOFT_OUT, SOFT_IN, DRAFTS, OPTIONS_START, DEMO_IDEA, GUIDE, DETAIL_SIGNALS, PILLS, FOLLOW, FOLLOW_REASONS } from './v4.js?v=pc3';
import { PEOPLE } from './setup.js?v=48';
import { node, escapeHTML as esc } from './ui.js';

const sleep = ms => new Promise(r => setTimeout(r, ms));
const A = p => new URL(p, import.meta.url).href;
// Real page size: 1:1 like a web page; only scales down when the window is smaller than 1200 × 720.
let W = 1512, H = 860;
const MIN_W = 1200, MIN_H = 720;
const reducedMQ = matchMedia('(prefers-reduced-motion: reduce)');
const reduced = () => reducedMQ.matches;
const easeInOut = t => t < .5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2;

const ID = {
  google: 'I12552:200758;23386:4239;23391:4519', apple: 'I12552:200759;23386:4239;23391:4519',
  discord: 'I12552:200761;23386:4239;23391:4519', x: 'I12552:200762;23386:4239;23391:4519',
  telegram: 'I12552:200763;23386:4239;23391:4519', importX: 'I12552:200915;9170:48523',
};
const BROKERS = [
  { id: 'alpaca', name: 'Alpaca', logo: 'I12552:201995;9170:48622' },
  { id: 'robinhood', name: 'Robinhood', logo: 'I12552:201996;9170:48632' },
  { id: 'ibkr', name: 'Interactive Brokers', logo: 'I12552:201997;9170:48645', beta: true },
  { id: 'webull', name: 'Webull', logo: 'I12552:201998;9170:48660' },
];
// CH1 · idea cards (Figma PV8 / mobile CH1 17731:195529)
const IDEAS = [
  { ticker: 'NVDA', text: 'AI capex keeps growing into 2027. Data-center demand hasn’t peaked yet.', draft: DRAFTS[OPTIONS_START[0]] },
  { ticker: 'TSLA', text: 'Robotaxi won’t scale fast enough to justify Tesla’s valuation.', draft: DRAFTS[OPTIONS_START[1]] },
  { ticker: 'GLD', text: 'Gold keeps rising as central banks keep buying.', draft: DRAFTS[OPTIONS_START[2]] },
  { ticker: 'MSFT', text: 'Copilot finally turns into real Azure growth.', draft: null },
];
const NOTES = [
  { title: 'Riot Platforms · Supports', time: 'now', text: 'Announced a $9.1B compute supply deal; the customer was identified as Anthropic.' },
  { title: 'SemiAnalysis · Mixed', time: '12m', text: 'TPUv8i is in internal software bring-up, with public software work beginning.' },
  { title: 'Matt Bryson · Mixed', time: '1h', text: 'Custom accelerators may lift memory demand into next year.' },
];

/* ───────────── boot ───────────── */
const [manifest, data] = await Promise.all([A('assets/manifest.json'), A('content.json')].map(u => fetch(u).then(r => r.json())));
await document.fonts.ready;
const q = new URLSearchParams(location.search);
const state = { provider: q.get('login') || undefined, outcome: q.get('outcome') === 'declined' ? 'declined' : 'approved', invite: '', idea: '' };
const api = {
  data, state, variant: 'v4', asset: id => manifest[id] || '', reduced, persist() {},
  go: (name, opts) => go(name, opts), toast, sheet() {},
};
const P = people(api);
const img = (id, cls = '', alt = '') => `<img class="${cls}" src="${esc(api.asset(id))}" alt="${esc(alt)}" draggable="false">`;

const screen = document.querySelector('#screen'), modal = document.querySelector('#modal'), scrim = document.querySelector('#scrim');
const bg = document.querySelector('#bg'), home = document.querySelector('#home'), overlays = document.querySelector('#overlays');

// Fit the 1512 × 860 artboard into the window.
function fit() {
  const s = Math.min(1, innerWidth / MIN_W, innerHeight / MIN_H);
  W = innerWidth / s; H = innerHeight / s;
  screen.style.setProperty('--fit', s);
  screen.style.width = `${W}px`; screen.style.height = `${H}px`;
  screen.style.left = '0px'; screen.style.top = '0px';
}
addEventListener('resize', fit); fit();
const unit = () => screen.getBoundingClientRect().width / W;
const rel = el => { const b = screen.getBoundingClientRect(), r = el.getBoundingClientRect(), u = unit(); return { x: (r.left - b.left) / u, y: (r.top - b.top) / u, w: r.width / u, h: r.height / u }; };

let toastTimer = 0;
function toast(msg) {
  const t = document.querySelector('#toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}


/* ───────────── Thesis media (Figma 规范 Web 16911:99050 · 素材池 18052:117557) ─────────────
 * Web rule: W = min(body, 520), max height = W. 1 item: fill W, past the cap lock the height
 * (narrower, left). 2 items: a square / portrait one → equal height side by side, h = (W − 8) / (r1 + r2);
 * both landscape → scroll. 3+: scroll row, h = 0.6W ÷ mean ratio of the first two, clamped to
 * [0.68W, cap]; each item at most 0.8W wide (cropped); gap 8; the row is W + 24 wide. */
const POOL = { datacenter: 16 / 9, wafer: 1, port: 9 / 16, solar: 2.33, 'ev-line': 4 / 3, keynote: 3 / 4, refinery: 3 / 2, 'trading-desk': 4 / 5 };
const MEDIA = {   // which pool items each thesis carries (as on the Figma cards); ‘v’ = video
  gavin: ['refinery', 'datacenter'], gavinC1: ['wafer:v', 'datacenter'], gavinHome: ['trading-desk', 'port', 'refinery'], satya: ['wafer'], sam: ['trading-desk', 'ev-line'],
  warren: ['keynote', 'refinery', 'port:v'], satya2: ['solar'],
};
function mediaRow(list, body) {
  if (!list?.length) return '';
  const W = Math.min(body, 520), cap = W;
  const items = list.map(k => { const [id, v] = k.split(':'); return { id, r: POOL[id], video: v === 'v' }; });
  let mode = 'fit', h, ws;
  if (items.length === 1) { const r = items[0].r; h = Math.min(W / r, cap); ws = [Math.min(W, h * r)]; }
  else if (items.length === 2 && (items[0].r <= 1 || items[1].r <= 1)) {
    mode = 'pair'; h = Math.min((W - 8) / (items[0].r + items[1].r), cap); ws = items.map(x => Math.min(x.r * h, .8 * W));
  } else {
    mode = 'scroll'; h = Math.min(cap, Math.max(.68 * W, .6 * W / ((items[0].r + items[1].r) / 2))); ws = items.map(x => Math.min(x.r * h, .8 * W));
  }
  const cell = (x, i) => `<span class="pcv-mi${x.video ? ' is-video' : ''}" style="width:${ws[i].toFixed(0)}px;height:${h.toFixed(0)}px"><img src="${A(`assets/v4/media/${x.id}.jpg`)}" alt="">${x.video ? `<i class="pcv-mi-play"><img src="${A('assets/v4/icons/play-f.svg')}" alt=""></i>` : ''}</span>`;
  return `<div class="pcv-media is-${mode}" style="--w:${W}px">${mode === 'scroll' ? `<div class="pcv-media-track">${items.map(cell).join('')}</div>` : items.map(cell).join('')}</div>`;
}
function thesisCard(x, key, cls, body) {
  return feedCard({ ...x, charts: [], cls }).replace('<div class="v4-actions">', `${mediaRow(MEDIA[key], body)}<div class="v4-actions">`);
}

/* ───────────── background · BL2 landing ───────────── */
// Five theses scroll slowly upward in a loop (two copies of the list); the feed takes no input.
function bl2Cards() {
  const [, , , warren, satya2] = data.theses;
  const one = t => ({ name: t.author, role: t.role, time: t.timestamp, avatar: avatarImg(api.asset(t.avatar)), body: `${esc(t.body)} <b class="v4-cite">[1]</b>`, charts: (t.charts || []).map(id => api.asset(id)), bookmarks: 24 });
  return [[P.gavin, 'gavin'], [P.satya, 'satya'], [P.sam, 'sam'], [one(warren), 'warren'], [one(satya2), 'satya2']].map(([x, k]) => thesisCard(x, k, 'is-feed', 640)).join('');
}
bg.innerHTML = `
  <div class="pcv-bl2-hero">
    <img class="pcv-bl2-logo" src="${A('assets/v4/logo-wordmark.svg')}" alt="Alva">
    <div class="pcv-bl2-text"><h1>Less noise. More alpha.</h1>
    <p>Alva tracks the thesis against the world 24/7, and surfaces what matters.</p></div>
    <div class="pcv-bl2-ctas"><button type="button" class="pcv-btn pcv-btn-primary is-m" data-act="start">Get started now</button><span class="pcv-btn pcv-btn-outline is-m">${ic(A('assets/v4/icons/download-l.svg'), 20)}Download App</span></div>
  </div>
  <div class="pcv-bl2-feed" aria-hidden="true" inert><div class="pcv-bl2-track">${bl2Cards()}${bl2Cards()}</div></div>`;

/* ───────────── modal router ───────────── */
// One surface: the modal resizes between steps (FLIP on width/height) while the old content
// leaves and the new one arrives — never a second dialog on top.
const SIZES = { login: [960, 640], narrow: [440, 640], chat: [560, 640], wide: [960, 640], ready: [960, 640] };
const ORDER = ['landing', 'login', 'invite', 'request', 'listed', 'declined', 'approved', 'create', 'chat', 'profile', 'follow', 'notifications', 'portfolio', 'ready', 'home'];
const PAGES = {};
let current = null, currentName = '', routing = Promise.resolve();

function go(name, { dir } = {}) {
  routing = routing.then(() => route(name, dir)).catch(e => console.error(e));
  return routing;
}
async function route(name, dir) {
  if (name === 'notifications' && state.applicantPush === 'allowed') name = 'portfolio';
  const prev = current, prevName = currentName;
  dir ??= ORDER.indexOf(name) >= ORDER.indexOf(prevName) ? 1 : -1;
  if (name === 'home') { await toHome(); return; }
  const page = PAGES[name]();
  page.dataset.page = name;
  current = page; currentName = name;
  syncDemo();
  const [w, h] = SIZES[page.size];
  modal.dataset.size = page.size;
  if (!prev) {
    Object.assign(modal.style, { width: `${w}px`, height: `${h}px` });
    modal.append(page); page.start?.();
    return;
  }
  const from = rel(modal), u = 1;
  prev.cleanup?.();
  prev.classList.add('is-leaving');
  modal.append(page);
  if (reduced()) { prev.remove(); Object.assign(modal.style, { width: `${w}px`, height: `${h}px` }); page.start?.(); return; }
  // 12-01 · You're all set comes in like the app: the previous page stays where it is and a green sheet closes
  // over it from the edges down to the success circle (see PAGES.ready).
  if (name === 'ready') { prev.style.pointerEvents = 'none'; Object.assign(modal.style, { width: `${w}px`, height: `${h}px` }); page.under = prev; page.start?.(); return; }
  const resize = from.w !== w || from.h !== h;
  const D = resize ? 520 : 420;
  // old content: out first (ease-in), the new one in once the surface has mostly settled
  prev.animate([{ opacity: 1, transform: 'none', filter: 'blur(0)' }, { opacity: 0, transform: `translateX(${-32 * dir}px)`, filter: 'blur(4px)' }], { duration: 200, easing: SOFT_IN, fill: 'forwards' })
    .finished.catch(() => {}).finally(() => prev.remove());
  if (resize) {
    Object.assign(modal.style, { width: `${w}px`, height: `${h}px` });
    modal.animate([{ width: `${from.w * u}px`, height: `${from.h}px` }, { width: `${w}px`, height: `${h}px` }], { duration: D, easing: EASE_IO });
  }
  page.animate([{ opacity: 0, transform: `translateX(${40 * dir}px)`, filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }],
    { duration: 520, delay: resize ? 240 : 140, easing: EASE, fill: 'backwards' });
  await sleep(resize ? 240 : 140);
  page.start?.();
}

const back = to => `<button type="button" class="pcv-icon-btn" data-back="${to}" aria-label="Back">${ic(ICON.back, 20)}</button>`;
const switchBtn = '<button type="button" class="pcv-text-btn" data-act="switch">Switch account</button>';
const skipBtn = '<button type="button" class="pcv-text-btn" data-act="skip">Skip</button>';
function page(size, cls, html) {
  const el = node('section', `pcv-page ${cls}`, html); el.size = size;
  el.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => go(b.dataset.back, { dir: -1 })));
  el.querySelector('[data-act="switch"]')?.addEventListener('click', () => { state.provider = undefined; go('login', { dir: -1 }); });
  return el;
}
const head = (title, text) => `<div class="pcv-title"><h1>${title}</h1><p>${text}</p></div>`;
const spin = b => { b.disabled = true; b.dataset.label = b.innerHTML; b.innerHTML = '<span class="pcv-spinner" aria-label="Loading"></span>'; };

/* PV1 · Login: teaching animation (left 560) + log in (right 400) */
PAGES.login = () => {
  const el = page('login', 'pcv-login', `
    <div class="pcv-teach"><div class="onboarding-app pcv-phone"><div class="page-slot"></div></div>
      <div class="pcv-teach-copy"></div></div>
    <div class="pcv-signin">
      <div class="pcv-signin-head"><img class="pcv-signin-logo" src="${IMG.alva}" alt=""><h1>Log in to Alva</h1><p>Login to build, remix, and trade.</p></div>
      <div class="pcv-signin-options">
        <button class="pcv-btn pcv-btn-outline" data-provider="x">${img(ID.x)}<span>Sign in with X</span></button>
        <button class="pcv-btn pcv-btn-outline" data-provider="google">${img(ID.google)}<span>Sign in with Google</span></button>
        <div class="pcv-signin-row">${['discord', 'apple', 'telegram'].map(k => `<button class="pcv-btn pcv-btn-outline" data-provider="${k}" aria-label="Sign in with ${k}">${img(ID[k])}</button>`).join('')}</div>
        <div class="pcv-or"><i></i><span>or</span><i></i></div>
        <button class="pcv-email" data-provider="email">Login with Email</button>
      </div>
      <p class="pcv-terms">By signing in, you agree to the <b>Terms of Service</b> and <b>Privacy Policy</b></p>
    </div>`);
  // The mobile Landing, its copy and progress moved out into the column under the stage.
  const land = renderV4Page('landing', api);
  el.querySelector('.page-slot').append(land);
  land.querySelector('.v4-vchart')?.setAttribute('preserveAspectRatio', 'none');   // the card is 560 wide here: the return line spans it
  const copy = land.querySelector('.v4-land-copy'), prog = copy.querySelector('.v4-prog');
  el.querySelector('.pcv-teach-copy').append(copy);
  const titles = ['Alva trades your thesis.', 'It reads the market for you.', 'Then it sums it all up.', 'Find theses that make money.'];
  const now = () => Math.max(0, titles.indexOf(copy.querySelector('.v4-copy-text:not(.is-out) h1')?.textContent));
  const nav = node('div', 'pcv-teach-nav', `<button type="button" class="pcv-round" data-step="-1" aria-label="Previous">${ic(ICON.back, 16)}</button><button type="button" class="pcv-round is-next" data-step="1" aria-label="Next">${ic(ICON.back, 16)}</button>`);
  prog.after(nav);
  const row = node('div', 'pcv-prog-row'); prog.before(row); row.append(prog, nav);
  nav.querySelectorAll('[data-step]').forEach(b => b.addEventListener('click', () => {
    const i = (now() + Number(b.dataset.step) + 4) % 4; prog.querySelector(`[data-seg="${i}"]`).click();
  }));
  el.querySelectorAll('[data-provider]').forEach(b => b.addEventListener('click', async () => {
    state.provider = b.dataset.provider;
    if (b.dataset.provider === 'email') { b.classList.add('is-busy'); }
    else spin(b);
    await sleep(reduced() ? 0 : 700);
    go('invite');
  }));
  el.start = () => land.start?.();
  el.cleanup = () => land.cleanup?.();
  return el;
};

/* PV2 · Invite code (440) */
PAGES.invite = () => {
  const el = page('narrow', 'pcv-narrow pcv-invite', `
    <header class="pcv-top">${back('login')}</header>
    ${head('Alva is invite-only.', 'A community of investors who track their theses in public. Enter the code a member gave you.')}
    <label class="pcv-code">${Array.from({ length: 6 }, (_, i) => `<span data-i="${i}"></span>`).join('')}<input maxlength="6" spellcheck="false" autocomplete="one-time-code" aria-label="Invite code"></label>
    <p class="pcv-request">No invite code? <button type="button" class="pcv-link" data-act="request">Request one</button></p>
    <footer class="pcv-dock"><button class="pcv-btn pcv-btn-primary" data-act="join" disabled>Join Alva</button></footer>`);
  const cells = [...el.querySelectorAll('.pcv-code span')], input = el.querySelector('.pcv-code input'), join = el.querySelector('[data-act="join"]');
  const update = () => {
    const c = state.invite;
    cells.forEach((s, i) => { s.textContent = c[i] || ''; s.classList.toggle('is-caret', i === c.length && document.activeElement === input); });
    input.value = c; join.disabled = c.length < 6;
  };
  input.addEventListener('input', () => {
    const before = state.invite.length;
    state.invite = input.value.replace(/[^a-z0-9]/gi, '').slice(0, 6).toUpperCase();
    if (state.invite.length > before && !reduced()) cells[state.invite.length - 1].animate([{ transform: 'scale(.92)' }, { transform: 'none' }], { duration: 160, easing: EASE });
    update();
  });
  input.addEventListener('focus', update); input.addEventListener('blur', update);
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !join.disabled) join.click(); });
  el.querySelector('[data-act="request"]').addEventListener('click', () => go('request'));
  join.addEventListener('click', async () => { spin(join); await sleep(reduced() ? 0 : 650); go('create'); });
  el.start = () => { input.focus({ preventScroll: true }); update(); };
  update();
  return el;
};

/* PV3 / PV4 · Request an invite (440) */
PAGES.request = () => {
  const el = page('narrow', 'pcv-narrow pcv-request-page', `
    <header class="pcv-top is-titled">${back('invite')}<h1>Request an invite</h1></header>
    <textarea class="pcv-idea" placeholder="Share a market view you hold, and why." aria-label="Your idea"></textarea>
    <footer class="pcv-dock"><button class="pcv-btn pcv-btn-primary" data-act="send" disabled>Request</button></footer>`);
  const idea = el.querySelector('.pcv-idea'), send = el.querySelector('[data-act="send"]');
  idea.value = state.idea;
  const update = () => { state.idea = idea.value; send.disabled = !idea.value.trim(); };   // 12-01: any text enables Request (was: at least 40 characters)
  // Demo: while the text is a start of the example, each key types its next letter.
  idea.addEventListener('keydown', e => {
    if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && DEMO_IDEA.startsWith(idea.value) && idea.value.length < DEMO_IDEA.length) {
      e.preventDefault(); idea.value = DEMO_IDEA.slice(0, idea.value.length + 1); update();
    } else if (e.key === 'Enter' && !send.disabled && !e.shiftKey) { e.preventDefault(); send.click(); }
  });
  idea.addEventListener('input', update);
  send.addEventListener('click', () => { state.idea = idea.value.trim(); go('listed'); });
  el.start = () => idea.focus({ preventScroll: true });
  update();
  return el;
};

/* PV5 · On the list (440) → PV5a browser prompt → PV5b system notification */
const checkBadge = '<span class="pcv-badge"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4.5 16.5l7.5 7.5L27.5 8.5" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
const yourIdea = () => `<div class="pcv-your-idea"><span>Your idea</span><p>${esc(state.idea || DEMO_IDEA)}</p></div>`;
PAGES.listed = () => {
  const el = page('narrow', 'pcv-narrow pcv-status', `
    <header class="pcv-top"><span></span>${switchBtn}</header>
    <div class="pcv-status-body">${checkBadge}${head('You’re on the list', 'We review requests daily.')}${yourIdea()}</div>
    <footer class="pcv-dock is-two"><button class="pcv-btn pcv-btn-primary" data-act="notify">Notify me when I’m in</button><button class="pcv-btn pcv-btn-outline" data-act="code">I have an invite code</button></footer>`);
  let timer = 0, alive = true;
  const decide = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!alive) return;
      const ok = state.outcome !== 'declined', push = state.applicantPush === 'allowed';
      systemNote(push ? 'push' : 'mail', ok
        ? { title: push ? 'Alva · You’re in' : 'Mail · Alva', text: push ? 'Your request was approved. Turn your idea into a thesis.' : 'You’re in — open Alva to get started.' }
        : { title: push ? 'Alva · Request update' : 'Mail · Alva', text: 'Your request wasn’t approved this time. Open Alva to try again.' },
        () => go(ok ? 'approved' : 'declined'));
    }, reduced() ? 300 : 2200);
  };
  el.querySelector('[data-act="notify"]').addEventListener('click', () => {
    if (state.applicantPush) { decide(); return; }
    browserPrompt(v => { state.applicantPush = v; decide(); });
  });
  el.querySelector('[data-act="code"]').addEventListener('click', () => go('invite', { dir: -1 }));
  el.cleanup = () => { alive = false; clearTimeout(timer); overlays.querySelector('.pcv-prompt')?.remove(); };
  return el;
};

/* A10 · Not approved this time (440) */
PAGES.declined = () => {
  const el = page('narrow', 'pcv-narrow pcv-status', `
    <header class="pcv-top"><span></span>${switchBtn}</header>
    <div class="pcv-status-body"><span class="pcv-badge is-alert" aria-hidden="true"><i></i><i></i></span>${head('Not approved this time', 'We’re letting people in gradually. Add more detail to your idea and request again.')}</div>
    <footer class="pcv-dock is-two"><button class="pcv-btn pcv-btn-primary" data-act="again">Request again</button><button class="pcv-btn pcv-btn-outline" data-act="code">I have an invite code</button></footer>`);
  el.querySelector('[data-act="again"]').addEventListener('click', () => { state.idea ||= DEMO_IDEA; go('request', { dir: -1 }); });
  el.querySelector('[data-act="code"]').addEventListener('click', () => go('invite', { dir: -1 }));
  return el;
};

/* PV6 · You’re in (440, centred) → Chat (skips C1) */
PAGES.approved = () => {
  const el = page('narrow', 'pcv-narrow pcv-status pcv-approved', `
    <header class="pcv-top"><span></span>${switchBtn}</header>
    <div class="pcv-status-body">${checkBadge}${head('You’re in.', 'Now turn your idea into a thesis. Alva will track it and find signals for and against it.')}${yourIdea()}</div>
    <footer class="pcv-dock"><button class="pcv-btn pcv-btn-primary" data-act="go">Create with Alva</button></footer>`);
  el.querySelector('[data-act="go"]').addEventListener('click', () => { state.chatBack = 'approved'; go('chat'); });
  if (!reduced()) el.start = () => el.querySelector('.pcv-badge').animate([{ transform: 'scale(.6)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: EASE });
  return el;
};

/* Two-column shell (960): left 400 (top bar, title, footer) · right 560 content */
function twoCol(cls, { top = '', title, text, foot, right }) {
  return page('wide', `pcv-two ${cls}`, `
    <div class="pcv-left"><header class="pcv-top">${top}</header>${head(title, text)}<footer class="pcv-dock">${foot}</footer></div>
    <div class="pcv-right">${right}</div>`);
}

/* PV7 · C1 Create your first thesis */
PAGES.create = () => {
  const el = twoCol('pcv-create', { top: `<span></span>${switchBtn}`, title: 'Create your first thesis', text: 'Write your view once. Alva tracks it every day and shows how the call performs.',
    foot: '<button class="pcv-btn pcv-btn-primary" data-act="go">Create with Alva</button>',
    right: `<div class="pcv-scroll"><h2 class="pcv-subhead">Theses people are tracking</h2>${thesisCard(P.gavin, 'gavinC1', 'pcv-card', 448)}${thesisCard(P.satya, 'satya', 'pcv-card', 448)}${thesisCard(P.sam, 'sam', 'pcv-card', 448)}</div>` });
  el.querySelector('[data-act="go"]').addEventListener('click', () => { state.chatBack = 'create'; go('chat'); });
  el.start = () => {
    if (reduced()) return;
    el.querySelectorAll('.pcv-card').forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 80 + i * 90, easing: EASE, fill: 'backwards' }));
    autoScroll(el.querySelector('.pcv-scroll'), el);
  };
  return el;
};

// 12-01 · PV7 right column: drifts down slowly by itself (≈ 18 px/s, easing in), stops while the pointer is over it,
// and scrolls by hand as usual (wheel / trackpad / drag); the drift carries on from wherever it was left. The cards are
// repeated once below, so the list loops without a jump.
function autoScroll(box, owner, SPEED = 18) {
  const cards = [...box.querySelectorAll('.pcv-card')];
  if (!cards.length) return;
  cards.forEach(c => { const k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); k.getAnimations?.().forEach(a => a.cancel()); box.append(k); });
  const first = cards[0], clone = box.querySelectorAll('.pcv-card')[cards.length];
  let pos = box.scrollTop, v = 0, hover = false, last = 0;
  box.addEventListener('pointerenter', () => { hover = true; });
  box.addEventListener('pointerleave', () => { hover = false; });
  const step = now => {
    if (!owner.isConnected) return;
    const dt = last ? Math.min(64, now - last) / 1000 : 0; last = now;
    if (Math.abs(box.scrollTop - Math.round(pos)) > 1) pos = box.scrollTop;   // moved by hand: carry on from there
    const target = hover ? 0 : SPEED;
    v += (target - v) * Math.min(1, dt * (hover ? 10 : 1.6));                  // stops quickly, starts gently
    pos += v * dt;
    const loop = clone.offsetTop - first.offsetTop;
    if (pos >= first.offsetTop + loop) pos -= loop;
    box.scrollTop = pos;
    requestAnimationFrame(step);
  };
  setTimeout(() => requestAnimationFrame(step), 1200);   // after the cards have come in
}

/* PV8–PV10 · Alva chat (560, top–bottom) */
PAGES.chat = () => {
  const el = page('chat', 'pcv-chat', `
    <header class="pcv-chat-head">${back(state.chatBack || 'create')}<span class="pcv-alva-pill"><img src="${ICON.logoPortrait}" alt=""><b>Alva</b></span></header>
    <div class="pcv-chat-scroll"><div class="pcv-chat-log" aria-live="polite"><p class="pcv-chat-time">11:48 PM</p></div></div>
    <footer class="pcv-chat-bottom">
      <form class="pcv-composer"><span class="pcv-cbtn">${ic(ICON.plus, 16)}</span><input type="text" placeholder="Ask Alva, hold to talk" aria-label="Message Alva"><span class="pcv-cbtn">${ic(ICON.wave, 16)}</span></form>
      <div class="pcv-dock" hidden><button class="pcv-btn pcv-btn-primary" data-act="profile">Set up profile</button></div>
    </footer>`);
  const scroller = el.querySelector('.pcv-chat-scroll'), log = el.querySelector('.pcv-chat-log');
  const form = el.querySelector('.pcv-composer'), field = form.querySelector('input'), dock = el.querySelector('.pcv-dock');
  let alive = true, busy = false, draft = null;
  const toBottom = () => {
    const from = scroller.scrollTop, to = scroller.scrollHeight - scroller.clientHeight;
    if (reduced() || to - from < 2) { scroller.scrollTop = to; return; }
    tween(420, t => 1 - Math.pow(1 - t, 4), k => { scroller.scrollTop = from + (to - from) * k; }, () => alive);
  };
  const enter = e => { if (!reduced()) e.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE, fill: 'backwards' }); };
  async function alva(html, { fill = true, extra } = {}) {
    const typing = node('div', 'pcv-agent is-hug', '<div class="pcv-bubble is-typing"><i></i><i></i><i></i></div>');
    log.append(typing); enter(typing); toBottom();
    await sleep(reduced() ? 0 : 750); if (!alive) return null;
    const row = node('div', `pcv-agent ${fill ? '' : 'is-hug'}`, `<div class="pcv-bubble">${html}</div>`);
    typing.replaceWith(row);
    if (extra) { row.querySelector('.pcv-bubble').classList.add('has-options'); row.querySelector('.pcv-bubble').append(extra); }
    toBottom(); return row;
  }
  function options(labels, onPick) {
    const g = node('div', 'pcv-options');
    labels.forEach((l, i) => {
      const b = node('button', 'pcv-option', `<span>${esc(l)}</span>`); b.type = 'button';
      b.addEventListener('click', () => { if (busy || g.dataset.done) return; g.dataset.done = '1'; mark(g, b); onPick(l); });
      g.append(b);
      if (!reduced()) b.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: 120 + i * 70, easing: EASE, fill: 'backwards' });
    });
    return g;
  }
  function mark(g, chosen) {
    g.querySelectorAll('button').forEach(o => { o.disabled = true; o.classList.toggle('is-chosen', o === chosen); });
    if (chosen.classList.contains('pcv-option')) chosen.insertAdjacentHTML('beforeend', `<img class="pcv-option-check" src="${ICON.checkInk}" alt="">`);
  }
  const user = text => { const b = node('div', 'pcv-user', `<div class="pcv-bubble is-user">${esc(text)}</div>`); log.append(b); enter(b); toBottom(); };
  function draftCard(d, label = 'Draft') {
    const c = node('div', 'pcv-draft-row', `<article class="pcv-draft"><div class="pcv-draft-who">${meAvatar(36)}<div><strong>Hugo</strong><span class="pcv-draft-label">${label}</span></div></div>
      <p>${esc(d.body)}</p><span class="pcv-draft-chip">${LOGO[d.ticker] ? `<img src="${LOGO[d.ticker]}" alt="">` : '<i class="v4-chip-blank"></i>'}${esc(d.ticker)}</span></article>`);
    log.append(c);
    if (!reduced()) c.animate([{ opacity: 0, transform: 'translateY(20px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE, fill: 'backwards' });
    toBottom(); return c;
  }
  async function propose(d) {
    busy = true;
    await alva(`<p>Here’s a draft. I’ll track it on $${esc(d.ticker)}, ${d.side}.</p>`, { fill: false }); if (!alive) return;
    await sleep(reduced() ? 0 : 200); d.card = draftCard(d);
    await sleep(reduced() ? 0 : 500);
    await alva('<p>Want me to publish it, or change anything?</p>', { extra: options(['Publish', 'Change something'], l => l === 'Publish' ? publish(d) : change(d)) });
    busy = false;
  }
  async function publish(d) {
    busy = true; user('Publish');
    d.card.querySelector('.pcv-draft-label').textContent = 'Your thesis';
    state.myThesis = { body: d.body, ticker: d.ticker, side: d.side, author: 'Hugo' };
    await alva('<p>Published. I’m already reading sources for it, and its simulated return starts today. Next, set up your profile so people know who’s behind the call.</p>');
    if (!alive) return;
    if (!reduced()) await form.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(12px)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
    form.hidden = true; dock.hidden = false;
    if (!reduced()) dock.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE, fill: 'backwards' });
    toBottom();
  }
  async function change(d) {
    busy = true; user('Change something');
    await alva('<p>Sure. What should change?</p>', { extra: options(['Make it shorter', d.side === 'long' ? 'Make it a short' : 'Make it a long'], l => {
      user(l); const n = { ...d };
      if (l === 'Make it shorter') n.body = d.body.split(/(?<=\.)\s/)[0]; else n.side = d.side === 'long' ? 'short' : 'long';
      propose(n);
    }) });
    busy = false;
  }
  function start(text, preset) {
    const known = Object.keys(LOGO).find(s => new RegExp(`\\$?\\b${s}\\b`, 'i').test(text));
    const d = preset ? { ...preset } : { body: text.replace(/\s*$/, /[.!?]$/.test(text) ? '' : '.'), ticker: known || 'NVDA', side: /bear|short|fall|drop|down|won’t|won't/i.test(text) ? 'short' : 'long' };
    user(text); draft = d; propose(d);
  }
  // CH1: example idea cards (scroll sideways) + “I’ll write my own”, all inside the bubble.
  function ideaCards() {
    const wrap = node('div', 'pcv-ideas-wrap');
    const rail = node('div', 'pcv-ideas', IDEAS.map((x, i) => `<button type="button" class="pcv-idea-card" data-i="${i}"><span class="pcv-idea-chip">${LOGO[x.ticker] ? `<img src="${LOGO[x.ticker]}" alt="">` : '<i class="v4-chip-blank"></i>'}${x.ticker}</span><p>${esc(x.text)}</p></button>`).join(''));
    const own = node('button', 'pcv-own', 'I’ll write my own'); own.type = 'button';
    wrap.append(rail, own);
    rail.querySelectorAll('.pcv-idea-card').forEach((b, k) => {
      if (!reduced()) b.animate([{ opacity: 0, transform: 'translateX(16px)' }, { opacity: 1, transform: 'none' }], { duration: 360, delay: 120 + k * 70, easing: EASE, fill: 'backwards' });
      b.addEventListener('click', () => {
        if (busy || wrap.dataset.done) return; wrap.dataset.done = '1'; mark(wrap, b);
        const x = IDEAS[b.dataset.i];
        start(x.text, x.draft ? { ...x.draft } : { body: x.text, ticker: x.ticker, side: 'long' });
      });
    });
    own.addEventListener('click', () => { if (wrap.dataset.done) return; field.focus(); field.placeholder = 'Your view in one sentence'; });
    return wrap;
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const t = field.value.trim(); if (!t || busy) return; field.value = '';
    if (draft) { user(t); toast('This preview only drafts your first message.'); return; }
    const w = log.querySelector('.pcv-ideas-wrap'); if (w) { w.dataset.done = '1'; w.querySelectorAll('button').forEach(o => { o.disabled = true; }); }
    start(t);
  });
  el.querySelector('[data-act="profile"]').addEventListener('click', () => go('profile'));
  el.start = async () => {
    await sleep(reduced() ? 0 : 200);
    await alva('<p>Let’s write your first thesis. Tell me what you’re watching: a ticker, a theme, or your view in one sentence. I’ll turn it into a draft.</p>', { extra: ideaCards() });
  };
  el.cleanup = () => { alive = false; };
  return el;
};

/* PV11 · Profile */
PAGES.profile = () => {
  state.watch ||= new Set(['NVDA', 'SNDK']);
  const el = twoCol('pcv-profile', { top: `<span></span>${switchBtn}`, title: 'Set up your profile.', text: 'From your X profile. This is how others see you.',
    foot: '<button class="pcv-btn pcv-btn-primary" data-act="next">Continue</button>',
    right: `<div class="pcv-scroll pcv-form">
      <div class="pcv-identity"><button type="button" class="pcv-photo" aria-label="Change photo"><img src="${IMG.jamie}" alt=""><span>${ic(ICON.camera, 12)}</span></button>
      <div class="pcv-field"><label for="pcvName">Name</label><input id="pcvName" value="Jamie Lin"><p class="pcv-handle">@jamielin_ · <button type="button" class="pcv-link" data-act="handle">Edit</button></p></div>
      <div class="pcv-field"><label for="pcvBio">Bio (optional)</label><input id="pcvBio" value="Semis &amp; AI infra. Long-only, 3–5y horizon."></div></div>
      <div class="pcv-follow"><h2>What do you follow? (optional)</h2><p>Added to your watchlist</p>
        <div class="pcv-chips">${FOLLOW.map(s => `<button type="button" class="pcv-chip" data-sym="${s}"><img src="${LOGO[s]}" alt=""><span>${s}</span><img class="pcv-chip-check" src="${ICON.checkTeal}" alt=""></button>`).join('')}<button type="button" class="pcv-chip is-more"><span>More</span>${ic(ICON.right, 12)}</button></div></div>
    </div>` });
  const paint = () => el.querySelectorAll('[data-sym]').forEach(b => { const on = state.watch.has(b.dataset.sym); b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on)); });
  el.querySelectorAll('[data-sym]').forEach(b => b.addEventListener('click', () => {
    const s = b.dataset.sym; state.watch.has(s) ? state.watch.delete(s) : state.watch.add(s); paint();
    if (!reduced()) b.animate([{ transform: 'scale(.95)' }, { transform: 'none' }], { duration: 180, easing: EASE });
  }));
  el.querySelector('.is-more').addEventListener('click', () => toast('Search all tickers in the full app.'));
  el.querySelector('.pcv-photo').addEventListener('click', () => toast('Photo comes from your X profile.'));
  el.querySelector('[data-act="handle"]').addEventListener('click', () => toast('Your handle can be changed later in Settings.'));
  el.querySelector('[data-act="next"]').addEventListener('click', () => go('follow'));
  paint();
  return el;
};

/* PV12 / PV13 · Follow (X login → connected import; other logins → Connect) */
PAGES.follow = () => {
  state.following ||= new Set(['gavin', 'satya']);
  if (state.xImported === undefined) state.xImported = state.provider === undefined || state.provider === 'x';
  const av = p => `<img class="pcv-avatar" src="${esc(api.asset(p.avatar))}" alt="">`;
  const el = twoCol('pcv-follow-page', { top: `${back('profile')}${skipBtn}`, title: 'Follow people you trust.', text: 'Get their next thesis and its latest signals as soon as they share it.',
    foot: '<p class="pcv-count" aria-live="polite"></p><button class="pcv-btn pcv-btn-primary" data-act="next">Next</button>',
    right: `<div class="pcv-scroll"><div class="pcv-import-slot"></div><div class="pcv-or"><i></i><span>or</span><i></i></div>
      <div class="pcv-people">${PEOPLE.map(p => `<div class="pcv-person">${av(p)}<div><strong>${esc(p.name)}</strong><span data-reason="${p.id}"></span></div><button type="button" class="pcv-follow-btn" data-follow="${p.id}">Follow</button></div>`).join('')}</div></div>` });
  const slot = el.querySelector('.pcv-import-slot'), xLogo = img(ID.importX, 'pcv-x-logo');
  const paintImport = () => {
    slot.innerHTML = state.xImported
      ? `<div class="pcv-import is-on"><div class="pcv-import-row">${xLogo}<div><strong>Import from X</strong><span>Bring in people you already follow</span></div><b>Connected</b></div><i class="pcv-import-rule"></i><div class="pcv-import-row"><div class="pcv-x-avatars">${PEOPLE.slice(0, 6).map(av).join('')}<span>+6</span></div><p>12 people found</p></div></div>`
      : `<div class="pcv-import"><div class="pcv-import-row">${xLogo}<div><strong>Import from X</strong><span>Bring in people you already follow</span></div><button type="button" class="pcv-btn pcv-btn-outline is-s" data-act="connect">Connect</button></div></div>`;
    slot.querySelector('[data-act="connect"]')?.addEventListener('click', async e => {
      spin(e.currentTarget); await sleep(reduced() ? 0 : 900);
      state.xImported = true; paintImport(); paint();
      if (!reduced()) slot.firstElementChild.animate([{ opacity: .4, transform: 'scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE });
    });
  };
  const reason = p => state.xImported ? FOLLOW_REASONS[p.id] || (p.id === 'chamath' ? 'Writes on AI and growth stocks' : 'New on Alva this week') : p.role;
  const paint = () => {
    PEOPLE.forEach(p => { el.querySelector(`[data-reason="${p.id}"]`).textContent = reason(p); });
    el.querySelectorAll('[data-follow]').forEach(b => { const on = state.following.has(b.dataset.follow); b.textContent = on ? 'Following' : 'Follow'; b.classList.toggle('is-on', on); });
    el.querySelector('.pcv-count').textContent = `${state.following.size} selected`;
  };
  el.querySelectorAll('[data-follow]').forEach(b => b.addEventListener('click', () => { const k = b.dataset.follow; state.following.has(k) ? state.following.delete(k) : state.following.add(k); paint(); }));
  const next = () => go('notifications');
  el.querySelector('[data-act="skip"]').addEventListener('click', next);
  el.querySelector('[data-act="next"]').addEventListener('click', next);
  paintImport(); paint();
  return el;
};

/* PV14 / PV15 · Notifications */
PAGES.notifications = () => {
  const el = twoCol('pcv-notes', { top: `${back('follow')}${skipBtn}`, title: 'Don’t miss the next signal.', text: 'Alva is now tracking signals for the theses you bookmarked. Get notifications so you don’t miss new opportunities.',
    foot: '<p class="pcv-count">You can change this anytime in Settings.</p><button class="pcv-btn pcv-btn-primary" data-act="on">Turn on notifications</button>',
    right: `<div class="pcv-note-stack">${NOTES.map(n => `<article class="pcv-note"><img src="${A('assets/alva-app-icon.svg')}" alt=""><div><div class="pcv-note-top"><strong>${esc(n.title)}</strong><span>${n.time}</span></div><em>alva.xyz</em><p>${esc(n.text)}</p></div></article>`).join('')}</div>` });
  el.querySelector('[data-act="skip"]').addEventListener('click', () => go('portfolio'));
  el.querySelector('[data-act="on"]').addEventListener('click', () => browserPrompt(v => { state.push = v; if (v === 'allowed') toast('Notifications are on.'); go('portfolio'); }));
  el.start = () => { if (!reduced()) el.querySelectorAll('.pcv-note').forEach((n, i) => n.animate([{ opacity: 0, transform: 'translateY(-16px) scale(.96)', filter: 'blur(4px)' }, { opacity: 1, transform: 'none', filter: 'blur(0)' }], { duration: 560, delay: 160 + i * 260, easing: EASE, fill: 'backwards' })); };
  el.cleanup = () => overlays.querySelector('.pcv-prompt')?.remove();
  return el;
};

/* PV16 · Portfolio */
PAGES.portfolio = () => {
  state.brokers ||= new Set();
  const el = twoCol('pcv-portfolio', { top: `${back(state.applicantPush === 'allowed' ? 'follow' : 'notifications')}${skipBtn}`, title: 'Connect your portfolio', text: 'See which theses and signals matter to the assets you hold.',
    foot: '<p class="pcv-count"></p><button class="pcv-btn pcv-btn-primary" data-act="next">Next</button>',
    right: `<div class="pcv-brokers">${BROKERS.map(b => `<div class="pcv-broker">${img(b.logo, 'pcv-broker-logo')}<strong>${b.name}</strong>${b.beta ? '<em>Beta</em>' : ''}<button type="button" class="pcv-btn pcv-btn-outline is-s" data-broker="${b.id}">Connect</button></div>`).join('')}</div>` });
  const paint = () => {
    el.querySelectorAll('[data-broker]').forEach(b => { if (b.querySelector('.pcv-spinner')) return; const on = state.brokers.has(b.dataset.broker); b.textContent = on ? 'Connected' : 'Connect'; b.classList.toggle('is-on', on); b.disabled = false; });
    el.querySelector('.pcv-count').textContent = `${state.brokers.size} connected`;
    const nx = el.querySelector('[data-act="next"]'); nx.disabled = !state.brokers.size;   // PV16: Next stays disabled until a broker is connected (Skip is the way out)
  };
  el.querySelectorAll('[data-broker]').forEach(b => b.addEventListener('click', async () => {
    const k = b.dataset.broker;
    if (state.brokers.has(k)) { state.brokers.delete(k); paint(); return; }
    spin(b); await sleep(reduced() ? 0 : 800); b.innerHTML = ''; state.brokers.add(k); paint();
  }));
  el.querySelector('[data-act="skip"]').addEventListener('click', () => go('ready'));
  el.querySelector('[data-act="next"]').addEventListener('click', () => go('ready'));
  paint();
  return el;
};

/* PV17 · You’re all set (960, m1 fills the modal) → opens onto For You */
PAGES.ready = () => {
  const el = page('ready', 'pcv-ready', `<div class="pcv-ready-iris" aria-hidden="true"></div><canvas class="pcv-confetti" aria-hidden="true"></canvas><div class="pcv-ready-copy" role="status">
    <div class="pcv-ready-badge"><i class="pcv-ready-ring"></i><i class="pcv-ready-ring"></i><svg viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="28"/><path d="M17 28.5l7.5 7.5L39.5 21"/></svg></div>
    <h1>You’re all set.</h1><p>Alva is tracking your thesis.</p></div>`);
  // 12-01 · In, as on mobile (ready.js): the success circle is a hole in a green sheet. The hole starts larger than
  // the modal (the previous page shows through it) and closes down to the circle (r 36); near the end the previous
  // page fades to white inside it, so the hole becomes the white circle. Then the circle breathes once, the tick
  // draws, two rings ripple out, the copy and the confetti arrive.
  const iris = el.querySelector('.pcv-ready-iris');
  const IN = 540, R = 36, easeIO = t => t < .5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2;
  if (!reduced()) el.classList.add('is-closing');
  el.start = async () => {
    const under = el.under; el.under = null;
    if (!reduced()) {
      const base = el.getBoundingClientRect(), u = base.width / el.offsetWidth || 1, bd = el.querySelector('.pcv-ready-badge').getBoundingClientRect();
      const cx = (bd.left - base.left + bd.width / 2) / u, cy = (bd.top - base.top + bd.height / 2) / u, Wp = el.offsetWidth, Hp = el.offsetHeight;
      const max = Math.ceil(Math.max(Math.hypot(cx, cy), Math.hypot(Wp - cx, cy), Math.hypot(cx, Hp - cy), Math.hypot(Wp - cx, Hp - cy))) + 4;
      const hole = r => { const m = `radial-gradient(circle at ${cx}px ${cy}px, transparent ${r}px, #000 ${r + .75}px)`; iris.style.webkitMaskImage = m; iris.style.maskImage = m; };
      hole(max);
      await tween(IN, easeIO, k => { hole(max + (R - max) * k); if (under) under.style.opacity = String(Math.min(1, Math.max(0, (.92 - k) / .3))); }, () => current === el);
      under?.remove();
      if (current !== el) return;
      el.classList.remove('is-closing');
      const svg = el.querySelector('.pcv-ready-badge svg'), path = el.querySelector('path'), len = path.getTotalLength();
      path.style.strokeDasharray = len;
      svg.animate([{ transform: 'none' }, { transform: 'scale(1.12)', offset: .4 }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,0,.3,1)' });
      path.animate([{ strokeDashoffset: len }, { strokeDashoffset: 0 }], { duration: 420, delay: 80, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' });
      el.querySelectorAll('.pcv-ready-ring').forEach((g, i) => g.animate([{ transform: 'scale(.9)', opacity: .55 }, { transform: 'scale(2.1)', opacity: 0 }], { duration: 900, delay: 120 + i * 220, easing: 'cubic-bezier(.2,.6,.3,1)', fill: 'both' }));
      [...el.querySelectorAll('h1,p')].forEach((t, i) => t.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 160 + i * 90, easing: 'cubic-bezier(.22,1,.36,1)', fill: 'backwards' }));
      confetti(el.querySelector('canvas'));
    } else under?.remove();
    await sleep(reduced() ? 600 : 2300);
    if (current === el) go('home');
  };
  return el;
};
function confetti(canvas) {
  const COLORS = ['#49a3a6', '#2a9b7d', '#f5ad19', '#ff7a59', '#6c8cff', '#b9dcd8', '#e6c3ff'];
  const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  canvas.width = w * dpr; canvas.height = h * dpr;
  const ctx = canvas.getContext('2d'); ctx.scale(dpr, dpr);
  const pieces = [];
  for (let b = 0; b < 6; b++) {
    const ox = w * (.1 + Math.random() * .8), oy = h * (.3 + Math.random() * .4), delay = b * .1 + Math.random() * .1;
    for (let i = 0; i < 34; i++) { const a = Math.random() * Math.PI * 2, s = 4 + Math.random() * 8;
      pieces.push({ x: ox, y: oy, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 4, delay, w: 6 + Math.random() * 6, h: 3 + Math.random() * 4, r: Math.random() * 3, vr: (Math.random() - .5) * .3, c: COLORS[i % COLORS.length] }); }
  }
  const t0 = performance.now();
  const tick = now => {
    const t = (now - t0) / 1000; ctx.clearRect(0, 0, w, h);
    for (const p of pieces) { if (t < p.delay) continue; p.vy += .32; p.vx *= .992; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, t - 1.8) / .8); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); ctx.restore(); }
    if (t < 2.7 && canvas.isConnected) requestAnimationFrame(tick); else ctx.clearRect(0, 0, w, h);
  };
  requestAnimationFrame(tick);
}

/* Browser permission prompt (PV5a / PV15 · 示意: native, top-left under the address bar) */
function browserPrompt(onAnswer) {
  overlays.querySelector('.pcv-prompt')?.remove();
  const p = node('div', 'pcv-prompt', `<p>alva.xyz wants to</p><div class="pcv-prompt-row"><span class="pcv-prompt-bell">${ic(ICON.bell, 16)}</span>Show notifications</div><div class="pcv-prompt-actions"><button type="button" data-v="denied">Block</button><button type="button" data-v="allowed" class="is-primary">Allow</button></div>`);
  overlays.append(p);
  if (!reduced()) p.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: SOFT_OUT });
  p.querySelectorAll('[data-v]').forEach(b => b.addEventListener('click', () => { p.remove(); onAnswer(b.dataset.v); }));
}
/* System notification (PV5b · 示意: OS, top-right) */
function systemNote(kind, { title, text }, onOpen) {
  overlays.querySelector('.pcv-sysnote')?.remove();
  const n = node('button', 'pcv-sysnote', `<img src="${A('assets/alva-app-icon.svg')}" alt=""><div><strong>${esc(title)}</strong><p>${esc(text)}</p></div><span>now</span>`);
  n.type = 'button'; overlays.append(n);
  if (!reduced()) n.animate([{ transform: 'translateX(110%)' }, { transform: 'none' }], { duration: 460, easing: EASE });
  n.addEventListener('click', () => { n.remove(); onOpen(); });
}

/* ───────────── For You + Thesis page + coach marks (PV18 · D1–D4) ───────────── */
function renderHome() {
  const mine = state.myThesis || { body: DRAFTS[OPTIONS_START[0]].body, ticker: 'NVDA', author: 'Hugo' };
  const NAV = [['For You', A('../assets/ui-for-you-f.svg')], ['Leaderboard', A('assets/v4/pc-icons/rank-l.svg')], ['Search', A('../assets/onboarding-search-l.svg')], ['Ask Alva', ICON.chatAi], ['Portfolio', A('assets/v4/pc-icons/wallet-l.svg')], ['Notifications', A('assets/v4/pc-icons/inbox-dot-l.svg')], ['Settings', A('../assets/ui-settings-l.svg')]];
  const PC_PILLS = [...PILLS, 'Financials', 'Healthcare', 'Energy & Materials', 'Consumer', 'Industrials', 'Macro'];
  home.innerHTML = `
    <aside class="pcv-side">
      <div class="pcv-side-top"><img class="pcv-side-logo" src="${A('assets/v4/logo-wordmark.svg')}" alt="Alva"><span class="pcv-side-collapse" aria-hidden="true"><img src="${A('assets/v4/pc-icons/sidebar-onoff.svg')}" alt=""></span></div>
      <button type="button" class="pcv-btn pcv-btn-primary is-create">${ic(ICON.plus, 16)}Create</button>
      <nav class="pcv-nav">${NAV.map(([n, src], i) => `<a class="${i ? '' : 'is-on'}" data-nav="${n}">${n === 'Notifications' ? `<img class="pcv-nav-dot" src="${src}" alt="">` : ic(src, 16)}${n}</a>`).join('')}</nav>
      <nav class="pcv-nav is-foot"><a>${ic(A('assets/v4/pc-icons/user-circle-plus-l.svg'), 16)}Invite</a><a>${ic(A('assets/v4/pc-icons/mobile-l.svg'), 16)}Get the app</a><a class="pcv-me"><img src="${api.asset(PEOPLE[6].avatar)}" alt="">YGGYLL</a></nav>
    </aside>
    <main class="pcv-main">
      <section class="pcv-feed">
        <header class="pcv-feed-head"><h1>For You</h1><div class="pcv-pill-rail"><div class="pcv-pills">${PC_PILLS.map((p, i) => `<span class="${i ? '' : 'is-on'}">${esc(p)}</span>`).join('')}</div><span class="pcv-pill-more" aria-hidden="true"><img src="${A('assets/v4/pc-icons/arrow-down-l2.svg')}" alt=""></span></div></header>
        <div class="pcv-feed-scroll">
          ${feedCard({ name: mine.author, role: 'Your thesis', time: 'Just now', avatar: avatarImg(IMG.stewie), tickers: [[mine.ticker, null]], ret: { seed: 5, label: '+0.0%', flat: true }, body: esc(mine.body), bookmarks: 68, cls: 'is-feed pcv-pinned' })}
          ${thesisCard({ ...P.gavin, ret: { seed: 7, label: '−5.6%' } }, 'gavinHome', 'is-feed is-down', 692)}
          ${thesisCard(P.satya, 'satya', 'is-feed', 692)}
          ${thesisCard(P.sam, 'sam', 'is-feed', 692)}
        </div>
      </section>
      <section class="pcv-detail" hidden>
        <header class="pcv-dtop">
          <div class="pcv-dtop-id">${avatarImg(IMG.stewie)}<div><strong>${esc(mine.author)}</strong><span>Your thesis</span></div></div>
          <button class="pcv-btn pcv-btn-primary is-s pcv-update" type="button">Update</button></header>
        <div class="pcv-dscroll">
          <section class="pcv-sim"><b>+0.0%</b><div class="pcv-sim-chart"><i></i><i></i></div><div class="pcv-axis"><span>Today</span><span>Now</span></div></section>
          <section class="pcv-dupd"><div class="pcv-time"><span>Just now</span><em>Latest</em></div>${chip(mine.ticker, null)}<p>${esc(mine.body)}</p></section>
          <nav class="pcv-dtabs"><button type="button" class="is-on" data-tab="overview"><img src="${ICON.live}" alt="">Overview</button><button type="button" data-tab="signals"><img src="${ICON.live}" alt="">Signals</button></nav>
          <section class="pcv-panel" data-panel="overview"><article class="pcv-overview"><div class="pcv-overview-head"><img src="${IMG.alva}" alt=""><strong>Writing your first overview…</strong></div>
            <p>Alva is reading the sources behind your thesis to sum up what supports and challenges it.</p>
            <div class="v4-skel"><i style="width:72px;height:20px"></i><i style="width:420px"></i><i style="width:340px"></i></div>
            <div class="v4-skel"><i style="width:72px;height:20px"></i><i style="width:280px"></i></div></article></section>
          <section class="pcv-panel" data-panel="signals" hidden>${DETAIL_SIGNALS.map(s => `<article class="pcv-dsig"><div class="pcv-dsig-q"><div class="pcv-dsig-id">${avatarImg(s.avatar)}<div><strong>${esc(s.name)}</strong><span>${esc(s.role)}</span></div><time>${esc(s.time)}</time></div><p>${esc(s.quote)} <a>${esc(s.link)}</a> ↗</p></div>
            <p class="pcv-alva-para"><span class="v4-stance">${alvaMark()}<em class="${s.stance === 'Supports' ? 'is-supports' : 'is-mixed'}">${s.stance || 'Mixed'}</em></span>${esc(s.analysis)}</p><div class="pcv-dsig-fb">${ic(ICON.like, 16)}${ic(ICON.close, 16)}</div></article>`).join('')}</section>
        </div>
        <div class="pcv-float"><span>${ic(ICON.bookmark, 16)}68</span><span>${ic(ICON.share, 16)}</span></div>
      </section>
    </main>
    <aside class="pcv-alva">
      <header class="pcv-alva-head"><span class="pcv-alva-btn" aria-hidden="true"><img src="${A('assets/v4/pc-icons/menu-l2.svg')}" alt=""></span><span class="pcv-alva-pill is-s"><img src="${ICON.logoPortrait}" alt=""><b>Alva</b></span><span class="pcv-alva-btn" aria-hidden="true"><img src="${A('assets/v4/pc-icons/unfold-l.svg')}" alt=""></span></header>
      <div class="pcv-alva-log">
        <div class="pcv-bubble">
          <p>Turnum Equities: Upcoming earnings for AI-related semiconductor read-throughs are being framed as active catalysts for memory and AI-hardware names</p>
          <p><b class="pcv-strong">Risk:</b><br>Jason’s Chips: Near-term risk-off pressure in semiconductors could overpower bullish memory-pricing views if crowded AI-hardware exposure continues to be repriced before earnings</p>
          <span class="pcv-btn pcv-btn-outline is-s pcv-bubble-btn">Connect Social Account</span></div>
        <p class="pcv-chat-time">Sep 4, 8:05 AM</p>
        <div class="pcv-bubble"><p>On it. I’ll read today’s posts from your 8 selected FinTwit accounts and condense them into one digest — top calls, ticker mentions, and sentiment shifts.<br>Want me to deliver this automatically each morning?</p><span class="pcv-bubble-link"><i></i>BTC Ultimate AI Trader</span></div>
        <div class="pcv-bubble"><p>On it. I’ll read today’s posts from your 8 selected FinTwit accounts and condense them into one digest — top calls, ticker mentions, and sentiment shifts.<br>Want me to deliver this automatically each morning?</p></div>
        <div class="pcv-alva-card"><img class="pcv-alva-card-ic" src="${A('assets/v4/pc-icons/scroll-done.svg')}" alt=""><div><strong>Market Reactions: SPY, XLE, WTI to Iranian Deal Headlines and Oil Dr…</strong><span>Read AppShell.tsx component with merge conflict markers</span></div></div>
        <div class="pcv-alva-thesis"><div class="pcv-alva-thesis-id">${avatarImg(api.asset(PEOPLE[0].avatar), 36)}<div><strong>Gavin Baker</strong><span>Thesis</span></div></div><p>Cheaper models would increase the return on AI spending and drive more token demand, redistributing margin dollars toward AI infrastructure providers.</p><div class="pcv-alva-thesis-tk">${chip('NVDA', null)}${chip('HOOD', null)}</div></div>
      </div>
      <button type="button" class="pcv-alva-more"><b>+2</b> messages<img src="${A('assets/v4/pc-icons/arrow-down-l1.svg')}" alt=""></button>
      <form class="pcv-alva-input" onsubmit="return false"><textarea placeholder="Ask Alva anything. @ for context, / for skills" aria-label="Ask Alva"></textarea><div class="pcv-alva-tools"><span class="pcv-alva-tool"><img src="${A('../assets/ui-add-l2.svg')}" alt=""></span><span class="pcv-alva-tool"><img src="${A('assets/v4/pc-icons/skill-l.svg')}" alt=""></span><i></i><span class="pcv-alva-tool"><img src="${A('assets/v4/pc-icons/microphone-l.svg')}" alt=""></span><img class="pcv-alva-send" src="${A('assets/v4/pc-icons/send-off.svg')}" alt=""></div></form>
    </aside>`;
  home.querySelectorAll('.pcv-feed .v4-mini').forEach(m => m.setAttribute('preserveAspectRatio', 'none'));   // 12-01: PC return line is 120 wide (Figma PV18)
  const feed = home.querySelector('.pcv-feed'), detail = home.querySelector('.pcv-detail'), pinned = home.querySelector('.pcv-pinned');
  const dscroll = home.querySelector('.pcv-dscroll'), tabs = home.querySelector('.pcv-dtabs');
  let step = -1, coach = null;
  const selectTab = n => { tabs.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('is-on', b.dataset.tab === n)); home.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== n; }); };
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b && step < 0) selectTab(b.dataset.tab); });
  const scrollTo = (to, ms = 520) => { const from = dscroll.scrollTop; to = Math.min(to, dscroll.scrollHeight - dscroll.clientHeight); if (reduced() || Math.abs(to - from) < 2) { dscroll.scrollTop = to; return Promise.resolve(); } return tween(ms, easeInOut, k => { dscroll.scrollTop = from + (to - from) * k; }); };
  // The Thesis page grows out of the card (rounded until full size), as on mobile.
  async function openDetail() {
    if (!detail.hidden) return;
    detail.hidden = false; dscroll.scrollTop = 0; selectTab('overview');
    if (reduced()) { feed.hidden = true; return; }
    const m = rel(detail), c = rel(pinned);
    const inset = `inset(${c.y - m.y}px ${m.x + m.w - (c.x + c.w)}px ${m.y + m.h - (c.y + c.h)}px ${c.x - m.x}px round 12px)`;
    detail.querySelector('.pcv-dtop').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 160, fill: 'backwards' });
    feed.animate([{ transform: 'none', opacity: 1 }, { transform: 'scale(.97)', opacity: .6 }], { duration: 520, easing: EASE_IO });
    await detail.animate([{ clipPath: inset }, { clipPath: 'inset(0 0 0 0 round 12px)', offset: .88 }, { clipPath: 'inset(0 0 0 0 round 0px)' }], { duration: 520, easing: EASE_IO }).finished.catch(() => {});
    feed.hidden = true;
  }
  async function closeDetail() {
    if (detail.hidden) return;
    feed.hidden = false;
    if (!reduced()) {
      await scrollTo(0, 260);
      const m = rel(detail), c = rel(pinned);
      const inset = `inset(${c.y - m.y}px ${m.x + m.w - (c.x + c.w)}px ${m.y + m.h - (c.y + c.h)}px ${c.x - m.x}px round 12px)`;
      feed.animate([{ transform: 'scale(.97)', opacity: .6 }, { transform: 'none', opacity: 1 }], { duration: 460, easing: EASE_IO });
      await detail.animate([{ clipPath: 'inset(0 0 0 0 round 0px)' }, { clipPath: 'inset(0 0 0 0 round 12px)', offset: .1 }, { clipPath: inset, opacity: 1, offset: .9 }, { clipPath: inset, opacity: 0 }], { duration: 460, easing: EASE_IO }).finished.catch(() => {});
    }
    detail.hidden = true;
  }
  // Coach mark: black 24% with a hole the size of the target, one bubble (300) pointing at it.
  function ensureCoach() {
    if (coach?.isConnected) return coach;
    coach = node('div', 'pcv-coach', `<div class="pcv-coach-hole"></div><div class="pcv-coach-tip"><svg class="pcv-coach-arrow" viewBox="0 0 16 10" aria-hidden="true"><path d="M0 10 8 0l8 10Z"/></svg><div class="pcv-coach-box" role="dialog" aria-modal="true"><h2></h2><p></p><div class="pcv-coach-foot"><span></span><button type="button" class="pcv-btn pcv-btn-primary is-xs"></button></div></div></div>`);
    overlays.append(coach);
    coach.querySelector('.pcv-coach-foot button').addEventListener('click', () => advance());
    coach.querySelector('.pcv-coach-hole').addEventListener('click', () => advance());
    if (!reduced()) coach.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
    return coach;
  }
  function place(r, i, align = 'center') {
    const c = ensureCoach(), hole = c.querySelector('.pcv-coach-hole'), tip = c.querySelector('.pcv-coach-tip'), arrow = c.querySelector('.pcv-coach-arrow');
    const first = !hole.style.width;
    hole.classList.toggle('is-moving', !first && !reduced());
    Object.assign(hole.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
    const g = GUIDE[i];
    c.querySelector('h2').textContent = g.title; c.querySelector('p').textContent = g.text;
    c.querySelector('.pcv-coach-foot span').textContent = `${i + 1} of 6`;
    const btn = c.querySelector('.pcv-coach-foot button');
    btn.hidden = false;   // 12-01: every step has its button (clicking the card / For You still works too)
    btn.textContent = g.action;
    const BW = 300, cx = r.x + r.w / 2;
    let left = align === 'left' ? 16 : align === 'right' ? r.x + r.w - BW : cx - BW / 2;
    if (align === 'start') left = r.x;
    left = Math.max(16, Math.min(W - 16 - BW, left));
    tip.style.left = `${left}px`; tip.style.top = `${r.y + r.h + 8}px`;
    arrow.style.left = `${Math.max(12, Math.min(BW - 28, cx - left - 8))}px`;
    tip.getAnimations().forEach(a => a.cancel());
    if (!reduced()) tip.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: first ? 120 : 200, easing: EASE, fill: 'backwards' });
  }
  const hideTip = () => coach?.querySelector('.pcv-coach-tip')?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' });
  const union = (a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; };
  const col = r => { const m = rel(home.querySelector('.pcv-main')); return { x: m.x, y: r.y, w: m.w, h: r.h }; };
  async function showStep(i) {
    step = i;
    if (i === 0) return place(col(rel(pinned)), 0, 'start');
    if (i === 1) { await scrollTo(0); return place(col(rel(home.querySelector('.pcv-sim'))), 1, 'start'); }
    if (i === 2) { selectTab('overview'); await scrollTo(tabs.offsetTop); const r = union(rel(tabs), rel(home.querySelector('.pcv-overview'))); r.h += 16; return place(col(r), 2, 'start'); }
    if (i === 3) { selectTab('signals'); await scrollTo(tabs.offsetTop); return place(col(union(rel(tabs), rel(home.querySelector('.pcv-dsig')))), 3, 'tab'); }
    if (i === 4) { await scrollTo(0); selectTab('overview'); const b = rel(home.querySelector('.pcv-update')); return place({ x: b.x - 6, y: b.y - 6, w: b.w + 12, h: b.h + 12 }, 4, 'right'); }
    if (i === 5) { const nav = [...home.querySelectorAll('.pcv-nav a')]; return place(union(rel(nav[0]), rel(nav[1])), 5, 'left'); }
  }
  async function advance() {
    if (step < 0) return;
    const i = step; hideTip();
    if (i === 0) { coach.querySelector('.pcv-coach-hole').style.opacity = '0'; await openDetail(); coach.querySelector('.pcv-coach-hole').style.opacity = ''; return showStep(1); }
    if (i === 5) { const c = coach; coach = null; step = -1; c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).finished.then(() => c.remove()); await closeDetail(); return; }
    return showStep(i + 1);
  }
  pinned.addEventListener('click', () => { if (step < 0) openDetail(); });
  home.querySelector('.pcv-update').addEventListener('click', () => { if (step < 0) toast('Updates are posted from the full app.'); });
  home.querySelectorAll('[data-nav]').forEach(a => a.addEventListener('click', () => { if (step < 0 && a.dataset.nav === 'For You') closeDetail(); }));
  return async () => {
    await sleep(reduced() ? 0 : 500);
    const jump = Number(q.get('guide'));
    if (jump > 1 && jump <= 6) { detail.hidden = false; feed.hidden = true; return showStep(jump - 1); }
    showStep(0);
  };
}

async function toHome() {
  const prev = current; current = null; currentName = 'home'; syncDemo();
  const startGuide = renderHome();
  home.hidden = false;
  if (reduced() || !prev) { bg.hidden = true; modal.hidden = true; scrim.hidden = true; prev?.remove(); return startGuide(); }
  // 12-01 · Out: the success modal simply closes — it shrinks and fades in place, the scrim and the landing behind
  // it fade with it, and For You is there underneath (was: an m1 sheet spreading over the screen, then an iris).
  const D = 340, out = [
    modal.animate([{ opacity: 1, transform: 'translate(-50%, -50%)' }, { opacity: 0, transform: 'translate(-50%, -50%) translateY(12px) scale(.96)' }], { duration: D, easing: SOFT_IN, fill: 'forwards' }),
    scrim.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D, easing: 'ease-in', fill: 'forwards' }),
    bg.animate([{ opacity: 1 }, { opacity: 0 }], { duration: D, easing: 'ease-in', fill: 'forwards' }),
  ];
  await Promise.all(out.map(x => x.finished.catch(() => {})));
  bg.hidden = true; modal.hidden = true; scrim.hidden = true; prev.remove();
  out.forEach(x => x.cancel());
  startGuide();
}

// BL2 · Get started now → the login modal rises over the landing (scrim fades in).
bg.querySelector('[data-act="start"]').addEventListener('click', () => {
  if (currentName !== 'landing') return;
  scrim.hidden = false; modal.hidden = false; currentName = '';
  if (!reduced()) {
    scrim.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 320, easing: 'ease-out' });
    modal.animate([{ opacity: 0, transform: 'translate(-50%, -50%) translateY(24px) scale(.96)' }, { opacity: 1, transform: 'translate(-50%, -50%)' }], { duration: 520, easing: EASE });
  }
  go('login');
});

/* ───────────── demo panel: jump to any step / pick branches ───────────── */
const demo = document.querySelector('#demo');
const LABEL = { landing: 'BL2 · Landing', login: 'PV1 · Login + teaching', invite: 'PV2 · Invite code', request: 'PV3 · Request an invite', listed: 'PV5 · On the list', declined: 'A10 · Not approved', approved: 'PV6 · You’re in', create: 'PV7 · Create your first thesis', chat: 'PV8 · Chat with Alva', profile: 'PV11 · Profile', follow: 'PV12 · Follow', notifications: 'PV14 · Notifications', portfolio: 'PV16 · Portfolio', ready: 'PV17 · You’re all set', home: 'PV18 · For You + guide' };
demo.innerHTML = `<button type="button" class="pcv-demo-toggle" aria-expanded="false">Demo steps</button>
  <div class="pcv-demo-panel" hidden>
    <div class="pcv-demo-group"><span>Login</span><div class="pcv-seg" data-key="provider"><button data-v="x">X</button><button data-v="google">Google / other</button></div></div>
    <div class="pcv-demo-group"><span>Invite request</span><div class="pcv-seg" data-key="outcome"><button data-v="approved">Approved</button><button data-v="declined">Declined</button></div></div>
    <div class="pcv-demo-group"><span>Notifications on the list page</span><div class="pcv-seg" data-key="applicantPush"><button data-v="">Not asked</button><button data-v="allowed">Allowed</button><button data-v="denied">Blocked</button></div></div>
    <ol class="pcv-demo-steps">${ORDER.map(n => `<li><button data-go="${n}">${LABEL[n]}</button></li>`).join('')}</ol>
    <button type="button" class="pcv-demo-restart">Restart</button>
  </div>`;
const panel = demo.querySelector('.pcv-demo-panel'), toggle = demo.querySelector('.pcv-demo-toggle');
toggle.addEventListener('click', () => { panel.hidden = !panel.hidden; toggle.setAttribute('aria-expanded', String(!panel.hidden)); });
function syncDemo() {
  demo.querySelectorAll('.pcv-seg').forEach(s => { const v = state[s.dataset.key] ?? (s.dataset.key === 'provider' ? 'x' : ''); s.querySelectorAll('button').forEach(b => b.classList.toggle('is-on', b.dataset.v === (s.dataset.key === 'provider' ? (v === 'x' ? 'x' : 'google') : v))); });
  demo.querySelectorAll('[data-go]').forEach(b => b.classList.toggle('is-on', b.dataset.go === currentName));
}
demo.querySelectorAll('.pcv-seg button').forEach(b => b.addEventListener('click', () => {
  const k = b.closest('.pcv-seg').dataset.key; state[k] = b.dataset.v || undefined;
  if (k === 'provider') state.xImported = undefined;
  syncDemo();
}));
// Jump without reloading (works inside an embedded artifact frame too).
function jumpTo(name) {
  overlays.replaceChildren(); current?.cleanup?.(); current?.remove(); current = null;
  routing = Promise.resolve();
  if (name === 'landing') { bg.hidden = false; home.hidden = true; home.replaceChildren(); scrim.hidden = true; modal.hidden = true; currentName = 'landing'; syncDemo(); return; }
  if (name !== 'login' && name !== 'landing') state.idea ||= DEMO_IDEA;
  if (name === 'follow') state.xImported = undefined;
  if (name === 'home') { bg.hidden = true; modal.hidden = true; scrim.hidden = true; home.hidden = false; currentName = 'home'; syncDemo(); renderHome()(); return; }
  bg.hidden = false; modal.hidden = false; scrim.hidden = false; home.hidden = true; home.replaceChildren();
  currentName = ''; go(name);
}
demo.querySelectorAll('[data-go]').forEach(b => b.addEventListener('click', () => jumpTo(b.dataset.go)));
demo.querySelector('.pcv-demo-restart').addEventListener('click', () => {
  Object.assign(state, { invite: '', idea: '', applicantPush: undefined, push: undefined, myThesis: undefined, watch: undefined, following: undefined, brokers: undefined, xImported: undefined, chatBack: undefined });
  jumpTo('landing');
});

/* ───────────── start ───────────── */
if (q.get('push')) state.applicantPush = q.get('push');
const first = ORDER.includes(q.get('step')) ? q.get('step') : 'landing';
if (!['landing', 'login'].includes(first)) state.idea ||= DEMO_IDEA;
jumpTo(first);
document.body.classList.add('is-ready');
