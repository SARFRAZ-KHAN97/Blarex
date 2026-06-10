import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import Badge from "@/components/ui/Badge";

const modules = [
  "Dashboard and analytics",
  "Project and supervisor management",
  "Worker registry and transfers",
  "Approval inbox and kharcha review",
  "Finance, expenses, and attendance audit"
];

export default function LoginPage() {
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
              Frontend is scaffolded and ready for wiring to the admin auth flow.
            </p>
          </div>

          <form className="stack-md">
            <Field label="Email" required>
              <input className="input" type="email" defaultValue="admin1@example.com" />
            </Field>

            <Field label="Password" required>
              <input className="input" type="password" defaultValue="securepassword" />
            </Field>

            <Button href="/dashboard" className="button--full">
              Open admin workspace
            </Button>
          </form>

          <p className="helper-text">
            The login UI is in place. Hook the button to <code className="quiet-code">adminApi.login</code>{" "}
            once backend cookies and token handling are available.
          </p>
        </div>
      </section>
    </main>
  );
}
