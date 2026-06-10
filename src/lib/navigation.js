export const navigationItems = [
  {
    href: "/dashboard",
    label: "Dashboard",
    icon: "grid"
  },
  {
    href: "/projects",
    label: "Projects",
    icon: "folder"
  },
  {
    href: "/supervisors",
    label: "Supervisors",
    icon: "briefcase"
  },
  {
    href: "/workers",
    label: "Workers",
    icon: "users"
  },
  {
    href: "/approvals",
    label: "Approval Inbox",
    icon: "inbox"
  },
  {
    href: "/financials",
    label: "Financials",
    icon: "wallet"
  },
  {
    href: "/attendance",
    label: "Attendance",
    icon: "camera"
  },
  {
    href: "/department-heads",
    label: "Department Heads",
    icon: "shield"
  }
];

export const pageMeta = {
  "/dashboard": {
    eyebrow: "Admin overview",
    title: "Dashboard & Analytics",
    description: "Track liabilities, project health, and the approval pressure building across live sites."
  },
  "/projects": {
    eyebrow: "Project control",
    title: "Project Operations",
    description: "Create, update, and assign leadership across active construction projects."
  },
  "/supervisors": {
    eyebrow: "Field leadership",
    title: "Supervisor Management",
    description: "Manage supervisor records, cash allocations, statements, and project transfers."
  },
  "/workers": {
    eyebrow: "Workforce registry",
    title: "Worker Management",
    description: "Handle worker onboarding, assignment, delinking, and inter-project movement."
  },
  "/approvals": {
    eyebrow: "Action center",
    title: "Approval Inbox",
    description: "Review supervisor-originated requests for materials, enrollment, edits, removals, and advances."
  },
  "/financials": {
    eyebrow: "Expense control",
    title: "Financials & Expenses",
    description: "Monitor expenses, approved spending, outstanding liabilities, and bulk payout actions."
  },
  "/attendance": {
    eyebrow: "Verification",
    title: "Attendance & Verification",
    description: "Audit AI attendance, manual check-ins, and day-level attendance summaries."
  },
  "/department-heads": {
    eyebrow: "Oversight",
    title: "Department Head Management",
    description: "Onboard department heads and maintain expense oversight contacts."
  }
};

export function resolvePageMeta(pathname) {
  return (
    pageMeta[pathname] || {
      eyebrow: "Blarex admin",
      title: "Admin Portal",
      description: "Structured operational control for projects, field staff, and finance."
    }
  );
}
