/* NO JUNK Zürich · mobile web ordering.
   Journey: OMK Web App V2 (Figma). Look: the NO JUNK "elegant" kiosk (square thin frames, sage, bone, near-black).
   Menu, option groups, rewards, coupons, promo codes and gift cards come from data-nojunk.js. */

const $ = (s, r = document) => r.querySelector(s);
const fmt = (n) => 'CHF ' + (Math.round(n * 100) / 100).toFixed(2);
const ic = (n, cls = '') => `<span class="ms ${cls}" aria-hidden="true">${n}</span>`;
const byId = (id) => ITEMS.find((i) => i.id === id);
const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const cents = (n) => Math.round(n * 100) / 100;

const MENU_CATS = CATEGORIES.filter((c) => c.id !== 'popular');
const BRAND = { name: 'NO JUNK', club: 'NO JUNK Club', shop: 'Lintheschergasse 13', city: '8001 Zürich', web: 'https://www.nojunk.ch' };
const ORDER_TYPES = {
  dine: { label: 'Dine-in', tag: 'DINE-IN', icon: 'restaurant', sub: 'Eat in at Lintheschergasse 13. We bring your bowl to your table.' },
  take: { label: 'Takeaway', tag: 'TAKEAWAY', icon: 'shopping_bag', sub: 'Order now and collect it from the counter.' },
  pre:  { label: 'Pre-order', tag: 'PRE-ORDER', icon: 'event_available', sub: 'Pick a day and time, then collect it from the counter.' },
};
const LANGS = [['DE', 'German', 'de'], ['FR', 'French', 'fr'], ['IT', 'Italian', 'it'], ['EN', 'English', 'en']];
const FILTERS = [
  ['all', 'Show all', 'apps'], ['veggie', 'Vegetarian', 'eco'], ['vegan', 'Vegan', 'potted_plant'],
  ['protein', 'High protein', 'fitness_center'], ['organic', 'Organic', 'spa'], ['top', 'Top selling', 'star'],
];
/* Allergens as the webshop lists them per dish (item.contains in data-nojunk.js). */
const ALLERGENS = {
  gluten: ['grain', 'Gluten', 'Gluten is found in wheat, barley, rye and oats, for example in the bread roll and some crunches.'],
  egg: ['egg', 'Egg', 'Egg is used in some of our dressings.'],
  milk: ['water_drop', 'Milk', 'Milk is in the burrata, feta, parmesan and the yoghurt salads.'],
  nuts: ['psychiatry', 'Nuts', 'Nuts are in the muhammara, the pesto, the mixed nuts and the nut crunches.'],
  fish: ['set_meal', 'Fish', 'Fish is in the salmon and in Worcester sauce.'],
  sesame: ['grain', 'Sesame', 'Sesame is in the hummus and the Asian sesame dressing.'],
  mustard: ['local_florist', 'Mustard', 'Mustard is in several of our dressings.'],
  celery: ['eco', 'Celery', 'Celery is in our soup base.'],
};

/* Offers that show in the menu's "My Offers" section and the profile sheet: the club coupons. */
const OFFER_ART = { 'c-treat': ['water_bottle', '#e3daca'], 'c-bowl': ['percent', '#d4dcd5'], 'c-drinks': ['local_drink', '#e3daca'] };

const S = {
  screen: 'splash', lang: 'EN', member: null, orderType: null, slot: null,
  cart: [], coupon: null, loyalty: null, voucher: null, gift: null, tip: null, comment: '',
  filters: [], query: '', item: null, contact: {}, payWith: null, orderNo: null,
  codeError: '', codeInput: '', activeCat: null, upsell: [], loginId: '',
};

/* ---------------- helpers: pictures ---------------- */
function pic(id, cls = '') {
  const it = byId(id) || {};
  if (it.img) return `<span class="pic ${cls}"><img src="${IMG(it.img)}" alt="" loading="lazy" draggable="false"></span>`;
  return `<span class="pic ${cls} pic-ic" style="--tile:${it.color || '#e3daca'}">${ic(it.icon || 'restaurant')}</span>`;
}
const artPic = (icon, color, cls = '') => `<span class="pic pic-ic ${cls}" style="--tile:${color}">${ic(icon)}</span>`;
const avatar = (cls = '') => `<span class="av ${cls}"><img src="assets/img/member-photo.jpg" alt=""></span>`;

/* ---------------- item options ---------------- */
/* Signature bowls ('hearty'): size, leave out, bread roll. Own bowls, the soup and smoothies ('bundle'): the
   webshop's option groups with their limits (min 1 = required). Everything else is added as it is. */
const hasOpts = (it) => it.type === 'hearty' || (it.type === 'bundle' && (it.groups || []).length > 0);
const groupSub = (g) => (g.min ? (g.max > g.min ? `Choose ${g.min} or ${g.max}` : `Choose ${g.min}`) : g.max === 1 ? 'Choose one if you like' : `Up to ${g.max}`);
function groupsFor(it) {
  if (it.type === 'hearty') return [
    { id: 'size', name: it.bases.title, sub: it.bases.sub, req: true, min: 1, max: 1, radio: true, opts: it.bases.opts.map((o) => ({ id: o.id, name: o.name, note: o.sub, price: o.price })) },
    { id: 'leave', name: 'Leave out', sub: 'Tap what you don’t want', opts: it.ing.map((n) => ({ id: n, name: n, price: 0, leave: true })) },
    { id: ROLL.key, name: ROLL.title, sub: groupSub(ROLL), max: ROLL.max, opts: ROLL.opts },
  ];
  if (it.type === 'bundle') return (it.groups || []).map((g) => ({ id: g.key, name: g.title, sub: groupSub(g), req: g.min > 0, min: g.min, max: g.max, opts: g.opts }));
  return [];
}
function allergensFor(it) {
  const txt = (it.contains || '').toLowerCase();
  return Object.keys(ALLERGENS).filter((k) => txt.includes(k === 'nuts' ? 'nut' : k));
}
const optPrice = (o) => o.price || 0;
function unitFor(state) {
  const it = byId(state.id);
  let u = it.price;
  groupsFor(it).forEach((g) => (state.picks[g.id] || []).forEach((oid) => { const o = g.opts.find((x) => x.id === oid); if (o) u += optPrice(o); }));
  return cents(u);
}
function describe(state) {
  const it = byId(state.id); const parts = [];
  groupsFor(it).forEach((g) => (state.picks[g.id] || []).forEach((oid) => { const o = g.opts.find((x) => x.id === oid); if (o) parts.push(o.leave ? 'No ' + o.name : g.radio ? o.name : (o.price ? '+ ' : '') + o.name); }));
  return parts.join(' · ');
}
const defaultPicks = (it) => Object.fromEntries(groupsFor(it).filter((g) => g.radio).map((g) => [g.id, [g.opts[0].id]]));
const missingGroup = (state) => groupsFor(byId(state.id)).find((g) => g.min && (state.picks[g.id] || []).length < g.min);
const isBowl = (it) => it.type === 'hearty' || it.bowl;
const isDrinkLike = (it) => it.type === 'drink' || it.drink;
const vatRate = () => (S.orderType === 'dine' || !S.orderType ? 8.1 : 2.6);   // Swiss VAT: eat in 8.1%, take away 2.6%

/* ---------------- cart & money ---------------- */
const lineKey = () => 'l' + Math.random().toString(36).slice(2, 8);
const qtyOf = (id) => S.cart.filter((l) => l.id === id && !l.reward).reduce((n, l) => n + l.qty, 0);
const cartCount = () => S.cart.reduce((n, l) => n + l.qty, 0);
const lineTotal = (l) => l.unit * l.qty;
const itemsTotal = () => cents(S.cart.reduce((s, l) => s + lineTotal(l), 0));
function couponDisc() {
  const c = COUPONS.find((x) => x.id === S.coupon); if (!c) return 0;
  if (c.chf) return S.cart.some((l) => isBowl(byId(l.id))) ? Math.min(c.chf, itemsTotal()) : 0;
  const inScope = c.scope === 'bowl' ? isBowl : isDrinkLike;
  return cents(S.cart.filter((l) => inScope(byId(l.id))).reduce((s, l) => s + lineTotal(l), 0) * c.pct / 100);
}
function loyaltyDisc() {
  const d = LOYALTY_DISCOUNTS.find((x) => x.id === S.loyalty); if (!d || !S.member) return 0;
  const base = Math.max(0, itemsTotal() - couponDisc());
  return cents(d.pct ? base * d.pct / 100 : Math.min(d.chf, base));
}
function voucherDisc() {
  const v = S.voucher && PROMO_CODES[S.voucher]; if (!v) return 0;
  const base = Math.max(0, itemsTotal() - couponDisc() - loyaltyDisc());
  return cents(v.pct ? base * v.pct / 100 : Math.min(v.chf, base));
}
const discounted = () => cents(Math.max(0, itemsTotal() - couponDisc() - loyaltyDisc() - voucherDisc()));
const tipAmount = () => (!S.tip ? 0 : S.tip.pct ? cents(discounted() * S.tip.pct / 100) : S.tip.chf);
const total = () => cents(discounted() + tipAmount());
const giftUsed = () => (S.gift ? Math.min(GIFT_CARDS[S.gift].balance, total()) : 0);
const due = () => cents(Math.max(0, total() - giftUsed()));
const earnPoints = () => Math.round(discounted() * POINTS_PER_CHF);
const spentPoints = () => S.cart.reduce((s, l) => s + (l.pts || 0) * l.qty, 0) + (S.loyalty ? (LOYALTY_DISCOUNTS.find((d) => d.id === S.loyalty)?.cost || 0) : 0);
const pointsLeft = () => (S.member ? S.member.points - spentPoints() : 0);

function addLine(line) {
  const same = S.cart.find((l) => l.id === line.id && l.base === line.base && l.desc === line.desc && !l.reward && !l.special && !line.reward && !line.special);
  if (same) same.qty += line.qty; else S.cart.push({ key: lineKey(), ...line });
}
function quickAdd(id) {
  const it = byId(id);
  if (hasOpts(it)) return openItem(id);
  addLine({ id, qty: 1, unit: it.price, desc: '' });
  toast(`${it.name} added`); render(); bump();
}

