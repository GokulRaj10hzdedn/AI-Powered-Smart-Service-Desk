export const APP_NAME = "AI Smart Service Desk";

export const USER_ROLES = {
  USER: "user",
  AGENT: "agent",
  ADMIN: "admin",
};

export const DEPARTMENTS = {
  IT: "IT",
  HR: "HR",
  FACILITIES: "Facilities",
};

export const TICKET_STATUS_COLORS = {
  Open: "bg-red-100 text-red-700",
  Assigned: "bg-blue-100 text-blue-700",
  "In Progress": "bg-orange-100 text-orange-700",
  "Waiting for User": "bg-yellow-100 text-yellow-700",
  Escalated: "bg-purple-100 text-purple-700",
  Resolved: "bg-green-100 text-green-700",
  Closed: "bg-green-100 text-green-700",
};

export const SLA_STATUS_COLORS = {
  "SLA Active": "bg-green-100 text-green-700",
  "SLA Near Breach": "bg-yellow-100 text-yellow-700",
  "SLA Breached": "bg-red-100 text-red-700",
  "SLA Completed": "bg-blue-100 text-blue-700",
};