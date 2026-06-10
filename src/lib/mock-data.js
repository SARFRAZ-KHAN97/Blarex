export const dashboardMetrics = [
  {
    id: "liability",
    label: "Total payout liability",
    value: 142500,
    helper: "Across 12 active projects",
    trend: "+4.2%",
    tone: "critical"
  },
  {
    id: "active-projects",
    label: "Active projects",
    value: 12,
    helper: "Spread across 3 operating regions",
    trend: "3 new this quarter",
    tone: "neutral"
  },
  {
    id: "attendance",
    label: "Attendance captured",
    value: 845,
    helper: "845 of 900 workers marked today",
    trend: "94% coverage",
    tone: "success"
  },
  {
    id: "action-items",
    label: "Pending approvals",
    value: 14,
    helper: "Five request queues need review",
    trend: "6 high priority",
    tone: "warning"
  }
];

export const projectHealth = [
  {
    id: "metro-sec-62",
    name: "Metro Sec-62 Extension",
    location: "Noida, UP",
    budget: 10000000,
    spent: 4500000,
    liability: 45000,
    supervisors: 2,
    status: "On Track"
  },
  {
    id: "yamuna-hub",
    name: "Yamuna E-Way Hub",
    location: "Greater Noida, UP",
    budget: 2000000,
    spent: 1200000,
    liability: 12500,
    supervisors: 1,
    status: "Warning"
  },
  {
    id: "jewar-airport",
    name: "Jewar Airport Phase 1",
    location: "Jewar, UP",
    budget: 15000000,
    spent: 8000000,
    liability: 85000,
    supervisors: 3,
    status: "On Track"
  },
  {
    id: "riverfront-yard",
    name: "Riverfront Steel Yard",
    location: "Faridabad, HR",
    budget: 3500000,
    spent: 2900000,
    liability: 0,
    supervisors: 1,
    status: "Review"
  }
];

export const activityFeed = [
  {
    id: "act-1",
    title: "Attendance synced",
    detail: "Metro Sec-62 Extension: 45 workers matched in the morning batch.",
    timestamp: "2 min ago"
  },
  {
    id: "act-2",
    title: "Cash allocation posted",
    detail: "Rs. 75,000 allocated to Alok Sharma for the Yamuna E-Way Hub.",
    timestamp: "18 min ago"
  },
  {
    id: "act-3",
    title: "Material request escalated",
    detail: "Cement stock flagged as urgent for the Metro Sec-62 Extension project.",
    timestamp: "1 hr ago"
  },
  {
    id: "act-4",
    title: "Department head onboarded",
    detail: "Procurement department head added for steel and transport approvals.",
    timestamp: "Today"
  }
];

export const projects = [
  {
    id: "PRJ-1001",
    name: "Metro Sec-62 Extension",
    location: "Noida, UP",
    description: "Commercial shell and facade execution for the extension block.",
    estimatedBudget: 10000000,
    spent: 4500000,
    startDate: "2026-01-12",
    endDate: "2027-12-30",
    tentativeDeliveryDate: "2027-10-15",
    deliverableClient: "TransGrid Infra",
    clientName: "TransGrid Infra Pvt. Ltd.",
    supervisors: ["Alok Sharma", "Vikram Saini"],
    workers: 84,
    status: "On Track"
  },
  {
    id: "PRJ-1002",
    name: "Yamuna E-Way Hub",
    location: "Greater Noida, UP",
    description: "Utility corridor and staging yard for the expressway interchange.",
    estimatedBudget: 2000000,
    spent: 1200000,
    startDate: "2026-03-01",
    endDate: "2026-11-30",
    tentativeDeliveryDate: "2026-10-28",
    deliverableClient: "Axis Mobility",
    clientName: "Axis Mobility Logistics",
    supervisors: ["Rakesh Kumar"],
    workers: 36,
    status: "Warning"
  },
  {
    id: "PRJ-1003",
    name: "Jewar Airport Phase 1",
    location: "Jewar, UP",
    description: "Apron-side support structures and logistics handling zones.",
    estimatedBudget: 15000000,
    spent: 8000000,
    startDate: "2026-02-15",
    endDate: "2027-08-20",
    tentativeDeliveryDate: "2027-07-10",
    deliverableClient: "AeroBuild Consortium",
    clientName: "AeroBuild Consortium",
    supervisors: ["Vikram Saini", "Nadeem Khan", "Rohit Pal"],
    workers: 122,
    status: "On Track"
  }
];

