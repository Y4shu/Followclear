export function parseExport(data, filename) {
 const name=filename.split('/').pop().toLowerCase();
 const kind=/^followers(?:_\d+)?\.json$/.test(name)?'followers':/^following(?:_\d+)?\.json$/.test(name)?'following':null;
 if(!kind) throw new Error('Choose only following.json and followers_*.json files from your export.');
 const entries=Array.isArray(data)?data:data?.[kind==='following'?'relationships_following':'relationships_followers'];
 if(!Array.isArray(entries)) throw new Error(`${name} has an unrecognized structure. Request a JSON export from Instagram.`);
 const users=new Set(), displayNames=new Map();
 for(const row of entries){
 const values=row?.string_list_data;
 if(!Array.isArray(values)) throw new Error(`${name} contains an invalid account record.`);
 let found=false;
 for(const item of values){const candidate=item?.value || (kind==='following'?row.title:'');if(typeof candidate!=='string'||!candidate.trim())continue;const user=candidate.trim().toLowerCase();if(!/^[a-z0-9._]{1,30}$/.test(user))throw new Error(`${name} contains an invalid username.`);users.add(user);found=true;}
 if(!found && typeof row.title==='string' && kind==='following' && /^[a-zA-Z0-9._]{1,30}$/.test(row.title)){users.add(row.title.toLowerCase());found=true;}
 if(!found)throw new Error(`${name} contains an account without a usable username.`);
 const displayName=cleanDisplayName(row.display_name || row.full_name || row.name || row.string_map_data?.Name?.value);
 if(displayName) for(const item of values.length?values:[{}]) {
  const user=(item?.value || row.title || '').trim().toLowerCase();
  if(users.has(user)) displayNames.set(user,displayName);
 }
 }
 return {kind,users,displayNames};
}
export function compare(followers,following){return {notback:[...following].filter(u=>!followers.has(u)),fans:[...followers].filter(u=>!following.has(u)),mutual:[...following].filter(u=>followers.has(u))};}

// Hints describe words in a handle, never a verified Instagram account type.
export const KEEP_CATEGORIES = ['Creator', 'Business', 'Company', 'Artist', 'Other'];
export function suggestCategory(username) {
 const parts = username.toLowerCase().split(/[._]+/);
 const matches = words => parts.some(part => words.includes(part));
 if (matches(['artist', 'art', 'music', 'musician', 'singer', 'band', 'film', 'films', 'photography', 'photo', 'illustration'])) return 'Artist';
 if (matches(['company', 'inc', 'corp', 'corporation', 'ltd', 'group'])) return 'Company';
 if (matches(['shop', 'store', 'cafe', 'coffee', 'bakery', 'restaurant', 'boutique', 'salon', 'studio', 'agency'])) return 'Business';
 if (matches(['creator', 'creates', 'blog', 'blogger', 'vlog', 'design', 'designs', 'travels'])) return 'Creator';
 return null;
}
export function reviewCandidates(notback, kept) {
 return notback.filter(user => !kept.has(user));
}
export function parseExclusions(payload, allowedUsers) {
 if (payload?.format !== 'followclear-exclusions' || payload.version !== 1 || !Array.isArray(payload.accounts) || payload.accounts.length > 100000) throw new Error('Choose a Followclear exclusions JSON file (version 1).');
 const kept = new Map();
 let skipped = 0;
 for (const account of payload.accounts) {
  if (typeof account?.username !== 'string' || !/^[a-zA-Z0-9._]{1,30}$/.test(account.username) || !KEEP_CATEGORIES.includes(account.category)) throw new Error('The exclusions file contains an invalid username or category.');
  const username = account.username.toLowerCase();
  if (allowedUsers.has(username)) kept.set(username, account.category); else skipped++;
 }
 return {kept, skipped};
}

export function cleanDisplayName(value) {
 return typeof value === 'string' ? value.replace(/[\u0000-\u001f\u007f]/g, '').trim().slice(0,100) : '';
}
export function csvCell(value) {
 let text=String(value ?? '');
 if (/^[\s]*[=+@-]/.test(text)) text="'"+text;
 return '"'+text.replace(/"/g,'""')+'"';
}
