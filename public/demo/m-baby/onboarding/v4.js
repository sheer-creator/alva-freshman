/* Onboarding v4 · create your first thesis
 * Figma: Thesis MVP · section 17617:186252 (draft, 2026-11-27). Layout values
 * follow get_design_context for each frame; icons are the frames' own SVGs
 * (assets/v4/icons, exported from the file).
 *
 * Landing teaching (one screen, three segments that autoplay ~5s each and loop;
 * swipe or tap a progress line to jump; Get started = log in) → Login (shared
 * setup page) → Invite code (or request one: A6–A11, approval opens “Turn your
 * idea into a thesis” → chat) → C1 example theses + Create with Alva → CH1–CH3
 * Alva chat → O1 Profile → O2 Follow → N1 Notifications (shared) → Portfolio
 * (shared setup page) → Ready (shared) → For You with the new thesis pinned and
 * a six-step guide that continues on the Thesis page.
 *
 * Motion follows the existing onboarding: page changes use transitions.js;
 * content inside a page uses the Track variant's long ease-out
 * (cubic-bezier(.22,1,.36,1)) and its heading swap (old copy lifts away, new
 * copy rises in). The Thesis page opens from its card the way thesis-motion
 * does: the page grows out of the card with rounded corners, and squares them
 * only once it is full size. Login, invite check, broker access and publishing
 * are simulated.
 */
import { node, escapeHTML as esc } from './ui.js';
import { PEOPLE } from './setup.js?v=48';

export const V4_STEPS = ['landing', 'login', 'invite', 'request', 'listed', 'declined', 'approved', 'create', 'chat', 'profile', 'follow', 'notifications', 'portfolio', 'ready', 'home'];
const STD = 'cubic-bezier(.4,0,.2,1)';

const A = path => new URL(path, import.meta.url).href;
const EASE = 'cubic-bezier(.22,1,.36,1)';
const EASE_IO = 'cubic-bezier(.65,0,.35,1)';
const SOFT = EASE_IO;                         // = easeInOut (INOUT3), the stage 1 list scroll: one feel for the whole Landing
const SOFT_OUT = 'cubic-bezier(.33,1,.68,1)';  // its settling half (ease-out cubic), for things arriving
const SOFT_IN = 'cubic-bezier(.32,0,.67,0)';   // its starting half (ease-in cubic), for things leaving
// 12-01 rule for the whole Landing: speeding up, the acceleration grows from low to high; slowing
// down, the deceleration falls from high to low (cubic in / out, t² / (1 − x)ⁿ speed curves).
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const easeOut = t => 1 - Math.pow(1 - t, 4);
const easeInOut = t => t < .5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2;   // INOUT3

const LOGO = {
  GOOGL: A('../assets/feed-logo-goog.svg'), AMZN: A('../assets/feed-logo-amzn.svg'), MSFT: A('../assets/feed-logo-msft-real.svg'),
  NVDA: A('../assets/feed-logo-nvda-real.png'), TSM: A('../assets/feed-logo-tsm.png'), TSLA: A('../assets/onboarding-tsla.svg'),
  QQQ: A('../assets/onboarding-qqq.svg'), META: A('../assets/feed-logo-meta.svg'), MU: A('../assets/filter-logo-mu.png'),
  AAPL: A('assets/v4/logo-aapl.png'), SNDK: A('assets/v4/logo-sndk.png'), AMD: A('../assets/feed-logo-amd.svg'),
};
const IMG = {
  chartGoogl: A('../assets/feed-real-googl.png'), chartMsft: A('../assets/feed-real-msft.png'), chartAmzn: A('../assets/feed-real-amzn.png'),
  alva: A('assets/alva-source-12646-154584.svg'),
  stewie: A('../assets/feed-source-gavin-baker.png'), matt: A('../assets/social-matt-bryson.png'), semi: A('../assets/social-semianalysis.png'),
  jamie: A('assets/v4/avatar-jamie.png'), mickie: A('assets/v4/avatar-mickie.png'),
};
const IC = name => A(`assets/v4/icons/${name}.svg`);
const ICON = {
  back: IC('arrow-left-l1'), chatAi: A('../assets/ui-chat-ai-l.svg'), bookmark: IC('bookmark-l'), share: IC('share-l'),
  chatL1: IC('chat-l1'), addL1: IC('add-l1'), more: IC('more-l1'), up: A('../assets/ui-arrow-up-l1.svg'),
  bell: IC('notification-l'), down: IC('arrow-down-l2'), right: IC('arrow-right-l2'), plus: IC('add-l2'), wave: IC('voice-wave-l'),
  forYou: A('../assets/thesis/tabbar-imgForYouF.svg'), search: A('../assets/thesis/tabbar-imgSearchL1.svg'), me: A('../assets/ui-me-l.svg'),
  addTab: A('../assets/ui-add-l2.svg'), like: IC('like-l'), close: IC('close-l1'), live: IC('live-l'), rank: IC('rank-f'),
  camera: IC('camera-l'), jensen: A('../assets/thesis/search-imgAvatarJensenHuang.png'), checkTeal: IC('check-f2-teal'), checkInk: IC('check-f2-ink'), logoPortrait: IC('logo-portrait'),
};
// Monochrome icons are masks so they follow the text colour (and dark mode).
const ic = (url, size, cls = '') => `<i class="v4-ic ${cls}" style="--ic:url('${url}');--s:${size}px" aria-hidden="true"></i>`;
const dial = dir => `<i class="v4-dial ${dir === 'down' ? 'is-down' : ''}">${ic(ICON.up, 8)}</i>`;
const chip = (symbol, dir = 'up', cls = '') => `<span class="v4-chip ${cls}">${LOGO[symbol] ? `<img src="${LOGO[symbol]}" alt="">` : `<i class="v4-chip-blank"></i>`}<span>${esc(symbol)}</span>${dir ? dial(dir) : ''}</span>`;

// Thesis return / Mini chart: 72×16, line 1, gradient 22%→0 (flat = not traded yet).
function mini(seed, flat = false) {
  if (flat) return `<svg class="v4-mini" viewBox="0 0 72 16" width="72" height="16" aria-hidden="true"><path d="M0 8.5H69" stroke="currentColor" stroke-width="1"/><circle cx="69.5" cy="8.5" r="2.5" fill="currentColor"/></svg>`;
  const pts = []; let r = seed;
  for (let i = 0; i < 24; i++) { r = (r * 9301 + 49297) % 233280; pts.push([i / 23 * 72, Math.max(1, Math.min(15, 13 - 10 * (i / 23) + (r / 233280 - .5) * 4))]); }
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
  return `<svg class="v4-mini" viewBox="0 0 72 16" width="72" height="16" aria-hidden="true"><defs><linearGradient id="mg${seed}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path d="${d}L72 16L0 16Z" fill="url(#mg${seed})"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="1"/></svg>`;
}

const avatarImg = (src, size = 32) => `<img class="v4-avatar" style="--s:${size}px" src="${src}" alt="">`;
const meAvatar = (size = 32) => `<i class="v4-avatar v4-me" style="--s:${size}px" aria-hidden="true"></i>`;
const actions = count => `<div class="v4-actions"><span>${ic(ICON.chatAi, 16)}Ask Alva</span><span>${ic(ICON.bookmark, 16)}${count}</span></div>`;

/* Feed Card / Thesis (Content: padding 16 16 12, gap 12; Source post gap 8). */
function feedCard({ name, role, time, avatar, tickers = [], ret, body, charts = [], bookmarks = 0, more = false, cls = '' }) {
  return `<article class="v4-fc ${cls}">
    <div class="v4-fc-post">
      <div class="v4-id">${avatar}<div class="v4-id-copy"><strong>${esc(name)}</strong><span>${esc(role)}</span></div><time>${esc(time)}</time></div>
      ${tickers.length || ret ? `<div class="v4-basket"><div class="v4-tickers"><div class="v4-ticker-track">${tickers.map(t => chip(t[0], t[1])).join('')}</div><i class="v4-fade" aria-hidden="true"></i></div>${ret ? `<div class="v4-ret ${ret.flat ? 'is-flat' : ''}">${mini(ret.seed, ret.flat)}<span>${ret.label}</span></div>` : ''}</div>` : ''}
      <p class="v4-body">${body}${more ? ' <b class="v4-more">Show more</b>' : ''}</p>
    </div>
    ${charts.length ? `<div class="v4-media"><div class="v4-media-track">${charts.map(c => `<img src="${c}" alt="">`).join('')}</div></div>` : ''}
    ${actions(bookmarks)}
  </article>`;
}

function people(api) {
  const [gavin, satya, sam] = api.data.theses;
  const one = t => ({ name: t.author, role: t.role, time: t.timestamp, avatar: avatarImg(api.asset(t.avatar)), body: esc(t.body) });
  return {
    gavin: { ...one(gavin), tickers: [['GOOGL', 'down'], ['AMZN', 'up'], ['MSFT', 'up'], ['NVDA', 'up'], ['TSM', 'up']], ret: { seed: 7, label: '+12.4%' }, body: `${esc(gavin.body)} <b class="v4-cite">[1]</b>`, charts: gavin.charts.map(id => api.asset(id)), bookmarks: 68 },
    satya: { ...one(satya), tickers: [['MSFT', 'down']], ret: { seed: 3, label: '+12.4%' }, body: `${esc(satya.body)} <b class="v4-cite">[1]</b>`, charts: [api.asset(satya.charts[0])], bookmarks: 32 },
    sam: { ...one(sam), body: `${esc(sam.body)} <b class="v4-cite">[1]</b>`, bookmarks: 63 },
  };
}

// Signal / For You (onboarding stage): white card, quote block + Alva paragraph.
function stageSignal(s, avatar) {
  const tag = { Supports: 'is-supports', Mixed: 'is-mixed', Challenges: 'is-challenges' }[s.stance] || 'is-mixed';
  return `<article class="v4-ssig">
    <div class="v4-ssig-quote">
      <div class="v4-ssig-id">${avatarImg(avatar)}<div class="v4-ssig-copy"><strong>${esc(s.source)}</strong><span>${esc(s.role)}</span></div><time>${esc(s.time)}</time></div>
      <p>${esc(s.summary)} ${esc(new URL(s.url).hostname.replace(/^www\./, ''))} <span class="v4-arrow">↗︎</span></p>
    </div>
    <p class="v4-alva-para"><span class="v4-stance">${alvaMark()}<em class="${tag}">${esc(s.stance)}</em></span>${esc(s.analysis)}</p>
  </article>`;
}
const alvaMark = () => `<span class="v4-stance-alva"><img src="${IMG.alva}" alt="Alva"></span>`;

// In-out with a long, soft stop: speed rises as t² for the first 30%, then falls as (1 − x)³.
function easeInOutSoft(t) {
  const A = .3, v = 1 / (A / 3 + (1 - A) / 4);
  if (t <= 0) return 0; if (t >= 1) return 1;
  if (t < A) return v * A * (t / A) ** 3 / 3;
  const x = (t - A) / (1 - A);
  return v * (A / 3 + (1 - A) * (1 - (1 - x) ** 4) / 4);
}

function copySwap(holder, title, text, dir = 1) {
  const old = holder.querySelector('.v4-copy-text:not(.is-out)');
  if (old && old.querySelector('h1').textContent === title) return;
  const next = node('div', 'v4-copy-text', `<h1>${esc(title)}</h1><p>${esc(text)}</p>`);
  holder.append(next);
  if (!old) return;
  // Step change: the new copy slides in from the right (from the left when going back);
  // the old copy slides out the other way.
  old.classList.add('is-out');
  // 12-01: a stronger change — the old copy speeds away further (72) and blurs; the new title and
  // then its line (80ms later) come in from further out (120), from blurred to sharp.
  old.animate([{ opacity: 1, transform: 'none', filter: 'blur(0px)' }, { opacity: 0, transform: `translateX(${-72 * dir}px)`, filter: 'blur(6px)' }], { duration: 300, easing: SOFT_IN, fill: 'forwards' }).finished.catch(() => {}).finally(() => old.remove());
  [...next.children].forEach((el, i) => el.animate([
    { opacity: 0, transform: `translateX(${120 * dir}px)`, filter: 'blur(8px)' },
    { opacity: 1, transform: 'none', filter: 'blur(0px)' }
  ], { duration: 620, delay: 90 + i * 80, easing: EASE, fill: 'backwards' }));
}

function tween(duration, ease, step, alive = () => true) {
  return new Promise(resolve => {
    const start = performance.now();
    const tick = now => {
      if (!alive()) return resolve(false);
      const t = Math.min(1, (now - start) / duration);
      step(ease(t));
      if (t < 1) requestAnimationFrame(tick); else resolve(true);
    };
    requestAnimationFrame(tick);
  });
}

