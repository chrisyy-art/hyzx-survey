import {getDb} from "../../../db";
import {responses,surveySettings} from "../../../db/schema";
import {eq} from "drizzle-orm";
import {validate} from "../../../lib/validation";
import {sameOrigin} from "../../../lib/admin";
export async function POST(req:Request){
 if(!sameOrigin(req))return Response.json({error:"请求来源不正确"},{status:403});
 if(Number(req.headers.get("content-length"))>20000)return Response.json({error:"内容过长"},{status:413});
 let record;try{const raw=await req.text();if(raw.length>20000)throw new Error("内容过长");record=validate(JSON.parse(raw));}catch(e){return Response.json({error:e instanceof Error?e.message:"请求格式错误"},{status:400})}
 try{const db=getDb();const existing=await db.select({id:responses.id}).from(responses).where(eq(responses.id,record.id));if(existing.length)return Response.json({ok:true},{headers:{"Cache-Control":"no-store"}});
 const settings=await db.select().from(surveySettings).where(eq(surveySettings.slug,record.survey));if(settings[0]?.closed)return Response.json({error:"这份问卷已结束收集，感谢关注。"},{status:409});
 await db.insert(responses).values({...record,createdAt:Date.now()}).onConflictDoNothing();return Response.json({ok:true},{status:201,headers:{"Cache-Control":"no-store"}});
 }catch{return Response.json({error:"暂时无法保存，请稍后重试。你的填写内容仍在本页。"},{status:503})}}