export const projectAssignments = [
  {
    id: "ASN-1",
    project: "Metro Sec-62 Extension",
    supervisor: "Alok Sharma",
    role: "Lead supervisor",
    status: "Active"
  },
  {
    id: "ASN-2",
    project: "Yamuna E-Way Hub",
    supervisor: "Rakesh Kumar",
    role: "Site supervisor",
    status: "Review"
  },
  {
    id: "ASN-3",
    project: "Jewar Airport Phase 1",
    supervisor: "Rohit Pal",
    role: "Night shift supervisor",
    status: "Active"
  }
];

export const supervisorRecords = [
  {
    id: "SUP-1001",
    name: "Alok Sharma",
    email: "alok.sharma@blarex.io",
    phone: "9876543210",
    project: "Metro Sec-62 Extension",
    allocatedCash: 275000,
    balance: 84500,
    pendingExpenses: 4,
    status: "Active"
  },
  {
    id: "SUP-1002",
    name: "Rakesh Kumar",
    email: "rakesh.kumar@blarex.io",
    phone: "9876501234",
    project: "Yamuna E-Way Hub",
    allocatedCash: 160000,
    balance: 14500,
    pendingExpenses: 2,
    status: "Review"
  },
  {
    id: "SUP-1003",
    name: "Vikram Saini",
    email: "vikram.saini@blarex.io",
    phone: "9811112233",
    project: "Jewar Airport Phase 1",
    allocatedCash: 420000,
    balance: 120250,
    pendingExpenses: 6,
    status: "Active"
  }
];

export const supervisorLedger = [
  {
    id: "LED-101",
    date: "2026-06-09",
    type: "Allocation",
    description: "Fresh site cash release",
    amount: 75000
  },
  {
    id: "LED-102",
    date: "2026-06-08",
    type: "Expense",
    description: "Transport and diesel",
    amount: -12600
  },
  {
    id: "LED-103",
    date: "2026-06-08",
    type: "Kharcha",
    description: "Worker emergency advance",
    amount: -2500
  },
  {
    id: "LED-104",
    date: "2026-06-07",
    type: "Payout",
    description: "Worker wage settlement",
    amount: -18400
  }
];

export const workerRecords = [
  {
    id: "WRK-2001",
    name: "Ramesh Kumar",
    phone: "9988776655",
    gender: "Male",
    age: 31,
    dailyWage: 850,
    project: "Metro Sec-62 Extension",
    attendance: "Present",
    status: "Active"
  },
  {
    id: "WRK-2002",
    name: "Sanjay Yadav",
    phone: "9988776622",
    gender: "Male",
    age: 27,
    dailyWage: 780,
    project: "Yamuna E-Way Hub",
    attendance: "Present",
    status: "Active"
  },
  {
    id: "WRK-2003",
    name: "Pooja Devi",
    phone: "9988776699",
    gender: "Female",
    age: 29,
    dailyWage: 820,
    project: "Jewar Airport Phase 1",
    attendance: "Absent",
    status: "Review"
  },
  {
    id: "WRK-2004",
    name: "Arjun Rawat",
    phone: "9988776611",
    gender: "Male",
    age: 35,
    dailyWage: 900,
    project: "Metro Sec-62 Extension",
    attendance: "Present",
    status: "Active"
  }
];

export const workerAssignments = [
  {
    id: "WAS-1",
    worker: "Pooja Devi",
    currentProject: "Jewar Airport Phase 1",
    targetProject: "Metro Sec-62 Extension",
    reason: "Shift reinforcement",
    status: "Pending"
  },
  {
    id: "WAS-2",
    worker: "Sanjay Yadav",
    currentProject: "Yamuna E-Way Hub",
    targetProject: "Riverfront Steel Yard",
    reason: "Temporary reinforcement",
    status: "Review"
  }
];

