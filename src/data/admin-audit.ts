export type AuditAction =
  | "create"
  | "update"
  | "delete"
  | "suspend"
  | "publish"
  | "payment"
  | "login"
  | "export"
  | "notify";

export interface AuditEntry {
  id: string;
  actor: string;
  role: string;
  action: AuditAction;
  target: string;
  field?: string;
  before?: string;
  after?: string;
  at: string;
  ip: string;
}

export const auditActionMeta: Record<AuditAction, { label: string; badge: string }> = {
  create: { label: "Create", badge: "bg-success/12 text-success" },
  update: { label: "Update", badge: "bg-info/12 text-info" },
  delete: { label: "Delete", badge: "bg-destructive/12 text-destructive" },
  suspend: { label: "Suspend", badge: "bg-warning/15 text-warning" },
  publish: { label: "Publish", badge: "bg-violet-500/12 text-violet-500" },
  payment: { label: "Payment", badge: "bg-success/12 text-success" },
  login: { label: "Sign-in", badge: "bg-muted text-muted-foreground" },
  export: { label: "Export", badge: "bg-primary/12 text-primary" },
  notify: { label: "Notify", badge: "bg-info/12 text-info" },
};

export const auditLog: AuditEntry[] = [
  { id: "AL-7741", actor: "Priyanka Sahu", role: "Counselor", action: "update", target: "Lead · Rahul Jena", field: "Status", before: "Payment Pending", after: "Enrolled", at: "Today, 10:42 AM", ip: "10.0.4.18" },
  { id: "AL-7740", actor: "System", role: "Razorpay", action: "payment", target: "₹64,000 · Full-Stack Dev", at: "Today, 10:18 AM", ip: "—" },
  { id: "AL-7738", actor: "Admin", role: "Super Admin", action: "suspend", target: "Student · Debasish Naik", field: "Status", before: "Active", after: "Suspended", at: "Today, 9:55 AM", ip: "10.0.4.2" },
  { id: "AL-7735", actor: "Dr. Meera Nair", role: "Faculty", action: "publish", target: "Results · DS Module 4", field: "Visibility", before: "Draft", after: "Published", at: "Today, 9:30 AM", ip: "10.0.5.27" },
  { id: "AL-7731", actor: "Admin", role: "Super Admin", action: "update", target: "Course · Full-Stack Dev", field: "Fees", before: "₹60,000", after: "₹64,000", at: "Yesterday, 6:12 PM", ip: "10.0.4.2" },
  { id: "AL-7728", actor: "Sandeep Rao", role: "Finance", action: "create", target: "Scholarship · M. Das", field: "Amount", before: "—", after: "₹12,000", at: "Yesterday, 4:40 PM", ip: "10.0.6.9" },
  { id: "AL-7724", actor: "Admin", role: "Super Admin", action: "export", target: "Students report (CSV)", at: "Yesterday, 2:05 PM", ip: "10.0.4.2" },
  { id: "AL-7719", actor: "Arjun Mohanty", role: "Counselor", action: "update", target: "Lead · Soumya Ranjan", field: "Owner", before: "Unassigned", after: "Arjun Mohanty", at: "Yesterday, 11:20 AM", ip: "10.0.4.31" },
  { id: "AL-7715", actor: "Admin", role: "Super Admin", action: "delete", target: "Course · Intro to Python (2024)", field: "Status", before: "Archived", after: "Deleted", at: "Yesterday, 10:02 AM", ip: "10.0.4.2" },
  { id: "AL-7710", actor: "Dr. Meera Nair", role: "Faculty", action: "create", target: "Exam · Module 6 Assessment", at: "2 days ago, 5:18 PM", ip: "10.0.5.27" },
  { id: "AL-7704", actor: "Admin", role: "Super Admin", action: "login", target: "Admin console", at: "2 days ago, 9:01 AM", ip: "10.0.4.2" },
  { id: "AL-7698", actor: "Sneha Patra", role: "Counselor", action: "update", target: "Lead · Ananya Pradhan", field: "Status", before: "Interested", after: "Payment Pending", at: "3 days ago, 3:44 PM", ip: "10.0.4.22" },
  { id: "AL-7691", actor: "Sandeep Rao", role: "Finance", action: "payment", target: "Refund ₹8,000 · P. Mishra", field: "Status", before: "Paid", after: "Refunded", at: "3 days ago, 1:10 PM", ip: "10.0.6.9" },
  { id: "AL-7685", actor: "Admin", role: "Super Admin", action: "create", target: "Course · Cloud & DevOps Engineering", at: "4 days ago, 4:25 PM", ip: "10.0.4.2" },
];