/* ---------------- navigation ---------------- */
let lastScreen = null;
function go(screen, opts = {}) {
  S.screen = screen; closeSheet(true);
  if (opts.hash !== false) history.pushState({ screen }, '', '#' + screen);
  render(); window.scrollTo(0, 0);
}
window.addEventListener('popstate', (e) => {
  if (sheetOpen()) { closeSheet(); return; }
  const s = (e.state && e.state.screen) || 'prestart';
  S.screen = s; render(); window.scrollTo(0, 0);
});
function back() {
  const map = { loyalty: 'prestart', start: S.member ? 'prestart' : 'loyalty', cats: 'start', menu: 'cats', offers: 'menu', item: 'menu', popular: 'menu', checkout: 'menu', pay: 'checkout', error: 'prestart' };
  if (S.screen === 'item' && S.item && S.item.from) return go(S.item.from);
  go(map[S.screen] || 'prestart');
}

/* ---------------- toast & micro-motion ---------------- */
let toastT;
function toast(msg, icon = 'check_circle') {
  const t = $('#toast'); t.innerHTML = `${ic(icon, 'fill')}<span>${esc(msg)}</span>`;
  t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200);
}
function bump() { const b = $('.cobar .cnt'); if (b) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); } }

/* ---------------- shared chrome ---------------- */
function topbar(title) {
  return `<header class="topbar">
    <button class="tb-btn" data-act="back" aria-label="Back">${ic('arrow_back')}</button>
    ${S.member ? `<button class="tb-av" data-act="profile" aria-label="Your profile">${avatar()}</button>` : `<button class="tb-btn" data-act="login" aria-label="Log in to ${BRAND.club}">${ic('person')}</button>`}
    ${title ? `<h1 class="tb-title">${title}</h1>` : `<div class="tb-logo"><img src="assets/nojunk/logo.png" alt="${BRAND.name}"></div>`}
    <span class="tb-sp"></span>
    <button class="tb-btn" data-act="lang" aria-label="Language">${ic('language')}</button>
    <button class="tb-btn" data-act="search" aria-label="Search and filter">${ic('search')}</button>
  </header>`;
}
const simpleBar = (title, right = '') => `<header class="topbar simple">
  <button class="tb-btn" data-act="back" aria-label="Back">${ic('arrow_back')}</button><h1 class="tb-title">${title}</h1>${right || '<span class="tb-btn ghost"></span>'}</header>`;
const footer = () => `<footer class="om-foot">
  <span class="pw">Powered by <b>ORDERMONKEY</b></span>
  <button class="lnk" data-act="terms">${ic('description')}<u>Read terms</u></button>
  <button class="lnk" data-act="lang">${ic('language')}<b>${S.lang}</b>${ic('arrow_drop_down')}</button></footer>`;

/* ---------------- screens ---------------- */
const SCREENS = {
  splash: () => `<section class="splash">${heroBg()}
    <img class="sp-logo" src="assets/nojunk/logo-white.png" alt="${BRAND.name}">
    <p class="sp-tag">Simply good food</p><small class="sp-sub">Fresh from the farm to your bowl.</small></section>`,

  prestart: () => `<section class="hero-page">
    ${heroBg()}
    <div class="hero-logo"><img src="assets/nojunk/logo-white.png" alt="${BRAND.name} Zürich"><small>Zürich · ${BRAND.shop}</small></div>
    <div class="hero-fill"></div>
    <h2 class="hero-h rise">Simply<br>good food</h2>
    <p class="hero-p rise">Fresh from the farm to your bowl. Chef-created. Local ingredients.</p>
    <div class="choice-card rise">
      <button class="ch" data-act="place">${ic('arrow_forward', 'ch-ic')}<span><b>Place order</b><small>Dine-in, takeaway or pre-order now. Tap to place an order.</small></span></button>
      <a class="ch" href="${BRAND.web}" target="_blank" rel="noopener">${ic('open_in_new', 'ch-ic')}<span><b>Visit website</b><small>Our story, bowls and catering at nojunk.ch.</small></span></a>
    </div>${footer()}</section>`,

  loyalty: () => `<section class="hero-page dark">
    ${heroBg()}
    <div class="loy-card rise">
      <div class="loy-img"><img src="assets/nojunk/silvios-choice.jpg" alt=""><span class="loy-badge">${BRAND.club}</span></div>
      <h2 class="loy-h">Sign in &amp; earn</h2>
      <p class="loy-p">Get ${POINTS_PER_CHF} points per franc, rewards and member-only discounts with the ${BRAND.club}.</p>
      <button class="btn btn-primary" data-act="login">Log in to ${BRAND.club}</button>
      <button class="btn-text" data-act="create">Create account</button>
    </div>
    <button class="btn btn-ghost rise" data-act="skip">Skip and continue</button>
    ${footer()}</section>`,

  start: () => `<section class="hero-page">
    ${heroBg()}
    <div class="hero-logo sm"><img src="assets/nojunk/logo-white.png" alt="${BRAND.name} Zürich"></div>
    <div class="hero-fill"></div>
    <h2 class="hero-h sm rise">How would you<br>like to eat?</h2>
    <div class="choice-card rise">
      ${Object.entries(ORDER_TYPES).map(([k, t]) => `<button class="ch" data-act="otype" data-arg="${k}">${ic(t.icon, 'ch-ic')}<span><b>${t.label}</b><small>${t.sub}</small></span></button>`).join('')}
    </div>
    ${S.member ? `<div class="member-card rise">
      <div class="mc-l">
        <div class="mc-who">${avatar()}<span><b>${esc(S.member.name)}</b><small>${pointsLeft().toLocaleString('de-CH')} points</small></span></div>
        <div class="mc-links"><button data-act="offers">My offers</button><i>/</i><button data-act="logout">Log out</button></div>
      </div><div class="mc-img"><img src="assets/nojunk/green-passion.jpg" alt=""></div></div>` : ''}
    ${footer()}</section>`,

  cats: () => `${topbar()}<section class="cats page-pad">
    <div class="ot-pill">${ic(ORDER_TYPES[S.orderType || 'dine'].icon)}${ORDER_TYPES[S.orderType || 'dine'].label}${S.slot ? ` · ${esc(S.slot.label)}` : ''}<button data-act="change-type">Change</button></div>
    <h2 class="h-page">What are you <em>craving?</em></h2>
    <p class="lead-sm">Chef-created bowls by Silvio Germann, with fresh, seasonal and local ingredients.</p>
    <div class="cat-grid">
      ${S.member ? `<button class="cat-tile rise" data-act="cat" data-arg="offers">${artPic('redeem', '#557557', 'ct-pic on')}<b>My Offers</b></button>` : ''}
      ${MENU_CATS.map((c) => { const it = ITEMS.find((i) => i.cat.includes(c.id) && i.img) || ITEMS.find((i) => i.cat.includes(c.id));
        return `<button class="cat-tile rise" data-act="cat" data-arg="${c.id}">${pic(it.id, 'ct-pic')}<b>${c.label}</b></button>`; }).join('')}
    </div></section>${cobar()}`,

  menu: () => menuScreen(),
  offers: () => offersScreen(),
  item: () => itemScreen(),
  popular: () => popularScreen(),
  checkout: () => checkoutScreen(),
  pay: () => payScreen(),
  placing: () => `<section class="center-page"><div class="dots"><i></i><i></i><i></i></div><h2 class="h-page">Placing your order</h2><p class="muted">Please wait… your order is being sent to the shop.</p></section>`,
  done: () => doneScreen(),
  error: () => `<section class="center-page"><div class="err-ic">${ic('priority_high')}</div><h2 class="h-page">Unable to connect<br>to the POS</h2>
    <p class="muted">Sorry, we couldn’t confirm your order with the shop’s till. Please ask the crew for help.</p>
    </section><div class="fixed-cta"><button class="btn btn-primary" data-act="home">Back to home</button></div>`,
};

