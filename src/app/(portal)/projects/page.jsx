import RouteMatrix from "@/components/portal/RouteMatrix";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import Field from "@/components/ui/Field";
import SectionHeading from "@/components/ui/SectionHeading";
import Surface from "@/components/ui/Surface";
import { adminRouteCatalog } from "@/lib/endpoints";
import { projectAssignments, projects } from "@/lib/mock-data";
import { formatCompactCurrency, formatDateRange, getStatusTone } from "@/lib/utils";

const assignmentColumns = [
  {
    key: "project",
    label: "Project"
  },
  {
    key: "supervisor",
    label: "Supervisor"
  },
  {
    key: "role",
    label: "Role"
  },
  {
    key: "status",
    label: "Status",
    render: (row) => <Badge variant={getStatusTone(row.status)}>{row.status}</Badge>
  }
];

export default function ProjectsPage() {
  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Project register"
        title="Project setup and assignment control"
        description="Projects are presented as a working register with the main form and supervisor allocation flow beside it."
        action={
          <Button>
            Create project
          </Button>
        }
      />

      <div className="split-grid">
        <Surface title="Active projects" subtitle="High-level snapshot of current construction sites.">
          <div className="card-grid">
            {projects.map((project) => (
              <article key={project.id} className="project-card">
                <div className="project-card__header">
                  <div className="stack-xs">
                    <h3 className="project-card__title">{project.name}</h3>
                    <p className="table-copy">{project.location}</p>
                  </div>
                  <Badge variant={getStatusTone(project.status)}>{project.status}</Badge>
                </div>

                <p className="project-card__copy">{project.description}</p>

                <div className="project-card__grid">
                  <div className="stack-xs">
                    <span className="table-copy">Budget</span>
                    <strong>{formatCompactCurrency(project.estimatedBudget)}</strong>
                  </div>
                  <div className="stack-xs">
                    <span className="table-copy">Workers</span>
                    <strong>{project.workers}</strong>
                  </div>
                  <div className="stack-xs">
                    <span className="table-copy">Timeline</span>
                    <strong>{formatDateRange(project.startDate, project.endDate)}</strong>
                  </div>
                  <div className="stack-xs">
                    <span className="table-copy">Supervisors</span>
                    <strong>{project.supervisors.join(", ")}</strong>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </Surface>

        <Surface
          title="Create or update project"
          subtitle="Prepared for the multipart project endpoint, including purchase order upload."
          footer={
            <p className="helper-text">
              Primary submit target: <code className="quiet-code">POST /api/admin/project</code>
            </p>
          }
        >
          <form className="form-grid">
            <Field label="Project name" required>
              <input className="input" type="text" placeholder="Metro Sec-62 Extension" />
            </Field>
            <Field label="Location" required>
              <input className="input" type="text" placeholder="Noida, UP" />
            </Field>
            <Field label="Estimated budget" required>
              <input className="input" type="number" placeholder="5000000" />
            </Field>
            <Field label="Client name" required>
              <input className="input" type="text" placeholder="Client organization" />
            </Field>
            <Field label="Start date" required>
              <input className="input" type="date" />
            </Field>
            <Field label="End date" required>
              <input className="input" type="date" />
            </Field>
            <Field label="Tentative delivery date">
              <input className="input" type="date" />
            </Field>
            <Field label="Purchase order">
              <input className="input" type="file" />
            </Field>
            <Field label="Description" className="field--full">
              <textarea
                className="textarea"
                rows="5"
                placeholder="Scope, deliverables, and notes"
              />
            </Field>
          </form>

          <div className="button-row">
            <Button>Create draft</Button>
            <Button variant="secondary">Update existing</Button>
          </div>
        </Surface>
      </div>

      <div className="split-grid">
        <Surface
          title="Supervisor allocations"
          subtitle="Current site leadership assignments for the active project roster."
        >
          <DataTable columns={assignmentColumns} rows={projectAssignments} />
        </Surface>

        <RouteMatrix
          title="Mapped project endpoints"
          subtitle="Project CRUD, attendance history, and supervisor allocation routes."
          routes={adminRouteCatalog.projects}
        />
      </div>
    </div>
  );
}
