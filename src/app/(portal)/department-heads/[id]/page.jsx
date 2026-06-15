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

function getDepartmentHeadName(head) {
  return [head?.firstname || head?.firstName, head?.lastName].filter(Boolean).join(" ") || head?.name || "Department head";
}

function normalizeHead(response, departmentHeadId) {
  if (!response) return null;
  if (response._id || response.id) return response;
  if (response.departmentHead) return response.departmentHead;
  if (response.data && !Array.isArray(response.data)) return response.data;
  if (Array.isArray(response)) {
    return response.find((head) => (head._id || head.id) === departmentHeadId) || null;
  }
  return null;
}

function normalizeRows(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.statement)) return response.statement;
  if (Array.isArray(response?.data)) return response.data;
  return [];
}

export default function DepartmentHeadDetailPage({ params }) {
  const departmentHeadId = params.id;
  const router = useRouter();
  const [head, setHead] = useState(null);
  const [statementRows, setStatementRows] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [allocationAmount, setAllocationAmount] = useState("");
  const [allocationNotes, setAllocationNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  async function loadDetail() {
    setLoading(true);
    try {
      const [detailResponse, statementResponse] = await Promise.all([
        adminApi.getDepartmentHead(departmentHeadId).catch(async () => {
          const heads = await adminApi.getDepartmentHeads().catch(() => []);
          return heads;
        }),
        adminApi.getDepartmentHeadStatement(departmentHeadId).catch(() => [])
      ]);

      const nextHead = normalizeHead(detailResponse, departmentHeadId);
      setHead(nextHead);
      setStatementRows(normalizeRows(statementResponse));

      if (nextHead) {
        setForm({
          firstname: nextHead.firstname || nextHead.firstName || "",
          lastName: nextHead.lastName || "",
          email: nextHead.email || "",
          phNo: nextHead.phNo || nextHead.phone || "",
          adhaarNo: nextHead.adhaarNo || nextHead.aadhaarNo || "",
          panCardNo: nextHead.panCardNo || "",
          salary: String(nextHead.salary || ""),
          password: "",
          profileImgurl: null,
          panCardImgurl: null,
          adhaarImgurl: null
        });
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetail();
  }, [departmentHeadId]);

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

  async function handleUpdate(event) {
    event.preventDefault();
    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.updateDepartmentHead(departmentHeadId, buildPayload());
      setSuccessMessage("Department head updated successfully.");
      await loadDetail();
    } catch (error) {
      setErrorMessage(error.message || "Failed to update department head.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAllocate(event) {
    event.preventDefault();

    if (!allocationAmount) {
      setErrorMessage("Enter an amount before allocating.");
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.allocateDepartmentHeadBudget(departmentHeadId, {
        amount: Number(allocationAmount),
        notes: allocationNotes
      });
      setSuccessMessage("Department head budget allocated successfully.");
      setAllocationAmount("");
      setAllocationNotes("");
      await loadDetail();
    } catch (error) {
      setErrorMessage(error.message || "Failed to allocate department head budget.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!confirm("Are you sure you want to delete this department head?")) {
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.deleteDepartmentHead(departmentHeadId);
      router.push("/department-heads");
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete department head.");
      setSubmitting(false);
    }
  }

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

  const pageTitle = loading ? "Department Head Details" : getDepartmentHeadName(head);

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Department head"
        title={pageTitle}
        action={
          <div className="button-row">
            <Button href="/department-heads" variant="secondary">
              Back
            </Button>
            <Button variant="ghost" onClick={handleDelete} disabled={submitting} style={{ color: "#ef4444" }}>
              Delete
            </Button>
          </div>
        }
      />

      {(successMessage || errorMessage) ? (
        <div className="app-notice">{successMessage || errorMessage}</div>
      ) : null}

      <div className="metric-grid metric-grid--three">
        <StatCard label="Salary" value={head?.salary || 0} format="currency" />
        <StatCard label="Allocated amount" value={head?.allottedAmount || 0} tone="warning" format="currency" />
        <StatCard label="Remaining amount" value={head?.remainingAmount || 0} tone="success" format="currency" />
      </div>

      <div className="split-grid">
        <Surface title="Profile overview">
          {loading ? (
            <p className="table-copy">Loading department head...</p>
          ) : (
            <div className="summary-list">
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Email</strong>
                  <span className="table-copy">{head?.email || "-"}</span>
                </div>
                <Badge variant="neutral">Contact</Badge>
              </div>
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Phone</strong>
                  <span className="table-copy">{head?.phNo || head?.phone || "-"}</span>
                </div>
                <Badge variant="neutral">Mobile</Badge>
              </div>
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Aadhaar</strong>
                  <span className="table-copy">{head?.adhaarNo || head?.aadhaarNo || "-"}</span>
                </div>
                <Badge variant="neutral">ID</Badge>
              </div>
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>PAN</strong>
                  <span className="table-copy">{head?.panCardNo || "-"}</span>
                </div>
                <Badge variant="neutral">Tax</Badge>
              </div>
            </div>
          )}
        </Surface>

        <Surface title="Allocate budget">
          <form onSubmit={handleAllocate} className="form-grid">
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
              <Button type="submit" disabled={submitting}>
                {submitting ? "Allocating..." : "Allocate budget"}
              </Button>
            </div>
          </form>
        </Surface>
      </div>

      <Surface title="Edit department head">
        <form className="form-grid" onSubmit={handleUpdate}>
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
          <Field label="Password (optional)">
            <input className="input" type="password" value={form.password} onChange={updateField("password")} disabled={submitting} />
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
              {submitting ? "Saving..." : "Save changes"}
            </Button>
          </div>
        </form>
      </Surface>

      <Surface title="Statement">
        <DataTable columns={statementColumns} rows={statementRows} emptyMessage="No statement entries found." />
      </Surface>
    </div>
  );
}