/* ---- menu ---- */
function matches(it) {
  const f = S.filters, q = S.query.trim().toLowerCase();
  if (q && !(`${it.name} ${it.desc}`.toLowerCase().includes(q))) return false;
  if (!f.length) return true;
  const tags = it.tags || []; const protein = parseInt((tags.find((t) => / g protein$/.test(t)) || '0'), 10);
  return f.every((k) => ({ veggie: tags.includes('Vegetarian') || tags.includes('Vegan'), vegan: tags.includes('Vegan'), protein: protein >= 35,
    organic: tags.includes('Organic'), top: POPULAR.includes(it.id) }[k]));
}
const row = (it, opts = {}) => {
  const q = qtyOf(it.id);
  return `<article class="row" data-act="item" data-arg="${it.id}">
    <div class="row-t"><h3>${esc(it.name)}${it.badge && !opts.noBadge ? ` <span class="tag">${esc(it.badge)}</span>` : ''}</h3>
      <p>${esc(it.desc)}</p>
      <div class="price">${opts.price != null ? `${fmt(opts.price)} <s>${fmt(it.price)}</s> <span class="disc">${ic('sell', 'fill')}Special offer</span>` : fmt(it.price)}</div></div>
    <div class="row-p">${pic(it.id)}<button class="plus ${q ? 'has' : ''}" data-act="${opts.act || 'quick'}" data-arg="${opts.arg || it.id}" aria-label="Add ${esc(it.name)}">${q && !opts.act ? `<b>${q}</b>` : ic('add')}</button></div>
  </article>`;
};
function banner(c) {
  const it = ITEMS.find((i) => i.cat.includes(c.id) && i.img) || ITEMS.find((i) => i.cat.includes(c.id));
  return `<div class="cat-banner" id="sec-${c.id}" data-sec="${c.id}"><div><h2>${c.label}</h2><small>${esc(c.sub)}</small></div>${pic(it.id, 'cb-pic')}</div>`;
}
function menuScreen() {
  const cats = (S.member ? [{ id: 'offers', label: 'My Offers' }] : []).concat(MENU_CATS);
  const active = S.activeCat || cats[0].id;
  const filtered = S.filters.length || S.query;
  const top = POPULAR.map(byId).filter(matches);
  return `${topbar()}
  <nav class="cat-tabs" id="cat-tabs">${cats.map((c) => `<button class="${c.id === active ? 'on' : ''}" data-act="tab" data-arg="${c.id}">${c.label}</button>`).join('')}</nav>
  ${filtered ? `<div class="filter-row">${S.query ? `<span class="fchip">${ic('search')}“${esc(S.query)}”</span>` : ''}${S.filters.map((k) => { const f = FILTERS.find((x) => x[0] === k); return `<span class="fchip">${ic(f[2])}${f[1]}</span>`; }).join('')}<button class="lnk-sm" data-act="clear-filters">Clear all</button></div>` : ''}
  <section class="menu">
    ${S.member ? '' : `<button class="club-teaser" data-act="login">${ic('loyalty', 'fill')}<span><b>Join the ${BRAND.club}</b><small>Log in to earn points and unlock My Offers.</small></span>${ic('chevron_right')}</button>`}
    ${filtered ? '' : promo()}
    ${top.length ? `<h2 class="h-sec">Top picks <span class="flame">${ic('local_fire_department', 'fill')}</span></h2>
    <div class="hscroll">${top.map((it) => `<button class="pick" data-act="item" data-arg="${it.id}">
      <span class="pick-pic">${pic(it.id)}<span class="plus sm ${qtyOf(it.id) ? 'has' : ''}" data-act="quick" data-arg="${it.id}">${qtyOf(it.id) ? `<b>${qtyOf(it.id)}</b>` : ic('add')}</span></span>
      <b>${esc(it.name)}</b><small>${fmt(it.price)}</small></button>`).join('')}</div>` : ''}
    ${MENU_CATS.map((c) => { const list = ITEMS.filter((i) => i.cat.includes(c.id) && matches(i)); if (!list.length) return '';
      return `${banner(c)}<div class="rows">${list.map((it) => row(it)).join('')}</div>`; }).join('')}
    ${filtered && !ITEMS.some(matches) ? `<div class="empty">${ic('search_off')}<b>Nothing found</b><small>Try another word or clear the filters.</small></div>` : ''}
    ${S.member ? `<div class="cat-banner offers-banner" id="sec-offers" data-sec="offers"><div><h2>My Offers</h2><small>Your ${BRAND.club} coupons. One per order.</small></div>${artPic('redeem', '#557557', 'cb-pic on')}</div>
      <div class="rows">${COUPONS.map(offerRow).join('')}</div>
      <button class="btn btn-ghost wide" data-act="offers">See all offers &amp; rewards</button>` : ''}
  </section>${cobar()}`;
}
/* Promo banner, as on the kiosk: Silvio's Choice on slate. */
function promo() {
  const it = byId('silvios-choice');
  return `<article class="promo" data-act="item" data-arg="${it.id}"><div class="pr-t"><small>Created by Silvio Germann</small><h2>${esc(it.name)}</h2>
    <p>Swiss chicken breast, burrata, guacamole and mustard dressing.</p><span class="pr-row"><b>${fmt(it.price)}</b><span class="pr-go">Try it${ic('arrow_forward')}</span></span></div>
    <img src="${IMG(it.img)}" alt=""></article>`;
}
const heroBg = () => `<div class="hero-bg"><video src="assets/video/no-junk-splash.mp4" poster="assets/nojunk/splash-poster.jpg" autoplay muted loop playsinline aria-hidden="true"></video></div>`;
const offerRow = (c) => { const on = S.coupon === c.id; const [i, col] = OFFER_ART[c.id] || ['sell', '#e3daca'];
  return `<article class="row" data-act="coupon-toggle" data-arg="${c.id}"><div class="row-t"><h3>${esc(c.title)}</h3><p>${esc(c.sub)}</p><div class="price sm">Valid until ${esc(c.exp)}</div></div>
    <div class="row-p">${artPic(i, col)}<button class="plus ${on ? 'has' : ''}" data-act="coupon-toggle" data-arg="${c.id}" aria-label="Use ${esc(c.title)}">${ic(on ? 'check' : 'add')}</button></div></article>`; };
function cobar() {
  if (!cartCount()) return '';
  return `<div class="cobar-wrap"><button class="cobar" data-act="to-checkout"><span class="cnt">${cartCount()}</span><span>Checkout</span><b>${fmt(discounted())}</b>${ic('arrow_forward')}</button></div>`;
}

/* ---- My Offers ---- */
function rewardCard(r) {
  const it = byId(r.item); const can = pointsLeft() >= r.pts;
  return `<div class="rw-card"><div class="rw-pic">${pic(it.id)}</div><b>${esc(it.name)}</b>
    <button class="pts-btn" data-act="redeem" data-arg="${r.item}" ${can ? '' : 'disabled'}>${ic('bolt', 'fill')}${r.pts.toLocaleString('de-CH')} pts</button></div>`;
}
function voucherCard(c) {
  const on = S.coupon === c.id;
  return `<div class="vc-card ${on ? 'on' : ''}"><div class="vc-top">${ic('confirmation_number', 'fill vc-ic')}<span><small>${esc(c.code)}</small><b>${c.scope === 'bowl' ? 'Bowls' : c.scope === 'drink' ? 'Drinks' : 'Single item'}</b></span></div>
    <div class="vc-body"><b>${esc(c.title)}</b><small>${esc(c.sub)}</small><small class="exp">Expires · ${esc(c.exp)}</small>
    <button class="btn-sm ${on ? 'on' : ''}" data-act="coupon-toggle" data-arg="${c.id}">${on ? `${ic('check')}Claimed` : 'Claim now'}</button></div></div>`;
}
function offersScreen() {
  if (!S.member) { setTimeout(() => go('menu'), 0); return ''; }
  const next = REWARDS.find((r) => r.pts > pointsLeft()) || REWARDS[REWARDS.length - 1];
  const pct = Math.min(100, pointsLeft() / next.pts * 100);
  return `${topbar()}
  <nav class="cat-tabs"><button class="on">My Offers</button>${MENU_CATS.map((c) => `<button data-act="cat" data-arg="${c.id}">${c.label}</button>`).join('')}</nav>
  <section class="offers">
    <div class="pts-card rise"><div class="pc-top">${avatar()}<span><b>${esc(S.member.name)}</b><small>${BRAND.club} member</small></span><strong class="count" data-to="${pointsLeft()}">${pointsLeft().toLocaleString('de-CH')}</strong></div>
      <div class="bar"><i style="width:${pct}%"></i></div>
      <div class="pc-bot"><span><small>Next reward</small><b>${esc(next.label)}</b></span><b>${Math.max(0, next.pts - pointsLeft())} pts more</b></div></div>
    <div class="sec-head"><h2 class="h-sec">Rewards</h2><button class="lnk-sm" data-act="all-rewards">${REWARDS.length - 3} more</button></div>
    <div class="rw-grid">${REWARDS.slice(0, 3).map(rewardCard).join('')}</div>
    <button class="btn btn-ghost wide" data-act="all-rewards">See all rewards</button>
    <div class="sec-head"><h2 class="h-sec">Vouchers</h2><span class="muted sm">One per order</span></div>
    <div class="vc-grid">${COUPONS.map(voucherCard).join('')}</div>
    <div class="sec-head"><h2 class="h-sec">Offered items</h2></div>
    <div class="rows">${OFFERED_ITEMS.map((o) => { const it = byId(o.item); const have = pointsLeft(); const ok = have >= o.pts; const inCart = S.cart.some((l) => l.offer === o.id);
      return `<article class="row"><div class="row-t"><h3>${esc(it.name)}</h3><p>${esc(it.desc)}</p>
        <div class="pbar"><span class="bar sm ${ok ? '' : 'grey'}"><i style="width:${Math.min(100, have / o.pts * 100)}%"></i></span><small>${o.pts} pts${ok ? '' : ` <em>[${o.pts - have} left]</em>`}</small></div>
        <div class="price">${fmt(o.price)} <s>${fmt(it.price)}</s> <span class="disc">${ic('sell', 'fill')}Special offer</span></div></div>
        <div class="row-p">${pic(it.id)}<button class="plus ${inCart ? 'has' : ''}" data-act="offer-add" data-arg="${o.id}" ${ok || inCart ? '' : 'disabled'} aria-label="Add offer">${ic(inCart ? 'check' : 'add')}</button></div></article>`; }).join('')}</div>
  </section>${cobar()}`;
}

