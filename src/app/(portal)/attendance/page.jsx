import RouteMatrix from "@/components/portal/RouteMatrix";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import Field from "@/components/ui/Field";
import SectionHeading from "@/components/ui/SectionHeading";
import StatCard from "@/components/ui/StatCard";
import Surface from "@/components/ui/Surface";
import { adminRouteCatalog } from "@/lib/endpoints";
import {
  attendanceGallery,
  attendanceSessions,
  manualAttendanceRoster
} from "@/lib/mock-data";
import { getStatusTone } from "@/lib/utils";

const sessionColumns = [
  {
    key: "project",
    label: "Project"
  },
  {
    key: "date",
    label: "Date"
  },
  {
    key: "time",
    label: "Shift"
  },
  {
    key: "presentCount",
    label: "Present",
    render: (row) => `${row.presentCount} / ${row.totalWorkers}`
  }
];

const rosterColumns = [
  {
    key: "worker",
    label: "Worker"
  },
  {
    key: "project",
    label: "Project"
  },
  {
    key: "status",
    label: "Status",
    render: (row) => <Badge variant={getStatusTone(row.status)}>{row.status}</Badge>
  }
];

export default function AttendancePage() {
  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Verification desk"
        title="AI attendance and manual audit handling"
        description="This workspace covers group photo uploads, remark flows, manual correction, and project-level attendance summaries."
        action={<Button variant="secondary">Upload attendance</Button>}
      />

      <div className="metric-grid metric-grid--three">
        <StatCard
          label="Attendance batches"
          value={attendanceSessions.length}
          helper="Live sessions visible in sample data"
          trend="Morning shift focus"
        />
        <StatCard
          label="Group photos"
          value={attendanceGallery.length}
          helper="Recent admin-view attendance images"
          trend="1 remark batch"
          tone="warning"
        />
        <StatCard
          label="Manual corrections"
          value={manualAttendanceRoster.length}
          helper="Workers in the manual audit table"
          trend="Ready for submit payload"
          tone="success"
        />
      </div>

      <div className="split-grid">
        <Surface
          title="AI attendance intake"
          subtitle="Prepared for attendance upload and remark endpoints."
          footer={
            <p className="helper-text">
              Primary submit target: <code className="quiet-code">POST /api/admin/attendance</code>
            </p>
          }
        >
          <form className="form-grid">
            <Field label="Project" required>
              <select className="select">
                <option>Metro Sec-62 Extension</option>
                <option>Jewar Airport Phase 1</option>
                <option>Yamuna E-Way Hub</option>
              </select>
            </Field>
            <Field label="Date" required>
              <input className="input" type="date" />
            </Field>
            <Field label="Shift" required>
              <select className="select">
                <option>Morning</option>
                <option>Evening</option>
              </select>
            </Field>
            <Field label="Group photo" required>
              <input className="input" type="file" />
            </Field>
            <Field label="Remark photo" className="field--full">
              <input className="input" type="file" />
            </Field>
          </form>

          <div className="button-row">
            <Button>Process attendance</Button>
            <Button variant="secondary">Remark batch</Button>
          </div>
        </Surface>

        <Surface title="Attendance photo history" subtitle="Recent visual attendance records.">
          <div className="gallery-grid">
            {attendanceGallery.map((item) => (
              <article key={item.id} className="gallery-card">
                <div className="gallery-card__preview" />
                <div className="stack-xs">
                  <strong>{item.title}</strong>
                  <p className="table-copy">{item.meta}</p>
                </div>
              </article>
            ))}
          </div>
        </Surface>
      </div>

      <div className="split-grid">
        <Surface title="Attendance sessions" subtitle="Project-level summary of captured attendance batches.">
          <DataTable columns={sessionColumns} rows={attendanceSessions} />
        </Surface>

        <Surface title="Manual attendance payload" subtitle="Worker-level audit result preview.">
          <DataTable columns={rosterColumns} rows={manualAttendanceRoster} />
          <div className="button-row">
            <Button>Submit manual attendance</Button>
            <Button variant="secondary">Refresh project status</Button>
          </div>
        </Surface>
      </div>

      <RouteMatrix
        title="Mapped attendance endpoints"
        subtitle="Upload, remark, manual correction, and attendance status routes."
        routes={adminRouteCatalog.attendance}
      />
    </div>
  );
}
