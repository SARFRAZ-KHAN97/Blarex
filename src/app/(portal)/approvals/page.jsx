"use client";

import { useCallback, useEffect, useState } from "react";

import ApprovalBoard from "@/components/portal/ApprovalBoard";
import Button from "@/components/ui/Button";
import SectionHeading from "@/components/ui/SectionHeading";
import Surface from "@/components/ui/Surface";
import { adminApi } from "@/lib/api";

const EMPTY_BUCKETS = {
  material: [],
  enrollment: [],
  removal: [],
  edit: [],
  kharcha: []
};

export default function ApprovalsPage() {
  const [buckets, setBuckets] = useState(EMPTY_BUCKETS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [material, enrollment, removal, edit, kharcha] = await Promise.allSettled([
        adminApi.getMaterialRequests(),
        adminApi.getWorkerEnrollmentRequests(),
        adminApi.getWorkerRemovalRequests(),
        adminApi.getWorkerEditRequests(),
        adminApi.getKharchaRequests()
      ]);

      const extract = (result, fallback = []) => {
        if (result.status === "fulfilled") {
          const data = result.value;
          if (Array.isArray(data)) return data;
          if (Array.isArray(data?.requests)) return data.requests;
          if (Array.isArray(data?.data)) return data.data;
        }
        return fallback;
      };

      setBuckets({
        material: extract(material),
        enrollment: extract(enrollment),
        removal: extract(removal),
        edit: extract(edit),
        kharcha: extract(kharcha)
      });
    } catch (err) {
      setError("Failed to load approval queues. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleApprove = useCallback(async (bucketKey, itemId, payload) => {
    try {
      const reviewers = {
        material: adminApi.reviewMaterialRequest,
        enrollment: adminApi.reviewWorkerEnrollmentRequest,
        removal: adminApi.reviewWorkerRemovalRequest,
        edit: adminApi.reviewWorkerEditRequest,
        kharcha: adminApi.reviewKharchaRequest
      };
      await reviewers[bucketKey](itemId, payload);
      // Remove from local state after approval
      setBuckets((prev) => ({
        ...prev,
        [bucketKey]: prev[bucketKey].filter((i) => (i._id || i.id) !== itemId)
      }));
    } catch (err) {
      alert(`Approval failed: ${err.message}`);
    }
  }, []);

  const handleReject = useCallback(async (bucketKey, itemId, payload) => {
    try {
      const reviewers = {
        material: adminApi.reviewMaterialRequest,
        enrollment: adminApi.reviewWorkerEnrollmentRequest,
        removal: adminApi.reviewWorkerRemovalRequest,
        edit: adminApi.reviewWorkerEditRequest,
        kharcha: adminApi.reviewKharchaRequest
      };
      await reviewers[bucketKey](itemId, payload);
      setBuckets((prev) => ({
        ...prev,
        [bucketKey]: prev[bucketKey].filter((i) => (i._id || i.id) !== itemId)
      }));
    } catch (err) {
      alert(`Rejection failed: ${err.message}`);
    }
  }, []);

  const handleDelete = useCallback(async (bucketKey, itemId) => {
    if (bucketKey !== "material") return;
    if (!confirm("Are you sure you want to delete this material request?")) return;
    try {
      await adminApi.deleteMaterialRequest(itemId);
      setBuckets((prev) => ({
        ...prev,
        [bucketKey]: prev[bucketKey].filter((i) => (i._id || i.id) !== itemId)
      }));
    } catch (err) {
      alert(`Deletion failed: ${err.message}`);
    }
  }, []);

  const totalPending = Object.values(buckets).reduce((s, arr) => s + arr.length, 0);

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Approval queues"
        title="Review inbox for supervisor-originated requests"
        description="All five approval buckets live together here so the admin team can process them from one action center."
        action={
          <Button variant="secondary" onClick={fetchAll} disabled={loading}>
            {loading ? "Loading..." : "Refresh"}
          </Button>
        }
      />

      {error && (
        <p style={{ color: "var(--color-critical)", fontSize: "0.875rem" }}>{error}</p>
      )}

      <Surface
        title={`Pending approvals${totalPending > 0 ? ` — ${totalPending} item${totalPending !== 1 ? "s" : ""}` : ""}`}
        subtitle="Tabbed queue for material, worker, and kharcha decisions."
      >
        {loading ? (
          <p className="table-copy" style={{ padding: "20px 0" }}>Loading approval queues…</p>
        ) : (
          <ApprovalBoard
            buckets={buckets}
            onApprove={handleApprove}
            onReject={handleReject}
            onDelete={handleDelete}
          />
        )}
      </Surface>

      <Surface
        title="Admin review checklist"
        subtitle="A short ruleset to keep reviews consistent across the portal."
      >
        <ol className="list-plain">
          <li>Validate project context and current site inventory before approving materials.</li>
          <li>Confirm wage, identity, and face-reference details before approving enrollment.</li>
          <li>Use notes fields consistently on rejected material and kharcha requests.</li>
          <li>Review edit and removal requests against existing worker project assignments.</li>
        </ol>
      </Surface>
    </div>
  );
}
