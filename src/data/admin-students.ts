export type StudentStatus = "active" | "suspended";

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
}

export const studentStatusMeta: Record<StudentStatus, { label: string; badge: string; dot: string }> = {
  active: { label: "Active", badge: "bg-success/12 text-success", dot: "bg-success" },
  suspended: { label: "Suspended", badge: "bg-destructive/12 text-destructive", dot: "bg-destructive" },
};

export const students: StudentRecord[] = [
  { id: "STU-0418", name: "Ananya Mishra", email: "ananya.m@email.com", phone: "+91 98271 11023", city: "Bhubaneswar", course: "Full-Stack Web Development", batch: "full-stack-web-development__morning", status: "active", joined: "12 Apr 2026", feesTotal: 64000, feesPaid: 64000, attendance: 96, courses: ["Full-Stack Web Development", "UI/UX & Product Design"] },
  { id: "STU-0421", name: "Rohit Sahoo", email: "rohit.s@email.com", phone: "+91 90782 44510", city: "Cuttack", course: "Data Science & Machine Learning", batch: "data-science-machine-learning__morning", status: "active", joined: "18 Apr 2026", feesTotal: 82000, feesPaid: 61000, attendance: 88, courses: ["Data Science & Machine Learning"] },
  { id: "STU-0432", name: "Priya Patnaik", email: "priya.p@email.com", phone: "+91 94370 89221", city: "Rourkela", course: "UI/UX & Product Design", batch: "ui-ux-product-design__afternoon", status: "active", joined: "21 Apr 2026", feesTotal: 48000, feesPaid: 48000, attendance: 92, courses: ["UI/UX & Product Design"] },
  { id: "STU-0440", name: "Soumya Ranjan", email: "soumya.r@email.com", phone: "+91 91234 55678", city: "Berhampur", course: "Cloud & DevOps Engineering", batch: "cloud-devops-engineering__morning", status: "active", joined: "02 May 2026", feesTotal: 72000, feesPaid: 36000, attendance: 79, courses: ["Cloud & DevOps Engineering"] },
  { id: "STU-0455", name: "Itishree Sahoo", email: "itishree.s@email.com", phone: "+91 98610 22113", city: "Sambalpur", course: "Digital Marketing & Growth", batch: "digital-marketing-growth__morning", status: "active", joined: "08 May 2026", feesTotal: 36000, feesPaid: 36000, attendance: 90, courses: ["Digital Marketing & Growth"] },
  { id: "STU-0461", name: "Debasish Naik", email: "debasish.n@email.com", phone: "+91 90901 67342", city: "Bhubaneswar", course: "Financial Analytics & Fintech", batch: "financial-analytics-fintech__morning", status: "suspended", joined: "10 May 2026", feesTotal: 58000, feesPaid: 12000, attendance: 54, courses: ["Financial Analytics & Fintech"] },
  { id: "STU-0470", name: "Madhusmita Behera", email: "madhu.b@email.com", phone: "+91 97654 33210", city: "Puri", course: "Full-Stack Web Development", batch: "full-stack-web-development__afternoon", status: "active", joined: "14 May 2026", feesTotal: 64000, feesPaid: 43000, attendance: 85, courses: ["Full-Stack Web Development"] },
  { id: "STU-0483", name: "Kunal Das", email: "kunal.d@email.com", phone: "+91 90123 44556", city: "Cuttack", course: "Data Science & Machine Learning", batch: "data-science-machine-learning__afternoon", status: "active", joined: "19 May 2026", feesTotal: 82000, feesPaid: 82000, attendance: 94, courses: ["Data Science & Machine Learning", "Cloud & DevOps Engineering"] },
  { id: "STU-0491", name: "Riya Mohapatra", email: "riya.m@email.com", phone: "+91 98880 12345", city: "Balasore", course: "UI/UX & Product Design", batch: "ui-ux-product-design__morning", status: "active", joined: "23 May 2026", feesTotal: 48000, feesPaid: 24000, attendance: 81, courses: ["UI/UX & Product Design"] },
  { id: "STU-0502", name: "Aditya Panda", email: "aditya.p@email.com", phone: "+91 91919 28374", city: "Bhubaneswar", course: "Cloud & DevOps Engineering", batch: "cloud-devops-engineering__afternoon", status: "active", joined: "27 May 2026", feesTotal: 72000, feesPaid: 72000, attendance: 97, courses: ["Cloud & DevOps Engineering"] },
  { id: "STU-0514", name: "Sasmita Rout", email: "sasmita.r@email.com", phone: "+91 90000 55667", city: "Angul", course: "Full-Stack Web Development", batch: "full-stack-web-development__morning", status: "active", joined: "30 May 2026", feesTotal: 64000, feesPaid: 64000, attendance: 91, courses: ["Full-Stack Web Development"] },
  { id: "STU-0520", name: "Pratik Mishra", email: "pratik.m@email.com", phone: "+91 98745 66231", city: "Puri", course: "Digital Marketing & Growth", batch: "digital-marketing-growth__afternoon", status: "suspended", joined: "01 Jun 2026", feesTotal: 36000, feesPaid: 0, attendance: 38, courses: ["Digital Marketing & Growth"] },
  { id: "STU-0533", name: "Sneha Acharya", email: "sneha.a@email.com", phone: "+91 90781 22390", city: "Cuttack", course: "Financial Analytics & Fintech", batch: "financial-analytics-fintech__afternoon", status: "active", joined: "05 Jun 2026", feesTotal: 58000, feesPaid: 29000, attendance: 83, courses: ["Financial Analytics & Fintech"] },
  { id: "STU-0540", name: "Manoj Patra", email: "manoj.p@email.com", phone: "+91 96120 88412", city: "Rourkela", course: "Data Science & Machine Learning", batch: "data-science-machine-learning__morning", status: "active", joined: "09 Jun 2026", feesTotal: 82000, feesPaid: 41000, attendance: 87, courses: ["Data Science & Machine Learning"] },
];
