import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '育達科技大學 IR 校務研究與 AI 決策分析平台',
  description:
    '育達科技大學新一代校務研究（Institutional Research）平台：整合多源校務資料蒐集、休退學預警、AI 自動化診斷、PDPA 個資去識別化保護與 RBAC 後台權限管理。',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hant-TW">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+TC:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#F4F6F9] text-[#0F172A] antialiased">{children}</body>
    </html>
  );
}