export const approvalBuckets = {
  material: [
    {
      id: "MAT-8092",
      title: "150 bags high-grade cement",
      project: "Metro Sec-62 Extension",
      requester: "Alok Sharma",
      submittedAt: "2026-06-10T08:20:00",
      urgency: "High",
      notes: "Running low. Needed before the morning pour window."
    },
    {
      id: "MAT-8091",
      title: "Steel rebars - 10 tonnes",
      project: "Jewar Airport Phase 1",
      requester: "Vikram Saini",
      submittedAt: "2026-06-10T05:10:00",
      urgency: "Medium",
      notes: "Required for the next staging slab reinforcement block."
    }
  ],
  enrollment: [
    {
      id: "ENR-401",
      title: "New worker enrollment batch",
      project: "Yamuna E-Way Hub",
      requester: "Rakesh Kumar",
      submittedAt: "2026-06-09T16:40:00",
      urgency: "Medium",
      dailyWage: 780,
      notes: "Three helpers waiting for onboarding approval."
    }
  ],
  removal: [
    {
      id: "REM-205",
      title: "Worker removal request",
      project: "Metro Sec-62 Extension",
      requester: "Alok Sharma",
      submittedAt: "2026-06-09T12:05:00",
      urgency: "Low",
      notes: "Worker requested transfer due to relocation."
    }
  ],
  edit: [
    {
      id: "EDT-118",
      title: "Worker Aadhaar correction",
      project: "Jewar Airport Phase 1",
      requester: "Rohit Pal",
      submittedAt: "2026-06-09T11:00:00",
      urgency: "Low",
      notes: "Submitted document mismatch for worker profile."
    }
  ],
  kharcha: [
    {
      id: "KHR-902",
      title: "Medical emergency advance",
      project: "Metro Sec-62 Extension",
      requester: "Alok Sharma",
      submittedAt: "2026-06-10T07:50:00",
      urgency: "High",
      amount: 5000,
      notes: "Immediate cash required for worker treatment."
    },
    {
      id: "KHR-896",
      title: "Travel advance",
      project: "Yamuna E-Way Hub",
      requester: "Rakesh Kumar",
      submittedAt: "2026-06-09T18:25:00",
      urgency: "Medium",
      amount: 2200,
      notes: "Return travel advance for an outstation worker."
    }
  ]
};

export const expenseRecords = [
  {
    id: "EXP-3001",
    description: "Diesel refill for tower lift",
    project: "Metro Sec-62 Extension",
    owner: "Alok Sharma",
    qty: 4,
    unitValue: 2200,
    finalValue: 8800,
    status: "Approved"
  },
  {
    id: "EXP-3002",
    description: "Rebar cutting discs",
    project: "Jewar Airport Phase 1",
    owner: "Procurement DH",
    qty: 20,
    unitValue: 185,
    finalValue: 3700,
    status: "Review"
  },
  {
    id: "EXP-3003",
    description: "Transport shuttle",
    project: "Yamuna E-Way Hub",
    owner: "Rakesh Kumar",
    qty: 3,
    unitValue: 1250,
    finalValue: 3750,
    status: "Approved"
  }
];

export const payoutQueue = [
  {
    id: "PAY-001",
    project: "Metro Sec-62 Extension",
    dueWorkers: 14,
    outstanding: 45000,
    status: "Pending"
  },
  {
    id: "PAY-002",
    project: "Jewar Airport Phase 1",
    dueWorkers: 21,
    outstanding: 85000,
    status: "Pending"
  }
];

export const attendanceSessions = [
  {
    id: "ATT-8001",
    project: "Metro Sec-62 Extension",
    date: "2026-06-10",
    time: "Morning",
    supervisor: "Alok Sharma",
    totalWorkers: 84,
    presentCount: 79,
    absentCount: 5
  },
  {
    id: "ATT-8002",
    project: "Jewar Airport Phase 1",
    date: "2026-06-10",
    time: "Morning",
    supervisor: "Vikram Saini",
    totalWorkers: 122,
    presentCount: 114,
    absentCount: 8
  }
];

export const attendanceGallery = [
  {
    id: "GAL-1",
    title: "Metro Sec-62 morning group photo",
    meta: "Captured 08:05 AM by Alok Sharma"
  },
  {
    id: "GAL-2",
    title: "Jewar Airport morning group photo",
    meta: "Captured 07:48 AM by Vikram Saini"
  },
  {
    id: "GAL-3",
    title: "Yamuna E-Way evening remark batch",
    meta: "Reprocessed 06:32 PM by admin desk"
  }
];

export const manualAttendanceRoster = [
  {
    id: "MNL-1",
    worker: "Ramesh Kumar",
    project: "Metro Sec-62 Extension",
    status: "Present"
  },
  {
    id: "MNL-2",
    worker: "Arjun Rawat",
    project: "Metro Sec-62 Extension",
    status: "Present"
  },
  {
    id: "MNL-3",
    worker: "Pooja Devi",
    project: "Jewar Airport Phase 1",
    status: "Absent"
  }
];

export const departmentHeadRecords = [
  {
    id: "DH-101",
    name: "Neha Srivastava",
    email: "neha.srivastava@blarex.io",
    phone: "9810098100",
    specialization: "Procurement",
    status: "Active"
  },
  {
    id: "DH-102",
    name: "Rahul Mehta",
    email: "rahul.mehta@blarex.io",
    phone: "9810098200",
    specialization: "Transport",
    status: "Active"
  },
  {
    id: "DH-103",
    name: "Sonal Arora",
    email: "sonal.arora@blarex.io",
    phone: "9810098300",
    specialization: "Equipment",
    status: "Review"
  }
];
