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
  jamie: A('assets/v4/avatar-jamie.png'), mickie: A('assets/v4/avatar-mickie.png'), clara: A('assets/v4/avatar-clara.png'),
};
const IC = name => A(`assets/v4/icons/${name}.svg`);
const ICON = {
  back: IC('arrow-left-l1'), chatAi: A('../assets/ui-chat-ai-l.svg'), bookmark: IC('bookmark-l'), share: IC('share-l'),
  chatL1: IC('chat-l1'), remix: IC('remix-l'), rankL: A('assets/v4/pc-icons/rank-l.svg'), addL1: IC('add-l1'), more: IC('more-l1'), up: A('../assets/ui-arrow-up-l1.svg'),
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
// 12-07: the thesis card's footer action is Remix (was Ask Alva) — Feed Card / Thesis
const actions = count => `<div class="v4-actions"><span>${ic(ICON.remix, 16)}Remix</span><span>${ic(ICON.bookmark, 16)}${count}</span></div>`;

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
const tw = text => String(text).trim().split(/\s+/).map(w => `<span class="v4-tw">${esc(w)}</span>`).join(' ');   // words, so an update can show one line at a time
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

// Monotone cubic (Fritsch–Carlson) through (xs, ys): smooth, never overshoots, never goes back.
function monotone(xs, ys) {
  const n = xs.length, d = [], m = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  m[0] = d[0]; m[n - 1] = d[n - 2];
  for (let i = 1; i < n - 1; i++) m[i] = d[i - 1] * d[i] <= 0 ? 0 : 3 * (xs[i + 1] - xs[i - 1]) / ((2 * xs[i + 1] - xs[i] - xs[i - 1]) / d[i - 1] + (xs[i + 1] + xs[i] - 2 * xs[i - 1]) / d[i]);
  return x => { let i = 0; while (i < n - 2 && x > xs[i + 1]) i++;
    const h = xs[i + 1] - xs[i], t = Math.max(0, Math.min(1, (x - xs[i]) / h)), t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * ys[i + 1] + (t3 - t2) * h * m[i + 1]; };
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
const SEGMENTS = [5600, 5200, 5100, 4800];   // 12-08 (3): step 1 = 0.65 entry + ~2.95 story + ~2 slow drift on the last update (total unchanged)
//   // 12-04 (37): step 1 hands over at 6.6s while its line is still slowing (LINE_RUN)
const LINE_RUN = 7200;   // the time step 1's line run is laid out for (it finishes inside step 2)
//   // 12-04: step 1 plays four updates (one slow, one quicker, two very quick) and then holds the last one ~2.6s
// was [4700, …]   // 12-01: each step moves for ~2.3–2.9s, then holds still for ~2.3s (always over 2s); after the fourth, back to the first
// Step 2 · the signals Alva found for the idea, each marked as supporting or challenging it;
// step 3 sums the same four up as the Overview.
const LAND_SIGNALS = [   // 12-04: the four latest real signals of alva.ai/thesis/36495 (Signals tab, Dec 4), avatars from the page
  { photo: "assets/v4/signal36495/dowjones.jpg", name: "Dow Jones", role: "Real-Time Financial News Wire", time: "30 Sep, 20:16", quote: "Tesla can now set standing voting instructions for retail shareholders. The shareholders will automatically vote with the Board of Directors' recommendations. Of course, any shareholder can override the preset votes.", link: "tradingview.com", stance: "Supports", analysis: "Retail investors hold roughly 40% of Tesla’s tradable shares, so the new default could help a board-backed SpaceX merger clear a shareholder vote." },
  { photo: "assets/v4/signal36495/dowjones.jpg", name: "Dow Jones", role: "Real-Time Financial News Wire", time: "30 Sep, 20:33", quote: "\"We suspect facilities will be drawn to support Tesla's elevated near/mid-term capex,\" wrote Barclays analyst Dan Levy in a Tuesday report. \"Debt likely to also fund Robotaxi expansion.\"", link: "tradingview.com", stance: "Challenges", analysis: "With Tesla’s 2026 free cash flow forecast at roughly negative $10 billion, future draws would add interest costs to the economics of scaling its robotaxi fleet." },
  { photo: "assets/v4/signal36495/walterbloomberg.jpg", name: "Walter Bloomberg", role: "Financial News Headlines Aggregator, Not Affiliated with Bloomberg", time: "30 Sep, 18:12", quote: "Needham maintains its Buy rating ... Announced compute deals are expected to reach a combined $54 billion annualized revenue run rate", link: "x.com", stance: "Supports", analysis: "If the deals ramp as projected, leasing alone would cover just over half of SpaceX’s $100 billion year-end run-rate target, a benchmark for Tesla’s merger economics." },
  { photo: "assets/v4/signal36495/fireside.jpg", name: "Fireside Alpha", role: "Business, Technology and Investing Interview Digest", time: "30 Sep, 06:34", quote: "Elon Musk: ... \"And if brought to space, you get the nameplate or better on the solar power, whereas if it’s on the ground, you’re going to get somewhere between a fifth and an eighth of the solar power generation, and you need enormous batteries. So whereas it’s essentially always sunny in space.\"", link: "x.com", stance: "Supports", analysis: "If SpaceX achieves that power yield in orbit, lower power-system costs could help offset the cost of launching its AI compute hardware." },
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
// Step 1 · 12-04: the real thesis alva.ai/thesis/36495 (Clara White, TSLA), all five of its versions and its return series
// as the page served them on Dec 4 (detailReturn.series, 121 points, %). The return starts at the buy (v2, Jul 29), so
// two 0 points are added in front: the initial version (Jul 23, a plan with no position) and the buy.
// Each update is a node on the line: UPD_AT = the last point at or before its publishedAt. Dates as the page shows them.
const LAND_UPDATES = [   // oldest first
  { date: "23 Jul, 22:37", lead: "I'm buying a half position in TSLA if it drops to $300.", text: "The stock fell 15% after Q2 on worries about how much they're spending, but revenue beat at $28.2B vs $26.4B, and where FSD is approved a very high share of buyers take it. Selloffs like this usually take a few days to finish, so I'd rather let it come to me. If TSLA drops to $300, I buy half.", source: "Tesla Q2 2026 results" },
  { date: "30 Jul, 03:41", lead: "TSLA hit $300 today, so I bought my half position.", text: "It's the worst week since 2022, down 18% as people balk at the robotaxi and AI spending. I'm fine paying for that spending now to own the robotaxi business later. I'm keeping the other half in cash for now. If TSLA falls below $260, I'm out.", source: "Tesla Stock Suffered Its Worst Week Since 2022" },
  { date: "22 Oct, 21:52", lead: "I'm keeping my half position in TSLA after Q3, and I'll add the other half if it pulls back to $350.", text: "Revenue was in line at $28.1B, but the order backlog is the biggest in four years and deliveries are limited by how fast they can build cars. Cybercabs are already running in Austin. After a 28% run I don't want to chase it. If TSLA drops to $350, I buy the other half.", source: "Tesla Q3 2026 results" },
  { date: "6 Nov, 20:38", lead: "TSLA dropped to $350 in the AI selloff, so I bought the other half. I'm fully in now.", text: "They also decided to end Cybertruck production and build Cybercabs on that line. The truck never sold the way they planned, and I'd rather that factory make robotaxis.", source: "Tesla ends Cybertruck production for Cybercab" },
  { date: "1 Dec, 09:26", lead: "I'm holding my full TSLA position at its highest price since I bought, now that SpaceX merger talks are out.", text: "I think putting Tesla's cars, chips and robotaxis together with SpaceX's launch and compute business makes it a much bigger AI company. CLSA moved its target to $520. I'm up about 27% on my average cost. If TSLA gets above $450, I trim a quarter. If TSLA falls below $300, I'm out.", source: "SpaceX merger talk; CLSA upgrade" },
];
// 12-04 (36): Hugo — the line should move from the very start and open with a fall, a rise, another fall and rise,
// mostly up. The thesis has no return before the buy (v1 is a plan), so the first 14 points (v1 → v2) are an
// ILLUSTRATIVE lead-in shaped for the animation, not data; from v2 on it is the real series.
// 12-04 (41): Hugo — "每一个update在时间跨度上尽量保持一致，反正是假demo": the series is re-spaced so every update is the same
// distance apart on the line (each stretch between two versions resampled to 32 points; the stretch after the last one
// to 16). The shape of each stretch is the real one; the time axis between versions is not to scale.
const RET_SERIES = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, -0.59, -1.26, -2.04, -2.88, -3.25, -2.84, -2.14, -1.36, -0.57, 0.25, 0.74, 0.41, -0.19, -0.67, -0.35, 0.28, 1.04, 1.63, 1.73, 1.4, 1.79, 3.91, 3.89, 4.95, 5.48, 4.32, 6.9, 6.4, 7.82, 9.1, 7.8, 7.97, 10.45, 13.88, 10.02, 11.33, 10.72, 9.43, 10.97, 11.68, 13.3, 13.65, 9.93, 9.54, 11.84, 13.47, 12.53, 13.34, 11.77, 10.5, 10.86, 12.4, 12.73, 13.06, 12.95, 12.66, 12.44, 12.31, 12.45, 14.18, 15.91, 16.15, 16.14, 16.41, 16.9, 17.28, 17.43, 17.58, 17.03, 16.48, 16.24, 16.12, 16.35, 17.05, 17.64, 17.59, 17.53, 17.19, 16.81, 15.82, 14.37, 13.38, 13.54, 13.7, 10.82, 10.26, 11.86, 15.76, 16.23, 15.45, 17.84, 20.41, 21.88, 20.21, 22.24, 22.93, 19.82, 18.48, 17.7, 17.4, 18.55, 19.44, 19.86, 17.82, 15.33, 12.58, 9.71, 14.4, 19.71, 19.13, 18.15, 18.38, 20.85, 24.62, 27.08, 27.82, 29.08, 30.33, 31.59, 31.51, 31.09, 30.68, 30.75, 31.16, 31.56, 31.35, 30.23, 29.1, 28.2, 28.18, 28.16, 28.14];
const UPD_AT = [0,  32,  64,  96,  128];
// 12-07: v1 is a limit order ("buy half if it drops to $300"): the line stays flat (no position, drawn dashed) until the
// order fills at BUY_AT, marked on the line; from there the position moves. (The fill-to-v2 stretch is the earlier
// illustrative lead-in, squeezed into points BUY_AT…32.)
const BUY_AT = 12;
const RET_FINAL = '+28.1%';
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
  const RV = RET_SERIES, SEG = RV.length - 1, TOP = 7.5, BOT = 34.6, RW0 = 361;
  const retValue = p => { const i = Math.min(SEG - 1, Math.floor(p)), f = p - i; return RV[i] + (RV[i + 1] - RV[i]) * f; };
  // 12-04: retSvg(p) draws the return up to day p (0…SEG): always spread across the full width and fitted to the
  // height (with at least 8 points of range, so the first small slip reads as small), one node per update reached —
  // the latest filled, earlier ones hollow — and the Now dot at the head.
  function retSvg(p, RW = RW0, pulse = 0, geo = false) {   // pulse 0…1: the newest node just appeared (grows big with a halo, then settles)   // RW: the drawn width — the chart's real width, so its dots stay round wherever it is stretched (PC: 560)
    p = Math.max(.15, Math.min(SEG, p));
    const n = Math.floor(p + 1e-6), head = p - n > 1e-6;
    const pts = [];
    for (let i = 0; i <= n; i++) pts.push([i, RV[i]]);
    if (head) pts.push([p, retValue(p)]);
    let lo = Math.min(0, ...pts.map(q => q[1])), hi = Math.max(0, ...pts.map(q => q[1]));
    if (hi - lo < 8) { const m = (hi + lo) / 2; lo = m - 4; hi = m + 4; }
    // 12-08: "横轴一开始就是固定的完整的时间跨度，线从左到右越来越长，直到撑满宽度" — the x axis is the whole span from the
    // first frame (Jul 23 → Now); the line grows left to right and fills the width only at the end. (Replaces 12-04 (38)'s
    // always-full-width spread.) The y axis still fits what has been drawn so far.
    const X = x => x / SEG * RW, Y = v => BOT - (v - lo) / (hi - lo) * (BOT - TOP);
    const d = pts.map((q, i) => `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(2)}`).join('');
    const reached = UPD_AT.filter(u => u <= p + 1e-6);
    // 12-04 (10): a new node arrives as a big pale disc (r 11, 20%) that shrinks faster and faster (ease-in) into the
    // small node while its colour deepens to full.
    // 12-04 (12): quicker — it starts bigger (r 16) and fully transparent, snaps down (ease-in) while it fills in,
    // undershoots to r 1.6 and springs back to the node's 2.5.
    const q = pulse > 0 ? Math.min(1, pulse) : 1, NODE_R = 3;   // 12-08: a third smaller (was 4.5)   // 12-04: nodes r 4.5 (was 2.5, too small; 3.5 still not enough)
    // 12-04 (14): a spring, not a scripted curve — the disc (r 14) starts at rest, picks up speed on its own as it
    // shrinks, dips just below the node and springs back (damping 0.72: a light bounce).
    const popR = x => { const Z = .72, W = 15, T = x * .56, wd = W * Math.sqrt(1 - Z * Z);
      return NODE_R + (11 - NODE_R) * Math.exp(-Z * W * T) * (Math.cos(wd * T) + Z / Math.sqrt(1 - Z * Z) * Math.sin(wd * T)); };
    const dotG = reached.map((u, j) => { const last = j === reached.length - 1, cx = X(u).toFixed(1), cy = Y(RV[u]).toFixed(2);
      return last && q < 1 ? { cx, cy, r: popR(q).toFixed(2), op: Math.min(1, q / .4).toFixed(3), cls: '' }
        : { cx, cy, r: String(NODE_R), op: '', cls: last ? 'v4-dot-latest' : 'v4-dot-earlier' }; });
    const hp = pts[pts.length - 1];
    // 12-07: before the fill the line is dashed and faint (an order waiting); from the fill on it is solid with the area
    // under it. The fill is marked on the time axis: a small up-triangle (buy) at the chart's foot and a dashed guide up
    // to the line. Both come in with a spring as the line's head passes the fill.
    const pre = pts.filter(q => q[0] <= BUY_AT + 1e-6), post = pts.filter(q => q[0] >= BUY_AT - 1e-6);
    if (p > BUY_AT && post[0][0] > BUY_AT) post.unshift([BUY_AT, RV[BUY_AT]]);
    if (p > BUY_AT && pre[pre.length - 1][0] < BUY_AT) pre.push([BUY_AT, RV[BUY_AT]]);
    const pd = a => a.map((q, i) => `${i ? 'L' : 'M'}${X(q[0]).toFixed(1)} ${Y(q[1]).toFixed(2)}`).join('');
    const dPre = pd(pre), dPost = p > BUY_AT ? pd(post) : '';
    const areaD = dPost ? `${dPost}L${X(hp[0]).toFixed(1)} 40L${X(BUY_AT).toFixed(1)} 40Z` : '';
    // 12-07: the fill is marked the way brokers mark a filled buy on a chart (moomoo/Futu, Binance, Kalshi, WEEX): a
    // "B" badge in the up colour with a pointer at the fill — here above the point (moomoo/Binance put it over the bar),
    // so it never runs into the axis labels. Fixed up colour, whatever the line's tone. Springs in as the head passes.
    let buyT = 'translate(-99 -99) scale(0)', buyOp = '0';
    if (p > BUY_AT) {
      const k = Math.min(1, (p - BUY_AT) / 3), sc = 1 + 2.70158 * (k - 1) ** 3 + 1.70158 * (k - 1) ** 2;   // easeOutBack
      buyT = `translate(${X(BUY_AT).toFixed(1)} ${Y(RV[BUY_AT]).toFixed(2)}) scale(${sc.toFixed(3)})`;
      buyOp = Math.min(1, k * 2).toFixed(3);
    }
    const buyD = buyT;
    if (geo) return { d: dPost, pre: dPre, area: areaD, buy: buyT, buyOp, dots: dotG };
    const dots = dotG.map(o => o.cls ? `<circle cx="${o.cx}" cy="${o.cy}" r="${o.r}" class="${o.cls}"/>`
      : `<circle cx="${o.cx}" cy="${o.cy}" r="${o.r}" fill="currentColor" opacity="${o.op}"/>`).join('');
    return `<defs><linearGradient id="v4vc" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="currentColor" stop-opacity=".22"/><stop offset="1" stop-color="currentColor" stop-opacity="0"/></linearGradient></defs><path class="v4-vchart-area" d="${areaD}" fill="url(#v4vc)"/><path class="v4-vchart-pre" d="${dPre}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-dasharray="2 3" stroke-linecap="round" opacity=".45"/><g class="v4-vchart-buy" transform="${buyT}" opacity="${buyOp}"><path d="M0 -2.5L-3 -6.5H3Z"/><rect x="-6.5" y="-19.5" width="13" height="13" rx="3.5"/><text x="0" y="-9.6" text-anchor="middle">B</text></g><path class="v4-vchart-line" d="${dPost}" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/>${dots}`;   // 12-04: no Now dot — only the latest update's node is solid
  }
  const returnLine = `<svg class="v4-vchart" viewBox="0 0 ${RW0} 40" width="${RW0}" height="40" aria-hidden="true">${retSvg(SEG)}</svg>`;
  const stance = k => `<span class="v4-ostance is-${k.toLowerCase()}"><i><img src="${IMG.alva}" alt=""></i><b>${k}</b></span>`;
  root.innerHTML = `
    <div class="v4-stage" aria-hidden="true">
      <div class="v4-layer v4-n1">
        <div class="v4-tpage">
          <div class="v4-tp-author"><div class="v4-id">${avatarImg(IMG.clara)}<div class="v4-id-copy"><strong>Clara White</strong><span>@clarawhitmore</span></div><time>Dec 1</time></div></div>
          <div class="v4-tp-ret"><div class="v4-ret-top"><b class="v4-ret-num">${RET_FINAL}</b><div class="v4-ret-chart">${returnLine}</div><div class="v4-axis"><span>Jul 23</span><span>Now</span></div></div></div>
          <div class="v4-tp-c">
            <ol class="v4-tl">${LAND_UPDATES.map((u, i) => `<li class="v4-tl-item" data-u="${i}"><span class="v4-tl-rail"><i class="v4-tl-dot"><i></i></i><i class="v4-tl-line"></i></span><div class="v4-tl-c"><div class="v4-tl-head"><time>${u.date}</time><span class="v4-tl-latest">Latest</span></div>${chip('TSLA', 'up')}<p><b>${tw(u.lead)}</b> ${tw(u.text)}</p><span class="v4-tl-src">${esc(u.source)}</span></div></li>`).reverse().join('')}</ol></div>
        </div>
        <h2 class="v4-ov-title is-sig">Signals</h2>
        <div class="v4-think" aria-hidden="true">${alvaMark()}<span class="v4-think-text">Reading 20+ signals</span></div>
        <canvas class="v4-matrix" aria-hidden="true"></canvas>
        <div class="v4-sig-view"><div class="v4-sig-list">${LAND_SIGNALS.map(x => `<article class="v4-sig-card"><div class="v4-dsig-quote"><div class="v4-dsig-id">${x.photo ? `<span class="v4-sig-logo is-photo"><img src="${A(x.photo)}" alt=""></span>` : x.av === 'AMD' ? `<span class="v4-sig-logo"><img src="${LOGO.AMD}" alt=""></span>` : `<i class="v4-sig-ini">${x.av}</i>`}<div class="v4-dsig-copy"><strong>${esc(x.name)}</strong><span>${esc(x.role)}</span></div><time>${esc(x.time)}</time><em class="v4-sig-mini is-${x.stance.toLowerCase()}">${x.stance}</em></div><p>${esc(x.quote)} <a>${esc(x.link)}</a></p>${x.media ? `<span class="v4-sig-medias">${x.media.map((m, j) => `<span class="v4-sig-media${m.video != null ? ' is-video' : ''}"><img src="${A(m.src)}" alt="">${m.video ? `<i>${m.video}</i>` : ''}${m.video != null ? '<span class="v4-sig-play"></span>' : ''}${x.more && j === x.media.length - 1 ? `<b>+${x.more}</b>` : ''}</span>`).join('')}</span>` : ''}</div>
          <p class="v4-alva-para"><span class="v4-stance">${alvaMark()}<em class="is-${x.stance.toLowerCase()}">${x.stance}</em></span>${esc(x.analysis)}</p></article>`).join('')}</div></div>
        <h2 class="v4-ov-title">Overview</h2>
        <div class="v4-ov-card"><span class="v4-ov-date">Updated Sep 29, 8:00 AM ET</span>
          <div class="v4-ov-group">${stance('Supports')}<ul><li>Limited Austin Cybercab rides are bookable; First Squawk cites Kalshi's Texas fleet count of 127</li><li>Samsung's Taylor fab reportedly started early at 30% utilization; Tesla AI5 output is unreported</li><li>Joint Terafab construction reaches concrete pouring; Grok and Starlink are reported in Cybercabs</li></ul></div>
          <div class="v4-ov-group">${stance('Challenges')}<ul><li>NHTSA questions Cybercab certification, with answers due Sept 30; paid-ride economics remain unestablished</li><li>Shanghai's August sales including exports grew 3.6% Y/Y, versus July's 38%; 2026 EPS is forecast at $1.68</li><li>Starship's engine failure shortened its first orbital mission, adding risk to the planned Falcon transition</li></ul></div>
        </div>
      </div>
      <div class="v4-layer v4-g3a"><div class="v4-col">
        ${[P.sam, P.satya, P.gavin, P.sam, P.satya, P.gavin, P.sam, P.satya, P.gavin, P.sam, P.satya, P.gavin, P.sam, P.gavin].map(x => feedCard({ ...x, cls: 'v4-stage-card is-above' })).join('')}
        ${feedCard({ ...P.sam, cls: 'v4-stage-card is-above' })}
        ${feedCard({ ...P.satya, cls: 'v4-stage-card is-above' })}
        ${feedCard({ name: 'Clara White', role: '@clarawhitmore', time: 'Dec 1', avatar: `${avatarImg(IMG.clara)}`, tickers: [['TSLA', 'up']], ret: { seed: 7, label: RET_FINAL }, body: `<b>${esc(LAND_UPDATES[LAND_UPDATES.length - 1].lead)}</b> ${esc(LAND_UPDATES[LAND_UPDATES.length - 1].text)}`, bookmarks: 68, cls: 'v4-stage-card is-focus' })}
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
  const tlItems = [...n1.querySelectorAll('.v4-tl-item')].reverse();   // oldest first
  // 12-04 (2): only the current update is shown (k = the latest by default); the card's height follows it.
  const tlBox = n1.querySelector('.v4-tl');
  const tlShow = (k = tlItems.length - 1) => { { const fe = n1.querySelector('.v4-tl-fade'); if (fe) fe.style.opacity = '0'; } tlBox.getAnimations().forEach(a => a.cancel()); tlBox.style.height = ''; tlBox.style.filter = ''; tlBox.style.webkitMaskImage = tlBox.style.maskImage = ''; tlItems.slice().reverse().forEach(li => tlBox.appendChild(li));
    tlItems.forEach((li, i) => { li.getAnimations().forEach(a => a.cancel()); li.hidden = i !== k; li.style.transform = ''; li.classList.toggle('is-out', false); li.classList.toggle('is-latest', i === k); }); };
  const retTone = v => retWrap.classList.toggle('is-down', v < 0);
  const pctText = v => { const r = Math.round(v * 10) / 10; return `${r < 0 ? '−' : '+'}${Math.abs(r).toFixed(1)}%`; };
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
  // 12-04 (47): per frame the chart no longer rebuilds its SVG (innerHTML) or reads its width (a forced layout right
  // after the list's writes): the width is kept by a ResizeObserver and the existing paths and dots get new attributes.
  const vsvg = root.querySelector('.v4-vchart'); let vW = 0;
  new ResizeObserver(() => { vW = Math.round(vsvg.clientWidth); }).observe(vsvg);
  const chartAt = (p, pulse = 0) => { const svg = vsvg, w = vW || Math.round(svg.clientWidth) || RW0; vW = w;
    if (svg.getAttribute('viewBox') !== `0 0 ${w} 40`) svg.setAttribute('viewBox', `0 0 ${w} 40`);
    const g = retSvg(p, w, pulse, true), area = svg.querySelector('.v4-vchart-area'), line = svg.querySelector('.v4-vchart-line'),
      pre = svg.querySelector('.v4-vchart-pre'), buy = svg.querySelector('.v4-vchart-buy');
    if (!area || !line || !pre || !buy) { svg.innerHTML = retSvg(p, w, pulse); return; }
    area.setAttribute('d', g.area); line.setAttribute('d', g.d); pre.setAttribute('d', g.pre);
    buy.setAttribute('transform', g.buy); buy.setAttribute('opacity', g.buyOp);
    const cs = svg.getElementsByTagName('circle');
    while (cs.length > g.dots.length) cs[cs.length - 1].remove();
    while (cs.length < g.dots.length) svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'circle'));
    g.dots.forEach((o, i) => { const c = cs[i];
      if (c.getAttribute('cx') !== o.cx) c.setAttribute('cx', o.cx);
      if (c.getAttribute('cy') !== o.cy) c.setAttribute('cy', o.cy);
      if (c.getAttribute('r') !== o.r) c.setAttribute('r', o.r);
      if ((c.getAttribute('class') || '') !== o.cls) { if (o.cls) c.setAttribute('class', o.cls); else c.removeAttribute('class'); }
      if (o.cls) { c.removeAttribute('fill'); c.removeAttribute('opacity'); } else { c.setAttribute('fill', 'currentColor'); c.setAttribute('opacity', o.op); } }); };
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
  let cardTop = 0, cardScale = 1, handTop = 0, tailTok = -1, tailOn = false;   // tail*: step 1's line, still slowing, runs on into step 2   // handTop: where the previous step left the card (read before settle())
  // 12-04: steps 2 and 3 do not come to a dead stop: after their move the page keeps scrolling up slowly until the
  // next step takes over; `carry` is how far it got, so the next step starts from there instead of jumping back.
  let carry = 0;
  const DRIFT = 32;   // px a second (12-04: 14 was too slow to see)
  const drift = (t, y0, c0 = 0) => { carry = c0; const t0 = performance.now();
    const f = now => { if (!valid(t)) return; carry = c0 + DRIFT * (now - t0) / 1000; place(y0 - carry, 1); requestAnimationFrame(f); };
    requestAnimationFrame(f); };
  // 12-04 (47): per frame this only writes — the card's height is read once per change of `ret` (reading
  // offsetHeight right after a write forced a full layout every frame), and nothing is rewritten that didn't change.
  let pRet = -1, pH = 0, pTitle = '';
  new ResizeObserver(() => { pRet = -1; pTitle = ''; }).observe(page);   // content changed height → re-measure next frame
  const place = (top, ret = 1, sc = 1) => {
    cardTop = top; cardScale = sc;
    if (ret !== pRet) { pRet = ret; retWrap.style.height = `${RET_H * ret}px`; pH = page.offsetHeight; }
    page.style.transform = `translate3d(0,${top.toFixed(2)}px,0) scale(${sc})`;
    const titleY = Math.round((top + pH * sc + 24) * 2) / 2;
    const k = `${titleY}`; if (k === pTitle) return; pTitle = k;
    ovTitle.style.top = sigTitle.style.top = think.style.top = `${titleY}px`; ovCard.style.top = matrix.style.top = `${titleY + 38}px`;
    sigView.style.top = `${titleY + 38 - SIG_PAD}px`;
  };
  // Centred in the animation area, but never above y 112 (8 under the logo): a card taller than
  // the area runs into the stage foot fade instead.
  // 12-04: centred in the open space between the logo and the step ticks (where both show), else in the animation area.
  const midY = () => { const logo = root.querySelector('.v4-land-logo'), prog = root.querySelector('.v4-prog');
    if (logo && logo.offsetWidth && prog && prog.offsetWidth) { const rr = root.getBoundingClientRect(), k = root.offsetHeight / rr.height || 1;
      return ((logo.getBoundingClientRect().bottom + prog.getBoundingClientRect().top) / 2 - rr.top) * k; }
    return (AREA[0] + AREA[1]) / 2; };
  // …but a tall card (the real updates run 6 lines) is lifted so its foot stays clear of the stage's bottom fade.
  const stageFoot = () => { const rr = root.getBoundingClientRect(), k = root.offsetHeight / rr.height || 1; return (stage.getBoundingClientRect().bottom - rr.top) * k - 40; };
  const centred = ret => { place(0, ret); const h = page.offsetHeight;
    return Math.max(AREA[0] + 8, Math.round(Math.min(midY() - h / 2, stageFoot() - h))); };
  const ovVisible = on => [ovTitle, ovCard].forEach(e => { e.style.opacity = on ? '' : '0'; e.style.transform = ''; });
  const thinkOff = () => { think.style.opacity = '0'; thinkText.textContent = 'Reading 20+ signals'; matrix.style.opacity = '0'; ovCard.style.height = ''; [...ovCard.children].forEach(k => { k.style.opacity = ''; }); };
  const sigVisible = on => { thinkOff(); [sigTitle, sigView].forEach(e => { e.style.opacity = on ? '' : '0'; }); sigCards.forEach(c => { c.style.cssText = ''; }); sigAt(0); };
  // Stage 2 end: shrunk, scrolled so the whole Overview card sits above the stage foot (y 520).
  // 12-04: a tall Overview (the real one has six long bullets) may not fit above y 520; then its title stops 56 under
  // the logo (or 32 under the clipping panel's top on PC) and the card's foot runs on into the stage's bottom fade.
  const underLogo = () => { const rr = root.getBoundingClientRect(), k = root.offsetHeight / rr.height || 1, logo = root.querySelector('.v4-land-logo');
    if (logo && logo.offsetWidth) return (logo.getBoundingClientRect().bottom - rr.top) * k + 16;
    let clipTop = rr.top; for (let a = root.parentElement; a && a !== document.body; a = a.parentElement) if (getComputedStyle(a).overflow !== 'visible') clipTop = Math.max(clipTop, a.getBoundingClientRect().top);
    return (clipTop - rr.top) * k + 32; };
  const n2Top = () => Math.max(OV_FOOT - ovCard.offsetHeight - 38 - 24 - page.offsetHeight * LIST_S, underLogo() + 40 - 24 - page.offsetHeight * LIST_S);   // +40: clear of the top blur band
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
    if (!tailOn) { num.textContent = RET_FINAL; chartAt(SEG); retTone(1); tlShow(); }   // 12-08: on the natural 1 → 2 hand-off the list keeps its drift
    if (index === 0) { show1(n1); ovVisible(false); sigVisible(false); place(centred(1), 1); stageGrey(1); }
    else if (index === 1) { show1(n1); ovVisible(false); sigVisible(true); place(0, 1, LIST_S); place(n2Top() - sigDrift(), 1, LIST_S); stageGrey(1); }
    else if (index === 2) { show1(n1); sigVisible(false); ovVisible(true); place(0, 1, LIST_S); place(n2Top(), 1, LIST_S); ovItems.forEach(e => { e.style.opacity = ''; }); stageGrey(1); }
    else { show1(board); stageGrey(1); }
  }

  // 1 · The thesis card comes in, centred (N1a); then the return opens under the author row,
  //     the card staying centred, and grows point by point while the number follows (N1b).
  async function playP1(t) {
    // 12-04 (29): decode the signal images now, so step 2's first frame doesn't pay for it
    sigView.querySelectorAll('img').forEach(im => { im.decode?.().catch(() => {}); });
    show1(n1); ovVisible(false); sigVisible(false); stageGrey(1);
    tlShow(0); retTone(0); num.textContent = '+0.0%'; chartAt(0);
    // 12-04 (2): the card holds one update at a time; its top stays put (centred for the last update) and only
    // its height follows the update showing.
    const geo = tlItems.map((li, i) => { tlShow(i);
      // its visual lines, top to bottom: the date row, the ticker, each wrapped line of the text, the source
      const rows = [[li.querySelector('.v4-tl-head')], [li.querySelector('.v4-chip')]];
      let top = null;
      for (const w of li.querySelectorAll('.v4-tw')) { if (top === null || Math.abs(w.offsetTop - top) > 4) { rows.push([]); top = w.offsetTop; } rows[rows.length - 1].push(w); }
      rows.push([li.querySelector('.v4-tl-src')]);
      const lr = li.getBoundingClientRect(), k = li.offsetHeight / lr.height || 1;
      const bottoms = rows.map(row => Math.max(...row.filter(Boolean).map(el => (el.getBoundingClientRect().bottom - lr.top) * k)));
      return { h: li.offsetHeight, top: centred(1), rows, bottoms }; });
    tlShow(0); const y1 = Math.min(...geo.map(x => x.top)), y0 = y1; place(y0, 1);   // 12-08 (7): the return is open from the start (see below)   // 12-04: one top for the whole step (centred for the tallest update)
    if (api.reduced()) return settle(0);
    // 12-08 (6): "起速还是有顿挫感" — all of the list's setup (unhiding the five updates, their layers, the fade strip, a
    // forced layout) used to run in the very frame the list set off (a ~45ms frame). It now runs here, before the card
    // comes in; the first moving frame only moves.
    const POP = 560;
    // 12-04 (33): "把整个updates当成一个列表，只是从最下面那条锚点到最上面那条" — the updates are one list (newest on
    // top, as on the page) seen through the card's one-update window. The window starts anchored on the bottom item
    // (the first version), holds there, then the list runs down so the window travels up through the middle versions
    // without stopping (the list blurs with its speed) and settles anchored on the top item (the latest). The window's
    // height follows the item it is on. The run is one monotone curve; the return line reaches each version's node
    // as the window reaches that version.
    const N = tlItems.length, H = geo.map(g => g.h);
    const above = H.map((_, i) => H.slice(i + 1).reduce((s, h) => s + h, 0));   // list offset of item i (oldest-first index)
    tlItems.forEach(li => { li.hidden = false; li.classList.remove('is-latest', 'is-pass'); li.style.transform = `translateY(${-above[0]}px)`; });
    tlItems[0].classList.add('is-latest');
    tlBox.style.height = `${H[0]}px`;
    // 12-04 (36): the line (and the number) move from the first frame, and slow down at the end: an extra knot puts
    // most of the last stretch early, so the final points come in slower and slower.
    // 12-04 (38): the line's run is one speed curve that matches the list: slow off the start (but moving), a sharp
    // build into a peak as it crosses Aug–Oct (v2 → v3, where the list flies), then a long slow-down through v4 and
    // v5 to the end. u = share of the axis covered at time share k; the nodes pop as the head crosses them
    // (v2 ≈ .21, v3 ≈ .29, v4 ≈ .33, v5 ≈ .45).
    // 12-04 (44): "加速和减速还是缺少张力，尤其是最后一个update停得很突然" — one shared curve, F (0 → 4.5 in update steps),
    // drives both the line and the list: a steep ease (cubic-bezier .6, 0, .1, 1) — a slow build, a hard rush through
    // the middle versions, then a long, soft landing. The line sits at F (the versions are F = 0…4, the stretch after the
    // last is F 4 → 4.5); the list trails it by half a step (F − .5), so each version is half in view as its node pops
    // and the last one eases in over the whole slow tail instead of stopping short.
    const bz = (x1, y1, x2, y2) => { const c = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
      return x => { let lo = 0, hi = 1, m = x; for (let i = 0; i < 30; i++) { m = (lo + hi) / 2; if (c(m, x1, x2) < x) lo = m; else hi = m; } return c(m, y1, y2); }; };
    const RUSH = bz(.8, 0, .04, 1)   // 12-04 (45): steeper still — the middle versions pass ~1.7× faster (was .6, 0, .1, 1)
   , FMAX = N - .5;
    const F = k => FMAX * RUSH(Math.min(1, Math.max(0, k)));
    // 12-08: "折线匀速动吧，不用跟下面的update保持一致" — the line (and the number) run at one even speed over the whole run,
    // on their own; only the update list keeps the steep F curve. The nodes still pop as the line reaches them.
    // It is done just before step 1 hands over (TL), so the full line is on screen before the card moves on.
    // 12-08 (2): "有点慢了…之前最后还能稳定一会儿" — the list and the line are both done ~1s before step 1 hands over, so the
    // finished card holds still for a beat. HOLD = that still beat; the line ends a little before the list lands.
    // 12-08 (3): "应该在后面的2秒左右最后一个update缓慢在卡片里滚动" — no still beat: the last ~2s the latest update keeps
    // scrolling slowly inside the card (V1 px/s, easing in as the run lands), on into step 2, like the other steps' drift.
    const HOLD = 2000, RUN1 = Math.max(2800, SEGMENTS[0] - 650 - entryLag - HOLD), TL = RUN1 - 250;
    // 12-08 (4): "不要反向滚动，保持之前的方向，只是最后两秒速度非常慢，到切换第二步时刚好滚动到顶" — the fast run lands SLOW px
    // short of the top, and a slow approach (same direction) takes those last px over the step's last ~2.7s (starting
    // while the run is still landing, so the two speeds add up and never reverse), reaching the top exactly at the hand-off.
    // 12-08 (8): "最后缓慢滚动的部分还要再往前走一点，最后一次update的时间出来得太晚" — less left for the slow part (18px) and it
    // covers most of it early (ease-out), so the latest update's date row is in view soon after the run lands; the rest
    // is a very slow creep to the top at the hand-off.
    const SLOW = 18, TEND = SEGMENTS[0] - 650 - entryLag, DS = RUN1 - 700;
    const slowLeft = ms => { const x = Math.min(1, Math.max(0, (ms - DS) / (TEND - DS))); return SLOW * (1 - x) ** 2.2; };   // px still to go
    const runOff = f => SLOW + (lerp(above, f) - 0) * (1 - SLOW / Math.max(1, above[0]));   // the run, ending SLOW short of the top
    const prog = k => Math.min(SEG, Math.max(0, k) * (RUN1 / TL) * SEG);
    // 12-08 (9): "折线最后也不要完全停下" — the line runs at one even speed through the story, then eases (B ms) down to a much
    // slower even speed (R of it) and creeps on until the hand-off (TEND), where it reaches Now. Fraction of the axis at ms:
    const LT0 = RUN1 - 450, LB = 700, LR = .12;
    const lineV1 = 1 / (LT0 + (1 + LR) / 2 * LB + LR * Math.max(0, (SEGMENTS[0] - 650 - entryLag) - LT0 - LB));
    const lineAt = ms => { const TE = SEGMENTS[0] - 650 - entryLag, v1 = lineV1, v2 = LR * v1;
      if (ms <= LT0) return v1 * ms;
      const x = Math.min(ms - LT0, LB), u = x / LB;   // cosine blend v1 → v2 over LB
      let a = v1 * LT0 + v1 * x + (v2 - v1) * (x / 2 - LB / (2 * Math.PI) * Math.sin(Math.PI * u));
      if (ms > LT0 + LB) a += v2 * Math.min(ms - LT0 - LB, TE - LT0 - LB);
      return Math.min(1, a); };
    // 12-07: "第一个update开始滚动得有点突然，停了一会儿忽然动起来" — the list used to wait until F reached .5 and then
    // set off at the line's speed by then (a kink: still, then moving). Now it eases off: f²/2 over the first step
    // (speed 0 → the line's speed), then it trails the line by half a step as before — same path, no kink.
    const lag = f => f < 1 ? f * f / 2 : f - .5;
    const LIST_E = bz(.6, 0, .12, 1);
    const invAbove = o => { for (let i = 0; i < N - 1; i++) if (o >= above[i + 1]) return Math.min(N - 1, i + (above[i] - o) / Math.max(1, above[i] - above[i + 1])); return N - 1; };
    const at = k => Math.min(N - 1, Math.max(0, lag(F(k))));
    const lerp = (arr, f) => { const i = Math.min(N - 1, Math.floor(f)), j = Math.min(N - 1, i + 1), u = f - i; return arr[i] + (arr[j] - arr[i]) * u; };
    // 12-04 (47): "很卡顿 / 滚动不柔顺" — the per-frame SVG blur and the per-frame mask gradient made the browser redraw the
    // whole list every frame. Now everything that changes per frame is cheap for the compositor: each update is its own
    // layer (will-change) and moves by transform; the motion blur is a CSS blur on those layers in 0.5px steps (it only
    // changes a few times per sweep); the soft top edge is a fixed gradient strip whose opacity follows the speed.
    tlItems.forEach(li => { li.style.willChange = 'transform, filter'; });
    let fadeEl = n1.querySelector('.v4-tl-fade');
    if (!fadeEl) { fadeEl = document.createElement('i'); fadeEl.className = 'v4-tl-fade'; tlBox.parentElement.appendChild(fadeEl); }
    fadeEl.style.top = `${tlBox.offsetTop}px`; fadeEl.style.opacity = '0';
    let blurQ = -1;
    // The thesis first, on its own. Far to near, in perspective: the card starts low, small, out of
    // focus and tipped a little face-down (bottom edge away), and rises as it swings up to face the viewer.
    const S0 = .78, D0 = 120 + entryLag, DY = 420, PERSP = 'perspective(900px)';   // entryLag: after the Leaderboard has started to leave (loop)
    // 12-01: the entry runs on the layer around the card, not on the card itself (see place()).
    const ox = page.offsetLeft + page.offsetWidth / 2, oy = y0 + page.offsetHeight / 2;
    n1.animate([
      { opacity: 0, filter: 'blur(6px)', transformOrigin: `${ox}px ${oy}px`, transform: `translateY(${DY}px) ${PERSP} rotateX(-38deg) scale(${S0})` },
      { opacity: 1, offset: .35 },
      { opacity: 1, filter: 'blur(0px)', transformOrigin: `${ox}px ${oy}px`, transform: `translateY(0px) ${PERSP} rotateX(0deg) scale(1)` }
    ], { duration: 1400, delay: D0, easing: SOFT_OUT, fill: 'backwards' });
    await sleep(650 + entryLag); if (!valid(t)) return;
    // The return opens under the author row and its line starts at once.
    // 12-08 (7): "第一段滚动后会顿一下再接第二段加速" — the return used to open here (900ms), pushing the update list down
    // just as the list set off: the push (fast, then stopping) plus the list's slow start read as a first scroll, a
    // pause, then the rush. The card now comes in with the return already open (+0.0%, the line at its start), so the
    // only thing moving the list is its own scroll.
    // 12-04 (5): one run, one speed (MS per data point), no stops. The moment the line reaches an update's node,
    // the node pops (grows with a halo) and that update comes in on top of the card, pushing the old one down and out.
    // 12-04 (6): the line runs to the very end of step 1 (no stop at the end either): its speed is set so the run
    // fills the step. Each update's height and centred card top are measured once up front, so an update coming
    // in does no layout work mid-run (that could cost a frame and read as the line stopping).
    let shownL = 0, shown = 0, popAt = -1e9, popLen = POP, lastOff = above[0], lastNow = 0, vS = 0;
    const T = RUN1;
    // 12-04 (37): "别等update和return数字完全停止再上signal" — step 2 starts while the line is still slowing (about the
    // last 17% of the run); the line and the number carry on under it until they land.
    tailTok = t; const live = () => valid(t) || (tailOn && tailTok === t && pageIndex === 1);
    const drawLine = now => { const p = Math.min(SEG, lineAt(now) * SEG);
      while (shown + 1 < UPD_AT.length && p >= UPD_AT[shown + 1]) { shown++; popAt = now; popLen = shown < N - 1 ? 300 : POP; }   // the line's nodes
      const pulse = now - popAt < popLen ? (now - popAt) / popLen : 0;
      chartAt(p, pulse);
      const rv = retValue(Math.max(.0001, p)); retTone(Math.round(rv * 10) / 10); num.textContent = p >= SEG ? RET_FINAL : pctText(rv);
      return p < SEG || pulse > 0; };
    await tween(T, x => x, k => {
      const now = k * T, p = Math.min(SEG, lineAt(now) * SEG);
      // 12-08 (5): "最开始…先滚动一下，再快速滚动，不顺" — stepping through the versions (f) made the speed jump at each version
      // (they differ in height) and the old start crept, then rushed. The list now moves by pixels on one smooth curve
      // (LIST_E): one build-up, one peak, one landing; f is read back from the pixel position for the window height and Latest.
      const runPx = SLOW + (above[0] - SLOW) * (1 - LIST_E(Math.min(1, k))), f = invAbove(runPx);
      while (shownL + 1 < N && f >= shownL + .5) { tlItems[shownL].classList.remove('is-latest'); shownL++; tlItems[shownL].classList.add('is-latest'); }   // the list's own "Latest"   // middle nodes pop quicker (300ms), to keep up
      const off = runPx - SLOW + slowLeft(now), v = now > lastNow ? Math.abs(off - lastOff) / (now - lastNow) : 0;
      lastOff = off; lastNow = now;
      const tf = `translate3d(0,${(-off).toFixed(2)}px,0)`; tlItems.forEach(li => { li.style.transform = tf; });
      tlBox.style.height = `${lerp(H, f).toFixed(2)}px`;
      vS += (v - vS) * .35;   // a little smoothing, so the blur doesn't flicker frame to frame
      const q = Math.round(Math.min(3, vS * 3) * 2) / 2;   // CSS blur, 0…3px in 0.5px steps
      if (q !== blurQ) { blurQ = q; const fl = q ? `blur(${q}px)` : ''; tlItems.forEach(li => { li.style.filter = fl; }); }
      fadeEl.style.opacity = Math.min(1, Math.max(vS * 2.2, (now > DS ? slowLeft(now) : 0) / 8)).toFixed(2);   // soft top edge while the latest's top is still above
      drawLine(now);
    }, live);
    if (!live()) return;
    tlItems.forEach(li => { li.style.filter = ''; });
    { const t1 = performance.now() - T;   // the slow list tail and the line's slow creep go on (into step 2 on a natural hand-off)
      const g = now => { if (!live()) return; const left = slowLeft(now - t1), tf = `translate3d(0,${(-left).toFixed(2)}px,0)`;
        tlItems.forEach(li => { li.style.transform = tf; }); fadeEl.style.opacity = Math.min(1, left / 8).toFixed(2);
        const more = drawLine(now - t1);
        if (left > 0 || more) requestAnimationFrame(g); else { num.textContent = RET_FINAL; retTone(1); chartAt(SEG); } };
      requestAnimationFrame(g); }
  }

  // 2 · Signals: one scroll up — the Signals title and the signal cards follow the card with a
  //     time lag, the cards rising in one after another, and the signals keep coming up until
  //     they have pushed the title and the card up and away.
  async function playP2(t) {
    if (api.reduced()) return settle(1);
    show1(n1); stageGrey(1); ovVisible(false);
    // 12-04 (28): "signals入场时会卡一下" — step 2 re-centred the card for its final height, a 2–3px jump down
    // right as the move up began. Start from where step 1 left the card (handTop, read before settle() re-centres it; re-centre only when
    // coming from elsewhere).
    const y1 = handTop || centred(1); place(y1, 1); sigVisible(true);   // (no forced re-measure on the hand-off)
    const t0 = parseFloat(sigTitle.style.top), v0 = parseFloat(sigView.style.top);
    // 12-01: one continuous scroll (was two: up to the Signals, then a slow drift of 200 more).
    // The card, the title and the signals each follow the same in-out with a soft, long stop,
    // the title and the signals a beat behind; all of it ends where the old drift ended.
    const yEnd = n2Top() - sigDrift(), D = yEnd - y1;
    const RUN = 3200, LAG = [0, 20, 40];   // 12-04: 3.2s with a long soft tail into the drift (was 2.5s)
      // 12-04: title and signals follow the card closely (was [0, 110, 200]: the title came up late and the cards lagged far below it)             // 12-01: 2.5s (+ 0.36s card lags ≈ 2.9s of motion) with a quicker stop (see `at`)               // card, title, signals
    // 12-04 (28): the Signals title came in at full opacity in one frame; it rises in like the cards (just ahead of them)
    sigTitle.animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: SOFT_OUT, fill: 'backwards' });
    sigCards.forEach((c, i) => c.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: 60 + i * 90, easing: SOFT_OUT, fill: 'backwards' }));
    // 12-01: each signal card trails the one above it by another 90ms, so the list moves with
    // the same time lag as the card → title → signals (the offset is on `translate`, so it adds to
    // the cards' rise-in, which runs on `transform`).
    const CARD_LAG = 20, SPAN = RUN - LAG[2], TOTAL = RUN + CARD_LAG * sigCards.length;
    // speed rises as t² over the first 30%, then falls as (1 − x)² — a shorter tail than
    // easeInOutSoft's (1 − x)³, so the signals stop sooner (deceleration still falls high → low)
    // 12-04: speed rises as t² over the first 22%, then falls as (1 − x)⁴ — a long soft tail, so the move eases
    // down into the drift under it instead of seeming to stop first
    // 12-04 (29): "标题一出来的瞬间还是会卡一下" — speed rose as t² (cubic start), so for ~300ms after the title
    // appeared nothing visibly moved: a hesitation. Speed now rises linearly over the first 16%, so the move is
    // under way as the title comes in; the (1 − x)⁴ tail is unchanged.
    const quickStop = u => { const A = .16, v = 1 / (A / 2 + (1 - A) / 5); if (u <= 0) return 0; if (u >= 1) return 1;
      if (u < A) return v * A * (u / A) ** 2 / 2; const x = (u - A) / (1 - A); return v * (A / 2 + (1 - A) * (1 - (1 - x) ** 5) / 5); };
    const at = (ms, lag) => quickStop(Math.min(1, Math.max(0, (ms - lag) / SPAN)));
    // 12-04: a steady upward drift runs under the whole move, so as the move slows it hands over to the drift
    // instead of stopping; the drift then goes on until step 3 takes over.
    await tween(TOTAL, u => u, u => {
      const ms = u * TOTAL, dr = -DRIFT * ms / 1000;
      page.style.transform = `translateY(${y1 + D * at(ms, LAG[0]) + dr}px) scale(1)`;
      sigTitle.style.top = `${t0 + D * at(ms, LAG[1]) + dr}px`;
      sigView.style.top = `${v0 + D * at(ms, LAG[2]) + dr}px`;
      sigCards.forEach((c, i) => { c.style.translate = `0 ${(D * (at(ms, LAG[2] + (i + 1) * CARD_LAG) - at(ms, LAG[2]))).toFixed(2)}px`; });
    }, () => valid(t));
    if (!valid(t)) return;
    sigCards.forEach(c => { c.style.translate = ''; });
    drift(t, yEnd, DRIFT * TOTAL / 1000);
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
    const c2 = carry; carry = 0;
    settle(1);
    const yA = n2Top() - sigDrift() - c2, yB = n2Top();
    place(yA, 1);
    const H = ovCard.offsetHeight, W = 361, AH = 200;
    const kids = [...ovCard.children];
    ovVisible(true); ovTitle.style.opacity = '0';
    kids.forEach(k => { k.style.opacity = '0'; });
    ovCard.style.height = `${AH}px`;
    sigTitle.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, easing: SOFT_IN, fill: 'forwards' });
    { const T0 = performance.now();   // 12-04: yA → yB with the drift under it, and the drift goes on after (no stop).
      // Slower here (20px/s) and the stop point lowered by the step's whole drift, so the Overview title is still
      // in view under the logo when step 4 takes over.
      // 12-04 (16): still while the signals are being read (the loading card); the slow scroll picks up again —
      // its speed easing in — once the Overview starts to grow (E0 + 260), and runs on into step 4.
      const V3 = 22, R = 700;
      const S = () => E0 + 260, OFF = () => V3 * (SEGMENTS[2] - S() - R / 2) / 1000;   // = the drift by the end of the step
      const dd = ms => { const x = ms - S(); if (x <= 0) return 0; return x < R ? V3 * x * x / (2 * R) / 1000 : V3 * (x - R / 2) / 1000; };
      // 12-04 (27): the Overview doesn't only grow downward — as the card grows its top rises by L (≈30% of the
      // growth), on the grow's own timing and curve. The loading card waits L lower so the step still ends where it
      // did (Overview title under the logo).
      const L = Math.min(56, Math.round((H - AH) * .3));
      const lift = ms => L * easeInOutSoft(Math.min(1, Math.max(0, (ms - E0 - 260) / 640)));
      const f = now => { if (!valid(t)) return; const ms = now - T0, off = OFF();
        const y = yA + (yB + off + L - yA) * easeInOutSoft(Math.min(1, ms / 950)) - dd(ms) - lift(ms);
        carry = yB - y; place(y, 1); requestAnimationFrame(f); };
      requestAnimationFrame(f); }
    // 12-04 (48): "重要的不是最后叠在一起的停顿，是往一起叠的动势。最终合成加载卡片" — no deck, no hold. All the signal
    // cards set off together and are pulled into the loading card's slot on a strong ease-in: they start slow and keep
    // speeding up, the lower ones (further to go) visibly faster, so they converge and hit at the same instant. At the
    // hit they are gone and the loading card is there, carrying their upward momentum: it comes in a little low,
    // overshoots up and settles (a short squash). Everything after (the grid, the Overview) runs from that hit, ST.
    const PULL = 620, PULL_D = 60, ST = PULL_D + PULL, nC = sigCards.length;
    const PULL_E = 'cubic-bezier(.55,0,.9,.45)';   // ease-in, still fast at the end: the speed is spent in the hit
    sigCards.forEach((c, i) => {
      const back = nC - 1 - i, dy = SIG_PAD - back * 3 - c.offsetTop, sc = 1 - back * .02;
      c.style.position = 'relative'; c.style.zIndex = String(i + 1); c.style.transformOrigin = '50% 0'; c.style.willChange = 'transform, opacity';
      // …and on the way each card is cut down to the loading card's height (a tall card doesn't hang out below it)
      const cut = Math.max(0, c.offsetHeight - AH), rad = getComputedStyle(c).borderTopLeftRadius || '0px';
      c.animate([{ transform: 'translate3d(0,0,0)', clipPath: `inset(0 0 0 0 round ${rad})` },
        { transform: `translate3d(0,${dy}px,0) scale(${sc})`, clipPath: `inset(0 0 ${cut}px 0 round ${rad})` }],
        { duration: PULL, delay: PULL_D, easing: PULL_E, fill: 'forwards' });
      c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 80, delay: ST, easing: 'linear', fill: 'forwards' });
    });
    ovCard.style.transformOrigin = '50% 0';
    ovCard.animate([
      { opacity: 0, transform: 'translate3d(0,6px,0) scale(.99,.97)', easing: 'linear' },
      { opacity: 1, transform: 'translate3d(0,0,0) scale(1,1)', offset: .1, easing: 'cubic-bezier(.2,.7,.4,1)' },
      { opacity: 1, transform: 'translate3d(0,-7px,0) scale(1.01,1.025)', offset: .34, easing: 'cubic-bezier(.4,0,.3,1)' },
      { opacity: 1, transform: 'translate3d(0,1.5px,0) scale(1,.995)', offset: .68, easing: 'cubic-bezier(.4,0,.3,1)' },
      { opacity: 1, transform: 'none' }], { duration: 600, delay: ST - 40, fill: 'backwards' });
    // 12-01: the Overview title comes in with the fused card, not after its content
    ovTitle.style.opacity = '';
    ovTitle.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: ST + 40, easing: SOFT_OUT, fill: 'backwards' });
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
        t0: ST + 300 + (k % 3) * 240 + rnd() * 140, dur: 950 + rnd() * 250 };   // 12-04 (46): + ST (after the deck is pressed in)   // 12-01: earlier and quicker — step 3 moves for ~2.8s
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
    const DARK = () => document.documentElement.dataset.theme === 'dark', IDLE = DARK() ? 'rgba(255,255,255,.1)' : 'rgba(0,0,0,.08)';   // 12-04 (39): the unlit grid dots, per theme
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
        // 12-04 (39): dark mode — the mark's black squares light up white, as the header logo does (invert)
        if (a / 16 > .45) { let c = [rr / a | 0, gg / a | 0, bb / a | 0]; if (DARK() && c[0] + c[1] + c[2] < 240) c = [236, 236, 236]; logo.set((r0 + j) * COLS + (c0 + i), c); }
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
        if (I < .04) { mctx.fillStyle = IDLE; mctx.fillRect(x - .65, y - .65, 1.3, 1.3); continue; }
        const C = g >= r && g >= tl ? G : r >= tl ? R : T;
        const sz = 1.2 + 3 * I;
        mctx.fillStyle = `rgba(${C[0]},${C[1]},${C[2]},${(.25 + .75 * I).toFixed(3)})`;
        mctx.beginPath(); mctx.arc(x, y, sz / 2, 0, 6.2832); mctx.fill();
      }
    };
    const END = E0 + 640;
    const run = tween(END, u => u, u => draw(u * END), () => valid(t));
    matrix.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 420, delay: ST + 120, easing: SOFT_OUT, fill: 'backwards' });
    // the same card becomes the Overview
    matrix.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: E0 + 200, easing: SOFT_IN, fill: 'forwards' });
    const grow = ovCard.animate([{ height: `${AH}px` }, { height: `${H}px` }], { duration: 640, delay: E0 + 260, easing: SOFT, fill: 'forwards' });
    kids.forEach(k => k.animate([{ opacity: 0, filter: 'blur(4px)', transform: 'translateY(6px)' }, { opacity: 1, filter: 'blur(0px)', transform: 'none' }],
      { duration: 560, delay: E0 + 420, easing: SOFT_OUT, fill: 'forwards' }));
    await run; await sleep(400); if (!valid(t)) return;
    grow.cancel(); ovCard.style.height = ''; kids.forEach(k => { k.getAnimations().forEach(x => x.cancel()); k.style.opacity = ''; });
    sigView.style.opacity = '0'; sigTitle.style.opacity = '0'; matrix.style.opacity = '0';
  }

  // 4 · One fast run with blur: the card + Overview give way to the thesis list and then the
  //     Leaderboard, all at the same speed; the stage turns grey; ranks count down to #1.
  async function playP4(t) {
    if (api.reduced()) return settle(3);
    const c3 = carry; carry = 0;
    settle(2); stageGrey(1); if (c3) place(n2Top() - c3, 1);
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
    // 12-07: "第四步最后也不要完全停下" — a slow drift (V4 px/s, same direction as the run) runs under the whole step, so
    // as the run's tail slows it hands over to the drift instead of stopping, and the Leaderboard keeps gliding until
    // the loop takes it away.
    const V4 = 7, T4 = performance.now(), dr4 = () => V4 * (performance.now() - T4) / 1000;
    // 12-07: "最后的位置就要高一点" — the run lands higher by the whole step's drift (UP4), so by the time the step ends
    // the Leaderboard has drifted down to where it used to rest (title under the logo), not to the middle.
    const UP4 = V4 * SEGMENTS[3] / 1000;
    await tween(RUN * (1 + LAGMAX), u => u, w => {
      const u = w * (1 + LAGMAX);
      const d = TRAVEL * tr(u) + dr4();
      lagged.forEach(([el, lag]) => { el.style.transform = `translateY(${(TRAVEL * (tr(u - lag) - tr(u))).toFixed(1)}px)`; });
      // The whole stage pulls back (shrinks) into the fast run and comes forward again as it slows.
      const z = 1 - (1 - ZMIN) * smooth(Math.min(ramp(u, 0, .2 * K), 1 - ramp(u, .38 * K, .62)));
      n1.style.transform = `scale(${z.toFixed(4)}) translateY(${d}px)`;
      g3a.style.transform = `scale(${z.toFixed(4)})`;
      listAt(listStart + d);
      board.style.transform = `scale(${z.toFixed(4)}) translateY(${d - TRAVEL - UP4}px)`;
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
    const f = () => { if (!valid(t)) return; board.style.transform = `translate3d(0,${(dr4() - UP4).toFixed(2)}px,0)`; requestAnimationFrame(f); };
    f();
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
    handTop = pageIndex === index - 1 ? cardTop : 0;
    tailOn = index === 1 && pageIndex === 0;   // a natural 1 → 2 hand-off keeps step 1's line running   // only a natural hand-off carries the card's place
    settle(index === 0 ? 0 : index - 1);
    if (g) {                                               // …and animated after it, as settle() cancels running animations
      ghost = g; g.hidden = false; g.setAttribute('aria-hidden', 'true'); g.style.pointerEvents = 'none';
      board.after(g);
      const g0 = g.style.transform && g.style.transform !== 'none' ? g.style.transform + ' ' : '';   // 12-07: from the drift's place
      g.animate([
        { opacity: 1, transform: `${g0}translateY(0px) scale(1)`, filter: 'blur(0px)' },
        { opacity: 0, transform: `${g0}translateY(-180px) scale(.92)`, filter: 'blur(10px)' }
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
      <nav class="v4-tabbar" aria-label="Tabs"><div class="v4-tabs"><span class="is-on">${ic(ICON.forYou, 24)}For You</span><span>${ic(ICON.rankL, 24)}Leaderboard</span><span>${ic(ICON.chatAi, 24)}Alva</span><span>${ic(ICON.me, 24)}Me</span></div>
        <button type="button" class="v4-fab" aria-label="Create">${ic(ICON.plus, 20)}</button></nav>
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
      <footer class="v4-cta"><span>${ic(ICON.chatAi, 20)}Ask Alva</span><span>${ic(ICON.bookmark, 20)}68</span><span>${ic(ICON.share, 20)}Share</span></footer>   <!-- 12-07: equal items, top line; your own thesis — no Remix -->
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
