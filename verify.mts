import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { spawnSync } from 'node:child_process';
import assert from 'node:assert/strict';
const root=import.meta.dirname;
const pages=['courses.html','index.html','about.html','services.html','projects.html','contact.html','privacy.html','404.html','games/about.html'];
for(const filename of pages){const p=resolve(root,filename);const s=readFileSync(p,'utf8');assert.match(s,/<meta name="viewport"/);assert.match(s,/<\/html>/);assert.doesNotMatch(s,/<\?php/);for(const m of s.matchAll(/(?:href|src)="([^"#]+)"/g)){const ref=m[1];if(/^(?:https?:|tel:|mailto:|data:|blob:|\/\/)/i.test(ref))continue;const local=ref.split(/[?#]/)[0];if(!local||local.startsWith('#'))continue;assert(existsSync(resolve(dirname(p),local)),`${filename}: missing ${local}`);}}
const data=JSON.parse(readFileSync(resolve(root,'games/about.json'),'utf8'));assert.equal(data.schema_version,1);assert(data.games.length>=3);assert.equal(new Set(data.games.map((g:{id:string})=>g.id)).size,data.games.length);assert(existsSync(resolve(root,'SpaceGrotesk-LICENSE.txt')));assert.equal(readFileSync(resolve(root,'SpaceGrotesk.woff2')).subarray(0,4).toString(),'wOF2');assert.equal(readFileSync(resolve(root,'assets/Vazirmatn.woff2')).subarray(0,4).toString(),'wOF2');for(const script of ['quantix-v3.js','games/about.js','assets/course-registration.js','course-worker.js']){const p=spawnSync(process.execPath,['--check',resolve(root,script)],{encoding:'utf8'});assert.equal(p.status,0,p.stderr);}
console.log(`Verified ${pages.length} pages, all relative assets, 2 fonts, JSON schema and browser scripts.`);
