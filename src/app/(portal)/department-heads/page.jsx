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
  profileImgurl: null,
  panCardImgurl: null,
  adhaarImgurl: null
};

function getDepartmentHeadId(head) {
  return head?._id || head?.id;
}

function getDepartmentHeadName(head) {
  return [head?.firstname || head?.firstName, head?.lastName].filter(Boolean).join(" ") || head?.name;
}

export default function DepartmentHeadsPage() {
  const [heads, setHeads] = useState([]);
  const [selectedHeadId, setSelectedHeadId] = useState("");
  const [statementRows, setStatementRows] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [allocationAmount, setAllocationAmount] = useState("");
  const [allocationNotes, setAllocationNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function loadHeads() {
    setLoading(true);

    try {
      const response = await adminApi.getDepartmentHeads().catch(() => []);
      setHeads(Array.isArray(response) ? response : response?.departmentHeads || response?.data || []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadHeads();
  }, []);

  function resetMessages() {
    setSuccessMessage("");
    setErrorMessage("");
  }

  function resetForm() {
    setSelectedHeadId("");
    setStatementRows([]);
    setAllocationAmount("");
    setAllocationNotes("");
    setForm(EMPTY_FORM);
    resetMessages();
  }

  function updateField(key) {
    return (event) => {
      const value = event.target.type === "file" ? event.target.files?.[0] || null : event.target.value;
      setForm((current) => ({ ...current, [key]: value }));
    };
  }

  async function selectHead(head) {
    const headId = getDepartmentHeadId(head);
    setSelectedHeadId(headId);
    setAllocationAmount("");
    setAllocationNotes("");
    setForm({
      firstname: head.firstname || head.firstName || "",
      lastName: head.lastName || "",
      email: head.email || "",
      phNo: head.phNo || head.phone || "",
      adhaarNo: head.adhaarNo || head.aadhaarNo || "",
      panCardNo: head.panCardNo || "",
      salary: String(head.salary || ""),
      password: "",
      profileImgurl: null,
      panCardImgurl: null,
      adhaarImgurl: null
    });
    resetMessages();

    try {
      const statement = await adminApi.getDepartmentHeadStatement(headId);
      setStatementRows(
        Array.isArray(statement)
          ? statement
          : Array.isArray(statement?.statement)
            ? statement.statement
            : Array.isArray(statement?.data)
              ? statement.data
              : []
      );
    } catch (error) {
      setStatementRows([]);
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

    if (form.profileImgurl) {
      payload.append("profileImgurl", form.profileImgurl);
    }

    if (form.panCardImgurl) {
      payload.append("panCardImgurl", form.panCardImgurl);
    }

    if (form.adhaarImgurl) {
      payload.append("adhaarImgurl", form.adhaarImgurl);
    }

    try {
      if (selectedHeadId) {
        await adminApi.updateDepartmentHead(selectedHeadId, payload);
        setSuccessMessage("Department head updated successfully.");
      } else {
        await adminApi.createDepartmentHead(payload);
        setSuccessMessage("Department head created successfully.");
        setForm(EMPTY_FORM);
      }

      await loadHeads();
    } catch (error) {
      setErrorMessage(error.message || "Failed to save department head.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(headId) {
    if (!confirm("Are you sure you want to delete this department head?")) {
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.deleteDepartmentHead(headId);
      setSuccessMessage("Department head deleted successfully.");

      if (selectedHeadId === headId) {
        resetForm();
      }

      await loadHeads();
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete department head.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAllocate(event) {
    event.preventDefault();

    if (!selectedHeadId || !allocationAmount) {
      setErrorMessage("Select a department head and enter an amount before allocating.");
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.allocateDepartmentHeadBudget(selectedHeadId, {
        amount: Number(allocationAmount),
        notes: allocationNotes
      });
      setSuccessMessage("Department head budget allocated successfully.");
      setAllocationAmount("");
      setAllocationNotes("");
      await selectHead(heads.find((head) => getDepartmentHeadId(head) === selectedHeadId));
      await loadHeads();
    } catch (error) {
      setErrorMessage(error.message || "Failed to allocate department head budget.");
    } finally {
      setSubmitting(false);
    }
  }

  const columns = [
    {
      key: "name",
      label: "Department head",
      render: (row) => (
        <div className="stack-xs" onClick={() => selectHead(row)} style={{ cursor: "pointer" }}>
          <strong>{getDepartmentHeadName(row)}</strong>
          <span className="table-copy">{row.email}</span>
        </div>
      )
    },
    {
      key: "phone",
      label: "Phone",
      render: (row) => row.phNo || row.phone || "-"
    },
    {
      key: "salary",
      label: "Salary",
      render: (row) => formatCurrency(row.salary || 0)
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
        <Button variant="ghost" size="sm" onClick={() => handleDelete(getDepartmentHeadId(row))}>
          Delete
        </Button>
      )
    }
  ];

  const statementColumns = [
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

  const totalAllocated = heads.reduce((sum, head) => sum + (head.allottedAmount || 0), 0);
  const totalRemaining = heads.reduce((sum, head) => sum + (head.remainingAmount || 0), 0);

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Oversight contacts"
        title="Department head onboarding and finance control"
        description="This section now follows the updated admin resources for create, update, delete, allocation, and statement retrieval."
        action={<Button onClick={resetForm}>Create department head</Button>}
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
          label="Department heads"
          value={heads.length}
          helper="Registered department heads"
          trend="Live admin directory"
        />
        <StatCard
          label="Allocated amount"
          value={totalAllocated}
          helper="Total cash allotted by admin"
          trend="Global allocation pool"
          tone="warning"
          format="currency"
        />
        <StatCard
          label="Remaining amount"
          value={totalRemaining}
          helper="Current balance across heads"
          trend="Statement-linked balance"
          tone="success"
          format="currency"
        />
      </div>

      <div className="split-grid">
        <Surface title="Department head directory" subtitle="Select a row to edit details or review statement activity.">
          {loading ? (
            <p className="table-copy">Loading department heads...</p>
          ) : (
            <DataTable columns={columns} rows={heads} emptyMessage="No department heads found." />
          )}
        </Surface>

        <Surface title={selectedHeadId ? "Update department head" : "Create department head"} subtitle="Multipart onboarding aligned to the latest admin file field names.">
          <form className="form-grid" onSubmit={handleSubmit}>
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
            <Field label={selectedHeadId ? "Password (optional)" : "Password"} required={!selectedHeadId}>
              <input className="input" type="password" value={form.password} onChange={updateField("password")} disabled={submitting} required={!selectedHeadId} />
            </Field>
            <Field label="Profile image">
              <input className="input" type="file" accept="image/*" onChange={updateField("profileImgurl")} disabled={submitting} />
            </Field>
            <Field label="PAN image">
              <input className="input" type="file" accept="image/*,application/pdf" onChange={updateField("panCardImgurl")} disabled={submitting} />
            </Field>
            <Field label="Aadhaar image">
              <input className="input" type="file" accept="image/*,application/pdf" onChange={updateField("adhaarImgurl")} disabled={submitting} />
            </Field>

            <div className="button-row field--full">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : selectedHeadId ? "Save changes" : "Create department head"}
              </Button>
              {selectedHeadId ? (
                <Button variant="secondary" type="button" onClick={resetForm} disabled={submitting}>
                  Cancel edit
                </Button>
              ) : null}
            </div>
          </form>
        </Surface>
      </div>

      <div className="split-grid">
        <Surface title="Allocation desk" subtitle="Allocate global budget and review statement entries for the selected department head.">
          <form onSubmit={handleAllocate} className="form-grid" style={{ marginBottom: "20px" }}>
            <Field label="Selected department head">
              <input
                className="input"
                readOnly
                value={getDepartmentHeadName(heads.find((head) => getDepartmentHeadId(head) === selectedHeadId)) || "Select a department head"}
                style={{ backgroundColor: "rgba(255, 255, 255, 0.01)" }}
              />
            </Field>
            <Field label="Allocation amount" required>
              <input
                className="input"
                type="number"
                value={allocationAmount}
                onChange={(event) => setAllocationAmount(event.target.value)}
                disabled={submitting}
                required
              />
            </Field>
            <Field label="Notes" className="field--full">
              <textarea
                className="textarea"
                rows="3"
                value={allocationNotes}
                onChange={(event) => setAllocationNotes(event.target.value)}
                disabled={submitting}
              />
            </Field>
            <div className="button-row field--full">
              <Button type="submit" variant="secondary" disabled={submitting}>
                Allocate budget
              </Button>
            </div>
          </form>

          <DataTable columns={statementColumns} rows={statementRows} emptyMessage="Select a department head to load their statement." />
        </Surface>

        <Surface title="Selected head summary" subtitle="Current finance snapshot for the selected department head.">
          {selectedHeadId ? (
            <div className="summary-list">
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Allotted amount</strong>
                  <span className="table-copy">
                    {formatCurrency(
                      heads.find((head) => getDepartmentHeadId(head) === selectedHeadId)?.allottedAmount || 0
                    )}
                  </span>
                </div>
                <Badge variant="warning">Allocated</Badge>
              </div>
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Remaining amount</strong>
                  <span className="table-copy">
                    {formatCurrency(
                      heads.find((head) => getDepartmentHeadId(head) === selectedHeadId)?.remainingAmount || 0
                    )}
                  </span>
                </div>
                <Badge variant="success">Balance</Badge>
              </div>
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Statement rows</strong>
                  <span className="table-copy">{statementRows.length} loaded from the ledger endpoint.</span>
                </div>
                <Badge variant="neutral">Ledger</Badge>
              </div>
            </div>
          ) : (
            <p className="table-copy">Select a department head to review their balance and statement data.</p>
          )}
        </Surface>
      </div>
    </div>
  );
}
