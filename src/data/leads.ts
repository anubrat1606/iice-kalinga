import type { LeadStatus } from "@/config/site";

export const leadStatusMeta: Record<
  LeadStatus,
  { label: string; badge: string; dot: string; ring: string }
> = {
  new: { label: "New", badge: "bg-info/12 text-info", dot: "bg-info", ring: "ring-info/30" },
  contacted: { label: "Contacted", badge: "bg-primary/12 text-primary", dot: "bg-primary", ring: "ring-primary/30" },
  interested: { label: "Interested", badge: "bg-violet-500/12 text-violet-500", dot: "bg-violet-500", ring: "ring-violet-500/30" },
  follow_up: { label: "Follow-Up", badge: "bg-warning/12 text-warning", dot: "bg-warning", ring: "ring-warning/30" },
  payment_pending: { label: "Payment Pending", badge: "bg-fuchsia-500/12 text-fuchsia-500", dot: "bg-fuchsia-500", ring: "ring-fuchsia-500/30" },
  enrolled: { label: "Enrolled", badge: "bg-success/12 text-success", dot: "bg-success", ring: "ring-success/30" },
  rejected: { label: "Rejected", badge: "bg-destructive/12 text-destructive", dot: "bg-destructive", ring: "ring-destructive/30" },
};

export const counselors = ["Priyanka Sahu", "Arjun Mohanty", "Sneha Patra"];

export type LeadEventType = "created" | "status" | "note" | "call" | "assignment" | "whatsapp";

export interface LeadEvent {
  id: string;
  type: LeadEventType;
  text: string;
  by: string;
  at: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  city: string;
  course: string;
  status: LeadStatus;
  source: "Website" | "WhatsApp" | "Referral" | "Walk-in" | "Instagram";
  assignedTo: string | null;
  score: number;
  value: number;
  createdAt: string;
  lastActivity: string;
  events: LeadEvent[];
}

