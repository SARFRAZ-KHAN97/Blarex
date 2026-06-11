"use client";

import { useEffect, useState } from "react";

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
  firstname: "",
  lastName: "",
  email: "",
  phNo: "",
  adhaarNo: "",
  panCardNo: "",
  salary: "",
  password: "",
  image: null
};

function getSupervisorId(supervisor) {
  return supervisor?._id || supervisor?.id;
}

function getSupervisorName(supervisor) {
  return supervisor?.name || [supervisor?.firstname, supervisor?.lastName].filter(Boolean).join(" ");
}

function getSupervisorBalance(supervisor) {
  if (typeof supervisor?.remainingAmount === "number") {
    return supervisor.remainingAmount;
  }

  if (typeof supervisor?.balance === "number") {
    return supervisor.balance;
  }

  if (Array.isArray(supervisor?.funds)) {
    return supervisor.funds.reduce((sum, item) => sum + (item.remainingAmnt || 0), 0);
  }

  return 0;
}

function getSupervisorAllocated(supervisor) {
  if (typeof supervisor?.allottedAmount === "number") {
    return supervisor.allottedAmount;
  }

  if (typeof supervisor?.allocatedCash === "number") {
    return supervisor.allocatedCash;
  }

  if (Array.isArray(supervisor?.funds)) {
    return supervisor.funds.reduce((sum, item) => sum + (item.alottedAmnt || 0), 0);
  }

  return 0;
}

