/* NO JUNK Zürich web app – menu data (from the kiosk-elegant prototype; the OAKBERRY kiosk keeps data.js).
   Names, ingredients, CHF prices, sizes, options, calories, protein, sugar and allergens come from
   webshop.ordermonkey.com/no-junk (English texts, December 2026); brand texts, the film and the bowl
   photos come from nojunk.ch. Photos live in assets/nojunk.
   The club, rewards, coupons and promo codes are prototype values. */

const IMG = (n) => (n === 'member-photo' ? 'assets/img/member-photo.jpg' : `assets/nojunk/${n}.jpg`);

const CATEGORIES = [
  { id: 'popular',   label: 'Popular',         icon: 'favorite',     title: 'Simply good food', sub: 'Fresh from the farm to your bowl. Chef-created. Local ingredients.' },
  { id: 'signature', label: 'Signature bowls', icon: 'ramen_dining', title: 'Signature bowls', sub: 'Created by Silvio Germann, with fresh, seasonal ingredients.' },
  { id: 'own',       label: 'Create your own', icon: 'tune',         title: 'Create your own bowl', sub: 'Combine your favourite ingredients to suit your own taste.' },
  { id: 'soups',     label: 'Soups',           icon: 'soup_kitchen', title: 'Soups', sub: 'Homemade, with a topping or a protein if you like.' },
  { id: 'smoothies', label: 'Smoothies',       icon: 'blender',      title: 'Smoothies', sub: '400 ml. 100% organic fruit, no additives.' },
  { id: 'drinks',    label: 'Drinks',          icon: 'local_drink',  title: 'Drinks', sub: 'Local water, kombucha, mate and more.' },
];

/* Items of these types open the customise stepper (size → extras → leave out → related items). */
const CUSTOM_TYPES = ['hearty'];

const SIZES = { title: 'Choose your bowl size', sub: 'Every bowl is freshly made to order.', opts: [
  { id: 'm', name: 'Medium', sub: 'The classic size', price: 0,    icon: 'rice_bowl' },
  { id: 'l', name: 'Large',  sub: 'For a big appetite', price: 2.00, icon: 'rice_bowl' } ] };

const dots = (s) => s.split(' · ');
const signature = (id, name, price, ingredients, more) => ({ id, name, price, cat: ['signature', 'popular'], type: 'hearty', img: id, bases: SIZES, desc: ingredients, ing: dots(ingredients), ...more });

/* Shared option groups. min 0 = optional; max = how many can be picked. */
const O = (id, name, price, img) => ({ id, name, price, img: img || `i-${id}` });
const ROLL = { key: 'roll', title: 'Fancy a bread roll with that?', min: 0, max: 1, opts: [O('roll', 'Seeded Bread Roll', 1.95)] };
const FINISH = [
  O('chili-crunch', 'Chili-Peanut-Crunch', .5), O('nut-crunch', 'Nut-Seed-Crunch', .5), O('pomegranate', 'Pomegranate Seeds', .5),
  O('sprouts', 'Mixed Sprouts', .5), O('onions', 'Pickled Onions', .5), O('chickpea', 'Chickpea Crunch', .5),
  O('parmesan', 'Parmesan Shavings', .5), O('feta', 'Feta Crumbles', .5), O('knolle', 'Shaved Bälpner Knolle', .5) ];
