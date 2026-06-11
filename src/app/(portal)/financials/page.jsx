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

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    resetMessages();

    try {
      if (editingId) {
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
        await adminApi.updateExpense(editingId, payload);
        setSuccessMessage("Expense updated successfully.");
        setEditingId(null);
        setForm(EMPTY_FORM);
      } else {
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

        await adminApi.createExpense(payload);
        setSuccessMessage("Expense recorded successfully.");
        setForm(EMPTY_FORM);

        if (fileRef.current) {
          fileRef.current.value = "";
        }
      }

      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to save expense.");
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
    } catch (error) {
      setErrorMessage(error.message || "Failed to settle project dues.");
    } finally {
      setSubmitting(false);
    }
  }

  const visibleTotal = expenses.reduce((sum, expense) => sum + (expense.finalValue || expense.amount || 0), 0);

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Expense control"
        title="Expenses, liabilities, and project dues"
        description="Financial forms are now aligned to the live expense payload and support both supervisor and department head ownership."
        action={
          <Button variant="secondary" onClick={loadData} disabled={loading}>
            {loading ? "Loading..." : "Refresh"}
          </Button>
        }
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

      <Surface title="Expense ledger" subtitle="Live expense records returned by the admin expense endpoint.">
        {loading ? (
          <p className="table-copy">Loading expenses...</p>
        ) : (
          <DataTable columns={columns} rows={expenses} emptyMessage="No expense records found." />
        )}
      </Surface>

      <div className="split-grid">
        <Surface
          title={editingId ? "Edit direct expense" : "Record direct expense"}
          subtitle={editingId ? "Update expense details and approval status." : "Multipart expense form with optional supervisor or department head linkage."}
        >
          <form className="form-grid" onSubmit={handleSubmit}>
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
            {editingId ? (
              <Field label="Status" required>
                <select className="select" value={form.status} onChange={updateField("status")} disabled={submitting} required>
                  <option value="Approved">Approved</option>
                  <option value="Pending">Pending</option>
                  <option value="Rejected">Rejected</option>
                </select>
              </Field>
            ) : (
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
            )}

            <div className="button-row field--full">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : editingId ? "Update expense" : "Record expense"}
              </Button>
              {editingId ? (
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(EMPTY_FORM);
                    resetMessages();
                  }}
                  disabled={submitting}
                >
                  Cancel edit
                </Button>
              ) : (
                <Button
                  variant="secondary"
                  type="button"
                  onClick={() => {
                    setForm(EMPTY_FORM);
                    resetMessages();
                    if (fileRef.current) {
                      fileRef.current.value = "";
                    }
                  }}
                  disabled={submitting}
                >
                  Clear form
                </Button>
              )}
            </div>
          </form>
        </Surface>

        <Surface title="Settle project dues" subtitle="Trigger project-level payout settlement directly from the admin portal.">
          <div className="summary-list">
            {projects.map((project) => (
              <div key={project._id || project.id} className="summary-row">
                <div className="stack-xs">
                  <strong>{project.name}</strong>
                  <span className="table-copy">{project.location || project.clientName || "Project ledger entry"}</span>
                </div>
                <Button size="sm" variant="secondary" onClick={() => handleSettleProject(project._id || project.id)} disabled={submitting}>
                  Settle dues
                </Button>
              </div>
            ))}
          </div>
        </Surface>
      </div>
    </div>
  );
}
