/* OAKBERRY Zurich kiosk – menu data.
   Bowl, smoothie, bar and drink names, toppings, logo, colours, photos and product art: oakberry.com (December 2026).
   CHF prices, sizes in ml, signature recipes and protein shakes: the Zurich shop's own menu (St. Annagasse 18) on Uber Eats.
   Prototype values: OAKBAR and OAKOMBUCHA prices, topping surcharges (oakberry.com lists them in USD), the OAK Combo,
   the club, rewards, offers, coupons, voucher codes and gift cards. */

/* Picture key: [file in assets/oak, tile colour]. The site has one drawing per cup size, so signature items share
   the 500 ml cup and get their own tile colour. */
const PICS = {
  'bowl-classic': ['bowl-classic', '#ffba31'], 'bowl-works': ['bowl-works', '#cfaee6'], 'bowl-oak': ['bowl-oak', '#86cdd6'],
  'sig-original': ['bowl-works', '#ffcf99'], 'sig-fruity': ['bowl-works', '#ff9f9a'], 'sig-hazelnut': ['bowl-works', '#e3b98f'],
  'sig-crunchy': ['bowl-works', '#ffd36b'], 'sig-pistachio': ['bowl-works', '#bcd98f'], 'sig-founders': ['bowl-works', '#9fd4e6'],
  'smoothie-classic': ['smoothie-classic', '#ffba31'], 'smoothie-works': ['smoothie-works', '#ff9f9a'], 'smoothie-oak': ['smoothie-oak', '#86cdd6'],
  'verry-berry': ['smoothie-works', '#f7a8c0'], 'super-glow': ['smoothie-works', '#ffd9b0'], 'purple-fuel': ['smoothie-works', '#cfaee6'],
  'shake-peanut': ['smoothie-works', '#f0bd7c'], 'shake-pistachio': ['smoothie-works', '#bcd98f'], 'shake-mango': ['smoothie-works', '#ffc64d'], 'shake-hazelnut': ['smoothie-works', '#dcb28c'],
  'oakbar-coconut': ['oakbar-coconut', '#cfaee6'], 'oakbar-peanut': ['oakbar-peanut', '#ffe0a0'], 'oakbar-banana': ['oakbar-banana', '#86cdd6'],
  'oakombucha': ['oakombucha', '#ff9f9a'],
};
const IMG = (n) => (PICS[n] ? `assets/oak/${PICS[n][0]}.webp` : `assets/img/${n}.jpg`);

const CATEGORIES = [
  { id: 'popular',   label: 'Popular',             icon: 'favorite',       title: 'Crowd favourites', sub: 'Bowls, smoothies and shakes to start with.' },
  { id: 'bowls',     label: 'Açaí bowls',          icon: 'icecream',       title: 'Açaí bowls', sub: 'Our hero product, with unlimited toppings. Find your combination!' },
  { id: 'signature', label: 'Signature bowls',     icon: 'star',           title: 'Signature bowls', sub: 'Ready-made combinations. 500 ml.' },
  { id: 'smoothies', label: 'Açaí smoothies',      icon: 'local_drink',    title: 'Açaí smoothies', sub: 'A refreshing way to drink your OAKBERRY. Pick up to 3 toppings.' },
  { id: 'sigsmooth', label: 'Signature smoothies', icon: 'blender',        title: 'Signature smoothies', sub: 'Blended to our recipes. 500 ml.' },
  { id: 'shakes',    label: 'Protein shakes',      icon: 'fitness_center', title: 'Protein shakes', sub: 'Up to 52 g of protein. 500 ml.' },
  { id: 'snacks',    label: 'Snacks',              icon: 'cookie',         title: 'Snacks', sub: 'Our type of protein bar, with a touch of our açaí.' },
  { id: 'drinks',    label: 'Drinks',              icon: 'water_bottle',   title: 'Drinks', sub: 'Ready to drink and refreshing.' },
];

/* Items of these types open the customise stepper (toppings or leave out → related items → review). */
const CUSTOM_TYPES = ['bowl', 'signature', 'smoothie'];
const MAX_TOPPINGS = { smoothie: 3 };   // açaí bowls: unlimited

