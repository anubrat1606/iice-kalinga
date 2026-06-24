export const facultyStats = [
  { key: "classes", label: "Classes today", value: "3" },
  { key: "students", label: "Students", value: "128" },
  { key: "pending", label: "Pending reviews", value: "7" },
  { key: "attendance", label: "To mark", value: "2" },
];

export const todaysClasses = [
  { id: "c1", time: "10:00 AM", course: "Data Science & ML", batch: "DS-2026-A", room: "Lab 3", status: "now" },
  { id: "c2", time: "12:30 PM", course: "Data Science & ML", batch: "DS-2026-B", room: "Lab 1", status: "upcoming" },
  { id: "c3", time: "3:00 PM", course: "Python Foundations", batch: "PY-2026", room: "Hall A", status: "upcoming" },
];

export const pendingSubmissions = [
  { id: "s1", student: "Ananya Pradhan", assignment: "Assignment 4 · Regression", course: "Data Science & ML", at: "2h ago" },
  { id: "s2", student: "Rohit Sahoo", assignment: "Lab Report · Clustering", course: "Data Science & ML", at: "5h ago" },
  { id: "s3", student: "Priya Patnaik", assignment: "Quiz 3 retake", course: "Python Foundations", at: "Yesterday" },
  { id: "s4", student: "Kunal Das", assignment: "Assignment 4 · Regression", course: "Data Science & ML", at: "Yesterday" },
];

export interface RosterStudent {
  id: string;
  name: string;
  roll: string;
  batchId: string;
  attendance: number;
  avgScore: number;
}

export const batches = [
  { id: "ds-a", label: "DS-2026-A", course: "Data Science & ML" },
  { id: "ds-b", label: "DS-2026-B", course: "Data Science & ML" },
  { id: "py", label: "PY-2026", course: "Python Foundations" },
];

export const roster: RosterStudent[] = [
  { id: "r1", name: "Ananya Pradhan", roll: "DS26A-01", batchId: "ds-a", attendance: 96, avgScore: 88 },
  { id: "r2", name: "Rohit Sahoo", roll: "DS26A-02", batchId: "ds-a", attendance: 92, avgScore: 81 },
  { id: "r3", name: "Priya Patnaik", roll: "DS26A-03", batchId: "ds-a", attendance: 88, avgScore: 90 },
  { id: "r4", name: "Kunal Das", roll: "DS26A-04", batchId: "ds-a", attendance: 74, avgScore: 67 },
  { id: "r5", name: "Soumya Ranjan", roll: "DS26A-05", batchId: "ds-a", attendance: 98, avgScore: 85 },
  { id: "r6", name: "Itishree Sahoo", roll: "DS26A-06", batchId: "ds-a", attendance: 91, avgScore: 79 },
  { id: "r7", name: "Debasish Naik", roll: "DS26A-07", batchId: "ds-a", attendance: 83, avgScore: 72 },
  { id: "r8", name: "Madhusmita Behera", roll: "DS26A-08", batchId: "ds-a", attendance: 95, avgScore: 93 },
  { id: "r9", name: "Aditya Panda", roll: "DS26A-09", batchId: "ds-a", attendance: 69, avgScore: 58 },
  { id: "r10", name: "Riya Mohapatra", roll: "DS26A-10", batchId: "ds-a", attendance: 90, avgScore: 84 },
  { id: "r11", name: "Sasmita Rout", roll: "DS26A-11", batchId: "ds-a", attendance: 87, avgScore: 76 },
  { id: "r12", name: "Pratik Mishra", roll: "DS26A-12", batchId: "ds-a", attendance: 93, avgScore: 82 },
  { id: "r13", name: "Sneha Mohanty", roll: "DS26B-01", batchId: "ds-b", attendance: 94, avgScore: 86 },
  { id: "r14", name: "Arjun Behera", roll: "DS26B-02", batchId: "ds-b", attendance: 81, avgScore: 70 },
  { id: "r15", name: "Lipsa Dash", roll: "DS26B-03", batchId: "ds-b", attendance: 97, avgScore: 91 },
  { id: "r16", name: "Manish Kar", roll: "DS26B-04", batchId: "ds-b", attendance: 72, avgScore: 64 },
  { id: "r17", name: "Tanvi Routray", roll: "DS26B-05", batchId: "ds-b", attendance: 89, avgScore: 80 },
  { id: "r18", name: "Sourav Jena", roll: "DS26B-06", batchId: "ds-b", attendance: 85, avgScore: 77 },
  { id: "r19", name: "Bhabani Sahu", roll: "PY26-01", batchId: "py", attendance: 99, avgScore: 95 },
  { id: "r20", name: "Gourav Swain", roll: "PY26-02", batchId: "py", attendance: 78, avgScore: 69 },
  { id: "r21", name: "Anwesha Mishra", roll: "PY26-03", batchId: "py", attendance: 92, avgScore: 83 },
  { id: "r22", name: "Rakesh Barik", roll: "PY26-04", batchId: "py", attendance: 64, avgScore: 55 },
  { id: "r23", name: "Smruti Pati", roll: "PY26-05", batchId: "py", attendance: 90, avgScore: 87 },
  { id: "r24", name: "Aman Tripathy", roll: "PY26-06", batchId: "py", attendance: 88, avgScore: 74 },
];

