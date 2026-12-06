import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parseExport,compare} from '../dist/core.mjs';
test('multiple follower parts classify normalized and deduplicated connections',()=>{
 const followers=new Set();
 for(const filename of ['followers_1.json','followers_2.json'])for(const name of parseExport([{string_list_data:[{value:filename.includes('_1')?'ALICE':'bob'}]},{string_list_data:[{value:'Alice'}]}],filename).users)followers.add(name);
 const following=parseExport({relationships_following:[{title:'alice',string_list_data:[{value:'alice'}]},{title:'cora',string_list_data:[]}]},'following.json').users;
 assert.deepEqual(compare(followers,following),{notback:['cora'],fans:['bob'],mutual:['alice']});
});
test('rejects unexpected files, malformed structures and unsafe usernames',()=>{
 assert.throws(()=>parseExport([],'messages.json'));
 assert.throws(()=>parseExport({},'following.json'));
 assert.throws(()=>parseExport([{string_list_data:[{value:'<script>'}]}],'followers_1.json'));
 assert.throws(()=>parseExport([{string_list_data:[]}],'followers_1.json'));
});
test('empty complete exports have no connections',()=>{
 assert.deepEqual(compare(parseExport([],'followers_1.json').users,parseExport({relationships_following:[]},'following.json').users),{notback:[],fans:[],mutual:[]});
});

import {suggestCategory, reviewCandidates, parseExclusions} from '../dist/core.mjs';
test('username hints are tentative and unknown names remain unknown', () => {
 assert.equal(suggestCategory('wildflower.cafe'), 'Business');
 assert.equal(suggestCategory('jules.artist'), 'Artist');
 assert.equal(suggestCategory('weekend.company'), 'Company');
 assert.equal(suggestCategory('daily.designs'), 'Creator');
 assert.equal(suggestCategory('alex.rivers'), null);
 assert.equal(suggestCategory('artemis'), null);
 assert.equal(suggestCategory('CAFE.OLIVE'), 'Business');
});
test('keeping accounts excludes them without changing the original snapshot', () => {
 const original = ['wildflower.cafe', 'alex.rivers'];
 const kept = new Map([['wildflower.cafe', 'Business']]);
 assert.deepEqual(reviewCandidates(original, kept), ['alex.rivers']);
 assert.deepEqual(original, ['wildflower.cafe', 'alex.rivers']);
 kept.delete('wildflower.cafe');
 assert.deepEqual(reviewCandidates(original, kept), original);
});
test('saved exclusions normalize and only apply to current non-mutual accounts', () => {
 const result = parseExclusions({format:'followclear-exclusions',version:1,accounts:[
  {username:'WILDFLOWER.CAFE',category:'Business'},
  {username:'someone.else',category:'Other'},
  {username:'wildflower.cafe',category:'Creator'}
 ]}, new Set(['wildflower.cafe']));
 assert.deepEqual([...result.kept], [['wildflower.cafe','Creator']]);
 assert.equal(result.skipped, 1);
});
test('invalid exclusions are rejected atomically', () => {
 const allowed = new Set(['alex.rivers']);
 assert.throws(() => parseExclusions({version:1,accounts:[]}, allowed));
 assert.throws(() => parseExclusions({format:'followclear-exclusions',version:2,accounts:[]}, allowed));
 assert.throws(() => parseExclusions({format:'followclear-exclusions',version:1,accounts:[{username:'<script>',category:'Other'}]}, allowed));
 assert.throws(() => parseExclusions({format:'followclear-exclusions',version:1,accounts:[{username:'alex.rivers',category:'Verified creator'}]}, allowed));
});

import {cleanDisplayName, csvCell} from '../dist/core.mjs';
test('display names are optional; username titles are never presented as full names', () => {
 const result = parseExport({relationships_following:[{title:'wildflower.cafe',display_name:'Wildflower Café',string_list_data:[{value:'wildflower.cafe'}]},{title:'alex.rivers',string_list_data:[{value:'alex.rivers'}]}]},'following.json');
 assert.equal(result.displayNames.get('wildflower.cafe'), 'Wildflower Café');
 assert.equal(result.displayNames.has('alex.rivers'), false);
});
test('manual display names are bounded and CSV names cannot become spreadsheet formulas', () => {
 assert.equal(cleanDisplayName('  Alex\nRivers  '), 'AlexRivers');
 assert.equal(cleanDisplayName('x'.repeat(200)).length, 100);
 assert.equal(csvCell('=HYPERLINK("bad")'), '"\'=HYPERLINK(""bad"")"');
 assert.equal(csvCell('Café, "Olive"'), '"Café, ""Olive"""');
});