/* ---- item details ---- */
function openItem(id, from, editKey) {
  const it = byId(id); const line = editKey && S.cart.find((l) => l.key === editKey);
  S.item = line ? { id, base: line.base, picks: JSON.parse(JSON.stringify(line.picks || {})), qty: line.qty, editKey, from: from || 'checkout' }
    : { id, base: null, picks: defaultPicks(it), qty: 1, from: from || S.screen };
  go('item');
}
function itemScreen() {
  const st = S.item; if (!st) { setTimeout(() => go('menu'), 0); return ''; }
  const it = byId(st.id); const groups = groupsFor(it); const al = allergensFor(it);
  const unit = unitFor(st); const miss = missingGroup(st);
  return `<header class="item-bar" id="item-bar" aria-hidden="true">
    <button class="tb-btn" data-act="back" aria-label="Back" tabindex="-1">${ic('arrow_back')}</button><h2>${esc(it.name)}</h2><span class="ib-pr">${fmt(unitFor(st) * st.qty)}</span></header>
  <section class="item">
    <div class="item-hero">
      <button class="round-btn" data-act="back" aria-label="Back">${ic('arrow_back')}</button>
      ${it.img ? `<img src="${IMG(it.img)}" alt="">` : ic(it.icon || 'restaurant', 'hero-ic')}</div>
    <div class="item-head"><h1>${esc(it.name)}${POPULAR.includes(it.id) ? ' <span class="tag pop">Popular</span>' : it.badge ? ` <span class="tag">${esc(it.badge)}</span>` : ''}</h1>
      <p>${esc(it.desc)}</p>${(it.tags || []).length ? `<div class="i-tags">${it.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>` : ''}<div class="price lg">${fmt(it.price)}</div></div>
    ${al.length ? `<button class="contains" data-act="contains">Contains: <span class="al">${al.map((a) => `<i title="${ALLERGENS[a][1]}">${ic(ALLERGENS[a][0], 'fill')}</i>`).join('')}</span>${ic('chevron_right')}</button>` : ''}
    ${groups.map((g) => { const sel = st.picks[g.id] || []; const full = g.max && sel.length >= g.max;
      return `<div class="opt-group ${g.collapsed ? 'closed' : ''}"><div class="og-head"><span><b>${g.name}</b><small>${g.sub || ''}</small></span><span class="req ${g.req ? '' : 'opt'}">${g.req ? 'Required' : 'Optional'}</span></div>
      ${g.opts.map((o) => { const on = sel.includes(o.id); const dis = !on && full && !g.radio;
        return `<button class="og-row ${on ? 'on' : ''} ${o.img ? 'has-img' : ''}" data-act="pick" data-arg="${g.id}|${o.id}" ${dis ? 'disabled' : ''}>
          ${o.img ? `<img class="og-img" src="${IMG(o.img)}" alt="" loading="lazy">` : o.icon ? `<span class="og-img ic">${ic(o.icon)}</span>` : ''}
          <span class="nm">${esc(o.name)}${o.note ? `<small>${esc(o.note)}</small>` : ''}</span><span class="pr">${o.leave ? 'Remove' : o.price ? '+' + fmt(o.price) : g.radio ? 'Included' : 'Free'}</span>
          <span class="${g.radio ? 'radio' : 'check'}">${on ? ic(g.radio ? 'circle' : 'check', 'fill') : ''}</span></button>`; }).join('')}</div>`; }).join('')}
  </section>
    <div class="item-foot"><div class="qbar"><div class="qty"><button data-act="iq" data-arg="-1" ${st.qty <= 1 ? 'disabled' : ''} aria-label="Less">${ic('remove')}</button><b>${st.qty}</b><button data-act="iq" data-arg="1" aria-label="More">${ic('add')}</button></div>
      <span class="qsum">${fmt(unit * st.qty)}</span></div>
      <button class="btn btn-primary" data-act="add-item" ${miss ? 'disabled' : ''}>${miss ? esc(miss.name) : st.editKey ? 'Update item' : 'Add item'}</button></div>`;
}

/* ---- global upsell ---- */
function popularScreen() {
  const list = POPULAR.filter((id) => !S.cart.some((l) => l.id === id)).map(byId);
  const sel = S.upsell; const extra = sel.reduce((s, id) => s + byId(id).price, 0);
  return `<header class="topbar simple dark"><button class="tb-btn" data-act="skip-upsell" aria-label="Close">${ic('close')}</button><h1 class="tb-title">Most popular items</h1><span class="tb-btn ghost"></span></header>
  <section class="menu pad-b"><p class="lead-sm">Crowd favourites that go well with your order.</p>
    <div class="rows">${list.map((it) => { const on = sel.includes(it.id);
      return `<article class="row ${on ? 'picked' : ''}" data-act="upsell" data-arg="${it.id}"><div class="row-t"><h3>${esc(it.name)}</h3><p>${esc(it.badge || it.desc)}</p><div class="price">${fmt(it.price)}</div></div>
        <div class="row-p">${pic(it.id)}<button class="plus ${on ? 'has' : ''}" data-act="upsell" data-arg="${it.id}" aria-label="Select ${esc(it.name)}">${ic(on ? 'check' : 'add')}</button></div></article>`; }).join('')}</div></section>
  <div class="dock"><div class="dock-sum"><span>${cartCount() + sel.length} item${cartCount() + sel.length === 1 ? '' : 's'}</span><b>${fmt(discounted() + extra)}</b></div>
    <div class="dock-btns"><button class="btn btn-ghost" data-act="skip-upsell">Skip to checkout</button><button class="btn btn-primary" data-act="upsell-add" ${sel.length ? '' : 'disabled'}>Add to cart</button></div></div>`;
}

/* ---- checkout ---- */
function checkoutScreen() {
  if (!S.cart.length) return `${simpleBar('Checkout')}<section class="center-page">${ic('shopping_bag', 'big-ic')}<h2 class="h-page">Your cart is empty</h2><p class="muted">Add a bowl, a soup or a smoothie to get started.</p></section><div class="fixed-cta"><button class="btn btn-primary" data-act="to-menu">Back to menu</button></div>`;
  const cp = COUPONS.find((c) => c.id === S.coupon);
  const likes = LIKES.filter((id) => !S.cart.some((l) => l.id === id)).map(byId);
  const tips = [2, 5, 10];
  const ld = LOYALTY_DISCOUNTS.find((d) => d.id === S.loyalty);
  return `${simpleBar('Checkout', `<button class="tb-btn" data-act="to-menu" aria-label="Add more">${ic('add')}</button>`)}
  <section class="checkout">
    <div class="ck-head"><h2>Order summary</h2><span class="ot-tag">${ORDER_TYPES[S.orderType || 'dine'].tag}</span></div>
    <div class="lines">${S.cart.map((l) => { const it = byId(l.base || l.id);
      return `<div class="line" data-key="${l.key}">${pic(l.id, 'ln-pic')}<div class="ln-b">
        <div class="ln-t"><b>${esc(byId(l.id).name)}</b>${l.reward || l.special ? '' : `<button class="edit" data-act="edit" data-arg="${l.key}" aria-label="Edit">${ic('edit')}</button>`}</div>
        ${l.desc ? `<small>${esc(l.desc)}</small>` : ''}${l.reward ? `<small class="rw">${ic('bolt', 'fill')}Reward · ${l.pts} pts</small>` : ''}${l.special ? `<small class="rw">${ic('sell', 'fill')}Offered item · ${l.pts} pts</small>` : ''}
        <div class="ln-q"><div class="qty sm"><button data-act="lq" data-arg="${l.key}|-1" aria-label="${l.qty === 1 ? 'Remove' : 'Less'}">${ic(l.qty === 1 ? 'delete' : 'remove')}</button><b>${l.qty}</b><button data-act="lq" data-arg="${l.key}|1" ${l.reward || l.special ? 'disabled' : ''} aria-label="More">${ic('add')}</button></div>
        <span class="ln-pr">${l.reward ? `<s>${fmt(it.price)}</s> ` : ''}${fmt(lineTotal(l))}</span></div></div></div>`; }).join('')}
      ${cp ? `<div class="line">${artPic(...(OFFER_ART[cp.id] || ['sell', '#ffba31']), 'ln-pic')}<div class="ln-b"><div class="ln-t"><b>${esc(cp.title)}</b></div><small>${esc(cp.sub)}</small>
        <div class="ln-q"><button class="qty sm del" data-act="coupon-toggle" data-arg="${cp.id}" aria-label="Remove coupon">${ic('delete')}</button><span class="ln-pr green">−${fmt(couponDisc())}</span></div></div></div>` : ''}
    </div>
    <button class="btn btn-ghost wide" data-act="to-menu">${ic('add')}Add more items</button>
    <div class="disc-box">${ic('confirmation_number', 'fill db-ic')}<b>${cp ? 'Coupon applied' : 'Discount available'}</b><button class="btn-sm" data-act="coupons">View coupons</button></div>
  </section>
  ${likes.length ? `<section class="band warm"><h2 class="h-sec">You may also like!</h2><div class="hscroll">${likes.map((it) => `<button class="pick" data-act="quick" data-arg="${it.id}"><span class="pick-pic">${pic(it.id)}<span class="plus sm">${ic('add')}</span></span><b>${esc(it.name)}</b><small>${fmt(it.price)}</small></button>`).join('')}</div></section>` : ''}
  <section class="band"><div class="band-h"><span><h2 class="h-sec">Tip for the crew</h2><small>Thank the team with a tip</small></span>${ic('thumb_up')}</div>
    <div class="tips">${tips.map((p) => `<button class="tip ${S.tip && S.tip.pct === p ? 'on' : ''}" data-act="tip" data-arg="${p}"><b>${p}%</b><small>(${fmt(discounted() * p / 100)})</small></button>`).join('')}
      <button class="tip ${S.tip && S.tip.chf != null ? 'on' : ''}" data-act="tip-custom">${S.tip && S.tip.chf != null ? `<b>${fmt(S.tip.chf)}</b>` : ic('edit')}<small>Custom tip</small></button></div></section>
  <section class="band"><div class="band-h"><span><h2 class="h-sec">Voucher / gift card</h2><small>Enter your voucher or gift card number.</small></span>${ic('redeem')}</div>
    <form class="code-row" data-form="code"><label class="field ${S.codeError ? 'err' : ''} ${S.codeInput ? 'filled' : ''}"><span>Voucher or gift card</span><input id="code" name="code" autocomplete="off" autocapitalize="characters" value="${esc(S.codeInput)}" placeholder="Enter code"></label>
      <button class="btn-apply" type="submit" ${S.codeInput ? '' : 'disabled'}>Apply</button></form>
    ${S.codeError ? `<p class="err-msg">${ic('error')}${esc(S.codeError)}</p>` : ''}
    <div class="applied">${S.voucher ? `<span class="ok-chip">${ic('sell')}${esc(S.voucher)} · ${esc(PROMO_CODES[S.voucher].label)}<button data-act="rm-voucher" aria-label="Remove voucher">${ic('close')}</button></span>` : ''}
      ${S.gift ? `<span class="ok-chip">${ic('card_giftcard')}Gift card ••${String(S.gift).slice(-4)} · ${fmt(giftUsed())} used<button data-act="rm-gift" aria-label="Remove gift card">${ic('close')}</button></span>` : ''}</div></section>
  ${S.member ? `<section class="band lilac"><div class="band-h"><h2 class="h-sec">Loyalty discounts</h2><button class="lnk-red" data-act="logout">${ic('logout')}Log out</button></div>
    <div class="who-bar">${avatar()}<b>${esc(S.member.name)}</b><i></i>${ic('loyalty', 'fill')}<b>${pointsLeft().toLocaleString('de-CH')}</b></div>
    <div class="loy-pills">${LOYALTY_DISCOUNTS.map((d) => { const on = S.loyalty === d.id; const can = on || pointsLeft() >= d.cost;
      return `<button class="lp ${on ? 'on' : ''}" data-act="loy" data-arg="${d.id}" ${can ? '' : 'disabled'}><b>${d.label}</b><i></i><span>${d.icon ? d.sub.replace(/ /g, '') : d.cost + ' pts'}</span></button>`; }).join('')}</div></section>`
    : `<section class="band lilac"><button class="club-teaser in" data-act="login">${ic('loyalty', 'fill')}<span><b>Log in to ${BRAND.club}</b><small>Use your points for a discount and earn ${earnPoints()} pts with this order.</small></span>${ic('chevron_right')}</button></section>`}
  <section class="band"><div class="band-h"><h2 class="h-sec">Additional comments</h2>${ic('chat')}</div>
    <label class="field area"><textarea id="comment" rows="3" placeholder="Write here, e.g. no cutlery needed">${esc(S.comment)}</textarea></label></section>
  <section class="band bill"><div class="band-h"><h2 class="h-sec">Billing details</h2>${ic('receipt_long')}</div>
    <div class="br"><span>Item total</span><b>${fmt(itemsTotal())}</b></div>
    ${couponDisc() ? `<div class="br"><span>Coupon <em class="pill">${esc(cp.title)}</em></span><b>−${fmt(couponDisc())}</b></div>` : ''}
    ${loyaltyDisc() ? `<div class="br"><span>Loyalty discount <em class="pill">${ic('loyalty', 'fill')}${ld.label} (${ld.cost} pts)</em></span><b>−${fmt(loyaltyDisc())}</b></div>` : ''}
    ${voucherDisc() ? `<div class="br"><span>Voucher <em class="pill g">${esc(S.voucher)}</em></span><b>−${fmt(voucherDisc())}</b></div>` : ''}
    ${S.tip ? `<div class="br"><span>Tip</span><b>${fmt(tipAmount())}</b></div>` : ''}
    <div class="br"><span>incl. VAT (${vatRate()}%)</span><b>${fmt(total() - total() / (1 + vatRate() / 100))}</b></div>
    <div class="br tot"><span>To pay ${S.member ? `<em class="pill g">${ic('loyalty', 'fill')}${earnPoints()} pts earned</em>` : ''}</span><b>${fmt(total())}</b></div>
    ${S.gift ? `<div class="br"><span>Gift card ••${String(S.gift).slice(-4)}</span><b class="green">−${fmt(giftUsed())}</b></div><div class="br tot"><span>Left to pay</span><b>${fmt(due())}</b></div>` : ''}
  </section>
  <div class="pad-b"></div>
  <div class="fixed-cta"><button class="btn btn-primary" data-act="continue">Continue to checkout (${fmt(due())})</button></div>`;
}

/* ---- payment ---- */
function payScreen() {
  const opts = due() === 0 ? [['gift', 'card_giftcard', 'Paid by gift card']] : [['card', 'credit_card', 'Pay with card'], ['twint', 'qr_code_2', 'Pay with TWINT'], ['later', 'schedule', 'Pay at the counter']];
  if (due() === 0 && !S.payWith) S.payWith = 'gift';
  return `${simpleBar('Checkout')}<section class="pay page-pad">
    <div class="pay-ic">${ic('shopping_basket', 'fill')}</div>
    <p class="lead">Please choose your preferred payment method to complete your purchase.</p>
    <div class="pms">${opts.map(([k, i, n]) => `<button class="pm ${S.payWith === k ? 'on' : ''}" data-act="paywith" data-arg="${k}">${ic(i, 'pm-ic')}<span><b>${n}</b><small>${fmt(due())}</small></span><span class="radio">${S.payWith === k ? ic('circle', 'fill') : ''}</span></button>`).join('')}</div>
  </section><div class="fixed-cta"><button class="btn btn-primary" data-act="make-payment" ${S.payWith ? '' : 'disabled'}>Make payment</button></div>`;
}

/* ---- done ---- */
function doneScreen() {
  return `<section class="done page-pad">
    <div class="tick-wrap"><svg viewBox="0 0 52 52" class="tick"><circle cx="26" cy="26" r="23"/><path d="M15 27l7 7 15-16"/></svg></div>
    <h2 class="h-page">Order placed <em>successfully!</em></h2>
    <div class="receipt rise"><strong class="ono">${S.orderNo}</strong><small>Order number</small>
      <div class="rr"><span>${ic('schedule')}${S.orderType === 'pre' && S.slot ? 'Pick-up' : 'Preparation time'}</span><b>${S.orderType === 'pre' && S.slot ? esc(S.slot.label) : '10~15 mins'}<small>${S.orderType === 'pre' ? '' : '(approx.)'}</small></b></div>
      <div class="rr"><span>${ic('payments')}${S.payWith === 'later' ? 'To pay at the counter' : 'Paid amount'}</span><b>${fmt(S.paid ?? 0)}</b></div>
      ${S.member ? `<div class="rr"><span>${ic('loyalty')}Points earned</span><b>+${S.earned}</b></div>` : ''}
      <ul class="steps"><li>${ic('download')}Download your order receipt</li><li>${ic('hourglass_top')}We’ll ${S.contact.phone || S.contact.email ? 'notify you' : 'call your number'} when it’s ready</li><li>${ic('receipt')}Show the receipt and enjoy your bowl!</li></ul></div>
    <button class="btn btn-primary" data-act="receipt">${ic('download')}Download receipt</button>
    <button class="btn btn-ghost" data-act="again">Place another order</button>
  </section>`;
}

/* ---------------- sheets ---------------- */
let sheetState = null;
const sheetOpen = () => !!sheetState;
function openSheet(type, data = {}) { sheetState = { type, ...data }; renderSheet(true); document.documentElement.classList.add('locked'); }
function closeSheet(silent) {
  if (!sheetState) return; sheetState = null;
  const root = $('#sheet-root');
  if (silent) root.innerHTML = '';
  else { root.querySelector('.scrim')?.classList.add('out'); root.querySelector('.sheet, .modal')?.classList.add('out'); setTimeout(() => { if (!sheetState) root.innerHTML = ''; }, 260); }
  document.documentElement.classList.remove('locked');
}
const sheetWrap = (inner, cls = '') => `<div class="scrim" data-act="close-sheet"></div><div class="sheet ${cls}" role="dialog" aria-modal="true"><span class="grab"></span>${inner}</div>`;
const sheetFoot = (btns) => `<div class="sheet-foot">${btns}</div>`;
const flag = (c) => `<span class="flag f-${c}"></span>`;
const SHEETS = {
  lang: () => sheetWrap(`<h3 class="sh-t">Language</h3><p class="sh-s">Select your preferred language</p>
    <div class="sh-list">${LANGS.map(([k, n, c]) => `<button class="lang ${S.lang === k ? 'on' : ''}" data-act="pick-lang" data-arg="${k}">${flag(c)}<b>${n}</b>${S.lang === k ? ic('check_circle', 'fill') : ''}</button>`).join('')}</div>
    ${sheetFoot(`<button class="btn btn-primary" data-act="close-sheet">Continue</button>`)}`),

  slot: (d) => { const tab = d.tab || 'take'; const days = nextDays(); const date = d.date || days[tab === 'pre' ? 1 : 0].v; const slots = slotsFor(date);
    return sheetWrap(`<div class="seg2"><button class="${tab === 'take' ? 'on' : ''}" data-act="slot-tab" data-arg="take">Takeaway</button><button class="${tab === 'pre' ? 'on' : ''}" data-act="slot-tab" data-arg="pre">Pre-order</button><i class="ind ${tab}"></i></div>
    ${tab === 'take' ? `<div class="asap">${ic('bolt', 'fill')}<span><b>As soon as possible</b><small>Ready in about 10–15 minutes at ${BRAND.shop}.</small></span></div>` : `
    <label class="field filled"><span>Select date</span><select id="slot-date" data-change="slot-date">${days.slice(1).map((x) => `<option value="${x.v}" ${x.v === date ? 'selected' : ''}>${x.l}</option>`).join('')}</select>${ic('calendar_month', 'f-ic')}</label>
    <label class="field filled"><span>Select time slot</span><select id="slot-time">${slots.map((s) => `<option>${s}</option>`).join('')}</select>${ic('expand_more', 'f-ic')}</label>`}
    ${sheetFoot(`<button class="btn btn-primary" data-act="slot-ok">Continue</button>`)}`); },

  login: (d) => sheetWrap(`<div class="sh-ic">${ic('workspace_premium', 'fill')}</div><h3 class="sh-t">${BRAND.club} login</h3><p class="sh-s">Log in to your ${BRAND.club} account to use your rewards and member discounts.</p>
    <form data-form="login"><label class="field ${S.loginId ? 'filled' : ''}"><span>Member ID / email</span><input id="login-id" type="email" inputmode="email" autocomplete="email" value="${esc(S.loginId)}" placeholder="Member ID or email"></label>
    ${d.err ? `<p class="err-msg">${ic('error')}${esc(d.err)}</p>` : ''}
    ${sheetFoot(`<button class="btn btn-primary" type="submit">Send code</button>`)}</form>`, 'dark'),

  otp: (d) => sheetWrap(`<div class="sh-ic">${ic('sms', 'fill')}</div><h3 class="sh-t">Enter code</h3><p class="sh-s">Enter the six-digit code we sent to ${esc(S.loginId || 'your email')}.</p>
    <form data-form="otp"><div class="otp">${[0, 1, 2, 3, 4, 5].map((i) => `<input inputmode="numeric" autocomplete="${i ? 'off' : 'one-time-code'}" aria-label="Digit ${i + 1}" data-otp="${i}" value="${d.code ? d.code[i] || '' : ''}">`).join('')}</div>
    <div class="otp-meta"><span>Expires in <b id="otp-timer">01:59</b></span><button type="button" class="lnk" data-act="resend">${ic('refresh')}<u>Resend code</u></button></div>
    ${d.err ? `<p class="err-msg">${ic('error')}${esc(d.err)}</p>` : ''}<p class="hint">Prototype: any six digits work.</p>
    ${sheetFoot(`<button class="btn btn-primary" type="submit">Confirm code</button>`)}</form>`, 'dark'),

  logout: () => `<div class="scrim" data-act="close-sheet"></div><div class="modal" role="alertdialog" aria-modal="true">
    <div class="mo-ic">${ic('warning')}</div><h3>Log out</h3><p>Are you sure you want to log out of your ${BRAND.club} account? Your order stays, but rewards and points discounts are removed.</p>
    <div class="mo-btns"><button class="btn btn-ghost" data-act="close-sheet">Cancel</button><button class="btn btn-red" data-act="do-logout">Yes, log out</button></div></div>`,

  profile: () => sheetWrap(`<div class="prof-top">${avatar('lg')}<b>${esc(S.member.name)}</b>
    <div class="prof-bar"><span>${ic('loyalty', 'fill')}<b>${pointsLeft().toLocaleString('de-CH')}</b> pts</span><i></i><button data-act="logout"><u>Log out</u></button></div></div>
    <div class="sh-scroll"><div class="rows">${COUPONS.map(offerRow).join('')}</div>
    <button class="btn btn-ghost wide" data-act="offers">My offers &amp; rewards</button></div>
    ${sheetFoot(`<button class="btn btn-ghost" data-act="close-sheet">Back to menu</button>`)}`, 'tall profile'),

  search: (d) => { const sel = d.sel || S.filters.slice(); return sheetWrap(`<div class="search-empty">${ic('search', 'se-ic')}<small>Search or filter the menu to show results</small></div>
    <form data-form="search"><label class="field search ${S.query ? 'filled' : ''}"><input id="q" type="search" enterkeyhint="search" value="${esc(S.query)}" placeholder="Search, e.g. salmon">${ic('search', 'f-ic')}</label>
    <div class="fchips">${FILTERS.map(([k, n, i]) => `<button type="button" class="fc ${k === 'all' ? (sel.length ? '' : 'on') : sel.includes(k) ? 'on' : ''}" data-act="fpick" data-arg="${k}">${ic(i)}${n}</button>`).join('')}</div>
    ${sheetFoot(`<button class="btn btn-primary" type="submit">Show results</button>`)}</form>`); },

  contains: () => { const it = byId(S.item.id); const al = allergensFor(it);
    return sheetWrap(`<h3 class="sh-t">Contains</h3><div class="sh-list">${al.map((a) => `<div class="al-row"><i>${ic(ALLERGENS[a][0], 'fill')}</i><b>${ALLERGENS[a][1]}</b></div>`).join('')}</div>
    <p class="note"><b>Note:</b> ${al.map((a) => ALLERGENS[a][2]).join(' ')} Ask the crew if you have an allergy.</p>
    ${sheetFoot(`<button class="btn btn-ghost" data-act="close-sheet">Close</button>`)}`); },

  related: (d) => { const sel = d.sel || []; const list = [...MENU_SIDES, ...MENU_DRINKS].map((r) => byId(r.id)).filter((x) => x.id !== d.from); const add = sel.reduce((s, id) => s + byId(id).price, 0);
    return sheetWrap(`<h3 class="sh-t">Related suggestions</h3><p class="sh-s">Goes great with your ${esc(byId(d.from).name)}</p>
    <div class="sh-scroll"><div class="rows">${list.map((it) => { const on = sel.includes(it.id);
      return `<article class="row ${on ? 'picked' : ''}" data-act="rel-pick" data-arg="${it.id}"><div class="row-t"><h3>${esc(it.name)}</h3><p>${esc(it.badge || it.desc)}</p><div class="price">${fmt(it.price)}</div></div>
      <div class="row-p">${pic(it.id)}<span class="plus ${on ? 'has' : ''}">${ic(on ? 'check' : 'add')}</span></div></article>`; }).join('')}</div></div>
    <div class="dock-sum in"><span>${sel.length} item${sel.length === 1 ? '' : 's'}</span><b>${fmt(add)}</b></div>
    ${sheetFoot(`<button class="btn btn-ghost" data-act="close-sheet">No thanks</button><button class="btn btn-primary" data-act="rel-add" ${sel.length ? '' : 'disabled'}>Add to cart</button>`)}`, 'tall'); },

  rewards: () => sheetWrap(`<h3 class="sh-t">All rewards</h3><p class="sh-s">You have ${pointsLeft().toLocaleString('de-CH')} points</p><div class="sh-scroll"><div class="rw-grid">${REWARDS.map(rewardCard).join('')}</div></div>
    ${sheetFoot(`<button class="btn btn-ghost" data-act="close-sheet">Back to my offers</button>`)}`, 'tall'),

  coupons: (d) => { const sel = d.sel !== undefined ? d.sel : S.coupon;
    return sheetWrap(`<h3 class="sh-t">Available discounts</h3><div class="sh-list">${COUPONS.map((c) => `<button class="cp ${sel === c.id ? 'on' : ''}" data-act="cp-pick" data-arg="${c.id}">
      <span class="cp-ic">${ic('confirmation_number', 'fill')}</span><span class="cp-t"><b>${esc(c.title)}</b><small>${esc(c.sub)}</small></span><span class="cp-r">${sel === c.id ? ic('check_circle', 'fill') : '<i></i>'}</span></button>`).join('')}</div>
    ${S.member ? '' : `<p class="hint">Coupons are for ${BRAND.club} members. Log in to use them.</p>`}
    ${sheetFoot(`<button class="btn btn-ghost" data-act="close-sheet">Cancel</button><button class="btn btn-primary" data-act="cp-apply">Apply discount</button>`)}`); },

  gift: (d) => { const bal = GIFT_CARDS[d.no].balance; const pay = Math.min(bal, total());
    return sheetWrap(`<h3 class="sh-t">Gift card</h3><div class="gcard"><small>Available balance</small><strong>${fmt(bal)}</strong><span>•••• •••• •••• ${d.no.slice(-4)}</span><img src="assets/nojunk/logo-white.png" alt=""></div>
    <p class="sh-q">Pay ${pay >= total() ? 'the whole bill of ' : ''}${fmt(pay)} with this gift card?</p><p class="sh-s">After this payment the card balance will be ${fmt(bal - pay)}.</p>
    ${sheetFoot(`<button class="btn btn-ghost" data-act="close-sheet">Close</button><button class="btn btn-primary" data-act="gift-yes" data-arg="${d.no}">Yes, pay (${fmt(pay)})</button>`)}`); },

  tip: () => sheetWrap(`<h3 class="sh-t">Custom tip</h3><p class="sh-s">How much would you like to give the crew?</p>
    <form data-form="tip"><label class="field filled"><span>Amount in CHF</span><input id="tip-amt" type="number" inputmode="decimal" step="0.5" min="0" value="${S.tip && S.tip.chf != null ? S.tip.chf : ''}" placeholder="0.00"></label>
    <div class="fchips">${[1, 2, 3, 5].map((v) => `<button type="button" class="fc" data-act="tip-quick" data-arg="${v}">CHF ${v}</button>`).join('')}</div>
    ${sheetFoot(`<button type="button" class="btn btn-ghost" data-act="tip-none">No tip</button><button class="btn btn-primary" type="submit">Add tip</button>`)}</form>`),

  notify: (d) => sheetWrap(`<h3 class="sh-t">Get notified!</h3><p class="sh-s">Enter your details below. We’ll let you know when your order is ready.</p>
    <form data-form="notify" class="sh-scroll">
      <label class="field filled"><span>Name</span><input name="name" autocomplete="name" required value="${esc(S.contact.name ?? (S.member ? S.member.name : ''))}" placeholder="Your name"></label>
      <label class="field filled"><span>Phone number</span><input name="phone" type="tel" autocomplete="tel" value="${esc(S.contact.phone || '')}" placeholder="078 000 00 00"></label>
      <label class="field filled"><span>Email</span><input name="email" type="email" autocomplete="email" value="${esc(S.contact.email || '')}" placeholder="you@example.com"></label>
      ${S.orderType === 'dine' || !S.orderType ? `<label class="field filled"><span>Table no.</span><input name="table" inputmode="numeric" value="${esc(S.contact.table || '')}" placeholder="e.g. 7"></label>` : ''}
      ${d.err ? `<p class="err-msg">${ic('error')}${esc(d.err)}</p>` : ''}
      <p class="hint">We only use your details for this order, never for marketing.</p>
      ${sheetFoot(`<button class="btn btn-primary" type="submit">Continue</button>`)}</form>`, 'tall'),

  terms: () => sheetWrap(`<h3 class="sh-t">Terms</h3><div class="sh-scroll note">
    <p>Prices are in CHF and include VAT (8.1% to eat in, 2.6% to take away). Orders are prepared at ${BRAND.name}, ${BRAND.shop}, ${BRAND.city}.</p>
    <p>${BRAND.club} points: ${POINTS_PER_CHF} points per franc spent after discounts. Points can be used for rewards and loyalty discounts. One coupon and one voucher per order.</p>
    <p>This is a clickable prototype: no payment is taken and no order is sent.</p></div>
    ${sheetFoot(`<button class="btn btn-ghost" data-act="close-sheet">Close</button>`)}`),
};
function renderSheet(enter) {
  const root = $('#sheet-root');
  if (!sheetState) { root.innerHTML = ''; return; }
  const sc = root.querySelector('.sh-scroll')?.scrollTop;
  root.innerHTML = SHEETS[sheetState.type](sheetState);
  if (!enter) { root.querySelectorAll('.scrim, .sheet, .modal').forEach((e) => e.classList.add('still')); const s = root.querySelector('.sh-scroll'); if (s && sc) s.scrollTop = sc; }
  if (sheetState.type === 'otp' && enter) startOtpTimer();
}
let otpT;
function startOtpTimer() {
  clearInterval(otpT); let s = 119;
  otpT = setInterval(() => { const el = $('#otp-timer'); if (!el) return clearInterval(otpT); s = Math.max(0, s - 1); el.textContent = `0${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; }, 1000);
  setTimeout(() => $('[data-otp="0"]')?.focus(), 350);
}

/* dates & slots for pre-order */
function nextDays() {
  const out = []; const d = new Date();
  for (let i = 0; i < 7; i++) { const x = new Date(d); x.setDate(d.getDate() + i);
    out.push({ v: x.toISOString().slice(0, 10), l: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : x.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) }); }
  return out;
}
function slotsFor(date) {
  const out = []; const today = date === new Date().toISOString().slice(0, 10); const now = new Date();
  for (let m = 10 * 60; m < 20 * 60; m += 30) { if (today && m < now.getHours() * 60 + now.getMinutes() + 30) continue;
    const t = (x) => `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`; out.push(`${t(m)} – ${t(m + 30)}`); }
  return out.length ? out : ['10:00 – 10:30'];
}

/* ---------------- render ---------------- */
function render() {
  const app = $('#app'); const same = lastScreen === S.screen; const y = window.scrollY;
  const tabsX = $('#cat-tabs')?.scrollLeft;
  app.className = 'scr-' + S.screen + (same ? '' : ' enter');
  app.innerHTML = SCREENS[S.screen]();
  if (same) { window.scrollTo(0, y); const t = $('#cat-tabs'); if (t && tabsX) t.scrollLeft = tabsX; }
  lastScreen = S.screen;
  if (!same && S.screen === 'offers') countUp();
  if (S.screen === 'item') syncItemBar();
  if (sheetState) renderSheet(false);
}
function countUp() {
  const el = $('.count'); if (!el) return; const to = +el.dataset.to; const t0 = performance.now();
  const step = (t) => { const p = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))).toLocaleString('de-CH'); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* item page: compact top bar once the photo has scrolled away */
function syncItemBar() {
  const bar = $('#item-bar'); if (!bar) return; const hero = $('.item-hero');
  const show = hero && hero.getBoundingClientRect().bottom < 64;
  bar.classList.toggle('show', show); bar.setAttribute('aria-hidden', show ? 'false' : 'true');
  bar.querySelector('button').tabIndex = show ? 0 : -1;
}
window.addEventListener('scroll', () => { if (S.screen === 'item') syncItemBar(); }, { passive: true });

/* sticky tab highlight while scrolling the menu */
let tabRaf;
window.addEventListener('scroll', () => {
  if (S.screen !== 'menu' || tabRaf) return;
  tabRaf = requestAnimationFrame(() => {
    tabRaf = null; const secs = [...document.querySelectorAll('[data-sec]')]; let cur = secs[0]?.dataset.sec;
    secs.forEach((s) => { if (s.getBoundingClientRect().top < 140) cur = s.dataset.sec; });
    if (cur && cur !== S.activeCat) { S.activeCat = cur; document.querySelectorAll('#cat-tabs button').forEach((b) => { const on = b.dataset.arg === cur; b.classList.toggle('on', on); if (on) b.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' }); }); }
  });
}, { passive: true });
function scrollToSec(id) {
  const el = document.getElementById('sec-' + id); if (!el) return;
  const top = el.getBoundingClientRect().top + window.scrollY - ($('#cat-tabs')?.offsetHeight || 0) - 6;
  window.scrollTo({ top, behavior: 'smooth' }); S.activeCat = id;
}

/* ---------------- actions ---------------- */
function finishLogin() {
  S.member = { ...DEMO_MEMBER }; closeSheet(); toast(`Welcome back, ${S.member.name}!`, 'waving_hand');
  if (S.screen === 'loyalty' || S.screen === 'prestart') go('start'); else render();
}
function placeOrder() {
  S.paid = S.payWith === 'later' ? due() : due(); S.earned = S.member ? earnPoints() : 0;
  S.orderNo = String(4000 + Math.floor(Math.random() * 5999));
  go('placing');
  setTimeout(() => { if (S.screen !== 'placing') return; if (S.member) S.member.points = pointsLeft() + S.earned; go('done'); }, 2200);
}
function resetOrder() { Object.assign(S, { cart: [], coupon: null, loyalty: null, voucher: null, gift: null, tip: null, comment: '', payWith: null, codeInput: '', codeError: '', upsell: [], filters: [], query: '', slot: null, orderType: null }); }

const ACTIONS = {
  back, 'close-sheet': () => closeSheet(),
  place: () => go(S.member ? 'start' : 'loyalty'),
  skip: () => go('start'),
  create: () => toast(`Sign-up for the ${BRAND.club} opens soon`, 'info'),
  login: () => openSheet('login'),
  logout: () => openSheet('logout'),
  'do-logout': () => { S.member = null; S.loyalty = null; S.cart = S.cart.filter((l) => !l.reward && !l.special); S.coupon = null; closeSheet(); toast('You are logged out', 'logout'); if (S.screen === 'offers') go('menu'); else render(); },
  profile: () => openSheet('profile'),
  lang: () => openSheet('lang'),
  'pick-lang': (a) => { S.lang = a; renderSheet(); render(); },
  terms: () => openSheet('terms'),
  search: () => openSheet('search'),
  fpick: (a) => { let sel = sheetState.sel || S.filters.slice(); sel = a === 'all' ? [] : sel.includes(a) ? sel.filter((x) => x !== a) : [...sel, a]; S.query = $('#q')?.value || S.query; sheetState.sel = sel; renderSheet(); },
  'clear-filters': () => { S.filters = []; S.query = ''; render(); },
  otype: (a) => { if (a === 'dine') { S.orderType = 'dine'; S.slot = null; go('cats'); } else openSheet('slot', { tab: a }); },
  'change-type': () => go('start'),
  'slot-tab': (a) => { sheetState.tab = a; sheetState.date = null; renderSheet(); },
  'slot-ok': () => { const tab = sheetState.tab || 'take'; S.orderType = tab;
    if (tab === 'pre') { const d = $('#slot-date'); const day = d.options[d.selectedIndex].text; S.slot = { label: `${day}, ${$('#slot-time').value.split(' – ')[0]}` }; } else S.slot = null;
    go('cats'); },
  cat: (a) => { if (a === 'offers') return go('offers'); S.activeCat = a; go('menu'); setTimeout(() => scrollToSec(a), 30); },
  tab: (a) => scrollToSec(a),
  offers: () => go('offers'),
  item: (a) => openItem(a),
  quick: (a) => quickAdd(a),
  contains: () => openSheet('contains'),
  pick: (a) => { const [gid, oid] = a.split('|'); const st = S.item; const g = groupsFor(byId(st.id)).find((x) => x.id === gid);
    if (g.radio) st.picks[gid] = [oid]; else { const cur = st.picks[gid] || []; st.picks[gid] = cur.includes(oid) ? cur.filter((x) => x !== oid) : g.max === 1 ? [oid] : [...cur, oid]; }
    render(); },
  iq: (a) => { S.item.qty = Math.max(1, S.item.qty + +a); render(); },
  'add-item': () => { const st = S.item; const it = byId(st.id); if (missingGroup(st)) return; const line = { id: st.id, base: st.base, picks: st.picks, qty: st.qty, unit: unitFor(st), desc: describe(st) };
    if (st.editKey) { const l = S.cart.find((x) => x.key === st.editKey); Object.assign(l, line); toast('Item updated'); go('checkout'); return; }
    addLine(line); const from = st.from === 'item' ? 'menu' : st.from; go(from === 'checkout' ? 'checkout' : (from || 'menu')); bump(); toast(`${it.name} added`);
    if (isBowl(it)) setTimeout(() => openSheet('related', { from: st.id, sel: [] }), 350); },
  'rel-pick': (a) => { const s = sheetState.sel; sheetState.sel = s.includes(a) ? s.filter((x) => x !== a) : [...s, a]; renderSheet(); },
  'rel-add': () => { sheetState.sel.forEach((id) => addLine({ id, qty: 1, unit: byId(id).price, desc: '' })); const n = sheetState.sel.length; closeSheet(); render(); bump(); toast(`${n} item${n > 1 ? 's' : ''} added`); },
  'to-checkout': () => { S.upsell = []; const left = POPULAR.filter((id) => !S.cart.some((l) => l.id === id)); go(left.length ? 'popular' : 'checkout'); },
  upsell: (a) => { S.upsell = S.upsell.includes(a) ? S.upsell.filter((x) => x !== a) : [...S.upsell, a]; render(); },
  'upsell-add': () => { S.upsell.forEach((id) => addLine({ id, qty: 1, unit: byId(id).price, desc: '' })); S.upsell = []; go('checkout', { hash: true }); },
  'skip-upsell': () => { S.upsell = []; go('checkout'); },
  'to-menu': () => go('menu'),
  edit: (a) => { const l = S.cart.find((x) => x.key === a); openItem(l.id, 'checkout', a); },
  lq: (a) => { const [k, d] = a.split('|'); const l = S.cart.find((x) => x.key === k); l.qty += +d;
    if (l.qty <= 0) { const el = document.querySelector(`.line[data-key="${k}"]`); S.cart = S.cart.filter((x) => x !== l); if (S.gift && giftUsed() <= 0) S.gift = null;
      if (el) { el.classList.add('out'); setTimeout(render, 240); return; } }
    render(); },
  coupons: () => openSheet('coupons'),
  'cp-pick': (a) => { sheetState.sel = sheetState.sel === a || (sheetState.sel === undefined && S.coupon === a) ? null : a; renderSheet(); },
  'cp-apply': () => { if (!S.member && sheetState.sel) { closeSheet(); openSheet('login'); return; } const sel = sheetState.sel !== undefined ? sheetState.sel : S.coupon; S.coupon = sel; closeSheet(); render(); toast(sel ? 'Coupon applied' : 'Coupon removed', sel ? 'check_circle' : 'info'); },
  'coupon-toggle': (a) => { if (!S.member) return openSheet('login'); S.coupon = S.coupon === a ? null : a; renderSheet(); render(); toast(S.coupon ? `${COUPONS.find((c) => c.id === a).title} claimed · one coupon per order` : 'Coupon removed', S.coupon ? 'redeem' : 'info'); },
  redeem: (a) => { const r = REWARDS.find((x) => x.item === a); if (pointsLeft() < r.pts) return; addLine({ id: a, qty: 1, unit: 0, desc: '', reward: true, pts: r.pts }); renderSheet(); render(); bump(); toast(`${byId(a).name} added as a reward`, 'bolt'); },
  'all-rewards': () => openSheet('rewards'),
  'offer-add': (a) => { const o = OFFERED_ITEMS.find((x) => x.id === a); const has = S.cart.find((l) => l.offer === a);
    if (has) S.cart = S.cart.filter((l) => l !== has); else addLine({ id: o.item, qty: 1, unit: o.price, desc: 'Special offer', special: true, offer: a, pts: o.pts });
    render(); if (!has) { bump(); toast(`${byId(o.item).name} added at ${fmt(o.price)}`, 'sell'); } },
  tip: (a) => { S.tip = S.tip && S.tip.pct === +a ? null : { pct: +a }; render(); },
  'tip-custom': () => openSheet('tip'),
  'tip-quick': (a) => { $('#tip-amt').value = a; },
  'tip-none': () => { S.tip = null; closeSheet(); render(); },
  'rm-voucher': () => { S.voucher = null; render(); },
  'rm-gift': () => { S.gift = null; render(); },
  'gift-yes': (a) => { S.gift = a; S.codeInput = ''; S.codeError = ''; closeSheet(); render(); toast(`${fmt(giftUsed())} paid with gift card`, 'card_giftcard'); },
  loy: (a) => { S.loyalty = S.loyalty === a ? null : a; render(); },
  continue: () => { S.comment = $('#comment')?.value || S.comment; openSheet('notify'); },
  paywith: (a) => { S.payWith = a; render(); },
  'make-payment': () => placeOrder(),
  receipt: () => toast('Receipt saved to your downloads', 'download'),
  again: () => { resetOrder(); go('start'); },
  home: () => { resetOrder(); go('prestart'); },
  resend: () => { toast('A new code is on its way', 'sms'); startOtpTimer(); },
};

document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]'); if (!el || el.disabled) return;
  if (el.tagName === 'A') return;
  e.preventDefault(); e.stopPropagation();
  const fn = ACTIONS[el.dataset.act]; if (fn) fn(el.dataset.arg, el);
});
document.addEventListener('pointerdown', (e) => { const b = e.target.closest('.btn, .ch, .plus, .cat-tile, .pick, .tip, .lp, .pm, .fc'); if (b) b.classList.add('press'); });
['pointerup', 'pointercancel', 'pointerleave'].forEach((t) => document.addEventListener(t, () => document.querySelectorAll('.press').forEach((b) => b.classList.remove('press')), true));

document.addEventListener('input', (e) => {
  if (e.target.id === 'code') { S.codeInput = e.target.value; S.codeError = ''; const b = $('.btn-apply'); if (b) b.disabled = !S.codeInput; e.target.closest('.field').classList.remove('err'); $('.err-msg')?.remove(); }
  if (e.target.id === 'comment') S.comment = e.target.value;
  if (e.target.id === 'login-id') S.loginId = e.target.value;
  if (e.target.dataset.otp != null) { const v = e.target.value.replace(/\D/g, ''); const boxes = [...document.querySelectorAll('[data-otp]')]; const i = +e.target.dataset.otp;
    if (v.length > 1) { [...v].slice(0, 6 - i).forEach((d, n) => { boxes[i + n].value = d; }); boxes[Math.min(5, i + v.length)].focus(); } else { e.target.value = v; if (v) boxes[i + 1]?.focus(); } }
});
document.addEventListener('keydown', (e) => {
  if (e.target.dataset?.otp == null) return; const i = +e.target.dataset.otp; const box = (n) => document.querySelector(`[data-otp="${n}"]`);
  if (/^\d$/.test(e.key)) { e.preventDefault(); e.target.value = e.key; (box(i + 1) || e.target).focus(); }
  else if (e.key === 'Backspace' && !e.target.value) { e.preventDefault(); const p = box(i - 1); if (p) { p.value = ''; p.focus(); } }
});
document.addEventListener('change', (e) => { if (e.target.dataset.change === 'slot-date') { sheetState.date = e.target.value; renderSheet(); } });
document.addEventListener('paste', (e) => { if (e.target.dataset?.otp == null) return; const t = (e.clipboardData.getData('text') || '').replace(/\D/g, '').slice(0, 6); if (!t) return; e.preventDefault(); document.querySelectorAll('[data-otp]').forEach((i, n) => { i.value = t[n] || ''; }); });

document.addEventListener('submit', (e) => {
  const f = e.target.dataset.form; if (!f) return; e.preventDefault();
  if (f === 'code') {
    const raw = S.codeInput.trim(); const code = raw.toUpperCase(); const digits = raw.replace(/\s/g, '');
    if (PROMO_CODES[code]) { if (S.voucher) { S.codeError = 'One voucher per order. Remove the current one first.'; } else { S.voucher = code; S.codeInput = ''; S.codeError = ''; toast(`${code} applied · ${PROMO_CODES[code].label}`, 'sell'); } render(); return; }
    if (GIFT_CARDS[digits]) { if (S.gift) S.codeError = 'One gift card per order.'; else if (!GIFT_CARDS[digits].balance) S.codeError = 'This gift card has no balance left.'; else { openSheet('gift', { no: digits }); return; } render(); return; }
    S.codeError = 'This code isn’t valid, has expired or was already used.'; render(); return;
  }
  if (f === 'login') { const v = ($('#login-id').value || '').trim(); S.loginId = v; if (!v) { sheetState.err = 'Enter your member ID or email.'; renderSheet(); return; } openSheet('otp'); return; }
  if (f === 'otp') { const code = [...document.querySelectorAll('[data-otp]')].map((i) => i.value).join(''); if (code.length < 6) { sheetState.err = 'Enter all six digits.'; sheetState.code = code; renderSheet(); return; } clearInterval(otpT); finishLogin(); return; }
  if (f === 'search') { S.query = $('#q').value.trim(); S.filters = sheetState.sel || S.filters; closeSheet(); if (S.screen !== 'menu') go('menu'); else { render(); window.scrollTo({ top: 0, behavior: 'smooth' }); } return; }
  if (f === 'tip') { const v = parseFloat($('#tip-amt').value); S.tip = v > 0 ? { chf: cents(v) } : null; closeSheet(); render(); return; }
  if (f === 'notify') { const fd = new FormData(e.target); const c = Object.fromEntries(fd.entries());
    if (!c.name.trim()) { sheetState.err = 'Please enter your name.'; renderSheet(); return; }
    if (!c.phone.trim() && !c.email.trim()) { S.contact = c; sheetState.err = 'Add a phone number or an email so we can reach you.'; renderSheet(); return; }
    S.contact = c; closeSheet(true); S.payWith = null; go('pay'); }
});

/* ---------------- boot & deep links ---------------- */
function demo(kind) {
  S.orderType = S.orderType || 'dine';
  if (kind !== 'guest') S.member = { ...DEMO_MEMBER };
  if (!S.cart.length) {
    const st = { id: 'chipotle-chicken', picks: { size: ['l'], leave: ['Pickled Onions'], roll: ['roll'] }, qty: 1 };
    addLine({ ...st, base: null, unit: unitFor(st), desc: describe(st) });
    addLine({ id: 'wild-berry', qty: 1, unit: 12.90, desc: '' });
    addLine({ id: 'urban-kombucha', qty: 2, unit: 5.50, desc: '' });
  }
}
function boot() {
  const h = new URLSearchParams(location.hash.slice(1).replace(/^([a-z]+)(&|$)/, 's=$1$2'));
  const s = h.get('s');
  if (h.get('demo')) demo(h.get('demo') === 'guest' ? 'guest' : 'member');
  if (s && SCREENS[s] && s !== 'splash') {
    if (s === 'item') { const id = byId(h.get('item')) ? h.get('item') : 'chipotle-chicken'; S.item = { id, base: null, picks: defaultPicks(byId(id)), qty: 1, from: 'menu' }; }
    if (s === 'done') { S.orderNo = '5125'; S.paid = total(); S.earned = earnPoints(); S.payWith = 'card'; }
    S.screen = s; history.replaceState({ screen: s }, '', location.hash); render();
    if (h.get('sheet')) openSheet(h.get('sheet'), h.get('sheet') === 'related' ? { from: S.item ? S.item.id : 'chipotle-chicken', sel: [] } : h.get('sheet') === 'gift' ? { no: '5000100020007781' } : {});
    return;
  }
  S.screen = 'splash'; render();
  setTimeout(() => { history.replaceState({ screen: 'prestart' }, '', '#prestart'); S.screen = 'prestart'; render(); }, 1900);
}
/* On a wide screen (desktop preview) show the app in a 402 × 874 phone frame on black.
   The frame loads this same page with ?embed=1, so the app inside behaves exactly as on a phone. */
function framePreview() {
  const embedded = new URLSearchParams(location.search).has('embed') || window.self !== window.top;
  if (embedded || !matchMedia('(min-width: 500px)').matches) return false;
  document.documentElement.className = 'framed';
  document.body.innerHTML = `<iframe id="phone" title="${BRAND.name} web app" src="${location.pathname}?embed=1${location.hash}" width="402" height="874"></iframe>`;
  const phone = document.getElementById('phone');
  const fit = () => { phone.style.transform = `translate(-50%, -50%) scale(${Math.min(1, (innerHeight - 40) / 874, (innerWidth - 40) / 402)})`; };
  fit(); addEventListener('resize', fit);
  return true;
}
if (!framePreview()) boot();
