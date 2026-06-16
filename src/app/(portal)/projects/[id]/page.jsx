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
import { formatCompactCurrency, formatCurrency, getStatusTone } from "@/lib/utils";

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
  purchaseOrder: null,
};

const STATEMENT_TYPES = ["", "EXPENSE", "PAYOUT", "KHARCHA"];

export default function ProjectDetailsPage({ params }) {
  const projectId = params.id;
  const router = useRouter();

  const [project, setProject] = useState(null);
  const [supervisorsList, setSupervisorsList] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [assignSupervisorId, setAssignSupervisorId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [statementRows, setStatementRows] = useState([]);
  const [statementSummary, setStatementSummary] = useState(null);
  const [statementLoading, setStatementLoading] = useState(false);
  const [statementFilters, setStatementFilters] = useState({ from: "", to: "", type: "" });

  const [projectOverview, setProjectOverview] = useState(null);

  async function loadData() {
    setLoading(true);
    try {
      const [projectsResponse, supervisorsResponse] = await Promise.all([
        adminApi.getProjects().catch(() => []),
        adminApi.getSupervisors().catch(() => []),
      ]);

      setSupervisorsList(Array.isArray(supervisorsResponse) ? supervisorsResponse : []);

      const currentProject = (Array.isArray(projectsResponse) ? projectsResponse : []).find(
        (p) => (p._id || p.id) === projectId
      );

      if (currentProject) {
        setProject(currentProject);
        setForm({
          name: currentProject.name || "",
          location: currentProject.location || "",
          description: currentProject.description || "",
          estimatedBudget: String(currentProject.estimatedBudget || ""),
          startDate: currentProject.startDate?.split("T")[0] || "",
          endDate: currentProject.endDate?.split("T")[0] || "",
          tentativeDeliveryDate: currentProject.tentativeDeliveryDate?.split("T")[0] || "",
          deliverableClient: currentProject.deliverableClient || "",
          clientName: currentProject.clientName || "",
          poCode: currentProject.PO_Code || currentProject.poCode || "",
          poAmount: String(currentProject.PO_Amount || currentProject.poAmount || ""),
          purchaseOrder: null,
        });
      } else {
        setErrorMessage("Project not found in register.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function loadProjectStatement(filters = {}) {
    setStatementLoading(true);
    try {
      const query = {};
      if (filters.from) query.from = filters.from;
      if (filters.to) query.to = filters.to;
      if (filters.type) query.type = filters.type;

      const response = await adminApi.getProjectStatement(
        projectId,
        Object.keys(query).length ? query : undefined
      );
      const rows = Array.isArray(response)
        ? response
        : Array.isArray(response?.statement)
        ? response.statement
        : Array.isArray(response?.data)
        ? response.data
        : [];

      setStatementRows(rows);
      setStatementSummary(
        response?.summary ||
          response?.totals ||
          (response && !Array.isArray(response)
            ? {
                totalExpenses: response.totalExpenses,
                totalPayouts: response.totalPayouts,
                totalKharchas: response.totalKharchas,
                netSpending: response.netSpending,
              }
            : null)
      );
    } catch {
      setStatementRows([]);
      setStatementSummary(null);
    } finally {
      setStatementLoading(false);
    }
  }

  async function loadProjectOverview() {
    try {
      const overview = await adminApi.getProjectOverview(projectId);
      setProjectOverview(overview);
    } catch {
      setProjectOverview(null);
    }
  }

  useEffect(() => {
    loadData();
    loadProjectStatement();
    loadProjectOverview();
  }, [projectId]);

  function resetMessages() {
    setSuccessMessage("");
    setErrorMessage("");
  }

  function updateField(key) {
    return (event) => {
      const value =
        event.target.type === "file" ? event.target.files?.[0] || null : event.target.value;
      setForm((current) => ({ ...current, [key]: value }));
    };
  }

  async function handleStatementFilter(event) {
    event.preventDefault();
    await loadProjectStatement(statementFilters);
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
    if (form.tentativeDeliveryDate) payload.append("tentativeDeliveryDate", form.tentativeDeliveryDate);
    if (form.poCode) payload.append("PO_Code", form.poCode);
    if (form.poAmount) payload.append("PO_Amount", form.poAmount);
    if (form.purchaseOrder) payload.append("purchaseOrder", form.purchaseOrder);

    try {
      await adminApi.updateProject(projectId, payload);
      setSuccessMessage("Project updated successfully.");
      await Promise.all([loadData(), loadProjectOverview(), loadProjectStats()]);
    } catch (error) {
      setErrorMessage(error.message || "Failed to save project.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this project?")) return;
    setSubmitting(true);
    resetMessages();
    try {
      await adminApi.deleteProject(projectId);
      router.push("/projects");
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete project.");
      setSubmitting(false);
    }
  }

  async function handleAssignSupervisor(event) {
    event.preventDefault();
    if (!assignSupervisorId) {
      setErrorMessage("Select a supervisor before assigning.");
      return;
    }
    setSubmitting(true);
    resetMessages();
    try {
      await adminApi.assignSupervisor(projectId, assignSupervisorId);
      setSuccessMessage("Supervisor assigned successfully.");
      setAssignSupervisorId("");
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to assign supervisor.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemoveSupervisor(supervisorId) {
    if (!confirm("Are you sure you want to remove this supervisor?")) return;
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

  const supervisorAllocations = (project?.supervisors || []).map((supervisor) => ({
    id: `${projectId}-${getSupervisorId(supervisor)}`,
    supervisorId: getSupervisorId(supervisor),
    supervisor: getSupervisorName(supervisor),
    role: supervisor?.role || "Site supervisor",
  }));

  const assignmentColumns = [
    { key: "supervisor", label: "Supervisor" },
    { key: "role", label: "Role" },
    {
      key: "actions",
      label: "Action",
      render: (row) => (
        <Button variant="ghost" size="sm" onClick={() => handleRemoveSupervisor(row.supervisorId)}>
          Remove
        </Button>
      ),
    },
  ];

  const statementColumns = [
    {
      key: "date",
      label: "Date",
      render: (row) => (row.createdAt || row.date || "").split("T")[0] || "-",
    },
    {
      key: "type",
      label: "Type",
      render: (row) => (
        <Badge variant={getStatusTone(row.type || "Active")}>{row.type || "Entry"}</Badge>
      ),
    },
    {
      key: "description",
      label: "Description",
      render: (row) => row.details || row.description || row.notes || "-",
    },
    {
      key: "amount",
      label: "Amount",
      render: (row) => formatCurrency(row.amount || 0),
    },
  ];

  if (loading && !project) {
    return (
      <div style={{ padding: "40px 0", textAlign: "center" }}>
        <p className="table-copy">Loading project details…</p>
      </div>
    );
  }

  /* ─── Overview tiles data ─── */
  const overviewTiles = projectOverview
    ? [
        { label: "Project name", value: projectOverview.projectName || "-" },
        { label: "Client", value: projectOverview.deliverableClientName || "-" },
        { label: "Location", value: projectOverview.location || "-" },
        {
          label: "Estimated budget",
          value: projectOverview.estimatedBudget ? formatCurrency(projectOverview.estimatedBudget) : "-",
        },
        {
          label: "Total expenses",
          value: projectOverview.totalExpenses ? formatCurrency(projectOverview.totalExpenses) : "-",
        },
        { label: "PO code", value: projectOverview.PO_Code || "—" },
        {
          label: "PO amount",
          value: projectOverview.PO_Amount ? formatCompactCurrency(projectOverview.PO_Amount) : "—",
        },
        {
          label: "Avg workers present",
          value: String(projectOverview.avgWorkerPresent ?? "-"),
        },
        {
          label: "Avg worker payments",
          value: projectOverview.avgWorkerPayments ? formatCurrency(projectOverview.avgWorkerPayments) : "-",
        },
        { label: "Start date", value: projectOverview.startDate?.split("T")[0] || "-" },
        { label: "End date", value: projectOverview.endDate?.split("T")[0] || "-" },
        { label: "Tentative delivery", value: projectOverview.tentativeDeliveryDate?.split("T")[0] || "—" },
        ...(projectOverview.purchaseOrder
          ? [{
              label: "Purchase order",
              value: projectOverview.purchaseOrder.split("/").pop(),
              href: (() => {
                const relativePath = projectOverview.purchaseOrder.replace(/^\/home\/ubuntu\/ver\d+\//, "");
                return `/backend/${relativePath}`;
              })(),
            }]
          : []),
      ]
    : project
      ? [
          { label: "Project name", value: project.name || "-" },
          { label: "Client", value: project.clientName || "-" },
          { label: "Location", value: project.location || "-" },
          {
            label: "Estimated budget",
            value: project.estimatedBudget ? formatCurrency(project.estimatedBudget) : "-",
          },
          { label: "PO code", value: project.PO_Code || "—" },
          {
            label: "PO amount",
            value: project.PO_Amount ? formatCompactCurrency(project.PO_Amount) : "—",
          },
          { label: "Start date", value: project.startDate?.split("T")[0] || "-" },
          { label: "End date", value: project.endDate?.split("T")[0] || "-" },
          { label: "Tentative delivery", value: project.tentativeDeliveryDate?.split("T")[0] || "—" },
          ...(project.purchaseOrder
            ? [{
                label: "Purchase order",
                value: project.purchaseOrder.split("/").pop(),
                href: (() => {
                  const relativePath = project.purchaseOrder.replace(/^\/home\/ubuntu\/ver\d+\//, "");
                  return `/backend/${relativePath}`;
                })(),
              }]
            : []),
        ]
      : [];

  return (
    <div className="stack-lg">

      {/* Page header */}
      <SectionHeading
        eyebrow="Project Control Panel"
        title={projectOverview?.projectName || project?.name || "Project Details"}
        description={`${projectOverview?.location || project?.location || "—"}  ·  ${project?.status || "Active"}`}
        action={
          <div className="button-row">
            <Button href="/projects" variant="secondary">Back to register</Button>
            <Button
              variant="ghost"
              onClick={handleDelete}
              disabled={submitting}
              style={{ color: "#ef4444" }}
            >
              Delete project
            </Button>
          </div>
        }
      />

      {/* Status banner */}
      {(successMessage || errorMessage) && (
        <div
          style={{
            padding: "13px 18px",
            borderRadius: "12px",
            border: successMessage ? "1px solid #404040" : "1px solid #7a7a7a",
            background: "rgba(255,255,255,0.03)",
            color: "#f3f3f3",
            fontSize: "0.9rem",
          }}
        >
          {successMessage || errorMessage}
        </div>
      )}

      {/* ── SECTION 1: Project overview tiles ── */}
      {project && (
        <Surface title="Project overview" subtitle="Key details and live metrics at a glance.">
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "1px",
              background: "rgba(255,255,255,0.08)",
              borderRadius: "10px",
              overflow: "hidden",
            }}
          >
            {overviewTiles.map((tile, i) => (
              <div
                key={i}
                style={{
                  background: "var(--surface)",
                  padding: "14px 18px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "5px",
                }}
              >
                <span
                  style={{
                    fontSize: "0.7rem",
                    color: "var(--text-soft)",
                    textTransform: "uppercase",
                    letterSpacing: "0.07em",
                    fontFamily: "IBM Plex Mono, monospace",
                  }}
                >
                  {tile.label}
                </span>
                {tile.href ? (
                  <a
                    href={tile.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontWeight: 600, fontSize: "0.93rem", color: "var(--text)", textDecoration: "underline", textUnderlineOffset: "3px" }}
                  >
                    {tile.value}
                  </a>
                ) : (
                  <span style={{ fontWeight: 600, fontSize: "0.93rem", color: "var(--text)" }}>
                    {tile.value}
                  </span>
                )}
              </div>
            ))}
            <div style={{ background: "var(--surface)", padding: "14px 18px", minHeight: "52px" }} />
          </div>
        </Surface>
      )}

      {/* ── SECTION 2: Supervisor allocations ── */}
      <Surface
        title="Supervisor allocations"
        subtitle="Assign and manage supervisors linked to this project."
      >
        <form
          onSubmit={handleAssignSupervisor}
          style={{
            display: "flex",
            gap: "10px",
            alignItems: "center",
            marginBottom: "18px",
          }}
        >
          <select
            className="select"
            value={assignSupervisorId}
            onChange={(e) => setAssignSupervisorId(e.target.value)}
            disabled={submitting}
            required
            style={{ flex: 1, minWidth: 0 }}
          >
            <option value="">Select a supervisor to assign…</option>
            {supervisorsList.map((supervisor) => (
              <option
                key={getSupervisorId(supervisor)}
                value={getSupervisorId(supervisor)}
              >
                {getSupervisorName(supervisor)} ({supervisor.email})
              </option>
            ))}
          </select>
          <Button type="submit" variant="secondary" disabled={submitting} style={{ flexShrink: 0 }}>
            Assign
          </Button>
        </form>

        <DataTable
          columns={assignmentColumns}
          rows={supervisorAllocations}
          emptyMessage="No supervisors assigned to this project yet."
        />
      </Surface>

      {/* ── SECTION 3: Financial statement ── */}
      {statementSummary && (
        <div className="metric-grid">
          <StatCard
            label="Total expenses"
            value={statementSummary.totalExpenses || 0}
            helper="Expense category spending"
            trend="Statement period"
            tone="warning"
            format="currency"
          />
          <StatCard
            label="Total payouts"
            value={statementSummary.totalPayouts || 0}
            helper="Worker wage disbursements"
            trend="Statement period"
            tone="success"
            format="currency"
          />
          <StatCard
            label="Total kharchas"
            value={statementSummary.totalKharchas || 0}
            helper="Field expenditures"
            trend="Statement period"
            tone="neutral"
            format="currency"
          />
          <StatCard
            label="Net spending"
            value={statementSummary.netSpending || 0}
            helper="Combined financial impact"
            trend="Statement period"
            tone="critical"
            format="currency"
          />
        </div>
      )}

      <Surface
        title="Project financial statement"
        subtitle="Chronological ledger of all transactions. Filter by date range or type."
      >
        <form
          onSubmit={handleStatementFilter}
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            alignItems: "flex-end",
            marginBottom: "20px",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "5px", flex: "1 1 130px" }}>
            <label style={{ fontSize: "0.8rem", color: "var(--text-soft)" }}>From date</label>
            <input
              className="input"
              type="date"
              value={statementFilters.from}
              onChange={(e) => setStatementFilters((f) => ({ ...f, from: e.target.value }))}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "5px", flex: "1 1 130px" }}>
            <label style={{ fontSize: "0.8rem", color: "var(--text-soft)" }}>To date</label>
            <input
              className="input"
              type="date"
              value={statementFilters.to}
              onChange={(e) => setStatementFilters((f) => ({ ...f, to: e.target.value }))}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "5px", flex: "1 1 130px" }}>
            <label style={{ fontSize: "0.8rem", color: "var(--text-soft)" }}>Type</label>
            <select
              className="select"
              value={statementFilters.type}
              onChange={(e) => setStatementFilters((f) => ({ ...f, type: e.target.value }))}
            >
              {STATEMENT_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t || "All types"}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", gap: "8px", flexShrink: 0 }}>
            <Button type="submit" variant="secondary" disabled={statementLoading}>
              {statementLoading ? "Loading…" : "Apply"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setStatementFilters({ from: "", to: "", type: "" });
                loadProjectStatement();
              }}
            >
              Clear
            </Button>
          </div>
        </form>

        {statementLoading ? (
          <p className="table-copy">Loading statement…</p>
        ) : (
          <DataTable
            columns={statementColumns}
            rows={statementRows}
            emptyMessage="No statement entries found for this project."
          />
        )}
      </Surface>

      {/* ── SECTION 4: Edit project ── */}
      <Surface
        title="Update project"
        subtitle="Edit project fields below. Changes are applied immediately on submit."
      >
        <form onSubmit={handleSubmit} className="form-grid">
          <Field label="Project name" required>
            <input
              className="input"
              value={form.name}
              onChange={updateField("name")}
              disabled={submitting}
              required
            />
          </Field>
          <Field label="Location" required>
            <input
              className="input"
              value={form.location}
              onChange={updateField("location")}
              disabled={submitting}
              required
            />
          </Field>
          <Field label="Estimated budget" required>
            <input
              className="input"
              type="number"
              value={form.estimatedBudget}
              onChange={updateField("estimatedBudget")}
              disabled={submitting}
              required
            />
          </Field>
          <Field label="Client name" required>
            <input
              className="input"
              value={form.clientName}
              onChange={updateField("clientName")}
              disabled={submitting}
              required
            />
          </Field>
          <Field label="Deliverable client" required>
            <input
              className="input"
              value={form.deliverableClient}
              onChange={updateField("deliverableClient")}
              disabled={submitting}
              required
            />
          </Field>
          <Field label="PO code">
            <input
              className="input"
              value={form.poCode}
              onChange={updateField("poCode")}
              disabled={submitting}
            />
          </Field>
          <Field label="PO amount">
            <input
              className="input"
              type="number"
              value={form.poAmount}
              onChange={updateField("poAmount")}
              disabled={submitting}
            />
          </Field>
          <Field label="Start date" required>
            <input
              className="input"
              type="date"
              value={form.startDate}
              onChange={updateField("startDate")}
              disabled={submitting}
              required
            />
          </Field>
          <Field label="End date" required>
            <input
              className="input"
              type="date"
              value={form.endDate}
              onChange={updateField("endDate")}
              disabled={submitting}
              required
            />
          </Field>
          <Field label="Tentative delivery date">
            <input
              className="input"
              type="date"
              value={form.tentativeDeliveryDate}
              onChange={updateField("tentativeDeliveryDate")}
              disabled={submitting}
            />
          </Field>
          <Field label="Description" className="field--full">
            <textarea
              className="textarea"
              rows="3"
              value={form.description}
              onChange={updateField("description")}
              disabled={submitting}
            />
          </Field>
          <Field label="Purchase order document" className="field--full">
            <input
              className="input"
              type="file"
              accept="image/*,application/pdf"
              onChange={updateField("purchaseOrder")}
              disabled={submitting}
            />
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