/* ───────────────────────── Landing · G1–G3 ───────────────────────── */
// One title + line per segment (G3a / G3b / G3 share the third).
const LANDING = [
  { title: 'Alva trades your thesis.', text: 'Write what you believe. Alva builds the position, adjusts it as you update, and shows the return.' },
  { title: 'It reads the market for you.', text: 'News, filings, podcasts and more, each one marked as supporting or challenging your idea.' },
  { title: 'Then it sums it all up.', text: 'The Overview boils every signal down to what’s working for your idea and what isn’t.' },
  { title: 'Find theses that make money.', text: 'The Leaderboard shows what’s working and the people behind it.' },
];
const SEGMENTS = [4700, 5200, 5100, 4800];   // 12-01: each step moves for ~2.3–2.9s, then holds still for ~2.3s (always over 2s); after the fourth, back to the first
// Step 2 · the signals Alva found for the idea, each marked as supporting or challenging it;
// step 3 sums the same four up as the Overview.
const LAND_SIGNALS = [   // 12-01: every signal carries real media (photos, a video still), two shown and "+N" for the rest;
//        the photos are the Thesis Media pool's (Figma 18052:117557), centre-cropped to 16:9 as Figma fills them
  { av: 'AMD', name: 'Market data', role: 'Price & volume', time: 'Nov 14, 16:00', quote: 'AMD closed above its July pullback high on volume 1.6× its 50-day average.', link: 'nasdaq.com', stance: 'Supports', analysis: 'More buyers are joining the move.', media: [{ src: 'assets/v4/signal/sig-trading-desk.jpg' }, { src: 'assets/v4/signal/sig-solar.jpg' }], more: 2 },
  { av: 'MS', name: 'Analyst note', role: 'Semiconductor research', time: 'Nov 17, 08:15', quote: 'A Morgan Stanley note flags MI450 supply limits through mid-2027.', link: 'x.com', stance: 'Challenges', analysis: 'Tight supply could slow the ramp.', media: [{ src: 'assets/v4/signal/sig-wafer.jpg' }, { src: 'assets/v4/signal/sig-port.jpg' }], more: 1 },
  { av: 'AMD', name: 'AMD Financial Analyst Day', role: 'Company event', time: 'Nov 11, 13:30', quote: 'AMD raised its 2027 data-center GPU revenue outlook at its analyst day.', link: 'ir.amd.com', stance: 'Supports', analysis: 'Guidance backs your idea.', media: [{ src: 'assets/v4/signal/sig-keynote.jpg', video: '2:14' }, { src: 'assets/v4/signal/sig-datacenter.jpg' }], more: 3 },
  { av: 'PE', name: 'Valuation', role: 'Earnings multiples', time: 'Nov 18, 09:00', quote: 'AMD trades at 38× forward earnings, above its 5-year average of 31×.', link: 'nasdaq.com', stance: 'Challenges', analysis: 'Little room for error at 38×.', media: [{ src: 'assets/v4/signal/sig-refinery.jpg' }, { src: 'assets/v4/signal/sig-ev-line.jpg' }], more: 2 },
];
const BOARD = [
  { name: 'Mickie', avatar: IMG.mickie, title: 'Nvidia Could Be Cisco 2000: Great Business, Poor Stock', tickers: [['NVDA', 'down']], ret: '+17.8%' },
  { name: 'harryz', title: 'Semis face near-term multiple compression despite strong demand', tickers: [['SMH', 'down']], ret: '+11.9%' },
  { name: 'rosy_a', title: 'TSLA: bearish in the short term', tickers: [['TSLA', 'down']], ret: '+11.7%' },
  { name: 'Mickie', avatar: IMG.mickie, title: 'NVDA Demand Cracks First at the Neoclouds', tickers: [['NVDA', 'down'], ['CRWV', 'down']], ret: '+11.0%' },
  { name: 'kevin_w', title: 'AMD rerates as MI400 ramps', tickers: [['AMD', 'up']], ret: '+9.8%' },
  { name: 'ttrader', title: 'Memory upcycle runs through 2026', tickers: [['MU', 'up']], ret: '+9.1%' },
  { name: 'harryz', title: 'META capex pays back through ads', tickers: [['META', 'up']], ret: '+8.6%' },
  { name: 'rosy_a', title: 'Apple’s AI cycle is slower than priced', tickers: [['AAPL', 'down']], ret: '+7.9%' },
  { name: 'kevin_w', title: 'NAND pricing turns for SanDisk', tickers: [['SNDK', 'up']], ret: '+7.2%' },
  { name: 'ttrader', title: 'Search moat holds through AI', tickers: [['GOOGL', 'up']], ret: '+6.5%' },
  { name: 'Mickie', avatar: IMG.mickie, title: 'TSMC pricing power holds into N2', tickers: [['TSM', 'up']], ret: '+6.1%' },
  { name: 'harryz', title: 'Azure growth re-accelerates', tickers: [['MSFT', 'up']], ret: '+5.8%' },
  { name: 'rosy_a', title: 'AWS margins expand on custom silicon', tickers: [['AMZN', 'up']], ret: '+5.4%' },
  { name: 'kevin_w', title: 'Nasdaq leadership narrows further', tickers: [['QQQ', 'down']], ret: '+5.0%' },
  { name: 'ttrader', title: 'Robotaxi optionality is underpriced', tickers: [['TSLA', 'up']], ret: '+4.7%' },
  { name: 'Mickie', avatar: IMG.mickie, title: 'HBM supply stays tight through 2026', tickers: [['MU', 'up']], ret: '+4.3%' },
  { name: 'harryz', title: 'Ad market holds up better than feared', tickers: [['META', 'up']], ret: '+3.9%' },
  { name: 'rosy_a', title: 'Edge AI lifts the iPhone cycle', tickers: [['AAPL', 'up']], ret: '+3.6%' },
  { name: 'kevin_w', title: 'Datacenter GPUs stay supply-bound', tickers: [['NVDA', 'up']], ret: '+3.2%' },
  { name: 'ttrader', title: 'AMD takes share in server CPUs', tickers: [['AMD', 'up']], ret: '+2.9%' },
];  // sample rows for the demo
const CARD_TOP = 131;   // stage cards start here (Figma: x 24, y 131, w 345)
const SIGNALS_Y = 195;  // the thesis page scrolled down: Signals title at y 195
const LIST_SCALE = .88;  // G3a · the list the card folds back into

