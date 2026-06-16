"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Badge from "@/components/ui/Badge";
import { useAuth } from "@/providers/AuthProvider";

export default function LoginPage() {
  const { login, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      router.push("/dashboard");
    }
  }, [user, authLoading, router]);

  if (authLoading) {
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || "Failed to sign in. Please check your credentials.");
      setLoading(false);
    }
  };

  return (
    <main className="auth-shell">
      <section className="auth-panel auth-panel--brand">
        <Badge variant="neutral">Business portal</Badge>
        <div className="stack-sm">
          <h1 className="auth-title">ERPBLUE Admin Dashboard</h1>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="stack-xs">
            <p className="section-kicker">Admin sign in</p>
            <h2 className="surface__title">Enter workspace</h2>
          </div>

          <form onSubmit={handleSubmit} className="stack-md" style={{ marginTop: "20px" }}>
            {error && (
              <div style={{
                padding: "12px 14px",
                border: "1px solid #848484",
                borderRadius: "14px",
                backgroundColor: "rgba(255, 255, 255, 0.04)",
                color: "#f3f3f3",
                fontSize: "0.85rem",
                lineHeight: "1.4"
              }}>
                {error}
              </div>
            )}

            <Field label="Email" required>
              <input
                className="input"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </Field>

            <Field label="Password" required>
              <div style={{ position: "relative" }}>
                <input
                  className="input"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  required
                  style={{ paddingRight: "44px" }}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  style={{
                    position: "absolute",
                    right: "10px",
                    top: "50%",
                    transform: "translateY(-50%)",
                    background: "none",
                    border: "none",
                    color: "var(--text-soft)",
                    cursor: "pointer",
                    padding: "4px",
                    display: "flex",
                    alignItems: "center",
                  }}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  title={showPassword ? "Hide password" : "Show password"}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                    {showPassword ? (
                      <>
                        <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
                        <circle cx="12" cy="12" r="3" />
                      </>
                    ) : (
                      <>
                        <path d="M3 3l18 18" />
                        <path d="M10.6 10.6A3 3 0 0 0 12 15a3 3 0 0 0 2.4-4.8" />
                        <path d="M7.1 7.7C4.1 9.5 2.5 12 2.5 12s3.5 6 9.5 6c1.6 0 3-.4 4.2-1" />
                        <path d="M19.1 14.2c1.5-1.2 2.4-2.2 2.4-2.2s-3.5-6-9.5-6c-.8 0-1.5.1-2.2.3" />
                      </>
                    )}
                  </svg>
                </button>
              </div>
            </Field>

            <Button
              type="submit"
              className="button--full"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Open admin workspace"}
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}
