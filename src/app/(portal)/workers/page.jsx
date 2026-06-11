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
  fname: "",
  lname: "",
  phNo: "",
  gender: "Male",
  age: "",
  dailyWages: "",
  aadhaarNo: "",
  project: "",
  image: null
};

function getWorkerId(worker) {
  return worker?._id || worker?.id;
}

function getWorkerName(worker) {
  return worker?.name || [worker?.fname, worker?.lname || worker?.lastName].filter(Boolean).join(" ");
}

export default function WorkersPage() {
  const [workersList, setWorkersList] = useState([]);
  const [projectsList, setProjectsList] = useState([]);
  const [selectedWorkerId, setSelectedWorkerId] = useState("");
  const [form, setForm] = useState(EMPTY_FORM);
  const [targetProjectId, setTargetProjectId] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showCreateModal, setShowCreateModal] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const [workersResponse, projectsResponse] = await Promise.all([
        adminApi.getWorkers().catch(() => []),
        adminApi.getProjects().catch(() => [])
      ]);
      setWorkersList(Array.isArray(workersResponse) ? workersResponse : []);
      setProjectsList(Array.isArray(projectsResponse) ? projectsResponse : []);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function resetMessages() {
    setSuccessMessage("");
    setErrorMessage("");
  }

  function resetForm() {
    setSelectedWorkerId("");
    setTargetProjectId("");
    setForm(EMPTY_FORM);
    resetMessages();
  }

  function updateField(key) {
    return (event) => {
      const value = event.target.type === "file" ? event.target.files?.[0] || null : event.target.value;
      setForm((current) => ({ ...current, [key]: value }));
    };
  }

  function selectWorker(worker) {
    setSelectedWorkerId(getWorkerId(worker));
    setTargetProjectId("");
    setForm({
      fname: worker.fname || "",
      lname: worker.lname || worker.lastName || "",
      phNo: worker.phNo || worker.phone || "",
      gender: worker.gender || "Male",
      age: String(worker.age || ""),
      dailyWages: String(worker.dailyWages || worker.dailyWage || ""),
      aadhaarNo: worker.aadhaarNo || "",
      project: worker.project?._id || worker.project?.id || worker.project || "",
      image: null
    });
    resetMessages();
    // Smooth scroll down to the workspace edit area
    setTimeout(() => {
      document.getElementById("worker-workspace")?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }

  async function handleCreateWorker(event) {
    event.preventDefault();
    setSubmitting(true);
    resetMessages();

    const payload = new FormData();
    payload.append("fname", form.fname);
    payload.append("lname", form.lname);
    payload.append("phNo", form.phNo);
    payload.append("gender", form.gender);
    payload.append("age", form.age);
    payload.append("dailyWages", form.dailyWages);
    payload.append("aadhaarNo", form.aadhaarNo);

    if (form.project) {
      payload.append("project", form.project);
    }

    if (form.image) {
      payload.append("image", form.image);
    }

    try {
      await adminApi.createWorker(payload);
      setSuccessMessage("Worker created successfully.");
      setForm(EMPTY_FORM);
      setShowCreateModal(false);
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to create worker.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleUpdateProfile(event) {
    event.preventDefault();
    if (!selectedWorkerId) return;
    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.updateWorker(selectedWorkerId, {
        fname: form.fname,
        lname: form.lname,
        phNo: form.phNo,
        gender: form.gender,
        age: Number(form.age),
        dailyWages: Number(form.dailyWages),
        aadhaarNo: form.aadhaarNo,
        project: form.project || undefined
      });
      setSuccessMessage("Worker updated successfully.");
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to update worker.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(workerId) {
    if (!confirm("Are you sure you want to delete this worker?")) {
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.deleteWorker(workerId);
      setSuccessMessage("Worker deleted successfully.");

      if (selectedWorkerId === workerId) {
        resetForm();
      }

      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to delete worker.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelink(workerId) {
    if (!confirm("Are you sure you want to delink this worker from face recognition?")) {
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      await adminApi.delinkWorker(workerId);
      setSuccessMessage("Worker face template delinked successfully.");
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to delink worker.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleAssignOrTransfer(event) {
    event.preventDefault();

    if (!selectedWorkerId || !targetProjectId) {
      setErrorMessage("Select a target project before updating assignment.");
      return;
    }

    setSubmitting(true);
    resetMessages();

    try {
      if (form.project) {
        await adminApi.transferWorker(targetProjectId, selectedWorkerId, {
          currentProjectId: form.project
        });
        setSuccessMessage("Worker transferred successfully.");
      } else {
        await adminApi.assignWorker(targetProjectId, selectedWorkerId);
        setSuccessMessage("Worker assigned successfully.");
      }

      setTargetProjectId("");
      // Update form state project to reflect the change
      setForm(prev => ({ ...prev, project: targetProjectId }));
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to update assignment.");
    } finally {
      setSubmitting(false);
    }
  }

  const averageWage = workersList.length
    ? Math.round(
        workersList.reduce((sum, worker) => sum + (worker.dailyWages || worker.dailyWage || 0), 0) /
          workersList.length
      )
    : 0;

  const assignedWorkers = workersList.filter((worker) => worker.project).length;

  const selectedWorker =
    workersList.find((worker) => getWorkerId(worker) === selectedWorkerId) || null;

  const currentProjectName = projectsList.find((project) => (project._id || project.id) === form.project)?.name;

  const workerColumns = [
    {
      key: "name",
      label: "Worker",
      render: (row) => (
        <div className="stack-xs">
          <strong>{getWorkerName(row)}</strong>
          <span className="table-copy">{row.phNo || row.phone || "-"}</span>
        </div>
      )
    },
    {
      key: "details",
      label: "Details",
      render: (row) => `${row.gender || "Male"}, ${row.age || "-"} yrs`
    },
    {
      key: "project",
      label: "Project Assignment",
      render: (row) => {
        const projectId = row.project?._id || row.project?.id || row.project;
        const project = projectsList.find((item) => (item._id || item.id) === projectId);
        return project ? (
          <span style={{ fontWeight: 600 }}>{project.name}</span>
        ) : (
          <Badge variant="neutral">Unassigned</Badge>
        );
      }
    },
    {
      key: "dailyWage",
      label: "Daily wage",
      render: (row) => formatCurrency(row.dailyWages || row.dailyWage || 0)
    },
    {
      key: "actions",
      label: "Actions",
      render: (row) => (
        <div className="button-row">
          <Button variant="secondary" size="sm" onClick={() => selectWorker(row)}>
            Update
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDelink(getWorkerId(row))} style={{ color: "var(--text-soft)" }}>
            Delink face
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(getWorkerId(row))} style={{ color: "#ef4444" }}>
            Delete
          </Button>
        </div>
      )
    }
  ];

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Worker registry"
        title="Workforce registry & movement control"
        description="Onboard, assign, edit profile fields, and transfer workers across active organization sites."
        action={<Button onClick={() => { resetForm(); setShowCreateModal(true); }}>Onboard worker</Button>}
      />

      {(successMessage || errorMessage) && (
        <div
          style={{
            padding: "13px 18px",
            borderRadius: "12px",
            border: successMessage ? "1px solid #404040" : "1px solid #7a7a7a",
            backgroundColor: "rgba(255, 255, 255, 0.03)",
            color: "#f3f3f3",
            fontSize: "0.9rem"
          }}
        >
          {successMessage || errorMessage}
        </div>
      )}

      <div className="metric-grid metric-grid--three">
        <StatCard
          label="Active workers"
          value={workersList.length}
          helper="Live worker registry count"
          trend="Loaded from admin API"
        />
        <StatCard
          label="Average daily wage"
          value={averageWage}
          helper="Across the current roster"
          trend="Live wage average"
          tone="warning"
          format="currency"
        />
        <StatCard
          label="Assigned workers"
          value={assignedWorkers}
          helper="Workers with a project mapping"
          trend={`${workersList.length - assignedWorkers} currently unassigned`}
          tone="success"
        />
      </div>

      {/* Roster is now full width */}
      <Surface title="Worker registry roster" subtitle="Click Update to edit profile details, delink faces, or route projects.">
        {loading ? (
          <p className="table-copy">Loading workers...</p>
        ) : (
          <DataTable columns={workerColumns} rows={workersList} emptyMessage="No workers found. Onboard one to get started." />
        )}
      </Surface>

      {/* Selected worker control desk workspace (only shows when a worker is selected) */}
      {selectedWorker && (
        <div id="worker-workspace" className="stack-lg" style={{ borderTop: "1px solid rgba(255, 255, 255, 0.08)", paddingTop: "32px", marginTop: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <p style={{ fontSize: "0.72rem", color: "var(--text-soft)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>
                Active workspace
              </p>
              <h2 style={{ fontSize: "1.4rem", fontWeight: 700, color: "var(--text)" }}>
                Worker desk: {getWorkerName(selectedWorker)}
              </h2>
            </div>
            <Button variant="secondary" onClick={resetForm}>
              Close workspace
            </Button>
          </div>

          <div className="split-grid">
            {/* Update form */}
            <Surface title="Update worker profile" subtitle="Edit profile and wage rates. Changes will be saved via admin API.">
              <form onSubmit={handleUpdateProfile} className="form-grid">
                <Field label="First name" required>
                  <input className="input" value={form.fname} onChange={updateField("fname")} disabled={submitting} required />
                </Field>
                <Field label="Last name" required>
                  <input className="input" value={form.lname} onChange={updateField("lname")} disabled={submitting} required />
                </Field>
                <Field label="Phone" required>
                  <input className="input" value={form.phNo} onChange={updateField("phNo")} disabled={submitting} required />
                </Field>
                <Field label="Gender" required>
                  <select className="select" value={form.gender} onChange={updateField("gender")} disabled={submitting}>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </Field>
                <Field label="Age" required>
                  <input className="input" type="number" value={form.age} onChange={updateField("age")} disabled={submitting} required />
                </Field>
                <Field label="Daily wage (₹)" required>
                  <input className="input" type="number" value={form.dailyWages} onChange={updateField("dailyWages")} disabled={submitting} required />
                </Field>
                <Field label="Aadhaar number" required>
                  <input className="input" value={form.aadhaarNo} onChange={updateField("aadhaarNo")} disabled={submitting} required />
                </Field>
                <div className="button-row field--full" style={{ paddingTop: "8px" }}>
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Saving..." : "Save profile changes"}
                  </Button>
                </div>
              </form>
            </Surface>

            {/* Routing & Summary */}
            <div className="stack-lg">
              <Surface title="Project routing desk" subtitle="Assign a worker to a project or move them between projects.">
                <form onSubmit={handleAssignOrTransfer} className="form-grid">
                  <Field label="Current project">
                    <input
                      className="input"
                      readOnly
                      value={currentProjectName || selectedWorker?.project?.name || "Unassigned"}
                      style={{ backgroundColor: "rgba(255, 255, 255, 0.01)" }}
                    />
                  </Field>
                  <Field label="Target project" required>
                    <select
                      className="select"
                      value={targetProjectId}
                      onChange={(event) => setTargetProjectId(event.target.value)}
                      disabled={submitting}
                      required
                    >
                      <option value="">Select target project</option>
                      {projectsList
                        .filter((p) => (p._id || p.id) !== form.project)
                        .map((project) => (
                          <option key={project._id || project.id} value={project._id || project.id}>
                            {project.name}
                          </option>
                        ))}
                    </select>
                  </Field>
                  <div className="button-row field--full" style={{ paddingTop: "8px" }}>
                    <Button type="submit" disabled={submitting}>
                      {form.project ? "Transfer worker" : "Assign worker"}
                    </Button>
                  </div>
                </form>
              </Surface>

              <Surface title="Quick summary & metadata" subtitle="Identity and verification details.">
                <div className="summary-list">
                  <div className="summary-row">
                    <div className="stack-xs">
                      <strong>Daily wage rate</strong>
                      <span className="table-copy">
                        {formatCurrency(selectedWorker.dailyWages || selectedWorker.dailyWage || 0)} per shift
                      </span>
                    </div>
                    <Badge variant="warning">Rate</Badge>
                  </div>
                  <div className="summary-row">
                    <div className="stack-xs">
                      <strong>Aadhaar card</strong>
                      <span className="table-copy">{selectedWorker.aadhaarNo || "-"}</span>
                    </div>
                    <Badge variant="neutral">ID</Badge>
                  </div>
                  <div className="summary-row">
                    <div className="stack-xs">
                      <strong>Face registration</strong>
                      <span className="table-copy">
                        {selectedWorker.profileImgurl || selectedWorker.image || selectedWorker.profileImg ? "Linked template available" : "No face template"}
                      </span>
                    </div>
                    <Badge variant={selectedWorker.profileImgurl || selectedWorker.image || selectedWorker.profileImg ? "success" : "neutral"}>
                      {selectedWorker.profileImgurl || selectedWorker.image || selectedWorker.profileImg ? "Active" : "None"}
                    </Badge>
                  </div>
                </div>
              </Surface>
            </div>
          </div>
        </div>
      )}

      {/* Onboard worker modal */}
      {showCreateModal && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 1100,
            background: "rgba(0,0,0,0.65)", backdropFilter: "blur(6px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "24px",
          }}
          onClick={(e) => { if (e.target === e.currentTarget) setShowCreateModal(false); }}
        >
          <div style={{
            background: "var(--surface)", border: "1px solid rgba(255,255,255,0.1)",
            borderRadius: "20px", padding: "32px", width: "100%", maxWidth: "600px",
            maxHeight: "90vh", overflowY: "auto",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
              <div>
                <p style={{ fontSize: "0.72rem", color: "var(--text-soft)", textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "4px" }}>
                  Workforce registry
                </p>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>
                  Onboard new worker
                </h2>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{ background: "none", border: "none", color: "var(--text-soft)", cursor: "pointer", fontSize: "1.4rem", lineHeight: 1 }}
              >
                ×
              </button>
            </div>

            {errorMessage && (
              <div style={{ padding: "10px 14px", borderRadius: "10px", border: "1px solid #7a7a7a", background: "rgba(255,255,255,0.03)", color: "#f3f3f3", fontSize: "0.88rem", marginBottom: "16px" }}>
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleCreateWorker} className="form-grid">
              <Field label="First name" required>
                <input className="input" value={form.fname} onChange={updateField("fname")} disabled={submitting} required />
              </Field>
              <Field label="Last name" required>
                <input className="input" value={form.lname} onChange={updateField("lname")} disabled={submitting} required />
              </Field>
              <Field label="Phone" required>
                <input className="input" value={form.phNo} onChange={updateField("phNo")} disabled={submitting} required />
              </Field>
              <Field label="Gender" required>
                <select className="select" value={form.gender} onChange={updateField("gender")} disabled={submitting}>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </Field>
              <Field label="Age" required>
                <input className="input" type="number" value={form.age} onChange={updateField("age")} disabled={submitting} required />
              </Field>
              <Field label="Daily wage (₹)" required>
                <input className="input" type="number" value={form.dailyWages} onChange={updateField("dailyWages")} disabled={submitting} required />
              </Field>
              <Field label="Aadhaar number" required>
                <input className="input" value={form.aadhaarNo} onChange={updateField("aadhaarNo")} disabled={submitting} required />
              </Field>
              <Field label="Initial project assignment">
                <select className="select" value={form.project} onChange={updateField("project")} disabled={submitting}>
                  <option value="">Unassigned</option>
                  {projectsList.map((project) => (
                    <option key={project._id || project.id} value={project._id || project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Profile photo" className="field--full" required>
                <input className="input" type="file" accept="image/*" onChange={updateField("image")} disabled={submitting} required />
              </Field>

              <div className="button-row field--full" style={{ paddingTop: "12px" }}>
                <Button type="submit" disabled={submitting}>
                  {submitting ? "Onboarding…" : "Onboard worker"}
                </Button>
                <Button type="button" variant="secondary" onClick={() => setShowCreateModal(false)} disabled={submitting}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
