import {parseExport, compare, KEEP_CATEGORIES, suggestCategory, reviewCandidates, parseExclusions, cleanDisplayName, csvCell} from './core.mjs';
const $ = selector => document.querySelector(selector);
const PAGE_SIZE = 50;
let data = null, filter = 'notback', sample = false, page = 0, importVersion = 0;
const queue = new Set(), selected = new Set(), kept = new Map(), displayNames = new Map();
const titles = {notback:'Not following you back', fans:'You don’t follow back', mutual:'Mutual connections', queue:'Review queue', kept:'Kept accounts'};
const descriptions = {
 notback:'Open a profile, then choose Following → Unfollow on Instagram. Kept accounts are excluded.',
 fans:'Accounts in your followers that you aren’t following.',
 mutual:'You both follow each other.',
 queue:'Open a profile, unfollow on Instagram, then mark it reviewed.',
 kept:'These accounts stay out of your review list. Restore any account whenever you like.'
};
function list() {
 if (filter === 'queue') return [...queue];
 if (filter === 'kept') return [...kept.keys()];
 return filter === 'notback' ? reviewCandidates(data?.notback || [], kept) : data?.[filter] || [];
}
function visible() {
 const query = $('#search').value.trim().toLowerCase();
 const hintFilter = filter === 'notback' ? $('#hintFilter').value : 'all';
 return list().filter(user => {
  const hint = suggestCategory(user);
  return (user.includes(query) || (displayNames.get(user) || '').toLowerCase().includes(query)) && (hintFilter === 'all' || hintFilter === 'any' && hint || hintFilter === 'unknown' && !hint || hintFilter === hint);
 }).sort((a,b) => $('#sort').value === 'asc' ? a.localeCompare(b) : b.localeCompare(a));
}
function button(text, action, className = 'text-button') {
 const element = document.createElement('button');
 element.className = className; element.textContent = text; element.onclick = action;
 return element;
}
function setStatus(message) { $('#listStatus').textContent = message; }
function keepUsers(users, category) {
 const candidates = new Set(data?.notback || []);
 let count = 0;
 for (const user of users) if (candidates.has(user)) {kept.set(user, category); queue.delete(user); count++;}
 selected.clear(); render();
 setStatus(`${count} account${count === 1 ? '' : 's'} kept out of the review list. Find them under Kept accounts. Save exclusions to reuse your choices later.`);
}
function restoreUsers(users) {
 let count = 0;
 for (const user of users) if (kept.delete(user)) count++;
 selected.clear(); render();
 setStatus(`${count} account${count === 1 ? '' : 's'} restored to the non-followers list.`);
}
function accountRow(user) {
 const row = document.createElement('div'); row.className = 'person';
 const label = document.createElement('label');
 const check = document.createElement('input'); check.type = 'checkbox'; check.checked = selected.has(user);
 check.setAttribute('aria-label', 'Select ' + user);
 check.onchange = () => {check.checked ? selected.add(user) : selected.delete(user); updateSelection();};
 const avatar = document.createElement('span'); avatar.className = 'avatar'; avatar.textContent = user.slice(0,2).toUpperCase();
 const identity = document.createElement('span'); identity.className = 'account-identity';
 const name = document.createElement(sample ? 'span' : 'a'); name.className = 'username'; name.textContent = '@' + user;
 if (!sample) {name.href = 'https://www.instagram.com/' + encodeURIComponent(user) + '/'; name.target = '_blank'; name.rel = 'noopener noreferrer'; name.referrerPolicy = 'no-referrer';}
 const fullName = document.createElement('strong'); fullName.className = 'display-name'; fullName.textContent = displayNames.get(user) || 'Name not in export';
 const edit = button(displayNames.has(user) ? 'Edit name' : 'Add name', () => {
  const content = document.createElement('div');
  const copy = document.createElement('p'); copy.textContent = `Set a local display name for @${user}. This label is not verified and stays in this tab until you clear or reload it. Instagram exports may contain usernames only.`;
  const input = document.createElement('input'); input.type = 'text'; input.maxLength = 100; input.value = displayNames.get(user) || ''; input.setAttribute('aria-label', 'Display name'); input.className = 'name-input';
  const save = button('Save name', () => {const value = cleanDisplayName(input.value); value ? displayNames.set(user, value) : displayNames.delete(user); $('#info').close(); render();}, 'button primary');
  content.append(copy, input, save); $('#infoTitle').textContent = 'Display name'; $('#infoBody').replaceChildren(content); $('#info').showModal(); input.focus();
 }, 'text-button edit-name');
 identity.append(fullName, name, edit); label.append(check, avatar, identity);
 const relation = document.createElement('div'); relation.className = 'connection-detail';
 const badge = document.createElement('span'); badge.className = 'relationship';
 badge.textContent = filter === 'kept' ? 'Kept · ' + kept.get(user) : filter === 'fans' ? 'Follows you' : filter === 'mutual' ? 'Mutual' : 'Not following back';
 relation.append(badge);
 const hint = suggestCategory(user);
 if (hint && (filter === 'notback' || filter === 'queue')) {
  const note = document.createElement('small'); note.className = 'username-hint'; note.textContent = `Possible ${hint.toLowerCase()} · username hint`; relation.append(note);
 }
 const action = document.createElement('div'); action.className = 'row-action';
 if (sample) {
  action.append(button('Sample profile', () => show('Sample data', '<p>These are fictional accounts. Import your own export to open real profiles.</p>')));
 } else {
  const link = document.createElement('a'); link.className = 'profile'; link.textContent = 'Open Instagram to unfollow'; link.title = 'On Instagram: Following → Unfollow';
  link.target = '_blank'; link.rel = 'noopener noreferrer'; link.referrerPolicy = 'no-referrer';
  link.href = 'https://www.instagram.com/' + encodeURIComponent(user) + '/'; action.append(link);
 }
 if (filter === 'notback' || filter === 'queue') action.append(button('Keep…', () => {
  const form = document.createElement('div');
  const copy = document.createElement('p'); copy.textContent = `Keep @${user} out of your review list. This changes only Followclear; you will still follow the account on Instagram.`;
  const label = document.createElement('label'); label.textContent = 'Account label ';
  const select = document.createElement('select'); select.setAttribute('aria-label', 'Account label');
  for (const category of KEEP_CATEGORIES) {const option = document.createElement('option'); option.value = category; option.textContent = category; select.append(option);}
  select.value = hint || 'Other'; label.append(select);
  const save = button('Keep account', () => {keepUsers([user], select.value); $('#info').close();}, 'button primary');
  form.append(copy, label, save);
  $('#infoTitle').textContent = 'Keep an account'; $('#infoBody').replaceChildren(form); $('#info').showModal();
 }));
 if (filter === 'kept') action.append(button('Restore to list', () => restoreUsers([user])));
 if (filter === 'queue') action.append(button('Mark reviewed', () => {queue.delete(user); selected.delete(user); render(); setStatus(`@${user} marked reviewed. Instagram status has not been verified.`);}));
 row.append(label, relation, action); return row;
}
function render() {
 for (const key of ['notback','fans','mutual']) $('#' + key + 'Count').textContent = data ? (key === 'notback' ? reviewCandidates(data.notback, kept).length : data[key].length).toLocaleString() : '—';
 document.querySelectorAll('.stat').forEach(element => element.classList.toggle('selected', element.dataset.filter === filter));
 $('#listTitle').textContent = titles[filter];
 $('#listSubtitle').textContent = data ? descriptions[filter] : 'Import your files to see your connections.';
 for (const [id, active] of [['overview', !['queue','kept'].includes(filter)], ['queueNav', filter === 'queue'], ['keptNav', filter === 'kept']]) $('#' + id).classList.toggle('active', active);
 $('#queueBadge').textContent = queue.size; $('#keptBadge').textContent = kept.size;
 $('#pageName').textContent = ['queue','kept'].includes(filter) ? titles[filter] : 'Overview';
 $('#sampleLabel').hidden = !sample; $('#clear').hidden = !data;
 $('#keepPanel').hidden = !data || filter !== 'notback'; $('#exclusionTools').hidden = !data;
 $('#keptSummary').textContent = `${kept.size} kept out · ${data?.notback.length || 0} non-mutual in original export`;
 $('#saveKept').disabled = !kept.size;
 const users = visible(), pages = Math.max(1, Math.ceil(users.length / PAGE_SIZE));
 page = Math.max(0, Math.min(page, pages - 1));
 $('#rows').replaceChildren(...users.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).map(accountRow));
 $('#empty').hidden = users.length > 0;
 if (!users.length) {
  $('#empty h3').textContent = !data ? 'A fresh perspective starts here' : filter === 'queue' ? 'Your queue is clear' : filter === 'kept' ? 'No kept accounts yet' : 'No accounts to show';
  $('#empty p').textContent = !data ? 'Add your export above, or explore with sample data.' : $('#search').value || $('#hintFilter').value !== 'all' && filter === 'notback' ? 'Try another username or hint filter.' : filter === 'queue' ? 'Select accounts in “Not following you back” to review them here.' : filter === 'kept' ? 'Choose Keep on an account, or select several accounts and use Keep selected.' : 'No accounts match this filter in your imported snapshot.';
 }
 $('#count').textContent = data ? `${users.length.toLocaleString()} accounts · ${selected.size} selected` : 'No accounts loaded';
 $('#pagination').hidden = pages <= 1;
 $('#pageInfo').textContent = `Page ${page + 1} of ${pages}`; $('#prevPage').disabled = page === 0; $('#nextPage').disabled = page + 1 === pages;
 $('#download').disabled = !users.length;
 $('#addQueue').hidden = filter !== 'notback'; $('#restoreSelected').hidden = filter !== 'kept';
 updateSelection();
}
function updateSelection() {
 const users = visible();
 $('#selectAll').checked = users.length > 0 && users.every(user => selected.has(user));
 $('#selectAll').indeterminate = users.some(user => selected.has(user)) && !$('#selectAll').checked;
 $('#addQueue').disabled = !selected.size; $('#keepSelected').disabled = !selected.size; $('#restoreSelected').disabled = !selected.size;
 $('#selectedCount').textContent = selected.size ? '(' + selected.size + ')' : '';
 if (data) $('#count').textContent = `${users.length.toLocaleString()} accounts · ${selected.size} selected`;
}
function show(title, html) { $('#infoTitle').textContent = title; $('#infoBody').innerHTML = html; $('#info').showModal(); }
const guide = '<ol><li>In Instagram, open <strong>Accounts Center → Your information and permissions → Export your information</strong> (sometimes called Download your information).</li><li>Choose your Instagram profile and export to your device. Select <strong>Followers and following</strong>, the <strong>All time</strong> date range, and <strong>JSON</strong> format.</li><li>Download and extract the ZIP. Select <strong>following.json and every followers_*.json file together</strong>.</li><li>Use username hints to find possible creators or businesses, then label and <strong>Keep</strong> any accounts you enjoy. Hints are not verified account types.</li><li>Save exclusions as a local file to reuse them. Import your next Instagram export first, then load the exclusions for that same account.</li><li>Add remaining accounts to your review queue and open their Instagram profiles to unfollow manually.</li></ol><p>Include every follower file from the same account and export, using All time. This is a snapshot, not live account status. Select all includes every matching account across pages.</p>';
$('#help').onclick = $('#exportHelp').onclick = () => show('From export to clarity', guide);
$('#privacyLink').onclick = () => show('Your data stays with you', '<p>Files are read into this tab’s memory. Followclear has no data upload endpoint, analytics, tracking pixels, external fonts, or Instagram login.</p><p>No imported data or labels are stored in browser storage. Clear session or reload to discard them. Original files, downloaded CSVs, and saved exclusions remain on your device. Exclusions contain usernames and your labels; keep them private.</p><p>Username hints are computed locally. No profile lookup or account-type verification happens. Opening a profile explicitly contacts Instagram without sending the app URL as a referrer.</p><p>A content security policy blocks application network connections. Hosting may involve ordinary access logs. Browser extensions and a compromised device are outside the app’s control; absolute security cannot be guaranteed.</p>');
$('#closeInfo').onclick = $('#doneInfo').onclick = () => $('#info').close();
$('#choose').onclick = () => $('#files').click();
function resetData(next, isSample) {
 if ($('#info').open) $('#info').close();
 $('#infoBody').replaceChildren(); $('#infoTitle').textContent = '';
 data = next; sample = isSample; queue.clear(); kept.clear(); selected.clear(); displayNames.clear(); filter = 'notback'; page = 0;
 $('#search').value = ''; $('#hintFilter').value = 'all'; setStatus(''); render();
}
async function importFiles(files) {
 if (!files.length) return;
 const version = ++importVersion;
 $('#message').textContent = 'Reading files locally…'; $('#choose').disabled = true;
 try {
  if (files.length > 200 || files.reduce((size,file) => size + file.size, 0) > 50*1024*1024) throw new Error('Please select up to 200 JSON files, totaling no more than 50 MB.');
  const all = {followers:new Set(), following:new Set()}, seen = new Set(), names = new Set(), importedNames = new Map();
  for (const file of files) {
   if (names.has(file.name.toLowerCase())) throw new Error('Duplicate filenames found. Use one account’s export at a time.');
   names.add(file.name.toLowerCase());
   let json; try {json = JSON.parse(await file.text());} catch {throw new Error('A selected file is not valid JSON. Extract the ZIP and select the JSON files inside.');}
   const parsed = parseExport(json, file.name); seen.add(parsed.kind); for (const [user,name] of parsed.displayNames) importedNames.set(user,name);
   for (const user of parsed.users) all[parsed.kind].add(user);
  }
  if (seen.size !== 2) throw new Error('Select following.json and all followers_*.json files together. Your current session has been kept.');
  if (version !== importVersion) return;
  resetData(compare(all.followers,all.following), false);
  for (const [user,name] of importedNames) displayNames.set(user,name);
  render();
  $('#message').textContent = `Loaded ${all.followers.size.toLocaleString()} followers and ${all.following.size.toLocaleString()} following from ${files.length} files. Check all follower parts are included. Load saved exclusions for this account if you have them.`;
 } catch (error) {if (version === importVersion) $('#message').textContent = error.message;}
 finally {if (version === importVersion) {$('#files').value = ''; $('#choose').disabled = false;}}
}
$('#files').onchange = event => importFiles([...event.target.files]);
for (const event of ['dragenter','dragover']) $('#drop').addEventListener(event, event => {event.preventDefault(); $('#drop').classList.add('drag');});
$('#drop').ondragleave = () => $('#drop').classList.remove('drag');
$('#drop').ondrop = event => {event.preventDefault(); $('#drop').classList.remove('drag'); importFiles([...event.dataTransfer.files]);};
$('#demo').onclick = () => {
 importVersion++; $('#choose').disabled = false;
 resetData(compare(new Set(['alex.rivers','studio.maya','oliveandink','noah.travels','sundayswithsam','the.green.room','emily.creates']), new Set(['alex.rivers','studio.maya','oliveandink','noah.travels','atlas.studio','daily.designs','jules.artist','mila.outdoors','weekend.company','wildflower.cafe'])), true);
 for (const [user,name] of [['alex.rivers','Alex Rivers'],['jules.artist','Jules · Artist'],['wildflower.cafe','Wildflower Café'],['atlas.studio','Atlas Studio'],['daily.designs','Daily Designs'],['weekend.company','Weekend Company']]) displayNames.set(user,name);
 render();
 $('#message').textContent = 'Fictional sample accounts. Try keeping a creator or business, then restore it under Kept accounts.';
};
function changeFilter(next) {filter = next; selected.clear(); page = 0; $('#search').value = ''; $('#hintFilter').value = 'all'; setStatus(''); render();}
document.querySelectorAll('.stat').forEach(element => element.onclick = () => changeFilter(element.dataset.filter));
$('#queueNav').onclick = () => changeFilter('queue'); $('#keptNav').onclick = () => changeFilter('kept'); $('#overview').onclick = () => changeFilter('notback');
for (const id of ['search','hintFilter']) $('#' + id).addEventListener(id === 'search' ? 'input' : 'change', () => {selected.clear(); page = 0; render();});
$('#sort').onchange = () => {page = 0; render();};
$('#selectAll').onchange = event => {for (const user of visible()) event.target.checked ? selected.add(user) : selected.delete(user); render();};
$('#keepSelected').onclick = () => keepUsers([...selected], $('#keepCategory').value);
$('#restoreSelected').onclick = () => restoreUsers([...selected]);
$('#addQueue').onclick = () => {
 for (const user of selected) if (!kept.has(user)) queue.add(user);
 changeFilter('queue');
 show('Review on Instagram', '<p>Open each profile, check the current connection, and use Instagram’s Following menu to unfollow.</p><p><strong>Followclear cannot unfollow accounts for you.</strong> Mark reviewed records progress in this tab; it does not change Instagram or the imported snapshot. You can also Keep an account here to remove it from the queue.</p>');
};
$('#prevPage').onclick = () => {page--; render();}; $('#nextPage').onclick = () => {page++; render();};
function download(text, type, filename) {
 const url = URL.createObjectURL(new Blob([text], {type})); const anchor = document.createElement('a'); anchor.href = url; anchor.download = filename; anchor.click(); setTimeout(() => URL.revokeObjectURL(url), 1000);
}
$('#download').onclick = () => {
 const csv = 'display_name,username,profile_url,list,user_label,username_hint\r\n' + visible().map(user => [displayNames.get(user) || '', user, `https://www.instagram.com/${user}/`, filter, kept.get(user) || '', suggestCategory(user) || ''].map(csvCell).join(',')).join('\r\n');
 download(csv, 'text/csv;charset=utf-8', `followclear-${sample ? 'sample-' : ''}${filter}.csv`);
};
$('#saveKept').onclick = () => {
 const accounts = [...kept].map(([username,category]) => ({username,category}));
 download(JSON.stringify({format:'followclear-exclusions',version:1,accounts}, null, 2), 'application/json', `followclear-${sample ? 'sample-' : ''}exclusions.json`);
 setStatus('Exclusions saved locally. This file contains usernames and labels; keep it private.');
};
$('#loadKept').onclick = () => $('#keptFile').click();
$('#keptFile').onchange = async event => {
 const file = event.target.files[0], version = importVersion;
 if (!file || !data) return;
 try {
  if (file.size > 10*1024*1024) throw new Error('Exclusions files must be no larger than 10 MB.');
  const parsed = parseExclusions(JSON.parse(await file.text()), new Set(data.notback));
  if (version !== importVersion) return;
  for (const [user,category] of parsed.kept) {kept.set(user,category); queue.delete(user);}
  selected.clear(); render();
  setStatus(`Loaded ${parsed.kept.size} exclusions; skipped ${parsed.skipped} accounts absent from the current non-mutual list. Use exclusions from this same Instagram account.`);
 } catch (error) {if (version === importVersion) setStatus('Could not load exclusions. ' + error.message);}
 finally {$('#keptFile').value = '';}
};
function clearSession() {importVersion++; resetData(null,false); $('#choose').disabled = false; $('#files').value = ''; $('#keptFile').value = ''; $('#message').textContent = 'Session cleared. Imported data and exclusions have been discarded from the app.';}
$('#clear').onclick = clearSession;
window.addEventListener('pagehide', () => {importVersion++; data = null; sample = false; queue.clear(); kept.clear(); selected.clear(); displayNames.clear(); $('#rows').replaceChildren(); $('#infoBody').replaceChildren(); $('#infoTitle').textContent = '';});
window.addEventListener('pageshow', event => {if (event.persisted) clearSession();});
render();