export default function SupervisorsPage() {
  const [supervisorsList, setSupervisorsList] = useState([]);
  const [projectsList, setProjectsList] = useState([]);
  const [selectedSupervisorId, setSelectedSupervisorId] = useState("");
  const [ledgerList, setLedgerList] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [allocationAmount, setAllocationAmount] = useState("");
  const [allocationProjectId, setAllocationProjectId] = useState("");
  const [allocationNotes, setAllocationNotes] = useState("");
  const [newProjectId, setNewProjectId] = useState("");

  async function loadData() {
    setLoading(true);

    try {
      const [supervisorsResponse, projectsResponse] = await Promise.all([
        adminApi.getSupervisors().catch(() => []),
        adminApi.getProjects().catch(() => [])
      ]);

      setSupervisorsList(Array.isArray(supervisorsResponse) ? supervisorsResponse : []);
      setProjectsList(Array.isArray(projectsResponse) ? projectsResponse : []);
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
    setSelectedSupervisorId("");
    setForm(EMPTY_FORM);
    setLedgerList([]);
    setAllocationAmount("");
    setAllocationProjectId("");
    setAllocationNotes("");
    setNewProjectId("");
    resetMessages();
  }

  function updateField(key) {
    return (event) => {
      const value = event.target.type === "file" ? event.target.files?.[0] || null : event.target.value;
      setForm((current) => ({ ...current, [key]: value }));
    };
  }

  async function selectSupervisor(supervisor) {
    const supervisorId = getSupervisorId(supervisor);
    setSelectedSupervisorId(supervisorId);
    setForm({
      firstname: supervisor.firstname || "",
      lastName: supervisor.lastName || "",
      email: supervisor.email || "",
      phNo: supervisor.phNo || supervisor.phone || "",
      adhaarNo: supervisor.adhaarNo || "",
      panCardNo: supervisor.panCardNo || "",
      salary: String(supervisor.salary || ""),
      password: "",
      image: null
    });
    setAllocationProjectId("");
    setAllocationNotes("");
    setNewProjectId("");
    resetMessages();

    try {
      const statement = await adminApi.getSupervisorStatement(supervisorId);
      const rows = Array.isArray(statement)
        ? statement
        : Array.isArray(statement?.statement)
          ? statement.statement
          : Array.isArray(statement?.data)
            ? statement.data
            : [];
      setLedgerList(rows);
    } catch (error) {
      setLedgerList([]);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    resetMessages();

    const payload = new FormData();
    payload.append("firstname", form.firstname);
    payload.append("lastName", form.lastName);
    payload.append("email", form.email);
    payload.append("phNo", form.phNo);
    payload.append("adhaarNo", form.adhaarNo);
    payload.append("panCardNo", form.panCardNo);

    if (form.salary) {
      payload.append("salary", form.salary);
    }

    if (form.password) {
      payload.append("password", form.password);
    }

    if (form.image) {
      payload.append("image", form.image);
    }

    try {
      if (selectedSupervisorId) {
        await adminApi.updateSupervisor(selectedSupervisorId, payload);
        setSuccessMessage("Supervisor updated successfully.");
      } else {
        await adminApi.createSupervisor(payload);
        setSuccessMessage("Supervisor created successfully.");
        setForm(EMPTY_FORM);
      }

      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to save supervisor.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(supervisorId) {
    if (!confirm("Are you sure you want to delete this supervisor?")) {
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.deleteSupervisor(supervisorId);
      setSuccessMessage("Supervisor deleted successfully.");

      if (selectedSupervisorId === supervisorId) {
        resetForm();
      }

      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete supervisor.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAllocate(event) {
    event.preventDefault();

    if (!selectedSupervisorId || !allocationAmount || !allocationProjectId) {
      setErrorMessage("Select a supervisor, project, and allocation amount.");
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.allocateSupervisorBudget(selectedSupervisorId, {
        amount: Number(allocationAmount),
        projectId: allocationProjectId,
        notes: allocationNotes
      });

      setSuccessMessage("Supervisor budget allocated successfully.");
      setAllocationAmount("");
      setAllocationNotes("");
      await selectSupervisor(
        supervisorsList.find((supervisor) => getSupervisorId(supervisor) === selectedSupervisorId)
      );
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to allocate budget.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleTransfer(event) {
    event.preventDefault();

    if (!selectedSupervisorId || !newProjectId) {
      setErrorMessage("Select a supervisor and target project before transferring.");
      return;
    }

    const currentProject = projectsList.find((project) =>
      (project.supervisors || []).some(
        (supervisor) => getSupervisorId(supervisor) === selectedSupervisorId
      )
    );

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.transferSupervisor(selectedSupervisorId, {
        oldProjectId: currentProject?._id || currentProject?.id || "",
        newProjectId
      });

      setSuccessMessage("Supervisor transferred successfully.");
      setNewProjectId("");
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to transfer supervisor.");
    } finally {
      setSubmitting(false);
    }
  }

  const supervisorColumns = [
    {
      key: "name",
      label: "Supervisor",
      render: (row) => (
        <div className="stack-xs" onClick={() => selectSupervisor(row)} style={{ cursor: "pointer" }}>
          <strong>{getSupervisorName(row)}</strong>
          <span className="table-copy">{row.email}</span>
        </div>
      )
    },
    {
      key: "project",
      label: "Project",
      render: (row) => {
        const project = projectsList.find((item) =>
          (item.supervisors || []).some(
            (supervisor) => getSupervisorId(supervisor) === getSupervisorId(row)
          )
        );

        return project?.name || "Unallocated";
      }
    },
    {
      key: "balance",
      label: "Balance",
      render: (row) => formatCurrency(getSupervisorBalance(row))
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <Badge variant={getStatusTone(row.status || "Active")}>{row.status || "Active"}</Badge>
      )
    },
    {
      key: "actions",
      label: "Action",
      render: (row) => (
        <Button variant="ghost" size="sm" onClick={() => handleDelete(getSupervisorId(row))}>
          Delete
        </Button>
      )
    }
  ];

  const ledgerColumns = [
    {
      key: "date",
      label: "Date",
      render: (row) => (row.createdAt || row.date || "").split("T")[0] || "-"
    },
    {
      key: "type",
      label: "Type",
      render: (row) => <Badge variant={getStatusTone(row.type || "Active")}>{row.type || "Entry"}</Badge>
    },
    {
      key: "description",
      label: "Description",
      render: (row) => row.details || row.description || row.notes || "-"
    },
    {
      key: "amount",
      label: "Amount",
      render: (row) => formatCurrency(row.amount || 0)
    }
  ];

  const totalAllocated = supervisorsList.reduce(
    (sum, supervisor) => sum + getSupervisorAllocated(supervisor),
    0
  );

  const totalBalance = supervisorsList.reduce(
    (sum, supervisor) => sum + getSupervisorBalance(supervisor),
    0
  );

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Field leadership"
        title="Supervisor records, allocations, and transfers"
        description="Supervisor management is now aligned to salary-aware onboarding and project-based allocation payloads from the updated backend."
        action={<Button onClick={resetForm}>Create supervisor</Button>}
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
          label="Supervisors"
          value={supervisorsList.length}
          helper="Live supervisor roster"
          trend="Loaded from admin API"
        />
        <StatCard
          label="Allocated site cash"
          value={totalAllocated}
          helper="Sum of allotted field budgets"
          trend="Project-linked allocations"
          tone="warning"
          format="currency"
        />
        <StatCard
          label="Live balance"
          value={totalBalance}
          helper="Remaining cash across supervisors"
          trend="Statement-aware balance"
          tone="success"
          format="currency"
        />
      </div>

      <div className="split-grid">
        <Surface title="Supervisor roster" subtitle="Select a supervisor to edit, allocate budget, or review statement entries.">
          {loading ? (
            <p className="table-copy">Loading supervisors...</p>
          ) : (
            <DataTable columns={supervisorColumns} rows={supervisorsList} emptyMessage="No supervisors found." />
          )}
        </Surface>

        <Surface title={selectedSupervisorId ? "Update supervisor" : "Create supervisor"} subtitle="The form includes the updated optional salary field from the current backend contract.">
          <form onSubmit={handleSubmit} className="form-grid">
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
            <Field label={selectedSupervisorId ? "Password (optional)" : "Password"} required={!selectedSupervisorId}>
              <input className="input" type="password" value={form.password} onChange={updateField("password")} disabled={submitting} required={!selectedSupervisorId} />
            </Field>
            <Field label="Profile image">
              <input className="input" type="file" accept="image/*" onChange={updateField("image")} disabled={submitting} />
            </Field>

            <div className="button-row field--full">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : selectedSupervisorId ? "Save changes" : "Create supervisor"}
              </Button>
              {selectedSupervisorId ? (
                <Button variant="secondary" type="button" onClick={resetForm} disabled={submitting}>
                  Cancel edit
                </Button>
              ) : null}
            </div>
          </form>
        </Surface>
      </div>

      <div className="split-grid">
        <Surface title="Allocation and transfer desk" subtitle="Allocate budget against a project or move the supervisor to a different project.">
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
            <form onSubmit={handleAllocate} className="stack-sm">
              <p className="sidebar__eyebrow">Allocate budget</p>
              <Field label="Selected supervisor">
                <input
                  className="input"
                  readOnly
                  value={getSupervisorName(
                    supervisorsList.find((supervisor) => getSupervisorId(supervisor) === selectedSupervisorId)
                  ) || "Select a supervisor"}
                  style={{ backgroundColor: "rgba(255, 255, 255, 0.01)" }}
                />
              </Field>
              <Field label="Project" required>
                <select
                  className="select"
                  value={allocationProjectId}
                  onChange={(event) => setAllocationProjectId(event.target.value)}
                  disabled={submitting}
                >
                  <option value="">Select project</option>
                  {projectsList.map((project) => (
                    <option key={project._id || project.id} value={project._id || project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Amount" required>
                <input
                  className="input"
                  type="number"
                  value={allocationAmount}
                  onChange={(event) => setAllocationAmount(event.target.value)}
                  disabled={submitting}
                  required
                />
              </Field>
              <Field label="Notes">
                <textarea
                  className="textarea"
                  rows="3"
                  value={allocationNotes}
                  onChange={(event) => setAllocationNotes(event.target.value)}
                  disabled={submitting}
                />
              </Field>
              <Button type="submit" disabled={submitting}>
                Allocate budget
              </Button>
            </form>

            <form onSubmit={handleTransfer} className="stack-sm">
              <p className="sidebar__eyebrow">Transfer supervisor</p>
              <Field label="Target project" required>
                <select
                  className="select"
                  value={newProjectId}
                  onChange={(event) => setNewProjectId(event.target.value)}
                  disabled={submitting}
                >
                  <option value="">Select target project</option>
                  {projectsList.map((project) => (
                    <option key={project._id || project.id} value={project._id || project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Button type="submit" variant="secondary" disabled={submitting}>
                Transfer supervisor
              </Button>
            </form>
          </div>

          <div style={{ marginTop: "24px" }}>
            <p className="sidebar__eyebrow">Statement</p>
            <DataTable columns={ledgerColumns} rows={ledgerList} emptyMessage="Select a supervisor to load their statement." />
          </div>
        </Surface>

        <Surface title="Selected supervisor summary" subtitle="Quick financial and roster context for the current selection.">
          {selectedSupervisorId ? (
            <div className="summary-list">
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Allocated amount</strong>
                  <span className="table-copy">
                    {formatCurrency(
                      getSupervisorAllocated(
                        supervisorsList.find((supervisor) => getSupervisorId(supervisor) === selectedSupervisorId)
                      )
                    )}
                  </span>
                </div>
                <Badge variant="warning">Allocated</Badge>
              </div>
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Remaining balance</strong>
                  <span className="table-copy">
                    {formatCurrency(
                      getSupervisorBalance(
                        supervisorsList.find((supervisor) => getSupervisorId(supervisor) === selectedSupervisorId)
                      )
                    )}
                  </span>
                </div>
                <Badge variant="success">Balance</Badge>
              </div>
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Statement rows</strong>
                  <span className="table-copy">{ledgerList.length} loaded from supervisor statement API.</span>
                </div>
                <Badge variant="neutral">Ledger</Badge>
              </div>
            </div>
          ) : (
            <p className="table-copy">Select a supervisor to review their balance and statement status.</p>
          )}
        </Surface>
      </div>
    </div>
  );
}
