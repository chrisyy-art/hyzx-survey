import type { Metadata } from "next";
import "./globals.css";
export const metadata:Metadata={title:"2026 行研支持反馈",description:"用一分钟，帮助我们把研究做得更有用。"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="zh-CN"><body>{children}</body></html>}
