"use client";

import { useEffect, useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import Field from "@/components/ui/Field";
import SectionHeading from "@/components/ui/SectionHeading";
import Surface from "@/components/ui/Surface";
import { adminApi } from "@/lib/api";
import { formatCompactCurrency, getStatusTone } from "@/lib/utils";

function getProjectId(project) {
  return project?._id || project?.id;
}

function getSupervisorId(supervisor) {
  return supervisor?._id || supervisor?.id;
}

function getSupervisorName(supervisor) {
  return supervisor?.name || [supervisor?.firstname, supervisor?.lastName].filter(Boolean).join(" ");
}

const EMPTY_FORM = {
  name: "",
  location: "",
  description: "",
  estimatedBudget: "",
  startDate: "",
  endDate: "",
  tentativeDeliveryDate: "",
  deliverableClient: "",
  clientName: "",
  poCode: "",
  poAmount: "",
  purchaseOrder: null
};

export default function ProjectsPage() {
  const [projectsList, setProjectsList] = useState([]);
  const [supervisorsList, setSupervisorsList] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [assignSupervisorId, setAssignSupervisorId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const assignmentRows = projectsList.flatMap((project) =>
    (project.supervisors || []).map((supervisor) => ({
      id: `${getProjectId(project)}-${getSupervisorId(supervisor)}`,
      projectId: getProjectId(project),
      project: project.name,
      supervisorId: getSupervisorId(supervisor),
      supervisor: getSupervisorName(supervisor),
      role: supervisor?.role || "Site supervisor"
    }))
  );

  async function loadData() {
    setLoading(true);

    try {
      const [projectsResponse, supervisorsResponse] = await Promise.all([
        adminApi.getProjects().catch(() => []),
        adminApi.getSupervisors().catch(() => [])
      ]);

      setProjectsList(Array.isArray(projectsResponse) ? projectsResponse : []);
      setSupervisorsList(Array.isArray(supervisorsResponse) ? supervisorsResponse : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetMessages() {
    setSuccessMessage("");
    setErrorMessage("");
  }

  function resetForm() {
    setSelectedProjectId("");
    setAssignSupervisorId("");
    setForm(EMPTY_FORM);
    resetMessages();
  }

  function updateField(key) {
    return (event) => {
      const value = event.target.type === "file" ? event.target.files?.[0] || null : event.target.value;
      setForm((current) => ({ ...current, [key]: value }));
    };
  }

  function selectProject(project) {
    setSelectedProjectId(getProjectId(project));
    setAssignSupervisorId("");
    setForm({
      name: project.name || "",
      location: project.location || "",
      description: project.description || "",
      estimatedBudget: String(project.estimatedBudget || ""),
      startDate: project.startDate?.split("T")[0] || "",
      endDate: project.endDate?.split("T")[0] || "",
      tentativeDeliveryDate: project.tentativeDeliveryDate?.split("T")[0] || "",
      deliverableClient: project.deliverableClient || "",
      clientName: project.clientName || "",
      poCode: project.PO_Code || project.poCode || "",
      poAmount: String(project.PO_Amount || project.poAmount || ""),
      purchaseOrder: null
    });
    resetMessages();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    resetMessages();

    const payload = new FormData();
    payload.append("name", form.name);
    payload.append("location", form.location);
    payload.append("description", form.description);
    payload.append("estimatedBudget", form.estimatedBudget);
    payload.append("startDate", form.startDate);
    payload.append("endDate", form.endDate);
    payload.append("deliverableClient", form.deliverableClient);
    payload.append("clientName", form.clientName);

    if (form.tentativeDeliveryDate) {
      payload.append("tentativeDeliveryDate", form.tentativeDeliveryDate);
    }

    if (form.poCode) {
      payload.append("PO_Code", form.poCode);
    }

    if (form.poAmount) {
      payload.append("PO_Amount", form.poAmount);
    }

    if (form.purchaseOrder) {
      payload.append("purchaseOrder", form.purchaseOrder);
    }

    try {
      if (selectedProjectId) {
        await adminApi.updateProject(selectedProjectId, payload);
        setSuccessMessage("Project updated successfully.");
      } else {
        await adminApi.createProject(payload);
        setSuccessMessage("Project created successfully.");
        setForm(EMPTY_FORM);
      }

      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to save project.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(projectId) {
    if (!confirm("Are you sure you want to delete this project?")) {
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.deleteProject(projectId);
      setSuccessMessage("Project deleted successfully.");

      if (selectedProjectId === projectId) {
        resetForm();
      }

      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete project.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAssignSupervisor(event) {
    event.preventDefault();

    if (!selectedProjectId || !assignSupervisorId) {
      setErrorMessage("Select a project and supervisor before assigning.");
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.assignSupervisor(selectedProjectId, assignSupervisorId);
      setSuccessMessage("Supervisor assigned successfully.");
      setAssignSupervisorId("");
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to assign supervisor.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemoveSupervisor(projectId, supervisorId) {
    if (!confirm("Are you sure you want to remove this supervisor from the project?")) {
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.removeSupervisor(projectId, supervisorId);
      setSuccessMessage("Supervisor removed successfully.");
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to remove supervisor.");
    } finally {
      setSubmitting(false);
    }
  }

  const selectedProject =
    projectsList.find((project) => getProjectId(project) === selectedProjectId) || null;

  const assignmentColumns = [
    { key: "project", label: "Project" },
    { key: "supervisor", label: "Supervisor" },
    { key: "role", label: "Role" },
    {
      key: "actions",
      label: "Action",
      render: (row) => (
        <Button
          variant="ghost"
          size="sm"
          onClick={() => handleRemoveSupervisor(row.projectId, row.supervisorId)}
        >
          Remove
        </Button>
      )
    }
  ];

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Project register"
        title="Project setup and assignment control"
        description="Create projects, keep PO fields aligned with the updated backend contract, and manage supervisor allocations from one clean workspace."
        action={<Button onClick={resetForm}>Create project</Button>}
      />

      {(successMessage || errorMessage) && (
        <div
          style={{
            padding: "14px 18px",
            borderRadius: "14px",
            border: successMessage ? "1px solid #505050" : "1px solid #848484",
            backgroundColor: "rgba(255, 255, 255, 0.03)",
            color: "#f3f3f3"
          }}
        >
          {successMessage || errorMessage}
        </div>
      )}

      <div className="split-grid">
        <Surface title="Active projects" subtitle="Select a project card to edit details or manage allocations.">
          {loading ? (
            <p className="table-copy">Loading projects...</p>
          ) : (
            <div className="card-grid">
              {projectsList.map((project) => {
                const projectId = getProjectId(project);
                const isSelected = selectedProjectId === projectId;
                const supervisors = (project.supervisors || []).map(getSupervisorName).filter(Boolean).join(", ");

                return (
                  <article
                    key={projectId}
                    className={`project-card ${isSelected ? "nav-link--active" : ""}`}
                    onClick={() => selectProject(project)}
                    style={{ cursor: "pointer" }}
                  >
                    <div className="project-card__header">
                      <div className="stack-xs">
                        <h3 className="project-card__title">{project.name}</h3>
                        <p className="table-copy">{project.location}</p>
                      </div>
                      <Badge variant={getStatusTone(project.status || "Active")}>
                        {project.status || "Active"}
                      </Badge>
                    </div>

                    <p className="project-card__copy">{project.description || "No description provided."}</p>

                    <div className="project-card__grid">
                      <div className="stack-xs">
                        <span className="table-copy">Budget</span>
                        <strong>{formatCompactCurrency(project.estimatedBudget || 0)}</strong>
                      </div>
                      <div className="stack-xs">
                        <span className="table-copy">Client</span>
                        <strong>{project.clientName || "-"}</strong>
                      </div>
                      <div className="stack-xs">
                        <span className="table-copy">PO amount</span>
                        <strong>{project.PO_Amount ? formatCompactCurrency(project.PO_Amount) : "-"}</strong>
                      </div>
                      <div className="stack-xs">
                        <span className="table-copy">Supervisors</span>
                        <strong>{supervisors || "None linked"}</strong>
                      </div>
                    </div>

                    <div className="button-row" style={{ justifyContent: "flex-end" }}>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(event) => {
                          event.stopPropagation();
                          handleDelete(projectId);
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </Surface>

        <Surface
          title={selectedProjectId ? "Update project" : "Create project"}
          subtitle="The form is aligned to the current admin project payload, including optional PO code and PO amount."
        >
          <form onSubmit={handleSubmit} className="form-grid">
            <Field label="Project name" required>
              <input className="input" value={form.name} onChange={updateField("name")} disabled={submitting} required />
            </Field>
            <Field label="Location" required>
              <input className="input" value={form.location} onChange={updateField("location")} disabled={submitting} required />
            </Field>
            <Field label="Estimated budget" required>
              <input className="input" type="number" value={form.estimatedBudget} onChange={updateField("estimatedBudget")} disabled={submitting} required />
            </Field>
            <Field label="Client name" required>
              <input className="input" value={form.clientName} onChange={updateField("clientName")} disabled={submitting} required />
            </Field>
            <Field label="Deliverable client" required>
              <input className="input" value={form.deliverableClient} onChange={updateField("deliverableClient")} disabled={submitting} required />
            </Field>
            <Field label="PO code">
              <input className="input" value={form.poCode} onChange={updateField("poCode")} disabled={submitting} />
            </Field>
            <Field label="PO amount">
              <input className="input" type="number" value={form.poAmount} onChange={updateField("poAmount")} disabled={submitting} />
            </Field>
            <Field label="Start date" required>
              <input className="input" type="date" value={form.startDate} onChange={updateField("startDate")} disabled={submitting} required />
            </Field>
            <Field label="End date" required>
              <input className="input" type="date" value={form.endDate} onChange={updateField("endDate")} disabled={submitting} required />
            </Field>
            <Field label="Tentative delivery date">
              <input className="input" type="date" value={form.tentativeDeliveryDate} onChange={updateField("tentativeDeliveryDate")} disabled={submitting} />
            </Field>
            <Field label="Purchase order file">
              <input className="input" type="file" accept="image/*,application/pdf" onChange={updateField("purchaseOrder")} disabled={submitting} />
            </Field>
            <Field label="Description" className="field--full">
              <textarea className="textarea" rows="4" value={form.description} onChange={updateField("description")} disabled={submitting} />
            </Field>

            <div className="button-row field--full">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : selectedProjectId ? "Save changes" : "Create project"}
              </Button>
              {selectedProjectId ? (
                <Button variant="secondary" type="button" onClick={resetForm} disabled={submitting}>
                  Cancel edit
                </Button>
              ) : null}
            </div>
          </form>
        </Surface>
      </div>

      <div className="split-grid">
        <Surface title="Supervisor allocations" subtitle="Link supervisors directly to the selected project.">
          <form onSubmit={handleAssignSupervisor} className="form-grid" style={{ marginBottom: "20px" }}>
            <Field label="Selected project">
              <input
                className="input"
                readOnly
                value={selectedProject?.name || "Select a project card above"}
                style={{ backgroundColor: "rgba(255, 255, 255, 0.01)" }}
              />
            </Field>
            <Field label="Supervisor">
              <select
                className="select"
                value={assignSupervisorId}
                onChange={(event) => setAssignSupervisorId(event.target.value)}
                disabled={submitting}
              >
                <option value="">Select supervisor</option>
                {supervisorsList.map((supervisor) => (
                  <option key={getSupervisorId(supervisor)} value={getSupervisorId(supervisor)}>
                    {getSupervisorName(supervisor)} ({supervisor.email})
                  </option>
                ))}
              </select>
            </Field>
            <div className="button-row field--full">
              <Button type="submit" variant="secondary" disabled={submitting}>
                Assign supervisor
              </Button>
            </div>
          </form>

          <DataTable columns={assignmentColumns} rows={assignmentRows} emptyMessage="No supervisor allocations found." />
        </Surface>

        <Surface title="Selected project summary" subtitle="Quick snapshot for the current project selection.">
          {selectedProject ? (
            <div className="summary-list">
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Client</strong>
                  <span className="table-copy">{selectedProject.clientName || "-"}</span>
                </div>
                <Badge variant="neutral">Client</Badge>
              </div>
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Deliverable client</strong>
                  <span className="table-copy">{selectedProject.deliverableClient || "-"}</span>
                </div>
                <Badge variant="neutral">Delivery</Badge>
              </div>
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>PO reference</strong>
                  <span className="table-copy">
                    {selectedProject.PO_Code || "No PO code"} /{" "}
                    {selectedProject.PO_Amount ? formatCompactCurrency(selectedProject.PO_Amount) : "No PO amount"}
                  </span>
                </div>
                <Badge variant="success">PO</Badge>
              </div>
            </div>
          ) : (
            <p className="table-copy">Select a project to see its client and purchase-order summary.</p>
          )}
        </Surface>
      </div>
    </div>
  );
}
