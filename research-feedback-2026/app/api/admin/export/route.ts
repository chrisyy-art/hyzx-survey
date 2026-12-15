import {getDb} from "../../../../db";
import {responses} from "../../../../db/schema";
import {desc,eq} from "drizzle-orm";
import {isAdmin,privateHeaders} from "../../../../lib/admin";
import {findSurvey,surveys} from "../../../../lib/surveys";
export const dynamic="force-dynamic";
function cell(v:unknown){let s=String(v??"");if(/^[\s]*[=+@\-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}
export async function GET(req:Request){if(!await isAdmin())return Response.json({error:"无权访问"},{status:403,headers:privateHeaders});try{const slug=new URL(req.url).searchParams.get("survey");const survey=slug&&findSurvey(slug);if(slug&&!survey)return Response.json({error:"问卷不存在"},{status:400});const rows=await getDb().select().from(responses).where(survey?eq(responses.survey,survey.slug):undefined).orderBy(desc(responses.createdAt));const head=["编号","问卷","提交时间（北京时间）",...surveys[0].questions.map(q=>q.title),"其他建议"];
 const csv="\uFEFF"+[head,...rows.map(r=>{const a=JSON.parse(r.answers);return [r.id,findSurvey(r.survey)?.name,new Date(r.createdAt).toLocaleString("zh-CN",{timeZone:"Asia/Shanghai",hour12:false}),...surveys[0].questions.map(q=>Array.isArray(a[q.id])?a[q.id].join("；"):a[q.id]),a.other]})].map(row=>row.map(cell).join(",")).join("\r\n");return new Response(csv,{headers:{...privateHeaders,"Content-Type":"text/csv; charset=utf-8","Content-Disposition":'attachment; filename="research-feedback-2026.csv"'}})}catch{return Response.json({error:"导出失败"},{status:503,headers:privateHeaders})}}
