# Followclear

A dependency-free static application for comparing Instagram followers and following exports.

## Use

Request Followers and following in JSON format for All time. Extract the ZIP and select following.json and every followers_*.json file together. JSON files are classified by filename, usernames are validated and normalized, and accounts are compared using sets. Supports multiple follower parts, deduplication, empty exports, search, CSV downloads, and a manual review queue. Exports from different accounts must not be combined. The application cannot verify export completeness, account identity, or freshness.

## Unfollowing

The queue links to Instagram profiles. The user manually checks and unfollows on Instagram. Mark reviewed changes only the in-memory queue. There is no automated unfollowing, password collection, session-cookie access, or private API integration.

## Privacy boundary

Imported data is held in JavaScript memory only, with no backend, analytics, third-party dependencies, remote fonts, or browser persistence. CSP blocks all application connections. Import names are never rendered as HTML. Profile links are built only from validated usernames and use noopener, noreferrer, and no-referrer. CSV values are restricted to the validated username alphabet, preventing formula injection. Imports are limited to 50 MB and 200 files; DOM rendering is limited to 50 rows per page. Search and CSV export cover the full list.

Reload, clear session, or close the tab to discard imported application data. Original source files and downloaded CSVs remain on the device. Opening Instagram explicitly contacts Instagram; hosting the application involves normal provider access logging. Device compromise, browser extensions, hosting compromise, and absolute confidentiality are outside these guarantees. No independent security audit has been performed.

## Verification

Run `node --test tests/core.test.mjs`. Serve dist over a static HTTP server for browser use. No build or package installation is needed.

Browser QA was blocked by unavailable managed preview infrastructure during creation.

## Run locally

Use Python 3: `python3 -m http.server 8000 --directory dist`, then open http://localhost:8000. All assets are local; no installation or build is required. Node.js 18 or newer is needed only to run tests.

## Colors

Beige `#f2eadf` is the page background, cream `#fffaf2` is the card surface, forest green `#183e32` anchors navigation, and maroon `#6b2e3e` highlights primary actions and selection. Colors live in dist/style.css.

## GitHub source distribution

This repository is created from four saved implementation snapshots with dates September 2 and 9 and December 1 and 6, 2026. You supply all commit titles. See HISTORY.md for the retrospective date disclosure and GITHUB.md for the Git Bash/VS Code push steps.

## Keep creators, businesses, artists, and other accounts

The review list supports reversible exclusions. Choose Keep on any non-mutual account, or select multiple accounts and choose a label: Creator, Business, Company, Artist, or Other. Kept accounts are removed from the non-mutual review candidates, queue, and candidate CSV. Find them under Kept accounts to restore them. Original snapshot data is never changed.

Username hints are computed locally from complete handle segments (for example cafe, artist, company, or designs). They are tentative, may miss or mislabel accounts of any size, and do not verify Instagram account types or follower counts. No profile lookup is performed, and no hint automatically excludes anyone.

Save exclusions downloads usernames and labels in a versioned local JSON file; Load exclusions validates the whole file before applying it, skips accounts absent from the current non-mutual list, and merges with existing choices. Import your Instagram export first and use an exclusions file from that same account. Exclusion files are private data. Labels and queues are otherwise discarded when the tab is reloaded or cleared. Lists use 50-row pagination; search, selection, and exports cover all matching pages.

See GITHUB.md for Git Bash and VS Code instructions, and TESTING.md for the browser acceptance checklist and current verification limits.

## Names and unfollow links

Rows show a display name above the @username when explicit display_name, full_name, name, or string_map_data.Name metadata is provided. Standard Instagram follower exports may contain only handles, so missing names are marked rather than guessed. Add name / Edit name sets an unverified local label for the current tab. Search matches both names and handles; CSV exports include names with formula-injection protection. Names clear with the session and are not included in saved exclusions.

For real imported accounts, both the @username and Open Instagram to unfollow are clickable profile links. Open the profile, choose Following, then Unfollow in Instagram. The application does not automate that action. Fictional sample accounts intentionally have no real profile link.
