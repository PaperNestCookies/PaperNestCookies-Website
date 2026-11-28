# Paper Nest Cookies — Website

A custom, lightweight website for Paper Nest Cookies in Eugene, Oregon.

## Publishing

The site is a static HTML/CSS/JavaScript site, designed for the GitHub repository `PaperNestCookies/PaperNestCookies-Website` and the Netlify project `papernestcookies`.

1. Upload the **contents** of this folder to the **root** of your existing GitHub repository (not inside another folder).
2. Keep the Netlify build command blank, and the publish directory as `.`.
3. Netlify automatically deploys changes to GitHub's `main` branch.
4. Open `https://papernestcookies.netlify.app` to review the result.

## Editing through Pages CMS

This repository includes `.pages.yml`. Once the files are uploaded, sign in at https://app.pagescms.org with GitHub, authorize the website repository, and open the site editor. Editing these files updates the live site through GitHub and Netlify:

- `data/cookies.json` — cookie name, description, photo and visibility
- `data/events.json` — upcoming markets and events
- `data/site.json` — website wording and contact details
- `data/pricing.json` — order packages and minimum quantity per flavor

Photographs can be uploaded to `assets/uploads/` and selected for cookies in Pages CMS. The initial image placeholders deliberately show the brand icon, **not invented cookies**.

## Important: Netlify Forms setup (before accepting orders)

The website includes three distinct Netlify Forms in the static `order.html` and `contact.html` files:

- `cookie-order` — **orders@papernestcookies.com**
- `event-inquiry` — **events@papernestcookies.com**
- `general-inquiry` — **hello@papernestcookies.com**

After the first deployment:

1. In Netlify, open the site's **Forms** section and make sure **form detection is enabled**. If you enable it after the deployment, redeploy the site.
2. Verify that all three form names are listed. (They may only appear after a deployment that contains the HTML.)
3. Configure a **separate email notification per form**, using the three forwarding addresses above. Netlify may require verifying notification recipients.
4. Submit a realistic *test* order and one inquiry through the public Netlify site. Confirm that the submission appears in Netlify Forms, the email arrives, and the correct Gmail label is applied. Check Netlify's spam submissions if a test is missing.
5. Test the pickup date, package quantities, mixes, confirmation page, and mobile experience before publicizing orders.

**Important:** Order price and quantity checking currently runs in the browser. It is suitable for an *inquiry/request* workflow where you manually review and confirm every order, **not an automatic checkout or guaranteed price quote**. Customers cannot make a binding purchase or pay on this site. Do not rely on browser-supplied amounts without reviewing the order. No special server-side order validation is included.

## Other notes

- No online payments are collected. Customers pay at pickup.
- Pickup date is requested by the customer, not automatically confirmed.
- Order package options: 5 for $20, 10 for $36, 20 for $70. Minimum of 5 cookies for each chosen flavor, in increments of five.
- Bigger quantities require contacting the bakery.
- The official domain is `papernestcookies.com`, managed through Porkbun. Leave existing DNS and email-forwarding records intact.
- Netlify Forms submissions consume plan allowances; check the Netlify dashboard for current usage and costs.
- A public GitHub repository contains public website source and photos, **not** customer order submissions. Customer submissions are stored by Netlify Forms.


## Version 2: Separate pages

The homepage is `index.html`, linking to `cookies.html`, `order.html`, `events.html`, and `contact.html`. All content still comes from the same `/data/*.json` files. Website forms live on the order and contact pages. Commit and push all website files using GitHub Desktop.

## Version 3

Retains the existing hero/header design while moving Cookies, Orders, Events, and Contact to their own pages. Events wording now includes Eugene and Springfield. Removed decorative arrows from buttons and navigation tiles.

## Version 4: Netlify forms reliability fix

- All three forms now POST `application/x-www-form-urlencoded` to Netlify using `fetch`, with a 20-second timeout and visible retry instructions on errors.
- The order size is recorded in a **static hidden** `chosen_size` input so Netlify can discover it at deploy time; the visible dynamically created package radios are for interface interaction only.
- A success page is shown only after an HTTP success response. **This alone does not prove that Netlify actually captured a submission.** Verify entries in Netlify's Forms dashboard, and set up notifications for each form.
- **Important:** After enabling form detection, this new commit/deploy is necessary for Netlify to re-scan and register the forms. Confirm all three appear as `cookie-order`, `general-inquiry`, and `event-inquiry` under Netlify Forms before accepting customer orders.
- A static preview or direct `file://` access cannot test form delivery. Test on the published Netlify URL.

## Version 5 — November 27, 2026

This release updates the website without changing the static HTML + GitHub + Netlify architecture:

- 5 cookies for $20; 10 for $36; 20 for $70.
- Flavor portions in multiples of five, with a minimum five per selected flavor. Package discounts always depend on total quantity.
- Seven flavors, including Peanut Butter; Ginger Molasses is not on the current website menu.
- Amanda's new descriptions, including **vanilla glaze** for Apple Cinnamon and the revised Peanut Butter description.
- Four prominent homepage navigation buttons, with the four lower tiles retained; remove numbers from tile headings, decorative asterisks, and replace event/star and order-quantity tile art with map pin and cart icons.
- Consistent navigation order and five footer links on every main page.
- Northwood Holiday Bazaar on December 4–5 with the public event page and a branded **non-official** thumbnail SVG in assets. This is not the organizer's original flyer.
- Shared-kitchen allergy notice on the cookies and order pages. Keep flavor-specific packaging labels accurate; website notice alone does not replace labeling or cross-contact precautions.
- Pages CMS now includes `end_date` and `image` on event entries, plus `increment_per_flavor` in pricing.

### Testing before accepting live orders

1. Review home, cookies, events, order and contact on a phone and desktop.
2. Try packages of 5, 10 and 20. The dropdowns should offer only 0, 5, 10, 15 and 20 where relevant. Test four different flavors × 5 for a 20-cookie order, a 10+5+5 combination, and an invalid extra 5 to ensure submission is disabled.
3. Submit one **test** cookie order through the public Netlify-hosted site. Verify the confirmation page, complete `order_summary` and `order_total` in **Netlify → Forms → cookie-order**, and the email to `orders@papernestcookies.com`. Confirm the general and event forms still work.
4. Check the Northwood event link and actual address/hours before publicizing.

This website uses client-side price and portion validation for **order requests only**. Each order is reviewed and pickup confirmed by Paper Nest Cookies. A local preview (opening index.html directly) may block fetching JSON, so do not use it to verify actual form delivery. Push once after review to limit Netlify production deploy usage.


## Version 5.1 update
- New custom quote option for quantities over 20 with whole-cookie flavor allocations, optional custom flavor name/description/quantity, pickup area and pickup notes. Custom requests use the existing `cookie-order` Netlify form, so existing order email notifications still apply.
- Removed cookie-page introductory sentence and footer nest images; centered header wordmark text; improved multi-day event date display.
- Test both standard and custom quote submissions on the deployed Netlify site. Quote requests will appear in the `cookie-order` submissions and include `request_type`, `order_summary`, and custom-flavor fields.


## Version 5.2 update
- Removed pickup-area radio choices; pickup date, notes and agreed Eugene/Springfield service-area wording remain.
- Four order-size options now stay together in one row, with centered radio indicators on desktop and mobile.
- Custom quote still asks for total quantity exactly once, labeled **Enter a quantity**. Removed the redundant instruction beneath it. Whole-number quantity above 20 is still validated.
- Validate a standard order, custom quote, and Netlify notifications after publishing.
