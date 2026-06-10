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
  if (urgency === "High") {
    return "critical";
  }

  if (urgency === "Medium") {
    return "warning";
  }

  return "neutral";
}

export default function ApprovalBoard({ buckets }) {
  const keys = Object.keys(buckets);
  const [activeKey, setActiveKey] = useState(keys[0]);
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
            <span>{labels[key]}</span>
            <span className="tab-button__count">{buckets[key].length}</span>
          </button>
        ))}
      </div>

      <div className="card-grid">
        {activeItems.map((item) => (
          <article key={item.id} className="approval-card">
            <div className="approval-card__meta">
              <Badge variant={getUrgencyTone(item.urgency)}>{item.urgency} priority</Badge>
              <span className="quiet-code">{item.id}</span>
            </div>
            <div className="stack-xs">
              <h3 className="approval-card__title">{item.title}</h3>
              <p className="approval-card__copy">
                Requested by <strong>{item.requester}</strong> for{" "}
                <strong>{item.project}</strong>.
              </p>
              <p className="approval-card__copy">{item.notes}</p>
              {item.amount ? (
                <p className="approval-card__copy">
                  Requested amount: <strong>{formatCurrency(item.amount)}</strong>
                </p>
              ) : null}
              {item.dailyWage ? (
                <p className="approval-card__copy">
                  Proposed wage: <strong>{formatCurrency(item.dailyWage)}</strong>
                </p>
              ) : null}
            </div>
            <div className="approval-card__actions">
              <Button variant="primary" size="sm">
                Approve
              </Button>
              <Button variant="secondary" size="sm">
                Reject
              </Button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
