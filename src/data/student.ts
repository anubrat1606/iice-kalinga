export type LessonType = "video" | "reading" | "resource" | "quiz";

export interface Lesson {
  id: string;
  title: string;
  type: LessonType;
  duration: string;
  completed: boolean;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
}

export interface EnrolledCourse {
  slug: string;
  title: string;
  category: string;
  thumbnail: string;
  instructor: string;
  progress: number;
  completedLessons: number;
  totalLessons: number;
  nextLesson: string;
}

export const enrolledCourses: EnrolledCourse[] = [
  {
    slug: "full-stack-web-development",
    title: "Full-Stack Web Development",
    category: "Technology",
    thumbnail: "https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?auto=format&fit=crop&w=1200&q=80",
    instructor: "Aakash Verma",
    progress: 82,
    completedLessons: 41,
    totalLessons: 50,
    nextLesson: "Authentication with JWT",
  },
  {
    slug: "ui-ux-product-design",
    title: "UI/UX & Product Design",
    category: "Design",
    thumbnail: "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80",
    instructor: "Sara Iyer",
    progress: 46,
    completedLessons: 18,
    totalLessons: 39,
    nextLesson: "Designing accessible color systems",
  },
  {
    slug: "digital-marketing-growth",
    title: "Digital Marketing & Growth",
    category: "Business",
    thumbnail: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    instructor: "Nikhil Bose",
    progress: 12,
    completedLessons: 4,
    totalLessons: 32,
    nextLesson: "Setting up your first ad campaign",
  },
];

const fullStackCurriculum: Module[] = [
  {
    id: "m1",
    title: "Foundations & Tooling",
    lessons: [
      { id: "l1", title: "Course introduction", type: "video", duration: "8m", completed: true },
      { id: "l2", title: "Setting up your environment", type: "reading", duration: "12m", completed: true },
      { id: "l3", title: "Modern JavaScript essentials", type: "video", duration: "34m", completed: true },
      { id: "l4", title: "Starter project files", type: "resource", duration: "PDF", completed: true },
    ],
  },
  {
    id: "m2",
    title: "Building with React",
    lessons: [
      { id: "l5", title: "Components & props", type: "video", duration: "28m", completed: true },
      { id: "l6", title: "State & effects", type: "video", duration: "31m", completed: true },
      { id: "l7", title: "Data fetching patterns", type: "reading", duration: "18m", completed: true },
      { id: "l8", title: "Module 2 checkpoint", type: "quiz", duration: "10 Qs", completed: true },
    ],
  },
  {
    id: "m3",
    title: "APIs & Databases",
    lessons: [
      { id: "l9", title: "REST API design", type: "video", duration: "26m", completed: true },
      { id: "l10", title: "Working with MongoDB", type: "video", duration: "29m", completed: true },
      { id: "l11", title: "Authentication with JWT", type: "video", duration: "33m", completed: false },
      { id: "l12", title: "Secure sessions cheat-sheet", type: "resource", duration: "PDF", completed: false },
    ],
  },
  {
    id: "m4",
    title: "Shipping to Production",
    lessons: [
      { id: "l13", title: "Deploying to the cloud", type: "video", duration: "24m", completed: false },
      { id: "l14", title: "Performance & monitoring", type: "reading", duration: "16m", completed: false },
      { id: "l15", title: "Capstone project brief", type: "resource", duration: "PDF", completed: false },
      { id: "l16", title: "Final assessment", type: "quiz", duration: "20 Qs", completed: false },
    ],
  },
];

const genericCurriculum: Module[] = [
  {
    id: "m1",
    title: "Getting Started",
    lessons: [
      { id: "l1", title: "Welcome & overview", type: "video", duration: "9m", completed: true },
      { id: "l2", title: "Core principles", type: "reading", duration: "14m", completed: true },
      { id: "l3", title: "Toolkit & resources", type: "resource", duration: "PDF", completed: false },
    ],
  },
  {
    id: "m2",
    title: "Hands-on Practice",
    lessons: [
      { id: "l4", title: "Your first project", type: "video", duration: "27m", completed: false },
      { id: "l5", title: "Common pitfalls", type: "reading", duration: "12m", completed: false },
      { id: "l6", title: "Module checkpoint", type: "quiz", duration: "8 Qs", completed: false },
    ],
  },
];

const curriculumBySlug: Record<string, Module[]> = {
  "full-stack-web-development": fullStackCurriculum,
};

export function getCurriculum(slug: string): Module[] {
  return curriculumBySlug[slug] ?? genericCurriculum;
}

export function getEnrolledCourse(slug: string) {
  return enrolledCourses.find((c) => c.slug === slug) ?? null;
}

