import RouteMatrix from "@/components/portal/RouteMatrix";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import Field from "@/components/ui/Field";
import SectionHeading from "@/components/ui/SectionHeading";
import Surface from "@/components/ui/Surface";
import { adminRouteCatalog } from "@/lib/endpoints";
import { departmentHeadRecords } from "@/lib/mock-data";
import { getStatusTone } from "@/lib/utils";

const columns = [
  {
    key: "name",
    label: "Department head",
    render: (row) => (
      <div className="stack-xs">
        <strong>{row.name}</strong>
        <span className="table-copy">{row.email}</span>
      </div>
    )
  },
  {
    key: "specialization",
    label: "Specialization"
  },
  {
    key: "phone",
    label: "Phone"
  },
  {
    key: "status",
    label: "Status",
    render: (row) => <Badge variant={getStatusTone(row.status)}>{row.status}</Badge>
  }
];

export default function DepartmentHeadsPage() {
  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Oversight contacts"
        title="Department head onboarding and directory"
        description="A compact workspace for listing and creating department heads who oversee expense activity."
        action={<Button>Add department head</Button>}
      />

      <div className="split-grid">
        <Surface title="Registered department heads" subtitle="Current admin-managed oversight contacts.">
          <DataTable columns={columns} rows={departmentHeadRecords} />
        </Surface>

        <Surface
          title="Create department head"
          subtitle="Multipart onboarding with profile, PAN, and Aadhaar attachments."
          footer={
            <p className="helper-text">
              Primary submit target: <code className="quiet-code">POST /api/admin/department-heads</code>
            </p>
          }
        >
          <form className="form-grid">
            <Field label="First name" required>
              <input className="input" type="text" placeholder="Neha" />
            </Field>
            <Field label="Last name" required>
              <input className="input" type="text" placeholder="Srivastava" />
            </Field>
            <Field label="Email" required>
              <input className="input" type="email" placeholder="neha@blarex.io" />
            </Field>
            <Field label="Phone" required>
              <input className="input" type="tel" placeholder="9810098100" />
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
            <Field label="PAN image">
              <input className="input" type="file" />
            </Field>
            <Field label="Aadhaar image">
              <input className="input" type="file" />
            </Field>
          </form>

          <div className="button-row">
            <Button>Create department head</Button>
            <Button variant="secondary">Save draft</Button>
          </div>
        </Surface>
      </div>

      <RouteMatrix
        title="Mapped department head endpoints"
        subtitle="The admin workflow here is intentionally small: list and create."
        routes={adminRouteCatalog.departmentHeads}
      />
    </div>
  );
}