const V = ['Vegan base', 'Organic açaí'];   // the site calls the açaí vegan, not every topping
const ITEMS = [
  // Açaí bowls: choose the size, then the toppings
  { id: 'bowl-classic', cat: ['bowls', 'popular'], type: 'bowl', name: 'Classic Bowl', price: 14.90, img: 'bowl-classic', desc: '350 ml of our organic açaí with unlimited toppings.', tags: V, badge: '350 ml' },
  { id: 'bowl-works',   cat: ['bowls', 'popular'], type: 'bowl', name: 'Works Bowl', price: 18.90, img: 'bowl-works', desc: '500 ml of our organic açaí with unlimited toppings.', tags: V, badge: '500 ml' },
  { id: 'bowl-oak',     cat: ['bowls'], type: 'bowl', name: 'The Oak Bowl', price: 21.90, img: 'bowl-oak', desc: '650 ml of our organic açaí with unlimited toppings.', tags: V, badge: '650 ml' },

  // Signature bowls (500 ml)
  { id: 'sig-original', cat: ['signature', 'popular'], type: 'signature', name: 'Original', price: 17.90, img: 'sig-original', desc: 'OAKBERRY açaí, granola, peanut butter and banana.', ing: ['Granola', 'Peanut butter', 'Banana'], tags: V },
  { id: 'sig-fruity',   cat: ['signature', 'popular'], type: 'signature', name: 'Fruity', price: 17.90, img: 'sig-fruity', desc: 'OAKBERRY açaí, double granola, banana, strawberry and blueberry.', ing: ['Granola', 'Banana', 'Strawberry', 'Blueberry'], tags: V },
  { id: 'sig-hazelnut', cat: ['signature', 'popular'], type: 'signature', name: 'Hazelnut', price: 18.90, img: 'sig-hazelnut', desc: 'OAKBERRY açaí, granola, strawberry, hazelnut cream and banana.', ing: ['Granola', 'Strawberry', 'Hazelnut cream', 'Banana'], tags: ['Organic açaí'], badge: 'New' },
  { id: 'sig-crunchy',  cat: ['signature'], type: 'signature', name: 'Crunchy', price: 19.90, img: 'sig-crunchy', desc: 'OAKBERRY açaí, granola, blueberries, strawberry, chia pudding and cacao nibs.', ing: ['Granola', 'Blueberries', 'Strawberry', 'Chia pudding', 'Cacao nibs'], tags: V },
  { id: 'sig-pistachio', cat: ['signature'], type: 'signature', name: 'Pistachio', price: 18.90, img: 'sig-pistachio', desc: 'OAKBERRY açaí, chia pudding, strawberry, pistachio cream and granola.', ing: ['Chia pudding', 'Strawberry', 'Pistachio cream', 'Granola'], tags: ['Organic açaí'], badge: 'New' },
  { id: 'sig-founders', cat: ['signature'], type: 'signature', name: 'Founders Bowl', price: 23.90, img: 'sig-founders', desc: 'Double whey protein, paçoca, peanut butter, blueberries and açaí. 65 g of protein.', ing: ['Whey protein', 'Paçoca', 'Peanut butter', 'Blueberries'], tags: ['Protein', 'Organic açaí'], badge: '65 g protein' },

  // Açaí smoothies: up to 3 toppings
  { id: 'smoothie-classic', cat: ['smoothies'], type: 'smoothie', name: 'Classic Smoothie', price: 12.90, img: 'smoothie-classic', desc: '350 ml of açaí smoothie with up to 3 toppings.', tags: V, badge: '350 ml' },
  { id: 'smoothie-works',   cat: ['smoothies'], type: 'smoothie', name: 'Works Smoothie', price: 15.90, img: 'smoothie-works', desc: '500 ml of açaí smoothie with up to 3 toppings.', tags: V, badge: '500 ml' },
  { id: 'smoothie-oak',     cat: ['smoothies'], type: 'smoothie', name: 'The Oak Smoothie', price: 17.90, img: 'smoothie-oak', desc: '650 ml of açaí smoothie with up to 3 toppings.', tags: V, badge: '650 ml' },

  // Signature smoothies (500 ml)
  { id: 'verry-berry', cat: ['sigsmooth'], type: 'drink', name: 'Verry Berry', price: 17.90, img: 'verry-berry', desc: 'OAKBERRY açaí, berry mix and coconut water.', tags: V },
  { id: 'super-glow',  cat: ['sigsmooth', 'popular'], type: 'drink', name: 'Super Glow', price: 17.90, img: 'super-glow', desc: 'OAKBERRY açaí, strawberry, collagen and coconut milk.', tags: ['Organic açaí'] },
  { id: 'purple-fuel', cat: ['sigsmooth'], type: 'drink', name: 'Purple Fuel', price: 15.90, img: 'purple-fuel', desc: 'OAKBERRY açaí and water.', tags: V },

  // Protein shakes (500 ml)
  { id: 'shake-peanut',    cat: ['shakes'], type: 'drink', name: 'Peanut Butter Shake', price: 13.90, img: 'shake-peanut', desc: 'Paçoca, peanut butter and almond milk. 52 g of protein.', tags: ['Protein'], badge: '52 g protein' },
  { id: 'shake-pistachio', cat: ['shakes'], type: 'drink', name: 'Pistachio Shake', price: 13.90, img: 'shake-pistachio', desc: 'Whey protein, pistachio cream and almond milk. 36 g of protein.', tags: ['Protein'], badge: '36 g protein' },
  { id: 'shake-mango',     cat: ['shakes'], type: 'drink', name: 'Mango Kiwi Shake', price: 13.90, img: 'shake-mango', desc: 'Whey protein, kiwi, mango purée and almond milk. 35 g of protein.', tags: ['Protein'], badge: '35 g protein' },
  { id: 'shake-hazelnut',  cat: ['shakes', 'popular'], type: 'drink', name: 'Hazelnut Choco Shake', price: 13.90, img: 'shake-hazelnut', desc: 'Whey protein, hazelnut cream and almond milk. 38 g of protein.', tags: ['Protein'], badge: '38 g protein' },

  // Snacks
  { id: 'oakbar-coconut', cat: ['snacks', 'popular'], type: 'snack', name: 'OAKBAR Açaí Coconut', price: 4.90, img: 'oakbar-coconut', desc: 'Protein bar with açaí and coconut. 50 g. Contains peanuts, milk and soy.', tags: ['Protein'] },
  { id: 'oakbar-peanut',  cat: ['snacks'], type: 'snack', name: 'OAKBAR Açaí Peanut Butter', price: 4.90, img: 'oakbar-peanut', desc: 'Protein bar with açaí and peanut butter. 50 g. Contains peanuts, milk and soy.', tags: ['Protein'] },
  { id: 'oakbar-banana',  cat: ['snacks'], type: 'snack', name: 'OAKBAR Açaí Banana', price: 4.90, img: 'oakbar-banana', desc: 'Protein bar with açaí and banana. 50 g. Contains peanuts, tree nuts, oats, milk and soy.', tags: ['Protein'] },
  { id: 'pacoak',         cat: ['snacks'], type: 'snack', name: 'Paç.Oak', price: 2.00, icon: 'grain', color: '#ffe0a0', desc: 'Dried peanut and açaí powder. Sugar-free.' },

  // Drinks
  { id: 'oakombucha', cat: ['drinks', 'popular'], type: 'drink', name: 'OAKOMBUCHA', price: 5.90, img: 'oakombucha', desc: 'Organic açaí and passion fruit kombucha. 473 ml can.' },
  { id: 'water',      cat: ['drinks'], type: 'drink', name: 'Water', price: 4.50, icon: 'water_drop', color: '#c4e6ee', desc: 'Chilled bottle.' },
];

