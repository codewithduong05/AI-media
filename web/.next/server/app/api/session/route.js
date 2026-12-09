(()=>{var a={};a.id=754,a.ids=[754],a.modules={261:a=>{"use strict";a.exports=require("next/dist/shared/lib/router/utils/app-paths")},3295:a=>{"use strict";a.exports=require("next/dist/server/app-render/after-task-async-storage.external.js")},10846:a=>{"use strict";a.exports=require("next/dist/compiled/next-server/app-page.runtime.prod.js")},19121:a=>{"use strict";a.exports=require("next/dist/server/app-render/action-async-storage.external.js")},27143:(a,b,c)=>{"use strict";c.d(b,{PL:()=>s,Rm:()=>q,db:()=>l,i:()=>r,sb:()=>p,tB:()=>o});var d=c(76760),e=c.n(d),f=c(73024),g=c.n(f);let{DatabaseSync:h}=c(80099),i=e().join(process.cwd(),"data","web"),j=e().join(i,"dashboard.sqlite");g().mkdirSync(i,{recursive:!0});let k=globalThis,l=k.__mkDb??new h(j,{timeout:5e3});k.__mkDb=l,l.exec(`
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
`);let m=l.prepare("PRAGMA table_info(jobs)").all(),n=(a,b)=>{m.some(b=>b.name===a)||l.exec(`ALTER TABLE jobs ADD COLUMN ${b}`)};function o(){return new Date().toISOString()}function p(a,b,c,d){l.prepare("INSERT INTO audit_log (timestamp, actor, action, target, detail) VALUES (?, ?, ?, ?, ?)").run(o(),a,b,c,d)}function q(a,b,c){l.prepare("INSERT INTO job_logs (job_id, timestamp, level, message) VALUES (?, ?, ?, ?)").run(a,o(),b,c)}function r(a,b){return!!l.prepare("SELECT 1 FROM approvals WHERE kind = ? AND target = ? LIMIT 1").get(a,b)}function s(a,b){let c=l.prepare("SELECT value FROM settings WHERE key = ?").get(a);return c?.value??b}n("pid","pid INTEGER"),n("session_id","session_id TEXT"),n("scan_mode","scan_mode TEXT NOT NULL DEFAULT ''"),n("work_date","work_date TEXT"),n("story_slug","story_slug TEXT"),n("command_preview","command_preview TEXT"),n("output_paths","output_paths TEXT NOT NULL DEFAULT '[]'"),n("exit_code","exit_code INTEGER")},29294:a=>{"use strict";a.exports=require("next/dist/server/app-render/work-async-storage.external.js")},44870:a=>{"use strict";a.exports=require("next/dist/compiled/next-server/app-route.runtime.prod.js")},63033:a=>{"use strict";a.exports=require("next/dist/server/app-render/work-unit-async-storage.external.js")},64563:(a,b,c)=>{"use strict";c.r(b),c.d(b,{handler:()=>K,patchFetch:()=>J,routeModule:()=>F,serverHooks:()=>I,workAsyncStorage:()=>G,workUnitAsyncStorage:()=>H});var d={};c.r(d),c.d(d,{GET:()=>C,POST:()=>E,dynamic:()=>B,runtime:()=>A});var e=c(95736),f=c(9117),g=c(4044),h=c(39326),i=c(32324),j=c(261),k=c(54290),l=c(85328),m=c(38928),n=c(46595),o=c(3421),p=c(17679),q=c(41681),r=c(63446),s=c(86439),t=c(51356),u=c(10641),v=c(77598),w=c.n(v),x=c(66147),y=c(27143),z=c(45711);let A="nodejs",B="force-dynamic";async function C(){let a=await (0,x.Ny)(),b=await (0,x.I5)(),c=u.NextResponse.json({authenticated:!!a,user:a,csrf:b,needsSetup:!(0,x.Yl)(),workspaces:a?y.db.prepare("SELECT * FROM workflow_sessions ORDER BY updated_at DESC LIMIT 30").all():[]});return b||(b=w().randomBytes(24).toString("base64url"),c.cookies.set("mk_csrf",b,{httpOnly:!1,secure:"true"===process.env.COOKIE_SECURE,sameSite:"lax",path:"/",maxAge:28800})),c}let D=z.Ik({id:z.Yj().optional(),workDate:z.Yj().regex(/^\d{4}-\d{2}-\d{2}$/),channel:z.k5(["youtube","tiktok"]),scanMode:z.k5(["","tiktok","youtube","rss"]),csrf:z.Yj().min(8)});async function E(a){try{let b=await (0,x.JR)(),c=D.safeParse(await a.json().catch(()=>null));if(!c.success)return u.NextResponse.json({error:"Context kh\xf4ng hợp lệ"},{status:400});if(!await (0,x.kY)(c.data.csrf))return u.NextResponse.json({error:"CSRF kh\xf4ng hợp lệ"},{status:403});let{id:d,workDate:e,channel:f,scanMode:g}=c.data;if(d){if(!y.db.prepare("UPDATE workflow_sessions SET work_date=?, channel=?, scan_mode=?, updated_at=? WHERE id=?").run(e,f,g,new Date().toISOString(),d).changes)return u.NextResponse.json({error:"Session kh\xf4ng tồn tại"},{status:404})}else{let a=`ws_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,8)}`;return y.db.prepare("INSERT INTO workflow_sessions (id,work_date,channel,scan_mode,created_at,updated_at) VALUES (?,?,?,?,?,?)").run(a,e,f,g,new Date().toISOString(),new Date().toISOString()),(0,x.OD)(b,"workspace_context_updated",a,`${e} ${f} ${g}`),u.NextResponse.json({id:a,workspaces:y.db.prepare("SELECT * FROM workflow_sessions ORDER BY updated_at DESC LIMIT 30").all()})}return(0,x.OD)(b,"workspace_context_updated",d??"new",`${e} ${f} ${g}`),u.NextResponse.json({id:d,workspaces:y.db.prepare("SELECT * FROM workflow_sessions ORDER BY updated_at DESC LIMIT 30").all()})}catch(a){return u.NextResponse.json({error:a instanceof Error&&"UNAUTHORIZED"===a.message?"Unauthorized":"Lỗi cập nhật context"},{status:401})}}let F=new e.AppRouteRouteModule({definition:{kind:f.RouteKind.APP_ROUTE,page:"/api/session/route",pathname:"/api/session",filename:"route",bundlePath:"app/api/session/route"},distDir:".next",relativeProjectDir:"",resolvedPagePath:"/Users/duongdev/Desktop/yt/vietnam-news-starter/web/app/api/session/route.ts",nextConfigOutput:"",userland:d}),{workAsyncStorage:G,workUnitAsyncStorage:H,serverHooks:I}=F;function J(){return(0,g.patchFetch)({workAsyncStorage:G,workUnitAsyncStorage:H})}async function K(a,b,c){var d;let e="/api/session/route";"/index"===e&&(e="/");let g=await F.prepare(a,b,{srcPage:e,multiZoneDraftMode:!1});if(!g)return b.statusCode=400,b.end("Bad Request"),null==c.waitUntil||c.waitUntil.call(c,Promise.resolve()),null;let{buildId:u,params:v,nextConfig:w,isDraftMode:x,prerenderManifest:y,routerServerContext:z,isOnDemandRevalidate:A,revalidateOnlyGenerated:B,resolvedPathname:C}=g,D=(0,j.normalizeAppPath)(e),E=!!(y.dynamicRoutes[D]||y.routes[C]);if(E&&!x){let a=!!y.routes[C],b=y.dynamicRoutes[D];if(b&&!1===b.fallback&&!a)throw new s.NoFallbackError}let G=null;!E||F.isDev||x||(G="/index"===(G=C)?"/":G);let H=!0===F.isDev||!E,I=E&&!H,J=a.method||"GET",K=(0,i.getTracer)(),L=K.getActiveScopeSpan(),M={params:v,prerenderManifest:y,renderOpts:{experimental:{cacheComponents:!!w.experimental.cacheComponents,authInterrupts:!!w.experimental.authInterrupts},supportsDynamicResponse:H,incrementalCache:(0,h.getRequestMeta)(a,"incrementalCache"),cacheLifeProfiles:null==(d=w.experimental)?void 0:d.cacheLife,isRevalidate:I,waitUntil:c.waitUntil,onClose:a=>{b.on("close",a)},onAfterTaskError:void 0,onInstrumentationRequestError:(b,c,d)=>F.onRequestError(a,b,d,z)},sharedContext:{buildId:u}},N=new k.NodeNextRequest(a),O=new k.NodeNextResponse(b),P=l.NextRequestAdapter.fromNodeNextRequest(N,(0,l.signalFromNodeResponse)(b));try{let d=async c=>F.handle(P,M).finally(()=>{if(!c)return;c.setAttributes({"http.status_code":b.statusCode,"next.rsc":!1});let d=K.getRootSpanAttributes();if(!d)return;if(d.get("next.span_type")!==m.BaseServerSpan.handleRequest)return void console.warn(`Unexpected root span type '${d.get("next.span_type")}'. Please report this Next.js issue https://github.com/vercel/next.js`);let e=d.get("next.route");if(e){let a=`${J} ${e}`;c.setAttributes({"next.route":e,"http.route":e,"next.span_name":a}),c.updateName(a)}else c.updateName(`${J} ${a.url}`)}),g=async g=>{var i,j;let k=async({previousCacheEntry:f})=>{try{if(!(0,h.getRequestMeta)(a,"minimalMode")&&A&&B&&!f)return b.statusCode=404,b.setHeader("x-nextjs-cache","REVALIDATED"),b.end("This page could not be found"),null;let e=await d(g);a.fetchMetrics=M.renderOpts.fetchMetrics;let i=M.renderOpts.pendingWaitUntil;i&&c.waitUntil&&(c.waitUntil(i),i=void 0);let j=M.renderOpts.collectedTags;if(!E)return await (0,o.I)(N,O,e,M.renderOpts.pendingWaitUntil),null;{let a=await e.blob(),b=(0,p.toNodeOutgoingHttpHeaders)(e.headers);j&&(b[r.NEXT_CACHE_TAGS_HEADER]=j),!b["content-type"]&&a.type&&(b["content-type"]=a.type);let c=void 0!==M.renderOpts.collectedRevalidate&&!(M.renderOpts.collectedRevalidate>=r.INFINITE_CACHE)&&M.renderOpts.collectedRevalidate,d=void 0===M.renderOpts.collectedExpire||M.renderOpts.collectedExpire>=r.INFINITE_CACHE?void 0:M.renderOpts.collectedExpire;return{value:{kind:t.CachedRouteKind.APP_ROUTE,status:e.status,body:Buffer.from(await a.arrayBuffer()),headers:b},cacheControl:{revalidate:c,expire:d}}}}catch(b){throw(null==f?void 0:f.isStale)&&await F.onRequestError(a,b,{routerKind:"App Router",routePath:e,routeType:"route",revalidateReason:(0,n.c)({isRevalidate:I,isOnDemandRevalidate:A})},z),b}},l=await F.handleResponse({req:a,nextConfig:w,cacheKey:G,routeKind:f.RouteKind.APP_ROUTE,isFallback:!1,prerenderManifest:y,isRoutePPREnabled:!1,isOnDemandRevalidate:A,revalidateOnlyGenerated:B,responseGenerator:k,waitUntil:c.waitUntil});if(!E)return null;if((null==l||null==(i=l.value)?void 0:i.kind)!==t.CachedRouteKind.APP_ROUTE)throw Object.defineProperty(Error(`Invariant: app-route received invalid cache entry ${null==l||null==(j=l.value)?void 0:j.kind}`),"__NEXT_ERROR_CODE",{value:"E701",enumerable:!1,configurable:!0});(0,h.getRequestMeta)(a,"minimalMode")||b.setHeader("x-nextjs-cache",A?"REVALIDATED":l.isMiss?"MISS":l.isStale?"STALE":"HIT"),x&&b.setHeader("Cache-Control","private, no-cache, no-store, max-age=0, must-revalidate");let m=(0,p.fromNodeOutgoingHttpHeaders)(l.value.headers);return(0,h.getRequestMeta)(a,"minimalMode")&&E||m.delete(r.NEXT_CACHE_TAGS_HEADER),!l.cacheControl||b.getHeader("Cache-Control")||m.get("Cache-Control")||m.set("Cache-Control",(0,q.getCacheControlHeader)(l.cacheControl)),await (0,o.I)(N,O,new Response(l.value.body,{headers:m,status:l.value.status||200})),null};L?await g(L):await K.withPropagatedContext(a.headers,()=>K.trace(m.BaseServerSpan.handleRequest,{spanName:`${J} ${a.url}`,kind:i.SpanKind.SERVER,attributes:{"http.method":J,"http.target":a.url}},g))}catch(b){if(b instanceof s.NoFallbackError||await F.onRequestError(a,b,{routerKind:"App Router",routePath:D,routeType:"route",revalidateReason:(0,n.c)({isRevalidate:I,isOnDemandRevalidate:A})}),E)throw b;return await (0,o.I)(N,O,new Response(null,{status:500})),null}}},66147:(a,b,c)=>{"use strict";c.d(b,{I5:()=>t,JR:()=>s,Ny:()=>r,OD:()=>x,Yl:()=>m,if:()=>w,jw:()=>p,kY:()=>u,lx:()=>q,qv:()=>n,uF:()=>o});var d=c(77598),e=c.n(d),f=c(86802),g=c(27143);let h="mk_session",i="mk_csrf";function j(){return"true"===process.env.COOKIE_SECURE}function k(a){return e().createHmac("sha256",function(){let a=process.env.SESSION_SECRET;if(!a||a.length<16)throw Error("SESSION_SECRET must be set to a value of at least 16 characters");return a}()).update(a).digest("base64url")}function l(a,b){let c=Buffer.from(a),d=Buffer.from(b);return c.length===d.length&&e().timingSafeEqual(c,d)}function m(){return!!(0,g.PL)("admin_password_hash","")}function n(a,b){if(m())throw Error("Admin already configured");g.db.prepare("INSERT INTO settings (key, value) VALUES ('admin_password_hash', ?)").run(function(a,b=e().randomBytes(16).toString("hex")){let c=e().scryptSync(a,b,32).toString("hex");return`scrypt:${b}:${c}`}(a)),(0,g.sb)(b,"admin_configured","settings/admin_password_hash","initial single-admin setup")}function o(a){let b=(0,g.PL)("admin_password_hash","");if(!b)return!1;let[c,d,f]=b.split(":");return"scrypt"===c&&!!d&&!!f&&l(e().scryptSync(a,d,32).toString("hex"),f)}async function p(a="admin"){let b={user:a,expires:Date.now()+288e5,nonce:e().randomBytes(12).toString("hex")},c=Buffer.from(JSON.stringify(b)).toString("base64url"),d=`${c}.${k(c)}`,l=await (0,f.UL)();l.set(h,d,{httpOnly:!0,secure:j(),sameSite:"lax",path:"/",expires:new Date(b.expires)});let m=e().randomBytes(24).toString("base64url");l.set(i,m,{httpOnly:!1,secure:j(),sameSite:"lax",path:"/",expires:new Date(b.expires)}),(0,g.sb)(a,"login","session","session created")}async function q(){let a=await (0,f.UL)(),b=await r()??"unknown";a.delete(h),a.delete(i),(0,g.sb)(b,"logout","session","session destroyed")}async function r(){let a=(await (0,f.UL)()).get(h)?.value;if(!a)return null;let[b,c]=a.split(".");if(!b||!c||!l(c,k(b)))return null;try{let a=JSON.parse(Buffer.from(b,"base64url").toString("utf8"));if("number"!=typeof a.expires||a.expires<Date.now())return null;return"string"==typeof a.user?a.user:null}catch{return null}}async function s(){let a=await r();if(!a)throw Error("UNAUTHORIZED");return a}async function t(){return(await (0,f.UL)()).get(i)?.value??""}async function u(a){return!!a&&l(a,await t())}let v=new Map;function w(a,b=30,c=6e4){let d=Date.now(),e=v.get(a);return!e||e.reset<d?(v.set(a,{count:1,reset:d+c}),!0):!(e.count>=b)&&(e.count+=1,!0)}function x(a,b,c,d){(0,g.sb)(a,b,c,d)}},73024:a=>{"use strict";a.exports=require("node:fs")},76760:a=>{"use strict";a.exports=require("node:path")},77598:a=>{"use strict";a.exports=require("node:crypto")},78335:()=>{},80099:a=>{"use strict";a.exports=require("node:sqlite")},86439:a=>{"use strict";a.exports=require("next/dist/shared/lib/no-fallback-error.external")},96487:()=>{}};var b=require("../../../webpack-runtime.js");b.C(a);var c=b.X(0,[415,802,692,711],()=>b(b.s=64563));module.exports=c})();