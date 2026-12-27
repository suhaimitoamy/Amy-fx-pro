# Amy FX Pro: one repository, Android and iOS PWA

## Single source of truth

- `app/src/main/assets/`: shared UI, market context, indicator/Pine runtime, Journal, Academy and Market Intel.
- `docs/academy/bab/`: source of all 78 lessons; Android and PWA package the same original text.
- `app/src/main/java/`: Android-only WebView, Firebase/FCM, signing, alarms and notifications.
- `platforms/pwa/`: platform-only static shell, member auth, Safari install manifest, service worker, browser bridge, Web Push subscription and web reminder overlay. No duplication of the core application.
- `tools/build-pwa.mjs`: generates `build/pwa/` from the exact checked-out Pro commit. It uses version and code from the same Android source. The generated directory is not tracked or included in the Vercel backend.

The generated PWA excludes the Android APK updater, Android source, APK, signing files and private repository metadata. Native-only bridges remain on the Android side; the PWA does not pretend to support Android background scheduling. PWA caches use a distinct prefix and scoped service worker, so the old `/Amy-fX-pwa/` installation is not overwritten. Both URLs are under the same github.io origin; browser storage is origin-scoped, but installs and service-worker scopes are separate. Existing member login remains in place and no user data is migrated by a build.

## One build

```sh
npm run test:pwa          # generates and runs PWA regression tests
npm run test:pwa:http     # HTTP checks at the GitHub Pages project path
npm run build:platforms   # builds PWA + Android release locally if SDK/signing are configured
```

The existing **Amy FX Pro Build and Release** workflow now runs two independent build jobs using the same Git SHA. The original Android signing, APK release and activation steps are untouched; the iOS job generates and validates the PWA and uploads an artifact. Neither job depends on a checkout of the separate PWA repo. If PWA build fails, the workflow exposes the failure; existing Android releases are not blocked or replaced by an unrelated platform failure.

## Publishing the iOS PWA

After the owner approves publication, configure **Settings → Pages → Build and deployment → Source: GitHub Actions** in `suhaimitoamy/Amy-fx-pro`. The owner enabled Pages on 27 December 2026. Publication is enabled by default; set the optional repository Actions variable `AMYFX_PWA_PAGES_ENABLED=false` to suspend it. Normal releases publish after both builds succeed. A deliberate `[pwa-only] ` push can publish the already active version without rebuilding or replacing its APK; the workflow checks the published Android version. It rejects an advanced source commit (the Android activation-only change to update.json is allowed). The default expected Pages URL is:

https://suhaimitoamy.github.io/Amy-fx-pro/

On Safari, Share → Add to Home Screen. No APK or Apple signing is needed for the PWA. This is not a native IPA/App Store release. Keep the existing `Amy-fX-pwa` site available until the new site is verified on Safari and on an actual iPhone. PWA web notifications require supported installed browser contexts and working server Web Push; exact closed-app market/learning/price alerts are not the Android native equivalent.

Official workflow documentation: https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages

## Verification and limits

Unit fixtures verify native Pine, MTF and lookahead isolation, DST and the browser SSE price route; source comparison validates byte-identical non-HTML engine assets outside narrow overlays. HTTP smoke tests validate root and module URLs on the project subpath. Live backend data and login, real Web Push, physical Safari and the signed Android artifact require separate deployed/device verification. No release bump or production permission has been changed by this local implementation.
