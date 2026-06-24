export const studentProfile = {
  name: "Ishaan Rao",
  roll: "FSWD-2026-0042",
  course: "Full-Stack Web Development",
  batch: "FSWD-2026-A",
  email: "student@iice.dev",
};

export interface StudentExam {
  id: string;
  title: string;
  course: string;
  date: string;
  time: string;
  mode: "Online" | "On-campus";
  venue: string;
  durationMins: number;
  totalMarks: number;
  fee: number;
  registered: boolean;
  seat: string;
}

export const studentExams: StudentExam[] = [
  { id: "EX-2026-061", title: "Module 6 Assessment", course: "Full-Stack Web Development", date: "22 Jun 2026", time: "10:00 AM", mode: "Online", venue: "Online · Proctored", durationMins: 90, totalMarks: 100, fee: 500, registered: true, seat: "ONLINE-042" },
  { id: "EX-2026-070", title: "Capstone Viva", course: "Full-Stack Web Development", date: "05 Jul 2026", time: "11:30 AM", mode: "On-campus", venue: "Bhubaneswar Campus · Lab 3", durationMins: 45, totalMarks: 50, fee: 0, registered: true, seat: "L3-18" },
  { id: "EX-2026-066", title: "Advanced JavaScript", course: "Full-Stack Web Development", date: "18 Jul 2026", time: "2:00 PM", mode: "Online", venue: "Online · Proctored", durationMins: 60, totalMarks: 75, fee: 300, registered: false, seat: "—" },
];

export function getStudentExam(id: string) {
  return studentExams.find((e) => e.id === id) ?? null;
}

export interface StudentResult {
  id: string;
  title: string;
  course: string;
  date: string;
  marks: number;
  total: number;
  grade: string;
  status: "Passed" | "Failed";
}

export const studentResults: StudentResult[] = [
  { id: "EX-2026-052", title: "Module 5 Assessment", course: "Full-Stack Web Development", date: "10 May 2026", marks: 88, total: 100, grade: "A", status: "Passed" },
  { id: "EX-2026-044", title: "Module 4 Assessment", course: "Full-Stack Web Development", date: "12 Apr 2026", marks: 92, total: 100, grade: "A+", status: "Passed" },
  { id: "EX-2026-031", title: "Module 3 Assessment", course: "Full-Stack Web Development", date: "08 Mar 2026", marks: 79, total: 100, grade: "B+", status: "Passed" },
  { id: "EX-2026-019", title: "Module 2 Assessment", course: "Full-Stack Web Development", date: "14 Feb 2026", marks: 84, total: 100, grade: "A", status: "Passed" },
];

export function gradePoint(grade: string) {
  return { "A+": 10, A: 9, "B+": 8, B: 7, C: 6, D: 5 }[grade] ?? 0;
}
