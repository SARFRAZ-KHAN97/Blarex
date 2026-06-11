"use client";

import { useEffect, useState } from "react";

import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import SectionHeading from "@/components/ui/SectionHeading";
import StatCard from "@/components/ui/StatCard";
import Surface from "@/components/ui/Surface";
import { adminApi } from "@/lib/api";

const SHIFTS = ["Morning", "Evening"];

export default function AttendancePage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // AI mark attendance form
  const [attendanceForm, setAttendanceForm] = useState({
    projectId: "",
    date: "",
    time: "Morning",
    groupPhoto: null
  });

  // Remark form
  const [remarkForm, setRemarkForm] = useState({
    attendanceId: "",
    groupPhoto: null
  });

  // Audit roster (attendance-status) state
  const [auditQuery, setAuditQuery] = useState({
    projectId: "",
    date: "",
    time: "Morning"
  });
  const [auditRoster, setAuditRoster] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditOverrides, setAuditOverrides] = useState({}); // workerId -> bool override

  async function loadProjects() {
    setLoading(true);

    try {
      const response = await adminApi.getProjects().catch(() => []);
      setProjects(Array.isArray(response) ? response : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadProjects();
  }, []);

  function resetMessages() {
    setSuccessMessage("");
    setErrorMessage("");
  }

  function updateAttendanceField(key) {
    return (event) => {
      const value = event.target.type === "file" ? event.target.files?.[0] || null : event.target.value;
      setAttendanceForm((current) => ({ ...current, [key]: value }));
    };
  }

  function updateRemarkField(key) {
    return (event) => {
      const value = event.target.type === "file" ? event.target.files?.[0] || null : event.target.value;
      setRemarkForm((current) => ({ ...current, [key]: value }));
    };
  }

  async function handleMarkAttendance(event) {
    event.preventDefault();
    setSubmitting(true);
    resetMessages();

    const payload = new FormData();
    payload.append("projectId", attendanceForm.projectId);
    payload.append("date", attendanceForm.date);
    payload.append("time", attendanceForm.time);

    if (attendanceForm.groupPhoto) {
      payload.append("groupPhoto", attendanceForm.groupPhoto);
    }

    try {
      await adminApi.markAttendance(payload);
      setSuccessMessage("Attendance batch submitted successfully.");
      setAttendanceForm({
        projectId: "",
        date: "",
        time: "Morning",
        groupPhoto: null
      });
    } catch (error) {
      setErrorMessage(error.message || "Failed to submit attendance batch.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleRemarkAttendance(event) {
    event.preventDefault();
    setSubmitting(true);
    resetMessages();

    const payload = new FormData();
    if (remarkForm.groupPhoto) {
      payload.append("groupPhoto", remarkForm.groupPhoto);
    }

    try {
      await adminApi.remarkAttendance(remarkForm.attendanceId, payload);
      setSuccessMessage("Attendance remark submitted successfully.");
      setRemarkForm({
        attendanceId: "",
        groupPhoto: null
      });
    } catch (error) {
      setErrorMessage(error.message || "Failed to remark attendance.");
    } finally {
      setSubmitting(false);
    }
  }

  // --- Audit roster ---

  async function handleLoadAuditRoster(event) {
    event.preventDefault();
    if (!auditQuery.projectId || !auditQuery.date) {
      setErrorMessage("Select a project and date to load the attendance roster.");
      return;
    }

    setAuditLoading(true);
    resetMessages();

    try {
      const response = await adminApi.getProjectAttendanceStatus(auditQuery.projectId, {
        date: auditQuery.date,
        time: auditQuery.time
      });

      // Normalize: expect array of { workerId, workerName, status (bool or string) }
      const roster = Array.isArray(response)
        ? response
        : Array.isArray(response?.results)
          ? response.results
          : Array.isArray(response?.data)
            ? response.data
            : [];

      setAuditRoster(roster);

      // Seed overrides from current status
      const initialOverrides = {};
      roster.forEach((entry) => {
        const workerId = entry.workerId || entry._id || entry.id;
        initialOverrides[workerId] = entry.status === true || entry.status === "Present";
      });
      setAuditOverrides(initialOverrides);
    } catch (error) {
      setErrorMessage(error.message || "Failed to load attendance roster.");
      setAuditRoster([]);
      setAuditOverrides({});
    } finally {
      setAuditLoading(false);
    }
  }

  function toggleWorkerStatus(workerId) {
    setAuditOverrides((prev) => ({ ...prev, [workerId]: !prev[workerId] }));
  }

  async function handleSubmitManualCorrection(event) {
    event.preventDefault();

    if (!auditQuery.projectId || !auditQuery.date || auditRoster.length === 0) {
      setErrorMessage("Load the attendance roster first before submitting corrections.");
      return;
    }

    setSubmitting(true);
    resetMessages();

    const results = auditRoster.map((entry) => {
      const workerId = entry.workerId || entry._id || entry.id;
      return { workerId, status: auditOverrides[workerId] ?? (entry.status === true || entry.status === "Present") };
    });

    try {
      await adminApi.markManualAttendance({
        projectId: auditQuery.projectId,
        date: auditQuery.date,
        time: auditQuery.time,
        results
      });

      setSuccessMessage("Manual attendance correction submitted successfully.");
      setAuditRoster([]);
      setAuditOverrides({});
      setAuditQuery({ projectId: "", date: "", time: "Morning" });
    } catch (error) {
      setErrorMessage(error.message || "Failed to submit manual attendance correction.");
    } finally {
      setSubmitting(false);
    }
  }

  const presentCount = Object.values(auditOverrides).filter(Boolean).length;
  const absentCount = auditRoster.length - presentCount;

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Verification desk"
        title="AI attendance and manual audit handling"
        description="Upload group photos for AI attendance processing or load the daily roster to manually correct worker statuses."
        action={
          <Button variant="secondary" onClick={loadProjects} disabled={loading}>
            {loading ? "Loading..." : "Refresh"}
          </Button>
        }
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
          label="Projects loaded"
          value={projects.length}
          helper="Projects available for attendance actions"
          trend="Live from project registry"
        />
        <StatCard
          label="Attendance mode"
          value="AI"
          helper="Group photo recognition workflow"
          trend="Morning and Evening"
          tone="warning"
        />
        <StatCard
          label="Manual correction"
          value="Results"
          helper="Worker-level manual overrides"
          trend="True/false payload mapping"
          tone="success"
        />
      </div>

      <div className="split-grid">
        <Surface title="Mark attendance" subtitle="Upload a group photo for AI attendance processing.">
          <form className="form-grid" onSubmit={handleMarkAttendance}>
            <Field label="Project" required>
              <select className="select" value={attendanceForm.projectId} onChange={updateAttendanceField("projectId")} disabled={submitting} required>
                <option value="">Select project</option>
                {projects.map((project) => (
                  <option key={project._id || project.id} value={project._id || project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Date" required>
              <input className="input" type="date" value={attendanceForm.date} onChange={updateAttendanceField("date")} disabled={submitting} required />
            </Field>
            <Field label="Time" required>
              <select className="select" value={attendanceForm.time} onChange={updateAttendanceField("time")} disabled={submitting}>
                {SHIFTS.map((shift) => (
                  <option key={shift} value={shift}>
                    {shift}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Group photo" required className="field--full">
              <input className="input" type="file" accept="image/*" onChange={updateAttendanceField("groupPhoto")} disabled={submitting} required />
            </Field>
            <div className="button-row field--full">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit attendance"}
              </Button>
            </div>
          </form>
        </Surface>

        <Surface title="Remark attendance" subtitle="Re-process an attendance batch with a new group photo.">
          <form className="form-grid" onSubmit={handleRemarkAttendance}>
            <Field label="Attendance record ID" required className="field--full">
              <input className="input" value={remarkForm.attendanceId} onChange={updateRemarkField("attendanceId")} disabled={submitting} required />
            </Field>
            <Field label="Replacement group photo" required className="field--full">
              <input className="input" type="file" accept="image/*" onChange={updateRemarkField("groupPhoto")} disabled={submitting} required />
            </Field>
            <div className="button-row field--full">
              <Button type="submit" variant="secondary" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit remark"}
              </Button>
            </div>
          </form>
        </Surface>
      </div>

      {/* Audit roster + manual correction */}
      <Surface
        title="Attendance audit &amp; manual correction"
        subtitle="Load the worker attendance roster for a project, date, and shift — then toggle statuses and submit corrections."
      >
        <form onSubmit={handleLoadAuditRoster} className="form-grid" style={{ marginBottom: "20px" }}>
          <Field label="Project" required>
            <select
              className="select"
              value={auditQuery.projectId}
              onChange={(e) => setAuditQuery((q) => ({ ...q, projectId: e.target.value }))}
              disabled={auditLoading}
              required
            >
              <option value="">Select project</option>
              {projects.map((project) => (
                <option key={project._id || project.id} value={project._id || project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date" required>
            <input
              className="input"
              type="date"
              value={auditQuery.date}
              onChange={(e) => setAuditQuery((q) => ({ ...q, date: e.target.value }))}
              disabled={auditLoading}
              required
            />
          </Field>
          <Field label="Shift" required>
            <select
              className="select"
              value={auditQuery.time}
              onChange={(e) => setAuditQuery((q) => ({ ...q, time: e.target.value }))}
              disabled={auditLoading}
            >
              {SHIFTS.map((shift) => (
                <option key={shift} value={shift}>
                  {shift}
                </option>
              ))}
            </select>
          </Field>
          <div className="button-row field--full" style={{ alignSelf: "flex-end" }}>
            <Button type="submit" variant="secondary" disabled={auditLoading}>
              {auditLoading ? "Loading roster..." : "Load roster"}
            </Button>
          </div>
        </form>

        {auditRoster.length > 0 && (
          <form onSubmit={handleSubmitManualCorrection}>
            <div
              style={{
                display: "flex",
                gap: "12px",
                marginBottom: "16px",
                padding: "12px 16px",
                borderRadius: "10px",
                backgroundColor: "rgba(255,255,255,0.03)",
                border: "1px solid rgba(255,255,255,0.08)"
              }}
            >
              <span className="table-copy">
                <strong style={{ color: "#f3f3f3" }}>{presentCount}</strong> present
              </span>
              <span className="table-copy">·</span>
              <span className="table-copy">
                <strong style={{ color: "#f3f3f3" }}>{absentCount}</strong> absent
              </span>
              <span className="table-copy">·</span>
              <span className="table-copy">
                <strong style={{ color: "#f3f3f3" }}>{auditRoster.length}</strong> total
              </span>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
                gap: "10px",
                marginBottom: "20px"
              }}
            >
              {auditRoster.map((entry) => {
                const workerId = entry.workerId || entry._id || entry.id;
                const workerName = entry.workerName || entry.name || workerId;
                const isPresent = auditOverrides[workerId] ?? false;

                return (
                  <div
                    key={workerId}
                    onClick={() => toggleWorkerStatus(workerId)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "12px",
                      padding: "12px 14px",
                      borderRadius: "10px",
                      border: `1px solid ${isPresent ? "rgba(80, 200, 120, 0.3)" : "rgba(255, 255, 255, 0.08)"}`,
                      backgroundColor: isPresent ? "rgba(80, 200, 120, 0.05)" : "rgba(255,255,255,0.02)",
                      cursor: "pointer",
                      transition: "all 0.15s ease"
                    }}
                  >
                    <div
                      style={{
                        width: "18px",
                        height: "18px",
                        borderRadius: "4px",
                        border: `2px solid ${isPresent ? "#50c878" : "rgba(255,255,255,0.3)"}`,
                        backgroundColor: isPresent ? "#50c878" : "transparent",
                        flexShrink: 0,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center"
                      }}
                    >
                      {isPresent && (
                        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                          <path d="M1 4L3.5 6.5L9 1" stroke="#000" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    <div className="stack-xs" style={{ gap: "2px" }}>
                      <strong style={{ fontSize: "13px" }}>{workerName}</strong>
                      <span className="table-copy" style={{ fontSize: "11px" }}>{workerId}</span>
                    </div>
                    <Badge
                      variant={isPresent ? "success" : "neutral"}
                      style={{ marginLeft: "auto" }}
                    >
                      {isPresent ? "Present" : "Absent"}
                    </Badge>
                  </div>
                );
              })}
            </div>

            <div className="button-row">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit corrections"}
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setAuditRoster([]);
                  setAuditOverrides({});
                }}
              >
                Clear roster
              </Button>
            </div>
          </form>
        )}

        {auditRoster.length === 0 && !auditLoading && (
          <p className="table-copy">
            Select a project, date, and shift above — then click &quot;Load roster&quot; to view and correct worker attendance.
          </p>
        )}
      </Surface>
    </div>
  );
}
