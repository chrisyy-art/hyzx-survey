import {findSurvey,normalizeReferenceValue} from "./surveys";
export function validate(payload:unknown){
 if(!payload||typeof payload!=="object")throw new Error("请求格式不正确");
 const p=payload as Record<string,unknown>; const survey=findSurvey(String(p.survey));
 if(!survey)throw new Error("问卷不存在");
 if(typeof p.id!=="string"||!/^[-a-f0-9]{36}$/.test(p.id))throw new Error("提交编号不正确，请刷新页面");
 if(p.website)throw new Error("提交未通过校验");
 const a=p.answers as Record<string,unknown>;if(!a||typeof a!=="object")throw new Error("请填写问卷");
 const answers:Record<string,string|string[]>={};
 for(const q of survey.questions){const raw=a[q.id];const v=q.id==="q2"&&typeof raw==="string"?normalizeReferenceValue(raw):raw;
 if(q.type==="text"){if(typeof v!=="string"||v.length>3000)throw new Error("文字回答最多 3000 字");answers[q.id]=v.trim();}
 else if(q.type==="single"){if(typeof v!=="string"||!q.options.includes(v))throw new Error("请完成第 "+q.id.slice(1)+" 题");answers[q.id]=v;}
 else {if(!Array.isArray(v)||v.length===0||v.length>q.options.length||new Set(v).size!==v.length||!v.every(x=>typeof x==="string"&&q.options.includes(x)))throw new Error("请完成第 "+q.id.slice(1)+" 题");answers[q.id]=v;
 if(q.id==="q4"&&v.includes("其他")){if(typeof a.other!=="string"||!a.other.trim()||a.other.length>500)throw new Error("请填写其他建议（最多 500 字）");answers.other=a.other.trim();}}
 }
 return {id:p.id,survey:survey.slug,answers:JSON.stringify(answers)};
}