export const upcomingExams = [
  { id: "e1", title: "Module 6 Assessment", course: "Full-Stack Web Development", date: "22 Jun 2026", time: "10:00 AM", mode: "Online", days: 3 },
  { id: "e2", title: "Design Critique", course: "UI/UX & Product Design", date: "28 Jun 2026", time: "2:00 PM", mode: "On-campus", days: 9 },
];

export const attendanceByCourse = [
  { course: "Full-Stack Web Development", present: 46, total: 48, pct: 96 },
  { course: "UI/UX & Product Design", present: 22, total: 26, pct: 85 },
  { course: "Digital Marketing & Growth", present: 9, total: 12, pct: 75 },
];

export const overallAttendance = 92;

export interface AttendanceSession {
  id: string;
  date: string;
  time: string;
  course: string;
  topic: string;
  status: "present" | "absent" | "late";
}

export const attendanceLog: AttendanceSession[] = [
  { id: "a1", date: "20 Jun 2026", time: "10:00 AM", course: "Full-Stack Web Development", topic: "Authentication with JWT", status: "present" },
  { id: "a2", date: "19 Jun 2026", time: "2:00 PM", course: "UI/UX & Product Design", topic: "Designing accessible color systems", status: "present" },
  { id: "a3", date: "18 Jun 2026", time: "10:00 AM", course: "Full-Stack Web Development", topic: "Working with MongoDB", status: "late" },
  { id: "a4", date: "17 Jun 2026", time: "11:30 AM", course: "Digital Marketing & Growth", topic: "Setting up your first ad campaign", status: "present" },
  { id: "a5", date: "16 Jun 2026", time: "10:00 AM", course: "Full-Stack Web Development", topic: "REST API design", status: "present" },
  { id: "a6", date: "15 Jun 2026", time: "2:00 PM", course: "UI/UX & Product Design", topic: "Component libraries & tokens", status: "absent" },
  { id: "a7", date: "13 Jun 2026", time: "10:00 AM", course: "Full-Stack Web Development", topic: "Data fetching patterns", status: "present" },
  { id: "a8", date: "12 Jun 2026", time: "11:30 AM", course: "Digital Marketing & Growth", topic: "Audience research fundamentals", status: "present" },
  { id: "a9", date: "11 Jun 2026", time: "2:00 PM", course: "UI/UX & Product Design", topic: "Wireframing in Figma", status: "present" },
  { id: "a10", date: "10 Jun 2026", time: "10:00 AM", course: "Full-Stack Web Development", topic: "State & effects", status: "present" },
];

export const minAttendance = 75;

export type PaymentStatus = "paid" | "due" | "upcoming";

export interface PaymentItem {
  id: string;
  label: string;
  amount: number;
  status: PaymentStatus;
  date: string;
  receiptNo: string | null;
  method: string | null;
}

export const feePlan = {
  course: "Full-Stack Web Development",
  total: 64000,
};

export const payments: PaymentItem[] = [
  { id: "p1", label: "Admission fee", amount: 10000, status: "paid", date: "05 Apr 2026", receiptNo: "IICE-RCPT-1042", method: "UPI" },
  { id: "p2", label: "Installment 1 · Full-Stack Dev", amount: 18000, status: "paid", date: "12 Apr 2026", receiptNo: "IICE-RCPT-1088", method: "Card" },
  { id: "p3", label: "Installment 2 · Full-Stack Dev", amount: 18000, status: "paid", date: "14 May 2026", receiptNo: "IICE-RCPT-1163", method: "Net Banking" },
  { id: "p4", label: "Installment 3 · Full-Stack Dev", amount: 18000, status: "due", date: "Due 30 Jun 2026", receiptNo: null, method: null },
  { id: "p5", label: "Certification fee", amount: 4000, status: "upcoming", date: "Due 15 Aug 2026", receiptNo: null, method: null },
];

export const resourceLibrary = [
  {
    course: "Full-Stack Web Development",
    modules: [
      {
        title: "APIs & Databases",
        resources: [
          { name: "JWT & Secure Sessions", type: "PDF", size: "2.4 MB" },
          { name: "MongoDB Schema Patterns", type: "PDF", size: "1.8 MB" },
          { name: "API Design Slides", type: "PPT", size: "5.1 MB" },
        ],
      },
      {
        title: "Shipping to Production",
        resources: [
          { name: "Deployment Checklist", type: "DOCX", size: "640 KB" },
          { name: "Capstone Walkthrough", type: "Video", size: "18:24" },
          { name: "Reference Repository", type: "Drive", size: "Link" },
        ],
      },
    ],
  },
  {
    course: "UI/UX & Product Design",
    modules: [
      {
        title: "Foundations",
        resources: [
          { name: "Color & Accessibility", type: "PDF", size: "3.2 MB" },
          { name: "Figma Starter Kit", type: "Drive", size: "Link" },
        ],
      },
    ],
  },
];