function renderLanding(api) {
  const P = people(api);
  const root = node('section', 'page v4-full v4-landing');
  root.setAttribute('aria-label', 'What Alva does');
  // Thesis return / Version chart (313 × 40 inside the card's 16 inset): six segments, earlier
  // updates hollow, latest filled, Now dot at the end. retSvg(p) draws the series as it was
  // after p segments of time (0 < p ≤ 6): only the points so far, always spread across the full
  // width and fitted to the full height, the newest one moving in as the Now dot.
  const RX = [0, 16.98, 31.83, 48.81, 63.93, 80.9, 100], RY = [34.6, 31.2, 31.9, 21.2, 24.2, 15.8, 7.5], RW0 = 361;
  const RV = RY.map(y => RY[0] - y), TOP = Math.min(...RY), BOT = Math.max(...RY), SEG = RX.length - 1;
  const retValue = p => { const i = Math.min(SEG - 1, Math.floor(p)), f = p - i; return RV[i] + (RV[i + 1] - RV[i]) * f; };
  function retSvg(p, RW = RW0) {   // RW: the drawn width — the chart's real width, so its dots stay round wherever it is stretched (PC: 560)
    p = Math.max(.02, Math.min(SEG, p));
    const n = Math.floor(p + 1e-6), head = p - n > 1e-6;
    const xsF = RX.map(x => x / 100);              // the real spacing, re-normalised to what is shown
    const span = n >= SEG ? 1 : xsF[n] + (xsF[Math.min(SEG, n + 1)] - xsF[n]) * (p - n);
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push([xsF[i], RV[i]]);
    if (head) pts.push([span, retValue(p)]);
    const lo = Math.min(...pts.map(q => q[1])), hi = Math.max(...pts.map(q => q[1])), range = hi - lo || 1;
    const P = pts.map(([x, v]) => [x / span * RW, hi === lo ? BOT : BOT - (v - lo) / range * (BOT - TOP)]);
    const d = P.map((q, i) => `${i ? 'L' : 'M'}${q[0].toFixed(1)} ${q[1].toFixed(2)}`).join('');
    const last = P.length - 1;
    const dots = P.slice(1).map((q, j) => { const i = j + 1;
      return i === last ? `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(2)}" r="3" class="v4-dot-now"/>`
        : `<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(2)}" r="2.5" class="${i === last - 1 ? 'v4-dot-latest' : 'v4-dot-earlier'}"/>`; }).join('');
    return `<defs><linearGradient id="v4vc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path class="v4-vchart-area" d="${d}L${RW} 40L0 40Z" fill="url(#v4vc)"/><path class="v4-vchart-line" d="${d}" fill="none" stroke="currentColor" stroke-width="1.5"/>${dots}`;
  }
  const returnLine = `<svg class="v4-vchart" viewBox="0 0 ${RW0} 40" width="${RW0}" height="40" aria-hidden="true">${retSvg(SEG)}</svg>`;
  const stance = k => `<span class="v4-ostance is-${k.toLowerCase()}"><i><img src="${IMG.alva}" alt=""></i><b>${k}</b></span>`;
  root.innerHTML = `
    <div class="v4-stage" aria-hidden="true">
      <div class="v4-layer v4-n1">
        <div class="v4-tpage">
          <div class="v4-tp-author"><div class="v4-id">${P.gavin.avatar}<div class="v4-id-copy"><strong>Gavin Baker</strong><span>Managing Partner &amp; CIO, Atreides</span></div><time>Jul 13</time></div></div>
          <div class="v4-tp-ret"><div class="v4-ret-top"><b class="v4-ret-num">+12.4%</b><div class="v4-ret-chart">${returnLine}</div><div class="v4-axis"><span>24 Sep</span><span>Now</span></div></div></div>
          <div class="v4-tp-c">${chip('GOOGL', 'up')}
            <p class="v4-body">Cheaper models would increase the return on AI spending and drive more token demand, redistributing margin dollars toward AI infrastructure providers. [1]</p>
            <div class="v4-video"><img src="${A('assets/v4/poster-imf.jpg')}" alt=""><i></i><span class="v4-play"><img src="${A('assets/v4/icons/play-f.svg')}" alt=""></span></div></div>
        </div>
        <h2 class="v4-ov-title is-sig">Signals</h2>
        <div class="v4-think" aria-hidden="true">${alvaMark()}<span class="v4-think-text">Reading 4 signals</span></div>
        <canvas class="v4-matrix" aria-hidden="true"></canvas>
        <div class="v4-sig-view"><div class="v4-sig-list">${LAND_SIGNALS.map(x => `<article class="v4-sig-card"><div class="v4-dsig-quote"><div class="v4-dsig-id">${x.av === 'AMD' ? `<span class="v4-sig-logo"><img src="${LOGO.AMD}" alt=""></span>` : `<i class="v4-sig-ini">${x.av}</i>`}<div class="v4-dsig-copy"><strong>${esc(x.name)}</strong><span>${esc(x.role)}</span></div><time>${esc(x.time)}</time><em class="v4-sig-mini is-${x.stance.toLowerCase()}">${x.stance}</em></div><p>${esc(x.quote)} <a>${esc(x.link)}</a></p>${x.media ? `<span class="v4-sig-medias">${x.media.map((m, j) => `<span class="v4-sig-media${m.video ? ' is-video' : ''}"><img src="${A(m.src)}" alt="">${m.video ? `<i>${m.video}</i>` : ''}${x.more && j === x.media.length - 1 ? `<b>+${x.more}</b>` : ''}</span>`).join('')}</span>` : ''}</div>
          <p class="v4-alva-para"><span class="v4-stance">${alvaMark()}<em class="is-${x.stance.toLowerCase()}">${x.stance}</em></span>${esc(x.analysis)}</p></article>`).join('')}</div></div>
        <h2 class="v4-ov-title">Overview</h2>
        <div class="v4-ov-card"><span class="v4-ov-date">Updated Nov 18</span>
          <div class="v4-ov-group">${stance('Supports')}<ul><li>AMD is up 9.4% since publication as rising volume confirms the breakout.</li><li>Management raised its 2027 data-center GPU outlook at the analyst day.</li></ul></div>
          <div class="v4-ov-group">${stance('Challenges')}<ul><li>Morgan Stanley flags MI450 supply limits through mid-2027.</li><li>The stock now trades at 38x forward earnings, above its 5-year average.</li></ul></div>
        </div>
      </div>
      <div class="v4-layer v4-g3a"><div class="v4-col">
        ${[P.sam, P.satya, P.gavin, P.sam, P.satya, P.gavin, P.sam, P.satya, P.gavin, P.sam, P.satya, P.gavin, P.sam, P.gavin].map(x => feedCard({ ...x, cls: 'v4-stage-card is-above' })).join('')}
        ${feedCard({ ...P.sam, cls: 'v4-stage-card is-above' })}
        ${feedCard({ ...P.satya, cls: 'v4-stage-card is-above' })}
        ${feedCard({ ...P.gavin, cls: 'v4-stage-card is-focus' })}
        ${feedCard({ ...P.sam, cls: 'v4-stage-card is-below' })}
      </div></div>
      <div class="v4-layer v4-board"><div class="v4-col">
        <div class="v4-board-head"><span class="v4-trophy"><img src="${ICON.rank}" alt=""></span>
          <div class="v4-board-title"><h2>Leaderboard</h2></div></div>
        <div class="v4-board-rows">${BOARD.map((row, i) => `<div class="v4-stage-card v4-board-row"><b class="v4-rank">${i + 1}</b><div class="v4-board-main"><div class="v4-board-who">${row.avatar ? `<img src="${row.avatar}" alt="">` : '<i class="v4-chip-blank is-avatar"></i>'}<span>${esc(row.name)}</span></div><strong>${esc(row.title)}</strong><div class="v4-board-chips">${row.tickers.map(t => chip(t[0], t[1])).join('')}</div></div><b class="v4-board-ret">${row.ret}</b></div>`).join('')}</div>
      </div></div>
      <div class="v4-stage-blur"></div>
    </div>
    <div class="v4-land-fade" aria-hidden="true"></div>
    <img class="v4-land-logo" src="${A('assets/v4/logo-wordmark.svg')}" alt="Alva">
    <div class="v4-land-copy"><div class="v4-copy-holder" aria-live="polite"></div>
      <div class="v4-prog" role="tablist" aria-label="Steps">${LANDING.map((_, i) => `<button type="button" role="tab" aria-label="Step ${i + 1} of ${LANDING.length}" data-seg="${i}"><i><b></b></i></button>`).join('')}</div></div>
    <footer class="v4-land-dock"><button class="setup-next v4-next" type="button">Get started</button></footer>`;
  const stage = root.querySelector('.v4-stage');
  const n1 = root.querySelector('.v4-n1'), g3a = root.querySelector('.v4-g3a'), board = root.querySelector('.v4-board');
  const page = n1.querySelector('.v4-tpage'), retWrap = n1.querySelector('.v4-tp-ret');
  const sigTitle = n1.querySelector('.v4-ov-title.is-sig'), sigView = n1.querySelector('.v4-sig-view'), sigList = n1.querySelector('.v4-sig-list');
  const sigCards = [...sigList.children];
  const think = n1.querySelector('.v4-think'), thinkText = think.querySelector('.v4-think-text');
  const matrix = n1.querySelector('.v4-matrix'), mctx = matrix.getContext('2d');
  const ovTitle = n1.querySelector('.v4-ov-title:not(.is-sig)'), ovCard = n1.querySelector('.v4-ov-card'), ovItems = [...ovCard.querySelectorAll('.v4-ov-date, .v4-ostance, li')];
  // Overview bullets: words wrapped so the skeleton can hand over one visual line at a time.
  ovCard.querySelectorAll('li').forEach(li => { li.innerHTML = li.textContent.trim().split(/\s+/).map(w => `<span class="v4-ow">${esc(w)}</span>`).join(' '); });
  const skClear = () => { ovCard.getAnimations().forEach(x => x.cancel()); };
  // The Overview types itself in, one visual line at a time (date, stance chips, every wrapped
  // line of the bullets), words appearing quickly in order; the card starts small and grows
  // taller to take each new line just before it is typed.
  function typeReveal(start, LINE = 330, WORD = 30, GROW = 240) {
    const cr = ovCard.getBoundingClientRect(), k = cr.width / ovCard.offsetWidth;
    const lines = [];
    for (const el of ovCard.querySelectorAll('.v4-ov-date, .v4-ostance, li')) {
      if (el.tagName !== 'LI') { lines.push({ els: [el] }); continue; }
      let cur = null;
      for (const w of el.querySelectorAll('.v4-ow')) {
        const top = Math.round(w.getBoundingClientRect().top);
        if (!cur || Math.abs(cur.top - top) > 4) lines.push(cur = { els: [], top, li: cur ? null : el });
        cur.els.push(w);
      }
    }
    const PAD = 16, H = ovCard.offsetHeight;
    const bottom = ln => Math.min(H, Math.max(...ln.els.map(e => e.getBoundingClientRect().bottom - cr.top)) / k + PAD);
    const total = start + lines.length * LINE + GROW;
    const kf = [{ offset: 0, height: `${bottom(lines[0])}px` }];
    lines.forEach((ln, i) => {
      const t0 = start + i * LINE;
      if (i) {
        kf.push({ offset: (t0 - GROW) / total, height: `${bottom(lines[i - 1])}px`, easing: SOFT });
        kf.push({ offset: t0 / total, height: `${bottom(ln)}px` });
      }
      if (ln.li) ln.li.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: t0, easing: SOFT_OUT, fill: 'backwards' });
      ln.els.forEach((e, j) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: t0 + j * WORD, easing: 'linear', fill: 'backwards' }));
    });
    kf.push({ offset: 1, height: `${H}px` });
    ovCard.animate(kf, { duration: total, easing: 'linear', fill: 'backwards' });
    return total;
  }
  const g3col = g3a.querySelector('.v4-col'), focus = g3a.querySelector('.is-focus');
  const num = root.querySelector('.v4-ret-num');
  // 12-01: drawn in the chart's own width (the viewBox follows it), not stretched from 361 — on PC the card is
  // 560 wide and a stretched viewBox flattened the dots into ovals.
  const chartAt = p => { const svg = root.querySelector('.v4-vchart'), w = Math.round(svg.clientWidth) || RW0;
    if (svg.getAttribute('viewBox') !== `0 0 ${w} 40`) svg.setAttribute('viewBox', `0 0 ${w} 40`);
    svg.innerHTML = retSvg(p, w); };
  const holder = root.querySelector('.v4-copy-holder'), next = root.querySelector('.v4-next');
  const bars = [...root.querySelectorAll('.v4-prog b')];
  let pageIndex = 0, token = 0, alive = true, timer = 0, copyIndex = 0;
  copySwap(holder, LANDING[0].title, LANDING[0].text);
  const listAt = y => { g3col.style.transform = `translateY(${y}px) scale(${LIST_SCALE})`; };
  const listRest = () => CARD_TOP - focus.offsetTop * LIST_SCALE;
  const valid = t => alive && t === token;
  const running = () => stage.getAnimations({ subtree: true });
  const show1 = layer => [n1, g3a, board].forEach(l => { l.hidden = l !== layer; l.style.opacity = ''; l.style.filter = ''; l.style.transform = ''; });
  // The thesis is a card (x 16, w 361, 16 inside) on the grey stage. place(top, ret, s): card top,
  // how far its return block has opened (0…1) and its scale (from its top centre). The Overview
  // title and card follow 24 / 12 under the card's scaled foot.
  const RET_H = 110, AREA = [104, 584], LIST_S = 1, OV_FOOT = 520;
  const SIG_PAD = 8;   // the signals block starts 8 above the cards (room for the shadow)
  // In step 2 the page keeps scrolling past the Signals title, the signals pushing the title and card up, until the
  // first signal card sits 16 under the logo (or, where the logo is hidden — the PC login's teaching column —
  // 32 under the top of the clipping panel). 12-01: measured, not a fixed 200 — with media the cards grew and
  // the first one went under the logo. Measured once per layout, with no paint in between.
  let sigDriftCache = null;
  const sigDrift = () => {
    if (sigDriftCache != null) return sigDriftCache;
    const keep = [page.style.transform, sigTitle.style.top, sigView.style.top];
    place(n2Top(), 1);
    const rr = root.getBoundingClientRect(), k = root.offsetHeight / rr.height || 1;
    const top = (sigCards[0].getBoundingClientRect().top - rr.top) * k;
    const logo = root.querySelector('.v4-land-logo');
    let want;
    if (logo && logo.offsetWidth) want = (logo.getBoundingClientRect().bottom - rr.top) * k + 16;
    else { let clipTop = rr.top;   // the lowest top edge among the clipping ancestors (PC: the teaching column)
      for (let a = root.parentElement; a && a !== document.body; a = a.parentElement)
        if (getComputedStyle(a).overflow !== 'visible') clipTop = Math.max(clipTop, a.getBoundingClientRect().top);
      want = (clipTop - rr.top) * k + 32; }
    [page.style.transform, sigTitle.style.top, sigView.style.top] = keep;
    return (sigDriftCache = Math.round(top - want));
  };
  const sigAt = y => { sigList.style.transform = y ? `translateY(${y}px)` : ''; };
  let cardTop = 0, cardScale = 1;
  const place = (top, ret = 1, sc = 1) => {
    cardTop = top; cardScale = sc;
    retWrap.style.height = `${RET_H * ret}px`;
    page.style.transform = `translateY(${top}px) scale(${sc})`;
    const titleY = top + page.offsetHeight * sc + 24;
    ovTitle.style.top = sigTitle.style.top = think.style.top = `${titleY}px`; ovCard.style.top = matrix.style.top = `${titleY + 38}px`;
    sigView.style.top = `${titleY + 38 - SIG_PAD}px`;
  };
  // Centred in the animation area, but never above y 112 (8 under the logo): a card taller than
  // the area runs into the stage foot fade instead.
  const centred = ret => { place(0, ret); return Math.max(AREA[0] + 8, Math.round((AREA[0] + AREA[1]) / 2 - page.offsetHeight / 2)); };
  const ovVisible = on => [ovTitle, ovCard].forEach(e => { e.style.opacity = on ? '' : '0'; e.style.transform = ''; });
  const thinkOff = () => { think.style.opacity = '0'; thinkText.textContent = 'Reading 4 signals'; matrix.style.opacity = '0'; ovCard.style.height = ''; [...ovCard.children].forEach(k => { k.style.opacity = ''; }); };
  const sigVisible = on => { thinkOff(); [sigTitle, sigView].forEach(e => { e.style.opacity = on ? '' : '0'; }); sigCards.forEach(c => { c.style.cssText = ''; }); sigAt(0); };
  // Stage 2 end: shrunk, scrolled so the whole Overview card sits above the stage foot (y 520).
  const n2Top = () => OV_FOOT - ovCard.offsetHeight - 38 - 24 - page.offsetHeight * LIST_S;
  const stageBlur = stage.querySelector('.v4-stage-blur');
  // White stage for the thesis page (N1 / N2), the grey one for the Leaderboard (N3); the top
  // blur band only shows on grey.
  const stageGrey = k => {
    stage.style.background = k >= 1 ? '' : `color-mix(in srgb, var(--v4-stage-grey) ${(k * 100).toFixed(1)}%, var(--bg-container))`;
    stageBlur.style.opacity = k >= 1 ? '' : String(k);
  };

  // End state of each segment, without motion: what an interrupted or skipped segment snaps to.
  function settle(index) {
    skClear();
    running().forEach(a => a.cancel());
    board.querySelectorAll('.v4-board-row, .v4-board-head').forEach(e => { e.style.transform = ''; });
    num.textContent = '+12.4%'; chartAt(SEG);
    if (index === 0) { show1(n1); ovVisible(false); sigVisible(false); place(centred(1), 1); stageGrey(1); }
    else if (index === 1) { show1(n1); ovVisible(false); sigVisible(true); place(0, 1, LIST_S); place(n2Top() - sigDrift(), 1, LIST_S); stageGrey(1); }
    else if (index === 2) { show1(n1); sigVisible(false); ovVisible(true); place(0, 1, LIST_S); place(n2Top(), 1, LIST_S); ovItems.forEach(e => { e.style.opacity = ''; }); stageGrey(1); }
    else { show1(board); stageGrey(1); }
  }

  // 1 · The thesis card comes in, centred (N1a); then the return opens under the author row,
  //     the card staying centred, and grows point by point while the number follows (N1b).
  async function playP1(t) {
    show1(n1); ovVisible(false); sigVisible(false); stageGrey(1);
    num.textContent = '+0.0%'; chartAt(0);
    // 12-01: the card lands where it will stay (centred with the return open) and the return opens
    // downward under the author row — the card itself never moves again once it has landed.
    const y1 = centred(1), y0 = y1; place(y0, 0);
    if (api.reduced()) return settle(0);
    // The thesis first, on its own. Far to near, in perspective: the card starts low, small, out of
    // focus and tipped a little face-down (bottom edge away), and rises as it swings up to face the viewer.
    const S0 = .78, D0 = 120 + entryLag, DY = 420, PERSP = 'perspective(900px)';   // entryLag: after the Leaderboard has started to leave (loop)
    // 12-01: the entry runs on the layer around the card, not on the card itself. The card's own
    // transform belongs to place(), which the return's opening moves while the entry is still
    // landing; when an entry on the card ended it handed back to place()'s position in one frame,
    // and the card jumped ~55. Now the two compose and the entry ends at identity — no jump.
    const ox = page.offsetLeft + page.offsetWidth / 2, oy = y0 + page.offsetHeight / 2;
    n1.animate([
      { opacity: 0, filter: 'blur(6px)', transformOrigin: `${ox}px ${oy}px`, transform: `translateY(${DY}px) ${PERSP} rotateX(-38deg) scale(${S0})` },
      { opacity: 1, offset: .35 },
      { opacity: 1, filter: 'blur(0px)', transformOrigin: `${ox}px ${oy}px`, transform: `translateY(0px) ${PERSP} rotateX(0deg) scale(1)` }
    ], { duration: 1400, delay: D0, easing: SOFT_OUT, fill: 'backwards' });
    // 12-01: the return opens while the card is still rising (from 0.65s, not 1.15s), and its opening
    // only eases out — no overshoot. Before, the card almost stopped, then shot up again and sprang
    // back 4–5: a stop–go–back that read as a jolt. Now the card's rise and the return's opening add
    // up to one deceleration.
    await sleep(650 + entryLag); if (!valid(t)) return;
    // The return opens under the author row.
    retWrap.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: SOFT_OUT, fill: 'backwards' });
    retWrap.firstElementChild.animate([{ transform: 'translateY(12px)' }, { transform: 'none' }], { duration: 700, easing: SOFT_OUT, fill: 'backwards' });
    const open = tween(900, easeInOutSoft, k => place(y1, k), () => valid(t));
    await sleep(180); if (!valid(t)) return;
    const FINAL = 12.4, toPct = v => v / RV[SEG] * FINAL;
    await tween(1500, easeInOut, k => {
      const p = SEG * k; chartAt(p);
      const v = toPct(retValue(Math.max(.0001, p)));
      num.textContent = `${v < 0 ? '−' : '+'}${Math.abs(v).toFixed(1)}%`;
    }, () => valid(t));
    await open;
    if (!valid(t)) return;
    num.textContent = '+12.4%'; chartAt(SEG);
  }

  // 2 · Signals: one scroll up — the Signals title and the signal cards follow the card with a
  //     time lag, the cards rising in one after another, and the signals keep coming up until
  //     they have pushed the title and the card up and away.
  async function playP2(t) {
    if (api.reduced()) return settle(1);
    show1(n1); stageGrey(1); ovVisible(false);
    const y1 = centred(1); place(y1, 1); sigVisible(true);
    const t0 = parseFloat(sigTitle.style.top), v0 = parseFloat(sigView.style.top);
    // 12-01: one continuous scroll (was two: up to the Signals, then a slow drift of 200 more).
    // The card, the title and the signals each follow the same in-out with a soft, long stop,
    // the title and the signals a beat behind; all of it ends where the old drift ended.
    const yEnd = n2Top() - sigDrift(), D = yEnd - y1;
    const RUN = 2500, LAG = [0, 110, 200];             // 12-01: 2.5s (+ 0.36s card lags ≈ 2.9s of motion) with a quicker stop (see `at`)               // card, title, signals
    sigCards.forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(40px)' }, { opacity: 1, transform: 'none' }], { duration: 640, delay: 260 + i * 150, easing: SOFT_OUT, fill: 'backwards' }));
    // 12-01: each signal card trails the one above it by another 90ms, so the list moves with
    // the same time lag as the card → title → signals (the offset is on `translate`, so it adds to
    // the cards' rise-in, which runs on `transform`).
    const CARD_LAG = 90, SPAN = RUN - LAG[2], TOTAL = RUN + CARD_LAG * sigCards.length;
    // speed rises as t² over the first 30%, then falls as (1 − x)² — a shorter tail than
    // easeInOutSoft's (1 − x)³, so the signals stop sooner (deceleration still falls high → low)
    const quickStop = u => { const A = .3, v = 1 / (A / 3 + (1 - A) / 3); if (u <= 0) return 0; if (u >= 1) return 1;
      if (u < A) return v * A * (u / A) ** 3 / 3; const x = (u - A) / (1 - A); return v * (A / 3 + (1 - A) * (1 - (1 - x) ** 3) / 3); };
    const at = (ms, lag) => quickStop(Math.min(1, Math.max(0, (ms - lag) / SPAN)));
    await tween(TOTAL, u => u, u => {
      const ms = u * TOTAL;
      page.style.transform = `translateY(${y1 + D * at(ms, LAG[0])}px) scale(1)`;
      sigTitle.style.top = `${t0 + D * at(ms, LAG[1])}px`;
      sigView.style.top = `${v0 + D * at(ms, LAG[2])}px`;
      sigCards.forEach((c, i) => { c.style.translate = `0 ${(D * (at(ms, LAG[2] + (i + 1) * CARD_LAG) - at(ms, LAG[2]))).toFixed(2)}px`; });
    }, () => valid(t));
    if (!valid(t)) return;
    sigCards.forEach(c => { c.style.translate = ''; });
    place(yEnd, 1);
  }

  // 3 · Signals → Overview in one card (12-01): the signal cards fuse into a single, larger card;
  //   inside it the analysis plays on a dot matrix (a fixed grid where only the dots' brightness,
  //   size and colour change, like an LED panel); then that same card becomes the Overview.
  //   Fuse (0–0.9s): the cards fly into the Overview's slot and go in under an empty card that
  //     grows in there (200 high); the page scrolls back down.
  //   Analyse (inside the card): specks of signal (green supports, red challenges, a few teal;
  //     strong and faint, flickering) spiral in from the card's edges; a glow breathes at the
  //     centre, rings pulse outward, a faint vortex turns — all of it lit dots.
  //   Become the Overview: a ring of light sweeps out across the grid, the dots fade, and the same
  //     card grows to the Overview's height as its content comes up, all at once.
  async function playP3(t) {
    if (api.reduced()) return settle(2);
    settle(1);
    const yA = n2Top() - sigDrift(), yB = n2Top();
    const H = ovCard.offsetHeight, W = 361, AH = 200;
    const kids = [...ovCard.children];
    ovVisible(true); ovTitle.style.opacity = '0';
    kids.forEach(k => { k.style.opacity = '0'; });
    ovCard.style.height = `${AH}px`;
    sigTitle.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: SOFT_IN, fill: 'forwards' });
    tween(950, easeInOutSoft, k => place(yA + (yB - yA) * k, 1), () => valid(t));
    // fuse: the cards go in under the card
    const mid = SIG_PAD + AH / 2;
    sigCards.forEach((c, i) => {
      const dy = mid - (c.offsetTop + c.offsetHeight / 2);
      c.animate([{ opacity: 1, filter: 'blur(0px)', transform: 'none' }, { opacity: 0, filter: 'blur(8px)', transform: `translateY(${dy}px) scale(.9)` }],
        { duration: 700, delay: 40 + i * 70, easing: SOFT, fill: 'forwards' });
    });
    ovCard.animate([{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 220, easing: SOFT_OUT, fill: 'backwards' });
    // 12-01: the Overview title comes in with the fused card, not after its content
    ovTitle.style.opacity = '';
    ovTitle.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 260, easing: SOFT_OUT, fill: 'backwards' });
    // the grid, inside the card
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    matrix.width = W * dpr; matrix.height = AH * dpr; matrix.style.height = `${AH}px`; matrix.style.opacity = '1';
    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const P = 6, COLS = Math.floor(W / P), ROWS = Math.floor(AH / P), N = COLS * ROWS, ox = (W - COLS * P) / 2, oy = (AH - ROWS * P) / 2;
    const cx = W / 2, cy = AH / 2;
    const Ig = new Float32Array(N), Ir = new Float32Array(N), It = new Float32Array(N);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const specks = Array.from({ length: 30 }, (_, k) => {
      const strong = k % 10 < 3, a0 = rnd() * Math.PI * 2;
      return { col: k % 2 ? 'g' : 't', strong,         // 12-01: green and teal only — no red in the matrix
        r0: 120 + rnd() * 70, a0, dir: k % 3 ? 1 : -1, turns: 1 + rnd() * .8,
        alpha: strong ? .85 + rnd() * .15 : .4 + rnd() * .25, phase: rnd() * 6.28, tw: 150 + rnd() * 90,
        t0: 400 + (k % 3) * 240 + rnd() * 140, dur: 950 + rnd() * 250 };   // 12-01: earlier and quicker — step 3 moves for ~2.8s
    });
    const ARRIVE = Math.max(...specks.map(d => d.t0 + d.dur));
    const E0 = Math.round(ARRIVE - 420);
    const ease = x => x < .5 ? 4 * x ** 3 : 1 - Math.pow(-2 * x + 2, 3) / 2;
    const stamp = (buf, px, py, amp, rad) => {
      const c0 = Math.max(0, Math.floor((px - ox - rad) / P)), c1 = Math.min(COLS - 1, Math.ceil((px - ox + rad) / P));
      const r0 = Math.max(0, Math.floor((py - oy - rad) / P)), r1 = Math.min(ROWS - 1, Math.ceil((py - oy + rad) / P));
      for (let iy = r0; iy <= r1; iy++) for (let ix = c0; ix <= c1; ix++) {
        const dx = ox + ix * P + P / 2 - px, dy = oy + iy * P + P / 2 - py, d2 = (dx * dx + dy * dy) / (rad * rad);
        if (d2 < 1) buf[iy * COLS + ix] += amp * (1 - d2) * (1 - d2);
      }
    };
    const G = [42, 155, 125], R = [224, 83, 87], T = [73, 163, 166];
    // 12-01: the Alva mark, sampled onto the grid (12 × 12 dots), lit in its own colours at the centre
    const LM = 12, logo = new Map(); let lbox = null;   // lbox: the mark's grid box — the glow stays outside it
    await new Promise(res => {
      const img = new Image(); img.onload = img.onerror = () => res(img); img.src = IMG.alva;
      setTimeout(res, 400);
    }).then(img => {
      if (!img || !img.naturalWidth) return;
      const oc = document.createElement('canvas'); oc.width = oc.height = LM * 4;
      const x2 = oc.getContext('2d'); x2.drawImage(img, 0, 0, LM * 4, LM * 4);
      const px = x2.getImageData(0, 0, LM * 4, LM * 4).data;
      const c0 = Math.round((cx - ox) / P - LM / 2), r0 = Math.round((cy - oy) / P - LM / 2);
      lbox = { c0: c0 - 1, c1: c0 + LM, r0: r0 - 1, r1: r0 + LM };
      for (let j = 0; j < LM; j++) for (let i = 0; i < LM; i++) {
        let a = 0, rr = 0, gg = 0, bb = 0;
        for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) { const q = ((j * 4 + v) * LM * 4 + (i * 4 + u)) * 4; const al = px[q + 3] / 255; a += al; rr += px[q] * al; gg += px[q + 1] * al; bb += px[q + 2] * al; }
        if (a / 16 > .45) logo.set((r0 + j) * COLS + (c0 + i), [rr / a | 0, gg / a | 0, bb / a | 0]);
      }
    });
    if (!valid(t)) return;
    const draw = ms => {
      Ig.fill(0); Ir.fill(0); It.fill(0);
      for (const d of specks) {
        const p = Math.min(1, Math.max(0, (ms - d.t0) / d.dur)); if (p <= 0) continue;
        const e = ease(p), rr = d.r0 * Math.pow(1 - e, 1.4);
        const a = d.a0 + d.dir * Math.PI * 2 * d.turns * (e * .55 + e * e * .45);
        const amp = d.alpha * (.72 + .28 * Math.sin(ms / d.tw + d.phase)) * Math.min(1, p / .18) * (p > .9 ? (1 - p) / .1 : 1);
        stamp(d.col === 'g' ? Ig : d.col === 'r' ? Ir : It, cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, amp * 1.4, d.strong ? 14 : 10);
      }
      const on = Math.min(1, Math.max(0, (ms - 380) / 600));
      const off = ms > E0 ? Math.max(0, 1 - (ms - E0) / 500) : 1;
      const breathe = .75 + .25 * Math.sin(ms / 260);
      const bloomR = ms > E0 ? (ms - E0) / 520 * 230 : -1;
      mctx.clearRect(0, 0, W, AH);
      for (let iy = 0; iy < ROWS; iy++) for (let ix = 0; ix < COLS; ix++) {
        const i = iy * COLS + ix, x = ox + ix * P + P / 2, y = oy + iy * P + P / 2;
        const dx = x - cx, dy = y - cy, dist = Math.hypot(dx, dy);
        let tl = It[i];
        const lc = logo.get(i);
        if (lc) {                                          // the mark: its own colour, breathing a little
          const L = on * off * (.82 + .18 * breathe);
          if (L > .04) { mctx.fillStyle = `rgba(${lc[0]},${lc[1]},${lc[2]},${(.3 + .7 * L).toFixed(3)})`; mctx.beginPath(); mctx.arc(x, y, (1.4 + 2.8 * L) / 2, 0, 6.2832); mctx.fill(); continue; }
        }
        const inBox = lbox && ix >= lbox.c0 && ix <= lbox.c1 && iy >= lbox.r0 && iy <= lbox.r1;
        if (!inBox) tl += on * off * .55 * breathe * Math.exp(-(dist * dist) / (2 * 34 * 34));
        for (let k = 0; k < 2; k++) { const rp = ((ms / 1300 + k * .5) % 1); const rr = 46 + rp * 100; tl += on * off * .7 * (1 - rp) * Math.exp(-((dist - rr) ** 2) / 22); }
        if (!inBox) tl += on * off * .32 * Math.max(0, Math.sin(3 * Math.atan2(dy, dx) - dist / 14 + ms / 380)) ** 3 * Math.exp(-dist / 110);
        if (bloomR > 0) tl += .9 * Math.max(0, 1 - (ms - E0) / 620) * Math.exp(-((dist - bloomR) ** 2) / 120);
        const absorb = inBox ? .3 : 1;                   // specks fade as they reach the mark — taken in by it
        const g = Ig[i] * absorb, r = Ir[i] * absorb; tl *= absorb; const I = Math.min(1, g + r + tl);
        if (I < .04) { mctx.fillStyle = 'rgba(0,0,0,.08)'; mctx.fillRect(x - .65, y - .65, 1.3, 1.3); continue; }
        const C = g >= r && g >= tl ? G : r >= tl ? R : T;
        const sz = 1.2 + 3 * I;
        mctx.fillStyle = `rgba(${C[0]},${C[1]},${C[2]},${(.25 + .75 * I).toFixed(3)})`;
        mctx.beginPath(); mctx.arc(x, y, sz / 2, 0, 6.2832); mctx.fill();
      }
    };
    const END = E0 + 640;
    const run = tween(END, u => u, u => draw(u * END), () => valid(t));
    matrix.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: 300, easing: SOFT_OUT, fill: 'backwards' });
    // the same card becomes the Overview
    matrix.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: E0 + 200, easing: SOFT_IN, fill: 'forwards' });
    const grow = ovCard.animate([{ height: `${AH}px` }, { height: `${H}px` }], { duration: 640, delay: E0 + 260, easing: SOFT, fill: 'forwards' });
    kids.forEach(k => k.animate([{ opacity: 0, filter: 'blur(4px)', transform: 'translateY(6px)' }, { opacity: 1, filter: 'blur(0px)', transform: 'none' }],
      { duration: 560, delay: E0 + 420, easing: SOFT_OUT, fill: 'forwards' }));
    await run; await sleep(400); if (!valid(t)) return;
    grow.cancel(); ovCard.style.height = ''; kids.forEach(k => { k.getAnimations().forEach(x => x.cancel()); k.style.opacity = ''; });
    place(yB, 1);
    sigView.style.opacity = '0'; sigTitle.style.opacity = '0'; matrix.style.opacity = '0';
  }

  // 4 · One fast run with blur: the card + Overview give way to the thesis list and then the
  //     Leaderboard, all at the same speed; the stage turns grey; ranks count down to #1.
  async function playP4(t) {
    if (api.reduced()) return settle(3);
    settle(2); stageGrey(1);
    g3a.hidden = false; board.hidden = false;
    const restY = listRest();
    // 12-01: travel 2200 (was 3800). The fast part keeps its timing (speed-up 300ms, full speed to
    // 570ms); the slow-down is longer — the run is 2.3s, and everything after 570ms is slowing:
    // speed ∝ (1 − x)⁵, so it drops quickly, then a long tail comes slowly to rest. K maps the
    // 1.5s-based timings below (blur, crossfades, zoom, the staggered stop) onto the longer run.
    const RUN = 2300, TRAVEL = 2200, K = 1500 / RUN;
    const boardCol = board.querySelector('.v4-col');
    const A = .2 * K, B = .38 * K;                      // speed-up ends / the slow-down starts
    const vmax = 1 / (A / 3 + (B - A) + (1 - B) / 6);
    const travel = u => {
      if (u < A) { const x = u / A; return vmax * A * x ** 3 / 3; }
      if (u < B) return vmax * (A / 3 + (u - A));
      const x = (u - B) / (1 - B);
      return vmax * (A / 3 + (B - A) + (1 - B) * (1 - (1 - x) ** 6) / 6);
    };
    const ramp = (u, a, b) => Math.min(1, Math.max(0, (u - a) / (b - a)));
    const smooth = x => x * x * (3 - 2 * x);
    const listStart = restY - 900;                      // the list sits above the card, so the page scrolls up into it
    // The Leaderboard does not stop in one piece: rank 3 lands first, then 2, then 1, then the title.
    const lead = [...boardCol.querySelectorAll('.v4-board-row')].slice(0, 3).reverse(), head = boardCol.querySelector('.v4-board-head');
    const lagged = [...lead.map((el, i) => [el, i * .035 * K]), [head, .14 * K]];
    const LAGMAX = .14 * K, ZMIN = .8;
    const tr = u => travel(Math.min(1, Math.max(0, u)));
    await tween(RUN * (1 + LAGMAX), u => u, w => {
      const u = w * (1 + LAGMAX);
      const d = TRAVEL * tr(u);
      lagged.forEach(([el, lag]) => { el.style.transform = `translateY(${(TRAVEL * (tr(u - lag) - tr(u))).toFixed(1)}px)`; });
      // The whole stage pulls back (shrinks) into the fast run and comes forward again as it slows.
      const z = 1 - (1 - ZMIN) * smooth(Math.min(ramp(u, 0, .2 * K), 1 - ramp(u, .38 * K, .62)));
      n1.style.transform = `scale(${z.toFixed(4)}) translateY(${d}px)`;
      g3a.style.transform = `scale(${z.toFixed(4)})`;
      listAt(listStart + d);
      board.style.transform = `scale(${z.toFixed(4)}) translateY(${d - TRAVEL}px)`;
      const blur = 8 * smooth(Math.min(ramp(u, .02 * K, .16 * K), 1 - ramp(u, .36 * K, .54 * K)));   // a short blurred run
      const a = smooth(ramp(u, .13 * K, .21 * K)), b = smooth(ramp(u, .29 * K, .37 * K));
      n1.style.filter = g3a.style.filter = board.style.filter = `blur(${blur.toFixed(2)}px)`;
      n1.style.opacity = String(1 - a);
      g3a.style.opacity = String(a * (1 - b));
      board.style.opacity = String(b);
    }, () => valid(t));
    if (!valid(t)) return;
    lagged.forEach(([el]) => { el.style.transform = ''; });
    show1(board); stageGrey(1);
  }

  // Progress: played + current segment main/m1, the rest m1 16%. The current one fills left → right over the segment.
  function progress(index) {
    bars.forEach((b, i) => {
      b.getAnimations().forEach(a => a.cancel());
      b.style.transform = i < index ? 'none' : 'scaleX(0)';
      if (i === index) b.animate([{ transform: 'scaleX(0)' }, { transform: 'none' }], { duration: SEGMENTS[index], easing: 'linear', fill: 'forwards' });
    });
  }
  // Autoplay. Jumping (swipe, tap a line) starts the target segment's motion from its beginning.
  let ghost = null, entryLag = 0;   // the Leaderboard copy that leaves on the loop; the thesis entry's extra delay then
  async function show(index) {
    const t = ++token;
    page.style.opacity = '';
    clearTimeout(timer);
    const looped = index === 0 && pageIndex === LANDING.length - 1;
    ghost?.remove(); ghost = null; entryLag = 0;
    // 12-01: back to the start after the Leaderboard is a move, not a fade: a copy of the Leaderboard
    // speeds up and away — up 180, down to 92%, blurring and fading (ease-in: the acceleration
    // grows) — while the thesis card, a beat later, rises in from below as at the very start, the
    // two overlapping like the page turning on to the next screen.
    const g = looped && !api.reduced() ? board.cloneNode(true) : null;   // copied before settle() hides the Leaderboard
    settle(index === 0 ? 0 : index - 1);
    if (g) {                                               // …and animated after it, as settle() cancels running animations
      ghost = g; g.hidden = false; g.setAttribute('aria-hidden', 'true'); g.style.pointerEvents = 'none';
      board.after(g);
      g.animate([
        { opacity: 1, transform: 'none', filter: 'blur(0px)' },
        { opacity: 0, transform: 'translateY(-180px) scale(.92)', filter: 'blur(10px)' }
      ], { duration: 700, easing: SOFT_IN, fill: 'forwards' }).finished.catch(() => {}).finally(() => { g.remove(); if (ghost === g) ghost = null; });
      entryLag = 220;
    }
    pageIndex = index;
    progress(index);
    if (copyIndex !== index) {
      const dir = index === (copyIndex + 1) % LANDING.length ? 1 : index > copyIndex ? 1 : -1;
      copyIndex = index; copySwap(holder, LANDING[index].title, LANDING[index].text, dir);
    }
    timer = setTimeout(() => { if (valid(t)) show((index + 1) % LANDING.length); }, SEGMENTS[index]);
    await [playP1, playP2, playP3, playP4][index](t);
  }
  // Get started is the way in (log in); there is no Next or Skip.
  // For now the demo only shows the Landing motion: Get started does nothing.
  root.querySelectorAll('[data-seg]').forEach(b => b.addEventListener('click', () => show(Number(b.dataset.seg))));
  // Swipe left / right → next / previous segment.
  let down = null;
  root.addEventListener('pointerdown', e => { if (!e.target.closest('button')) down = { x: e.clientX, y: e.clientY }; });
  root.addEventListener('pointerup', e => {
    if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    show(dx < 0 ? (pageIndex + 1) % LANDING.length : Math.max(0, pageIndex - 1));
  });
  root.addEventListener('pointercancel', () => { down = null; });
  // The opening waits for the start-up splash to finish.
  root.start = () => {
    // Wait until the splash has fully gone, so the card's far-to-near entrance is seen whole.
    const splash = () => document.getElementById('startupSplash');
    if (!splash()) { show(0); return; }
    const wait = setInterval(() => { if (!alive) clearInterval(wait); else if (!splash()) { clearInterval(wait); show(0); } }, 50);
  };
  root.cleanup = () => { alive = false; token++; clearTimeout(timer); };
  // Before start: the thesis page waits, hidden, for the opening.
  show1(n1); ovVisible(false); sigVisible(false); page.style.opacity = '0';   // revealed by the first show()
  if (api.reduced()) queueMicrotask(() => settle(0));
  return root;
}

