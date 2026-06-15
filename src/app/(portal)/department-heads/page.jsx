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
  return [head?.firstname || head?.firstName, head?.lastName].filter(Boolean).join(" ") || head?.name || "-";
}

function normalizeHeads(response) {
  return Array.isArray(response) ? response : response?.departmentHeads || response?.data || [];
}

export default function DepartmentHeadsPage() {
  const [heads, setHeads] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  async function loadHeads() {
    setLoading(true);
    try {
      const response = await adminApi.getDepartmentHeads().catch(() => []);
      setHeads(normalizeHeads(response));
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

  function resetCreateForm() {
    setForm(EMPTY_FORM);
    resetMessages();
  }

  function updateField(key) {
    return (event) => {
      const value = event.target.type === "file" ? event.target.files?.[0] || null : event.target.value;
      setForm((current) => ({ ...current, [key]: value }));
    };
  }

  function buildPayload() {
    const payload = new FormData();
    payload.append("firstname", form.firstname);
    payload.append("lastName", form.lastName);
    payload.append("email", form.email);
    payload.append("phNo", form.phNo);
    payload.append("adhaarNo", form.adhaarNo);
    payload.append("panCardNo", form.panCardNo);

    if (form.salary) payload.append("salary", form.salary);
    if (form.password) payload.append("password", form.password);
    if (form.profileImgurl) payload.append("profileImgurl", form.profileImgurl);
    if (form.panCardImgurl) payload.append("panCardImgurl", form.panCardImgurl);
    if (form.adhaarImgurl) payload.append("adhaarImgurl", form.adhaarImgurl);

    return payload;
  }

  async function handleCreate(event) {
    event.preventDefault();
    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.createDepartmentHead(buildPayload());
      setSuccessMessage("Department head created successfully.");
      setForm(EMPTY_FORM);
      setShowCreateModal(false);
      await loadHeads();
    } catch (error) {
      setErrorMessage(error.message || "Failed to create department head.");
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
      await loadHeads();
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete department head.");
    } finally {
      setSubmitting(false);
    }
  }

  const columns = [
    {
      key: "name",
      label: "Department head",
      render: (row) => (
        <div className="stack-xs">
          <strong>{getDepartmentHeadName(row)}</strong>
          <span className="table-copy">{row.email || "-"}</span>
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
      key: "balance",
      label: "Balance",
      render: (row) => formatCurrency(row.remainingAmount || 0)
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
      render: (row) => {
        const headId = getDepartmentHeadId(row);
        return (
          <div className="button-row">
            <Button href={`/department-heads/${headId}`} variant="secondary" size="sm">
              View Details
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDelete(headId)}
              disabled={submitting}
              style={{ color: "#ef4444" }}
            >
              Delete
            </Button>
          </div>
        );
      }
    }
  ];

  const totalAllocated = heads.reduce((sum, head) => sum + (head.allottedAmount || 0), 0);
  const totalRemaining = heads.reduce((sum, head) => sum + (head.remainingAmount || 0), 0);

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Oversight contacts"
        title="Department Head Management"
        action={
          <Button
            onClick={() => {
              resetCreateForm();
              setShowCreateModal(true);
            }}
          >
            Create department head
          </Button>
        }
      />

      {(successMessage || errorMessage) ? (
        <div className="app-notice">{successMessage || errorMessage}</div>
      ) : null}

      <div className="metric-grid metric-grid--three">
        <StatCard label="Department heads" value={heads.length} />
        <StatCard label="Allocated amount" value={totalAllocated} tone="warning" format="currency" />
        <StatCard label="Remaining amount" value={totalRemaining} tone="success" format="currency" />
      </div>

      <Surface title="Department head directory">
        {loading ? (
          <p className="table-copy">Loading department heads...</p>
        ) : (
          <DataTable columns={columns} rows={heads} emptyMessage="No department heads found." />
        )}
      </Surface>

      {showCreateModal ? (
        <div
          className="app-modal"
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setShowCreateModal(false);
            }
          }}
        >
          <div className="app-modal__panel">
            <div className="app-modal__header">
              <div>
                <p className="app-modal__eyebrow">Oversight contacts</p>
                <h2 className="app-modal__title">Create department head</h2>
              </div>
              <button
                type="button"
                className="app-modal__close"
                onClick={() => setShowCreateModal(false)}
                aria-label="Close create department head"
              >
                x
              </button>
            </div>

            <form className="form-grid" onSubmit={handleCreate}>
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
              <Field label="Password" required>
                <input className="input" type="password" value={form.password} onChange={updateField("password")} disabled={submitting} required />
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
                  {submitting ? "Creating..." : "Create department head"}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)} disabled={submitting}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </div>
  );
}
