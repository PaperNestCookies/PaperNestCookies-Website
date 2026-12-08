# Paper Nest Cookies — Version 6.2.2: IMPORTANT LIVE SETUP

**This release requires a Netlify server-side API token before the website can show a verified order receipt. Do not replace the production site until the configuration and a test order are verified.** If the setting is missing, the website fails closed: it does NOT display a success receipt and instead offers a retry check and the business phone number. This prevents false confirmations, but means the customer needs to call until the configuration is completed.

## What changed

- Preserved the production website and CMS, order pricing, delivery promotion, and all four existing photographed flavors.
- Replaced the old thank-you redirect for cookie orders with an in-page receipt that only appears when a **server-side Netlify Forms API check** finds the same order reference and a secret one-time verification key.
- Failed/uncertain status preserves the details and shows a **Try Again — Check Order** button (rechecks; never automatically sends a duplicate), **Call (541) 600-3170** link, and **Copy Order Summary**.
- Populates `subject` and `order_reference` *before* posting; registered the form fields in a static HTML schema (`netlify-form-fields.html`) to improve Netlify's form detection. Email subject should read `Paper Nest Cookies — Order Request PNC-YYMMDD-XXXX` when Netlify honors the hidden subject field.
- Replaces the Peanut Butter main photo with a normal square crop of the new original photograph. This same file appears on Our Cookies and the Order page. No AI editing or color changes.
- Removes Northwood from events (`data/events.json` remains `[]`).
- Other forms (event and general inquiries) keep the prior normal submission flow.

## Required Netlify account setup BEFORE putting this into production

1. In Netlify, open **User settings → Applications → Personal access tokens**, and create a personal access token for the Netlify account that owns Paper Nest Cookies. **Keep it private. Never paste it into a GitHub file or share it in chat.**
2. In the Paper Nest Cookies Netlify project, open **Project configuration → Environment variables** and add a secret named `PNC_NETLIFY_API_TOKEN`, with the token as its value. It must be available to **Functions/runtime**. Use sensitive/secret treatment if Netlify offers it.
3. Find your Netlify **Project ID / Site API ID** in Project configuration → General / Project details. If the Netlify Functions runtime does not automatically provide `SITE_ID`, create an environment variable `PNC_NETLIFY_SITE_ID` with that ID. Setting `PNC_NETLIFY_SITE_ID` explicitly is safest.
4. Redeploy after adding the environment variables so the function sees them. Avoid publishing the production form until this is done. If you edit the site on `v6-testing`, its branch function should also receive the variables if scoped to that deployment context.

**Security:** Netlify API credentials remain only inside a serverless function and are never embedded in HTML or JS. The function only reports whether a supplied 4-character public request reference and a separate 128-bit private verification key match a recent, verified `cookie-order` submission. It returns no customer details. The API token itself may have broad Netlify account privileges, so handle it carefully.

## Strongly recommended publish/test sequence

1. Keep the currently operating website live while you upload V6.2.2 to the existing `v6-testing` branch first. This does not change `main` or the domain. 
2. Confirm the branch deploy's `/.netlify/functions/verify-order` function exists; GET should return method-not-allowed JSON (HTTP 405), not a 404. A GET is a harmless health check, NOT an order test.
3. Set the two Netlify environment variables and confirm they're available to branch Functions.
4. Submit **one clearly labeled test 5-cookie pickup order** and verify both the receipt and that the order appears in **Netlify → Forms → cookie-order**; check email subject and reference.
5. Test a delivery request, custom 20+ request, and network-failure behavior. An unverified submission must show the trouble message, not a receipt.
6. Once validated, publish the same files to the `main` branch through GitHub Desktop, and repeat a real labeled test order on the live domain. Check Forms and the email notification. Continue to monitor missed submissions.

**Verification limitation:** Netlify's Forms API can lag or mark legitimate-looking tests as spam; a failed/uncertain verification does not prove an order was rejected. The customer-facing retry checks again; it does not resend automatically. Phone is the fallback. The API check cannot guarantee email delivery. It checks only recorded, verified Netlify submissions within the most recent 300 entries.

**Email Reply All:** The business's existing Netlify notification and Reply All configuration are unchanged. Netlify may still append its unsubscribe footer.

**No developer's local verification can substitute for real Netlify testing with your account.**