/* iOS/Keyboard/Light · shared by A3 and A6. onKey(char | 'del' | 'return'). */
function mountKeyboard(kb, onKey) {
  let mode = 'abc';
  const draw = () => {
    const rows = KEY_ROWS[mode];
    const key = k => `<button type="button" class="v4-key" data-k="${esc(k)}">${esc(k)}</button>`;
    kb.innerHTML = `<div class="v4-kb-row">${[...rows[0]].map(key).join('')}</div>
      <div class="v4-kb-row is-mid">${[...rows[1]].map(key).join('')}</div>
      <div class="v4-kb-row"><button type="button" class="v4-key is-fn" data-fn="shift">${mode === 'abc' ? '⇧' : '#+='}</button><span class="v4-kb-gap"></span>${[...rows[2]].map(key).join('')}<span class="v4-kb-gap"></span><button type="button" class="v4-key is-fn" data-fn="del">⌫</button></div>
      <div class="v4-kb-row"><button type="button" class="v4-key is-fn is-wide" data-fn="mode">${mode === 'abc' ? '123' : 'ABC'}</button><button type="button" class="v4-key is-space" data-k=" ">space</button><button type="button" class="v4-key is-fn is-wide" data-fn="return">return</button></div>
      <div class="v4-kb-extra"><span>☺</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 15a3 3 0 0 0 3-3V6a3 3 0 1 0-6 0v6a3 3 0 0 0 3 3Zm5-3a5 5 0 0 1-10 0M12 17v4m-3 0h6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg></div>`;
  };
  kb.addEventListener('pointerdown', e => e.preventDefault());
  kb.addEventListener('click', e => {
    const key = e.target.closest('.v4-key'); if (!key) return;
    if (key.dataset.k) onKey(key.dataset.k);
    else if (key.dataset.fn === 'mode') { mode = mode === 'abc' ? 'num' : 'abc'; draw(); }
    else if (key.dataset.fn === 'del' || key.dataset.fn === 'return') onKey(key.dataset.fn);
  });
  draw();
}
const touch = () => matchMedia('(pointer:coarse)').matches;

