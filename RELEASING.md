# Release checklist

## GitHub
- Review the proposed MIT license and identity; create a public repository named `chatgpt-persian-reader` under your account.
- Push this tree (do not upload personal HTML exports or font files). Pin it to your profile.
- Optional: create a GitHub Release tagged `v1.2.1` and attach the store ZIP.

## Chrome Web Store
- Register or sign in at https://chrome.google.com/webstore/devconsole ; complete developer registration, verification and any payment requested by the dashboard.
- Run a live smoke test: Persian/English and mixed text, new conversation, composer typing/paste/undo/send/IME, settings untouched, sidebar, code, disable/enable, custom font import/remove, restart. Confirm actual rendered fonts in DevTools.
- Run `python scripts/package.py` from the repository. Upload the resulting ZIP (manifest at archive root, icons included).
- Use `STORE-LISTING.md` for the listing text, permissions and privacy fields. Set the privacy policy URL after publishing this repo, and provide a working support contact in the dashboard.
- Upload `assets/store-icon-128.png`, actual live screenshots at 1280×800 (replace demo captures if required), and optional promo tiles. Never include personal chats or account details.
- Review all dashboard disclosures against the final code; submit for review. Approval and availability are determined by Google, not guaranteed.

Official docs: https://developer.chrome.com/docs/webstore/cws-dashboard-listing and https://developer.chrome.com/docs/webstore/publish
