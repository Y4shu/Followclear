# Followclear checkpoint — December 7, 2026

Complete static browser app with local Instagram JSON import, both non-mutual filters, mutuals, search, CSV, manual review queue, clickable Instagram handles and Open Instagram to unfollow links. User finishes Following → Unfollow on Instagram; the app does not automate it. Names appear when explicitly supplied by export metadata; missing names can be added as local, unverified labels. Name search and CSV are supported.

Creators, Business, Company, Artist, and Other are manual exclusion labels. Username hints are tentative, not verified account types. Keep/Restore and local exclusions JSON let users remove enjoyable accounts from review candidates. Data stays in tab memory, with no app backend, tracking, or browser persistence. Saved downloads remain private files on the user’s device.

Beige/maroon/forest palette. All current functionality is preserved; only the downloadable history has been rebuilt into four owner-named commits on September 2/9 and December 1/6, 2026. See HISTORY.md for the disclosure. No GitHub push was performed by the assistant.

Nine Node tests and syntax checks passed. Visual browser testing remains incomplete: the managed preview relay was unavailable, and browser permission to continue the hosted private app’s ChatGPT sign-in was declined. No workaround or audience change was performed. TESTING.md lists the acceptance checks. Run locally using py -m http.server 8000 --directory dist.

Reference attachment Find-Unfollowers.zip contains an MSI and setup.exe; these were not executed and are not dependencies or included source.