/* ───────────────────────── A3 · Invite code ───────────────────────── */
const KEY_ROWS = { abc: ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'], num: ['1234567890', '-/:;()$&@"', '.,?!\''] };
function renderInvite(api) {
  const root = node('section', 'setup-page v4-invite v4-full-bottom');
  root.setAttribute('aria-label', 'Alva is invite-only.');
  api.state.invite ||= '';
  root.innerHTML = `<header class="setup-topbar"><button type="button" class="setup-back" aria-label="Back">${ic(ICON.back, 20)}</button></header>
    <div class="v4-invite-body">
      <div class="v4-title-block"><h1>Alva is invite-only.</h1><p>A community of investors who track their theses in public. Enter the code a member gave you.</p></div>
      <label class="v4-code" aria-label="Invite code">${Array.from({ length: 6 }, (_, i) => `<span class="v4-code-cell" data-i="${i}"></span>`).join('')}
        <input class="v4-code-input" inputmode="text" autocomplete="one-time-code" autocapitalize="characters" maxlength="6" spellcheck="false" aria-label="Invite code"></label>
      <p class="v4-request">No invite code? <button type="button" class="v4-link">Request one</button></p>
    </div>
    <footer class="setup-dock v4-invite-dock"><button class="setup-next" type="button" disabled>Join Alva</button></footer>
    <div class="v4-keyboard" aria-hidden="true"></div>`;
  const cells = [...root.querySelectorAll('.v4-code-cell')], input = root.querySelector('.v4-code-input'), join = root.querySelector('.setup-next');
  const kb = root.querySelector('.v4-keyboard');
  function update() {
    const code = api.state.invite;
    cells.forEach((c, i) => { c.textContent = code[i] || ''; c.classList.toggle('is-caret', i === code.length); });
    input.value = code;
    join.disabled = code.length < 6;
  }
  function type(ch) {
    if (/^[a-z0-9]$/i.test(ch) && api.state.invite.length < 6) {
      api.state.invite += ch.toUpperCase();
      cells[api.state.invite.length - 1].animate([{ transform: 'scale(.92)' }, { transform: 'none' }], { duration: 160, easing: EASE });
    }
    update();
  }
  mountKeyboard(kb, k => {
    if (k === 'del') { api.state.invite = api.state.invite.slice(0, -1); update(); }
    else if (k === 'return') { if (!join.disabled) join.click(); }
    else type(k);
  });
  if (touch()) input.setAttribute('inputmode', 'none');
  input.addEventListener('input', () => { api.state.invite = input.value.replace(/[^a-z0-9]/gi, '').slice(0, 6).toUpperCase(); update(); });
  input.addEventListener('keydown', e => { if (e.key === 'Enter' && !join.disabled) join.click(); });
  root.querySelector('.setup-back').addEventListener('click', () => api.go('login'));
  root.querySelector('.v4-link').addEventListener('click', () => api.go('request'));
  join.addEventListener('click', async () => {
    join.disabled = true; join.classList.add('is-busy'); join.innerHTML = '<span class="v4-spinner" aria-label="Checking"></span>';
    await sleep(api.reduced() ? 0 : 650);
    if (root.isConnected) api.go('create');
  });
  update();
  root.start = () => { if (!touch()) input.focus({ preventScroll: true }); };
  return root;
}

/* ───────────────────────── C1 · Create your first thesis ───────────────────────── */
function renderCreate(api) {
  const P = people(api);
  const root = node('section', 'setup-page v4-create');
  root.setAttribute('aria-label', 'Create your first thesis');
  root.innerHTML = `<header class="setup-topbar"><button type="button" class="setup-skip v4-switch">Switch account</button></header>
    <div class="v4-create-body">
      <div class="v4-title-block"><h1>Create your first thesis</h1><p>Write your view once. Alva tracks it every day and shows how the call performs.</p></div>
      <div class="v4-examples">
        <h2 class="v4-subhead">Theses people are tracking</h2>
        <div class="v4-carousel" tabindex="0" aria-label="Example theses">
          ${feedCard({ ...P.gavin, cls: 'v4-slide' })}${feedCard({ ...P.satya, cls: 'v4-slide' })}${feedCard({ ...P.sam, cls: 'v4-slide' })}
        </div>
        <div class="v4-dots" aria-hidden="true"><i></i><i class="is-on"></i><i></i></div>
      </div>
    </div>
    <footer class="setup-dock"><button class="setup-next v4-create-alva" type="button">Create with Alva</button></footer>`;
  const carousel = root.querySelector('.v4-carousel'), dots = [...root.querySelectorAll('.v4-dots i')];
  const slides = [...carousel.querySelectorAll('.v4-slide')];
  const current = () => {
    const mid = carousel.scrollLeft + carousel.clientWidth / 2;
    let best = 0, dist = Infinity;
    slides.forEach((s, i) => { const d = Math.abs(s.offsetLeft + s.offsetWidth / 2 - mid); if (d < dist) { dist = d; best = i; } });
    return best;
  };
  const paint = () => { const i = current(); dots.forEach((d, k) => d.classList.toggle('is-on', k === i)); };
  carousel.addEventListener('scroll', () => requestAnimationFrame(paint), { passive: true });
  const center = i => { carousel.scrollLeft = slides[i].offsetLeft - (carousel.clientWidth - slides[i].offsetWidth) / 2; };
  root.querySelector('.v4-switch').addEventListener('click', () => api.go('login'));
  root.querySelector('.v4-create-alva').addEventListener('click', () => api.go('chat'));
  requestAnimationFrame(() => { center(1); paint(); });
  return root;
}

/* ───────────────────────── CH1–CH3 · Alva chat ───────────────────────── */
const OPTIONS_START = ['Start from one of the examples', 'I’m bearish on TSLA', 'Something about gold'];
const DRAFTS = {
  [OPTIONS_START[0]]: { said: 'NVDA keeps beating estimates as hyperscaler capex rises into 2027.', body: 'NVDA keeps beating estimates as hyperscaler capex rises into 2027. Demand is still ahead of supply, the product cycle is getting faster, and CUDA keeps switching costs high.', ticker: 'NVDA', side: 'long' },
  [OPTIONS_START[1]]: { said: 'I’m bearish on TSLA', body: 'TSLA’s auto margins keep shrinking as price cuts outrun volume growth, and robotaxi revenue is still years away from offsetting it.', ticker: 'TSLA', side: 'short' },
  [OPTIONS_START[2]]: { said: 'Something about gold', body: 'Gold keeps climbing as central banks keep buying and real rates ease; dips are being bought faster than in past cycles.', ticker: 'GLD', side: 'long' },
};
function renderChat(api) {
  const root = node('section', 'setup-page v4-chat v4-full');
  root.setAttribute('aria-label', 'Create a thesis with Alva');
  root.innerHTML = `<header class="v4-chat-head"><button type="button" class="v4-chat-back" aria-label="Back">${ic(ICON.back, 20)}</button>
      <span class="v4-alva-pill"><img src="${ICON.logoPortrait}" alt=""><b>Alva</b></span></header>
    <div class="v4-chat-scroll"><div class="v4-chat-log" aria-live="polite"><p class="v4-chat-time">11:48 PM</p></div></div>
    <footer class="v4-chat-bottom">
      <form class="v4-composer"><span class="v4-cbtn">${ic(ICON.plus, 16)}</span><input type="text" placeholder="Ask Alva, hold to talk" aria-label="Message Alva" enterkeyhint="send"><span class="v4-cbtn">${ic(ICON.wave, 16)}</span></form>
      <div class="setup-dock v4-chat-dock" hidden><button class="setup-next v4-to-profile" type="button">Set up profile</button></div>
    </footer>`;
  const scroller = root.querySelector('.v4-chat-scroll'), log = root.querySelector('.v4-chat-log');
  const form = root.querySelector('.v4-composer'), field = form.querySelector('input'), dock = root.querySelector('.v4-chat-dock');
  let alive = true, busy = false, draft = null;
  const name = 'Hugo';
  const toBottom = () => {
    const from = scroller.scrollTop, to = scroller.scrollHeight - scroller.clientHeight;
    if (api.reduced() || to - from < 2) { scroller.scrollTop = to; return; }
    tween(420, easeOut, k => { scroller.scrollTop = from + (to - from) * k; }, () => alive);
  };
  const enter = el => { if (!api.reduced()) el.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: EASE, fill: 'backwards' }); };
  // Chat/Agent Bubble: Fill for wrapped text or options (right inset 28), Hug for one short line.
  async function alva(html, { options, onPick, dashed = false, fill = true } = {}) {
    const typing = node('div', 'v4-agent is-hug', '<div class="v4-bubble is-typing"><i></i><i></i><i></i></div>');
    log.append(typing); enter(typing); toBottom();
    await sleep(api.reduced() ? 0 : 750);
    if (!alive) return;
    const row = node('div', `v4-agent ${fill ? '' : 'is-hug'}`, `<div class="v4-bubble ${options ? 'has-options' : ''}">${html}</div>`);
    typing.replaceWith(row);
    if (options) {
      const group = node('div', 'v4-options');
      options.forEach((label, i) => {
        const b = node('button', `v4-option ${dashed ? 'is-dashed' : ''}`, `<span>${esc(label)}</span>`); b.type = 'button';
        b.addEventListener('click', () => { if (busy || group.dataset.done) return; group.dataset.done = '1'; mark(group, b); onPick(label); });
        group.append(b);
        if (!api.reduced()) b.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: 120 + i * 70, easing: EASE, fill: 'backwards' });
      });
      row.querySelector('.v4-bubble').append(group);
    }
    toBottom();
    return row;
  }
  function mark(group, chosen) {
    group.querySelectorAll('.v4-option').forEach(o => { o.disabled = true; o.classList.toggle('is-chosen', o === chosen); });
    chosen.insertAdjacentHTML('beforeend', `<img class="v4-option-check" src="${ICON.checkInk}" alt="">`);
  }
  function user(text) {
    const b = node('div', 'v4-user', `<div class="v4-bubble is-user">${esc(text)}</div>`);
    log.append(b); enter(b); toBottom();
  }
  function draftCard(d, label = 'Draft') {
    const card = node('div', 'v4-draft-row', `<article class="v4-draft"><div class="v4-draft-who">${meAvatar(36)}<div><strong>${name}</strong><span class="v4-draft-label">${label}</span></div></div>
      <p>${esc(d.body)}</p><span class="v4-draft-chip">${LOGO[d.ticker] ? `<img src="${LOGO[d.ticker]}" alt="">` : '<i class="v4-chip-blank"></i>'}${esc(d.ticker)}</span></article>`);
    log.append(card);
    if (!api.reduced()) card.animate([{ opacity: 0, transform: 'translateY(20px) scale(.98)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: EASE, fill: 'backwards' });
    toBottom();
    return card;
  }
  async function propose(d) {
    busy = true;
    await alva(`<p>Here’s a draft. I’ll track it on $${esc(d.ticker)}, ${d.side}.</p>`, { fill: false });
    if (!alive) return;
    await sleep(api.reduced() ? 0 : 200);
    d.card = draftCard(d);
    await sleep(api.reduced() ? 0 : 500);
    await alva('<p>Want me to publish it, or change anything?</p>', { options: ['Publish', 'Change something'], onPick: label => label === 'Publish' ? publish(d) : change(d) });
    busy = false;
  }
  async function publish(d) {
    busy = true; user('Publish');
    d.card.querySelector('.v4-draft-label').textContent = 'Your thesis';
    api.state.myThesis = { body: d.body, ticker: d.ticker, side: d.side, author: name };
    await alva('<p>Published. I’m already reading sources for it, and its simulated return starts today. Next, set up your profile so people know who’s behind the call.</p>');
    if (!alive) return;
    // CH3: the composer folds away and the next step takes its place.
    if (!api.reduced()) await form.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(12px)' }], { duration: 180, easing: 'ease-in', fill: 'forwards' }).finished.catch(() => {});
    form.hidden = true; dock.hidden = false; root.classList.add('is-published');
    if (!api.reduced()) dock.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: EASE, fill: 'backwards' });
    toBottom();
  }
  async function change(d) {
    busy = true; user('Change something');
    await alva('<p>Sure. What should change?</p>', { options: ['Make it shorter', d.side === 'long' ? 'Make it a short' : 'Make it a long'], onPick: label => {
      user(label);
      const next = { ...d };
      if (label === 'Make it shorter') next.body = d.body.split(/(?<=\.)\s/)[0];
      else next.side = d.side === 'long' ? 'short' : 'long';
      propose(next);
    } });
    busy = false;
  }
  function start(label, typed = false) {
    let d = DRAFTS[label];
    if (typed || !d) {
      const known = Object.keys(LOGO).find(sym => new RegExp(`\\$?\\b${sym}\\b`, 'i').test(label));
      d = { said: label, body: label.replace(/\s*$/, /[.!?]$/.test(label) ? '' : '.'), ticker: known || 'NVDA', side: /bear|short|fall|drop|down/i.test(label) ? 'short' : 'long' };
    }
    user(d.said);
    draft = d;
    propose(d);
  }
  form.addEventListener('submit', e => {
    e.preventDefault();
    const text = field.value.trim(); if (!text || busy) return;
    field.value = '';
    if (draft) { user(text); api.toast('This preview only drafts your first message.'); return; }
    const group = log.querySelector('.v4-options');
    if (group) { group.dataset.done = '1'; group.querySelectorAll('.v4-option').forEach(o => { o.disabled = true; }); }
    start(text, true);
  });
  root.querySelector('.v4-chat-back').addEventListener('click', () => api.go('create'));
  root.querySelector('.v4-to-profile').addEventListener('click', () => api.go('profile'));
  root.start = async () => {
    await sleep(api.reduced() ? 0 : 200);
    await alva('<p>Let’s write your first thesis. Tell me what you’re watching: a ticker, a theme, or your view in one sentence. I’ll draft it and find the data behind it.</p>', { options: OPTIONS_START, dashed: true, onPick: label => start(label) });
  };
  root.cleanup = () => { alive = false; };
  return root;
}

