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
  const [attendanceForm, setAttendanceForm] = useState({
    projectId: "",
    date: "",
    time: "Morning",
    groupPhoto: null
  });
  const [remarkForm, setRemarkForm] = useState({
    attendanceId: "",
    groupPhoto: null
  });
  const [auditQuery, setAuditQuery] = useState({
    projectId: "",
    date: "",
    time: "Morning"
  });
  const [auditRoster, setAuditRoster] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditOverrides, setAuditOverrides] = useState({});
  const [savedAuditOverrides, setSavedAuditOverrides] = useState({});
  const [isAuditEditing, setIsAuditEditing] = useState(false);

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
      setIsAuditEditing(false);
    } catch (error) {
      setErrorMessage(error.message || "Failed to load attendance roster.");
      setAuditRoster([]);
      setAuditOverrides({});
      setSavedAuditOverrides({});
      setIsAuditEditing(false);
    } finally {
      setAuditLoading(false);
    }
  }

  function toggleWorkerStatus(workerId) {
    if (!isAuditEditing) return;
    setAuditOverrides((current) => ({ ...current, [workerId]: !current[workerId] }));
  }

  function handleCancelAuditEdit() {
    setAuditOverrides(savedAuditOverrides);
    setIsAuditEditing(false);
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
      setIsAuditEditing(false);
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

            <div className="attendance-roster-toolbar">
              {isAuditEditing ? (
                <Badge variant="warning">Editing enabled</Badge>
              ) : (
                <Badge variant="neutral">Review mode</Badge>
              )}
              <Button
                type="button"
                variant={isAuditEditing ? "secondary" : "primary"}
                onClick={() => setIsAuditEditing(true)}
                disabled={isAuditEditing}
              >
                Edit roster
              </Button>
            </div>

            <div className="attendance-roster-list">
              {auditRoster.map((entry) => {
                const workerId = getWorkerId(entry);
                const isPresent = auditOverrides[workerId] ?? false;

                return (
                  <button
                    type="button"
                    key={workerId}
                    className={[
                      "attendance-worker",
                      isPresent ? "attendance-worker--present" : "",
                      isAuditEditing ? "attendance-worker--editable" : ""
                    ].filter(Boolean).join(" ")}
                    onClick={() => toggleWorkerStatus(workerId)}
                    disabled={!isAuditEditing}
                  >
                    {isAuditEditing ? (
                      <span className="attendance-worker__check" aria-hidden="true">
                        {isPresent ? (
                          <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                            <path d="M1 4L3.5 6.5L9 1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        ) : null}
                      </span>
                    ) : null}
                    <span className="attendance-worker__body">
                      <strong>{getWorkerName(entry)}</strong>
                      <span>{workerId}</span>
                    </span>
                    <span className={isPresent ? "attendance-status attendance-status--present" : "attendance-status attendance-status--absent"}>
                      {isPresent ? "Present" : "Absent"}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="button-row">
              {isAuditEditing ? (
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Submitting..." : "Submit corrections"}
                </Button>
              ) : null}
              {isAuditEditing ? (
                <Button type="button" variant="secondary" onClick={handleCancelAuditEdit} disabled={submitting}>
                  Cancel edit
                </Button>
              ) : null}
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setAuditRoster([]);
                  setAuditOverrides({});
                  setSavedAuditOverrides({});
                  setIsAuditEditing(false);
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

      <div className="split-grid">
        <Surface title="Mark attendance">
          <form className="form-grid" onSubmit={handleMarkAttendance}>
            <Field label="Project" required>
              <select className="select" value={attendanceForm.projectId} onChange={updateAttendanceField("projectId")} disabled={submitting} required>
                <option value="">Select project</option>
                {projects.map((project) => (
                  <option key={getProjectId(project)} value={getProjectId(project)}>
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

        <Surface title="Remark attendance">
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
    </div>
  );
}
