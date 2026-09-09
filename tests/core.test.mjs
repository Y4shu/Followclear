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
