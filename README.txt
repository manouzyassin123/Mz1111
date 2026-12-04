# MNZ Website — first redesign pass

## Files
- `index.html` — original page structure, with visible branding changed to MNZ
- `style.css` — new black / gold editorial design system
- `effects.js` — scroll reveal, subtle pointer light, magnetic buttons and click ripple
- `site.js` — original functionality retained
- `firebase-init.js`, `firebase-config.js` — original Firebase setup

## Important
The original external account destinations and API paths remain unchanged to preserve integrations.
This package does not include original image assets, `/covers`, `/logos`, or backend API handlers.
Add the original image folders and deploy the API routes separately for live Kick status, YouTube videos,
shorts and playlist episodes. Firebase Security Rules must be configured in the Firebase console.
