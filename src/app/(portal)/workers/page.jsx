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
  dailyWage: "",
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
      dailyWage: String(worker.dailyWage || worker.dailyWages || ""),
      aadhaarNo: worker.aadhaarNo || "",
      project: worker.project?._id || worker.project?.id || worker.project || "",
      image: null
    });
    resetMessages();
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    resetMessages();

    try {
      if (selectedWorkerId) {
        await adminApi.updateWorker(selectedWorkerId, {
          fname: form.fname,
          lname: form.lname,
          phNo: form.phNo,
          gender: form.gender,
          age: Number(form.age),
          dailyWage: Number(form.dailyWage),
          aadhaarNo: form.aadhaarNo,
          project: form.project || undefined
        });
        setSuccessMessage("Worker updated successfully.");
      } else {
        const payload = new FormData();
        payload.append("fname", form.fname);
        payload.append("lname", form.lname);
        payload.append("phNo", form.phNo);
        payload.append("gender", form.gender);
        payload.append("age", form.age);
        payload.append("dailyWage", form.dailyWage);
        payload.append("aadhaarNo", form.aadhaarNo);

        if (form.project) {
          payload.append("project", form.project);
        }

        if (form.image) {
          payload.append("image", form.image);
        }

        await adminApi.createWorker(payload);
        setSuccessMessage("Worker created successfully.");
        setForm(EMPTY_FORM);
      }

      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to save worker.");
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
      setErrorMessage("Select a worker and target project before updating assignment.");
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
      await loadData();
    } catch (error) {
      setErrorMessage(error.message || "Failed to update assignment.");
    } finally {
      setSubmitting(false);
    }
  }

  const workerColumns = [
    {
      key: "name",
      label: "Worker",
      render: (row) => (
        <div className="stack-xs" onClick={() => selectWorker(row)} style={{ cursor: "pointer" }}>
          <strong>{getWorkerName(row)}</strong>
          <span className="table-copy">{row.phNo || row.phone}</span>
        </div>
      )
    },
    {
      key: "project",
      label: "Project",
      render: (row) => {
        const projectId = row.project?._id || row.project?.id || row.project;
        const project = projectsList.find((item) => (item._id || item.id) === projectId);
        return project?.name || row.project?.name || "Unassigned";
      }
    },
    {
      key: "dailyWage",
      label: "Daily wage",
      render: (row) => formatCurrency(row.dailyWage || row.dailyWages || 0)
    },
    {
      key: "status",
      label: "Status",
      render: (row) => (
        <Badge variant={getStatusTone(row.status || row.attendance || "Active")}>
          {row.status || row.attendance || "Active"}
        </Badge>
      )
    },
    {
      key: "actions",
      label: "Action",
      render: (row) => (
        <div className="button-row">
          <Button variant="secondary" size="sm" onClick={() => handleDelink(getWorkerId(row))}>
            Delink face
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDelete(getWorkerId(row))}>
            Delete
          </Button>
        </div>
      )
    }
  ];

  const averageWage = workersList.length
    ? Math.round(
        workersList.reduce((sum, worker) => sum + (worker.dailyWage || worker.dailyWages || 0), 0) /
          workersList.length
      )
    : 0;

  const assignedWorkers = workersList.filter((worker) => worker.project).length;

  const selectedWorker =
    workersList.find((worker) => getWorkerId(worker) === selectedWorkerId) || null;

  const currentProjectName = projectsList.find((project) => (project._id || project.id) === form.project)?.name;

  return (
    <div className="stack-lg">
      <SectionHeading
        eyebrow="Worker registry"
        title="Onboarding, assignment, and transfer control"
        description="Worker management is now trimmed back to live roster actions instead of mock transfer scaffolding."
        action={<Button onClick={resetForm}>Create worker</Button>}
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

      <div className="split-grid">
        <Surface title="Worker roster" subtitle="Select a worker to edit details or change project assignment.">
          {loading ? (
            <p className="table-copy">Loading workers...</p>
          ) : (
            <DataTable columns={workerColumns} rows={workersList} emptyMessage="No workers found." />
          )}
        </Surface>

        <Surface title={selectedWorkerId ? "Update worker" : "Create worker"} subtitle="Direct worker onboarding with optional initial project mapping.">
          <form onSubmit={handleSubmit} className="form-grid">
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
            <Field label="Daily wage" required>
              <input className="input" type="number" value={form.dailyWage} onChange={updateField("dailyWage")} disabled={submitting} required />
            </Field>
            <Field label="Aadhaar number" required>
              <input className="input" value={form.aadhaarNo} onChange={updateField("aadhaarNo")} disabled={submitting} required />
            </Field>
            <Field label="Project assignment">
              <select className="select" value={form.project} onChange={updateField("project")} disabled={submitting}>
                <option value="">Unassigned</option>
                {projectsList.map((project) => (
                  <option key={project._id || project.id} value={project._id || project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </Field>
            {!selectedWorkerId ? (
              <Field label="Profile image" required>
                <input className="input" type="file" accept="image/*" onChange={updateField("image")} disabled={submitting} required />
              </Field>
            ) : null}

            <div className="button-row field--full">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : selectedWorkerId ? "Save changes" : "Create worker"}
              </Button>
              {selectedWorkerId ? (
                <Button variant="secondary" type="button" onClick={resetForm} disabled={submitting}>
                  Cancel edit
                </Button>
              ) : null}
            </div>
          </form>
        </Surface>
      </div>

      <div className="split-grid">
        <Surface title="Project routing desk" subtitle="Assign a worker to a project or move them between projects.">
          <form onSubmit={handleAssignOrTransfer} className="form-grid">
            <Field label="Selected worker">
              <input
                className="input"
                readOnly
                value={selectedWorker ? getWorkerName(selectedWorker) : "Select a worker from the roster"}
                style={{ backgroundColor: "rgba(255, 255, 255, 0.01)" }}
              />
            </Field>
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
              >
                <option value="">Select target project</option>
                {projectsList.map((project) => (
                  <option key={project._id || project.id} value={project._id || project.id}>
                    {project.name}
                  </option>
                ))}
              </select>
            </Field>
            <div className="button-row field--full">
              <Button type="submit" variant="secondary" disabled={submitting}>
                {form.project ? "Transfer worker" : "Assign worker"}
              </Button>
            </div>
          </form>
        </Surface>

        <Surface title="Selected worker summary" subtitle="Quick profile snapshot for the current worker selection.">
          {selectedWorker ? (
            <div className="summary-list">
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Daily wage</strong>
                  <span className="table-copy">
                    {formatCurrency(selectedWorker.dailyWage || selectedWorker.dailyWages || 0)}
                  </span>
                </div>
                <Badge variant="warning">Wage</Badge>
              </div>
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Project status</strong>
                  <span className="table-copy">{currentProjectName || "Currently unassigned"}</span>
                </div>
                <Badge variant="success">{currentProjectName ? "Assigned" : "Open"}</Badge>
              </div>
              <div className="summary-row">
                <div className="stack-xs">
                  <strong>Aadhaar</strong>
                  <span className="table-copy">{selectedWorker.aadhaarNo || "-"}</span>
                </div>
                <Badge variant="neutral">ID</Badge>
              </div>
            </div>
          ) : (
            <p className="table-copy">Select a worker to review their current assignment and wage details.</p>
          )}
        </Surface>
      </div>
    </div>
  );
}
