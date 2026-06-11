"use client";

import { useEffect, useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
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
    key: "name",
    label: "Project",
    render: (row) => (
      <div className="stack-xs">
        <strong>{row.name}</strong>
        <span className="table-copy">{row.location || row.clientName || "Active site"}</span>
      </div>
    )
  },
  {
    key: "budget",
    label: "Budget",
    render: (row) => (
      <div className="stack-xs">
        <span>{formatCompactCurrency(row.totalExpenses || row.spent || 0)}</span>
        <span className="table-copy">
          of {formatCompactCurrency(row.estimatedBudget || row.budget || 0)}
        </span>
      </div>
    )
  },
  {
    key: "liability",
    label: "Liability",
    render: (row) => formatCurrency(row.liability || 0)
  },
  {
    key: "status",
    label: "Status",
    render: (row) => (
      <Badge variant={getStatusTone(row.status || "Active")}>{row.status || "Active"}</Badge>
    )
  }
];

const approvalLabels = {
  material: "Material",
  enrollment: "Enrollment",
  removal: "Removal",
  edit: "Edit",
  kharcha: "Kharcha"
};

export default function DashboardPage() {
  const [metrics, setMetrics] = useState(DEFAULT_METRICS);
  const [projectsList, setProjectsList] = useState([]);
  const [approvalOverview, setApprovalOverview] = useState(
    Object.entries(approvalLabels).map(([id, label]) => ({ id, label, count: 0 }))
  );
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
          adminApi.getKharchaRequests({ status: "Pending" }).catch(() => [])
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

        const queueCounts = {
          material: materialRequests.length,
          enrollment: enrollmentRequests.length,
          removal: removalRequests.length,
          edit: editRequests.length,
          kharcha: kharchaRequests.length
        };

        const totalPending = Object.values(queueCounts).reduce((sum, count) => sum + count, 0);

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

        setProjectsList(liveProjects.slice(0, 6));
        setApprovalOverview(
          Object.entries(approvalLabels).map(([id, label]) => ({
            id,
            label,
            count: queueCounts[id] || 0
          }))
        );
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
        description="A compact, live view of liabilities, project coverage, and approval pressure across the admin workspace."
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

      <div className="split-grid">
        <Surface
          title="Project financial health"
          subtitle="Budget and liability visibility from the live project summary feed."
        >
          {loading ? (
            <p className="table-copy">Loading dashboard projects...</p>
          ) : (
            <DataTable columns={projectColumns} rows={projectsList} emptyMessage="No projects found." />
          )}
        </Surface>

        <Surface
          title="Approval queue pressure"
          subtitle="Current request volume across materials, worker requests, and kharcha approvals."
        >
          <div className="summary-list">
            {approvalOverview.map((item) => (
              <div key={item.id} className="summary-row">
                <div className="stack-xs">
                  <strong>{item.label}</strong>
                  <span className="table-copy">Requires admin review</span>
                </div>
                <Badge variant={item.count > 0 ? "warning" : "neutral"}>{item.count}</Badge>
              </div>
            ))}
          </div>
        </Surface>
      </div>

      <div className="split-grid">
        <Surface
          title="Operational pulse"
          subtitle="Live dashboard notes pulled from the same admin workflows that drive the portal."
        >
          <div className="summary-list">
            <div className="summary-row">
              <div className="stack-xs">
                <strong>Project overviews</strong>
                <span className="table-copy">
                  {metrics[2].value} project summaries are available from the overview endpoint.
                </span>
              </div>
              <Badge variant="success">Live</Badge>
            </div>
            <div className="summary-row">
              <div className="stack-xs">
                <strong>Payout liabilities</strong>
                <span className="table-copy">
                  Current exposure is {formatCurrency(metrics[0].value || 0)}.
                </span>
              </div>
              <Badge variant="critical">Tracked</Badge>
            </div>
            <div className="summary-row">
              <div className="stack-xs">
                <strong>Approval load</strong>
                <span className="table-copy">
                  {metrics[3].value} items are sitting in admin review queues.
                </span>
              </div>
              <Badge variant="warning">Action</Badge>
            </div>
          </div>
        </Surface>

        <Surface
          title="Section status"
          subtitle="The dashboard is now tied to live admin APIs instead of local mock fallbacks."
        >
          <div className="summary-list">
            <div className="summary-row">
              <div className="stack-xs">
                <strong>Backend base URL</strong>
                <span className="table-copy">Using the live pre-production admin backend.</span>
              </div>
              <Badge variant="success">52.44.10.87</Badge>
            </div>
            <div className="summary-row">
              <div className="stack-xs">
                <strong>Project overview support</strong>
                <span className="table-copy">
                  Updated for the 10 June project overview and statement resources.
                </span>
              </div>
              <Badge variant="success">Updated</Badge>
            </div>
          </div>
        </Surface>
      </div>
    </div>
  );
}
