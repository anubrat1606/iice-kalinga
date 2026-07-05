export type CourseStream = "CVRU" | "IICE";

export type CourseCategory =
  | "University Programs"
  | "Programming & Development"
  | "Accounting & Office"
  | "Designing & DTP"
  | "Certification";

export interface Course {
  slug: string;
  title: string;
  stream: CourseStream;
  category: CourseCategory;
  summary: string;
  durationMonths: number;
  fees: number;
  level: "Beginner" | "Intermediate" | "Advanced";
  popular?: boolean;
  trending?: boolean;
}

export const courses: Course[] = [
  // ── CVRU University Programs ────────────────────────────────────────────────
  {
    slug: "dca",
    title: "DCA – Diploma in Computer Applications",
    stream: "CVRU",
    category: "University Programs",
    summary:
      "One-year CVRU-affiliated diploma covering fundamentals of computing, office tools, programming basics and internet applications.",
    durationMonths: 12,
    fees: 18000,
    level: "Beginner",
    popular: true,
    trending: true,
  },
  {
    slug: "pgdca",
    title: "PGDCA – PG Diploma in Computer Applications",
    stream: "CVRU",
    category: "University Programs",
    summary:
      "Post-graduate level CVRU diploma for graduates who want in-depth knowledge of software development, DBMS and networking.",
    durationMonths: 12,
    fees: 22000,
    level: "Intermediate",
    popular: true,
  },
  {
    slug: "bca",
    title: "BCA – Bachelor of Computer Applications",
    stream: "CVRU",
    category: "University Programs",
    summary:
      "Three-year CVRU degree covering programming, data structures, web development, DBMS and software engineering.",
    durationMonths: 36,
    fees: 35000,
    level: "Intermediate",
    popular: true,
  },
  {
    slug: "msc-it",
    title: "M.Sc. IT – Master of Science in Information Technology",
    stream: "CVRU",
    category: "University Programs",
    summary:
      "Two-year CVRU master's programme with advanced coursework in AI, networking, cloud computing and project work.",
    durationMonths: 24,
    fees: 40000,
    level: "Advanced",
  },

  // ── IICE Programming & Development ─────────────────────────────────────────
  {
    slug: "c-programming",
    title: "C Programming",
    stream: "IICE",
    category: "Programming & Development",
    summary: "Structured programming fundamentals — variables, loops, functions, arrays and file handling in C.",
    durationMonths: 3,
    fees: 4500,
    level: "Beginner",
  },
  {
    slug: "cpp-programming",
    title: "C++ Programming",
    stream: "IICE",
    category: "Programming & Development",
    summary: "Object-oriented programming with C++: classes, inheritance, polymorphism and STL.",
    durationMonths: 3,
    fees: 4500,
    level: "Beginner",
  },
  {
    slug: "python-programming",
    title: "Python Programming",
    stream: "IICE",
    category: "Programming & Development",
    summary: "Python from basics to scripting, file operations, modules and an intro to data manipulation.",
    durationMonths: 3,
    fees: 5000,
    level: "Beginner",
    trending: true,
  },
  {
    slug: "java-programming",
    title: "Java Programming",
    stream: "IICE",
    category: "Programming & Development",
    summary: "Core Java — OOP, exception handling, collections, JDBC and multi-threading.",
    durationMonths: 3,
    fees: 5000,
    level: "Intermediate",
  },
  {
    slug: "web-development",
    title: "Web Development",
    stream: "IICE",
    category: "Programming & Development",
    summary: "Build responsive websites using HTML, CSS and JavaScript from scratch.",
    durationMonths: 3,
    fees: 6000,
    level: "Beginner",
    popular: true,
    trending: true,
  },
  {
    slug: "database-sql",
    title: "Database Management – SQL",
    stream: "IICE",
    category: "Programming & Development",
    summary: "Relational database concepts, SQL queries, joins, views and stored procedures.",
    durationMonths: 2,
    fees: 3500,
    level: "Beginner",
  },
  {
    slug: "advanced-programming",
    title: "Advanced Programming Certification",
    stream: "IICE",
    category: "Programming & Development",
    summary: "Intensive 6-month track covering Python, Java, web tech and a capstone project.",
    durationMonths: 6,
    fees: 12000,
    level: "Advanced",
    popular: true,
  },

  // ── IICE Accounting & Office ────────────────────────────────────────────────
  {
    slug: "tally-gst",
    title: "Tally with GST",
    stream: "IICE",
    category: "Accounting & Office",
    summary: "Master Tally Prime for accounting, inventory and complete GST filing and compliance.",
    durationMonths: 3,
    fees: 5500,
    level: "Beginner",
    popular: true,
    trending: true,
  },
  {
    slug: "computer-accounting",
    title: "Computer Accounting",
    stream: "IICE",
    category: "Accounting & Office",
    summary: "Computerised accounting principles using spreadsheets and accounting software.",
    durationMonths: 3,
    fees: 4500,
    level: "Beginner",
  },
  {
    slug: "ms-office",
    title: "MS Office Professional Training",
    stream: "IICE",
    category: "Accounting & Office",
    summary: "Word, Excel, PowerPoint and Outlook — practical office productivity skills.",
    durationMonths: 2,
    fees: 3000,
    level: "Beginner",
    popular: true,
  },
  {
    slug: "business-documentation",
    title: "Business Documentation",
    stream: "IICE",
    category: "Accounting & Office",
    summary: "Professional letter drafting, reports, proposals and official correspondence.",
    durationMonths: 2,
    fees: 2500,
    level: "Beginner",
  },

  // ── IICE Designing & DTP ────────────────────────────────────────────────────
  {
    slug: "dtp",
    title: "Desktop Publishing – DTP",
    stream: "IICE",
    category: "Designing & DTP",
    summary: "Layout and print design using PageMaker and InDesign for newspapers, brochures and books.",
    durationMonths: 3,
    fees: 5000,
    level: "Beginner",
  },
  {
    slug: "photoshop",
    title: "Adobe Photoshop",
    stream: "IICE",
    category: "Designing & DTP",
    summary: "Photo editing, retouching, compositing and digital art creation in Photoshop.",
    durationMonths: 2,
    fees: 4000,
    level: "Beginner",
    popular: true,
  },
  {
    slug: "coreldraw",
    title: "CorelDRAW",
    stream: "IICE",
    category: "Designing & DTP",
    summary: "Vector illustration, logo design and print layouts using CorelDRAW.",
    durationMonths: 2,
    fees: 4000,
    level: "Beginner",
  },
  {
    slug: "graphic-designing",
    title: "Graphic Designing Fundamentals",
    stream: "IICE",
    category: "Designing & DTP",
    summary: "Design principles, colour theory, typography and brand identity creation.",
    durationMonths: 3,
    fees: 6000,
    level: "Beginner",
    trending: true,
  },

  // ── IICE Certification ──────────────────────────────────────────────────────
  {
    slug: "basic-computer",
    title: "Basic Computer Certification",
    stream: "IICE",
    category: "Certification",
    summary: "Introductory computer literacy — hardware, Windows, internet basics and typing.",
    durationMonths: 1,
    fees: 2000,
    level: "Beginner",
    popular: true,
  },
  {
    slug: "advanced-computer",
    title: "Advanced Computer Certification",
    stream: "IICE",
    category: "Certification",
    summary: "Builds on basics with advanced Excel, internet tools and digital communication.",
    durationMonths: 2,
    fees: 3500,
    level: "Intermediate",
  },
  {
    slug: "professional-it",
    title: "Professional IT Certification",
    stream: "IICE",
    category: "Certification",
    summary: "Comprehensive 3-month program for IT fundamentals, networking and technical support.",
    durationMonths: 3,
    fees: 7000,
    level: "Intermediate",
  },
  {
    slug: "skill-development",
    title: "Short-Term Skill Development",
    stream: "IICE",
    category: "Certification",
    summary: "Fast-track 1-month course tailored to specific digital or office skills.",
    durationMonths: 1,
    fees: 1500,
    level: "Beginner",
  },
];

export const courseCategories: CourseCategory[] = [
  "University Programs",
  "Programming & Development",
  "Accounting & Office",
  "Designing & DTP",
  "Certification",
];

export const courseStreams: CourseStream[] = ["CVRU", "IICE"];

export function coursesByStream(stream: CourseStream) {
  return courses.filter((c) => c.stream === stream);
}

export function coursesByCategory(category: CourseCategory) {
  return courses.filter((c) => c.category === category);
}
