import {getDb} from "../../../../db";
import {surveySettings} from "../../../../db/schema";
import {isAdmin,sameOrigin,privateHeaders} from "../../../../lib/admin";
import {findSurvey} from "../../../../lib/surveys";
export async function POST(req:Request){if(!await isAdmin()||!sameOrigin(req))return Response.json({error:"无权访问"},{status:403,headers:privateHeaders});try{const b=await req.json() as {slug:string;closed:boolean};if(!findSurvey(b.slug)||typeof b.closed!=="boolean")return Response.json({error:"参数错误"},{status:400});await getDb().insert(surveySettings).values({slug:b.slug,closed:b.closed}).onConflictDoUpdate({target:surveySettings.slug,set:{closed:b.closed}});return Response.json({ok:true},{headers:privateHeaders});}catch{return Response.json({error:"设置保存失败"},{status:503,headers:privateHeaders})}}