const OWN_GROUPS = [
  { key: 'base', title: 'Choose your base', min: 1, max: 2, opts: [
    O('jasmine-rice', 'Jasmine Rice', 0), O('quinoa', 'Colourful Quinoa', 0), O('lentils', 'Beluga Lentils', 0), O('garden-salad', 'Garden Salad', 0), O('iceberg', 'Iceberg Lettuce', 0) ] },
  { key: 'protein', title: 'Choose your protein', min: 0, max: 4, opts: [
    O('beef', 'Swiss Beef Strips', 9.9), O('chicken', 'Swiss Chicken Breast Fillet', 5.5), O('salmon', 'Nordic Salmon', 6),
    O('planted', 'Planted Chicken', 4.5), O('tofu', 'Marinated Swiss Tofu', 4), O('burrata', 'Burrata', 4) ] },
  { key: 'toppings', title: 'Choose your toppings', min: 0, max: 8, opts: [
    O('tomatoes', 'Cherry Tomatoes', 1.5), O('carrots', 'Carrots', 1.5), O('sweetcorn', 'Sweetcorn', 1.5), O('beetroot', 'Beetroot', 1.5), O('spinach', 'Baby Spinach', 1.5), O('pepper', 'Red Bell Pepper', 1.5),
    O('mango', 'Mango', 1.5), O('broccoli', 'Grilled Wild Broccoli', 1.5), O('green-beans', 'Marinated Green Beans', 1.5), O('cucumber', 'Cucumber-Yoghurt Salad', 1.5), O('sweet-potato', 'Grilled Sweet Potatoes', 1.5), O('eggs', 'Boiled Eggs', 1.5),
    O('cottage-cheese', 'Cottage Cheese', 1.5), O('hummus', 'Hummus', 1.5), O('muhammara', 'Muhammara', 1.5), O('baba-ganoush', 'Baba-Ganoush', 1.5), O('guacamole', 'Guacamole', 1.5), O('kimchi', 'Kimchi', 1.5) ] },
  { key: 'dressing', title: 'Choose your dressing', min: 0, max: 2, opts: [
    O('d-jalapeno', 'Spicy Jalapeño Dressing', 0), O('d-italian', 'Italian Herb Dressing', 0), O('d-mustard', 'Mustard Dressing', 0), O('d-vinaigrette', 'Balsamic Vinaigrette', 0),
    O('d-balsamic', 'Balsamic Cream', 0), O('d-peanut', 'Peanut Dressing', 0), O('d-chipotle', 'Smoky Chipotle Dressing', 0), O('d-sesame', 'Asian Sesame Dressing', 0) ] },
  { key: 'finish', title: 'Choose your finish', min: 0, max: 3, opts: FINISH },
  ROLL,
];
const BOOST = { key: 'boost', title: 'Give it a boost!', min: 0, max: 3, opts: [
  { id: 'protein', name: 'Protein (+22 g protein)', price: 2.5, icon: 'fitness_center' }, { id: 'collagen', name: 'Collagen (20 g)', price: 2, icon: 'spa' }, { id: 'creatine', name: 'Creatine (3 g)', price: 1.5, icon: 'bolt' } ] };
const smoothie = (id, name, fruit, kcal, more) => ({ id, name, price: 12.90, cat: ['smoothies'], type: 'bundle', drink: true, img: id, groups: [BOOST],
  desc: fruit + ' · 100% Organic Fruit · Blended with Coconut Milk · No Additives', tags: ['Organic', `${kcal} kcal`], ...more });
const drink = (id, name, price, desc, sugar) => ({ id, name, price, cat: ['drinks'], type: 'drink', img: id, desc, tags: [`${sugar} g sugar per 100 ml`] });

