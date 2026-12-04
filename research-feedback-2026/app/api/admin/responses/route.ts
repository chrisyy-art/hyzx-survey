import {getDb} from "../../../../db";
import {responses,surveySettings} from "../../../../db/schema";
import {desc,count,eq} from "drizzle-orm";
import {isAdmin,privateHeaders,sameOrigin} from "../../../../lib/admin";
export const dynamic="force-dynamic";
export async function GET(req:Request){if(!await isAdmin())return Response.json({error:"无权访问"},{status:403,headers:privateHeaders});
 try{const offset=Math.max(0,Math.min(1000000,Number(new URL(req.url).searchParams.get("offset"))||0));const db=getDb();const rows=await db.select().from(responses).orderBy(desc(responses.createdAt),desc(responses.id)).limit(200).offset(offset);const [total]=await db.select({n:count()}).from(responses);const settings=await db.select().from(surveySettings);return Response.json({responses:rows.map(r=>({...r,answers:JSON.parse(r.answers)})),settings,total:total.n,next:offset+rows.length<total.n?offset+rows.length:null},{headers:privateHeaders});}catch{return Response.json({error:"读取失败，请稍后重试"},{status:503,headers:privateHeaders})}}

export async function DELETE(req:Request){
 if(!await isAdmin()||!sameOrigin(req))return Response.json({error:"无权访问"},{status:403,headers:privateHeaders});
 let id:unknown;
 try{const raw=await req.text();if(raw.length>256)throw new Error();id=(JSON.parse(raw) as {id?:unknown})?.id;}catch{return Response.json({error:"请求格式错误"},{status:400,headers:privateHeaders});}
 if(typeof id!=="string"||!/^[-a-f0-9]{36}$/.test(id))return Response.json({error:"反馈编号不正确"},{status:400,headers:privateHeaders});
 try{const deleted=await getDb().delete(responses).where(eq(responses.id,id)).returning({id:responses.id});
 if(!deleted.length)return Response.json({error:"这条反馈已被删除，请刷新列表。"},{status:404,headers:privateHeaders});
 return Response.json({ok:true},{headers:privateHeaders});
 }catch{return Response.json({error:"删除失败，请稍后重试。"},{status:503,headers:privateHeaders});}
}
