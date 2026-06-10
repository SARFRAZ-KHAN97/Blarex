"use client";

import { usePathname } from "next/navigation";

import HeaderBar from "@/components/layout/HeaderBar";
import Sidebar from "@/components/layout/Sidebar";
import { resolvePageMeta } from "@/lib/navigation";

export default function AppShell({ children }) {
  const pathname = usePathname();
  const meta = resolvePageMeta(pathname);

  return (
    <div className="shell">
      <aside className="shell-sidebar">
        <Sidebar pathname={pathname} />
      </aside>
      <div className="shell-main">
        <HeaderBar meta={meta} />
        <main className="shell-content">
          <div className="content-frame">{children}</div>
        </main>
      </div>
    </div>
  );
}
