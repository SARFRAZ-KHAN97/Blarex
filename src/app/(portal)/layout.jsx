"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/providers/AuthProvider";

export default function PortalLayout({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div style={{
        display: "grid",
        placeItems: "center",
        minHeight: "100vh",
        backgroundColor: "#060606",
        color: "#f3f3f3",
      }}>
        <div className="stack-sm" style={{ textAlign: "center" }}>
          <div className="brand-mark" style={{ margin: "0 auto" }}>B</div>
          <p className="section-kicker" style={{ marginTop: "12px" }}>Authenticating session</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return <AppShell>{children}</AppShell>;
}