/* Toppings for açaí bowls and smoothies (oakberry.com). Price 0 = included. */
const TOP = ['bowl', 'smoothie'];
const EXTRAS = [
  ['Crunchy', 'grain', [['granola', 'Granola'], ['granola-gf', 'Granola (gluten-free)'], ['coconut', 'Coconut'], ['cacao', 'Cacao nibs']]],
  ['Creamy', 'water_drop', [['pb', 'Peanut butter'], ['ab', 'Almond butter', 1.50], ['chia-pudding', 'Chia pudding'], ['honey', 'Honey'], ['drymilk', 'Dry milk'], ['whey', 'Whey protein', 3.00], ['vegan-protein', 'Vegan protein', 3.00], ['collagen', 'Collagen']]],
  ['Fruits', 'nutrition', [['banana', 'Banana'], ['strawberry', 'Strawberry'], ['blueberry', 'Blueberry'], ['goji', 'Goji berry']]],
  ['Nuts & seeds', 'spa', [['peanuts', 'Peanuts'], ['cashews', 'Cashews'], ['almonds', 'Almonds'], ['pb-crumbs', 'PB crumbs', 1.50], ['chia', 'Chia seeds']]],
].flatMap(([group, icon, list]) => list.map(([id, name, price = 0]) => ({ id, name, price, icon, group, for: TOP })));

/* "OAK Combo": an OAKBAR and a drink added to any bowl or smoothie (prototype price). */
const MENU_PRICE = 8.90;
const MENU_COFFEE = 0;
const MENU_SIDES = [
  { id: 'oakbar-coconut', name: 'Açaí Coconut',       price: 0, img: 'oakbar-coconut' },
  { id: 'oakbar-peanut',  name: 'Açaí Peanut Butter', price: 0, img: 'oakbar-peanut' },
  { id: 'oakbar-banana',  name: 'Açaí Banana',        price: 0, img: 'oakbar-banana' },
];
const MENU_DRINKS = [
  { id: 'oakombucha', name: 'OAKOMBUCHA', price: 0, img: 'oakombucha' },
  { id: 'water',      name: 'Water',      price: 0, icon: 'water_drop', color: '#c4e6ee' },
];

