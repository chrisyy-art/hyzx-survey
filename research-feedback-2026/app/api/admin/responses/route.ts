import {getDb} from "../../../../db";
import {responses,surveySettings} from "../../../../db/schema";
import {desc,count} from "drizzle-orm";
import {isAdmin,privateHeaders} from "../../../../lib/admin";
export const dynamic="force-dynamic";
export async function GET(req:Request){if(!await isAdmin())return Response.json({error:"无权访问"},{status:403,headers:privateHeaders});
 try{const offset=Math.max(0,Math.min(1000000,Number(new URL(req.url).searchParams.get("offset"))||0));const db=getDb();const rows=await db.select().from(responses).orderBy(desc(responses.createdAt),desc(responses.id)).limit(200).offset(offset);const [total]=await db.select({n:count()}).from(responses);const settings=await db.select().from(surveySettings);return Response.json({responses:rows.map(r=>({...r,answers:JSON.parse(r.answers)})),settings,total:total.n,next:offset+rows.length<total.n?offset+rows.length:null},{headers:privateHeaders});}catch{return Response.json({error:"读取失败，请稍后重试"},{status:503,headers:privateHeaders})}}