const ITEMS = [
  // Signature bowls. contains = allergens printed on the webshop photos.
  signature('chipotle-chicken', 'Chipotle Chicken', 27.40, 'Garden Salad · Jasmine Rice · Swiss Chicken Breast Fillet · Yoghurt-Cucumber Salad · Carrots · Hummus · Beetroot · Sweetcorn · Pickled Onions · Mixed Sprouts · Chickpea Crunch · Chipotle Dressing',
    { tags: ['Approx. 650 kcal', '49 g protein', 'Chicken'], contains: 'egg, milk, mustard, sesame and Worcester sauce' }),
  signature('silvios-choice', "Silvio's Choice", 31.40, 'Garden Salad · Colourful Quinoa · Swiss Chicken Breast Fillet · Burrata Pugliese · Cherry Tomatoes · Muhammara · Cucumber-Yoghurt Salad · Grilled Wild Broccoli · Guacamole · Mixed Sprouts · Pickled Onions · Shaved Bälpner Knolle · Mustard Dressing',
    { tags: ['Approx. 930 kcal', '61 g protein', 'Chicken'], contains: 'egg, gluten, milk, nuts and mustard' }),
  signature('salmon-love', 'Salmon Love', 27.40, 'Iceberg Lettuce · Jasmine Rice · Salmon · Marinated Green Beans · Hummus · Beetroot · Mango · Carrots · Feta Crumbles · Mixed Nuts · Asian Sesame Dressing',
    { tags: ['Approx. 790 kcal', '42 g protein', 'Fish'], contains: 'fish, milk, nuts and sesame' }),
  signature('bella-italia', 'Bella Italia', 23.90, 'Garden Salad · Colourful Quinoa · Burrata Pugliese · Muhammara · Cherry Tomatoes · Red Bell Pepper · Grilled Wild Broccoli · Parmesan Shavings · Mixed Nuts · Pesto · Balsamic Cream',
    { tags: ['Approx. 800 kcal', '29 g protein', 'Vegetarian', 'Spicy'], contains: 'egg, gluten, milk, nuts and mustard' }),
  signature('green-passion', 'Green Passion', 25.90, 'Iceberg Lettuce · Garden Salad · Pulled Planted Chicken · Marinated Green Beans · Guacamole · Grilled Wild Broccoli · Yoghurt-Cucumber Salad · Baby Spinach · Mixed Sprouts · Pomegranate Seeds · Passion Fruit Dressing',
    { tags: ['Approx. 460 kcal', '36 g protein', 'Vegetarian'], contains: 'milk' }),

  // Create your own: type 'bundle', the option groups are shown in the item sheet.
  { id: 'medium-bowl', cat: ['own'], type: 'bundle', bowl: true, name: 'Medium Bowl', price: 13.90, img: 'medium-bowl', groups: OWN_GROUPS,
    desc: 'A base with fresh vegetables, crisp lettuce, delicious proteins and homemade sauces, the way you like it.' },
  { id: 'large-bowl',  cat: ['own'], type: 'bundle', bowl: true, name: 'Large Bowl',  price: 15.90, img: 'large-bowl',  groups: OWN_GROUPS,
    desc: 'More room for your favourites: a base with fresh vegetables, crisp lettuce, delicious proteins and homemade sauces.' },

  // Soups
  { id: 'golden-pumpkin', cat: ['soups', 'popular'], type: 'bundle', name: 'Golden Pumpkin', price: 9.90, img: 'golden-pumpkin', wide: 'golden-pumpkin-wide',
    desc: 'Homemade creamy pumpkin soup with coconut milk, ginger and curry.', tags: ['Approx. 170 kcal', '4 g protein', 'Vegan'], contains: 'celery, mustard and sesame',
    groups: [ { key: 'protein', title: 'Fancy a protein?', min: 0, max: 1, opts: [O('chicken', 'Swiss Chicken Breast Fillet', 5.5), O('tofu', 'Marinated Swiss Tofu', 4)] },
      { key: 'toppings', title: 'Fancy some toppings?', min: 0, max: 3, opts: FINISH.filter((o) => o.id !== 'knolle') }, ROLL ] },

  // Smoothies
  smoothie('wild-berry',    'Wild Berry',    'Strawberry · Banana · Blueberry · Blackcurrant · Dates · Acai · Hemp Protein · Baobab', 161, { cat: ['smoothies', 'popular'] }),
  smoothie('pink-pitaya',   'Pink Pitaya',   'Pitaya · Banana · Mango · Dates', 251, { cat: ['smoothies', 'popular'] }),
  smoothie('golden-tropic', 'Golden Tropic', 'Mango · Pineapple · Dates · Passion Fruit · Acerola', 216),
  smoothie('matcha-sun',    'Matcha Sun',    'Matcha · Sunflower Seeds · Avocado · Mango · Barley Grass · Wheatgrass · Spirulina', 199),

  // Drinks
  drink('sparkling-water', 'Sparkling Water', 4.50, 'Lokales Wasser 37, local water with bubbles.', 0),
  drink('still-water',     'Still Water',     4.50, 'Lokales Wasser 37, local still water.', 0),
  drink('coca-cola-zero',  'Coca-Cola Zero',  4.90, 'Chilled bottle.', 0),
  drink('urban-kombucha',  'Urban Kombucha Gingembre', 5.50, 'Ginger kombucha, chilled bottle.', 3),
  drink('zueri-schorle',   'Züri Schorle',    4.90, 'Organic apple spritzer.', 6.5),
  drink('coconut-water',   'Coconut Water',   5.50, 'Chilled can.', 5),
  drink('puerto-mate',     'Puerto Mate Puro', 5.50, 'Organic mate tea, contains caffeine.', 2.4),
];

