exports.id=264,exports.ids=[264],exports.modules={9650:(a,b,c)=>{"use strict";c.d(b,{$G:()=>m,EG:()=>l,R6:()=>i,S3:()=>r,js:()=>o,nu:()=>p,rp:()=>q,uG:()=>n});var d=c(73024),e=c.n(d),f=c(76760),g=c.n(f),h=c(45020);let i=["Thời sự / Ch\xednh s\xe1ch","X\xe3 hội","Đời sống","Kinh tế","C\xf4ng nghệ","Khoa học","Tin n\xf3ng","Quốc tế"],j=["published_at","published_utc","published","datePublished","publishedAt","discovered_at"];function k(a,b){for(let c of b){let b=a[c];if("string"==typeof b&&b.trim())return b}return null}function l(){let a=[g().join(h.IM,"data","research"),g().join(h.IM,"data","scans")],b=[];for(let c of a)if(e().existsSync(c))for(let a of e().readdirSync(c,{withFileTypes:!0})){if(!a.isDirectory())continue;let d=g().join(c,a.name),f=[],i=g().join(d,"candidates.json");for(let a of(e().existsSync(i)&&f.push(i),e().readdirSync(d,{withFileTypes:!0}))){if(!a.isDirectory())continue;let b=g().join(d,a.name,"candidates.json");e().existsSync(b)&&f.push(b)}for(let a of f)try{let c=JSON.parse(e().readFileSync(a,"utf8"));b.push(...function(a,b){return(Array.isArray(a)?a:a&&"object"==typeof a?(()=>{for(let b of["candidates","items","news","articles","results"])if(Array.isArray(a[b]))return a[b];return[]})():[]).filter(a=>!!a&&"object"==typeof a).map((a,c)=>{let d=k(a,["headline_original","headline","title","event_title","headline_vi"])??"(kh\xf4ng c\xf3 ti\xeau đề)",e=k(a,["verification_status","status","verification"])??"unverified",f=(Array.isArray(a.corroborating_sources)?a.corroborating_sources:Array.isArray(a.corroboration)?a.corroboration:[]).map(a=>"string"==typeof a?a:a&&"object"==typeof a?k(a,["publisher","source","source_name","domain","url","title"]):null).filter(a=>!!a),h=a.original_source,i=k(a,["source","publisher","source_name","domain"])??("string"==typeof h?h:h&&"object"==typeof h?k(h,["publisher","source","name","domain"]):null),l=Array.isArray(a.source_urls)?a.source_urls:[],m="string"==typeof l[0]?l[0]:null;return{id:k(a,["candidate_id","event_id","id"])??`${g().basename(b)}-${c}`,headline:d,headline_vi:k(a,["headline_vi","headline_vietnamese","title_vi"]),source:i,country:k(a,["country"]),published_utc:k(a,j),url:k(a,["url","link","source_url","original_url"])??m,category:function(a){let b=a.toLowerCase();return/chính sách|thời sự|politics/.test(b)?"Thời sự / Ch\xednh s\xe1ch":/kinh tế|economy|finance/.test(b)?"Kinh tế":/công nghệ|technology|tech/.test(b)?"C\xf4ng nghệ":/khoa học|science/.test(b)?"Khoa học":/xã hội|society/.test(b)?"X\xe3 hội":/đời sống|life/.test(b)?"Đời sống":/nóng|breaking/.test(b)?"Tin n\xf3ng":"Quốc tế"}(k(a,["category","topic","field","sector","priority"])??""),freshness:k(a,["freshness","freshness_score","recency_score"]),impact:k(a,["impact","impact_level","relevance_score"]),vietnam_relevance:k(a,["vietnam_relevance","relevance"]),corroboration:f,verification:e,source_file:b}})}(c,g().relative(h.IM,a)))}catch{}}return b.sort((a,b)=>{let c=a.published_utc??"";return(b.published_utc??"").localeCompare(c)})}function m(){let a=g().join(h.IM,"data","research");return e().existsSync(a)?e().readdirSync(a,{withFileTypes:!0}).filter(a=>a.isDirectory()&&/^\d{4}-\d{2}-\d{2}$/.test(a.name)).map(b=>{let c=g().join(a,b.name,"candidates.json"),d=0;try{let a=JSON.parse(e().readFileSync(c,"utf8"));d=Array.isArray(a?.candidates)?a.candidates.length:0}catch{d=0}return{date:b.name,path:g().relative(h.IM,c),count:d,updated:e().statSync(c).mtime.toISOString()}}).sort((a,b)=>b.date.localeCompare(a.date)):[]}function n(a){if(!/^\d{4}-\d{2}-\d{2}$/.test(a))return null;let b=g().join(h.IM,"data","research",a,"candidates.json");return e().existsSync(b)?JSON.parse(e().readFileSync(b,"utf8")):null}function o(){let a=g().join(h.IM,"data","scripts");return e().existsSync(a)?e().readdirSync(a).filter(a=>a.endsWith(".md")).map(b=>{let c=g().join(a,b);return{name:b,path:g().relative(h.IM,c),updated:e().statSync(c).mtime.toISOString()}}).sort((a,b)=>b.updated.localeCompare(a.updated)):[]}function p(){let a=g().join(h.IM,"data","storyboards");return e().existsSync(a)?e().readdirSync(a).filter(a=>a.endsWith(".json")).map(b=>{let c=g().join(a,b);return{name:b,path:g().relative(h.IM,c),updated:e().statSync(c).mtime.toISOString()}}).sort((a,b)=>b.updated.localeCompare(a.updated)):[]}function q(){let a=g().join(h.IM,"output"),b=[],c=a=>{if(e().existsSync(a))for(let d of e().readdirSync(a,{withFileTypes:!0})){let f=g().join(a,d.name);if(d.isDirectory())c(f);else if(d.name.endsWith(".mp4")){let a=e().statSync(f);b.push({name:d.name,path:g().relative(h.IM,f),size:a.size,updated:a.mtime.toISOString()})}}};return c(a),b.sort((a,b)=>b.updated.localeCompare(a.updated)).slice(0,40)}function r(){let a=g().join(h.IM,"reports","youtube-safety"),b=[],c=a=>{if(e().existsSync(a))for(let d of e().readdirSync(a,{withFileTypes:!0})){let f=g().join(a,d.name);d.isDirectory()?c(f):d.name.endsWith(".md")&&b.push({name:d.name,path:g().relative(h.IM,f),date:g().basename(g().dirname(f)),updated:e().statSync(f).mtime.toISOString()})}};return c(a),b.sort((a,b)=>b.updated.localeCompare(a.updated)).slice(0,40)}},27143:(a,b,c)=>{"use strict";c.d(b,{PL:()=>s,Rm:()=>q,db:()=>l,i:()=>r,sb:()=>p,tB:()=>o});var d=c(76760),e=c.n(d),f=c(73024),g=c.n(f);let{DatabaseSync:h}=c(79868),i=e().join(process.cwd(),"data","web"),j=e().join(i,"dashboard.sqlite");g().mkdirSync(i,{recursive:!0});let k=globalThis,l=k.__mkDb??new h(j,{timeout:5e3});k.__mkDb=l,l.exec(`
  PRAGMA busy_timeout = 5000;
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS jobs (
    id TEXT PRIMARY KEY,
    workflow TEXT NOT NULL,
    channel TEXT NOT NULL,
    args TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL,
    requested_by TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    started_at TEXT,
    finished_at TEXT,
    output_path TEXT,
    error TEXT,
    pid INTEGER,
    candidate_ids TEXT NOT NULL DEFAULT '[]'
  );
  CREATE TABLE IF NOT EXISTS job_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    job_id TEXT NOT NULL,
    timestamp TEXT NOT NULL,
    level TEXT NOT NULL,
    message TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_job_logs_job ON job_logs(job_id, id);
  CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL,
    actor TEXT NOT NULL,
    action TEXT NOT NULL,
    target TEXT NOT NULL,
    detail TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS approvals (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    kind TEXT NOT NULL,
    target TEXT NOT NULL,
    approved_by TEXT NOT NULL,
    note TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS workflow_sessions (
    id TEXT PRIMARY KEY,
    work_date TEXT NOT NULL,
    channel TEXT NOT NULL,
    scan_mode TEXT NOT NULL DEFAULT '',
    candidate_id TEXT,
    story_slug TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    note TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS session_artifacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    kind TEXT NOT NULL,
    path TEXT NOT NULL,
    job_id TEXT,
    origin TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    size INTEGER,
    note TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS pipeline_runs (
    id TEXT PRIMARY KEY, channel TEXT NOT NULL, scan_mode TEXT NOT NULL, work_date TEXT NOT NULL,
    current_step TEXT NOT NULL, status TEXT NOT NULL, progress INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL, updated_at TEXT NOT NULL, final_output TEXT, error TEXT, requested_by TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS pipeline_children (
    id TEXT PRIMARY KEY, parent_id TEXT NOT NULL, story_id TEXT, command TEXT NOT NULL, arguments TEXT NOT NULL,
    input_artifacts TEXT NOT NULL DEFAULT '[]', output_artifacts TEXT NOT NULL DEFAULT '[]', status TEXT NOT NULL,
    start_time TEXT, end_time TEXT, exit_code INTEGER, log_reference TEXT, error TEXT,
    UNIQUE(parent_id, story_id, command, arguments)
  );
  CREATE TABLE IF NOT EXISTS pipeline_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, parent_id TEXT NOT NULL, event_type TEXT NOT NULL,
    detail TEXT NOT NULL, created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_artifacts_session ON session_artifacts(session_id, id);
`);let m=l.prepare("PRAGMA table_info(jobs)").all(),n=(a,b)=>{m.some(b=>b.name===a)||l.exec(`ALTER TABLE jobs ADD COLUMN ${b}`)};function o(){return new Date().toISOString()}function p(a,b,c,d){l.prepare("INSERT INTO audit_log (timestamp, actor, action, target, detail) VALUES (?, ?, ?, ?, ?)").run(o(),a,b,c,d)}function q(a,b,c){l.prepare("INSERT INTO job_logs (job_id, timestamp, level, message) VALUES (?, ?, ?, ?)").run(a,o(),b,c)}function r(a,b){return!!l.prepare("SELECT 1 FROM approvals WHERE kind = ? AND target = ? LIMIT 1").get(a,b)}function s(a,b){let c=l.prepare("SELECT value FROM settings WHERE key = ?").get(a);return c?.value??b}n("pid","pid INTEGER"),n("session_id","session_id TEXT"),n("scan_mode","scan_mode TEXT NOT NULL DEFAULT ''"),n("work_date","work_date TEXT"),n("story_slug","story_slug TEXT"),n("command_preview","command_preview TEXT"),n("output_paths","output_paths TEXT NOT NULL DEFAULT '[]'"),n("exit_code","exit_code INTEGER")},45020:(a,b,c)=>{"use strict";c.d(b,{E$:()=>o,Gr:()=>k,IM:()=>f,_B:()=>j,jR:()=>i,lV:()=>m,v1:()=>g});var d=c(76760),e=c.n(d);let f=process.env.REPO_ROOT??e().resolve(process.cwd(),".."),g={"scan-news":{description:"Qu\xe9t ứng vi\xean tin (tiktok | youtube | rss)",needsApproval:null,heavy:!1,argPattern:/^(tiktok|youtube|rss)?$/},"daily-pack":{description:"Chọn hai đề t\xe0i cho h\xf4m nay",needsApproval:null,heavy:!1,argPattern:/^[^\n]{0,200}$/},"verify-news":{description:"Lập hồ sơ kiểm chứng",needsApproval:null,heavy:!0,argPattern:/^[^\n]{1,200}$/},"research-candidates":{description:"Gom sự kiện, mở b\xe0i gốc, ph\xe2n loại ứng vi\xean",needsApproval:null,heavy:!0,argPattern:/^[^\n]{0,300}$/},"verify-candidate":{description:"X\xe1c minh một ứng vi\xean theo ID",needsApproval:"candidate",heavy:!0,argPattern:/^[A-Za-z0-9_-]{1,40}(\s+\d{4}-\d{2}-\d{2})?$/},"hold-candidate":{description:"Tạm dừng một ứng vi\xean",needsApproval:"candidate",heavy:!1,argPattern:/^[A-Za-z0-9_-]{1,40}(\s+\d{4}-\d{2}-\d{2})?$/},"approve-candidate":{description:"Duyệt ứng vi\xean — bắt buộc x\xe1c nhận của con người",needsApproval:"candidate",heavy:!1,argPattern:/^[A-Za-z0-9_-]{1,40}(\s+\d{4}-\d{2}-\d{2})?$/},"reject-candidate":{description:"Từ chối ứng vi\xean, giữ hồ sơ",needsApproval:"candidate",heavy:!1,argPattern:/^[A-Za-z0-9_-]{1,40}(\s+\d{4}-\d{2}-\d{2})?$/},"write-news":{description:"Viết kịch bản",needsApproval:"script",heavy:!0,argPattern:/^[^\n]{1,200}$/},"youtube-safe-check":{description:"Safety & copyright guard",needsApproval:null,heavy:!0,argPattern:/^[^\n]{0,200}$/},"make-storyboard":{description:"Tạo storyboard JSON",needsApproval:"storyboard",heavy:!0,argPattern:/^[^\n]{1,200}$/},"review-video":{description:"Review bản dựng",needsApproval:null,heavy:!0,argPattern:/^[^\n]{0,200}$/},"render-video":{description:"Render preview hoặc production",needsApproval:"render",heavy:!0,argPattern:/^[A-Za-z0-9_-]{1,120}(\s+(preview|production))?$/}};function h(){return"true"===process.env.YOUTUBE_ENABLED}function i(){return"youtube"}function j(a){if(!a?.workflow||!(a.workflow in g))throw Error("Workflow kh\xf4ng hợp lệ hoặc kh\xf4ng nằm trong allowlist");let b=a.workflow,c=(a.args??"").trim();if(!g[b].argPattern.test(c))throw Error("Tham số workflow kh\xf4ng hợp lệ");if(c.includes("\n")||c.includes(";")||c.includes("|")||c.includes("&"))throw Error("Tham số chứa k\xfd tự điều khiển bị chặn");return{workflow:b,args:c}}function k(a){let b=a?.channel??i();if("tiktok"!==b&&"youtube"!==b)throw Error("K\xeanh kh\xf4ng hợp lệ");if("youtube"===b&&!h())throw Error("YouTube đang tắt (YOUTUBE_ENABLED=false)");return b}h();let l=["output","data","reports","tmp","backups","remotion/public/audio","web/data/web"];function m(a,b=f){let c=e().resolve(b),d=e().resolve(c,a);if(d!==c&&!d.startsWith(c+e().sep))throw Error("Path nằm ngo\xe0i repository");let g=e().relative(c,d);if(g.split(e().sep).some(a=>".."===a))throw Error("Path traversal bị chặn");if(!l.some(a=>g===a||g.startsWith(a+e().sep)))throw Error("Chỉ truy cập output/, data/, reports/");return d}let n=[/fc-[a-f0-9]{32}/gi,/sk-[A-Za-z0-9_-]{16,}/g,/Bearer\s+[A-Za-z0-9._-]{12,}/gi,/(api[_-]?key|password|token|cookie)\s*[:=]\s*\S+/gi];function o(a){let b=a;for(let a of n)b=b.replace(a,"[REDACTED]");return b}},66147:(a,b,c)=>{"use strict";c.d(b,{I5:()=>t,JR:()=>s,Ny:()=>r,OD:()=>x,Yl:()=>m,if:()=>w,jw:()=>p,kY:()=>u,lx:()=>q,qv:()=>n,uF:()=>o});var d=c(77598),e=c.n(d),f=c(86802),g=c(27143);let h="mk_session",i="mk_csrf";function j(){return"true"===process.env.COOKIE_SECURE}function k(a){return e().createHmac("sha256",function(){let a=process.env.SESSION_SECRET;if(!a||a.length<16)throw Error("SESSION_SECRET must be set to a value of at least 16 characters");return a}()).update(a).digest("base64url")}function l(a,b){let c=Buffer.from(a),d=Buffer.from(b);return c.length===d.length&&e().timingSafeEqual(c,d)}function m(){return!!(0,g.PL)("admin_password_hash","")}function n(a,b){if(m())throw Error("Admin already configured");g.db.prepare("INSERT INTO settings (key, value) VALUES ('admin_password_hash', ?)").run(function(a,b=e().randomBytes(16).toString("hex")){let c=e().scryptSync(a,b,32).toString("hex");return`scrypt:${b}:${c}`}(a)),(0,g.sb)(b,"admin_configured","settings/admin_password_hash","initial single-admin setup")}function o(a){let b=(0,g.PL)("admin_password_hash","");if(!b)return!1;let[c,d,f]=b.split(":");return"scrypt"===c&&!!d&&!!f&&l(e().scryptSync(a,d,32).toString("hex"),f)}async function p(a="admin"){let b={user:a,expires:Date.now()+288e5,nonce:e().randomBytes(12).toString("hex")},c=Buffer.from(JSON.stringify(b)).toString("base64url"),d=`${c}.${k(c)}`,l=await (0,f.UL)();l.set(h,d,{httpOnly:!0,secure:j(),sameSite:"lax",path:"/",expires:new Date(b.expires)});let m=e().randomBytes(24).toString("base64url");l.set(i,m,{httpOnly:!1,secure:j(),sameSite:"lax",path:"/",expires:new Date(b.expires)}),(0,g.sb)(a,"login","session","session created")}async function q(){let a=await (0,f.UL)(),b=await r()??"unknown";a.delete(h),a.delete(i),(0,g.sb)(b,"logout","session","session destroyed")}async function r(){let a=(await (0,f.UL)()).get(h)?.value;if(!a)return null;let[b,c]=a.split(".");if(!b||!c||!l(c,k(b)))return null;try{let a=JSON.parse(Buffer.from(b,"base64url").toString("utf8"));if("number"!=typeof a.expires||a.expires<Date.now())return null;return"string"==typeof a.user?a.user:null}catch{return null}}async function s(){let a=await r();if(!a)throw Error("UNAUTHORIZED");return a}async function t(){return(await (0,f.UL)()).get(i)?.value??""}async function u(a){return!!a&&l(a,await t())}let v=new Map;function w(a,b=30,c=6e4){let d=Date.now(),e=v.get(a);return!e||e.reset<d?(v.set(a,{count:1,reset:d+c}),!0):!(e.count>=b)&&(e.count+=1,!0)}function x(a,b,c,d){(0,g.sb)(a,b,c,d)}},78335:()=>{},96487:()=>{}};