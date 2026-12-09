export const PIPELINE_STEPS=["scan-news","daily-pack","research-candidates","verify-news","candidate-approval","write-news","youtube-safe-check","script-approval","make-storyboard","review-video","storyboard-approval","render-video","complete"] as const;
export type PipelineStep=typeof PIPELINE_STEPS[number];
export function nextStep(step:PipelineStep):PipelineStep{return PIPELINE_STEPS[Math.min(PIPELINE_STEPS.indexOf(step)+1,PIPELINE_STEPS.length-1)]}
export function gateStatus(step:PipelineStep,decision?:string):"waiting_approval"|"ready"|"blocked"{if(!step.endsWith("approval"))return "ready";return decision==="approved"?"ready":"waiting_approval"}
