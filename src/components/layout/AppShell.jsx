"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import HeaderBar from "@/components/layout/HeaderBar";
import Sidebar from "@/components/layout/Sidebar";
import { resolvePageMeta } from "@/lib/navigation";

export default function AppShell({ children }) {
  const pathname = usePathname();
  const meta = resolvePageMeta(pathname);

  // Default = light, second option = dark
  const [theme, setTheme] = useState("light");

  // On mount, read persisted preference
  useEffect(() => {
    const saved = typeof window !== "undefined"
      ? localStorage.getItem("blarex-theme")
      : null;
    const initial = saved === "dark" ? "dark" : "light";
    setTheme(initial);
    document.documentElement.setAttribute("data-theme", initial);
  }, []);

  function toggleTheme() {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("blarex-theme", next);
  }

  return (
    <div className="shell">
      <aside className="shell-sidebar">
        <Sidebar pathname={pathname} />
      </aside>
      <div className="shell-main">
        <HeaderBar meta={meta} theme={theme} onToggleTheme={toggleTheme} />
        <main className="shell-content">
          <div className="content-frame">{children}</div>
        </main>
      </div>
    </div>
  );
}