/* Suggestions: menu banner, "You may also like" in the cart and the checkout sheet */
const FEATURED = 'bowl-oak';
const LIKES = ['oakbar-coconut', 'oakombucha', 'shake-hazelnut', 'oakbar-banana', 'super-glow'];
const POPULAR = ['sig-original', 'sig-hazelnut', 'sig-fruity', 'super-glow', 'shake-hazelnut', 'oakombucha', 'oakbar-coconut', 'oakbar-banana'];

const REWARDS = [
  { pts: 300,  item: 'oakbar-coconut',   label: 'OAKBAR' },
  { pts: 500,  item: 'oakombucha',       label: 'OAKOMBUCHA' },
  { pts: 800,  item: 'smoothie-classic', label: 'Classic Smoothie' },
  { pts: 1000, item: 'shake-mango',      label: 'Protein Shake' },
  { pts: 1500, item: 'sig-original',     label: 'Original Bowl' },
  { pts: 2100, item: 'sig-founders',     label: 'Founders Bowl', hero: true },
];

/* Offered items in My Offers: a reduced price plus some points, once per order (prototype values). */
const OFFERED_ITEMS = [
  { id: 'o-crunchy', item: 'sig-crunchy', pts: 200, price: 15.90 },
  { id: 'o-glow',    item: 'super-glow',  pts: 150, price: 13.90 },
];

const DEMO_MEMBER = { name: 'Lena', points: 1240, code: '4821', photo: 'member-photo' };   // member portrait supplied for the prototype
const POINTS_PER_CHF = 10;

/* Packaged items that can be scanned at the kiosk (barcode / item number). */
const SCAN_ITEMS = [
  { id: 'scan-coconut',   code: '1001', name: 'OAKBAR Açaí Coconut',       sub: 'Protein bar · 50 g',  price: 4.90, img: 'oakbar-coconut' },
  { id: 'scan-kombucha',  code: '1002', name: 'OAKOMBUCHA',                sub: 'Kombucha · can',      price: 5.90, img: 'oakombucha', drink: true },
  { id: 'scan-banana',    code: '1003', name: 'OAKBAR Açaí Banana',        sub: 'Protein bar · 50 g',  price: 4.90, img: 'oakbar-banana' },
  { id: 'scan-peanut',    code: '1004', name: 'OAKBAR Açaí Peanut Butter', sub: 'Protein bar · 50 g',  price: 4.90, img: 'oakbar-peanut' },
  { id: 'scan-water',     code: '1005', name: 'Water',                     sub: 'Water · bottle',     price: 4.50, icon: 'water_drop', color: '#c4e6ee', drink: true },
];

/* Loyalty discounts redeemable in the cart (cost in points). */
const LOYALTY_DISCOUNTS = [
  { id: 'l5',  label: '5%',     sub: 'Discount', pct: 5,  cost: 100 },
  { id: 'l10', label: '10%',    sub: 'Discount', pct: 10, cost: 200 },
  { id: 'l15', label: '15%',    sub: 'Discount', pct: 15, cost: 300 },
  { id: 'l20', label: '20%',    sub: 'Discount', pct: 20, cost: 400 },
  { id: 'lhh', label: '10%',    sub: '14:00 – 17:00', pct: 10, cost: 100, icon: 'schedule' },
  { id: 'l20c', label: 'CHF 20', sub: 'Cash discount', chf: 20, cost: 1000 },
];

/* Discount coupons / vouchers (claimable in My Offers, applied in the cart). */
const COUPONS = [
  { id: 'c-treat',  title: 'Free OAKBAR', sub: 'With any bowl', code: 'OAK***556', exp: '31 Jan 2027', chf: 4.90, needs: 'bowl' },
  { id: 'c-bowl',   title: '20% off',     sub: 'On all bowls',  code: 'OAB***201', exp: '31 Jan 2027', pct: 20, scope: 'bowl' },
  { id: 'c-drinks', title: '30% off',     sub: 'On smoothies, shakes & drinks', code: 'OAD***543', exp: '28 Feb 2027', pct: 30, scope: 'drink' },
];

/* Promo codes accepted by the prototype. */
const PROMO_CODES = {
  OAK10: { label: '10% off', pct: 10 },
  ACAI5: { label: 'CHF 5 off', chf: 5 },
};

/* Gift cards accepted by the prototype (number: balance in CHF). One small, one that covers a whole order, one empty. */
const GIFT_CARDS = {
  5000100020007781: { balance: 20 },
  5000100020003004: { balance: 150 },
  5000100020000000: { balance: 0 },
};
