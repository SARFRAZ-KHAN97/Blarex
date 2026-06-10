import RouteMatrix from "@/components/portal/RouteMatrix";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import Field from "@/components/ui/Field";
import SectionHeading from "@/components/ui/SectionHeading";
import StatCard from "@/components/ui/StatCard";
import Surface from "@/components/ui/Surface";
import { adminRouteCatalog } from "@/lib/endpoints";
import { workerAssignments, workerRecords } from "@/lib/mock-data";
import { formatCurrency, getStatusTone } from "@/lib/utils";

const workerColumns = [
  {
    key: "name",
    label: "Worker",
    render: (row) => (
      <div className="stack-xs">
        <strong>{row.name}</strong>
        <span className="table-copy">{row.phone}</span>
      </div>
    )
  },
  {
    key: "project",
    label: "Project"
  },
  {
    key: "dailyWage",
    label: "Daily wage",
    render: (row) => formatCurrency(row.dailyWage)
  },
  {
    key: "attendance",
    label: "Today",
    render: (row) => <Badge variant={getStatusTone(row.attendance)}>{row.attendance}</Badge>
  }
];

const transferColumns = [
  {
    key: "worker",
    label: "Worker"
  },
  {
    key: "currentProject",
    label: "Current project"
  },
  {
    key: "targetProject",
    label: "Target project"
  },
  {
    key: "status",
    label: "Status",
    render: (row) => <Badge variant={getStatusTone(row.status)}>{row.status}</Badge>
  }
];

export default function WorkersPage() {
  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Worker registry"
        title="Onboarding, assignment, and transfer control"
        description="The worker workspace covers the direct admin add-worker path plus assignment, delinking, and transfer workflows."
        action={<Button>Add worker</Button>}
      />

      <div className="metric-grid metric-grid--three">
        <StatCard
          label="Active workers"
          value={workerRecords.length}
          helper="Current sample roster"
          trend="1 attendance exception"
        />
        <StatCard
          label="Average daily wage"
          value={838}
          helper="Across the visible sample roster"
          trend="Based on current contracts"
          tone="warning"
          format="currency"
        />
        <StatCard
          label="Transfer requests"
          value={workerAssignments.length}
          helper="Pending or under review"
          trend="Requires admin routing"
          tone="success"
        />
      </div>

      <div className="split-grid">
        <Surface title="Worker roster" subtitle="Admin-owned worker registry view.">
          <DataTable columns={workerColumns} rows={workerRecords} />
        </Surface>

        <Surface
          title="Add or update worker"
          subtitle="Prepared for multipart uploads with profile image and project assignment."
          footer={
            <p className="helper-text">
              Primary submit target: <code className="quiet-code">POST /api/admin/addWorker</code>
            </p>
          }
        >
          <form className="form-grid">
            <Field label="First name" required>
              <input className="input" type="text" placeholder="Ramesh" />
            </Field>
            <Field label="Last name" required>
              <input className="input" type="text" placeholder="Kumar" />
            </Field>
            <Field label="Phone" required>
              <input className="input" type="tel" placeholder="9988776655" />
            </Field>
            <Field label="Gender" required>
              <select className="select" defaultValue="Male">
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </select>
            </Field>
            <Field label="Age" required>
              <input className="input" type="number" placeholder="30" />
            </Field>
            <Field label="Daily wage" required>
              <input className="input" type="number" placeholder="850" />
            </Field>
            <Field label="Project assignment">
              <select className="select" defaultValue="">
                <option value="">Unassigned</option>
                <option>Metro Sec-62 Extension</option>
                <option>Yamuna E-Way Hub</option>
                <option>Jewar Airport Phase 1</option>
              </select>
            </Field>
            <Field label="Profile image">
              <input className="input" type="file" />
            </Field>
          </form>

          <div className="button-row">
            <Button>Create worker</Button>
            <Button variant="secondary">Save updates</Button>
          </div>
        </Surface>
      </div>

      <div className="split-grid">
        <Surface
          title="Assignment and transfer queue"
          subtitle="Visible requests for project movement and worker routing."
        >
          <DataTable columns={transferColumns} rows={workerAssignments} />
        </Surface>

        <RouteMatrix
          title="Mapped worker endpoints"
          subtitle="Roster, profile, assignment, transfer, and delink routes."
          routes={adminRouteCatalog.workers}
        />
      </div>
    </div>
  );
}
