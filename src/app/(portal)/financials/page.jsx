import RouteMatrix from "@/components/portal/RouteMatrix";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import Field from "@/components/ui/Field";
import SectionHeading from "@/components/ui/SectionHeading";
import StatCard from "@/components/ui/StatCard";
import Surface from "@/components/ui/Surface";
import { adminRouteCatalog } from "@/lib/endpoints";
import { dashboardMetrics, expenseRecords, payoutQueue } from "@/lib/mock-data";
import { formatCurrency, getStatusTone } from "@/lib/utils";

const expenseColumns = [
  {
    key: "description",
    label: "Expense",
    render: (row) => (
      <div className="stack-xs">
        <strong>{row.description}</strong>
        <span className="table-copy">{row.project}</span>
      </div>
    )
  },
  {
    key: "owner",
    label: "Owner"
  },
  {
    key: "finalValue",
    label: "Value",
    render: (row) => formatCurrency(row.finalValue)
  },
  {
    key: "status",
    label: "Status",
    render: (row) => <Badge variant={getStatusTone(row.status)}>{row.status}</Badge>
  }
];

const payoutColumns = [
  {
    key: "project",
    label: "Project"
  },
  {
    key: "dueWorkers",
    label: "Due workers"
  },
  {
    key: "outstanding",
    label: "Outstanding",
    render: (row) => formatCurrency(row.outstanding)
  },
  {
    key: "status",
    label: "Status",
    render: (row) => <Badge variant={getStatusTone(row.status)}>{row.status}</Badge>
  }
];

const approvedTotal = expenseRecords.reduce((sum, item) => sum + item.finalValue, 0);

export default function FinancialsPage() {
  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Expense control"
        title="Expenses, liabilities, and project dues"
        description="The financial workspace combines expense capture with direct payout settlement visibility."
        action={<Button>Record expense</Button>}
      />

      <div className="metric-grid metric-grid--three">
        <StatCard
          label="Total liability"
          value={dashboardMetrics[0].value}
          helper="Current wage liability snapshot"
          trend={dashboardMetrics[0].trend}
          tone="critical"
          format="currency"
        />
        <StatCard
          label="Visible expenses"
          value={approvedTotal}
          helper="Current sample ledger value"
          trend="Across 3 expense entries"
          tone="warning"
          format="currency"
        />
        <StatCard
          label="Projects with dues"
          value={payoutQueue.length}
          helper="Projects requiring payout settlement"
          trend="Direct admin action available"
          tone="success"
        />
      </div>

      <Surface title="Expense ledger" subtitle="Direct approved expense records and current statuses.">
        <DataTable columns={expenseColumns} rows={expenseRecords} />
      </Surface>

      <div className="split-grid">
        <Surface
          title="Record direct expense"
          subtitle="Multipart expense form with invoice upload and optional field ownership."
          footer={
            <p className="helper-text">
              Primary submit target: <code className="quiet-code">POST /api/admin/expense</code>
            </p>
          }
        >
          <form className="form-grid">
            <Field label="Description" required>
              <input className="input" type="text" placeholder="Transportation costs" />
            </Field>
            <Field label="Project" required>
              <select className="select">
                <option>Metro Sec-62 Extension</option>
                <option>Yamuna E-Way Hub</option>
                <option>Jewar Airport Phase 1</option>
              </select>
            </Field>
            <Field label="Quantity" required>
              <input className="input" type="number" placeholder="1" />
            </Field>
            <Field label="Unit value" required>
              <input className="input" type="number" placeholder="500" />
            </Field>
            <Field label="Final value" required>
              <input className="input" type="number" placeholder="500" />
            </Field>
            <Field label="Supervisor or department head">
              <input className="input" type="text" placeholder="Optional owner" />
            </Field>
            <Field label="Invoice upload" className="field--full">
              <input className="input" type="file" />
            </Field>
          </form>

          <div className="button-row">
            <Button>Record expense</Button>
            <Button variant="secondary">Update expense</Button>
          </div>
        </Surface>

        <Surface
          title="Bulk settlement queue"
          subtitle="Projects with outstanding wages ready for direct payout settlement."
        >
          <DataTable columns={payoutColumns} rows={payoutQueue} />
          <div className="button-row">
            <Button>Clear selected dues</Button>
            <Button variant="secondary">Open liability summary</Button>
          </div>
        </Surface>
      </div>

      <RouteMatrix
        title="Mapped financial endpoints"
        subtitle="Expense CRUD, liability summary, and project payout routes."
        routes={adminRouteCatalog.financials}
      />
    </div>
  );
}
