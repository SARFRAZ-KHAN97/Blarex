"use client";

import { useEffect, useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import SectionHeading from "@/components/ui/SectionHeading";
import StatCard from "@/components/ui/StatCard";
import Surface from "@/components/ui/Surface";
import { adminApi } from "@/lib/api";
import { formatCurrency, getStatusTone } from "@/lib/utils";

function getSupervisorId(s) { return s?._id || s?.id; }
function getSupervisorName(s) {
  return s?.name || [s?.firstname, s?.lastName].filter(Boolean).join(" ");
}
function getSupervisorBalance(s) {
  if (typeof s?.remainingAmount === "number") return s.remainingAmount;
  if (typeof s?.balance === "number") return s.balance;
  if (Array.isArray(s?.funds)) return s.funds.reduce((sum, f) => sum + (f.remainingAmnt || 0), 0);
  return 0;
}
function getSupervisorAllocated(s) {
  if (typeof s?.allottedAmount === "number") return s.allottedAmount;
  if (typeof s?.allocatedCash === "number") return s.allocatedCash;
  if (Array.isArray(s?.funds)) return s.funds.reduce((sum, f) => sum + (f.alottedAmnt || 0), 0);
  return 0;
}

const EMPTY_FORM = {
  firstname: "", lastName: "", email: "", phNo: "",
  adhaarNo: "", panCardNo: "", salary: "", password: "", image: null,
};

export default function SupervisorsPage() {
  const [supervisors, setSupervisors] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function loadData() {
    setLoading(true);
    try {
      const [sRes, pRes] = await Promise.all([
        adminApi.getSupervisors().catch(() => []),
        adminApi.getProjects().catch(() => []),
      ]);
      setSupervisors(Array.isArray(sRes) ? sRes : []);
      setProjects(Array.isArray(pRes) ? pRes : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadData(); }, []);

  function updateField(key) {
    return (e) => {
      const value = e.target.type === "file" ? e.target.files?.[0] || null : e.target.value;
      setForm((f) => ({ ...f, [key]: value }));
    };
  }

  async function handleCreate(e) {
    e.preventDefault();
    setSubmitting(true);
    setErrorMessage(""); setSuccessMessage("");
    const payload = new FormData();
    payload.append("firstname", form.firstname);
    payload.append("lastName", form.lastName);
    payload.append("email", form.email);
    payload.append("phNo", form.phNo);
    payload.append("adhaarNo", form.adhaarNo);
    payload.append("panCardNo", form.panCardNo);
    if (form.salary) payload.append("salary", form.salary);
    if (form.password) payload.append("password", form.password);
    if (form.image) payload.append("image", form.image);
    try {
      await adminApi.createSupervisor(payload);
      setSuccessMessage("Supervisor created successfully.");
      setForm(EMPTY_FORM);
      setShowModal(false);
      await loadData();
    } catch (err) {
      setErrorMessage(err.message || "Failed to create supervisor.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(supervisorId) {
    if (!confirm("Delete this supervisor? This cannot be undone.")) return;
    setSubmitting(true);
    setErrorMessage(""); setSuccessMessage("");
    try {
      await adminApi.deleteSupervisor(supervisorId);
      setSuccessMessage("Supervisor deleted.");
      await loadData();
    } catch (err) {
      setErrorMessage(err.message || "Failed to delete supervisor.");
    } finally {
      setSubmitting(false);
    }
  }

  const totalAllocated = supervisors.reduce((s, sv) => s + getSupervisorAllocated(sv), 0);
  const totalBalance = supervisors.reduce((s, sv) => s + getSupervisorBalance(sv), 0);

  const columns = [
    {
      key: "name", label: "Supervisor",
      render: (row) => (
        <div className="stack-xs">
          <strong>{getSupervisorName(row)}</strong>
          <span className="table-copy">{row.email}</span>
        </div>
      ),
    },
    {
      key: "project", label: "Project",
      render: (row) => {
        const proj = projects.find((p) =>
          (p.supervisors || []).some((sv) => getSupervisorId(sv) === getSupervisorId(row))
        );
        return proj?.name || <span style={{ color: "var(--text-soft)" }}>Unallocated</span>;
      },
    },
    {
      key: "balance", label: "Balance",
      render: (row) => formatCurrency(getSupervisorBalance(row)),
    },
    {
      key: "status", label: "Status",
      render: (row) => (
        <Badge variant={getStatusTone(row.status || "Active")}>{row.status || "Active"}</Badge>
      ),
    },
    {
      key: "actions", label: "Actions",
      render: (row) => (
        <div className="button-row">
          <Button
            variant="secondary"
            size="sm"
            href={`/supervisors/${getSupervisorId(row)}`}
          >
            Update
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => handleDelete(getSupervisorId(row))}
            style={{ color: "#ef4444" }}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Field leadership"
        title="Supervisor register"
        description="Manage supervisors, allocate budgets, and track project assignments."
        action={
          <Button onClick={() => { setShowModal(true); setForm(EMPTY_FORM); setErrorMessage(""); setSuccessMessage(""); }}>
            Add supervisor
          </Button>
        }
      />

      {(successMessage || errorMessage) && (
        <div style={{
          padding: "13px 18px", borderRadius: "12px",
          border: successMessage ? "1px solid #404040" : "1px solid #7a7a7a",
          background: "rgba(255,255,255,0.03)", color: "#f3f3f3", fontSize: "0.9rem",
        }}>
          {successMessage || errorMessage}
        </div>
      )}

      <div className="metric-grid metric-grid--three">
        <StatCard label="Total supervisors" value={supervisors.length} helper="Live roster" trend="From admin API" />
        <StatCard label="Allocated site cash" value={totalAllocated} helper="Sum of allotted budgets" trend="Project-linked" tone="warning" format="currency" />
        <StatCard label="Total live balance" value={totalBalance} helper="Remaining across all supervisors" trend="Statement-aware" tone="success" format="currency" />
      </div>

      <Surface title="Supervisor roster" subtitle="Click View to open a supervisor's detail page for editing, allocation, transfer, and ledger.">
        {loading ? (
          <p className="table-copy">Loading supervisors…</p>
        ) : (
          <DataTable columns={columns} rows={supervisors} emptyMessage="No supervisors found. Add one to get started." />
        )}
      </Surface>

      {/* Create supervisor modal */}
      {showModal && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 200,
            background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "24px",
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowModal(false); }}
        >
          <div style={{
            background: "var(--surface)", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "20px", padding: "32px", width: "100%", maxWidth: "560px",
            maxHeight: "90vh", overflowY: "auto",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <div>
                <p style={{ fontSize: "0.72rem", color: "var(--text-soft)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>
                  Field leadership
                </p>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>
                  Add new supervisor
                </h2>
              </div>
              <button
                onClick={() => setShowModal(false)}
                style={{ background: "none", border: "none", color: "var(--text-soft)", cursor: "pointer", fontSize: "1.4rem", lineHeight: 1 }}
              >
                ×
              </button>
            </div>

            {errorMessage && (
              <div style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid #7a7a7a", background: "rgba(255,255,255,0.03)", color: "#f3f3f3", fontSize: "0.88rem", marginBottom: "16px" }}>
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleCreate} className="form-grid">
              <div className="field">
                <label className="field__label">First name <span style={{ color: "#ef4444" }}>*</span></label>
                <input className="input" value={form.firstname} onChange={updateField("firstname")} disabled={submitting} required />
              </div>
              <div className="field">
                <label className="field__label">Last name <span style={{ color: "#ef4444" }}>*</span></label>
                <input className="input" value={form.lastName} onChange={updateField("lastName")} disabled={submitting} required />
              </div>
              <div className="field">
                <label className="field__label">Email <span style={{ color: "#ef4444" }}>*</span></label>
                <input className="input" type="email" value={form.email} onChange={updateField("email")} disabled={submitting} required />
              </div>
              <div className="field">
                <label className="field__label">Phone <span style={{ color: "#ef4444" }}>*</span></label>
                <input className="input" value={form.phNo} onChange={updateField("phNo")} disabled={submitting} required />
              </div>
              <div className="field">
                <label className="field__label">Aadhaar number <span style={{ color: "#ef4444" }}>*</span></label>
                <input className="input" value={form.adhaarNo} onChange={updateField("adhaarNo")} disabled={submitting} required />
              </div>
              <div className="field">
                <label className="field__label">PAN number <span style={{ color: "#ef4444" }}>*</span></label>
                <input className="input" value={form.panCardNo} onChange={updateField("panCardNo")} disabled={submitting} required />
              </div>
              <div className="field">
                <label className="field__label">Salary</label>
                <input className="input" type="number" value={form.salary} onChange={updateField("salary")} disabled={submitting} />
              </div>
              <div className="field">
                <label className="field__label">Password <span style={{ color: "#ef4444" }}>*</span></label>
                <input className="input" type="password" value={form.password} onChange={updateField("password")} disabled={submitting} required />
              </div>
              <div className="field field--full">
                <label className="field__label">Profile image</label>
                <input className="input" type="file" accept="image/*" onChange={updateField("image")} disabled={submitting} />
              </div>
              <div className="button-row field--full" style={{ paddingTop: "8px" }}>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Creating…" : "Create supervisor"}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setShowModal(false)} disabled={submitting}>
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
