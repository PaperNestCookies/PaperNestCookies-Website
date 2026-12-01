# Paper Nest Cookies — Website Version 6.0

This package is the COMPLETE static website. It is intended to be tested on a separate GitHub branch before merging into `main`. **Do not upload this ZIP directly to your live Netlify production site.**

## Test branch setup (one-time)

1. In your GitHub repository `PaperNestCookies/PaperNestCookies-Website`, create a new branch from `main` named `v6-testing` (GitHub > Branches > New branch). Do not change `main`.
2. In GitHub Desktop, **fetch**, switch to `v6-testing`, then copy the *contents* of this ZIP into your repository's local folder, replacing matching files. Keep the existing `.git` folder untouched. Commit and **Push origin**. Confirm GitHub shows the new version on the `v6-testing` branch and `main` remains on V5.2.
3. On Netlify, open your EXISTING project > **Project configuration > Build \& deploy > Continuous deployment > Branches and deploy contexts** (the menu wording may vary). Enable a branch deploy for `v6-testing`. Your production branch must remain `main`. A typical URL is `https://v6-testing--papernestcookies.netlify.app` (verify the actual URL in Netlify).
4. In Safari open `https://app.pagescms.org`, authenticate with GitHub, authorize the Paper Nest repository, and explicitly select `v6-testing` before editing. Do not select `main` during testing. Each branch uses its own `.pages.yml`.
5. Invite Amanda as a Pages CMS collaborator using the Pages CMS collaboration/invite controls. Confirm that her access is active; she will need to accept the invitation. Have both people open Pages CMS on their iPhones, optionally Share > Add to Home Screen. Confirm the branch is `v6-testing` for every test edit.
6. On your Netlify test branch URL, check cookie and order pages, pricing, custom quote, delivery inquiry, gallery, and events. Test both standard and custom orders **only after confirming Netlify Forms registration/availability in that deploy context**. Branch form submissions may not be available or may use your existing account/form settings; do not assume the test branch offers isolated forms. Do not send a public link to customers. Do not enter real customer details in tests.
7. When ready, use GitHub's web interface to open a pull request from `v6-testing` into `main`, inspect the changes, and merge. This triggers a production deployment. Test production Pages CMS settings and ensure you are editing `main` for routine changes after release.

Netlify: Leave the build command blank and publish directory as `.`. Keep the `papernestcookies.com` domain and Porkbun DNS assigned to the existing live site. No account transfer is required.

## Everyday Pages CMS usage

* **Manage Cookies**: One editor contains all flavors. Update flavor text, main Our Cookies photo, optional order-form photo, extra photos, and availability. Save to publish. The extra photo list does **not** display automatically.
* **Photo Gallery**: One editor contains all publicly visible gallery images. Add an image and optional caption for each. Visit `/gallery/` directly. No header/footer navigation points to it; it is **unlisted, not private**. Images in your media library do not appear in the gallery unless specifically added here.
* **Events \& Markets**: Add date, last day, hours, address, picture/flyer, description, link. Public event cards automatically omit events after their last day, but the CMS list retains those entries. When none remain, a friendly coming-soon message displays.
* **Cookie Pricing** and **Website Wording \& Contact**: Edit fields and save. Pricing changes should be tested carefully; package validation is implemented in JS.
* **Photo Library**: Upload files from your phone or choose an existing photo. The same file can be referenced by a flavor, order photo, and gallery without duplicating image storage. **Important**: uploading media can itself make a Git commit and trigger deployment even before you save the text fields. Compress large iPhone photos manually before uploading; this site does not include an automatic image-resizing service.
* The website is static HTML, CSS and JavaScript, with JSON content read at page load. There is no separate CMS backend server and no AI inference usage.

### Form names (unchanged)

* `cookie-order` → orders@papernestcookies.com
* `general-inquiry` → hello@papernestcookies.com
* `event-inquiry` → events@papernestcookies.com

Check form detection, notifications, and successful submissions on Netlify. Website requests are **not** automatic confirmations, and no payment is collected through the website. Square payment links, if requested, are sent manually after order confirmation. The selected pickup/delivery method and delivery location are included in the order submission.

### Testing checklist

* \[ ] Both editors can access `v6-testing` on iPhones
* \[ ] Upload one picture via CMS; select it for the Our Cookies main photo; save and verify
* \[ ] Set a DIFFERENT Order photo for one flavor; verify it appears only in the order form
* \[ ] Upload additional photos and confirm they do not automatically show publicly
* \[ ] Add an image to Photo Gallery and verify `/gallery/`, enlarge, prev/next, mobile
* \[ ] Add a future event with photo; verify the event card and hours
* \[ ] Confirm old events are archived on display but still in CMS
* \[ ] Check 10-cookie Great Value highlight and initial 5-cookie selection
* \[ ] Confirm quote error appears beside quantity input and quote validation still works
* \[ ] Test local pickup, delivery inquiry location required, and date validation
* \[ ] Verify Netlify captures order and contact forms (not just a thank-you redirect)
* \[ ] Check footer cottage disclosure on all pages, ordering disclaimer, and phone links
* \[ ] Merge pull request only after all tests pass; then switch Pages CMS to `main`

### Technical notes

* Source `data/cookies.json` remains a single list to make multi-flavor edits possible in one editor save. `image`, `order\_image`, and `photos` are independent fields. Existing initial photos are placeholders (nest image), not generated cookie photos.
* Gallery is `data/gallery.json`, a list of `{image, caption}`. `/gallery/` has no public website navigation link.
* Netlify automatically builds changes saved on `main`; set a branch deploy for `v6-testing` to view staged edits. No custom publishing action is included.
* Netlify's branch deploys can remain reachable while the branch exists; URL is not secret. If needed, use access controls in Netlify. A branch deploy is not guaranteed to register Netlify Forms independently.
* This package doesn't change your Netlify settings, GitHub settings, CMS collaborator accounts, or DNS. Those require one-time setup in the respective services.



testing