/* ───────────────────────── O1 · Profile ───────────────────────── */
const FOLLOW = ['NVDA', 'AAPL', 'TSLA', 'QQQ', 'SNDK', 'GOOGL', 'META', 'MU'];
function renderProfile(api) {
  api.state.watch ||= new Set(['NVDA', 'SNDK']);
  const root = node('section', 'setup-page v4-profile');
  root.setAttribute('aria-label', 'Set up your profile.');
  // O1 · no Back (the chat is behind it); Switch account top right, as on C1.
  root.innerHTML = `<header class="setup-topbar"><button type="button" class="setup-skip v4-switch">Switch account</button></header>
    <div class="v4-profile-body">
      <div class="v4-title-block"><h1>Set up your profile.</h1><p>From your X profile. This is how others see you.</p></div>
      <div class="v4-identity">
        <button type="button" class="v4-photo" aria-label="Change photo"><img src="${IMG.jamie}" alt=""><span class="v4-photo-edit">${ic(ICON.camera, 12)}</span></button>
        <div class="v4-field"><label for="v4Name">Name</label><input id="v4Name" value="Jamie Lin" autocomplete="name"><p class="v4-handle">@jamielin_ · <button type="button" class="v4-link">Edit</button></p></div>
        <div class="v4-field"><label for="v4Bio">Bio (optional)</label><input id="v4Bio" value="Semis &amp; AI infra. Long-only, 3–5y horizon." placeholder="What do you invest in?"></div>
      </div>
      <div class="v4-follow"><div class="v4-follow-head"><h2>What do you follow? (optional)</h2><p>Added to your watchlist</p></div>
        <div class="v4-follow-chips">${FOLLOW.map(s => `<button type="button" class="v4-follow-chip" data-sym="${s}"><img src="${LOGO[s]}" alt=""><span>${s}</span><img class="v4-follow-check" src="${ICON.checkTeal}" alt=""></button>`).join('')}<button type="button" class="v4-follow-chip is-more"><span>More</span>${ic(ICON.right, 12)}</button></div>
      </div>
    </div>
    <footer class="setup-dock"><button class="setup-next" type="button">Continue</button></footer>`;
  const paint = () => root.querySelectorAll('[data-sym]').forEach(b => {
    const on = api.state.watch.has(b.dataset.sym);
    b.classList.toggle('is-on', on); b.setAttribute('aria-pressed', String(on));
  });
  root.querySelectorAll('[data-sym]').forEach(b => b.addEventListener('click', () => {
    const s = b.dataset.sym; api.state.watch.has(s) ? api.state.watch.delete(s) : api.state.watch.add(s); paint();
    if (!api.reduced()) b.animate([{ transform: 'scale(.95)' }, { transform: 'none' }], { duration: 180, easing: EASE });
  }));
  root.querySelector('.is-more').addEventListener('click', () => api.toast('Search all tickers in the full app.'));
  root.querySelector('.v4-photo').addEventListener('click', () => api.toast('Photo comes from your X profile.'));
  root.querySelector('.v4-handle .v4-link').addEventListener('click', () => api.toast('Your handle can be changed later in Settings.'));
  root.querySelector('.v4-switch').addEventListener('click', () => api.go('login'));
  root.querySelector('.setup-next').addEventListener('click', () => api.go('follow'));
  paint();
  return root;
}

/* ───────────────────────── A6 / A7 · Request an invite ───────────────────────── */
// The demo types this idea one letter per key (a physical keyboard types freely).
/* The notifications page opens from the page before it as a live copy inside
 * the phone (notification-mock.js). It runs under the status bar and home
 * indicator, so the copy carries both insets to stay exactly where it is now. */
function toNotifications(api, root, dockSel, viewportSel) {
  if (api.state.applicantPush === 'allowed') { api.go('portfolio'); return; }   // A9 already allowed: no notifications step
  const handoff = !api.reduced();
  if (handoff) {
    const slot = root.parentElement, app = slot.parentElement;
    const top = slot.offsetTop, bottom = app.clientHeight - slot.offsetTop - slot.clientHeight;
    const snapshot = root.cloneNode(true);
    snapshot.removeAttribute('data-page'); snapshot.classList.remove('route-page'); snapshot.setAttribute('inert', '');
    Object.assign(snapshot.style, { boxSizing: 'border-box', paddingTop: `${top}px`, paddingBottom: `${bottom}px`, transform: 'none', opacity: '1', zIndex: '' });
    const base = root.getBoundingClientRect(), u = base.width / root.clientWidth || 1, box = root.querySelector(dockSel).getBoundingClientRect();
    api.handoff = {
      snapshot, scrollTop: root.querySelector(viewportSel).scrollTop,
      size: { width: root.clientWidth, height: root.clientHeight + top + bottom },
      panel: { x: (box.left - base.left) / u, y: (box.top - base.top) / u + top, width: box.width / u, height: box.height / u },
    };
  }
  api.go('notifications', { instant: handoff });
}

/* O2 / O2b · Follow (the existing Follow page). X login: the top card is the
 * connected X import summary; other logins get the Import from X card. Rows
 * carry a reason; the inviter and X follows come pre-checked. */
const FOLLOW_REASONS = { gavin: 'Invited you to Alva', satya: 'Popular with investors in AI infra', sam: 'Trending on Alva this week', maya: 'Top return on semis this quarter', warren: 'Most followed on Alva' };
function renderFollow(api) {
  api.state.following ||= new Set();
  if (!api.state.followSeeded) { api.state.followSeeded = true; ['gavin', 'satya'].forEach(k => api.state.following.add(k)); }   // inviter + X follow, pre-checked
  if (api.state.provider === undefined || api.state.provider === 'x') api.state.xImported = true;
  const root = node('section', 'setup-page setup-people v4-follow-page');
  root.setAttribute('aria-label', 'Follow people you trust.');
  const av = p => `<img class="setup-avatar" src="${esc(api.asset(p.avatar))}" alt="">`;
  const xLogo = `<img class="setup-import-icon" src="${esc(api.asset('I12552:200915;9170:48523'))}" alt="">`;
  root.innerHTML = `<header class="setup-topbar"><button type="button" class="setup-back" aria-label="Back">${ic(ICON.back, 20)}</button><button type="button" class="setup-skip" data-act="skip">Skip</button></header>
    <div class="setup-people-scroll">
      <div class="setup-people-header">
        <div class="v4-title-block"><h1>Follow people you trust.</h1><p>Get their next thesis and its latest signals as soon as they share it.</p></div>
        <div class="v4-import-slot"></div>
      </div>
      <div class="setup-or-divider"><span></span><span>or</span><span></span></div>
      <div class="setup-people-list">${PEOPLE.map(p => `<div class="setup-person" data-person="${p.id}">${av(p)}
        <div class="setup-person-copy"><strong>${esc(p.name)}</strong><span>${esc(FOLLOW_REASONS[p.id] || p.role)}</span></div>
        <button class="setup-follow" type="button" data-follow="${p.id}">Follow</button></div>`).join('')}</div>
    </div>
    <footer class="setup-dock setup-people-dock"><p class="setup-selection-count" aria-live="polite"></p><button class="setup-next" type="button">Next</button></footer>`;
  const slot = root.querySelector('.v4-import-slot');
  const paintImport = () => {
    slot.innerHTML = api.state.xImported
      ? `<div class="setup-import v4-x-summary"><div class="v4-x-row">${xLogo}<div class="setup-import-copy"><strong>Import from X</strong><span>Bring in people you already follow</span></div><b class="v4-x-state">Connected</b></div>
          <i class="v4-x-rule"></i><div class="v4-x-row"><div class="v4-x-avatars">${PEOPLE.slice(0, 6).map(p => av(p)).join('')}<span>+6</span></div><p>12 people found</p></div></div>`
      : `<div class="setup-import">${xLogo}<div class="setup-import-copy"><strong>Import from X</strong><span>Bring in people you already follow</span></div><button class="setup-import-button" type="button">Connect</button></div>`;
    slot.querySelector('.setup-import-button')?.addEventListener('click', () => api.sheet({ title: 'Import from X', body: 'Bring in people you already follow. This preview simulates importing your connections.', actions: [
      { label: 'Cancel', onClick() {} },
      { label: 'Connect', primary: true, onClick() { api.state.xImported = true; paintImport(); } },
    ] }));
  };
  const paint = () => {
    root.querySelectorAll('[data-follow]').forEach(b => {
      const on = api.state.following.has(b.dataset.follow);
      b.textContent = on ? 'Following' : 'Follow'; b.classList.toggle('is-selected', on); b.setAttribute('aria-pressed', String(on));
    });
    root.querySelector('.setup-selection-count').textContent = `${api.state.following.size} selected`;
  };
  root.querySelectorAll('[data-follow]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.follow; api.state.following.has(k) ? api.state.following.delete(k) : api.state.following.add(k); paint();
  }));
  root.querySelector('.setup-back').addEventListener('click', () => api.go('profile'));
  const next = () => toNotifications(api, root, '.setup-people-dock', '.setup-people-scroll');
  root.querySelector('[data-act="skip"]').addEventListener('click', next);
  root.querySelector('.setup-next').addEventListener('click', next);
  paintImport(); paint();
  return root;
}

