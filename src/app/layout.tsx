import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Startup Internal Portal",
  description: "Modern internal portal with Kanban, real-time news, and RBAC.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <div className="bg-blobs">
          <div className="blob blob-1"></div>
          <div className="blob blob-2"></div>
          <div className="blob blob-3"></div>
        </div>
        {children}
      </body>
    </html>
  );
}
