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

export const departments = ["University Programs", "Programming & Development", "Accounting & Office", "Designing & DTP", "Certification"];

export const faculty: FacultyRecord[] = [
  { id: "FAC-1001", name: "Dr. Meera Nair", email: "faculty@iice.dev", phone: "+91 98201 11234", department: "University Programs", designation: "Senior Faculty", courses: ["DCA – Diploma in Computer Applications", "PGDCA – PG Diploma in Computer Applications"], status: "active", joined: "10 Jan 2024", rating: 4.9 },
  { id: "FAC-1002", name: "Aakash Verma", email: "aakash.verma@iicekalinga.com", phone: "+91 99030 22145", department: "Programming & Development", designation: "Lead Instructor", courses: ["Python Programming", "Java Programming"], status: "active", joined: "04 Feb 2024", rating: 4.8 },
  { id: "FAC-1003", name: "Sara Iyer", email: "sara.iyer@iicekalinga.com", phone: "+91 90041 33890", department: "Designing & DTP", designation: "Faculty", courses: ["Graphic Designing Fundamentals", "Adobe Photoshop"], status: "active", joined: "18 Mar 2024", rating: 4.9 },
  { id: "FAC-1004", name: "Nikhil Bose", email: "nikhil.bose@iicekalinga.com", phone: "+91 98302 44120", department: "Accounting & Office", designation: "Faculty", courses: ["Tally with GST", "MS Office Professional Training"], status: "active", joined: "22 Apr 2024", rating: 4.6 },
  { id: "FAC-1005", name: "Rahul Khanna", email: "rahul.khanna@iicekalinga.com", phone: "+91 91240 55671", department: "Programming & Development", designation: "Faculty", courses: ["Web Development", "Database Management – SQL"], status: "active", joined: "06 May 2024", rating: 4.7 },
  { id: "FAC-1006", name: "Anita Deshpande", email: "anita.d@iicekalinga.com", phone: "+91 90909 66712", department: "Accounting & Office", designation: "Faculty", courses: ["Computer Accounting", "Business Documentation"], status: "active", joined: "14 Jun 2024", rating: 4.5 },
  { id: "FAC-1007", name: "Vikram Reddy", email: "vikram.reddy@iicekalinga.com", phone: "+91 98112 77834", department: "University Programs", designation: "Visiting Faculty", courses: ["BCA – Bachelor of Computer Applications"], status: "suspended", joined: "02 Jul 2024", rating: 4.2 },
  { id: "FAC-1008", name: "Pooja Menon", email: "pooja.menon@iicekalinga.com", phone: "+91 90071 88945", department: "Designing & DTP", designation: "Faculty", courses: ["Desktop Publishing – DTP", "CorelDRAW"], status: "active", joined: "20 Aug 2024", rating: 4.8 },
  { id: "FAC-1009", name: "Suresh Pillai", email: "suresh.pillai@iicekalinga.com", phone: "+91 98453 99056", department: "Programming & Development", designation: "Faculty", courses: ["C Programming", "C++ Programming", "Advanced Programming Certification"], status: "active", joined: "12 Sep 2024", rating: 4.7 },
];
