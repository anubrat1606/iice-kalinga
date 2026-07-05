export const siteConfig = {
  name: "IICE Kalinga",
  shortName: "IICE",
  tagline: "Where Ambition Meets Excellence",
  description:
    "IICE Kalinga is a premier institute delivering industry-ready education through expert faculty, practical learning, and dedicated placement support. Explore courses, track progress, and earn verified certifications.",
  url: "https://iicekalinga.edu.in",
  locale: "en-IN",
  contact: {
    email: "admissions@iicekalinga.edu.in",
    phone: "+91 98765 43210",
    whatsapp: "+91 98765 43210",
    address: "Shastri Chowk, Near Bus Stand, Bhilai, Chhattisgarh 490006",
    hours: "Mon – Sat · 9:00 AM – 7:00 PM",
  },
  social: {
    instagram: "https://instagram.com",
    linkedin: "https://linkedin.com",
    youtube: "https://youtube.com",
    facebook: "https://facebook.com",
  },
};

export const mainNav = [
  { title: "Home", href: "/" },
  { title: "About", href: "/about" },
  { title: "Courses", href: "/courses" },
  { title: "Verify Certificate", href: "/verify-certificate" },
  { title: "Contact", href: "/contact" },
];

export const footerNav = [
  {
    title: "Platform",
    links: [
      { title: "Courses", href: "/courses" },
      { title: "Admissions", href: "/inquiry" },
      { title: "Student Portal", href: "/login" },
      { title: "Verify Certificate", href: "/verify-certificate" },
    ],
  },
  {
    title: "Institute",
    links: [
      { title: "About Us", href: "/about" },
      { title: "Why Choose Us", href: "/about#why" },
      { title: "Placements", href: "/about#impact" },
      { title: "Contact", href: "/contact" },
    ],
  },
  {
    title: "Resources",
    links: [
      { title: "Notes & Library", href: "/login" },
      { title: "Examination", href: "/login" },
      { title: "Results", href: "/login" },
      { title: "Hall Tickets", href: "/login" },
    ],
  },
  {
    title: "Legal",
    links: [
      { title: "Privacy Policy", href: "/privacy" },
      { title: "Terms of Service", href: "/terms" },
      { title: "Refund Policy", href: "/refund" },
      { title: "Anti-Ragging", href: "/anti-ragging" },
    ],
  },
];

export type Role = "super_admin" | "admin" | "counselor" | "faculty" | "finance" | "student";

export const leadStatuses = [
  "new",
  "contacted",
  "interested",
  "follow_up",
  "payment_pending",
  "enrolled",
  "rejected",
] as const;
export type LeadStatus = (typeof leadStatuses)[number];