export interface FacultyClass {
  id: string;
  course: string;
  batch: string;
  students: number;
  schedule: string;
  room: string;
  mode: "On-campus" | "Online";
  progress: number;
  nextSession: string;
}

export const facultyClasses: FacultyClass[] = [
  { id: "cl1", course: "Data Science & ML", batch: "DS-2026-A", students: 12, schedule: "Mon · Wed · Fri, 10:00 AM", room: "Lab 3", mode: "On-campus", progress: 68, nextSession: "Tomorrow, 10:00 AM" },
  { id: "cl2", course: "Data Science & ML", batch: "DS-2026-B", students: 6, schedule: "Mon · Wed · Fri, 12:30 PM", room: "Lab 1", mode: "On-campus", progress: 61, nextSession: "Tomorrow, 12:30 PM" },
  { id: "cl3", course: "Python Foundations", batch: "PY-2026", students: 6, schedule: "Tue · Thu, 3:00 PM", room: "Hall A", mode: "On-campus", progress: 82, nextSession: "Thu, 3:00 PM" },
  { id: "cl4", course: "Advanced ML Workshop", batch: "ML-2026-W", students: 18, schedule: "Sat, 11:00 AM", room: "Online", mode: "Online", progress: 40, nextSession: "Sat, 11:00 AM" },
];

export interface FacultyResource {
  id: string;
  name: string;
  type: "PDF" | "PPT" | "DOCX" | "Video" | "Link";
  size: string;
  course: string;
  uploadedAt: string;
  downloads: number;
}

export const facultyResources: FacultyResource[] = [
  { id: "rs1", name: "Linear Regression — Lecture Notes", type: "PDF", size: "2.4 MB", course: "Data Science & ML", uploadedAt: "18 Jun 2026", downloads: 41 },
  { id: "rs2", name: "Clustering Algorithms (slides)", type: "PPT", size: "5.1 MB", course: "Data Science & ML", uploadedAt: "15 Jun 2026", downloads: 38 },
  { id: "rs3", name: "Pandas Cheat-Sheet", type: "PDF", size: "1.2 MB", course: "Python Foundations", uploadedAt: "12 Jun 2026", downloads: 57 },
  { id: "rs4", name: "Model Evaluation Walkthrough", type: "Video", size: "22:10", course: "Data Science & ML", uploadedAt: "10 Jun 2026", downloads: 29 },
  { id: "rs5", name: "Assignment 4 Brief", type: "DOCX", size: "640 KB", course: "Data Science & ML", uploadedAt: "08 Jun 2026", downloads: 33 },
  { id: "rs6", name: "Reference Notebook Repository", type: "Link", size: "Link", course: "Python Foundations", uploadedAt: "05 Jun 2026", downloads: 64 },
];

export interface FacultyAssignment {
  id: string;
  title: string;
  course: string;
  batch: string;
  dueDate: string;
  points: number;
  submissions: number;
  total: number;
  status: "open" | "grading" | "closed";
}

export const facultyAssignments: FacultyAssignment[] = [
  { id: "as1", title: "Assignment 4 · Regression", course: "Data Science & ML", batch: "DS-2026-A", dueDate: "25 Jun 2026", points: 100, submissions: 9, total: 12, status: "open" },
  { id: "as2", title: "Lab Report · Clustering", course: "Data Science & ML", batch: "DS-2026-B", dueDate: "23 Jun 2026", points: 50, submissions: 6, total: 6, status: "grading" },
  { id: "as3", title: "Quiz 3 · Supervised Learning", course: "Data Science & ML", batch: "DS-2026-A", dueDate: "20 Jun 2026", points: 30, submissions: 12, total: 12, status: "closed" },
  { id: "as4", title: "Python Mini-Project", course: "Python Foundations", batch: "PY-2026", dueDate: "28 Jun 2026", points: 100, submissions: 2, total: 6, status: "open" },
  { id: "as5", title: "Notebook Exercises · Pandas", course: "Python Foundations", batch: "PY-2026", dueDate: "18 Jun 2026", points: 40, submissions: 6, total: 6, status: "closed" },
];
