exports.id=449,exports.ids=[449],exports.modules={15143:(a,b,c)=>{Promise.resolve().then(c.t.bind(c,81170,23)),Promise.resolve().then(c.t.bind(c,23597,23)),Promise.resolve().then(c.t.bind(c,36893,23)),Promise.resolve().then(c.t.bind(c,89748,23)),Promise.resolve().then(c.t.bind(c,6060,23)),Promise.resolve().then(c.t.bind(c,7184,23)),Promise.resolve().then(c.t.bind(c,69576,23)),Promise.resolve().then(c.t.bind(c,73041,23)),Promise.resolve().then(c.t.bind(c,51384,23))},16953:(a,b,c)=>{"use strict";c.r(b),c.d(b,{default:()=>f,metadata:()=>e});var d=c(75338);c(82704);let e={title:"MẮT KỂ MEDIA — Newsroom & Creator Studio",description:"Nh\xecn sự kiện – Hiểu bản chất – Kể sự thật."};function f({children:a}){return(0,d.jsx)("html",{lang:"vi",children:(0,d.jsx)("body",{children:a})})}},27143:(a,b,c)=>{"use strict";c.d(b,{PL:()=>s,Rm:()=>q,db:()=>l,i:()=>r,sb:()=>p,tB:()=>o});var d=c(76760),e=c.n(d),f=c(73024),g=c.n(f);let{DatabaseSync:h}=c(79868),i=e().join(process.cwd(),"data","web"),j=e().join(i,"dashboard.sqlite");g().mkdirSync(i,{recursive:!0});let k=globalThis,l=k.__mkDb??new h(j,{timeout:5e3});k.__mkDb=l,l.exec(`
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
`);let m=l.prepare("PRAGMA table_info(jobs)").all(),n=(a,b)=>{m.some(b=>b.name===a)||l.exec(`ALTER TABLE jobs ADD COLUMN ${b}`)};function o(){return new Date().toISOString()}function p(a,b,c,d){l.prepare("INSERT INTO audit_log (timestamp, actor, action, target, detail) VALUES (?, ?, ?, ?, ?)").run(o(),a,b,c,d)}function q(a,b,c){l.prepare("INSERT INTO job_logs (job_id, timestamp, level, message) VALUES (?, ?, ?, ?)").run(a,o(),b,c)}function r(a,b){return!!l.prepare("SELECT 1 FROM approvals WHERE kind = ? AND target = ? LIMIT 1").get(a,b)}function s(a,b){let c=l.prepare("SELECT value FROM settings WHERE key = ?").get(a);return c?.value??b}n("pid","pid INTEGER"),n("session_id","session_id TEXT"),n("scan_mode","scan_mode TEXT NOT NULL DEFAULT ''"),n("work_date","work_date TEXT"),n("story_slug","story_slug TEXT"),n("command_preview","command_preview TEXT"),n("output_paths","output_paths TEXT NOT NULL DEFAULT '[]'"),n("exit_code","exit_code INTEGER")},44562:(a,b,c)=>{Promise.resolve().then(c.bind(c,85556))},45407:(a,b,c)=>{Promise.resolve().then(c.t.bind(c,54160,23)),Promise.resolve().then(c.t.bind(c,31603,23)),Promise.resolve().then(c.t.bind(c,68495,23)),Promise.resolve().then(c.t.bind(c,75170,23)),Promise.resolve().then(c.t.bind(c,77526,23)),Promise.resolve().then(c.t.bind(c,78922,23)),Promise.resolve().then(c.t.bind(c,29234,23)),Promise.resolve().then(c.t.bind(c,12263,23)),Promise.resolve().then(c.bind(c,82146))},66147:(a,b,c)=>{"use strict";c.d(b,{I5:()=>t,JR:()=>s,Ny:()=>r,OD:()=>x,Yl:()=>m,if:()=>w,jw:()=>p,kY:()=>u,lx:()=>q,qv:()=>n,uF:()=>o});var d=c(77598),e=c.n(d),f=c(86802),g=c(27143);let h="mk_session",i="mk_csrf";function j(){return"true"===process.env.COOKIE_SECURE}function k(a){return e().createHmac("sha256",function(){let a=process.env.SESSION_SECRET;if(!a||a.length<16)throw Error("SESSION_SECRET must be set to a value of at least 16 characters");return a}()).update(a).digest("base64url")}function l(a,b){let c=Buffer.from(a),d=Buffer.from(b);return c.length===d.length&&e().timingSafeEqual(c,d)}function m(){return!!(0,g.PL)("admin_password_hash","")}function n(a,b){if(m())throw Error("Admin already configured");g.db.prepare("INSERT INTO settings (key, value) VALUES ('admin_password_hash', ?)").run(function(a,b=e().randomBytes(16).toString("hex")){let c=e().scryptSync(a,b,32).toString("hex");return`scrypt:${b}:${c}`}(a)),(0,g.sb)(b,"admin_configured","settings/admin_password_hash","initial single-admin setup")}function o(a){let b=(0,g.PL)("admin_password_hash","");if(!b)return!1;let[c,d,f]=b.split(":");return"scrypt"===c&&!!d&&!!f&&l(e().scryptSync(a,d,32).toString("hex"),f)}async function p(a="admin"){let b={user:a,expires:Date.now()+288e5,nonce:e().randomBytes(12).toString("hex")},c=Buffer.from(JSON.stringify(b)).toString("base64url"),d=`${c}.${k(c)}`,l=await (0,f.UL)();l.set(h,d,{httpOnly:!0,secure:j(),sameSite:"lax",path:"/",expires:new Date(b.expires)});let m=e().randomBytes(24).toString("base64url");l.set(i,m,{httpOnly:!1,secure:j(),sameSite:"lax",path:"/",expires:new Date(b.expires)}),(0,g.sb)(a,"login","session","session created")}async function q(){let a=await (0,f.UL)(),b=await r()??"unknown";a.delete(h),a.delete(i),(0,g.sb)(b,"logout","session","session destroyed")}async function r(){let a=(await (0,f.UL)()).get(h)?.value;if(!a)return null;let[b,c]=a.split(".");if(!b||!c||!l(c,k(b)))return null;try{let a=JSON.parse(Buffer.from(b,"base64url").toString("utf8"));if("number"!=typeof a.expires||a.expires<Date.now())return null;return"string"==typeof a.user?a.user:null}catch{return null}}async function s(){let a=await r();if(!a)throw Error("UNAUTHORIZED");return a}async function t(){return(await (0,f.UL)()).get(i)?.value??""}async function u(a){return!!a&&l(a,await t())}let v=new Map;function w(a,b=30,c=6e4){let d=Date.now(),e=v.get(a);return!e||e.reset<d?(v.set(a,{count:1,reset:d+c}),!0):!(e.count>=b)&&(e.count+=1,!0)}function x(a,b,c,d){(0,g.sb)(a,b,c,d)}},82704:()=>{},85556:(a,b,c)=>{"use strict";c.d(b,{Shell:()=>d});let d=(0,c(97954).registerClientReference)(function(){throw Error("Attempted to call Shell() from the server but Shell is on the client. It's not possible to invoke a client function from the server, it can only be rendered as a Component or passed to props of a Client Component.")},"/Users/duongdev/Desktop/yt/vietnam-news-starter/web/components/Shell.tsx","Shell")},86457:(a,b,c)=>{"use strict";c.r(b),c.d(b,{default:()=>i,dynamic:()=>h});var d=c(75338),e=c(82161),f=c(66147),g=c(85556);let h="force-dynamic";async function i({children:a}){let b=await (0,f.Ny)();return b||(0,e.redirect)("/login"),(0,d.jsx)(g.Shell,{user:b,children:a})}},88302:(a,b,c)=>{"use strict";c.d(b,{Shell:()=>j});var d=c(21124),e=c(3991),f=c.n(e),g=c(42378),h=c(24515);let i=[{href:"/",label:"Overview",icon:"◇"},{href:"/news",label:"News Desk",icon:"▤"},{href:"/research",label:"Research Desk",icon:"⌕"},{href:"/script",label:"Script Studio",icon:"✎"},{href:"/safety",label:"Safety & Copyright",icon:"⛨"},{href:"/video",label:"Video Studio",icon:"▶"},{href:"/channels",label:"Channel Manager",icon:"▣"},{href:"/jobs",label:"Jobs & Logs",icon:"≡"},{href:"/system",label:"MCP & System",icon:"◉"},{href:"/cleanup",label:"Dọn dẹp dự \xe1n",icon:"⌫"}];function j({children:a,user:b}){let c=(0,g.usePathname)();async function e(){await fetch("/api/auth/logout",{method:"POST"}),window.location.href="/login"}return(0,d.jsxs)("div",{className:"shell",children:[(0,d.jsxs)("aside",{className:"sidebar",children:[(0,d.jsxs)("div",{className:"brand",children:[(0,d.jsx)(h.default,{src:"/brand/logo.png",alt:"MẮT KỂ",width:38,height:38,priority:!0}),(0,d.jsxs)("div",{className:"brand-text",children:[(0,d.jsx)("strong",{children:"MẮT KỂ"}),(0,d.jsx)("span",{children:"NEWSROOM & STUDIO"})]})]}),(0,d.jsx)("div",{className:"nav-section",children:"Điều h\xe0nh"}),i.map(a=>{let b="/"===a.href?"/"===c:c.startsWith(a.href);return(0,d.jsx)(f(),{href:a.href,className:`nav-link ${b?"active":""}`,children:(0,d.jsxs)("span",{children:[a.icon," ",a.label]})},a.href)}),(0,d.jsx)("div",{className:"nav-section",children:"K\xeanh"}),(0,d.jsxs)("div",{className:"nav-link active",children:[(0,d.jsx)("span",{children:"▶ YouTube"}),(0,d.jsx)("span",{className:"badge",children:"LIVE"})]}),(0,d.jsxs)("div",{className:"nav-link active",children:[(0,d.jsx)("span",{children:"▣ TikTok"}),(0,d.jsx)("span",{className:"badge",children:"LIVE"})]}),(0,d.jsx)("div",{className:"spacer"}),(0,d.jsx)("div",{className:"nav-section",children:"Phi\xean"}),(0,d.jsx)("div",{className:"nav-link",children:(0,d.jsxs)("span",{className:"muted small",children:["Admin: ",b]})}),(0,d.jsx)("button",{className:"btn small",onClick:e,children:"Đăng xuất"})]}),(0,d.jsx)("main",{className:"main",children:a})]})}},90903:()=>{},91418:(a,b,c)=>{Promise.resolve().then(c.bind(c,88302))},96479:()=>{}};