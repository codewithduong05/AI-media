exports.id=921,exports.ids=[921],exports.modules={27143:(a,b,c)=>{"use strict";c.d(b,{PL:()=>s,Rm:()=>q,db:()=>l,i:()=>r,sb:()=>p,tB:()=>o});var d=c(76760),e=c.n(d),f=c(73024),g=c.n(f);let{DatabaseSync:h}=c(79868),i=e().join(process.cwd(),"data","web"),j=e().join(i,"dashboard.sqlite");g().mkdirSync(i,{recursive:!0});let k=globalThis,l=k.__mkDb??new h(j,{timeout:5e3});k.__mkDb=l,l.exec(`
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
`);let m=l.prepare("PRAGMA table_info(jobs)").all(),n=(a,b)=>{m.some(b=>b.name===a)||l.exec(`ALTER TABLE jobs ADD COLUMN ${b}`)};function o(){return new Date().toISOString()}function p(a,b,c,d){l.prepare("INSERT INTO audit_log (timestamp, actor, action, target, detail) VALUES (?, ?, ?, ?, ?)").run(o(),a,b,c,d)}function q(a,b,c){l.prepare("INSERT INTO job_logs (job_id, timestamp, level, message) VALUES (?, ?, ?, ?)").run(a,o(),b,c)}function r(a,b){return!!l.prepare("SELECT 1 FROM approvals WHERE kind = ? AND target = ? LIMIT 1").get(a,b)}function s(a,b){let c=l.prepare("SELECT value FROM settings WHERE key = ?").get(a);return c?.value??b}n("pid","pid INTEGER"),n("session_id","session_id TEXT"),n("scan_mode","scan_mode TEXT NOT NULL DEFAULT ''"),n("work_date","work_date TEXT"),n("story_slug","story_slug TEXT"),n("command_preview","command_preview TEXT"),n("output_paths","output_paths TEXT NOT NULL DEFAULT '[]'"),n("exit_code","exit_code INTEGER")},45020:(a,b,c)=>{"use strict";c.d(b,{E$:()=>o,Gr:()=>k,IM:()=>f,_B:()=>j,jR:()=>i,lV:()=>m,v1:()=>g});var d=c(76760),e=c.n(d);let f=process.env.REPO_ROOT??e().resolve(process.cwd(),".."),g={"scan-news":{description:"Qu\xe9t ứng vi\xean tin (tiktok | youtube | rss)",needsApproval:null,heavy:!1,argPattern:/^(tiktok|youtube|rss)?$/},"daily-pack":{description:"Chọn hai đề t\xe0i cho h\xf4m nay",needsApproval:null,heavy:!1,argPattern:/^[^\n]{0,200}$/},"verify-news":{description:"Lập hồ sơ kiểm chứng",needsApproval:null,heavy:!0,argPattern:/^[^\n]{1,200}$/},"research-candidates":{description:"Gom sự kiện, mở b\xe0i gốc, ph\xe2n loại ứng vi\xean",needsApproval:null,heavy:!0,argPattern:/^[^\n]{0,300}$/},"verify-candidate":{description:"X\xe1c minh một ứng vi\xean theo ID",needsApproval:"candidate",heavy:!0,argPattern:/^[A-Za-z0-9_-]{1,40}(\s+\d{4}-\d{2}-\d{2})?$/},"hold-candidate":{description:"Tạm dừng một ứng vi\xean",needsApproval:"candidate",heavy:!1,argPattern:/^[A-Za-z0-9_-]{1,40}(\s+\d{4}-\d{2}-\d{2})?$/},"approve-candidate":{description:"Duyệt ứng vi\xean — bắt buộc x\xe1c nhận của con người",needsApproval:"candidate",heavy:!1,argPattern:/^[A-Za-z0-9_-]{1,40}(\s+\d{4}-\d{2}-\d{2})?$/},"reject-candidate":{description:"Từ chối ứng vi\xean, giữ hồ sơ",needsApproval:"candidate",heavy:!1,argPattern:/^[A-Za-z0-9_-]{1,40}(\s+\d{4}-\d{2}-\d{2})?$/},"write-news":{description:"Viết kịch bản",needsApproval:"script",heavy:!0,argPattern:/^[^\n]{1,200}$/},"youtube-safe-check":{description:"Safety & copyright guard",needsApproval:null,heavy:!0,argPattern:/^[^\n]{0,200}$/},"make-storyboard":{description:"Tạo storyboard JSON",needsApproval:"storyboard",heavy:!0,argPattern:/^[^\n]{1,200}$/},"review-video":{description:"Review bản dựng",needsApproval:null,heavy:!0,argPattern:/^[^\n]{0,200}$/},"render-video":{description:"Render preview hoặc production",needsApproval:"render",heavy:!0,argPattern:/^[A-Za-z0-9_-]{1,120}(\s+(preview|production))?$/}};function h(){return"true"===process.env.YOUTUBE_ENABLED}function i(){return"youtube"}function j(a){if(!a?.workflow||!(a.workflow in g))throw Error("Workflow kh\xf4ng hợp lệ hoặc kh\xf4ng nằm trong allowlist");let b=a.workflow,c=(a.args??"").trim();if(!g[b].argPattern.test(c))throw Error("Tham số workflow kh\xf4ng hợp lệ");if(c.includes("\n")||c.includes(";")||c.includes("|")||c.includes("&"))throw Error("Tham số chứa k\xfd tự điều khiển bị chặn");return{workflow:b,args:c}}function k(a){let b=a?.channel??i();if("tiktok"!==b&&"youtube"!==b)throw Error("K\xeanh kh\xf4ng hợp lệ");if("youtube"===b&&!h())throw Error("YouTube đang tắt (YOUTUBE_ENABLED=false)");return b}h();let l=["output","data","reports","tmp","backups","remotion/public/audio","web/data/web"];function m(a,b=f){let c=e().resolve(b),d=e().resolve(c,a);if(d!==c&&!d.startsWith(c+e().sep))throw Error("Path nằm ngo\xe0i repository");let g=e().relative(c,d);if(g.split(e().sep).some(a=>".."===a))throw Error("Path traversal bị chặn");if(!l.some(a=>g===a||g.startsWith(a+e().sep)))throw Error("Chỉ truy cập output/, data/, reports/");return d}let n=[/fc-[a-f0-9]{32}/gi,/sk-[A-Za-z0-9_-]{16,}/g,/Bearer\s+[A-Za-z0-9._-]{12,}/gi,/(api[_-]?key|password|token|cookie)\s*[:=]\s*\S+/gi];function o(a){let b=a;for(let a of n)b=b.replace(a,"[REDACTED]");return b}},66147:(a,b,c)=>{"use strict";c.d(b,{I5:()=>t,JR:()=>s,Ny:()=>r,OD:()=>x,Yl:()=>m,if:()=>w,jw:()=>p,kY:()=>u,lx:()=>q,qv:()=>n,uF:()=>o});var d=c(77598),e=c.n(d),f=c(86802),g=c(27143);let h="mk_session",i="mk_csrf";function j(){return"true"===process.env.COOKIE_SECURE}function k(a){return e().createHmac("sha256",function(){let a=process.env.SESSION_SECRET;if(!a||a.length<16)throw Error("SESSION_SECRET must be set to a value of at least 16 characters");return a}()).update(a).digest("base64url")}function l(a,b){let c=Buffer.from(a),d=Buffer.from(b);return c.length===d.length&&e().timingSafeEqual(c,d)}function m(){return!!(0,g.PL)("admin_password_hash","")}function n(a,b){if(m())throw Error("Admin already configured");g.db.prepare("INSERT INTO settings (key, value) VALUES ('admin_password_hash', ?)").run(function(a,b=e().randomBytes(16).toString("hex")){let c=e().scryptSync(a,b,32).toString("hex");return`scrypt:${b}:${c}`}(a)),(0,g.sb)(b,"admin_configured","settings/admin_password_hash","initial single-admin setup")}function o(a){let b=(0,g.PL)("admin_password_hash","");if(!b)return!1;let[c,d,f]=b.split(":");return"scrypt"===c&&!!d&&!!f&&l(e().scryptSync(a,d,32).toString("hex"),f)}async function p(a="admin"){let b={user:a,expires:Date.now()+288e5,nonce:e().randomBytes(12).toString("hex")},c=Buffer.from(JSON.stringify(b)).toString("base64url"),d=`${c}.${k(c)}`,l=await (0,f.UL)();l.set(h,d,{httpOnly:!0,secure:j(),sameSite:"lax",path:"/",expires:new Date(b.expires)});let m=e().randomBytes(24).toString("base64url");l.set(i,m,{httpOnly:!1,secure:j(),sameSite:"lax",path:"/",expires:new Date(b.expires)}),(0,g.sb)(a,"login","session","session created")}async function q(){let a=await (0,f.UL)(),b=await r()??"unknown";a.delete(h),a.delete(i),(0,g.sb)(b,"logout","session","session destroyed")}async function r(){let a=(await (0,f.UL)()).get(h)?.value;if(!a)return null;let[b,c]=a.split(".");if(!b||!c||!l(c,k(b)))return null;try{let a=JSON.parse(Buffer.from(b,"base64url").toString("utf8"));if("number"!=typeof a.expires||a.expires<Date.now())return null;return"string"==typeof a.user?a.user:null}catch{return null}}async function s(){let a=await r();if(!a)throw Error("UNAUTHORIZED");return a}async function t(){return(await (0,f.UL)()).get(i)?.value??""}async function u(a){return!!a&&l(a,await t())}let v=new Map;function w(a,b=30,c=6e4){let d=Date.now(),e=v.get(a);return!e||e.reset<d?(v.set(a,{count:1,reset:d+c}),!0):!(e.count>=b)&&(e.count+=1,!0)}function x(a,b,c,d){(0,g.sb)(a,b,c,d)}},78335:()=>{},80343:(a,b,c)=>{"use strict";c.d(b,{N6:()=>o,_1:()=>l,ax:()=>p,fW:()=>q,mh:()=>n,nA:()=>r});var d=c(31421),e=c(57975),f=c(27143),g=c(45020);let h=(0,e.promisify)(d.execFile),i=new Set,j=!1;async function k(){try{let{stdout:a}=await h("/usr/bin/vm_stat",[],{timeout:5e3}),b=a.match(/Pages free:\s+(\d+)/)?.[1]??"?",c=a.match(/Pages active:\s+(\d+)/)?.[1]??"?";return{ok:!0,detail:`Pages free=${b}, active=${c} (user-level snapshot)`}}catch(a){return{ok:!0,detail:`vm_stat unavailable: ${(0,g.E$)(String(a))}`}}}async function l(a){let{workflow:b,args:c,channel:d,requestedBy:e}=a,h=g.v1[b];if(a.workflowSessionId){let d=f.db.prepare("SELECT id FROM jobs WHERE session_id=? AND workflow=? AND args=? AND status IN ('queued','running') LIMIT 1").get(a.workflowSessionId,b,c);if(d)throw Error(`Command n\xe0y đ\xe3 chạy trong phi\xean (${d.id}).`)}if(h.heavy&&(i.size>0||j))throw Error("Đang c\xf3 workflow nặng chạy. Kh\xf4ng chạy song song tr\xean m\xe1y 8GB.");if("render-video"===b){if(j)throw Error("Render lock đang hoạt động (concurrency=1)");let a=await k();(0,f.Rm)("system","info",`pre-render resource check: ${a.detail}`),j=!0}let l=`job_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`,n=(0,f.tB)();return f.db.prepare(`INSERT INTO jobs (id, workflow, channel, args, status, requested_by, created_at, updated_at,
      started_at, finished_at, output_path, error, candidate_ids)
     VALUES (?, ?, ?, ?, 'queued', ?, ?, ?, NULL, NULL, NULL, NULL, ?)`).run(l,b,d,c,e,n,n,JSON.stringify(a.candidateIds??[])),f.db.prepare("UPDATE jobs SET session_id=?, scan_mode=?, work_date=? WHERE id=?").run(a.workflowSessionId??a.sessionId??null,a.scanMode??"",a.workDate??null,l),(0,f.Rm)(l,"info",`queued: /${b} ${c} (channel=${d})`),i.add(l),m(l,b,c).finally(()=>{i.delete(l),"render-video"===b&&(j=!1)}),{jobId:l,status:"started"}}async function m(a,b,c){let e=(0,f.tB)();f.db.prepare("UPDATE jobs SET status='running', started_at=?, updated_at=? WHERE id=?").run(e,e,a),(0,f.Rm)(a,"info","runner started");let h=`/${b}${c?" "+c:""}`,i=process.env.OPENCODE_BIN??"opencode",j=(0,d.spawn)(i,["run","--auto","--archived",h],{cwd:g.IM,env:{...process.env},stdio:["ignore","pipe","pipe"]});j.pid&&f.db.prepare("UPDATE jobs SET pid=? WHERE id=?").run(j.pid,a),j.stdout.on("data",b=>{for(let c of(0,g.E$)(b.toString("utf8")).split(/\r?\n/))c.trim()&&(0,f.Rm)(a,"info",c.slice(0,2e3))}),j.stderr.on("data",b=>{for(let c of(0,g.E$)(b.toString("utf8")).split(/\r?\n/))c.trim()&&(0,f.Rm)(a,"warn",c.slice(0,2e3))});let k=await new Promise(b=>{j.on("error",c=>{(0,f.Rm)(a,"error",`spawn error: ${(0,g.E$)(c.message)}`),b({code:-1,signal:null})}),j.on("close",(a,c)=>b({code:a,signal:c}))}),l=(0,f.tB)();if(0===k.code)f.db.prepare("UPDATE jobs SET status='succeeded', finished_at=?, updated_at=?, error=NULL WHERE id=?").run(l,l,a),(0,f.Rm)(a,"info","runner finished successfully");else{let b=`exit=${k.code??"null"} signal=${k.signal??"none"}`;f.db.prepare("UPDATE jobs SET status='failed', finished_at=?, updated_at=?, error=? WHERE id=?").run(l,l,b,a),(0,f.Rm)(a,"error",`runner failed: ${b}`)}}function n(a){let b=f.db.prepare("SELECT status FROM jobs WHERE id=?").get(a);if(!b)throw Error("Job kh\xf4ng tồn tại");if("succeeded"===b.status||"failed"===b.status)throw Error("Job đ\xe3 kết th\xfac, kh\xf4ng thể cancel");let c=(0,f.tB)();f.db.prepare("UPDATE jobs SET status='cancelled', finished_at=?, updated_at=? WHERE id=?").run(c,c,a),(0,f.Rm)(a,"warn","cancel requested by admin")}function o(a=50){return f.db.prepare("SELECT * FROM jobs ORDER BY created_at DESC LIMIT ?").all(a)}function p(a){return f.db.prepare("SELECT * FROM jobs WHERE id=?").get(a)??null}function q(a,b=300){return f.db.prepare("SELECT * FROM job_logs WHERE job_id=? ORDER BY id ASC LIMIT ?").all(a,b)}function r(a=50){return f.db.prepare("SELECT * FROM audit_log ORDER BY id DESC LIMIT ?").all(a)}!function(){let a=new Date(Date.now()-3e5).toISOString();for(let b of f.db.prepare("SELECT id, pid FROM jobs WHERE status IN ('queued','running') AND created_at < ?").all(a)){let a=(0,f.tB)();f.db.prepare("UPDATE jobs SET status='failed', finished_at=?, updated_at=?, error=? WHERE id=? AND status IN ('queued','running')").run(a,a,"runner restarted before child process closed",b.id),(0,f.Rm)(b.id,"warn","recovered stale job after runner restart")}}(),function(){for(let a of f.db.prepare("SELECT id, pid FROM jobs WHERE status IN ('queued','running') AND pid IS NOT NULL").all())try{process.kill(a.pid,0)}catch{let b=(0,f.tB)();f.db.prepare("UPDATE jobs SET status='failed', finished_at=?, updated_at=?, error=? WHERE id=? AND status IN ('queued','running')").run(b,b,"child process exited before runner could record result",a.id),(0,f.Rm)(a.id,"warn","recovered orphan job: child no longer exists")}}()},96487:()=>{}};