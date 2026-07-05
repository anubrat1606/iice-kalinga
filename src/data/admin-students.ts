export type StudentStatus = "active" | "suspended";

export interface Installment {
  id: string;
  label: string;
  amount: number;
  dueDate: string; // YYYY-MM-DD
  status: "pending" | "paid";
  paidDate?: string;
  paymentId?: string;
}

export interface StudentRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  course: string;
  batch: string;
  status: StudentStatus;
  joined: string;
  feesTotal: number;
  feesPaid: number;
  attendance: number;
  courses: string[];
  installments?: Installment[];
}

export const studentStatusMeta: Record<StudentStatus, { label: string; badge: string; dot: string }> = {
  active: { label: "Active", badge: "bg-success/12 text-success", dot: "bg-success" },
  suspended: { label: "Suspended", badge: "bg-destructive/12 text-destructive", dot: "bg-destructive" },
};

export const students: StudentRecord[] = [
  { id: "STU-0418", name: "Ananya Mishra", email: "ananya.m@email.com", phone: "+91 98271 11023", city: "Bhilai", course: "DCA – Diploma in Computer Applications", batch: "dca__morning", status: "active", joined: "12 Apr 2026", feesTotal: 18000, feesPaid: 18000, attendance: 96, courses: ["DCA – Diploma in Computer Applications"] },
  { id: "STU-0421", name: "Rohit Sahoo", email: "rohit.s@email.com", phone: "+91 90782 44510", city: "Durg", course: "PGDCA – PG Diploma in Computer Applications", batch: "pgdca__morning", status: "active", joined: "18 Apr 2026", feesTotal: 22000, feesPaid: 11000, attendance: 88, courses: ["PGDCA – PG Diploma in Computer Applications"] },
  { id: "STU-0432", name: "Priya Patnaik", email: "priya.p@email.com", phone: "+91 94370 89221", city: "Raipur", course: "Tally with GST", batch: "tally-gst__afternoon", status: "active", joined: "21 Apr 2026", feesTotal: 5500, feesPaid: 5500, attendance: 92, courses: ["Tally with GST"] },
  { id: "STU-0440", name: "Soumya Ranjan", email: "soumya.r@email.com", phone: "+91 91234 55678", city: "Bhilai", course: "Python Programming", batch: "python-programming__morning", status: "active", joined: "02 May 2026", feesTotal: 5000, feesPaid: 2500, attendance: 79, courses: ["Python Programming"] },
  { id: "STU-0455", name: "Itishree Sahoo", email: "itishree.s@email.com", phone: "+91 98610 22113", city: "Durg", course: "Web Development", batch: "web-development__morning", status: "active", joined: "08 May 2026", feesTotal: 6000, feesPaid: 6000, attendance: 90, courses: ["Web Development"] },
  { id: "STU-0461", name: "Debasish Naik", email: "debasish.n@email.com", phone: "+91 90901 67342", city: "Bhilai", course: "BCA – Bachelor of Computer Applications", batch: "bca__morning", status: "suspended", joined: "10 May 2026", feesTotal: 35000, feesPaid: 8000, attendance: 54, courses: ["BCA – Bachelor of Computer Applications"] },
  { id: "STU-0470", name: "Madhusmita Behera", email: "madhu.b@email.com", phone: "+91 97654 33210", city: "Raipur", course: "DCA – Diploma in Computer Applications", batch: "dca__afternoon", status: "active", joined: "14 May 2026", feesTotal: 18000, feesPaid: 12000, attendance: 85, courses: ["DCA – Diploma in Computer Applications"] },
  { id: "STU-0483", name: "Kunal Das", email: "kunal.d@email.com", phone: "+91 90123 44556", city: "Durg", course: "M.Sc. IT – Master of Science in Information Technology", batch: "msc-it__afternoon", status: "active", joined: "19 May 2026", feesTotal: 40000, feesPaid: 40000, attendance: 94, courses: ["M.Sc. IT – Master of Science in Information Technology"] },
  { id: "STU-0491", name: "Riya Mohapatra", email: "riya.m@email.com", phone: "+91 98880 12345", city: "Bhilai", course: "Graphic Designing Fundamentals", batch: "graphic-designing__morning", status: "active", joined: "23 May 2026", feesTotal: 6000, feesPaid: 3000, attendance: 81, courses: ["Graphic Designing Fundamentals"] },
  { id: "STU-0502", name: "Aditya Panda", email: "aditya.p@email.com", phone: "+91 91919 28374", city: "Bhilai", course: "MS Office Professional Training", batch: "ms-office__afternoon", status: "active", joined: "27 May 2026", feesTotal: 3000, feesPaid: 3000, attendance: 97, courses: ["MS Office Professional Training"] },
  { id: "STU-0514", name: "Sasmita Rout", email: "sasmita.r@email.com", phone: "+91 90000 55667", city: "Durg", course: "PGDCA – PG Diploma in Computer Applications", batch: "pgdca__morning", status: "active", joined: "30 May 2026", feesTotal: 22000, feesPaid: 22000, attendance: 91, courses: ["PGDCA – PG Diploma in Computer Applications"] },
  { id: "STU-0520", name: "Pratik Mishra", email: "pratik.m@email.com", phone: "+91 98745 66231", city: "Bhilai", course: "Basic Computer Certification", batch: "basic-computer__afternoon", status: "suspended", joined: "01 Jun 2026", feesTotal: 2000, feesPaid: 0, attendance: 38, courses: ["Basic Computer Certification"] },
  { id: "STU-0533", name: "Sneha Acharya", email: "sneha.a@email.com", phone: "+91 90781 22390", city: "Raipur", course: "Java Programming", batch: "java-programming__afternoon", status: "active", joined: "05 Jun 2026", feesTotal: 5000, feesPaid: 2500, attendance: 83, courses: ["Java Programming"] },
  { id: "STU-0540", name: "Manoj Patra", email: "manoj.p@email.com", phone: "+91 96120 88412", city: "Durg", course: "BCA – Bachelor of Computer Applications", batch: "bca__morning", status: "active", joined: "09 Jun 2026", feesTotal: 35000, feesPaid: 17500, attendance: 87, courses: ["BCA – Bachelor of Computer Applications"] },
];
