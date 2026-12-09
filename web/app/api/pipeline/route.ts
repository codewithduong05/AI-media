import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser,verifyCsrf,auditAction } from "@/lib/auth";
import { db,now } from "@/lib/db";
import { validateChannel } from "@/lib/allowlist";
import { startJob,getJob } from "@/lib/runner";
import type { WorkflowId } from "@/lib/types";
import { PIPELINE_STEPS,nextStep } from "@/lib/pipeline-state";

export const runtime="nodejs";export const dynamic="force-dynamic";
const Schema=z.object({action:z.enum(["start","continue","retry"]),id:z.string().optional(),channel:z.enum(["youtube","tiktok"]).optional(),scanMode:z.enum(["rss","tiktok","youtube"]).optional(),csrf:z.string().min(8)});
const active=new Set<string>();
async function advance(parentId:string,actor:string){
 if(active.has(parentId))return;active.add(parentId);
 try{for(;;){const p=db.prepare("SELECT * FROM pipeline_runs WHERE id=?").get(parentId) as {status:string;current_step:string;channel:string;scan_mode:string;work_date:string}|undefined;if(!p||p.status==="waiting_approval"||p.status==="succeeded"||p.status==="failed")return;
   const step=p.current_step as typeof PIPELINE_STEPS[number];
   if(step==="candidate-approval"||step==="script-approval"||step==="storyboard-approval"){db.prepare("UPDATE pipeline_runs SET status='waiting_approval',updated_at=? WHERE id=?").run(now(),parentId);db.prepare("INSERT INTO pipeline_events(parent_id,event_type,detail,created_at) VALUES(?,?,?,?)").run(parentId,"checkpoint",step,now());return}
   if(step==="complete"){db.prepare("UPDATE pipeline_runs SET status='succeeded',progress=100,updated_at=? WHERE id=?").run(now(),parentId);return}
   const command=step as WorkflowId;const args=command==="scan-news"?p.scan_mode:command==="research-candidates"?p.work_date:command==="verify-news"?"daily-pack": "";
   const childId=`pc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`;const ts=now();
   db.prepare("INSERT INTO pipeline_children(id,parent_id,command,arguments,status,start_time,log_reference) VALUES(?,?,?,?,?,?,?)").run(childId,parentId,command,args,"running",ts,null);
   db.prepare("UPDATE pipeline_runs SET status='running',updated_at=? WHERE id=?").run(ts,parentId);
   try{const started=await startJob({workflow:command,args,channel:p.channel as "youtube"|"tiktok",requestedBy:actor,sessionId:parentId,workflowSessionId:parentId,workDate:p.work_date,scanMode:command==="scan-news"?p.scan_mode:""});db.prepare("UPDATE pipeline_children SET log_reference=? WHERE id=?").run(started.jobId,childId);
     let job=getJob(started.jobId);while(job&&(job.status==="queued"||job.status==="running")){await new Promise(r=>setTimeout(r,800));job=getJob(started.jobId)}
     if(!job||job.status!=="succeeded")throw new Error(job?.error??"Child job failed");
     db.prepare("UPDATE pipeline_children SET status='succeeded',end_time=?,exit_code=0 WHERE id=?").run(now(),childId);
     const next=nextStep(step);db.prepare("UPDATE pipeline_runs SET current_step=?,progress=?,status='queued',updated_at=? WHERE id=?").run(next,Math.round(PIPELINE_STEPS.indexOf(next)*100/(PIPELINE_STEPS.length-1)),now(),parentId);
   }catch(e){const msg=e instanceof Error?e.message:"Pipeline child failed";db.prepare("UPDATE pipeline_children SET status='failed',end_time=?,exit_code=1,error=? WHERE id=?").run(now(),msg,childId);db.prepare("UPDATE pipeline_runs SET status='failed',error=?,updated_at=? WHERE id=?").run(msg,now(),parentId);return}
 }}finally{active.delete(parentId)}
}
export async function GET(){try{await requireUser();const pipelines=db.prepare("SELECT * FROM pipeline_runs ORDER BY created_at DESC LIMIT 30").all() as Array<{id:string}>;return NextResponse.json({pipelines:pipelines.map(p=>({...p,children:db.prepare("SELECT * FROM pipeline_children WHERE parent_id=? ORDER BY start_time").all(p.id)}))})}catch{return NextResponse.json({error:"Unauthorized"},{status:401})}}
export async function POST(req:Request){let actor="unknown";try{actor=await requireUser();const q=Schema.safeParse(await req.json());if(!q.success)return NextResponse.json({error:"Invalid request"},{status:400});if(!(await verifyCsrf(q.data.csrf)))return NextResponse.json({error:"CSRF invalid"},{status:403});
 if(q.data.action==="start"){const channel=validateChannel({channel:q.data.channel});const mode=q.data.scanMode??"youtube";const id=`pipe_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`;const ts=now();db.prepare("INSERT INTO pipeline_runs(id,channel,scan_mode,work_date,current_step,status,progress,created_at,updated_at,requested_by) VALUES(?,?,?,?,?,?,?,?,?,?)").run(id,channel,mode,new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Ho_Chi_Minh"}).format(new Date()),PIPELINE_STEPS[0],"queued",0,ts,ts,actor);auditAction(actor,"pipeline_started",id,`${mode}/${channel}`);void advance(id,actor);return NextResponse.json({id},{status:202})}
 const id=q.data.id;if(!id)return NextResponse.json({error:"Pipeline id required"},{status:400});const p=db.prepare("SELECT * FROM pipeline_runs WHERE id=?").get(id) as {status:string;current_step:string}|undefined;if(!p)return NextResponse.json({error:"Not found"},{status:404});if(q.data.action==="continue"){if(p.status!=="waiting_approval")return NextResponse.json({error:"Không ở checkpoint duyệt"},{status:409});db.prepare("UPDATE pipeline_runs SET current_step=?,status='queued',error=NULL,updated_at=? WHERE id=?").run(nextStep(p.current_step as typeof PIPELINE_STEPS[number]),now(),id)}else{if(p.status!=="failed")return NextResponse.json({error:"Chỉ retry pipeline failed"},{status:409});db.prepare("UPDATE pipeline_runs SET status='queued',error=NULL,updated_at=? WHERE id=?").run(now(),id)}void advance(id,actor);return NextResponse.json({id,status:"queued"},{status:202});
 }catch(e){return NextResponse.json({error:e instanceof Error?e.message:"Pipeline error"},{status:400})}}
