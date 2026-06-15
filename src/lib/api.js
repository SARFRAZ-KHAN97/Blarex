import { adminEndpoints } from "@/lib/endpoints";
import { buildQueryString } from "@/lib/utils";

const DEFAULT_BASE_URL = "/backend";
const ADMIN_TOKEN_KEY = "adminToken";

function isBrowser() {
  return typeof window !== "undefined";
}

export function getStoredAdminToken() {
  return isBrowser() ? localStorage.getItem(ADMIN_TOKEN_KEY) : null;
}

export function setStoredAdminToken(token) {
  if (isBrowser() && token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  }
}

export function clearStoredAdminToken() {
  if (isBrowser()) {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

function redirectToLogin() {
  if (isBrowser()) {
    clearStoredAdminToken();
    if (window.location.pathname !== "/login") {
      window.location.assign("/login");
    }
  }
}

function buildHeaders(headers, body, token) {
  const requestHeaders = new Headers(headers);
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;

  if (!isFormData && body && !requestHeaders.has("Content-Type")) {
    requestHeaders.set("Content-Type", "application/json");
  }

  if (token) {
    requestHeaders.set("Authorization", `Bearer ${token}`);
  }

  return { isFormData, requestHeaders };
}

async function parseResponse(response) {
  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get("content-type") || "";
  return contentType.includes("application/json")
    ? response.json()
    : response.text();
}

async function refreshAdminSession() {
  const response = await fetch(createApiUrl(adminEndpoints.auth.refresh), {
    method: "POST",
    credentials: "include"
  });

  if (!response.ok) {
    throw new Error("Session refresh failed");
  }

  const data = await parseResponse(response);
  const nextToken = data?.token || data?.accessToken || data?.authToken;

  if (nextToken) {
    setStoredAdminToken(nextToken);
  }

  return nextToken;
}

export function createApiUrl(path, query) {
  const baseUrl =
    DEFAULT_BASE_URL;

  return `${baseUrl}${path}${buildQueryString(query)}`;
}

export async function apiRequest(
  path,
  {
    method = "GET",
    body,
    query,
    headers = {},
    authToken,
    cache = "no-store"
  } = {}
) {
  const initialToken = authToken || getStoredAdminToken();
  const { isFormData, requestHeaders } = buildHeaders(headers, body, initialToken);

  let response = await fetch(createApiUrl(path, query), {
    method,
    headers: requestHeaders,
    body: isFormData || !body ? body : JSON.stringify(body),
    cache,
    credentials: "include"
  });

  const shouldRefresh =
    response.status === 401 &&
    !path.includes(adminEndpoints.auth.login) &&
    !path.includes(adminEndpoints.auth.refresh);

  if (shouldRefresh) {
    try {
      const refreshedToken = await refreshAdminSession();
      const retryContext = buildHeaders(headers, body, refreshedToken || getStoredAdminToken());

      response = await fetch(createApiUrl(path, query), {
        method,
        headers: retryContext.requestHeaders,
        body: retryContext.isFormData || !body ? body : JSON.stringify(body),
        cache,
        credentials: "include"
      });
    } catch (error) {
      redirectToLogin();
      throw error;
    }
  }

  if (!response.ok) {
    if (response.status === 401) {
      redirectToLogin();
    }

    const message = await response.text();
    throw new Error(message || `Request failed with status ${response.status}`);
  }

  return parseResponse(response);
}

export const adminApi = {
  login: (payload) =>
    apiRequest(adminEndpoints.auth.login, {
      method: "POST",
      body: payload
    }),
  refreshSession: () =>
    apiRequest(adminEndpoints.auth.refresh, {
      method: "POST"
    }),
  logout: () =>
    apiRequest(adminEndpoints.auth.logout, {
      method: "POST"
    }),
  getProfile: () => apiRequest(adminEndpoints.auth.profile),
  updateProfile: (payload) =>
    apiRequest(adminEndpoints.auth.profile, {
      method: "PUT",
      body: payload
    }),
  getLiabilities: () => apiRequest(adminEndpoints.dashboard.liabilities),
  getProjectsOverview: () => apiRequest(adminEndpoints.dashboard.projectsOverview),
  getProjectStats: (projectId) =>
    apiRequest(adminEndpoints.dashboard.projectStats(projectId)),
  getProjects: () => apiRequest(adminEndpoints.projects.list),
  getProjectOverview: (projectId) =>
    apiRequest(adminEndpoints.projects.overview(projectId)),
  getProjectStatement: (projectId, query) =>
    apiRequest(adminEndpoints.projects.statement(projectId), { query }),
  createProject: (formData) =>
    apiRequest(adminEndpoints.projects.create, {
      method: "POST",
      body: formData
    }),
  updateProject: (projectId, formData) =>
    apiRequest(adminEndpoints.projects.update(projectId), {
      method: "PUT",
      body: formData
    }),
  deleteProject: (projectId) =>
    apiRequest(adminEndpoints.projects.remove(projectId), {
      method: "DELETE"
    }),
  assignSupervisor: (projectId, supervisorId) =>
    apiRequest(adminEndpoints.projects.assignSupervisor(projectId, supervisorId), {
      method: "POST"
    }),
  removeSupervisor: (projectId, supervisorId) =>
    apiRequest(adminEndpoints.projects.removeSupervisor(projectId, supervisorId), {
      method: "DELETE"
    }),
  getProjectAttendanceHistory: (projectId) =>
    apiRequest(adminEndpoints.projects.attendanceHistory(projectId)),
  getProjectAttendanceStatus: (projectId, query) =>
    apiRequest(adminEndpoints.projects.attendanceStatus(projectId), {
      query
    }),
  getProjectMaterialHistory: (projectId) =>
    apiRequest(adminEndpoints.projects.materialHistory(projectId)),
  settleProjectDues: (projectId, payload = {}) =>
    apiRequest(adminEndpoints.projects.payout(projectId), {
      method: "POST",
      body: payload
    }),
  getSupervisors: () => apiRequest(adminEndpoints.supervisors.list),
  getSupervisor: (supervisorId) =>
    apiRequest(adminEndpoints.supervisors.detail(supervisorId)),
  createSupervisor: (formData) =>
    apiRequest(adminEndpoints.supervisors.create, {
      method: "POST",
      body: formData
    }),
  updateSupervisor: (supervisorId, formData) =>
    apiRequest(adminEndpoints.supervisors.update(supervisorId), {
      method: "PUT",
      body: formData
    }),
  deleteSupervisor: (supervisorId) =>
    apiRequest(adminEndpoints.supervisors.remove(supervisorId), {
      method: "DELETE"
    }),
  allocateSupervisorBudget: (supervisorId, payload) =>
    apiRequest(adminEndpoints.supervisors.allocate(supervisorId), {
      method: "POST",
      body: payload
    }),
  getSupervisorStatement: (supervisorId) =>
    apiRequest(adminEndpoints.supervisors.statement(supervisorId)),
  transferSupervisor: (supervisorId, payload) =>
    apiRequest(adminEndpoints.supervisors.transfer(supervisorId), {
      method: "PUT",
      body: payload
    }),
  getWorkers: () => apiRequest(adminEndpoints.workers.list),
  getWorker: (workerId) => apiRequest(adminEndpoints.workers.detail(workerId)),
  createWorker: (formData) =>
    apiRequest(adminEndpoints.workers.create, {
      method: "POST",
      body: formData
    }),
  updateWorker: (workerId, payload) =>
    apiRequest(adminEndpoints.workers.update(workerId), {
      method: "PUT",
      body: payload
    }),
  deleteWorker: (workerId) =>
    apiRequest(adminEndpoints.workers.remove(workerId), {
      method: "DELETE"
    }),
  assignWorker: (projectId, workerId) =>
    apiRequest(adminEndpoints.workers.assign(projectId, workerId), {
      method: "PUT"
    }),
  transferWorker: (projectId, workerId, payload) =>
    apiRequest(adminEndpoints.workers.transfer(projectId, workerId), {
      method: "PUT",
      body: payload
    }),
  delinkWorker: (workerId) =>
    apiRequest(adminEndpoints.workers.delink(workerId), {
      method: "POST"
    }),
  getMaterialRequests: () => apiRequest(adminEndpoints.approvals.materialRequests),
  reviewMaterialRequest: (requestId, payload) =>
    apiRequest(adminEndpoints.approvals.reviewMaterialRequest(requestId), {
      method: "PUT",
      body: payload
    }),
  deleteMaterialRequest: (requestId) =>
    apiRequest(adminEndpoints.approvals.deleteMaterialRequest(requestId), {
      method: "DELETE"
    }),
  getWorkerEnrollmentRequests: () =>
    apiRequest(adminEndpoints.approvals.workerEnrollmentRequests),
  reviewWorkerEnrollmentRequest: (requestId, payload) =>
    apiRequest(adminEndpoints.approvals.reviewWorkerEnrollmentRequest(requestId), {
      method: "PUT",
      body: payload
    }),
  getWorkerRemovalRequests: () =>
    apiRequest(adminEndpoints.approvals.workerRemovalRequests),
  reviewWorkerRemovalRequest: (requestId, payload) =>
    apiRequest(adminEndpoints.approvals.reviewWorkerRemovalRequest(requestId), {
      method: "PUT",
      body: payload
    }),
  getWorkerEditRequests: () => apiRequest(adminEndpoints.approvals.workerEditRequests),
  reviewWorkerEditRequest: (requestId, payload) =>
    apiRequest(adminEndpoints.approvals.reviewWorkerEditRequest(requestId), {
      method: "PUT",
      body: payload
    }),
  getKharchaRequests: (query) =>
    apiRequest(adminEndpoints.approvals.kharchaRequests, {
      query
    }),
  reviewKharchaRequest: (requestId, payload) =>
    apiRequest(adminEndpoints.approvals.reviewKharchaRequest(requestId), {
      method: "PUT",
      body: payload
    }),
  getExpenses: (query) =>
    apiRequest(adminEndpoints.financials.expenses, {
      query
    }),
  createExpense: (formData) =>
    apiRequest(adminEndpoints.financials.createExpense, {
      method: "POST",
      body: formData
    }),
  updateExpense: (expenseId, payload) =>
    apiRequest(adminEndpoints.financials.updateExpense(expenseId), {
      method: "PUT",
      body: payload
    }),
  markAttendance: (formData) =>
    apiRequest(adminEndpoints.attendance.mark, {
      method: "POST",
      body: formData
    }),
  remarkAttendance: (attendanceId, formData) =>
    apiRequest(adminEndpoints.attendance.remark(attendanceId), {
      method: "POST",
      body: formData
    }),
  markManualAttendance: (payload) =>
    apiRequest(adminEndpoints.attendance.manual, {
      method: "POST",
      body: payload
    }),
  getDepartmentHeads: () => apiRequest(adminEndpoints.departmentHeads.list),
  getDepartmentHead: (departmentHeadId) =>
    apiRequest(adminEndpoints.departmentHeads.detail(departmentHeadId)),
  createDepartmentHead: (formData) =>
    apiRequest(adminEndpoints.departmentHeads.create, {
      method: "POST",
      body: formData
    }),
  updateDepartmentHead: (departmentHeadId, formData) =>
    apiRequest(adminEndpoints.departmentHeads.update(departmentHeadId), {
      method: "PUT",
      body: formData
    }),
  deleteDepartmentHead: (departmentHeadId) =>
    apiRequest(adminEndpoints.departmentHeads.remove(departmentHeadId), {
      method: "DELETE"
    }),
  allocateDepartmentHeadBudget: (departmentHeadId, payload) =>
    apiRequest(adminEndpoints.departmentHeads.allocate(departmentHeadId), {
      method: "POST",
      body: payload
    }),
  getDepartmentHeadStatement: (departmentHeadId, query) =>
    apiRequest(adminEndpoints.departmentHeads.statement(departmentHeadId), {
      query
    })
};
