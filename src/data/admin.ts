export const kpis = [
  { key: "students", label: "Total Students", value: 4820, delta: 12.4, trend: "up" as const, spark: [28, 32, 30, 38, 42, 40, 48, 52, 58, 61, 66, 72], format: "number" as const },
  { key: "active", label: "Active Students", value: 3960, delta: 8.1, trend: "up" as const, spark: [40, 41, 44, 43, 48, 50, 49, 54, 58, 60, 63, 67], format: "number" as const },
  { key: "revenue", label: "Revenue (FY)", value: 28640000, delta: 18.6, trend: "up" as const, spark: [20, 24, 22, 30, 34, 38, 36, 44, 50, 56, 60, 68], format: "currency" as const },
  { key: "leads", label: "Open Leads", value: 312, delta: -3.2, trend: "down" as const, spark: [60, 58, 62, 57, 55, 59, 54, 52, 50, 48, 51, 47], format: "number" as const },
  { key: "courses", label: "Active Courses", value: 24, delta: 4.0, trend: "up" as const, spark: [18, 18, 19, 20, 20, 21, 21, 22, 22, 23, 24, 24], format: "number" as const },
  { key: "exams", label: "Exams Scheduled", value: 38, delta: 6.7, trend: "up" as const, spark: [22, 24, 26, 25, 28, 30, 31, 33, 34, 35, 37, 38], format: "number" as const },
];

export const revenueSeries = [
  { month: "Jul", revenue: 1680000, target: 1500000 },
  { month: "Aug", revenue: 1920000, target: 1700000 },
  { month: "Sep", revenue: 1740000, target: 1800000 },
  { month: "Oct", revenue: 2360000, target: 2000000 },
  { month: "Nov", revenue: 2580000, target: 2200000 },
  { month: "Dec", revenue: 2240000, target: 2300000 },
  { month: "Jan", revenue: 2820000, target: 2500000 },
  { month: "Feb", revenue: 3010000, target: 2700000 },
  { month: "Mar", revenue: 3480000, target: 3000000 },
  { month: "Apr", revenue: 3260000, target: 3100000 },
  { month: "May", revenue: 3720000, target: 3300000 },
  { month: "Jun", revenue: 4130000, target: 3600000 },
];

export const studentGrowth = [
  { month: "Jul", students: 2980, leads: 210 },
  { month: "Aug", students: 3180, leads: 246 },
  { month: "Sep", students: 3320, leads: 232 },
  { month: "Oct", students: 3560, leads: 288 },
  { month: "Nov", students: 3760, leads: 312 },
  { month: "Dec", students: 3880, leads: 274 },
  { month: "Jan", students: 4080, leads: 330 },
  { month: "Feb", students: 4220, leads: 356 },
  { month: "Mar", students: 4410, leads: 372 },
  { month: "Apr", students: 4560, leads: 348 },
  { month: "May", students: 4690, leads: 364 },
  { month: "Jun", students: 4820, leads: 312 },
];

export const leadFunnel = [
  { stage: "New", value: 1240, fill: "hsl(217 91% 60%)" },
  { stage: "Contacted", value: 920, fill: "hsl(250 84% 62%)" },
  { stage: "Interested", value: 610, fill: "hsl(265 85% 62%)" },
  { stage: "Follow-Up", value: 420, fill: "hsl(280 82% 60%)" },
  { stage: "Payment Pending", value: 240, fill: "hsl(292 80% 58%)" },
  { stage: "Enrolled", value: 168, fill: "hsl(142 70% 45%)" },
];

export const coursePopularity = [
  { course: "Full-Stack Dev", enrollments: 1280 },
  { course: "Data Science", enrollments: 940 },
  { course: "Digital Marketing", enrollments: 1120 },
  { course: "UI/UX Design", enrollments: 760 },
  { course: "Cloud & DevOps", enrollments: 540 },
  { course: "Fintech", enrollments: 410 },
];

export const activityFeed = [
  { id: "a1", actor: "Priyanka (Counselor)", action: "converted lead", target: "Rahul Jena", tone: "success", at: "8 minutes ago" },
  { id: "a2", actor: "Razorpay", action: "payment received", target: "₹64,000 · Full-Stack Dev", tone: "success", at: "26 minutes ago" },
  { id: "a3", actor: "System", action: "new inquiry from", target: "Bhubaneswar", tone: "info", at: "1 hour ago" },
  { id: "a4", actor: "Dr. Meera Nair", action: "published results for", target: "DS Module 4", tone: "info", at: "2 hours ago" },
  { id: "a5", actor: "Admin", action: "archived course", target: "Intro to Python (2024)", tone: "warning", at: "5 hours ago" },
  { id: "a6", actor: "Sandeep (Finance)", action: "approved scholarship", target: "₹12,000 · M. Das", tone: "success", at: "Yesterday" },
];
