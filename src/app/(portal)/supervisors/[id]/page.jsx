"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import DataTable from "@/components/ui/DataTable";
import Field from "@/components/ui/Field";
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

export default function SupervisorDetailPage({ params }) {
  const supervisorId = params.id;
  const router = useRouter();

  const [supervisor, setSupervisor] = useState(null);
  const [projectsList, setProjectsList] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Statement
  const [ledger, setLedger] = useState([]);
  const [ledgerLoading, setLedgerLoading] = useState(false);

  // Allocation
  const [allocAmount, setAllocAmount] = useState("");
  const [allocProjectId, setAllocProjectId] = useState("");
  const [allocNotes, setAllocNotes] = useState("");

  // Transfer
  const [transferProjectId, setTransferProjectId] = useState("");

  async function loadData() {
    setLoading(true);
    try {
      const [svsRes, projRes] = await Promise.all([
        adminApi.getSupervisors().catch(() => []),
        adminApi.getProjects().catch(() => []),
      ]);
      const list = Array.isArray(svsRes) ? svsRes : [];
      const found = list.find((s) => getSupervisorId(s) === supervisorId);
      setProjectsList(Array.isArray(projRes) ? projRes : []);
      if (found) {
        setSupervisor(found);
        setForm({
          firstname: found.firstname || "",
          lastName: found.lastName || "",
          email: found.email || "",
          phNo: found.phNo || found.phone || "",
          adhaarNo: found.adhaarNo || "",
          panCardNo: found.panCardNo || "",
          salary: String(found.salary || ""),
          password: "",
          image: null,
        });
      } else {
        setErrorMessage("Supervisor not found.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function loadLedger() {
    setLedgerLoading(true);
    try {
      const res = await adminApi.getSupervisorStatement(supervisorId);
      const rows = Array.isArray(res)
        ? res
        : Array.isArray(res?.statement)
        ? res.statement
        : Array.isArray(res?.data)
        ? res.data
        : [];
      setLedger(rows);
    } catch {
      setLedger([]);
    } finally {
      setLedgerLoading(false);
    }
  }

  useEffect(() => {
    loadData();
    loadLedger();
  }, [supervisorId]);

  function resetMessages() { setSuccessMessage(""); setErrorMessage(""); }

  function updateField(key) {
    return (e) => {
      const value = e.target.type === "file" ? e.target.files?.[0] || null : e.target.value;
      setForm((f) => ({ ...f, [key]: value }));
    };
  }

  async function handleUpdate(e) {
    e.preventDefault();
    setSubmitting(true); resetMessages();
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
      await adminApi.updateSupervisor(supervisorId, payload);
      setSuccessMessage("Supervisor updated successfully.");
      await loadData();
    } catch (err) {
      setErrorMessage(err.message || "Failed to update supervisor.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Delete this supervisor? This cannot be undone.")) return;
    setSubmitting(true); resetMessages();
    try {
      await adminApi.deleteSupervisor(supervisorId);
      router.push("/supervisors");
    } catch (err) {
      setErrorMessage(err.message || "Failed to delete supervisor.");
      setSubmitting(false);
    }
  }

  async function handleAllocate(e) {
    e.preventDefault();
    if (!allocAmount || !allocProjectId) {
      setErrorMessage("Select a project and enter an amount to allocate.");
      return;
    }
    setSubmitting(true); resetMessages();
    try {
      await adminApi.allocateSupervisorBudget(supervisorId, {
        amount: Number(allocAmount),
        projectId: allocProjectId,
        notes: allocNotes,
      });
      setSuccessMessage("Budget allocated successfully.");
      setAllocAmount(""); setAllocNotes("");
      await Promise.all([loadData(), loadLedger()]);
    } catch (err) {
      setErrorMessage(err.message || "Failed to allocate budget.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTransfer(e) {
    e.preventDefault();
    if (!transferProjectId) {
      setErrorMessage("Select a target project to transfer to.");
      return;
    }
    setSubmitting(true); resetMessages();
    const currentProject = projectsList.find((p) =>
      (p.supervisors || []).some((sv) => getSupervisorId(sv) === supervisorId)
    );
    try {
      await adminApi.transferSupervisor(supervisorId, {
        oldProjectId: currentProject?._id || currentProject?.id || "",
        newProjectId: transferProjectId,
      });
      setSuccessMessage("Supervisor transferred successfully.");
      setTransferProjectId("");
      await loadData();
    } catch (err) {
      setErrorMessage(err.message || "Failed to transfer supervisor.");
    } finally {
      setSubmitting(false);
    }
  }

  const ledgerColumns = [
    { key: "date", label: "Date", render: (row) => (row.createdAt || row.date || "").split("T")[0] || "-" },
    { key: "type", label: "Type", render: (row) => <Badge variant={getStatusTone(row.type || "Active")}>{row.type || "Entry"}</Badge> },
    { key: "description", label: "Description", render: (row) => row.details || row.description || row.notes || "-" },
    { key: "amount", label: "Amount", render: (row) => formatCurrency(row.amount || 0) },
  ];

  // Current project of this supervisor
  const currentProject = projectsList.find((p) =>
    (p.supervisors || []).some((sv) => getSupervisorId(sv) === supervisorId)
  );

  if (loading && !supervisor) {
    return (
      <div style={{ padding: "40px 0", textAlign: "center" }}>
        <p className="table-copy">Loading supervisor details…</p>
      </div>
    );
  }

  const overviewTiles = supervisor ? [
    { label: "Full name", value: getSupervisorName(supervisor) },
    { label: "Email", value: supervisor.email || "-" },
    { label: "Phone", value: supervisor.phNo || supervisor.phone || "-" },
    { label: "Status", value: supervisor.status || "Active" },
    { label: "Salary", value: supervisor.salary ? formatCurrency(supervisor.salary) : "-" },
    { label: "Aadhaar", value: supervisor.adhaarNo || "-" },
    { label: "PAN", value: supervisor.panCardNo || "-" },
    { label: "Current project", value: currentProject?.name || "Unallocated" },
    { label: "Allocated cash", value: formatCurrency(getSupervisorAllocated(supervisor)) },
    { label: "Remaining balance", value: formatCurrency(getSupervisorBalance(supervisor)) },
    { label: "Statement entries", value: String(ledger.length) },
  ] : [];

  return (
    <div className="stack-lg">

      {/* Header */}
      <SectionHeading
        eyebrow="Supervisor Control Panel"
        title={getSupervisorName(supervisor) || "Supervisor Details"}
        description={`${currentProject?.name || "No project assigned"}  ·  ${supervisor?.status || "Active"}`}
        action={
          <div className="button-row">
            <Button href="/supervisors" variant="secondary">Back to register</Button>
            <Button variant="ghost" onClick={handleDelete} disabled={submitting} style={{ color: "#ef4444" }}>
              Delete supervisor
            </Button>
          </div>
        }
      />

      {/* Status banner */}
      {(successMessage || errorMessage) && (
        <div style={{
          padding: "13px 18px", borderRadius: "12px",
          border: successMessage ? "1px solid #404040" : "1px solid #7a7a7a",
          background: "rgba(255,255,255,0.03)", color: "#f3f3f3", fontSize: "0.9rem",
        }}>
          {successMessage || errorMessage}
        </div>
      )}

      {/* ── SECTION 1: Overview tiles ── */}
      {supervisor && (
        <Surface title="Supervisor overview" subtitle="Identity, financial position, and current project assignment.">
          <div style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "1px",
            background: "rgba(255,255,255,0.08)",
            borderRadius: "10px",
            overflow: "hidden",
          }}>
            {overviewTiles.map((tile, i) => (
              <div key={i} style={{
                background: "var(--surface)", padding: "14px 18px",
                display: "flex", flexDirection: "column", gap: "5px",
              }}>
                <span style={{ fontSize: "0.7rem", color: "var(--text-soft)", textTransform: "uppercase", letterSpacing: "0.07em", fontFamily: "IBM Plex Mono, monospace" }}>
                  {tile.label}
                </span>
                <span style={{ fontWeight: 600, fontSize: "0.93rem", color: "var(--text)" }}>
                  {tile.value}
                </span>
              </div>
            ))}
          </div>
        </Surface>
      )}

      {/* ── SECTION 2: Budget allocation ── */}
      <Surface title="Allocate budget" subtitle="Assign cash to this supervisor against a specific project.">
        <form onSubmit={handleAllocate} className="form-grid">
          <Field label="Project" required>
            <select
              className="select"
              value={allocProjectId}
              onChange={(e) => setAllocProjectId(e.target.value)}
              disabled={submitting}
              required
            >
              <option value="">Select a project…</option>
              {projectsList.map((p) => (
                <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Amount (₹)" required>
            <input
              className="input"
              type="number"
              min="1"
              value={allocAmount}
              onChange={(e) => setAllocAmount(e.target.value)}
              disabled={submitting}
              required
              placeholder="e.g. 50000"
            />
          </Field>
          <Field label="Notes" className="field--full">
            <textarea
              className="textarea"
              rows="2"
              value={allocNotes}
              onChange={(e) => setAllocNotes(e.target.value)}
              disabled={submitting}
              placeholder="Optional remarks for this allocation"
            />
          </Field>
          <div className="button-row field--full">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Allocating…" : "Allocate budget"}
            </Button>
          </div>
        </form>
      </Surface>

      {/* ── SECTION 3: Transfer supervisor ── */}
      <Surface title="Transfer to project" subtitle="Move this supervisor from their current project to a different one.">
        <div style={{
          padding: "12px 16px", borderRadius: "10px",
          background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)",
          marginBottom: "20px", fontSize: "0.88rem", color: "var(--text-soft)",
        }}>
          Currently assigned to: <strong style={{ color: "var(--text)" }}>{currentProject?.name || "No project"}</strong>
        </div>
        <form onSubmit={handleTransfer} style={{ display: "flex", gap: "10px", alignItems: "flex-end" }}>
          <div style={{ flex: 1 }}>
            <label style={{ fontSize: "0.82rem", color: "var(--text-soft)", display: "block", marginBottom: "6px" }}>
              Target project
            </label>
            <select
              className="select"
              value={transferProjectId}
              onChange={(e) => setTransferProjectId(e.target.value)}
              disabled={submitting}
              required
              style={{ width: "100%" }}
            >
              <option value="">Select target project…</option>
              {projectsList
                .filter((p) => (p._id || p.id) !== (currentProject?._id || currentProject?.id))
                .map((p) => (
                  <option key={p._id || p.id} value={p._id || p.id}>{p.name}</option>
                ))}
            </select>
          </div>
          <Button type="submit" variant="secondary" disabled={submitting} style={{ flexShrink: 0 }}>
            {submitting ? "Transferring…" : "Transfer"}
          </Button>
        </form>
      </Surface>

      {/* ── SECTION 4: Statement ledger ── */}
      <div className="metric-grid">
        <StatCard
          label="Allocated"
          value={getSupervisorAllocated(supervisor)}
          helper="Total cash assigned"
          tone="warning"
          format="currency"
        />
        <StatCard
          label="Remaining balance"
          value={getSupervisorBalance(supervisor)}
          helper="Cash still available"
          tone="success"
          format="currency"
        />
        <StatCard
          label="Statement entries"
          value={ledger.length}
          helper="Transactions loaded"
          tone="neutral"
        />
      </div>

      <Surface title="Supervisor statement" subtitle="Full transaction ledger for this supervisor.">
        {ledgerLoading ? (
          <p className="table-copy">Loading statement…</p>
        ) : (
          <DataTable
            columns={ledgerColumns}
            rows={ledger}
            emptyMessage="No statement entries found for this supervisor."
          />
        )}
      </Surface>

      {/* ── SECTION 5: Edit supervisor ── */}
      <Surface title="Update supervisor" subtitle="Edit profile fields. Leave password blank to keep it unchanged.">
        <form onSubmit={handleUpdate} className="form-grid">
          <Field label="First name" required>
            <input className="input" value={form.firstname} onChange={updateField("firstname")} disabled={submitting} required />
          </Field>
          <Field label="Last name" required>
            <input className="input" value={form.lastName} onChange={updateField("lastName")} disabled={submitting} required />
          </Field>
          <Field label="Email" required>
            <input className="input" type="email" value={form.email} onChange={updateField("email")} disabled={submitting} required />
          </Field>
          <Field label="Phone" required>
            <input className="input" value={form.phNo} onChange={updateField("phNo")} disabled={submitting} required />
          </Field>
          <Field label="Aadhaar number" required>
            <input className="input" value={form.adhaarNo} onChange={updateField("adhaarNo")} disabled={submitting} required />
          </Field>
          <Field label="PAN number" required>
            <input className="input" value={form.panCardNo} onChange={updateField("panCardNo")} disabled={submitting} required />
          </Field>
          <Field label="Salary">
            <input className="input" type="number" value={form.salary} onChange={updateField("salary")} disabled={submitting} />
          </Field>
          <Field label="New password (optional)">
            <input className="input" type="password" value={form.password} onChange={updateField("password")} disabled={submitting} placeholder="Leave blank to keep current" />
          </Field>
          <Field label="Profile image" className="field--full">
            <input className="input" type="file" accept="image/*" onChange={updateField("image")} disabled={submitting} />
          </Field>
          <div className="button-row field--full">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Saving…" : "Save changes"}
            </Button>
          </div>
        </form>
      </Surface>

    </div>
  );
}
