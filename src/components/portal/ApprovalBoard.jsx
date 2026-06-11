"use client";

import { useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { formatCurrency } from "@/lib/utils";

const labels = {
  material: "Material Requests",
  enrollment: "Worker Enrollment",
  removal: "Worker Removal",
  edit: "Worker Edits",
  kharcha: "Kharcha Advances"
};

function getUrgencyTone(urgency = "") {
  if (urgency === "High") return "critical";
  if (urgency === "Medium") return "warning";
  return "neutral";
}

function renderSafe(val, fallback = "") {
  if (!val) return fallback;
  if (typeof val === "object") {
    return val.name || val.title || val.id || val._id || fallback;
  }
  return String(val);
}

function getRequesterName(val) {
  if (!val) return "Supervisor";
  if (typeof val === "object") {
    if (val.name) return val.name;
    const first = val.firstname || val.firstName || "";
    const last = val.lastname || val.lastName || "";
    const full = [first, last].filter(Boolean).join(" ");
    if (full) return full;
    if (val.email) return val.email;
    return val.id || val._id || "Supervisor";
  }
  return String(val);
}

function getProjectName(val) {
  if (!val) return "Site";
  if (typeof val === "object") {
    return val.name || val.title || val.id || val._id || "Site";
  }
  return String(val);
}

function ApprovalCard({ item, bucketKey, onApprove, onReject, onDelete }) {
  const [notes, setNotes] = useState("");
  const [wage, setWage] = useState(item.dailyWage || "");
  const [processing, setProcessing] = useState(false);

  const itemId = item._id || item.id;

  const handleApprove = async () => {
    setProcessing(true);
    const payload = { status: "Approved" };
    if (notes) payload.notes = notes;
    if (bucketKey === "enrollment" && wage) payload.dailyWage = Number(wage);
    await onApprove(bucketKey, itemId, payload);
    setProcessing(false);
  };

  const handleReject = async () => {
    setProcessing(true);
    const payload = { status: "Rejected" };
    if (notes) payload.notes = notes;
    await onReject(bucketKey, itemId, payload);
    setProcessing(false);
  };

  return (
    <article className="approval-card">
      <div className="approval-card__meta">
        <Badge variant={getUrgencyTone(item.urgency || item.priority)}>
          {item.urgency || item.priority || "Normal"} priority
        </Badge>
        <span className="quiet-code">{itemId}</span>
      </div>
      <div className="stack-xs">
        <h3 className="approval-card__title">
          {renderSafe(item.title || item.description || item.type, "Approval Request")}
        </h3>
        <p className="approval-card__copy">
          Requested by <strong>{getRequesterName(item.requester || item.supervisorName)}</strong> for{" "}
          <strong>{getProjectName(item.project || item.projectName)}</strong>.
        </p>
        {item.notes && <p className="approval-card__copy">{renderSafe(item.notes)}</p>}
        {item.amount ? (
          <p className="approval-card__copy">
            Requested amount: <strong>{formatCurrency(item.amount)}</strong>
          </p>
        ) : null}
        {bucketKey === "enrollment" && (
          <div style={{ marginTop: "8px" }}>
            <label style={{ fontSize: "0.82rem", color: "var(--text-soft)", display: "block", marginBottom: "6px" }}>
              Daily Wage (Rs) on Approval
            </label>
            <input
              className="input"
              type="number"
              placeholder="Enter proposed wage"
              value={wage}
              onChange={(e) => setWage(e.target.value)}
              disabled={processing}
              style={{ height: "36px", padding: "0 10px" }}
            />
          </div>
        )}
        <div style={{ marginTop: "8px" }}>
          <label style={{ fontSize: "0.82rem", color: "var(--text-soft)", display: "block", marginBottom: "6px" }}>
            Notes (optional)
          </label>
          <input
            className="input"
            type="text"
            placeholder="Add review notes..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            disabled={processing}
            style={{ height: "36px", padding: "0 10px" }}
          />
        </div>
      </div>
      <div className="approval-card__actions">
        <Button variant="primary" size="sm" onClick={handleApprove} disabled={processing}>
          {processing ? "..." : "Approve"}
        </Button>
        <Button variant="secondary" size="sm" onClick={handleReject} disabled={processing}>
          {processing ? "..." : "Reject"}
        </Button>
        {bucketKey === "material" && onDelete && (
          <Button
            variant="secondary"
            size="sm"
            onClick={async () => {
              setProcessing(true);
              await onDelete(bucketKey, itemId);
              setProcessing(false);
            }}
            disabled={processing}
            style={{ color: "#ef4444" }}
          >
            {processing ? "..." : "Delete"}
          </Button>
        )}
      </div>
    </article>
  );
}

export default function ApprovalBoard({ buckets, onApprove, onReject, onDelete }) {
  const keys = Object.keys(buckets);
  const [activeKey, setActiveKey] = useState(keys[0] || "material");
  const activeItems = buckets[activeKey] || [];

  return (
    <div className="stack-md">
      <div className="tab-row">
        {keys.map((key) => (
          <button
            key={key}
            type="button"
            className={`tab-button ${activeKey === key ? "tab-button--active" : ""}`}
            onClick={() => setActiveKey(key)}
          >
            <span>{labels[key] || key}</span>
            <span className="tab-button__count">{buckets[key].length}</span>
          </button>
        ))}
      </div>

      {activeItems.length === 0 ? (
        <p className="table-copy" style={{ padding: "20px 0", textAlign: "center" }}>
          No pending {labels[activeKey] || activeKey} requests.
        </p>
      ) : (
        <div className="card-grid">
          {activeItems.map((item) => (
            <ApprovalCard
              key={item._id || item.id}
              item={item}
              bucketKey={activeKey}
              onApprove={onApprove}
              onReject={onReject}
              onDelete={onDelete}
            />
          ))}
        </div>
      )}
    </div>
  );
}
