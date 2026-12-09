import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

export type StoryItem={story_id:string;title:string;candidate_id:string|null;sources:string[];verification:string;approval_status:string};
export type Artifact={path:string;kind:string;story_id:string|null;sha256:string|null};

/** Parse only evidence-backed structured data; never infer a verification result from prose tone. */
export function parseDailyPack(markdown:string):StoryItem[]{
  const headings=[...markdown.matchAll(/^#{2,4}\s+(?:Video\s*)?(?:\d+[:.)-]?\s*)?(.+)$/gmi)];
  const out:StoryItem[]=[];
  for(let i=0;i<headings.length;i++){
    const title=headings[i][1].trim().replace(/\*\*/g,"");
    const start=headings[i].index!+headings[i][0].length;
    const end=i+1<headings.length?headings[i+1].index!:markdown.length;
    const block=markdown.slice(start,end);
    if(!/(nguồn|source|lý do|góc kể|verification|candidate)/i.test(block))continue;
    const id=block.match(/(?:candidate[_ ]?id|candidate)\s*[:#]\s*([A-Za-z0-9_-]+)/i)?.[1]??null;
    const sources=[...block.matchAll(/https?:\/\/[^\s)\]>]+/g)].map(m=>m[0].replace(/[.,;]+$/,""));
    const verification=block.match(/(?:verification(?:_status)?|trạng thái xác minh)\s*[:=]\s*(confirmed|attributed_claim|disputed|unverified|corrected)/i)?.[1]?.toLowerCase()??"needs_human_review";
    out.push({story_id:id??`story_${crypto.createHash("sha256").update(`${i}:${title}`).digest("hex").slice(0,12)}`,title,candidate_id:id,sources,verification,approval_status:"waiting_approval"});
  }
  return out.slice(0,5);
}

export function normalizeVerifyReport(report:string):{status:"verified"|"attributed_claim"|"disputed"|"unverified"|"needs_human_review";evidence:string[]}{
  const statuses=[...report.matchAll(/(?:status|verification_status|trạng thái xác minh)\s*[:=|]\s*(verified|confirmed|attributed_claim|disputed|unverified|needs_human_review)/gi)].map(m=>m[1].toLowerCase());
  const known=new Set(statuses);
  if(known.size!==1)return {status:"needs_human_review",evidence:[]};
  const map:Record<string,"verified"|"attributed_claim"|"disputed"|"unverified"|"needs_human_review">={verified:"verified",confirmed:"verified",attributed_claim:"attributed_claim",disputed:"disputed",unverified:"unverified",needs_human_review:"needs_human_review"};
  return {status:map[statuses[0]],evidence:statuses};
}

export function describeArtifact(root:string,relative:string,storyId:string|null):Artifact{
  const full=path.resolve(root,relative);const base=path.resolve(root);if(!full.startsWith(base+path.sep))throw new Error("Artifact path traversal rejected");
  if(!fs.existsSync(full)||!fs.statSync(full).isFile())throw new Error("Artifact does not exist as a file");
  const bytes=fs.readFileSync(full);return {path:relative,kind:path.extname(full).slice(1)||"file",story_id:storyId,sha256:crypto.createHash("sha256").update(bytes).digest("hex")};
}

export function discoverCreatedFiles(root:string,before:Set<string>,roots:string[]):string[]{
  const found:string[]=[];for(const relRoot of roots){const abs=path.resolve(root,relRoot);if(!abs.startsWith(path.resolve(root)+path.sep)||!fs.existsSync(abs))continue;const walk=(dir:string)=>{for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isSymbolicLink())continue;if(e.isDirectory())walk(p);else if(e.isFile()){const rel=path.relative(root,p);if(!before.has(rel))found.push(rel)}}};walk(abs)}return found.sort();
}
