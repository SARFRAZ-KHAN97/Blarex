export const adminEndpoints = {
  auth: {
    login: "/api/admin/login",
    refresh: "/api/admin/refresh",
    logout: "/api/admin/logout",
    profile: "/api/admin/profile"
  },
  dashboard: {
    liabilities: "/api/admin/payouts/liabilities",
    projectStats: (projectId) => `/api/admin/projects/${projectId}/stats`
  },
  projects: {
    list: "/api/admin/projects",
    create: "/api/admin/project",
    update: (projectId) => `/api/admin/project/${projectId}`,
    remove: (projectId) => `/api/admin/project/${projectId}`,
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
    create: "/api/admin/department-heads"
  }
};

export const adminRouteCatalog = {
  dashboard: [
    {
      name: "View payout liabilities",
      method: "GET",
      path: "/api/admin/payouts/liabilities",
      note: "Summary of wage liabilities across all projects."
    },
    {
      name: "View project quick stats",
      method: "GET",
      path: "/api/admin/projects/:projectId/stats",
      note: "Budget, worker count, and supervisor count for a selected project."
    }
  ],
  projects: [
    {
      name: "List projects",
      method: "GET",
      path: "/api/admin/projects",
      note: "Returns active and archived project records."
    },
    {
      name: "Create project",
      method: "POST",
      path: "/api/admin/project",
      note: "Multipart form with purchase order upload."
    },
    {
      name: "Update project",
      method: "PUT",
      path: "/api/admin/project/:id",
      note: "Supports metadata updates and optional purchase order replacement."
    },
    {
      name: "Delete project",
      method: "DELETE",
      path: "/api/admin/project/:id",
      note: "Removes a project record."
    },
    {
      name: "Assign supervisor",
      method: "POST",
      path: "/api/admin/projects/:projectId/supervisors/:supervisorId",
      note: "Links a supervisor to a project."
    },
    {
      name: "Remove supervisor",
      method: "DELETE",
      path: "/api/admin/projects/:projectId/supervisors/:supervisorId",
      note: "Unlinks a supervisor from a project."
    }
  ],
  supervisors: [
    {
      name: "List supervisors",
      method: "GET",
      path: "/api/admin/supervisor",
      note: "Supervisor roster for the admin panel."
    },
    {
      name: "Create supervisor",
      method: "POST",
      path: "/api/admin/createSupervisor",
      note: "Multipart form with profile image support."
    },
    {
      name: "Update supervisor",
      method: "PUT",
      path: "/api/admin/supervisor/:id",
      note: "Edit profile and account data."
    },
    {
      name: "Delete supervisor",
      method: "DELETE",
      path: "/api/admin/supervisor/:id",
      note: "Removes the supervisor record."
    },
    {
      name: "Allocate budget",
      method: "POST",
      path: "/api/admin/supervisor/:id/allocate",
      note: "Creates an ALLOCATION ledger event."
    },
    {
      name: "View statement",
      method: "GET",
      path: "/api/admin/supervisor/:id/statement",
      note: "Returns the transaction ledger for one supervisor."
    },
    {
      name: "Transfer supervisor",
      method: "PUT",
      path: "/api/admin/supervisors/:supervisorId/transfer",
      note: "Moves a supervisor between projects."
    }
  ],
  workers: [
    {
      name: "List workers",
      method: "GET",
      path: "/api/admin/worker",
      note: "Fetches the workforce registry."
    },
    {
      name: "Get worker detail",
      method: "GET",
      path: "/api/admin/worker/:id",
      note: "Profile and assignment details for one worker."
    },
    {
      name: "Add worker",
      method: "POST",
      path: "/api/admin/addWorker",
      note: "Multipart form with face-reference image upload."
    },
    {
      name: "Update worker",
      method: "PUT",
      path: "/api/admin/worker/:id",
      note: "Updates profile, wage, or project-related metadata."
    },
    {
      name: "Assign worker",
      method: "PUT",
      path: "/api/admin/projects/:projectId/workers/:workerId",
      note: "Assigns a worker to a project."
    },
    {
      name: "Transfer worker",
      method: "PUT",
      path: "/api/admin/projects/:projectId/transfer-worker/:workerId",
      note: "Moves a worker between projects."
    },
    {
      name: "Delink worker",
      method: "POST",
      path: "/api/admin/worker/:id/delink",
      note: "Disenrolls face data while keeping the worker in the database."
    }
  ],
  approvals: [
    {
      name: "Fetch material requests",
      method: "GET",
      path: "/api/admin/material-requests",
      note: "Pending material dispatch requests."
    },
    {
      name: "Review material request",
      method: "PUT",
      path: "/api/admin/material-requests/:requestId",
      note: "Approve or reject material requests with notes."
    },
    {
      name: "Fetch worker enrollments",
      method: "GET",
      path: "/api/admin/worker-enrollment-requests",
      note: "Pending workforce enrollment requests."
    },
    {
      name: "Review worker enrollment",
      method: "PUT",
      path: "/api/admin/worker-enrollment-requests/:requestId",
      note: "Approve or reject and set wage on approval."
    },
    {
      name: "Fetch worker removals",
      method: "GET",
      path: "/api/admin/worker-removal-requests",
      note: "Pending worker removal requests."
    },
    {
      name: "Review worker removal",
      method: "PUT",
      path: "/api/admin/worker-removal-requests/:requestId",
      note: "Approve or reject removal requests."
    },
    {
      name: "Fetch worker edits",
      method: "GET",
      path: "/api/admin/worker-edit-requests",
      note: "Pending worker edit requests."
    },
    {
      name: "Review worker edit",
      method: "PUT",
      path: "/api/admin/worker-edit-requests/:requestId",
      note: "Approve or reject worker data changes."
    },
    {
      name: "Fetch kharcha requests",
      method: "GET",
      path: "/api/admin/kharcha-requests?status=Pending",
      note: "Pending advance payout requests."
    },
    {
      name: "Review kharcha request",
      method: "PUT",
      path: "/api/admin/kharcha-requests/:requestId",
      note: "Approve or reject advance payouts with notes."
    }
  ],
  financials: [
    {
      name: "List expenses",
      method: "GET",
      path: "/api/admin/expense",
      note: "Supports filtering by project, supervisor, and department head."
    },
    {
      name: "Create expense",
      method: "POST",
      path: "/api/admin/expense",
      note: "Multipart form with invoice upload and optional supervisor or department head."
    },
    {
      name: "Update expense",
      method: "PUT",
      path: "/api/admin/expense/:id",
      note: "Adjust value, assignee, or approval state."
    },
    {
      name: "Project payout settlement",
      method: "POST",
      path: "/api/admin/projects/:projectId/payout",
      note: "Clears outstanding wages for a project."
    },
    {
      name: "Liability summary",
      method: "GET",
      path: "/api/admin/payouts/liabilities",
      note: "Dashboard entry point for financial exposure."
    }
  ],
  attendance: [
    {
      name: "Attendance photo history",
      method: "GET",
      path: "/api/admin/projects/:projectId/attendance",
      note: "Group attendance photos by project."
    },
    {
      name: "AI attendance upload",
      method: "POST",
      path: "/api/admin/attendance",
      note: "Multipart form for face-recognition attendance."
    },
    {
      name: "Remark attendance",
      method: "POST",
      path: "/api/admin/attendance/:attendanceId/remark",
      note: "Re-process an attendance batch with a new group photo."
    },
    {
      name: "Manual attendance",
      method: "POST",
      path: "/api/admin/attendance/manual",
      note: "Manual attendance payload with worker results array."
    },
    {
      name: "Detailed attendance status",
      method: "GET",
      path: "/api/admin/projects/:projectId/attendance-status?date=YYYY-MM-DD",
      note: "Returns worker-level attendance for a day."
    }
  ],
  departmentHeads: [
    {
      name: "List department heads",
      method: "GET",
      path: "/api/admin/department-heads",
      note: "Fetches all registered department heads."
    },
    {
      name: "Create department head",
      method: "POST",
      path: "/api/admin/department-heads",
      note: "Multipart form with profile, PAN, and Aadhaar image uploads."
    }
  ]
};
