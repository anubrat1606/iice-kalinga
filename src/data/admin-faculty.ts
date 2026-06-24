export type FacultyStatus = "active" | "suspended";

export interface FacultyRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  courses: string[];
  status: FacultyStatus;
  joined: string;
  rating: number;
}

export const facultyStatusMeta: Record<FacultyStatus, { label: string; badge: string; dot: string }> = {
  active: { label: "Active", badge: "bg-success/12 text-success", dot: "bg-success" },
  suspended: { label: "Suspended", badge: "bg-destructive/12 text-destructive", dot: "bg-destructive" },
};

export const departments = ["Technology", "Data & AI", "Design", "Business", "Finance"];

export const faculty: FacultyRecord[] = [
  { id: "FAC-1001", name: "Dr. Meera Nair", email: "meera.nair@iice.edu.in", phone: "+91 98201 11234", department: "Data & AI", designation: "Senior Faculty", courses: ["Data Science & Machine Learning"], status: "active", joined: "10 Jan 2024", rating: 4.9 },
  { id: "FAC-1002", name: "Aakash Verma", email: "aakash.verma@iice.edu.in", phone: "+91 99030 22145", department: "Technology", designation: "Lead Instructor", courses: ["Full-Stack Web Development"], status: "active", joined: "04 Feb 2024", rating: 4.8 },
  { id: "FAC-1003", name: "Sara Iyer", email: "sara.iyer@iice.edu.in", phone: "+91 90041 33890", department: "Design", designation: "Faculty", courses: ["UI/UX & Product Design"], status: "active", joined: "18 Mar 2024", rating: 4.9 },
  { id: "FAC-1004", name: "Nikhil Bose", email: "nikhil.bose@iice.edu.in", phone: "+91 98302 44120", department: "Business", designation: "Faculty", courses: ["Digital Marketing & Growth"], status: "active", joined: "22 Apr 2024", rating: 4.6 },
  { id: "FAC-1005", name: "Rahul Khanna", email: "rahul.khanna@iice.edu.in", phone: "+91 91240 55671", department: "Technology", designation: "Faculty", courses: ["Cloud & DevOps Engineering"], status: "active", joined: "06 May 2024", rating: 4.7 },
  { id: "FAC-1006", name: "Anita Deshpande", email: "anita.d@iice.edu.in", phone: "+91 90909 66712", department: "Finance", designation: "Faculty", courses: ["Financial Analytics & Fintech"], status: "active", joined: "14 Jun 2024", rating: 4.5 },
  { id: "FAC-1007", name: "Vikram Reddy", email: "vikram.reddy@iice.edu.in", phone: "+91 98112 77834", department: "Data & AI", designation: "Visiting Faculty", courses: ["Data Science & Machine Learning"], status: "suspended", joined: "02 Jul 2024", rating: 4.2 },
  { id: "FAC-1008", name: "Pooja Menon", email: "pooja.menon@iice.edu.in", phone: "+91 90071 88945", department: "Design", designation: "Faculty", courses: ["UI/UX & Product Design"], status: "active", joined: "20 Aug 2024", rating: 4.8 },
  { id: "FAC-1009", name: "Suresh Pillai", email: "suresh.pillai@iice.edu.in", phone: "+91 98453 99056", department: "Technology", designation: "Faculty", courses: ["Full-Stack Web Development", "Cloud & DevOps Engineering"], status: "active", joined: "12 Sep 2024", rating: 4.7 },
];
