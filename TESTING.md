# Verification and browser checklist

## Automated checks

Run `node --test tests/core.test.mjs` and `node --check dist/app.js`. Tests cover multipart export comparison, normalization, deduplication, empty exports, malformed records, username hints, keeping/restoring accounts without modifying the original snapshot, and strict validation of saved exclusions.

These checks do not replace running the interface in a browser. In the build environment, the managed preview relay was unavailable. The hosted private application opened a ChatGPT login gate; browser permission to continue authentication was declined. No successful visual or browser interaction pass is claimed.

## Local browser acceptance pass

Run `py -m http.server 8000 --directory dist` and open http://localhost:8000. No account login is required for this local copy.

1. **Empty state:** verify the import prompt and disabled CSV/review actions. Open and close the guide and privacy dialog with both mouse and keyboard, including Escape.
2. **Sample comparison:** click Try with sample data. Expected counts: 6 non-mutual, 3 you don't follow back, 4 mutual. Fictional profile buttons must show the sample dialog instead of contacting Instagram.
3. **Username hints:** choose Possible business. Expect atlas.studio and wildflower.cafe. Possible artist shows jules.artist, Possible company shows weekend.company, Possible creator shows daily.designs. These are hints, not verified types. No hint includes mila.outdoors.
4. **Single exclusion:** click Keep on wildflower.cafe, label it Business, and save. The non-mutual list drops to 5; Kept accounts shows 1. Restore it there and verify the non-mutual count returns to 6.
5. **Bulk exclusion:** select multiple non-mutual rows, choose a category, and Keep selected. Confirm they disappear from the review candidates and appear under Kept accounts with your chosen label.
6. **Queue interaction:** add accounts to the queue. Keeping an account from the queue removes it from both the queue and review candidates. Restoring it makes it eligible for review again, without automatically adding it to the queue.
7. **Saved exclusions:** Save exclusions, clear the session, reload the sample, then Load exclusions. Confirm the same labels return. Invalid JSON, an unsupported version, invalid categories, and files over 10 MB must fail without replacing existing choices. Exclusions not in the current non-mutual list are skipped.
8. **Real import:** use a disposable local test export with following.json plus followers_1.json and followers_2.json. Confirm the same-account All time guidance, correct deduplication and comparison. Try missing either side, duplicate filenames, unrelated JSON, malformed JSON, and invalid usernames. A failed import must preserve the current session. Do not upload private test data to the repository.
9. **Search and sorting:** test case-insensitive search, no matches, ascending and descending sort, all tabs, and hint filters. Kept accounts must be excluded from non-mutual search and CSV.
10. **Pagination:** with more than 50 matches, navigate every page. Select all applies across every matching page. Search and filter changes clear selections. CSV includes every matching row across all pages.
11. **Download CSV:** confirm its username, profile_url, list, user_label, and username_hint columns. All values are constrained and must not contain formulas or injected HTML.
12. **Privacy:** in browser DevTools, clear Network and select local files. Importing, filtering, labeling, saving exclusions, and CSV export must cause no app network requests. Opening Instagram is an explicit external navigation. Reload or Clear session must remove imported data and kept labels. Do not use DevTools exports containing personal data in bug reports.
13. **Responsive layout:** test widths around 390, 760, 1024, and 1440 pixels. Use browser zoom at 200%. Confirm navigation, username labels, hints, filters, selection, dialogs, and pagination remain usable, without horizontal page scrolling.
14. **Keyboard:** Tab through the page, use Space for checkboxes and Enter for buttons, use native select keys, and close dialogs with Escape. Verify visible focus and sensible dialog focus return. Test with a screen reader before claiming accessibility conformance.

## Product limits

Account type, account size, professional status, and whether an account is currently following you cannot be established from a username. The app intentionally does not scrape profiles or use unofficial Instagram APIs. A missing username hint does not imply an account is personal. Exclusion files have no account identifier; use the file for the same Instagram account. An independently reviewed security/accessibility pass and successful browser acceptance testing are still required before making audit or conformance claims.

## Name and profile-link checks

Verify imported explicit display-name metadata renders above @username as text, including Unicode and quotes. Handles-only exports must say Name not in export and offer Add name. Add/Edit name must update search and CSV, reject no input beyond the 100-character limit, and clear on session reset. CSV names beginning with spreadsheet formula markers are prefixed and quoted. For a real import, click the @username and the Open Instagram to unfollow action and confirm each opens the correct encoded Instagram profile in a new tab. Finish unfollowing manually in Instagram. Sample accounts must stay fictional and show the sample dialog instead. Saved exclusions currently persist usernames and categories only, not manual names.
