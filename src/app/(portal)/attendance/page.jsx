"use client";

import { useEffect, useState } from "react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import SectionHeading from "@/components/ui/SectionHeading";
import StatCard from "@/components/ui/StatCard";
import Surface from "@/components/ui/Surface";
import { adminApi } from "@/lib/api";

const SHIFTS = ["Morning", "Evening"];

function getProjectId(project) {
  return project?._id || project?.id;
}

function getWorkerId(entry) {
  return entry?.workerId || entry?._id || entry?.id;
}

function getWorkerName(entry) {
  return (
    entry?.workerName ||
    entry?.name ||
    [entry?.fname, entry?.lname || entry?.lastName].filter(Boolean).join(" ").trim() ||
    getWorkerId(entry) ||
    "-"
  );
}

function isPresentStatus(status) {
  return status === true || String(status).toLowerCase() === "present";
}

function normalizeRoster(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.workers)) return response.workers;
  if (Array.isArray(response?.results)) return response.results;
  if (Array.isArray(response?.data)) return response.data;
  return [];
}

export default function AttendancePage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [auditQuery, setAuditQuery] = useState({
    projectId: "",
    date: "",
    time: "Morning"
  });
  const [auditRoster, setAuditRoster] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditOverrides, setAuditOverrides] = useState({});
  const [savedAuditOverrides, setSavedAuditOverrides] = useState({});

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
      const roster = normalizeRoster(response);
      const initialOverrides = {};

      roster.forEach((entry) => {
        const workerId = getWorkerId(entry);
        if (workerId) {
          initialOverrides[workerId] = isPresentStatus(entry.status);
        }
      });

      setAuditRoster(roster);
      setAuditOverrides(initialOverrides);
      setSavedAuditOverrides(initialOverrides);
    } catch (error) {
      setErrorMessage(error.message || "Failed to load attendance roster.");
      setAuditRoster([]);
      setAuditOverrides({});
      setSavedAuditOverrides({});
    } finally {
      setAuditLoading(false);
    }
  }

  function toggleWorkerStatus(workerId) {
    setAuditOverrides((current) => ({ ...current, [workerId]: !current[workerId] }));
  }

  function handleCancelAuditEdit() {
    setAuditOverrides(savedAuditOverrides);
    resetMessages();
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
      const workerId = getWorkerId(entry);
      return {
        workerId,
        status: auditOverrides[workerId] ?? isPresentStatus(entry.status)
      };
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
      setSavedAuditOverrides({});
      setAuditQuery({ projectId: "", date: "", time: "Morning" });
    } catch (error) {
      setErrorMessage(error.message || "Failed to submit manual attendance correction.");
    } finally {
      setSubmitting(false);
    }
  }

  const presentCount = Object.values(auditOverrides).filter(Boolean).length;
  const absentCount = auditRoster.length - presentCount;
  const hasChanges = JSON.stringify(auditOverrides) !== JSON.stringify(savedAuditOverrides);

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Verification desk"
        title="Attendance Management"
        action={
          <Button variant="secondary" onClick={loadProjects} disabled={loading}>
            {loading ? "Loading..." : "Refresh"}
          </Button>
        }
      />

      {(successMessage || errorMessage) ? (
        <div className="app-notice">{successMessage || errorMessage}</div>
      ) : null}

      <div className="metric-grid metric-grid--three">
        <StatCard label="Projects loaded" value={projects.length} />
        <StatCard label="Present" value={presentCount} tone="success" />
        <StatCard label="Absent" value={absentCount} tone="warning" />
      </div>

      <Surface title="Attendance audit & manual correction">
        <form onSubmit={handleLoadAuditRoster} className="form-grid" style={{ marginBottom: "20px" }}>
          <Field label="Project" required>
            <select
              className="select"
              value={auditQuery.projectId}
              onChange={(event) => setAuditQuery((current) => ({ ...current, projectId: event.target.value }))}
              disabled={auditLoading}
              required
            >
              <option value="">Select project</option>
              {projects.map((project) => (
                <option key={getProjectId(project)} value={getProjectId(project)}>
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
              onChange={(event) => setAuditQuery((current) => ({ ...current, date: event.target.value }))}
              disabled={auditLoading}
              required
            />
          </Field>
          <Field label="Shift" required>
            <select
              className="select"
              value={auditQuery.time}
              onChange={(event) => setAuditQuery((current) => ({ ...current, time: event.target.value }))}
              disabled={auditLoading}
            >
              {SHIFTS.map((shift) => (
                <option key={shift} value={shift}>
                  {shift}
                </option>
              ))}
            </select>
          </Field>
          <div className="button-row field--full">
            <Button type="submit" variant="secondary" disabled={auditLoading}>
              {auditLoading ? "Loading roster..." : "Load roster"}
            </Button>
          </div>
        </form>

        {auditRoster.length > 0 ? (
          <form onSubmit={handleSubmitManualCorrection}>
            <div className="attendance-summary">
              <div className="attendance-summary__item">
                <span className="attendance-summary__value">{presentCount}</span>
                <span className="attendance-summary__label">Present</span>
              </div>
              <div className="attendance-summary__item">
                <span className="attendance-summary__value">{absentCount}</span>
                <span className="attendance-summary__label">Absent</span>
              </div>
              <div className="attendance-summary__item">
                <span className="attendance-summary__value">{auditRoster.length}</span>
                <span className="attendance-summary__label">Total</span>
              </div>
            </div>

            <div className="attendance-roster-list">
              {auditRoster.map((entry) => {
                const workerId = getWorkerId(entry);
                const isPresent = auditOverrides[workerId] ?? false;

                return (
                  <div
                    key={workerId}
                    className={[
                      "attendance-worker",
                      isPresent ? "attendance-worker--present" : "",
                      "attendance-worker--editable"
                    ].filter(Boolean).join(" ")}
                  >
                    <span className="attendance-worker__body">
                      <strong>{getWorkerName(entry)}</strong>
                      <span>{entry.phNo || "-"}</span>
                    </span>
                    <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                      <span className={isPresent ? "attendance-status attendance-status--present" : "attendance-status attendance-status--absent"}>
                        {isPresent ? "Present" : "Absent"}
                      </span>
                      <button
                        type="button"
                        className="attendance-toggle"
                        onClick={() => toggleWorkerStatus(workerId)}
                        title={isPresent ? "Mark absent" : "Mark present"}
                      >
                        <span className={`attendance-toggle__track ${isPresent ? "attendance-toggle__track--on" : ""}`}>
                          <span className="attendance-toggle__thumb" />
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="button-row">
              {hasChanges && (
                <>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Submitting..." : "Submit corrections"}
                  </Button>
                  <Button type="button" variant="secondary" onClick={handleCancelAuditEdit} disabled={submitting}>
                    Cancel edit
                  </Button>
                </>
              )}
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setAuditRoster([]);
                  setAuditOverrides({});
                  setSavedAuditOverrides({});
                }}
              >
                Clear roster
              </Button>
            </div>
          </form>
        ) : (
          <p className="table-copy">Select a project, date, and shift, then load the roster.</p>
        )}
      </Surface>
    </div>
  );
}
