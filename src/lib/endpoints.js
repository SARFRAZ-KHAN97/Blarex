export const adminEndpoints = {
  auth: {
    login: "/api/admin/login",
    refresh: "/api/admin/refresh",
    logout: "/api/admin/logout",
    profile: "/api/admin/profile"
  },
  dashboard: {
    liabilities: "/api/admin/payouts/liabilities",
    projectsOverview: "/api/admin/projects/overview",
    projectStats: (projectId) => `/api/admin/projects/${projectId}/stats`
  },
  projects: {
    list: "/api/admin/projects",
    create: "/api/admin/project",
    update: (projectId) => `/api/admin/project/${projectId}`,
    remove: (projectId) => `/api/admin/project/${projectId}`,
    overview: (projectId) => `/api/admin/projects/${projectId}/overview`,
    statement: (projectId) => `/api/admin/projects/${projectId}/statement`,
    assignSupervisor: (projectId, supervisorId) =>
      `/api/admin/projects/${projectId}/supervisors/${supervisorId}`,
    removeSupervisor: (projectId, supervisorId) =>
      `/api/admin/projects/${projectId}/supervisors/${supervisorId}`,
    attendanceHistory: (projectId) => `/api/admin/projects/${projectId}/attendance`,
    attendanceStatus: (projectId) => `/api/admin/projects/${projectId}/attendance-status`,
    materialHistory: (projectId) => `/api/admin/projects/${projectId}/material-requests`,
    payout: (projectId) => `/api/admin/projects/${projectId}/payout`
  },
  supervisors: {
    list: "/api/admin/supervisor",
    create: "/api/admin/createSupervisor",
    detail: (supervisorId) => `/api/admin/supervisor/${supervisorId}`,
    update: (supervisorId) => `/api/admin/supervisor/${supervisorId}`,
    remove: (supervisorId) => `/api/admin/supervisor/${supervisorId}`,
    allocate: (supervisorId) => `/api/admin/supervisor/${supervisorId}/allocate`,
    statement: (supervisorId) => `/api/admin/supervisor/${supervisorId}/statement`,
    transfer: (supervisorId) => `/api/admin/supervisors/${supervisorId}/transfer`
  },
  workers: {
    list: "/api/admin/worker",
    create: "/api/admin/addWorker",
    detail: (workerId) => `/api/admin/worker/${workerId}`,
    update: (workerId) => `/api/admin/worker/${workerId}`,
    remove: (workerId) => `/api/admin/worker/${workerId}`,
    assign: (projectId, workerId) => `/api/admin/projects/${projectId}/workers/${workerId}`,
    transfer: (projectId, workerId) =>
      `/api/admin/projects/${projectId}/transfer-worker/${workerId}`,
    delink: (workerId) => `/api/admin/worker/${workerId}/delink`
  },
  approvals: {
    materialRequests: "/api/admin/material-requests",
    reviewMaterialRequest: (requestId) => `/api/admin/material-requests/${requestId}`,
    deleteMaterialRequest: (requestId) => `/api/admin/material-requests/${requestId}`,
    workerEnrollmentRequests: "/api/admin/worker-enrollment-requests",
    reviewWorkerEnrollmentRequest: (requestId) =>
      `/api/admin/worker-enrollment-requests/${requestId}`,
    workerRemovalRequests: "/api/admin/worker-removal-requests",
    reviewWorkerRemovalRequest: (requestId) =>
      `/api/admin/worker-removal-requests/${requestId}`,
    workerEditRequests: "/api/admin/worker-edit-requests",
    reviewWorkerEditRequest: (requestId) => `/api/admin/worker-edit-requests/${requestId}`,
    kharchaRequests: "/api/admin/kharcha-requests",
    reviewKharchaRequest: (requestId) => `/api/admin/kharcha-requests/${requestId}`
  },
  financials: {
    expenses: "/api/admin/expense",
    createExpense: "/api/admin/expense",
    updateExpense: (expenseId) => `/api/admin/expense/${expenseId}`
  },
  attendance: {
    mark: "/api/admin/attendance",
    remark: (attendanceId) => `/api/admin/attendance/${attendanceId}/remark`,
    manual: "/api/admin/attendance/manual"
  },
  departmentHeads: {
    list: "/api/admin/department-heads",
    create: "/api/admin/department-heads",
    detail: (departmentHeadId) => `/api/admin/department-heads/${departmentHeadId}`,
    update: (departmentHeadId) => `/api/admin/department-heads/${departmentHeadId}`,
    remove: (departmentHeadId) => `/api/admin/department-heads/${departmentHeadId}`,
    allocate: (departmentHeadId) => `/api/admin/department-heads/${departmentHeadId}/allocate`,
    statement: (departmentHeadId) => `/api/admin/department-heads/${departmentHeadId}/statement`
  }
};
