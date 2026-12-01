# Paper Nest Cookies — Website Version 6.1

This is the **complete clean production package**, built from the original V6.0 ZIP, **not** from the `v6-testing` branch. It includes the event-image compatibility fix and retains the original cookie text, pricing, Northwood Bazaar details, and an empty gallery. Test-branch photo uploads, temporary events, and experimental text edits are **not** included.

## What changed in V6.1

- Copied `assets/northwood-bazaar.svg` to `assets/uploads/northwood-bazaar.svg` and updated the single existing Northwood event's `image` field to the media-library path. This makes that existing image acceptable to the Pages CMS event editor while preserving the original artwork and date values.
- Clarified the Pages CMS branch instructions for use with production `main`.
- No changes to forms, scripts, page designs, pricing, or event text.

## Install on the live website (`main`) — DO NOT merge `v6-testing`

1. **In GitHub Desktop, confirm the testing-branch work is committed and pushed**, then switch **Current branch** to `main`. Verify the top bar says `main` *before* copying any files.
2. Use **Repository → Show in Explorer** to open the local repository folder; extract this ZIP separately and copy its **contents**, including `.pages.yml`, into the repository folder, replacing matching files. Do not copy the extracted folder itself or touch the `.git` directory.
3. In GitHub Desktop, inspect **Changes** and confirm current branch is `main`. Commit with summary `Publish Paper Nest Cookies V6.1`, then **Push origin**. Your production Netlify site should deploy.
4. Open `https://papernestcookies.com` and verify the cookie pages, standard and custom orders, delivery, Northwood event card, and `/gallery/`. Send a clearly marked production test submission and verify it in Netlify Forms and email notifications. **Don't rely only on the thank-you page.**
5. In Pages CMS, switch the repository branch from `v6-testing` to **`main`**. Test editing the Northwood event text without changing the event date or image, then verify the change publishes. Return the text to its desired value. Invite Amanda or ensure her collaborator access works on `main`.
6. **Only after production is verified:** Delete the remote `v6-testing` branch in GitHub, remove the local test branch in GitHub Desktop if desired, and disable the `v6-testing` branch deployment in Netlify. The live site and its custom domain remain on `main`.

**Warning:** This clean ZIP intentionally contains no test photos. Any photo you want to keep from `v6-testing` will need to be uploaded to `main` through Pages CMS later. Don't merge the test branch into `main` or its test data will be included.

## Everyday Pages CMS usage

- Open `https://app.pagescms.org` and select the **`main`** branch on the Paper Nest repository.
- Use **Manage Cookies** for descriptions, photo fields, and availability; **Photo Gallery** for `/gallery/`; **Events & Markets** for events and event images; **Cookie Pricing** and **Website Wording & Contact** for other changes.
- Photo/media uploads may create commits and trigger deployments independently of content-field saves.
- Keep existing and new event photos in the configured `assets/uploads` media library. The original Northwood artwork is still available at its old path for compatibility, but the event record now references the CMS-compatible copy.
- Past events disappear from the public events page after their ending date but remain stored in Pages CMS.

## Netlify forms (unchanged)

- `cookie-order` → orders@papernestcookies.com
- `general-inquiry` → hello@papernestcookies.com
- `event-inquiry` → events@papernestcookies.com

These notifications must be verified in the live Netlify account. Orders are requests, not automatic confirmations. Payment is arranged at pickup or by a separately sent Square link after confirmation.
