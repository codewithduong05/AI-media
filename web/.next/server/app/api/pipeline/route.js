(()=>{var a={};a.id=68,a.ids=[68],a.modules={261:a=>{"use strict";a.exports=require("next/dist/shared/lib/router/utils/app-paths")},3295:a=>{"use strict";a.exports=require("next/dist/server/app-render/after-task-async-storage.external.js")},10846:a=>{"use strict";a.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},11295:(a,b,c)=>{"use strict";c.r(b),c.d(b,{handler:()=>I,patchFetch:()=>H,routeModule:()=>D,serverHooks:()=>G,workAsyncStorage:()=>E,workUnitAsyncStorage:()=>F});var d={};c.r(d),c.d(d,{GET:()=>B,POST:()=>C,dynamic:()=>z,runtime:()=>y});var e=c(95736),f=c(9117),g=c(4044),h=c(39326),i=c(32324),j=c(261),k=c(54290),l=c(85328),m=c(38928),n=c(46595),o=c(3421),p=c(17679),q=c(41681),r=c(63446),s=c(86439),t=c(51356),u=c(10641),v=c(45711),w=c(66147),x=c(27143);let y="nodejs",z="force-dynamic",A=v.Ik({action:v.k5(["start","continue","retry"]),id:v.Yj().optional(),channel:v.k5(["youtube","tiktok"]).optional(),scanMode:v.k5(["rss","tiktok","youtube"]).optional(),csrf:v.Yj().min(8)});async function B(){try{await (0,w.JR)();let a=x.db.prepare("SELECT * FROM pipeline_runs ORDER BY created_at DESC LIMIT 30").all();return u.NextResponse.json({pipelines:a.map(a=>({...a,children:x.db.prepare("SELECT * FROM pipeline_children WHERE parent_id=? ORDER BY start_time").all(a.id)}))})}catch{return u.NextResponse.json({error:"Unauthorized"},{status:401})}}async function C(a){let b="unknown";try{b=await (0,w.JR)();let c=A.safeParse(await a.json().catch(()=>null));if(!c.success)return u.NextResponse.json({error:"Invalid request"},{status:400});if(!await (0,w.kY)(c.data.csrf))return u.NextResponse.json({error:"CSRF invalid"},{status:403});return(0,w.OD)(b,"pipeline_v1_blocked",c.data.id??"new-pipeline",`action=${c.data.action}; reason=approval/artifact binding incomplete`),u.NextResponse.json({error:"Pipeline một chạm V1 đang tạm kh\xf3a v\xec checkpoint chưa x\xe1c thực approval theo đ\xfang artifact v\xe0 c\xf3 thể bỏ qua render gate. H\xe3y chạy từng workflow trong Overview; chỉ bật lại khi Pipeline V2 kiểm tra candidate/script/storyboard/render approval theo session.",code:"PIPELINE_V1_DISABLED_UNSAFE_GATES"},{status:503})}catch(b){let a=b instanceof Error?b.message:"Pipeline error";if("UNAUTHORIZED"===a)return u.NextResponse.json({error:"Unauthorized"},{status:401});return u.NextResponse.json({error:a},{status:400})}}let D=new e.AppRouteRouteModule({definition:{kind:f.RouteKind.APP_ROUTE,page:"/api/pipeline/route",pathname:"/api/pipeline",filename:"route",bundlePath:"app/api/pipeline/route"},distDir:".next",relativeProjectDir:"",resolvedPagePath:"/Users/duongdev/Desktop/yt/vietnam-news-starter/web/app/api/pipeline/route.ts",nextConfigOutput:"",userland:d}),{workAsyncStorage:E,workUnitAsyncStorage:F,serverHooks:G}=D;function H(){return(0,g.patchFetch)({workAsyncStorage:E,workUnitAsyncStorage:F})}async function I(a,b,c){var d;let e="/api/pipeline/route";"/index"===e&&(e="/");let g=await D.prepare(a,b,{srcPage:e,multiZoneDraftMode:!1});if(!g)return b.statusCode=400,b.end("Bad Request"),null==c.waitUntil||c.waitUntil.call(c,Promise.resolve()),null;let{buildId:u,params:v,nextConfig:w,isDraftMode:x,prerenderManifest:y,routerServerContext:z,isOnDemandRevalidate:A,revalidateOnlyGenerated:B,resolvedPathname:C}=g,E=(0,j.normalizeAppPath)(e),F=!!(y.dynamicRoutes[E]||y.routes[C]);if(F&&!x){let a=!!y.routes[C],b=y.dynamicRoutes[E];if(b&&!1===b.fallback&&!a)throw new s.NoFallbackError}let G=null;!F||D.isDev||x||(G="/index"===(G=C)?"/":G);let H=!0===D.isDev||!F,I=F&&!H,J=a.method||"GET",K=(0,i.getTracer)(),L=K.getActiveScopeSpan(),M={params:v,prerenderManifest:y,renderOpts:{experimental:{cacheComponents:!!w.experimental.cacheComponents,authInterrupts:!!w.experimental.authInterrupts},supportsDynamicResponse:H,incrementalCache:(0,h.getRequestMeta)(a,"incrementalCache"),cacheLifeProfiles:null==(d=w.experimental)?void 0:d.cacheLife,isRevalidate:I,waitUntil:c.waitUntil,onClose:a=>{b.on("close",a)},onAfterTaskError:void 0,onInstrumentationRequestError:(b,c,d)=>D.onRequestError(a,b,d,z)},sharedContext:{buildId:u}},N=new k.NodeNextRequest(a),O=new k.NodeNextResponse(b),P=l.NextRequestAdapter.fromNodeNextRequest(N,(0,l.signalFromNodeResponse)(b));try{let d=async c=>D.handle(P,M).finally(()=>{if(!c)return;c.setAttributes({"http.status_code":b.statusCode,"next.rsc":!1});let d=K.getRootSpanAttributes();if(!d)return;if(d.get("next.span_type")!==m.BaseServerSpan.handleRequest)return void console.warn(`Unexpected root span type '${d.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let e=d.get("next.route");if(e){let a=`${J} ${e}`;c.setAttributes({"next.route":e,"http.route":e,"next.span_name":a}),c.updateName(a)}else c.updateName(`${J} ${a.url}`)}),g=async g=>{var i,j;let k=async({previousCacheEntry:f})=>{try{if(!(0,h.getRequestMeta)(a,"minimalMode")&&A&&B&&!f)return b.statusCode=404,b.setHeader("x-nextjs-cache","REVALIDATED"),b.end("This page could not be found"),null;let e=await d(g);a.fetchMetrics=M.renderOpts.fetchMetrics;let i=M.renderOpts.pendingWaitUntil;i&&c.waitUntil&&(c.waitUntil(i),i=void 0);let j=M.renderOpts.collectedTags;if(!F)return await (0,o.I)(N,O,e,M.renderOpts.pendingWaitUntil),null;{let a=await e.blob(),b=(0,p.toNodeOutgoingHttpHeaders)(e.headers);j&&(b[r.NEXT_CACHE_TAGS_HEADER]=j),!b["content-type"]&&a.type&&(b["content-type"]=a.type);let c=void 0!==M.renderOpts.collectedRevalidate&&!(M.renderOpts.collectedRevalidate>=r.INFINITE_CACHE)&&M.renderOpts.collectedRevalidate,d=void 0===M.renderOpts.collectedExpire||M.renderOpts.collectedExpire>=r.INFINITE_CACHE?void 0:M.renderOpts.collectedExpire;return{value:{kind:t.CachedRouteKind.APP_ROUTE,status:e.status,body:Buffer.from(await a.arrayBuffer()),headers:b},cacheControl:{revalidate:c,expire:d}}}}catch(b){throw(null==f?void 0:f.isStale)&&await D.onRequestError(a,b,{routerKind:"App Router",routePath:e,routeType:"route",revalidateReason:(0,n.c)({isRevalidate:I,isOnDemandRevalidate:A})},z),b}},l=await D.handleResponse({req:a,nextConfig:w,cacheKey:G,routeKind:f.RouteKind.APP_ROUTE,isFallback:!1,prerenderManifest:y,isRoutePPREnabled:!1,isOnDemandRevalidate:A,revalidateOnlyGenerated:B,responseGenerator:k,waitUntil:c.waitUntil});if(!F)return null;if((null==l||null==(i=l.value)?void 0:i.kind)!==t.CachedRouteKind.APP_ROUTE)throw Object.defineProperty(Error(`Invariant: app-route received invalid cache entry ${null==l||null==(j=l.value)?void 0:j.kind}`),"__NEXT_ERROR_CODE",{value:"E701",enumerable:!1,configurable:!0});(0,h.getRequestMeta)(a,"minimalMode")||b.setHeader("x-nextjs-cache",A?"REVALIDATED":l.isMiss?"MISS":l.isStale?"STALE":"HIT"),x&&b.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let m=(0,p.fromNodeOutgoingHttpHeaders)(l.value.headers);return(0,h.getRequestMeta)(a,"minimalMode")&&F||m.delete(r.NEXT_CACHE_TAGS_HEADER),!l.cacheControl||b.getHeader("Cache-Control")||m.get("Cache-Control")||m.set("Cache-Control",(0,q.getCacheControlHeader)(l.cacheControl)),await (0,o.I)(N,O,new Response(l.value.body,{headers:m,status:l.value.status||200})),null};L?await g(L):await K.withPropagatedContext(a.headers,()=>K.trace(m.BaseServerSpan.handleRequest,{spanName:`${J} ${a.url}`,kind:i.SpanKind.SERVER,attributes:{"http.method":J,"http.target":a.url}},g))}catch(b){if(b instanceof s.NoFallbackError||await D.onRequestError(a,b,{routerKind:"App Router",routePath:E,routeType:"route",revalidateReason:(0,n.c)({isRevalidate:I,isOnDemandRevalidate:A})}),F)throw b;return await (0,o.I)(N,O,new Response(null,{status:500})),null}}},19121:a=>{"use strict";a.exports=require("next/dist/server/app-render/action-async-storage.external.js")},27143:(a,b,c)=>{"use strict";c.d(b,{PL:()=>s,Rm:()=>q,db:()=>l,i:()=>r,sb:()=>p,tB:()=>o});var d=c(76760),e=c.n(d),f=c(73024),g=c.n(f);let{DatabaseSync:h}=c(80099),i=e().join(process.cwd(),"data","web"),j=e().join(i,"dashboard.sqlite");g().mkdirSync(i,{recursive:!0});let k=globalThis,l=k.__mkDb??new h(j,{timeout:5e3});k.__mkDb=l,l.exec(`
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
`);let m=l.prepare("PRAGMA table_info(jobs)").all(),n=(a,b)=>{m.some(b=>b.name===a)||l.exec(`ALTER TABLE jobs ADD COLUMN ${b}`)};function o(){return new Date().toISOString()}function p(a,b,c,d){l.prepare("INSERT INTO audit_log (timestamp, actor, action, target, detail) VALUES (?, ?, ?, ?, ?)").run(o(),a,b,c,d)}function q(a,b,c){l.prepare("INSERT INTO job_logs (job_id, timestamp, level, message) VALUES (?, ?, ?, ?)").run(a,o(),b,c)}function r(a,b){return!!l.prepare("SELECT 1 FROM approvals WHERE kind = ? AND target = ? LIMIT 1").get(a,b)}function s(a,b){let c=l.prepare("SELECT value FROM settings WHERE key = ?").get(a);return c?.value??b}n("pid","pid INTEGER"),n("session_id","session_id TEXT"),n("scan_mode","scan_mode TEXT NOT NULL DEFAULT ''"),n("work_date","work_date TEXT"),n("story_slug","story_slug TEXT"),n("command_preview","command_preview TEXT"),n("output_paths","output_paths TEXT NOT NULL DEFAULT '[]'"),n("exit_code","exit_code INTEGER")},29294:a=>{"use strict";a.exports=require("next/dist/server/app-render/work-async-storage.external.js")},44870:a=>{"use strict";a.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},63033:a=>{"use strict";a.exports=require("next/dist/server/app-render/work-unit-async-storage.external.js")},66147:(a,b,c)=>{"use strict";c.d(b,{I5:()=>t,JR:()=>s,Ny:()=>r,OD:()=>x,Yl:()=>m,if:()=>w,jw:()=>p,kY:()=>u,lx:()=>q,qv:()=>n,uF:()=>o});var d=c(77598),e=c.n(d),f=c(86802),g=c(27143);let h="mk_session",i="mk_csrf";function j(){return"true"===process.env.COOKIE_SECURE}function k(a){return e().createHmac("sha256",function(){let a=process.env.SESSION_SECRET;if(!a||a.length<16)throw Error("SESSION_SECRET must be set to a value of at least 16 characters");return a}()).update(a).digest("base64url")}function l(a,b){let c=Buffer.from(a),d=Buffer.from(b);return c.length===d.length&&e().timingSafeEqual(c,d)}function m(){return!!(0,g.PL)("admin_password_hash","")}function n(a,b){if(m())throw Error("Admin already configured");g.db.prepare("INSERT INTO settings (key, value) VALUES ('admin_password_hash', ?)").run(function(a,b=e().randomBytes(16).toString("hex")){let c=e().scryptSync(a,b,32).toString("hex");return`scrypt:${b}:${c}`}(a)),(0,g.sb)(b,"admin_configured","settings/admin_password_hash","initial single-admin setup")}function o(a){let b=(0,g.PL)("admin_password_hash","");if(!b)return!1;let[c,d,f]=b.split(":");return"scrypt"===c&&!!d&&!!f&&l(e().scryptSync(a,d,32).toString("hex"),f)}async function p(a="admin"){let b={user:a,expires:Date.now()+288e5,nonce:e().randomBytes(12).toString("hex")},c=Buffer.from(JSON.stringify(b)).toString("base64url"),d=`${c}.${k(c)}`,l=await (0,f.UL)();l.set(h,d,{httpOnly:!0,secure:j(),sameSite:"lax",path:"/",expires:new Date(b.expires)});let m=e().randomBytes(24).toString("base64url");l.set(i,m,{httpOnly:!1,secure:j(),sameSite:"lax",path:"/",expires:new Date(b.expires)}),(0,g.sb)(a,"login","session","session created")}async function q(){let a=await (0,f.UL)(),b=await r()??"unknown";a.delete(h),a.delete(i),(0,g.sb)(b,"logout","session","session destroyed")}async function r(){let a=(await (0,f.UL)()).get(h)?.value;if(!a)return null;let[b,c]=a.split(".");if(!b||!c||!l(c,k(b)))return null;try{let a=JSON.parse(Buffer.from(b,"base64url").toString("utf8"));if("number"!=typeof a.expires||a.expires<Date.now())return null;return"string"==typeof a.user?a.user:null}catch{return null}}async function s(){let a=await r();if(!a)throw Error("UNAUTHORIZED");return a}async function t(){return(await (0,f.UL)()).get(i)?.value??""}async function u(a){return!!a&&l(a,await t())}let v=new Map;function w(a,b=30,c=6e4){let d=Date.now(),e=v.get(a);return!e||e.reset<d?(v.set(a,{count:1,reset:d+c}),!0):!(e.count>=b)&&(e.count+=1,!0)}function x(a,b,c,d){(0,g.sb)(a,b,c,d)}},73024:a=>{"use strict";a.exports=require("node:fs")},76760:a=>{"use strict";a.exports=require("node:path")},77598:a=>{"use strict";a.exports=require("node:crypto")},78335:()=>{},80099:a=>{"use strict";a.exports=require("node:sqlite")},86439:a=>{"use strict";a.exports=require("next/dist/shared/lib/no-fallback-error.external")},96487:()=>{}};var b=require("../../../webpack-runtime.js");b.C(a);var c=b.X(0,[415,802,692,711],()=>b(b.s=11295));module.exports=c})();