const DEMO_IDEA = 'Hyperscaler capex keeps rising into 2027, so I stay long NVDA and TSMC until guidance flattens.';
function renderRequest(api) {
  api.state.idea ||= '';
  const root = node('section', 'setup-page v4-request-page v4-full-bottom');
  root.setAttribute('aria-label', 'Request an invite');
  root.innerHTML = `<header class="v4-titlebar"><button type="button" class="v4-titlebar-back" aria-label="Back">${ic(ICON.back, 20)}</button><h1>Request an invite</h1></header>
    <div class="v4-request-body">
      <textarea class="v4-idea" placeholder="Share a market view you hold, and why." aria-label="Your idea"></textarea>
      <div class="v4-example"><p>Example of a strong thesis</p>
        <div class="v4-example-card"><p>Blackwell Ultra is shipping to all four hyperscalers two weeks ahead of schedule. Data-center revenue ran at $75.2B this quarter, up 92% YoY.</p></div></div>
    </div>
    <footer class="v4-request-dock"><button class="setup-next" type="button" disabled>Request</button></footer>
    <div class="v4-keyboard" aria-hidden="true"></div>`;
  const idea = root.querySelector('.v4-idea'), send = root.querySelector('.setup-next'), example = root.querySelector('.v4-example'), dock = root.querySelector('.v4-request-dock');
  idea.value = api.state.idea;
  const update = () => {
    api.state.idea = idea.value;
    send.disabled = idea.value.trim().length < 40;     // Request needs 40 characters…
    dock.hidden = send.disabled;                        // …and only appears then (v4 · A6 empty has no button; Back is the way out)
    example.hidden = idea.value.length > 0;
  };
  mountKeyboard(root.querySelector('.v4-keyboard'), k => {
    if (k === 'del') idea.value = idea.value.slice(0, -1);
    else if (k === 'return') { if (!send.disabled) send.click(); return; }
    else idea.value = DEMO_IDEA.startsWith(idea.value) && idea.value.length < DEMO_IDEA.length ? DEMO_IDEA.slice(0, idea.value.length + 1) : idea.value + k;
    update();
  });
  if (touch()) idea.setAttribute('inputmode', 'none');
  idea.addEventListener('input', update);
  root.querySelector('.v4-titlebar-back').addEventListener('click', () => api.go('invite'));
  send.addEventListener('click', () => { api.state.idea = idea.value.trim(); api.go('listed'); });
  update();
  root.start = () => { if (!touch()) idea.focus({ preventScroll: true }); };
  return root;
}

/* Status pages (A8 · A10 · A11): centred icon, title, line; footer actions. */
function statusPage(api, { cls, label, top, icon, title, text, body = '', actions }) {
  const root = node('section', `setup-page v4-status ${cls}`);
  root.setAttribute('aria-label', label);
  root.innerHTML = `<header class="setup-topbar v4-status-top">${top.back ? `<button type="button" class="setup-back" data-act="back" aria-label="Back">${ic(ICON.back, 20)}</button>` : ''}${top.switch ? '<button type="button" class="setup-skip v4-switch" data-act="switch">Switch account</button>' : ''}</header>
    <div class="v4-status-body"><div class="v4-status-head">${icon}<div class="v4-status-title"><h1>${title}</h1><p>${text}</p></div>${body}</div></div>
    <footer class="setup-dock v4-status-dock">${actions.map(a => `<button type="button" class="${a.primary ? 'setup-next' : 'v4-btn-outline'}" data-act="${a.id}">${a.label}</button>`).join('')}</footer>`;
  root.querySelector('[data-act="back"]')?.addEventListener('click', () => api.go(top.back));
  root.querySelector('[data-act="switch"]')?.addEventListener('click', () => api.go('login'));
  return root;
}
const checkBadge = `<span class="v4-status-badge"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M8.5 16.5l5 5 10-11" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>`;

function renderListed(api) {
  const idea = api.state.idea || DEMO_IDEA;
  const root = statusPage(api, { cls: 'v4-listed', label: 'You’re on the list', top: { back: 'request', switch: true }, icon: checkBadge,
    title: 'You’re on the list', text: 'We review requests daily.',
    body: `<div class="v4-your-idea"><span>Your idea</span><p>${esc(idea)}</p></div>`,
    actions: [{ id: 'notify', label: 'Notify me when I’m in', primary: true }, { id: 'code', label: 'I have an invite code' }] });
  let timer = 0, alive = true;
  const notify = root.querySelector('[data-act="notify"]');
  // Approval arrives a moment later in this preview: as a push if allowed, by email otherwise.
  const approveSoon = () => { clearTimeout(timer); timer = setTimeout(() => { if (alive) banner(api, api.state.applicantPush === 'allowed' ? 'push' : 'mail', () => api.go('approved')); }, 2200); };
  notify.addEventListener('click', () => {
    if (api.state.applicantPush) { approveSoon(); return; }
    // A9 · the iOS system prompt over A8; either answer returns here.
    api.sheet({ title: '“Alva” Would Like to Send You Notifications', body: 'Notifications may include alerts, sounds, and icon badges. These can be configured in Settings.', actions: [
      { label: 'Don’t Allow', onClick() { api.state.applicantPush = 'denied'; approveSoon(); } },
      { label: 'Allow', primary: true, onClick() { api.state.applicantPush = 'allowed'; approveSoon(); } },
    ] });
  });
  root.querySelector('[data-act="code"]').addEventListener('click', () => api.go('invite'));
  root.classList.add('is-permission-host');
  root.cleanup = () => { alive = false; clearTimeout(timer); document.querySelector('.v4-banner')?.remove(); };
  return root;
}
function renderDeclined(api) {
  const root = statusPage(api, { cls: 'v4-declined', label: 'Not approved this time', top: { switch: true },
    icon: '<span class="v4-status-badge is-alert" aria-hidden="true"><i></i><i></i></span>',
    title: 'Not approved this time', text: 'We’re letting people in gradually. Add more detail to your idea and request again.',
    actions: [{ id: 'again', label: 'Request again', primary: true }, { id: 'code', label: 'I have an invite code' }] });
  root.querySelector('[data-act="again"]').addEventListener('click', () => { api.state.idea ||= DEMO_IDEA; api.go('request'); });
  root.querySelector('[data-act="code"]').addEventListener('click', () => api.go('invite'));
  return root;
}
/* A11 · Approved = Invite-only O6 “Turn your idea into a thesis”: their idea from
 * A7, Switch account top right, Create with Alva → CH1 (no C1 examples). */
function renderApproved(api) {
  const idea = api.state.idea || DEMO_IDEA;
  const root = node('section', 'setup-page v4-create v4-approved');
  root.setAttribute('aria-label', 'Turn your idea into a thesis');
  root.innerHTML = `<header class="setup-topbar"><button type="button" class="setup-skip v4-switch">Switch account</button></header>
    <div class="v4-create-body"><div class="v4-title-block"><h1>Turn your idea into a thesis</h1><p>Alva will track it and find signals for and against it.</p></div>
      <div class="v4-approved-idea"><div class="v4-your-idea"><span>Your idea</span><p>${esc(idea)}</p></div></div></div>
    <footer class="setup-dock"><button class="setup-next" type="button">Create with Alva</button></footer>`;
  root.querySelector('.v4-switch').addEventListener('click', () => api.go('login'));
  root.querySelector('.setup-next').addEventListener('click', () => api.go('chat'));
  return root;
}
// A system banner at the top of the screen (push or Mail); tapping it opens the app there.
function banner(api, kind, onOpen) {
  document.querySelector('.v4-banner')?.remove();
  const b = node('button', 'v4-banner', `<img src="${A('assets/alva-app-icon.svg')}" alt=""><div><div class="v4-banner-top"><strong>${kind === 'push' ? 'Alva' : 'Mail · Alva'}</strong><span>now</span></div><p>${kind === 'push' ? 'You’re in. Your request was approved.' : 'You’re in — open Alva to get started.'}</p></div>`);
  b.type = 'button';
  document.querySelector('#overlays').append(b);
  if (!api.reduced()) b.animate([{ transform: 'translateY(-120%)' }, { transform: 'none' }], { duration: 460, easing: EASE });
  b.addEventListener('click', () => { b.remove(); onOpen(); });
}

/* ───────────────────────── F1 + D1–D4 · For You and the Thesis page guide ───────────────────────── */
const GUIDE = [
  { title: 'Your thesis is live', text: 'For You shows thesis from people you follow and ones picked for you. Open yours to see how Alva tracks it.', action: 'Open thesis' },
  { title: 'Simulated return', text: 'Starts at 0% today and moves with the tickers and direction in your thesis.', action: 'Next' },
  { title: 'Overview', text: 'Every day Alva sums up what supports and challenges your thesis. Your first one is being written now.', action: 'Next' },
  { title: 'Signals', text: 'Every filing, news story and post Alva finds for your thesis, each marked as supporting or challenging it.', action: 'Next' },
  { title: 'Update your view', text: 'When your view changes, post an update. Alva keeps the full history.', action: 'Next' },
  { title: 'See what others are tracking', text: 'Go back to explore other people’s theses on For You and the Leaderboard.', action: 'Back to For You' },
];
const DETAIL_SIGNALS = [
  { avatar: IMG.semi, name: 'SemiAnalysis', role: 'Semiconductor & AI research', time: '12 Aug, 07:00', quote: 'SemiAnalysis reports TPUv8i is in internal software bring-up, with work beginning on the public software stack.', link: 'x.com', stance: 'Mixed', analysis: 'TPU commercialization could support the infrastructure thesis; adoption and returns remain unproven.' },
  { avatar: IMG.matt, name: 'Matt Bryson', role: 'Managing Director, Equity Research · Wedbush', time: '12 Aug, 03:00', quote: 'Matt Bryson, Wedbush analyst, sees an opportunity for Marvell and TSMC as Microsoft prepares Maia 300.', link: 'tradingview.com', stance: '', analysis: 'Custom accelerators may lower compute costs; an unveiling is not evidence of deployment or returns.' },
  { avatar: LOGO.AMD, name: 'Market data', role: 'Price & volume', time: '12 Aug, 10:40', quote: 'AMD closed above its July pullback high on volume 1.6× its 50-day average.', link: 'nasdaq.com', stance: 'Supports', analysis: 'Heavier volume on the breakout supports the view that more buyers are joining the advance.' },
];
const PILLS = ['All', 'Chips', 'Memory', 'Hyperscaler', 'Neocloud', 'Enterprise AI', 'Agent Infra', 'Consumer AI', 'Space', 'Interconnect', 'Power', 'Crypto'];

