"use client";

import { useEffect, useRef, useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import Field from "@/components/ui/Field";
import SectionHeading from "@/components/ui/SectionHeading";
import StatCard from "@/components/ui/StatCard";
import Surface from "@/components/ui/Surface";
import { adminApi } from "@/lib/api";
import { formatCurrency, getStatusTone } from "@/lib/utils";

const EMPTY_FORM = {
  description: "",
  projectId: "",
  qty: "",
  unitValue: "",
  finalValue: "",
  supervisorId: "",
  departmentHeadId: "",
  status: "Approved",
  invoice: null
};

export default function FinancialsPage() {
  const [expenses, setExpenses] = useState([]);
  const [projects, setProjects] = useState([]);
  const [supervisors, setSupervisors] = useState([]);
  const [departmentHeads, setDepartmentHeads] = useState([]);
  const [liabilityTotal, setLiabilityTotal] = useState(0);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  
  const fileRef = useRef(null);

  const columns = [
    {
      key: "description",
      label: "Expense",
      render: (row) => (
        <div className="stack-xs">
          <strong>{row.description}</strong>
          <span className="table-copy">{row.project?.name || row.projectName || row.project || "-"}</span>
        </div>
      )
    },
    {
      key: "managedBy",
      label: "Managed by",
      render: (row) =>
        row.managedBy?.name ||
        row.supervisor?.name ||
        row.departmentHead?.name ||
        row.supervisorName ||
        row.departmentHeadName ||
        "-"
    },
    {
      key: "finalValue",
      label: "Value",
      render: (row) => formatCurrency(row.finalValue || row.amount || 0)
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <Badge variant={getStatusTone(row.status || "Approved")}>{row.status || "Approved"}</Badge>
      )
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => {
            const expId = row._id || row.id;
            setEditingId(expId);
            setForm({
              description: row.description || "",
              projectId: row.project?._id || row.project?.id || row.project || "",
              qty: String(row.qty || "1"),
              unitValue: String(row.unitValue || row.finalValue || row.amount || ""),
              finalValue: String(row.finalValue || row.amount || ""),
              supervisorId: row.supervisor?._id || row.supervisor?.id || row.supervisor || "",
              departmentHeadId: row.departmentHead?._id || row.departmentHead?.id || row.departmentHead || "",
              status: row.status || "Approved",
              invoice: null
            });
            resetMessages();
            setShowEditModal(true);
          }}
        >
          Edit
        </Button>
      )
    }
  ];

  async function loadData() {
    setLoading(true);
    try {
      const [expensesResponse, liabilitiesResponse, projectsResponse, supervisorsResponse, headsResponse] =
        await Promise.all([
          adminApi.getExpenses().catch(() => []),
          adminApi.getLiabilities().catch(() => null),
          adminApi.getProjects().catch(() => []),
          adminApi.getSupervisors().catch(() => []),
          adminApi.getDepartmentHeads().catch(() => [])
        ]);

      setExpenses(Array.isArray(expensesResponse) ? expensesResponse : expensesResponse?.expenses || []);
      setProjects(Array.isArray(projectsResponse) ? projectsResponse : []);
      setSupervisors(Array.isArray(supervisorsResponse) ? supervisorsResponse : []);
      setDepartmentHeads(Array.isArray(headsResponse) ? headsResponse : headsResponse?.departmentHeads || []);
      setLiabilityTotal(
        typeof liabilitiesResponse === "number"
          ? liabilitiesResponse
          : liabilitiesResponse?.totalLiability || liabilitiesResponse?.total || 0
      );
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

  async function handleCreateExpense(event) {
    event.preventDefault();
    setSubmitting(true);
    resetMessages();

    const payload = new FormData();
    payload.append("description", form.description);
    payload.append("projectId", form.projectId);
    payload.append("qty", form.qty || "1");
    payload.append("unitValue", form.unitValue || form.finalValue);
    payload.append("finalValue", form.finalValue);

    if (form.supervisorId) {
      payload.append("supervisorId", form.supervisorId);
    }

    if (form.departmentHeadId) {
      payload.append("departmentHeadId", form.departmentHeadId);
    }

    if (form.invoice) {
      payload.append("invoice", form.invoice);
    }

    try {
      await adminApi.createExpense(payload);
      setSuccessMessage("Expense recorded successfully.");
      setForm(EMPTY_FORM);
      setShowCreateModal(false);
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to record expense.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdateExpense(event) {
    event.preventDefault();
    if (!editingId) return;
    setSubmitting(true);
    resetMessages();

    const payload = {
      description: form.description,
      qty: Number(form.qty) || 1,
      unitValue: Number(form.unitValue) || Number(form.finalValue),
      finalValue: Number(form.finalValue),
      projectId: form.projectId,
      supervisorId: form.supervisorId || undefined,
      departmentHeadId: form.departmentHeadId || undefined,
      status: form.status
    };

    try {
      await adminApi.updateExpense(editingId, payload);
      setSuccessMessage("Expense updated successfully.");
      setEditingId(null);
      setForm(EMPTY_FORM);
      setShowEditModal(false);
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to update expense.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSettleProject(projectId) {
    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.settleProjectDues(projectId);
      setSuccessMessage("Project dues settled successfully.");
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to settle project dues.");
    } finally {
      setSubmitting(false);
    }
  }

  const visibleTotal = expenses.reduce((sum, expense) => sum + (expense.finalValue || expense.amount || 0), 0);

  const settleColumns = [
    {
      key: "projectName",
      label: "Project",
      render: (row) => (
        <div className="stack-xs">
          <strong>{row.name}</strong>
          <span className="table-copy">{row.location || "Active location"}</span>
        </div>
      )
    },
    {
      key: "client",
      label: "Client",
      render: (row) => row.clientName || "-"
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <Button
          size="sm"
          variant="secondary"
          onClick={() => handleSettleProject(row._id || row.id)}
          disabled={submitting}
        >
          Settle dues
        </Button>
      )
    }
  ];

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Expense control"
        title="Expenses, liabilities, and project dues"
        description="Monitor organization liabilities, record direct site expenses, and settle outstanding project dues."
        action={
          <div className="button-row">
            <Button onClick={() => { setForm(EMPTY_FORM); resetMessages(); setShowCreateModal(true); }}>
              Record expense
            </Button>
            <Button variant="secondary" onClick={loadData} disabled={loading}>
              Refresh
            </Button>
          </div>
        }
      />

      {(successMessage || errorMessage) && (
        <div
          style={{
            padding: "13px 18px",
            borderRadius: "12px",
            border: successMessage ? "1px solid #404040" : "1px solid #7a7a7a",
            backgroundColor: "rgba(255, 255, 255, 0.03)",
            color: "#f3f3f3",
            fontSize: "0.9rem"
          }}
        >
          {successMessage || errorMessage}
        </div>
      )}

      <div className="metric-grid metric-grid--three">
        <StatCard
          label="Total liability"
          value={liabilityTotal}
          helper="Current wage liability snapshot"
          trend="Live from payouts API"
          tone="critical"
          format="currency"
        />
        <StatCard
          label="Visible expenses"
          value={visibleTotal}
          helper="Loaded expense records"
          trend={`${expenses.length} rows in current ledger`}
          tone="warning"
          format="currency"
        />
        <StatCard
          label="Payable projects"
          value={projects.length}
          helper="Projects available for direct settlement"
          trend="Pulled from the project registry"
          tone="success"
        />
      </div>

      <Surface title="Expense ledger" subtitle="Direct organization expenses and supervisor-recorded disbursements.">
        {loading ? (
          <p className="table-copy">Loading expenses...</p>
        ) : (
          <DataTable columns={columns} rows={expenses} emptyMessage="No expense records found." />
        )}
      </Surface>

      {/* Settle project dues in full screen table width */}
      <Surface title="Settle project dues" subtitle="Trigger project-level payout settlement directly from the admin portal.">
        <DataTable columns={settleColumns} rows={projects} emptyMessage="No projects found for settlement." />
      </Surface>

      {/* Create Expense Modal */}
      {showCreateModal && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 1100,
            background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "24px",
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowCreateModal(false); }}
        >
          <div style={{
            background: "var(--surface)", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "20px", padding: "32px", width: "100%", maxWidth: "600px",
            maxHeight: "90vh", overflowY: "auto",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <div>
                <p style={{ fontSize: "0.72rem", color: "var(--text-soft)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>
                  Expense control
                </p>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>
                  Record direct expense
                </h2>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{ background: "none", border: "none", color: "var(--text-soft)", cursor: "pointer", fontSize: "1.4rem", lineHeight: 1 }}
              >
                ×
              </button>
            </div>

            <form className="form-grid" onSubmit={handleCreateExpense}>
              <Field label="Description" required>
                <input className="input" value={form.description} onChange={updateField("description")} disabled={submitting} required />
              </Field>
              <Field label="Project" required>
                <select className="select" value={form.projectId} onChange={updateField("projectId")} disabled={submitting} required>
                  <option value="">Select project</option>
                  {projects.map((project) => (
                    <option key={project._id || project.id} value={project._id || project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Quantity">
                <input className="input" type="number" value={form.qty} onChange={updateField("qty")} disabled={submitting} />
              </Field>
              <Field label="Unit value">
                <input className="input" type="number" value={form.unitValue} onChange={updateField("unitValue")} disabled={submitting} />
              </Field>
              <Field label="Final value" required>
                <input className="input" type="number" value={form.finalValue} onChange={updateField("finalValue")} disabled={submitting} required />
              </Field>
              <Field label="Supervisor">
                <select className="select" value={form.supervisorId} onChange={updateField("supervisorId")} disabled={submitting}>
                  <option value="">None</option>
                  {supervisors.map((supervisor) => (
                    <option key={supervisor._id || supervisor.id} value={supervisor._id || supervisor.id}>
                      {[supervisor.firstname, supervisor.lastName].filter(Boolean).join(" ")}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Department head">
                <select className="select" value={form.departmentHeadId} onChange={updateField("departmentHeadId")} disabled={submitting}>
                  <option value="">None</option>
                  {departmentHeads.map((head) => (
                    <option key={head._id || head.id} value={head._id || head.id}>
                      {[head.firstname || head.firstName, head.lastName].filter(Boolean).join(" ")}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Invoice upload" className="field--full">
                <input
                  ref={fileRef}
                  className="input"
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={updateField("invoice")}
                  disabled={submitting}
                />
              </Field>

              <div className="button-row field--full" style={{ paddingTop: "12px" }}>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Recording…" : "Record expense"}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)} disabled={submitting}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Expense Modal */}
      {showEditModal && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 1100,
            background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "24px",
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowEditModal(false); }}
        >
          <div style={{
            background: "var(--surface)", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "20px", padding: "32px", width: "100%", maxWidth: "600px",
            maxHeight: "90vh", overflowY: "auto",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <div>
                <p style={{ fontSize: "0.72rem", color: "var(--text-soft)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>
                  Expense control
                </p>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>
                  Edit direct expense
                </h2>
              </div>
              <button
                onClick={() => { setShowEditModal(false); setEditingId(null); }}
                style={{ background: "none", border: "none", color: "var(--text-soft)", cursor: "pointer", fontSize: "1.4rem", lineHeight: 1 }}
              >
                ×
              </button>
            </div>

            <form className="form-grid" onSubmit={handleUpdateExpense}>
              <Field label="Description" required>
                <input className="input" value={form.description} onChange={updateField("description")} disabled={submitting} required />
              </Field>
              <Field label="Project" required>
                <select className="select" value={form.projectId} onChange={updateField("projectId")} disabled={submitting} required>
                  <option value="">Select project</option>
                  {projects.map((project) => (
                    <option key={project._id || project.id} value={project._id || project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Quantity">
                <input className="input" type="number" value={form.qty} onChange={updateField("qty")} disabled={submitting} />
              </Field>
              <Field label="Unit value">
                <input className="input" type="number" value={form.unitValue} onChange={updateField("unitValue")} disabled={submitting} />
              </Field>
              <Field label="Final value" required>
                <input className="input" type="number" value={form.finalValue} onChange={updateField("finalValue")} disabled={submitting} required />
              </Field>
              <Field label="Supervisor">
                <select className="select" value={form.supervisorId} onChange={updateField("supervisorId")} disabled={submitting}>
                  <option value="">None</option>
                  {supervisors.map((supervisor) => (
                    <option key={supervisor._id || supervisor.id} value={supervisor._id || supervisor.id}>
                      {[supervisor.firstname, supervisor.lastName].filter(Boolean).join(" ")}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Department head">
                <select className="select" value={form.departmentHeadId} onChange={updateField("departmentHeadId")} disabled={submitting}>
                  <option value="">None</option>
                  {departmentHeads.map((head) => (
                    <option key={head._id || head.id} value={head._id || head.id}>
                      {[head.firstname || head.firstName, head.lastName].filter(Boolean).join(" ")}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Status" required>
                <select className="select" value={form.status} onChange={updateField("status")} disabled={submitting} required>
                  <option value="Approved">Approved</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </Field>

              <div className="button-row field--full" style={{ paddingTop: "12px" }}>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Updating…" : "Update expense"}
                </Button>
                <Button type="button" variant="secondary" onClick={() => { setShowEditModal(false); setEditingId(null); }} disabled={submitting}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
