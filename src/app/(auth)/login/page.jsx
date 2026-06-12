"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Badge from "@/components/ui/Badge";
import { useAuth } from "@/providers/AuthProvider";

const modules = [
  "Dashboard and analytics",
  "Project and supervisor management",
  "Worker registry and transfers",
  "Approval inbox and kharcha review",
  "Finance, expenses, and attendance audit"
];

export default function LoginPage() {
  const { login, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("admin1@example.com");
  const [password, setPassword] = useState("securepassword");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
          <h1 className="auth-title">Blarex Admin Operations</h1>
          <p className="auth-copy">
            A straight, structured control room for projects, workforce, payouts,
            attendance, and approvals.
          </p>
        </div>

        <div className="hero-metrics">
          <div className="hero-metric">
            <span className="hero-metric__label">Sections mapped</span>
            <strong className="hero-metric__value">8</strong>
          </div>
          <div className="hero-metric">
            <span className="hero-metric__label">Admin routes covered</span>
            <strong className="hero-metric__value">40+</strong>
          </div>
          <div className="hero-metric">
            <span className="hero-metric__label">Theme direction</span>
            <strong className="hero-metric__value">Monochrome</strong>
          </div>
        </div>

        <div className="stack-sm">
          <p className="section-kicker">Workspace modules</p>
          <div className="module-list">
            {modules.map((module) => (
              <div key={module} className="module-item">
                <span className="module-item__dot" />
                <span>{module}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <div className="auth-card">
          <div className="stack-xs">
            <p className="section-kicker">Admin sign in</p>
            <h2 className="surface__title">Enter workspace</h2>
            <p className="surface__subtitle">
              Sign in with your admin credentials to open the operations workspace.
            </p>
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
              <input
                className="input"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
            </Field>

            <Button
              type="submit"
              className="button--full"
              disabled={loading}
            >
              {loading ? "Signing in..." : "Open admin workspace"}
            </Button>
          </form>

          <p className="helper-text">
            For testing pre-production routes, you can use the default admin credentials pre-filled above.
          </p>
        </div>
      </section>
    </main>
  );
}