function renderHome(api) {
  const P = people(api);
  const mine = api.state.myThesis || { body: DRAFTS[OPTIONS_START[0]].said, ticker: 'NVDA', author: 'Hugo' };
  const shortBody = mine.body.split(/(?<=\.)\s/)[0];
  const root = node('section', 'page v4-full v4-home');
  root.setAttribute('aria-label', 'For You');
  root.innerHTML = `
    <div class="v4-feed">
      <header class="v4-feed-head">
        <div class="v4-feed-title"><h1>For You</h1><button type="button" class="v4-bell" aria-label="Notifications">${ic(ICON.bell, 20)}</button></div>
        <div class="v4-pill-rail"><div class="v4-pills">${PILLS.map((p, i) => `<span class="${i ? '' : 'is-on'}">${esc(p)}</span>`).join('')}</div><i class="v4-pill-fade"></i><span class="v4-pill-more">${ic(ICON.down, 12)}</span></div>
      </header>
      <div class="v4-feed-scroll">
        ${feedCard({ name: mine.author, role: 'Your thesis', time: 'Just now', avatar: meAvatar(32), tickers: [[mine.ticker, null]], ret: { seed: 5, label: '+0.0%' }, body: esc(shortBody), bookmarks: 0, cls: 'is-feed v4-pinned' })}
        ${feedCard({ ...P.gavin, body: 'Baker argues that cheaper models are already lowering the cost of AI use. If cheaper models take share from frontier labs with high inference margins, customers could get more intelligence for each dollar and increase their token usage. Under that scenario, part of the profit pool could move from model providers to AI infrastructure. He sees low delivery cost per…', more: true, cls: 'is-feed' })}
        ${feedCard({ ...P.satya, cls: 'is-feed' })}
        ${feedCard({ ...P.sam, cls: 'is-feed' })}
      </div>
      <nav class="v4-tabbar" aria-label="Tabs"><div class="v4-tabs"><span class="is-on">${ic(ICON.forYou, 24)}For You</span><span>${ic(ICON.chatAi, 24)}Alva</span><span>${ic(ICON.search, 24)}Search</span><span>${ic(ICON.me, 24)}Me</span></div>
        <button type="button" class="v4-fab" aria-label="Create">${ic(ICON.addTab, 28)}</button></nav>
    </div>
    <div class="v4-detail-page" hidden>
      <header class="v4-dtop"><button class="v4-dtop-back" type="button" aria-label="Back">${ic(ICON.back, 20)}</button>
        <div class="v4-dtop-id"><img class="v4-avatar" style="--s:32px" src="${IMG.stewie}" alt=""><div><strong>Traderstewie</strong><span>Trader · Trade setup</span></div></div>
        <button class="v4-update" type="button"><img src="${ICON.addL1}" alt="">Update</button>
        <button class="v4-dtop-more" type="button" aria-label="More">${ic(ICON.more, 20)}</button></header>
      <main class="v4-detail-scroll">
        <section class="v4-sim"><b>+0.0%</b><div class="v4-sim-chart"><i class="v4-sim-line"></i><i class="v4-sim-now"></i></div><div class="v4-axis"><span>Today</span><span>Now</span></div></section>
        <section class="v4-dupd">
          <div class="v4-time"><span>Just now</span><span class="v4-latest">Latest</span></div>
          ${chip('GOOGL', 'up')}
          <div class="v4-dbody"><p>AMD is approaching its summer high as more buyers join the advance.</p><p>The stock has broken higher after its last pullback stopped above the previous low. Rising trading volume makes the recovery more convincing. [1]</p></div>
          <div class="v4-chart"><img src="${IMG.chartGoogl}" alt="Alphabet · GOOGL chart"></div>
        </section>
        <nav class="v4-dtabs"><div class="v4-dtabs-row"><button type="button" class="is-active" data-tab="overview"><img src="${ICON.live}" alt="">Overview</button><button type="button" data-tab="signals"><img src="${ICON.live}" alt="">Signals</button></div></nav>
        <section class="v4-panel" data-panel="overview">
          <article class="v4-overview"><div class="v4-overview-head"><img src="${IMG.alva}" alt=""><strong>Writing your first overview…</strong></div>
            <p>Alva is reading the sources behind your thesis to sum up what supports and challenges it.</p>
            <div class="v4-skel"><i style="width:72px;height:20px"></i><i style="width:296px"></i><i style="width:243px"></i></div>
            <div class="v4-skel"><i style="width:72px;height:20px"></i><i style="width:201px"></i></div>
          </article>
        </section>
        <section class="v4-panel v4-dsignals" data-panel="signals" hidden>
          ${DETAIL_SIGNALS.map(s => `<article class="v4-dsig"><div class="v4-dsig-quote"><div class="v4-dsig-id">${avatarImg(s.avatar)}<div class="v4-dsig-copy"><strong>${esc(s.name)}</strong><span>${esc(s.role)}</span></div><time>${esc(s.time)}</time></div><p>${esc(s.quote)} <a>${esc(s.link)}</a></p></div>
            <p class="v4-alva-para is-detail"><span class="v4-stance ${s.stance ? '' : 'is-none'}">${alvaMark()}${s.stance ? `<em class="${s.stance === 'Supports' ? 'is-supports' : 'is-mixed'}">${s.stance}</em>` : ''}</span>${esc(s.analysis)}</p>
            <div class="v4-feedback">${ic(ICON.like, 16)}${ic(ICON.close, 16)}</div></article>`).join('')}
        </section>
      </main>
      <div class="v4-suggest"><button type="button">${ic(ICON.chatL1, 14)}Summarize signals</button><button type="button">${ic(ICON.chatL1, 14)}What changed today?</button><button type="button">${ic(ICON.chatL1, 14)}Bull vs bear</button></div>
      <footer class="v4-cta"><span class="v4-cta-ask">${ic(ICON.chatAi, 20)}Ask Alva</span><span class="v4-cta-right"><span class="v4-cta-save">${ic(ICON.bookmark, 20)}68</span><span class="v4-cta-share">${ic(ICON.share, 20)}</span></span></footer>
    </div>`;
  const feed = root.querySelector('.v4-feed'), detail = root.querySelector('.v4-detail-page'), pinned = root.querySelector('.v4-pinned');
  const scroll = root.querySelector('.v4-detail-scroll'), tabs = root.querySelector('.v4-dtabs');
  const overlays = document.querySelector('#overlays');
  let alive = true, guideStep = -1, coach = null, opening = null;
  const appEl = () => document.querySelector('.onboarding-app');
  const unit = () => root.getBoundingClientRect().width / root.offsetWidth || 1;
  const rel = el => { const b = appEl().getBoundingClientRect(), r = el.getBoundingClientRect(), u = unit(); return { x: (r.left - b.left) / u, y: (r.top - b.top) / u, w: r.width / u, h: r.height / u }; };

  function selectTab(name) {
    tabs.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('is-active', b.dataset.tab === name));
    root.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== name; });
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b && guideStep < 0) selectTab(b.dataset.tab); });

  function scrollTo(target, ms = 560) {
    const from = scroll.scrollTop, to = Math.min(target, scroll.scrollHeight - scroll.clientHeight);
    if (api.reduced() || Math.abs(to - from) < 2) { scroll.scrollTop = to; return Promise.resolve(); }
    return tween(ms, easeInOut, k => { scroll.scrollTop = from + (to - from) * k; }, () => alive);
  }
  const tabsTop = () => tabs.offsetTop - 12;   // the tabs stick 12 under the top bar (Figma y 143)
  const tabRow = () => rel(tabs.querySelector('.v4-dtabs-row'));

  // The Thesis page grows out of the card, keeping its rounded corners until
  // it is full size, then squares them (thesis-motion's page expansion).
  async function openDetail() {
    if (!detail.hidden) return;
    detail.hidden = false; scroll.scrollTop = 0; selectTab('overview');
    feed.inert = true;
    if (api.reduced()) return;
    const app = rel(root), c = rel(pinned);
    const inset = `inset(${c.y - app.y}px 0px ${app.y + app.h - (c.y + c.h)}px 0px round 12px)`;
    opening = detail.animate([{ clipPath: inset }, { clipPath: 'inset(0px 0px 0px 0px round 12px)', offset: .88 }, { clipPath: 'inset(0px 0px 0px 0px round 0px)' }], { duration: 520, easing: EASE_IO });
    detail.querySelector('.v4-dtop').animate([{ opacity: 0 }, { opacity: 1 }], { duration: 260, delay: 160, fill: 'backwards' });
    feed.animate([{ transform: 'none' }, { transform: 'scale(.97)' }], { duration: 520, easing: EASE_IO });
    await opening.finished.catch(() => {});
  }
  async function closeDetail() {
    if (detail.hidden) return;
    if (!api.reduced()) {
      await scrollTo(0, 280);
      const app = rel(root), c = rel(pinned);
      const inset = `inset(${c.y - app.y}px 0px ${app.y + app.h - (c.y + c.h)}px 0px round 12px)`;
      feed.animate([{ transform: 'scale(.97)' }, { transform: 'none' }], { duration: 460, easing: EASE_IO });
      await detail.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: 'inset(0px 0px 0px 0px round 12px)', offset: .1 }, { clipPath: inset, opacity: 1, offset: .9 }, { clipPath: inset, opacity: 0 }], { duration: 460, easing: EASE_IO }).finished.catch(() => {});
    }
    detail.hidden = true; feed.inert = false;
  }

  /* Coach mark (Figma Coach mark · 强制引导): black 24% with a square hole the
   * size of the target; one bubble (white, padding 16, width 300, Shadow L)
   * whose triangle (16 × 9) points at the hole from 8 away. The hole moves
   * between steps. */
  function ensureCoach() {
    if (coach?.isConnected) return coach;
    coach = node('div', 'v4-coach', `<div class="v4-coach-hole"></div><div class="v4-coach-tip"><svg class="v4-coach-arrow" viewBox="0 0 16 10" aria-hidden="true"><path d="M0 10 8 0l8 10Z"/></svg><div class="v4-coach-box" role="dialog" aria-modal="true" aria-labelledby="v4CoachTitle"><div class="v4-coach-text"><h2 id="v4CoachTitle"></h2><p></p></div><div class="v4-coach-foot"><span></span><button type="button" class="v4-coach-btn"></button></div></div></div>`);
    overlays.append(coach);
    coach.querySelector('.v4-coach-btn').addEventListener('click', () => advance());
    coach.querySelector('.v4-coach-hole').addEventListener('click', () => advance());
    if (!api.reduced()) coach.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
    return coach;
  }
  function place(rect, i, align = 'center') {
    const c = ensureCoach(), hole = c.querySelector('.v4-coach-hole'), tip = c.querySelector('.v4-coach-tip'), arrow = c.querySelector('.v4-coach-arrow');
    const W = appEl().offsetWidth, BW = Math.min(300, W - 32);
    const first = !hole.style.width;
    hole.classList.toggle('is-moving', !first && !api.reduced());
    Object.assign(hole.style, { left: `${rect.x}px`, top: `${rect.y}px`, width: `${rect.w}px`, height: `${rect.h}px` });
    const g = GUIDE[i];
    c.querySelector('h2').textContent = g.title; c.querySelector('p').textContent = g.text;
    c.querySelector('.v4-coach-foot span').textContent = `${i + 1} of 6`;
    c.querySelector('.v4-coach-btn').textContent = g.action;
    const cx = rect.x + rect.w / 2;
    let left = align === 'left' ? 16 : align === 'right' ? W - 17 - BW : cx - BW / 2;
    left = Math.max(16, Math.min(W - 16 - BW, left));
    tip.style.width = `${BW}px`; tip.style.left = `${left}px`; tip.style.top = `${rect.y + rect.h + 8}px`;
    arrow.style.left = `${Math.max(12, Math.min(BW - 28, cx - left - 8))}px`;
    tip.getAnimations().forEach(a => a.cancel());
    if (!api.reduced()) tip.animate([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: first ? 120 : 200, easing: EASE, fill: 'backwards' });
    c.querySelector('.v4-coach-btn').focus({ preventScroll: true, focusVisible: false });
  }
  function hideTip() { coach?.querySelector('.v4-coach-tip')?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: 'forwards' }); }
  function endCoach() {
    const c = coach; coach = null; guideStep = -1;
    if (!c) return;
    if (api.reduced()) c.remove(); else c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }).finished.then(() => c.remove(), () => c.remove());
  }
  const union = (a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; };
  const full = r => ({ x: 0, y: r.y, w: appEl().offsetWidth, h: r.h });

  async function showStep(i) {
    guideStep = i;
    if (i === 0) { place(full(rel(pinned)), 0); return; }
    if (i === 1) { await scrollTo(0); place(full(rel(root.querySelector('.v4-sim'))), 1); return; }
    if (i === 2) {
      // The page scrolls itself until the tabs stick under the top bar.
      selectTab('overview'); await scrollTo(tabsTop());
      const r = union(tabRow(), rel(root.querySelector('.v4-overview'))); r.h += 16;
      place(full(r), 2); return;
    }
    if (i === 3) {
      selectTab('signals'); scroll.scrollTop = Math.min(scroll.scrollTop, tabsTop()); await scrollTo(tabsTop());
      place(full(union(tabRow(), rel(root.querySelector('.v4-dsig')))), 3); return;
    }
    if (i === 4) {
      await scrollTo(0); selectTab('overview');
      const b = rel(root.querySelector('.v4-update'));
      place({ x: b.x - 6, y: b.y - 6, w: b.w + 12, h: b.h + 12 }, 4, 'right'); return;
    }
    if (i === 5) {
      const b = rel(root.querySelector('.v4-dtop-back .v4-ic'));
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      place({ x: cx - 22, y: cy - 22, w: 44, h: 44 }, 5, 'left');
    }
  }
  async function advance() {
    if (opening && opening.playState === 'running') return;
    const i = guideStep;
    if (i < 0) return;
    hideTip();
    if (i === 0) { coach.querySelector('.v4-coach-hole').style.opacity = '0'; await openDetail(); coach.querySelector('.v4-coach-hole').style.opacity = ''; return showStep(1); }
    if (i === 5) { endCoach(); await closeDetail(); return; }
    return showStep(i + 1);
  }
  pinned.addEventListener('click', () => { if (guideStep < 0) openDetail(); });
  root.querySelector('.v4-dtop-back').addEventListener('click', () => { if (guideStep < 0) closeDetail(); });
  root.querySelector('.v4-update').addEventListener('click', () => { if (guideStep < 0) api.toast('Updates are posted from the full app.'); });

  root.start = async () => {
    const jump = Number(new URLSearchParams(location.search).get('guide'));
    await sleep(api.reduced() ? 0 : 700);
    if (!alive) return;
    if (jump > 1 && jump <= 6) { detail.hidden = false; feed.inert = true; return showStep(jump - 1); }
    showStep(0);
  };
  root.cleanup = () => { alive = false; coach?.remove(); };
  return root;
}

export function renderV4Page(name, api) {
  const render = { landing: renderLanding, invite: renderInvite, request: renderRequest, listed: renderListed, declined: renderDeclined, approved: renderApproved, create: renderCreate, chat: renderChat, profile: renderProfile, follow: renderFollow, home: renderHome }[name];
  if (!render) throw new Error(`Unknown v4 page: ${name}`);
  return render(api);
}


// PC onboarding v4 demo (pc-v4.html) reuses the mobile helpers and content.
export { feedCard, people, chip, ic, ICON, IMG, LOGO, mini, avatarImg, meAvatar, alvaMark, copySwap, tween, easeInOutSoft, EASE, EASE_IO, SOFT, SOFT_OUT, SOFT_IN, DRAFTS, OPTIONS_START, DEMO_IDEA, GUIDE, DETAIL_SIGNALS, PILLS, FOLLOW, FOLLOW_REASONS, LAND_SIGNALS };
