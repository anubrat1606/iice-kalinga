import {
  Award,
  BriefcaseBusiness,
  GraduationCap,
  LineChart,
  ShieldCheck,
  Sparkles,
  Users,
  Wrench,
} from "lucide-react";

// NOTE: Placeholder figures — update with IICE Kalinga's real, verifiable
// numbers before launch. "Courses offered" (23) reflects the live catalogue.
export const heroStats = [
  { label: "Students trained", value: 1500, suffix: "+" },
  { label: "Courses offered", value: 23, suffix: "" },
  { label: "Years of training", value: 10, suffix: "+" },
  { label: "Expert faculty", value: 12, suffix: "+" },
];

export const trustedBy = [
  "TCS",
  "Infosys",
  "Wipro",
  "Accenture",
  "Cognizant",
  "Deloitte",
  "Zoho",
  "Mindtree",
];

export const whyChooseUs = [
  {
    icon: Users,
    title: "Industry Experts",
    description:
      "Learn from mentors who have shipped at scale — practitioners, not just lecturers — with weekly 1:1 guidance.",
    accent: "from-brand-500/20 to-brand-500/0",
  },
  {
    icon: Award,
    title: "Verified Certifications",
    description:
      "Earn QR-verifiable certificates recognised by hiring partners, with a public verification portal.",
    accent: "from-fuchsia-500/20 to-fuchsia-500/0",
  },
  {
    icon: BriefcaseBusiness,
    title: "Placement Support",
    description:
      "Dedicated placement cell, mock interviews, and a growing network of hiring partners actively recruiting our learners.",
    accent: "from-sky-500/20 to-sky-500/0",
  },
  {
    icon: Wrench,
    title: "Practical Learning",
    description:
      "Project-first curriculum — build a portfolio of real products reviewed by industry mentors.",
    accent: "from-emerald-500/20 to-emerald-500/0",
  },
];

export const features = [
  {
    icon: GraduationCap,
    title: "Adaptive LMS",
    description:
      "Structured modules, notes, videos and resources — with completion tracking that keeps learners on pace.",
  },
  {
    icon: LineChart,
    title: "Live Progress Analytics",
    description:
      "Students, faculty and admins see attendance, scores and momentum in real time on premium dashboards.",
  },
  {
    icon: ShieldCheck,
    title: "Secure & Compliant",
    description:
      "Role-based access, audit logs on every action, JWT sessions and 2FA for administrators.",
  },
  {
    icon: Sparkles,
    title: "Automated Admissions",
    description:
      "Every enquiry instantly reaches counsellors over WhatsApp, SMS and email — no lead ever slips.",
  },
];

export const testimonials = [
  {
    name: "Ananya Mishra",
    role: "Software Engineer · Infosys",
    course: "Full-Stack Web Development",
    quote:
      "The project-first approach changed everything. I walked into interviews with a portfolio that spoke for itself and landed an offer within weeks of finishing.",
    rating: 5,
    avatar: "https://ui-avatars.com/api/?name=Ananya+Mishra&background=6366F1&color=fff&size=128",
  },
  {
    name: "Rohit Sahoo",
    role: "Data Analyst · Deloitte",
    course: "Data Science & ML",
    quote:
      "Mentors who actually work in the field, real datasets, and a placement cell that genuinely hustles for you. Worth every rupee.",
    rating: 5,
    avatar: "https://ui-avatars.com/api/?name=Rohit+Sahoo&background=8B5CF6&color=fff&size=128",
  },
  {
    name: "Priya Patnaik",
    role: "Product Designer · Zoho",
    course: "UI/UX & Product Design",
    quote:
      "I came in with zero design background. The structured curriculum and constant feedback turned me into a confident designer with a job I love.",
    rating: 5,
    avatar: "https://ui-avatars.com/api/?name=Priya+Patnaik&background=D946EF&color=fff&size=128",
  },
  {
    name: "Sourav Behera",
    role: "Cloud Engineer · TCS",
    course: "Cloud & DevOps",
    quote:
      "The hands-on labs mirror production. I was deploying real pipelines by month two and certified by the end of the program.",
    rating: 5,
    avatar: "https://ui-avatars.com/api/?name=Sourav+Behera&background=0EA5E9&color=fff&size=128",
  },
  {
    name: "Meghna Das",
    role: "Growth Marketer · Freelance",
    course: "Digital Marketing",
    quote:
      "Running live campaigns with real budgets while learning was a game changer. I now run growth for three brands independently.",
    rating: 5,
    avatar: "https://ui-avatars.com/api/?name=Meghna+Das&background=10B981&color=fff&size=128",
  },
];

export const faqs = [
  {
    question: "Do I need prior experience to enrol?",
    answer:
      "Most beginner programs assume no prior background — we start from fundamentals. Advanced tracks list prerequisites on each course page so you always know what to expect.",
  },
  {
    question: "Are the certificates verifiable?",
    answer:
      "Yes. Every certificate carries a unique number and QR code linked to our public verification portal, so employers can confirm authenticity instantly.",
  },
  {
    question: "How does placement support work?",
    answer:
      "Our dedicated placement cell offers resume reviews, mock interviews, and direct introductions to a growing network of hiring partners actively recruiting from our learner pool.",
  },
  {
    question: "What are the payment options?",
    answer:
      "Pay securely online via Razorpay — UPI, cards, net-banking, and no-cost EMI on eligible programs. Scholarships and early-bird discounts are available each intake.",
  },
  {
    question: "Can I learn while working full-time?",
    answer:
      "Absolutely. Programs include weekend and evening cohorts, recorded sessions, and a self-paced resource library so you can progress around your schedule.",
  },
];