export const leads: Lead[] = [
  {
    id: "LD-20260616-A1F2",
    name: "Rahul Jena",
    phone: "+91 98271 11023",
    email: "rahul.jena@email.com",
    city: "Bhubaneswar",
    course: "Full-Stack Web Development",
    status: "enrolled",
    source: "Website",
    assignedTo: "Priyanka Sahu",
    score: 92,
    value: 64000,
    createdAt: "2026-06-12",
    lastActivity: "8 minutes ago",
    events: [
      { id: "e1", type: "status", text: "Marked as Enrolled — payment confirmed", by: "Priyanka Sahu", at: "8 minutes ago" },
      { id: "e2", type: "call", text: "Call completed (6m 12s) — confirmed batch timing", by: "Priyanka Sahu", at: "2 hours ago" },
      { id: "e3", type: "note", text: "Very keen, wants weekend cohort. Eligible for early-bird.", by: "Priyanka Sahu", at: "Yesterday" },
      { id: "e4", type: "whatsapp", text: "Sent course brochure on WhatsApp", by: "System", at: "2 days ago" },
      { id: "e5", type: "created", text: "Lead created from website inquiry", by: "System", at: "4 days ago" },
    ],
  },
  {
    id: "LD-20260616-B7K9",
    name: "Ananya Pradhan",
    phone: "+91 90782 44510",
    email: "ananya.p@email.com",
    city: "Cuttack",
    course: "UI/UX & Product Design",
    status: "payment_pending",
    source: "Instagram",
    assignedTo: "Sneha Patra",
    score: 78,
    value: 48000,
    createdAt: "2026-06-14",
    lastActivity: "40 minutes ago",
    events: [
      { id: "e1", type: "status", text: "Moved to Payment Pending — link shared", by: "Sneha Patra", at: "40 minutes ago" },
      { id: "e2", type: "note", text: "Comparing with another institute. Sent placement report.", by: "Sneha Patra", at: "3 hours ago" },
      { id: "e3", type: "created", text: "Lead created from Instagram DM", by: "System", at: "3 days ago" },
    ],
  },
  {
    id: "LD-20260615-C3M1",
    name: "Soumya Ranjan",
    phone: "+91 94370 89221",
    email: "soumya.r@email.com",
    city: "Rourkela",
    course: "Data Science & Machine Learning",
    status: "follow_up",
    source: "Referral",
    assignedTo: "Arjun Mohanty",
    score: 71,
    value: 82000,
    createdAt: "2026-06-10",
    lastActivity: "2 hours ago",
    events: [
      { id: "e1", type: "call", text: "Follow-up scheduled for tomorrow 11 AM", by: "Arjun Mohanty", at: "2 hours ago" },
      { id: "e2", type: "note", text: "Needs to discuss EMI options with family.", by: "Arjun Mohanty", at: "Yesterday" },
      { id: "e3", type: "created", text: "Referred by an existing student", by: "System", at: "1 week ago" },
    ],
  },
  {
    id: "LD-20260615-D8N4",
    name: "Itishree Sahoo",
    phone: "+91 91234 55678",
    email: "itishree.s@email.com",
    city: "Berhampur",
    course: "Digital Marketing & Growth",
    status: "interested",
    source: "Website",
    assignedTo: "Priyanka Sahu",
    score: 64,
    value: 36000,
    createdAt: "2026-06-13",
    lastActivity: "5 hours ago",
    events: [
      { id: "e1", type: "note", text: "Asked about portfolio outcomes — shared samples.", by: "Priyanka Sahu", at: "5 hours ago" },
      { id: "e2", type: "created", text: "Lead created from website inquiry", by: "System", at: "4 days ago" },
    ],
  },
  {
    id: "LD-20260614-E2P7",
    name: "Debasish Naik",
    phone: "+91 98610 22113",
    email: "debasish.n@email.com",
    city: "Sambalpur",
    course: "Cloud & DevOps Engineering",
    status: "contacted",
    source: "WhatsApp",
    assignedTo: "Arjun Mohanty",
    score: 55,
    value: 72000,
    createdAt: "2026-06-15",
    lastActivity: "1 day ago",
    events: [
      { id: "e1", type: "whatsapp", text: "Replied on WhatsApp — wants a callback", by: "Arjun Mohanty", at: "1 day ago" },
      { id: "e2", type: "created", text: "Lead created from WhatsApp", by: "System", at: "2 days ago" },
    ],
  },
  {
    id: "LD-20260613-F5Q2",
    name: "Madhusmita Behera",
    phone: "+91 90901 67342",
    email: "madhu.b@email.com",
    city: "Bhubaneswar",
    course: "Financial Analytics & Fintech",
    status: "new",
    source: "Website",
    assignedTo: null,
    score: 41,
    value: 58000,
    createdAt: "2026-06-16",
    lastActivity: "3 hours ago",
    events: [
      { id: "e1", type: "created", text: "Lead created from website inquiry — awaiting assignment", by: "System", at: "3 hours ago" },
    ],
  },
  {
    id: "LD-20260613-G9R6",
    name: "Pratik Mishra",
    phone: "+91 97654 33210",
    email: "pratik.m@email.com",
    city: "Puri",
    course: "Full-Stack Web Development",
    status: "new",
    source: "Walk-in",
    assignedTo: null,
    score: 38,
    value: 64000,
    createdAt: "2026-06-16",
    lastActivity: "6 hours ago",
    events: [
      { id: "e1", type: "created", text: "Walk-in inquiry logged at front desk", by: "Reception", at: "6 hours ago" },
    ],
  },
  {
    id: "LD-20260611-H4S8",
    name: "Sneha Acharya",
    phone: "+91 90123 44556",
    email: "sneha.a@email.com",
    city: "Cuttack",
    course: "Data Science & Machine Learning",
    status: "rejected",
    source: "Instagram",
    assignedTo: "Sneha Patra",
    score: 22,
    value: 82000,
    createdAt: "2026-06-08",
    lastActivity: "3 days ago",
    events: [
      { id: "e1", type: "status", text: "Marked Rejected — chose a different city", by: "Sneha Patra", at: "3 days ago" },
      { id: "e2", type: "created", text: "Lead created from Instagram", by: "System", at: "1 week ago" },
    ],
  },
  {
    id: "LD-20260610-I7T3",
    name: "Kunal Das",
    phone: "+91 98880 12345",
    email: "kunal.d@email.com",
    city: "Bhubaneswar",
    course: "UI/UX & Product Design",
    status: "interested",
    source: "Referral",
    assignedTo: "Priyanka Sahu",
    score: 69,
    value: 48000,
    createdAt: "2026-06-09",
    lastActivity: "1 day ago",
    events: [
      { id: "e1", type: "call", text: "Discussed curriculum and mentors", by: "Priyanka Sahu", at: "1 day ago" },
      { id: "e2", type: "created", text: "Referred by alumnus", by: "System", at: "1 week ago" },
    ],
  },
  {
    id: "LD-20260609-J1U9",
    name: "Riya Mohapatra",
    phone: "+91 91919 28374",
    email: "riya.m@email.com",
    city: "Balasore",
    course: "Digital Marketing & Growth",
    status: "follow_up",
    source: "Website",
    assignedTo: "Arjun Mohanty",
    score: 58,
    value: 36000,
    createdAt: "2026-06-07",
    lastActivity: "2 days ago",
    events: [
      { id: "e1", type: "note", text: "Wants demo class before deciding.", by: "Arjun Mohanty", at: "2 days ago" },
      { id: "e2", type: "created", text: "Lead created from website inquiry", by: "System", at: "10 days ago" },
    ],
  },
  {
    id: "LD-20260608-K6V2",
    name: "Aditya Panda",
    phone: "+91 90000 55667",
    email: "aditya.p@email.com",
    city: "Bhubaneswar",
    course: "Cloud & DevOps Engineering",
    status: "contacted",
    source: "WhatsApp",
    assignedTo: "Sneha Patra",
    score: 49,
    value: 72000,
    createdAt: "2026-06-11",
    lastActivity: "4 days ago",
    events: [
      { id: "e1", type: "whatsapp", text: "Shared fee structure on WhatsApp", by: "Sneha Patra", at: "4 days ago" },
      { id: "e2", type: "created", text: "Lead created from WhatsApp", by: "System", at: "5 days ago" },
    ],
  },
  {
    id: "LD-20260607-L3W5",
    name: "Sasmita Rout",
    phone: "+91 98745 66231",
    email: "sasmita.r@email.com",
    city: "Angul",
    course: "Full-Stack Web Development",
    status: "enrolled",
    source: "Website",
    assignedTo: "Priyanka Sahu",
    score: 88,
    value: 64000,
    createdAt: "2026-06-05",
    lastActivity: "6 days ago",
    events: [
      { id: "e1", type: "status", text: "Enrolled — invoice generated", by: "Priyanka Sahu", at: "6 days ago" },
      { id: "e2", type: "created", text: "Lead created from website inquiry", by: "System", at: "2 weeks ago" },
    ],
  },
];
