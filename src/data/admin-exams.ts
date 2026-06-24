export type ExamStatus = "scheduled" | "ongoing" | "completed" | "published";

export interface ExamRow {
  id: string;
  title: string;
  course: string;
  date: string;
  time: string;
  mode: "Online" | "On-campus";
  durationMins: number;
  totalMarks: number;
  fee: number;
  registrations: number;
  status: ExamStatus;
}

export const examStatusMeta: Record<ExamStatus, { label: string; badge: string; dot: string }> = {
  scheduled: { label: "Scheduled", badge: "bg-info/12 text-info", dot: "bg-info" },
  ongoing: { label: "Ongoing", badge: "bg-warning/15 text-warning", dot: "bg-warning" },
  completed: { label: "Completed", badge: "bg-primary/12 text-primary", dot: "bg-primary" },
  published: { label: "Results published", badge: "bg-success/12 text-success", dot: "bg-success" },
};

export const exams: ExamRow[] = [
  { id: "EX-2026-061", title: "Module 6 Assessment", course: "Full-Stack Web Development", date: "22 Jun 2026", time: "10:00 AM", mode: "Online", durationMins: 90, totalMarks: 100, fee: 500, registrations: 48, status: "scheduled" },
  { id: "EX-2026-058", title: "Design Critique", course: "UI/UX & Product Design", date: "28 Jun 2026", time: "2:00 PM", mode: "On-campus", durationMins: 120, totalMarks: 100, fee: 0, registrations: 31, status: "scheduled" },
  { id: "EX-2026-052", title: "Module 4 Assessment", course: "Data Science & ML", date: "10 Jun 2026", time: "11:00 AM", mode: "Online", durationMins: 90, totalMarks: 100, fee: 500, registrations: 42, status: "completed" },
  { id: "EX-2026-049", title: "Final Examination", course: "Cloud & DevOps Engineering", date: "05 Jun 2026", time: "10:00 AM", mode: "On-campus", durationMins: 180, totalMarks: 150, fee: 750, registrations: 27, status: "published" },
  { id: "EX-2026-047", title: "Quiz 3 — Campaigns", course: "Digital Marketing & Growth", date: "19 Jun 2026", time: "4:00 PM", mode: "Online", durationMins: 45, totalMarks: 50, fee: 0, registrations: 56, status: "ongoing" },
  { id: "EX-2026-040", title: "Midterm", course: "Financial Analytics & Fintech", date: "16 Jun 2026", time: "10:30 AM", mode: "On-campus", durationMins: 120, totalMarks: 100, fee: 500, registrations: 19, status: "completed" },
];

export interface ExamResult {
  roll: string;
  name: string;
  marks: number;
  grade: string;
}

export const sampleResults: ExamResult[] = [
  { roll: "DS26A-01", name: "Ananya Pradhan", marks: 92, grade: "A+" },
  { roll: "DS26A-02", name: "Rohit Sahoo", marks: 78, grade: "B+" },
  { roll: "DS26A-03", name: "Priya Patnaik", marks: 88, grade: "A" },
  { roll: "DS26A-04", name: "Kunal Das", marks: 64, grade: "B" },
  { roll: "DS26A-05", name: "Soumya Ranjan", marks: 71, grade: "B+" },
  { roll: "DS26A-06", name: "Itishree Sahoo", marks: 95, grade: "A+" },
  { roll: "DS26A-07", name: "Debasish Naik", marks: 48, grade: "C" },
  { roll: "DS26A-08", name: "Madhusmita Behera", marks: 83, grade: "A" },
];
