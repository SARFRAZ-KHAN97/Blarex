"use client";

import { useEffect, useState } from "react";

import Button from "@/components/ui/Button";
import Field from "@/components/ui/Field";
import SectionHeading from "@/components/ui/SectionHeading";
import StatCard from "@/components/ui/StatCard";
import Surface from "@/components/ui/Surface";
import { adminApi } from "@/lib/api";

const SHIFTS = ["Morning", "Evening"];

function splitIds(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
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
  const [manualForm, setManualForm] = useState({
    projectId: "",
    date: "",
    time: "Morning",
    presentIds: "",
    absentIds: ""
  });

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

  function updateManualField(key) {
    return (event) => {
      setManualForm((current) => ({ ...current, [key]: event.target.value }));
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

  async function handleManualAttendance(event) {
    event.preventDefault();
    setSubmitting(true);
    resetMessages();

    const presentIds = splitIds(manualForm.presentIds);
    const absentIds = splitIds(manualForm.absentIds);
    const results = [
      ...presentIds.map((workerId) => ({ workerId, status: true })),
      ...absentIds.map((workerId) => ({ workerId, status: false }))
    ];

    try {
      await adminApi.markManualAttendance({
        projectId: manualForm.projectId,
        date: manualForm.date,
        time: manualForm.time,
        results
      });

      setSuccessMessage("Manual attendance submitted successfully.");
      setManualForm({
        projectId: "",
        date: "",
        time: "Morning",
        presentIds: "",
        absentIds: ""
      });
    } catch (error) {
      setErrorMessage(error.message || "Failed to submit manual attendance.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Verification desk"
        title="AI attendance and manual audit handling"
        description="Attendance forms are now aligned to the backend fields: `time`, `groupPhoto`, and manual `results` arrays."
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

      <Surface title="Manual attendance" subtitle="Build the `results` payload by entering present and absent worker IDs.">
        <form className="form-grid" onSubmit={handleManualAttendance}>
          <Field label="Project" required>
            <select className="select" value={manualForm.projectId} onChange={updateManualField("projectId")} disabled={submitting} required>
              <option value="">Select project</option>
              {projects.map((project) => (
                <option key={project._id || project.id} value={project._id || project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date" required>
            <input className="input" type="date" value={manualForm.date} onChange={updateManualField("date")} disabled={submitting} required />
          </Field>
          <Field label="Time" required>
            <select className="select" value={manualForm.time} onChange={updateManualField("time")} disabled={submitting}>
              {SHIFTS.map((shift) => (
                <option key={shift} value={shift}>
                  {shift}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Present worker IDs" className="field--full">
            <textarea className="textarea" rows="3" value={manualForm.presentIds} onChange={updateManualField("presentIds")} disabled={submitting} placeholder="workerId1, workerId2" />
          </Field>
          <Field label="Absent worker IDs" className="field--full">
            <textarea className="textarea" rows="3" value={manualForm.absentIds} onChange={updateManualField("absentIds")} disabled={submitting} placeholder="workerId3, workerId4" />
          </Field>
          <div className="button-row field--full">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Submit manual attendance"}
            </Button>
          </div>
        </form>
      </Surface>
    </div>
  );
}
