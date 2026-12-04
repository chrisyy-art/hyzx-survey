import {getChatGPTUser,chatGPTSignInPath,chatGPTSignOutPath} from "../chatgpt-auth";
import {isAdmin} from "../../lib/admin";
import Dashboard from "./dashboard";
export const dynamic="force-dynamic";
export default async function Admin(){const user=await getChatGPTUser();if(!user)return <main className="login"><span className="brand-icon">研</span><h1>反馈管理后台</h1><p>使用站点所有者的 ChatGPT 账号登录，<br/>查看和管理三份问卷的反馈。</p><a className="primary" href={chatGPTSignInPath('/admin')} target="_top">使用 ChatGPT 登录</a></main>;if(!await isAdmin())return <main className="login"><h1>当前账号没有管理权限</h1><p>请使用站点所有者账号登录。</p><a href={chatGPTSignOutPath('/admin')} target="_top">退出并切换账号</a></main>;return <Dashboard/>}