/* Step 2 of the stepper: what the webshop offers with a signature bowl. */
const EXTRAS = [
  { id: 'roll', for: ['hearty'], name: 'Seeded Bread Roll', price: 1.95, icon: 'bakery_dining' },
];

/* Related items for a bowl (the webshop suggests the soup, Pink Pitaya and the kombucha). Each keeps its menu price. */
const related = (id) => { const { name, price, img, wide } = ITEMS.find((i) => i.id === id); return { id, name, price, img, wide }; };
const MENU_SIDES = ['golden-pumpkin'].map(related);
const MENU_DRINKS = ['pink-pitaya', 'urban-kombucha', 'still-water', 'sparkling-water', 'zueri-schorle', 'puerto-mate'].map(related);

/* Popular items sheet at checkout, and "You may also like" in the cart. */
const POPULAR = ['silvios-choice', 'chipotle-chicken', 'salmon-love', 'green-passion', 'bella-italia', 'golden-pumpkin', 'pink-pitaya', 'urban-kombucha'];
const LIKES = ['urban-kombucha', 'pink-pitaya', 'golden-pumpkin', 'still-water', 'zueri-schorle', 'wild-berry'];

/* NO JUNK Club rewards (prototype values). */
const REWARDS = [
  { pts: 300,  item: 'still-water',      label: 'Still Water' },
  { pts: 500,  item: 'urban-kombucha',   label: 'Kombucha' },
  { pts: 800,  item: 'golden-pumpkin',   label: 'Pumpkin soup' },
  { pts: 1000, item: 'wild-berry',       label: 'Wild Berry' },
  { pts: 1500, item: 'green-passion',    label: 'Green Passion' },
  { pts: 2100, item: 'silvios-choice',   label: "Silvio's Choice", hero: true },
];

/* Offered items in My Offers: a reduced price plus some points, once per order (prototype values). */
const OFFERED_ITEMS = [
  { id: 'o-bella',  item: 'bella-italia',  pts: 200, price: 19.90 },
  { id: 'o-tropic', item: 'golden-tropic', pts: 150, price: 9.90 },
];

const DEMO_MEMBER = { name: 'Lena', points: 1240, code: '4821', photo: 'member-photo' };   // member portrait supplied for the prototype
const POINTS_PER_CHF = 10;

/* Packaged items that can be scanned at the kiosk (barcode / item number). */
const SCAN_ITEMS = [
  { id: 'scan-sparkling', code: '1001', name: 'Sparkling Water', sub: 'Local water · bottle',   price: 4.50, img: 'sparkling-water' },
  { id: 'scan-still',     code: '1002', name: 'Still Water',     sub: 'Local water · bottle',   price: 4.50, img: 'still-water' },
  { id: 'scan-cola',      code: '1003', name: 'Coca-Cola Zero',  sub: 'Soft drink · bottle',    price: 4.90, img: 'coca-cola-zero' },
  { id: 'scan-mate',      code: '1004', name: 'Puerto Mate Puro', sub: 'Mate tea · carton',     price: 5.50, img: 'puerto-mate' },
  { id: 'scan-schorle',   code: '1005', name: 'Züri Schorle',    sub: 'Apple spritzer · bottle', price: 4.90, img: 'zueri-schorle' },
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
  { id: 'c-treat',  title: 'Free still water', sub: 'With any bowl', code: 'NJW***556', exp: '31 Dec 2026', chf: 4.50, needs: 'bowl' },
  { id: 'c-bowl',   title: '20% off',          sub: 'On all bowls',  code: 'NJB***201', exp: '31 Jan 2027', pct: 20, scope: 'bowl' },
  { id: 'c-drinks', title: '30% off',          sub: 'On drinks',     code: 'NJD***543', exp: '31 Jan 2027', pct: 30, scope: 'drink' },
];

/* Promo codes accepted by the prototype. */
const PROMO_CODES = {
  NOJUNK10: { label: '10% off', pct: 10 },
  GOODFOOD: { label: 'CHF 5 off', chf: 5 },
};

/* Gift cards accepted by the prototype (number: balance in CHF). One small, one that covers a whole order, one empty. */
const GIFT_CARDS = {
  5000100020007781: { balance: 20 },
  5000100020003004: { balance: 150 },
  5000100020000000: { balance: 0 },
};
