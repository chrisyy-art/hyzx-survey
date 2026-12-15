import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {randomBytes,scryptSync,randomUUID} from 'node:crypto';
import {tmpdir} from 'node:os';
import path from 'node:path';
const data=await mkdtemp(path.join(tmpdir(),'feedback-test-'));const base='http://127.0.0.1:4187';const prefix=process.env.BASE_PATH||'';const password='local-integration-test-only';const salt=randomBytes(16).toString('hex');const hash=salt+':'+scryptSync(password,salt,64).toString('hex');
let child,cookie='';
async function start(){child=spawn(process.execPath,['dist/server.mjs'],{env:{...process.env,PORT:'4187',HOST:'127.0.0.1',PUBLIC_ORIGIN:base,BASE_PATH:prefix,ADMIN_PASSWORD_HASH:hash,DATA_DIR:data},stdio:['ignore','ignore','inherit']});for(let i=0;i<40;i++){try{if((await fetch(base+prefix+'/healthz')).ok)return}catch{}await new Promise(r=>setTimeout(r,100))}throw new Error('Preview did not start')}
async function stop(){if(!child)return;const p=child;child=null;await new Promise(r=>{p.once('exit',r);p.kill('SIGTERM')})}
async function request(p,{method='GET',body,admin=false,origin=base,headers={}}={}){return fetch(base+prefix+p,{method,headers:{Origin:origin,...(body!==undefined?{'Content-Type':'application/json'}:{}),...(admin?{Cookie:cookie}:{}),...headers},body:body===undefined?undefined:JSON.stringify(body)})}
try{await start();assert.equal((await request('/')).status,200);const js=await request('/assets/app.js');assert.equal(js.status,200);assert.match(await js.text(),/createElement|jsx|react/i);
assert.equal((await request('/api/admin/responses')).status,403);assert.equal((await request('/api/admin/responses',{headers:{'oai-authenticated-user-email':'fake@owner','oai-authenticated-user-id':'fake'}})).status,403);
assert.equal((await request('/api/admin/login',{method:'POST',body:{password:'wrong'}})).status,401);
const login=await request('/api/admin/login',{method:'POST',body:{password}});assert.equal(login.status,200);cookie=login.headers.get('set-cookie').split(';')[0];assert.match(login.headers.get('set-cookie'),/HttpOnly; SameSite=Strict/);
for(const [slug,option] of [['web3','资金侧调研（家办）'],['minigames','Rezona 公司调研'],['ai-hardware','医疗可穿戴设备行业探索']]){const body={id:randomUUID(),survey:slug,answers:{q1:'满意',q2:'有较好参考价值',q3:slug==='minigames'?[option,'Loopit公司调研','TapTap公司调研']:[option],q4:['响应更快'],q5:'=CSV test 中文'}};assert.equal((await request('/api/submit',{method:'POST',body})).status,201);assert.equal((await request('/api/submit',{method:'POST',body})).status,200);assert.equal((await request('/api/submit',{method:'POST',body:{...body,id:randomUUID()},origin:'https://bad.invalid'})).status,403);}
const legacyAnswers={q1:'满意',q2:'有重要参考价值',q3:['Rezona 公司调研'],q4:['响应更快'],q5:'legacy compatibility fixture'};
const legacyId=randomUUID();assert.equal((await request('/api/submit',{method:'POST',body:{id:legacyId,survey:'minigames',answers:legacyAnswers}})).status,201);
let legacyList=await (await request('/api/admin/responses',{admin:true})).json();assert.equal(legacyList.responses.find(r=>r.id===legacyId).answers.q2,'有较好参考价值');
assert.equal((await request('/api/admin/responses',{method:'DELETE',admin:true,body:{id:legacyId}})).status,200);
const legacyDb=new DatabaseSync(path.join(data,'feedback.sqlite'));legacyDb.prepare('INSERT INTO responses(id,survey,answers,created_at) VALUES(?,?,?,?)').run(legacyId,'minigames',JSON.stringify(legacyAnswers),Date.now());
legacyList=await (await request('/api/admin/responses',{admin:true})).json();assert.equal(legacyList.responses.find(r=>r.id===legacyId).answers.q2,'有较好参考价值');
const legacyCsv=await (await request('/api/admin/export',{admin:true})).text();assert.ok(legacyCsv.includes('有较好参考价值'));assert.ok(!legacyCsv.includes('有重要参考价值'));
assert.equal(JSON.parse(legacyDb.prepare('SELECT answers FROM responses WHERE id=?').get(legacyId).answers).q2,'有重要参考价值');legacyDb.close();
assert.equal((await request('/api/admin/responses',{method:'DELETE',admin:true,body:{id:legacyId}})).status,200);
for(const slug of ['web3','minigames','ai-hardware']){const {survey}=await (await request('/api/surveys/'+slug)).json();assert.ok(survey.questions[1].options.includes('有较好参考价值'));assert.ok(!survey.questions[1].options.includes('有重要参考价值'));if(slug==='minigames'){assert.ok(survey.questions[2].options.includes('Loopit公司调研'));assert.ok(survey.questions[2].options.includes('TapTap公司调研'));}}
let list=await (await request('/api/admin/responses',{admin:true})).json();assert.equal(list.total,3);const id=list.responses[0].id;
const csv=await (await request('/api/admin/export',{admin:true})).text();assert.match(csv,/'=CSV test/);
assert.equal((await request('/api/admin/settings',{method:'POST',admin:true,body:{slug:'web3',closed:true}})).status,200);assert.equal((await (await request('/api/surveys/web3')).json()).closed,true);
const body={id:randomUUID(),survey:'web3',answers:{q1:'满意',q2:'有较好参考价值',q3:['资金侧调研（家办）'],q4:['响应更快'],q5:''}};assert.equal((await request('/api/submit',{method:'POST',body})).status,409);
assert.equal((await request('/api/admin/responses',{method:'DELETE',body:{id}})).status,403);assert.equal((await request('/api/admin/responses',{method:'DELETE',admin:true,body:{id},origin:'https://bad.invalid'})).status,403);
assert.equal((await request('/api/admin/responses',{method:'DELETE',admin:true,body:{id}})).status,200);assert.equal((await request('/api/admin/responses',{method:'DELETE',admin:true,body:{id}})).status,404);
await stop();await start();list=await (await request('/api/admin/responses',{admin:true})).json();assert.equal(list.total,2);assert.equal((await (await request('/api/surveys/web3')).json()).closed,true);
assert.equal((await request('/api/admin/logout',{method:'POST',admin:true})).status,200);assert.equal((await request('/api/admin/responses',{admin:true})).status,403);
console.log('PASS: pages/assets, standalone password login, forged identity rejected, three surveys, retry deduplication, CSRF, CSV, pause, delete, restart persistence, session/logout');
}finally{await stop();await rm(data,{recursive:true,force:true})}
