"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import SectionHeading from "@/components/ui/SectionHeading";
import Surface from "@/components/ui/Surface";
import { adminApi } from "@/lib/api";
import { formatCompactCurrency, getStatusTone } from "@/lib/utils";

function getProjectId(project) {
  return project?._id || project?.id;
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
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const router = useRouter();

  async function loadData() {
    setLoading(true);
    try {
      const response = await adminApi.getProjects().catch(() => []);
      setProjectsList(Array.isArray(response) ? response : []);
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

  function updateField(key) {
    return (event) => {
      const value = event.target.type === "file" ? event.target.files?.[0] || null : event.target.value;
      setForm((current) => ({ ...current, [key]: value }));
    };
  }

  async function handleCreate(event) {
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
      await adminApi.createProject(payload);
      setSuccessMessage("Project created successfully.");
      setForm(EMPTY_FORM);
      setIsCreateOpen(false);
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to create project.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(projectId, event) {
    event.stopPropagation();
    if (!confirm("Are you sure you want to delete this project?")) {
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.deleteProject(projectId);
      setSuccessMessage("Project deleted successfully.");
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete project.");
    } finally {
      setSubmitting(false);
    }
  }

  const overlayStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.75)",
    backdropFilter: "blur(10px)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1100,
    padding: "20px"
  };

  const modalStyle = {
    backgroundColor: "var(--background-card, rgba(20, 20, 24, 0.95))",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    borderRadius: "16px",
    boxShadow: "0 24px 48px rgba(0, 0, 0, 0.6)",
    width: "100%",
    maxWidth: "680px",
    maxHeight: "90vh",
    overflowY: "auto",
    padding: "32px",
    position: "relative"
  };

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Project register"
        title="Active sites and project setup"
        description="View and manage all active sites, budgets, allocations, and PO contracts across your organization."
        action={<Button onClick={() => { setForm(EMPTY_FORM); resetMessages(); setIsCreateOpen(true); }}>Create project</Button>}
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

      {loading ? (
        <p className="table-copy" style={{ textAlign: "center", padding: "40px 0" }}>Loading projects...</p>
      ) : (
        <div className="card-grid">
          {projectsList.map((project) => {
            const projectId = getProjectId(project);
            const supervisors = (project.supervisors || []).map(getSupervisorName).filter(Boolean).join(", ");

            return (
              <article
                key={projectId}
                className="project-card"
                style={{ cursor: "pointer" }}
                onClick={() => router.push(`/projects/${projectId}`)}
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

                <p className="project-card__copy" style={{ minHeight: "3em" }}>
                  {project.description || "No description provided."}
                </p>

                <div className="project-card__grid" style={{ borderTop: "1px solid var(--border-soft)", paddingTop: "12px", marginTop: "12px" }}>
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

                <div className="button-row" style={{ justifyContent: "flex-end", marginTop: "16px" }}>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      router.push(`/projects/${projectId}`);
                    }}
                  >
                    View Details
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={(e) => handleDelete(projectId, e)}
                    disabled={submitting}
                    style={{ color: "#ef4444" }}
                  >
                    Delete
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create Project Modal Box */}
      {isCreateOpen && (
        <div style={overlayStyle} onClick={() => setIsCreateOpen(false)}>
          <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
              <h2 style={{ fontSize: "1.25rem", fontWeight: "600", color: "var(--text-bright, #fff)" }}>Create new project</h2>
              <button
                type="button"
                onClick={() => setIsCreateOpen(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "var(--text-soft)",
                  fontSize: "1.5rem",
                  cursor: "pointer",
                  padding: "4px"
                }}
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleCreate} className="form-grid">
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
              <Field label="Description" className="field--full">
                <textarea className="textarea" rows="3" value={form.description} onChange={updateField("description")} disabled={submitting} />
              </Field>
              <Field label="Purchase order document" className="field--full">
                <input className="input" type="file" accept="image/*,application/pdf" onChange={updateField("purchaseOrder")} disabled={submitting} />
              </Field>

              <div className="button-row field--full" style={{ justifyContent: "flex-end", marginTop: "16px" }}>
                <Button variant="secondary" type="button" onClick={() => setIsCreateOpen(false)} disabled={submitting}>
                  Cancel
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Creating..." : "Create project"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
