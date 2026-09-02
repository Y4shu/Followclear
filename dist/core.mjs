export function parseExport(data, filename) {
 const name=filename.split('/').pop().toLowerCase();
 const kind=/^followers(?:_\d+)?\.json$/.test(name)?'followers':/^following(?:_\d+)?\.json$/.test(name)?'following':null;
 if(!kind) throw new Error('Choose only following.json and followers_*.json files from your export.');
 const entries=Array.isArray(data)?data:data?.[kind==='following'?'relationships_following':'relationships_followers'];
 if(!Array.isArray(entries)) throw new Error(`${name} has an unrecognized structure. Request a JSON export from Instagram.`);
 const users=new Set();
 for(const row of entries){
 const values=row?.string_list_data;
 if(!Array.isArray(values)) throw new Error(`${name} contains an invalid account record.`);
 let found=false;
 for(const item of values){const candidate=item?.value || (kind==='following'?row.title:'');if(typeof candidate!=='string'||!candidate.trim())continue;const user=candidate.trim().toLowerCase();if(!/^[a-z0-9._]{1,30}$/.test(user))throw new Error(`${name} contains an invalid username.`);users.add(user);found=true;}
 if(!found && typeof row.title==='string' && kind==='following' && /^[a-zA-Z0-9._]{1,30}$/.test(row.title)){users.add(row.title.toLowerCase());found=true;}
 if(!found)throw new Error(`${name} contains an account without a usable username.`);
 }
 return {kind,users};
}
export function compare(followers,following){return {notback:[...following].filter(u=>!followers.has(u)),fans:[...followers].filter(u=>!following.has(u)),mutual:[...following].filter(u=>followers.has(u))};}
