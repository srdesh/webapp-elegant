# NO JUNK Zürich · Mobile web app (prototype)

`index.html` is the phone web app (designed at 402 × 874). On a desktop or any window wider than 440 px it shows at exactly 402 × 874 px, unscaled, centred on black (the page scrolls if the window is shorter); on a phone it fills the screen. It follows the OMK Web App V2 journey in Figma (page "⚡ OM WEB APP V2"), unchanged, in the look of the NO JUNK "elegant" kiosk (https://srdesh.github.io/kiosk-elegant/): square corners and thin near-black frames, sage `#557557` for actions and selection, bone `#E3DACA` for resting surfaces, near-black `#050100` text and cart bar, page `#F7F5F0`, photos on slate `#232221`, DM Sans in wide-set uppercase for headings.
Files: `index.html` · `webapp.css` · `webapp.js` · `data-nojunk.js` (NO JUNK menu, option groups with the webshop's limits, rewards, coupons, promo codes `NOJUNK10` / `GOODFOOD`, gift cards) · `assets/nojunk/` (logo and photos) · `assets/video/no-junk-splash.mp4` (the nojunk.ch film behind the splash, pre-start, loyalty and order-type screens). The kiosk (`kiosk.html`) is still OAKBERRY and keeps `data.js`.

**Run:** `python3 -m http.server 8767` in this folder, then open http://localhost:8767 (or use the `kiosk-funky` entry in `.claude/launch.json`).

**Journey:** splash → start page (Place order / Visit website) → NO JUNK Club sign-in (member ID or email, then a 6-digit code; any digits work) or Skip → Dine-in / Takeaway / Pre-order (takeaway and pre-order sheet with date and time slot) → category grid → menu (sticky category tabs, Silvio's Choice promo, Top picks, category headers, My Offers for members, search and filter sheet, language sheet, profile sheet) → item details (signature bowls: size, leave out, bread roll; create your own, soup and smoothies: the webshop's option groups with photos and limits, a required base blocks "Add item"; "Contains" sheet from the webshop's allergens; quantity) → related suggestions (soup and drinks) → "Most popular items" upsell → checkout (edit and quantity, coupons sheet, You may also like, tip, voucher / gift card with errors, loyalty discounts, comments, billing with 8.1% VAT to eat in or 2.6% to take away) → Get notified sheet → payment method → placing your order → order placed. My Offers: points card, rewards (all rewards sheet), vouchers (claim), offered items.

**Deep links:** `#menu&demo=1` (member with a cart) · `#menu&demo=guest` · `#offers&demo=1` · `#item&item=chipotle-chicken` · `#item&item=medium-bowl` · `#checkout&demo=1` · `#pay&demo=1` · `#done&demo=1` · `#error` · add `&sheet=profile|search|lang|login|otp|coupons|related|gift|notify|terms`.

---

# OAKBERRY Zurich · Self-order kiosk (prototype)

**Entry:** `kiosk.html` (was `index.html`).

Clickable 1080 × 1920 portrait kiosk prototype. It follows the OMK Kiosk V2 journey, uses Burger King's loyalty sign-in as the model for the loyalty step, and takes its branding, menu and pictures from OAKBERRY (oakberry.com, Zurich shop: St. Annagasse 18, 8001 Zürich).

**Run:** `python3 -m http.server 8765` in this folder, then open http://localhost:8765

**Look:** the outline theme (thick outlines, hard offset shadows, sticker tilts, smooth colour-sweep transitions) lives in `theme-outline.css`, loaded after `styles.css`. Remove its `<link>` in `index.html` to get the previous look back.

## Journey
1. **Splash**: "Not just açaí, it's OAKBERRY." under a photo from oakberry.com (`assets/oak/splash.webp`). Tap anywhere.
2. **Dine in / Take away**: Illustrations made with OAKBERRY's own cup art.
3. **OAK Club (loyalty)**: Scan a QR code or enter a short code, see the "Rewards, your way!" tiers, or skip and continue.
4. **Menu**: Category rail (Popular, Açaí bowls, Signature bowls, Açaí smoothies, Signature smoothies, Protein shakes, Snacks, Drinks) with **My Offers** and **Scan item** at the bottom, a banner for The Oak bowl, a 2-column grid, and a cart bar.
5. **My Offers**: Points card with progress to the next reward, rewards (redeem with points), vouchers (claim or unclaim) and offered items (a reduced price plus points, once per order).
6. **Scan item**: A looping tutorial video of a hand scanning a bottle at the kiosk (`assets/video/scan-tutorial.mp4`; tap it to simulate a scan) for OAKBARs and packaged drinks, a list of scanned items with quantities, and "Add to cart".
7. **Item sheet → Customise stepper**: Toppings (bowls: unlimited; smoothies: up to 3) or Leave out (signature bowls) → Related suggestions (an OAKBAR and a drink; both together = OAK Combo price) → Review. The + button on a plain bowl or smoothie opens the toppings step.
8. **Checkout upsell**: The cart bar's Checkout opens a full-height bottom sheet titled "Most popular items". It shows 8 crowd favourites as tinted photo cards with an **Add to cart** button (it changes to "In cart · n"), plus a bottom bar with cart thumbnails, the total and **Checkout anyway**.
9. **My Orders (cart)**:
   - Item list, plus **Add more items**, **Scan new item**, and **Discount coupons**.
   - **Tip** for the crew: 2%, 5%, 10%, or a custom amount on a keypad.
   - **You may also like**: a collapsible upsell row.
   - **Voucher / Gift card**: one field with an on-screen keyboard. A voucher lowers the total, a gift card pays part or all of it; one of each per order.
   - **Loyalty discounts**, paid for with points.
   - Summary: sub total, rewards, coupon, voucher, loyalty, tip, gift card, total incl. 8.1% VAT, and points earned.
10. **Payment**:
   - Select payment type: TWINT QR or "Pay with card", with a 90 s reset.
   - Card: "Use your card for the payment", then "Your transaction is successful".
11. **Thank you**: Order number with a 3-step status, then the receipt choice:
    - Digital: QR code and a phone mock-up of the order page.
    - Paper: "Your receipt is printing" animation, then back to the order-complete screen.
    - "Start over now" resets automatically after 90 s.

**Micro-transitions:**
- Screens slide in, and content rises in a staggered sequence.
- Tapped buttons show a ripple and a press scale.
- The item photo flies into the cart, and the cart badge pops.
- Points numbers count up.
- The QR/short-code tab indicator slides between tabs.
- Steps slide in, and selected options pop a checkmark.
- Removed cart lines slide out.
- The success tick draws itself, and the receipt prints out line by line.
- The scanner laser moves, and the member card has a shine effect.

Also included: a loyalty profile pop-up (tap the member chip in the header) showing the member's name and points available, with **My Offers** and **Sign out**. Signing out keeps the order but removes points rewards and the points discount. Also: start-over confirmation, an allergen guide, a language picker (visual only), a high-contrast accessibility mode (the accessibility button switches the whole kiosk to black on white with solid strokes and a yellow selection highlight; the language and accessibility buttons sit at the bottom of the splash, order-type and loyalty screens), and an idle timeout (90 s, then a 20 s warning).

## Deep links (for reviews)
| Screen | URL hash |
|---|---|
| Loyalty | `#screen=loyalty` · `&modal=signin:code&code=48` · `&modal=welcome` |
| Menu (with cart) | `#screen=menu&demo=1` · `&cat=signature` |
| Checkout upsell | `#screen=menu&demo=1&modal=popular` |
| My Offers (member / guest) | `#screen=menu&cat=offers&demo=1` · `&demo=guest` |
| Scan item (empty / scanned) | `#screen=scan&demo=1` · `&scanned=1` |
| Item sheet | `#screen=menu&modal=item:bowl-works` |
| Customise step | `#screen=custom&item=bowl-works&step=1` |
| My Orders (member / guest) | `#screen=cart&demo=1` · `#screen=cart&demo=guest` |
| Voucher, gift card, coupons | `#screen=cart&demo=1&modal=promo` · `&modal=giftcard` · `&gift=5000100020007781` · `&modal=coupons` |
| Payment | `#screen=pay&demo=1` · `&phase=card` · `&phase=success` |
| Thank you | `#screen=done&demo=1` |
| Profile pop-up | `#screen=menu&demo=1&modal=profile` |
| Printing | `#screen=printing&demo=1` |

## Design
- **Brand:** OAKBERRY wordmark from oakberry.com (`assets/oak/logo.svg`, `logo-light.svg`); `mark.svg` is the "O" of that wordmark on purple.
- **Type:** Barlow Condensed (OFL, self-hosted) for headings and Arial / Helvetica for body text. OAKBERRY's own Nexa Slab needs a commercial licence, so it is not used.
- **Icons:** Google Material Symbols Rounded, plus custom multicolour 2D SVGs for dine in, take away, and the scanner.
- **Colours** (from oakberry.com, set in `theme-outline.css`):
  - Purple `#4A1F60`: header, rail, text. Dark purple `#240931`: outlines and shadows.
  - Off-white `#F5EEE0`: page background.
  - Yellow `#FFBA31`: main buttons, selected states, page transition.
  - Coral `#D4363F`: second accent, close to the coral on the cups.
- **Menu & prices:** product range and toppings from oakberry.com; CHF prices, ml sizes, signature recipes and protein shakes from the Zurich shop's Uber Eats menu (December 2026; delivery prices may differ from in-store). Prototype values: OAKBAR and OAKOMBUCHA prices, topping surcharges (the site lists them in USD), the OAK Combo, club, rewards, offered items, coupons, voucher codes (`OAK10`, `ACAI5`) and gift cards (5000 1000 2000 7781 = CHF 20, … 3004 = CHF 150, … 0000 = empty).
- **Images:** `assets/oak`, from oakberry.com. The site has one drawing per cup size, so signature bowls, signature smoothies and shakes share the 500 ml cup on different tile colours. Paç.Oak and Water have no picture there and show an icon tile.
- The earlier Wild Bowls images and logo are still in `assets/`, unused. The previous Burger Meister images and logo are kept in `_burger-meister-assets/`.

## Files
`index.html` · `styles.css` · `app.js` (screens, state, flow) · `data.js` (menu, extras, rewards) · `assets/`

## Figma export
The full design (39 screens and pop-ups at 1080 × 1920, as editable layers) is in Figma: OMK KIOSK – V2 → page "⚡ Template V5", grouped in six flow sections. That Figma page still shows the earlier Wild Bowls version.
- `?capture=1` renders the stage at exactly 1080 × 1920 with animations finished (combine with any deep link, e.g. `?capture=1#screen=cart&demo=1`; `&contrast=1` turns on high contrast).
- `tools/figma-export.js` (dev only) converts the rendered screen into an SVG with editable text, vector icons and image fills. Call `figmaExportSVG()` in capture mode, or open `?capture=1&export=1` to write the SVG into a `<textarea id="figma-svg">`.
