import RouteMatrix from "@/components/portal/RouteMatrix";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import Field from "@/components/ui/Field";
import SectionHeading from "@/components/ui/SectionHeading";
import StatCard from "@/components/ui/StatCard";
import Surface from "@/components/ui/Surface";
import { adminRouteCatalog } from "@/lib/endpoints";
import { supervisorLedger, supervisorRecords } from "@/lib/mock-data";
import { formatCurrency, getStatusTone } from "@/lib/utils";

const supervisorColumns = [
  {
    key: "name",
    label: "Supervisor",
    render: (row) => (
      <div className="stack-xs">
        <strong>{row.name}</strong>
        <span className="table-copy">{row.email}</span>
      </div>
    )
  },
  {
    key: "project",
    label: "Project"
  },
  {
    key: "balance",
    label: "Balance",
    render: (row) => formatCurrency(row.balance)
  },
  {
    key: "status",
    label: "Status",
    render: (row) => <Badge variant={getStatusTone(row.status)}>{row.status}</Badge>
  }
];

const ledgerColumns = [
  {
    key: "date",
    label: "Date"
  },
  {
    key: "type",
    label: "Type"
  },
  {
    key: "description",
    label: "Description"
  },
  {
    key: "amount",
    label: "Amount",
    render: (row) => formatCurrency(row.amount)
  }
];

const allocatedCash = supervisorRecords.reduce((sum, item) => sum + item.allocatedCash, 0);
const liveBalance = supervisorRecords.reduce((sum, item) => sum + item.balance, 0);
const pendingExpenses = supervisorRecords.reduce((sum, item) => sum + item.pendingExpenses, 0);

export default function SupervisorsPage() {
  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Field leadership"
        title="Supervisor records, allocations, and transfers"
        description="This section keeps the CRUD workflow and the financial statement workflow adjacent so the data stays operationally coherent."
        action={<Button variant="secondary">Allocate budget</Button>}
      />

      <div className="metric-grid metric-grid--three">
        <StatCard
          label="Supervisors"
          value={supervisorRecords.length}
          helper="Active admin-managed supervisors"
          trend="2 in review"
        />
        <StatCard
          label="Allocated site cash"
          value={allocatedCash}
          helper="Total released to field supervisors"
          trend="Across all projects"
          tone="warning"
          format="currency"
        />
        <StatCard
          label="Live balance"
          value={liveBalance}
          helper="Current balance still available in field"
          trend={`${pendingExpenses} pending expense records`}
          tone="success"
          format="currency"
        />
      </div>

      <div className="split-grid">
        <Surface title="Supervisor roster" subtitle="Primary list view for the admin team.">
          <DataTable columns={supervisorColumns} rows={supervisorRecords} />
        </Surface>

        <Surface
          title="Create or update supervisor"
          subtitle="Prepared for multipart profile uploads and the standard admin fields."
          footer={
            <p className="helper-text">
              Primary submit target: <code className="quiet-code">POST /api/admin/createSupervisor</code>
            </p>
          }
        >
          <form className="form-grid">
            <Field label="First name" required>
              <input className="input" type="text" placeholder="Alok" />
            </Field>
            <Field label="Last name" required>
              <input className="input" type="text" placeholder="Sharma" />
            </Field>
            <Field label="Email" required>
              <input className="input" type="email" placeholder="alok.sharma@blarex.io" />
            </Field>
            <Field label="Phone" required>
              <input className="input" type="tel" placeholder="9876543210" />
            </Field>
            <Field label="Aadhaar number" required>
              <input className="input" type="text" placeholder="123456789012" />
            </Field>
            <Field label="PAN number" required>
              <input className="input" type="text" placeholder="ABCDE1234F" />
            </Field>
            <Field label="Password" required>
              <input className="input" type="password" placeholder="Create password" />
            </Field>
            <Field label="Profile image">
              <input className="input" type="file" />
            </Field>
          </form>

          <div className="button-row">
            <Button>Create supervisor</Button>
            <Button variant="secondary">Update record</Button>
          </div>
        </Surface>
      </div>

      <div className="split-grid">
        <Surface
          title="Allocation and statement desk"
          subtitle="Cash allocation form and a sample supervisor ledger view."
        >
          <form className="form-grid">
            <Field label="Supervisor">
              <select className="select" defaultValue="SUP-1001">
                {supervisorRecords.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Amount" required>
              <input className="input" type="number" placeholder="75000" />
            </Field>
          </form>

          <div className="button-row">
            <Button>Post allocation</Button>
            <Button variant="secondary">Transfer supervisor</Button>
          </div>

          <DataTable columns={ledgerColumns} rows={supervisorLedger} />
        </Surface>

        <RouteMatrix
          title="Mapped supervisor endpoints"
          subtitle="CRUD, allocation, ledger, and transfer routes used by the supervisor workspace."
          routes={adminRouteCatalog.supervisors}
        />
      </div>
    </div>
  );
}
