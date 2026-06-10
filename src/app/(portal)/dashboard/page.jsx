import RouteMatrix from "@/components/portal/RouteMatrix";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import SectionHeading from "@/components/ui/SectionHeading";
import StatCard from "@/components/ui/StatCard";
import Surface from "@/components/ui/Surface";
import { adminRouteCatalog } from "@/lib/endpoints";
import { approvalBuckets, activityFeed, dashboardMetrics, projectHealth } from "@/lib/mock-data";
import { formatCompactCurrency, formatCurrency, getStatusTone } from "@/lib/utils";

const approvalLabels = {
  material: "Material",
  enrollment: "Enrollment",
  removal: "Removal",
  edit: "Edit",
  kharcha: "Kharcha"
};

const projectColumns = [
  {
    key: "name",
    label: "Project",
    render: (row) => (
      <div className="stack-xs">
        <strong>{row.name}</strong>
        <span className="table-copy">{row.location}</span>
      </div>
    )
  },
  {
    key: "budget",
    label: "Budget",
    render: (row) => (
      <div className="stack-xs">
        <span>{formatCompactCurrency(row.spent)}</span>
        <span className="table-copy">of {formatCompactCurrency(row.budget)}</span>
      </div>
    )
  },
  {
    key: "liability",
    label: "Liability",
    render: (row) => formatCurrency(row.liability)
  },
  {
    key: "status",
    label: "Status",
    render: (row) => <Badge variant={getStatusTone(row.status)}>{row.status}</Badge>
  }
];

const approvalOverview = Object.entries(approvalBuckets).map(([key, items]) => ({
  id: key,
  label: approvalLabels[key],
  count: items.length
}));

export default function DashboardPage() {
  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Command center"
        title="Daily operational snapshot"
        description="This first pass keeps the dashboard tight: liabilities, project health, queue pressure, and live administrative activity."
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
        {dashboardMetrics.map((metric) => (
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
          subtitle="Quick budget and liability view for the highest-value sites."
        >
          <DataTable columns={projectColumns} rows={projectHealth} />
        </Surface>

        <Surface
          title="Approval queue pressure"
          subtitle="Current request load across the five review buckets."
        >
          <div className="summary-list">
            {approvalOverview.map((item) => (
              <div key={item.id} className="summary-row">
                <div className="stack-xs">
                  <strong>{item.label}</strong>
                  <span className="table-copy">Requires admin review</span>
                </div>
                <Badge variant={item.count > 1 ? "warning" : "neutral"}>{item.count}</Badge>
              </div>
            ))}
          </div>
        </Surface>
      </div>

      <div className="split-grid">
        <Surface title="Live activity feed" subtitle="Recent admin-side events and site updates.">
          <div className="timeline">
            {activityFeed.map((item) => (
              <div key={item.id} className="timeline-item">
                <span className="timeline-item__marker" />
                <div className="stack-xs">
                  <strong>{item.title}</strong>
                  <p className="table-copy">{item.detail}</p>
                  <span className="quiet-code">{item.timestamp}</span>
                </div>
              </div>
            ))}
          </div>
        </Surface>

        <RouteMatrix
          title="Mapped dashboard endpoints"
          subtitle="The dashboard ties directly into the admin liability and project stats APIs."
          routes={adminRouteCatalog.dashboard}
        />
      </div>
    </div>
  );
}
