# Guest Web Push (public News only)

Release order (not a production change):
1. Apply `20261227193000_guest_web_push.sql` after confirming the existing member tables.
2. Deploy `web-push-guest` **without platform JWT verification**, because installation signatures and single-use SQL nonces authorize the public guest route; direct table access remains service-role-only. No publishable token or service-role token belongs in the PWA.
3. Deploy the preserved/updated `web-push-register` and `web-push-delivery`. Keep existing auth behavior; the delivery POST must be restricted to the service-role bearer. Use the existing VAPID public/private pair on the server, never a private key in a static asset.
4. Enable the guest feature in the deployed PWA configuration only after migration and both routes are available. Test with a fresh browser profile, then real iOS/Android PWA after user consent. A guest delivery has no member ID or personal content; local reminders remain client-side.
5. Existing member endpoints are not silently adopted by guests. A guest can explicitly disable, then enable as a member. To convert a member endpoint to a guest, disable the member subscription while still authenticated and subscribe anew after logging out.

No production writes or sends were performed by the local implementation. The dispatcher claims per-news/per-guest once before send, prioritizing no duplicates over retry of an ambiguous provider response. It expires messages after 15 minutes; stale/invalid/404/410 provider endpoints are disabled.
