import http from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {createHash,randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {promisify} from 'node:util';
import {mkdirSync,readFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {surveys,findSurvey,validate,buildBasePath,normalizeReferenceValue} from './shared.mjs';
const root=path.dirname(fileURLToPath(import.meta.url));
const PORT=Number(process.env.PORT||3000),HOST=process.env.HOST||'127.0.0.1';
const configuredOrigin=process.env.PUBLIC_ORIGIN;
if(!configuredOrigin)throw new Error('PUBLIC_ORIGIN is required');
const origin=new URL(configuredOrigin).origin;
if(configuredOrigin!==origin)throw new Error('PUBLIC_ORIGIN must contain only protocol and hostname, no trailing slash');
const secure=origin.startsWith('https:');
const basePath=process.env.BASE_PATH||'';if(basePath!==buildBasePath)throw new Error('BASE_PATH must match the frontend build');
const [salt,expected]=String(process.env.ADMIN_PASSWORD_HASH||'').split(':');
if(!/^[a-f0-9]{32}$/.test(salt||'')||!/^[a-f0-9]{128}$/.test(expected||''))throw new Error('Run node password.mjs to configure ADMIN_PASSWORD_HASH');
const dataDir=path.resolve(process.env.DATA_DIR||path.join(root,'data'));mkdirSync(dataDir,{recursive:true,mode:0o700});
const db=new DatabaseSync(path.join(dataDir,'feedback.sqlite'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON; PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS responses(id TEXT PRIMARY KEY,survey TEXT NOT NULL,answers TEXT NOT NULL,created_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS responses_survey_created ON responses(survey,created_at);
CREATE TABLE IF NOT EXISTS survey_settings(slug TEXT PRIMARY KEY,closed INTEGER NOT NULL DEFAULT 0);
CREATE TABLE IF NOT EXISTS sessions(token_hash TEXT PRIMARY KEY,expires_at INTEGER NOT NULL,password_version TEXT NOT NULL);`);
const hash=v=>createHash('sha256').update(v).digest('hex');
const passwordVersion=hash(process.env.ADMIN_PASSWORD_HASH);
const derive=promisify(scrypt),hits=new Map();
function rate(key,max,windowMs){const now=Date.now();const old=hits.get(key);const entry=old&&old.until>now?old:{n:0,until:now+windowMs};entry.n++;if(hits.size<10000||hits.has(key))hits.set(key,entry);else return true;return entry.n>max}
const cleanup=setInterval(()=>{const now=Date.now();for(const [k,v] of hits)if(v.until<now)hits.delete(k);db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now)},60000);cleanup.unref();
const isAdmin=req=>{const token=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('feedback_sid='))?.slice(13);if(!token||!/^[a-f0-9]{64}$/.test(token))return false;return !!db.prepare('SELECT 1 FROM sessions WHERE token_hash=? AND expires_at>? AND password_version=?').get(hash(token),Date.now(),passwordVersion)};
function send(res,status,body,extra={}){const json=typeof body==='object'&&!Buffer.isBuffer(body);res.writeHead(status,{'Content-Type':json?'application/json; charset=utf-8':'text/plain; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY','Referrer-Policy':'same-origin',...extra});res.end(json?JSON.stringify(body):body)}
async function json(req,max=20000){if(!String(req.headers['content-type']).startsWith('application/json'))throw Object.assign(new Error('请求格式错误'),{status:415});let text='';for await(const chunk of req){text+=chunk;if(Buffer.byteLength(text)>max)throw Object.assign(new Error('内容过长'),{status:413})}try{return JSON.parse(text)}catch{throw Object.assign(new Error('请求格式错误'),{status:400})}}
function cookie(token,age){return `feedback_sid=${token}; HttpOnly; SameSite=Strict; Path=${basePath||"/"}; Max-Age=${age}${secure?'; Secure':''}`}
function ip(req){const remote=req.socket.remoteAddress||'';return process.env.TRUST_PROXY==='1'&&['127.0.0.1','::1','::ffff:127.0.0.1'].includes(remote)?String(req.headers['x-real-ip']||remote):remote}
function cell(v){let s=String(v??'');if(/^\s*[=+@\-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
const shell=readFileSync(path.join(root,'public/index.html'));
const assets=new Map([['/assets/app.js',[readFileSync(path.join(root,'public/assets/app.js')),'application/javascript; charset=utf-8']],['/assets/style.css',[readFileSync(path.join(root,'public/assets/style.css')),'text/css; charset=utf-8']]]);
const server=http.createServer(async(req,res)=>{try{
 const url=new URL(req.url,origin),method=req.method;
 if(basePath&&url.pathname!==basePath&&!url.pathname.startsWith(basePath+'/'))return send(res,404,{error:'未找到'});
 const p=url.pathname.slice(basePath.length)||'/';
 if(['POST','DELETE','PUT','PATCH'].includes(method)&&req.headers.origin!==origin)return send(res,403,{error:'请求来源不正确'});
 if(method==='GET'&&p==='/healthz')return send(res,200,{ok:true});
 if(method==='GET'&&p==='/api/admin/session')return send(res,200,{authenticated:isAdmin(req)});
 if(method==='POST'&&p==='/api/admin/login'){
 if(rate('login:'+ip(req),8,15*60000)||rate('login-global',100,15*60000))return send(res,429,{error:'尝试次数过多，请 15 分钟后再试'});
 const b=await json(req,4096);if(typeof b?.password!=='string'||b.password.length>256)return send(res,400,{error:'密码格式不正确'});
 const actual=await derive(b.password,salt,64);if(!timingSafeEqual(actual,Buffer.from(expected,'hex')))return send(res,401,{error:'密码不正确'});
 const token=randomBytes(32).toString('hex');db.prepare('INSERT INTO sessions(token_hash,expires_at,password_version) VALUES(?,?,?)').run(hash(token),Date.now()+12*3600000,passwordVersion);
 return send(res,200,{ok:true},{'Set-Cookie':cookie(token,12*3600)});
 }
 if(method==='POST'&&p==='/api/admin/logout'){const token=(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith('feedback_sid='))?.slice(13);if(token)db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hash(token));return send(res,200,{ok:true},{'Set-Cookie':cookie('',0)})}
 if(method==='GET'&&p.startsWith('/api/surveys/')){const s=findSurvey(p.slice('/api/surveys/'.length));if(!s)return send(res,404,{error:'问卷不存在'});const settings=db.prepare('SELECT closed FROM survey_settings WHERE slug=?').get(s.slug);return send(res,200,{survey:s,closed:!!settings?.closed})}
 if(method==='POST'&&p==='/api/submit'){
 if(rate('submit:'+ip(req),60,3600000))return send(res,429,{error:'提交过于频繁，请稍后再试'});
 let record;try{record=validate(await json(req))}catch(e){return send(res,e.status||400,{error:e.message})}
 if(db.prepare('SELECT 1 FROM responses WHERE id=?').get(record.id))return send(res,200,{ok:true});
 if(db.prepare('SELECT closed FROM survey_settings WHERE slug=?').get(record.survey)?.closed)return send(res,409,{error:'这份问卷已结束收集，感谢关注。'});
 db.prepare('INSERT INTO responses(id,survey,answers,created_at) VALUES(?,?,?,?) ON CONFLICT(id) DO NOTHING').run(record.id,record.survey,record.answers,Date.now());return send(res,201,{ok:true});
 }
 if(p.startsWith('/api/admin/')){
 if(!isAdmin(req))return send(res,403,{error:'无权访问，请先登录'});
 if(method==='GET'&&p==='/api/admin/responses'){const offset=Math.max(0,Math.min(1000000,Math.floor(Number(url.searchParams.get('offset'))||0)));const total=db.prepare('SELECT COUNT(*) AS n FROM responses').get().n;const rows=db.prepare('SELECT id,survey,answers,created_at AS createdAt FROM responses ORDER BY created_at DESC,id DESC LIMIT 200 OFFSET ?').all(offset).map(r=>({...r,answers:{...JSON.parse(r.answers),q2:normalizeReferenceValue(JSON.parse(r.answers).q2)}}));return send(res,200,{responses:rows,total,next:offset+rows.length<total?offset+rows.length:null,settings:db.prepare('SELECT slug,closed FROM survey_settings').all().map(s=>({...s,closed:!!s.closed}))})}
 if(method==='DELETE'&&p==='/api/admin/responses'){const b=await json(req,256);if(typeof b?.id!=='string'||!/^[-a-f0-9]{36}$/.test(b.id))return send(res,400,{error:'反馈编号不正确'});const result=db.prepare('DELETE FROM responses WHERE id=?').run(b.id);return result.changes?send(res,200,{ok:true}):send(res,404,{error:'这条反馈已被删除，请刷新列表。'})}
 if(method==='POST'&&p==='/api/admin/settings'){const b=await json(req,512);if(!findSurvey(b?.slug)||typeof b.closed!=='boolean')return send(res,400,{error:'参数错误'});db.prepare('INSERT INTO survey_settings(slug,closed) VALUES(?,?) ON CONFLICT(slug) DO UPDATE SET closed=excluded.closed').run(b.slug,b.closed?1:0);return send(res,200,{ok:true})}
 if(method==='GET'&&p==='/api/admin/export'){const slug=url.searchParams.get('survey');if(slug&&!findSurvey(slug))return send(res,400,{error:'问卷不存在'});const rows=slug?db.prepare('SELECT * FROM responses WHERE survey=? ORDER BY created_at DESC').all(slug):db.prepare('SELECT * FROM responses ORDER BY created_at DESC').all();const head=['编号','问卷','提交时间（北京时间）',...surveys[0].questions.map(q=>q.title),'其他建议'];const csv='\uFEFF'+[head,...rows.map(r=>{const a=JSON.parse(r.answers);a.q2=normalizeReferenceValue(a.q2);return [r.id,findSurvey(r.survey)?.name,new Date(r.created_at).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false}),...surveys[0].questions.map(q=>Array.isArray(a[q.id])?a[q.id].join('；'):a[q.id]),a.other]})].map(r=>r.map(cell).join(',')).join('\r\n');return send(res,200,csv,{'Content-Type':'text/csv; charset=utf-8','Content-Disposition':'attachment; filename="research-feedback-2026.csv"'})}
 }
 if((method==='GET'||method==='HEAD')&&assets.has(p)){const [body,type]=assets.get(p);return send(res,200,method==='HEAD'?'':body,{'Content-Type':type})}
 if((method==='GET'||method==='HEAD')&&(p==='/'||p==='/admin'||/^\/s\/(web3|minigames|ai-hardware)\/?$/.test(p))){return send(res,200,method==='HEAD'?'':shell,{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"})}
 return send(res,404,{error:'未找到'});
 }catch(e){if(e.status)return send(res,e.status,{error:e.message});console.error('Request failed:',e.code||e.name);if(!res.headersSent)send(res,500,{error:'服务器暂时无法处理请求，请重试。'});else res.end()}});
server.requestTimeout=15000;server.headersTimeout=10000;
server.listen(PORT,HOST,()=>console.log(`Feedback service listening on ${HOST}:${PORT}`));
for(const signal of ['SIGTERM','SIGINT'])process.on(signal,()=>{server.close(()=>{db.close();process.exit(0)});setTimeout(()=>process.exit(1),10000).unref()});
