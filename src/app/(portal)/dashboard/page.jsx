"use client";

import { useEffect, useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import Icon from "@/components/ui/Icon";
import SectionHeading from "@/components/ui/SectionHeading";
import StatCard from "@/components/ui/StatCard";
import Surface from "@/components/ui/Surface";
import { adminApi } from "@/lib/api";
import { formatCompactCurrency, formatCurrency, getStatusTone } from "@/lib/utils";

const DEFAULT_METRICS = [
  {
    id: "liability",
    label: "Total payout liability",
    value: 0,
    helper: "Across active projects",
    trend: "Awaiting live data",
    tone: "critical"
  },
  {
    id: "active-projects",
    label: "Active projects",
    value: 0,
    helper: "Loaded from project registry",
    trend: "Awaiting live data",
    tone: "neutral"
  },
  {
    id: "project-overview",
    label: "Projects overview",
    value: 0,
    helper: "Projects with dashboard summaries",
    trend: "Awaiting live data",
    tone: "success"
  },
  {
    id: "action-items",
    label: "Pending approvals",
    value: 0,
    helper: "Five request queues need review",
    trend: "Awaiting live data",
    tone: "warning"
  }
];

const projectColumns = [
  {
    key: "projectName",
    label: "Project",
    render: (row) => (
      <div className="stack-xs">
        <strong>{row.projectName || "-"}</strong>
        <span className="table-copy">{row.location || "—"}</span>
      </div>
    )
  },
  {
    key: "deliverableClientName",
    label: "Client",
    render: (row) => row.deliverableClientName || "-"
  },
  {
    key: "budget",
    label: "Budget",
    render: (row) => (
      <div className="stack-xs">
        <span>{formatCompactCurrency(row.totalExpenses || 0)}</span>
        <span className="table-copy">
          of {formatCompactCurrency(row.estimatedBudget || 0)}
        </span>
      </div>
    )
  },
  {
    key: "PO_Amount",
    label: "PO",
    render: (row) => (
      <div className="stack-xs">
        <span>{row.PO_Code || "—"}</span>
        {row.PO_Amount ? (
          <span className="table-copy">{formatCompactCurrency(row.PO_Amount)}</span>
        ) : null}
      </div>
    )
  },
  {
    key: "avgWorkerPresent",
    label: "Avg Workers",
    render: (row) => row.avgWorkerPresent ?? "-"
  },
  {
    key: "avgWorkerPayments",
    label: "Avg Payments",
    render: (row) => row.avgWorkerPayments ? formatCurrency(row.avgWorkerPayments) : "-"
  }
];

const approvalCardsConfig = [
  { id: "material", label: "Material Requests", icon: "file", desc: "Site inventory and purchase demands." },
  { id: "enrollment", label: "Worker Enrollment", icon: "users", desc: "New worker profiles and daily wage rates." },
  { id: "removal", label: "Worker Removal", icon: "swap", desc: "Worker project delinks and removals." },
  { id: "edit", label: "Worker Edits", icon: "users", desc: "Correcting wage or worker profile details." },
  { id: "kharcha", label: "Kharcha Advances", icon: "wallet", desc: "Supervisor out-of-pocket advance payouts." }
];

export default function DashboardPage() {
  const [metrics, setMetrics] = useState(DEFAULT_METRICS);
  const [projectsList, setProjectsList] = useState([]);
  const [queueCounts, setQueueCounts] = useState({
    material: 0,
    enrollment: 0,
    removal: 0,
    edit: 0,
    kharcha: 0
  });
  const [activeTab, setActiveTab] = useState("projects");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      setLoading(true);

      try {
        const [
          liabilitiesRes,
          projectOverviewRes,
          projectsRes,
          materialRequests,
          enrollmentRequests,
          removalRequests,
          editRequests,
          kharchaRequests
        ] = await Promise.all([
          adminApi.getLiabilities().catch(() => null),
          adminApi.getProjectsOverview().catch(() => []),
          adminApi.getProjects().catch(() => []),
          adminApi.getMaterialRequests().catch(() => []),
          adminApi.getWorkerEnrollmentRequests().catch(() => []),
          adminApi.getWorkerRemovalRequests().catch(() => []),
          adminApi.getWorkerEditRequests().catch(() => []),
          adminApi.getKharchaRequests().catch(() => [])
        ]);

        const liveProjects = Array.isArray(projectOverviewRes) && projectOverviewRes.length
          ? projectOverviewRes
          : Array.isArray(projectsRes)
            ? projectsRes
            : [];

        const totalLiability =
          typeof liabilitiesRes === "number"
            ? liabilitiesRes
            : liabilitiesRes?.totalLiability || liabilitiesRes?.total || 0;

        const extract = (data, fallback = []) => {
          if (!data) return fallback;
          if (Array.isArray(data)) return data;
          if (Array.isArray(data.requests)) return data.requests;
          if (Array.isArray(data.data)) return data.data;
          return fallback;
        };

        const counts = {
          material: extract(materialRequests).length,
          enrollment: extract(enrollmentRequests).length,
          removal: extract(removalRequests).length,
          edit: extract(editRequests).length,
          kharcha: extract(kharchaRequests).length
        };

        setQueueCounts(counts);

        const totalPending = Object.values(counts).reduce((sum, count) => sum + count, 0);

        setProjectsList(liveProjects.slice(0, 8));
        setMetrics([
          {
            id: "liability",
            label: "Total payout liability",
            value: totalLiability,
            helper: `Across ${liveProjects.length} active projects`,
            trend: "Live from payouts API",
            tone: "critical"
          },
          {
            id: "active-projects",
            label: "Active projects",
            value: Array.isArray(projectsRes) ? projectsRes.length : liveProjects.length,
            helper: "Loaded from project registry",
            trend: "Live registry count",
            tone: "neutral"
          },
          {
            id: "project-overview",
            label: "Projects overview",
            value: liveProjects.length,
            helper: "Projects with summary visibility",
            trend: "Overview endpoint enabled",
            tone: "success"
          },
          {
            id: "action-items",
            label: "Pending approvals",
            value: totalPending,
            helper: "Five request queues need review",
            trend: `${totalPending} items awaiting action`,
            tone: "warning"
          }
        ]);
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Command center"
        title="Daily operational snapshot"
        description="A clean, live view of liabilities, project coverage, and approval pressure across the admin workspace."
        action={
          <div className="button-row">
            <Button href="/approvals" variant="secondary">
              Open inbox
            </Button>
            <Button href="/projects">Review projects</Button>
          </div>
        }
      />

      <div className="metric-grid">
        {metrics.map((metric) => (
          <StatCard
            key={metric.id}
            label={metric.label}
            value={metric.value}
            helper={metric.helper}
            trend={metric.trend}
            tone={metric.tone}
            format={metric.id === "liability" ? "currency" : "number"}
          />
        ))}
      </div>

      <div className="tab-row" style={{ marginTop: "12px", borderBottom: "1px solid var(--border-soft)", paddingBottom: "1px" }}>
        <button
          type="button"
          className={`tab-button ${activeTab === "projects" ? "tab-button--active" : ""}`}
          onClick={() => setActiveTab("projects")}
        >
          <Icon name="briefcase" style={{ width: "16px", height: "16px", marginRight: "8px" }} />
          <span>Active Projects</span>
        </button>
        <button
          type="button"
          className={`tab-button ${activeTab === "approvals" ? "tab-button--active" : ""}`}
          onClick={() => setActiveTab("approvals")}
        >
          <Icon name="inbox" style={{ width: "16px", height: "16px", marginRight: "8px" }} />
          <span>Pending Approvals</span>
          {metrics[3].value > 0 && (
            <span className="tab-button__count">{metrics[3].value}</span>
          )}
        </button>
      </div>

      {activeTab === "projects" && (
        <Surface
          title="Project Overview"
          subtitle="Overview statistics from the live project summary feed."
        >
          {loading ? (
            <p className="table-copy">Loading dashboard projects...</p>
          ) : (
            <DataTable columns={projectColumns} rows={projectsList} emptyMessage="No projects found." />
          )}
        </Surface>
      )}

      {activeTab === "approvals" && (
        <div className="stack-md">
          <div className="card-grid">
            {approvalCardsConfig.map((c) => {
              const count = queueCounts[c.id] || 0;
              return (
                <Surface key={c.id} title={c.label} subtitle={c.desc}>
                  <div className="flex-row-between" style={{ marginTop: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <Icon name={c.icon} style={{ width: "18px", height: "18px", color: "var(--text-soft)" }} />
                      <Badge variant={count > 0 ? "warning" : "neutral"}>
                        {count} pending
                      </Badge>
                    </div>
                    <Button href="/approvals" size="sm" variant="secondary">
                      Review
                    </Button>
                  </div>
                </Surface>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
