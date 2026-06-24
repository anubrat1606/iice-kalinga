export type CourseCategory =
  | "Technology"
  | "Design"
  | "Business"
  | "Data & AI"
  | "Finance"
  | "Healthcare";

export interface Course {
  slug: string;
  title: string;
  category: CourseCategory;
  summary: string;
  durationMonths: number;
  fees: number;
  level: "Beginner" | "Intermediate" | "Advanced";
  rating: number;
  learners: number;
  thumbnail: string;
  outcomes: string[];
  popular?: boolean;
  trending?: boolean;
}

export const courses: Course[] = [
  {
    slug: "full-stack-web-development",
    title: "Full-Stack Web Development",
    category: "Technology",
    summary:
      "Master modern web engineering — React, Next.js, Node, and databases — by shipping production-grade products.",
    durationMonths: 6,
    fees: 64000,
    level: "Intermediate",
    rating: 4.9,
    learners: 1280,
    thumbnail:
      "https://images.unsplash.com/photo-1517180102446-f3ece451e9d8?auto=format&fit=crop&w=1200&q=80",
    outcomes: ["Build 6 real apps", "Deploy on cloud", "Crack frontend & backend interviews"],
    popular: true,
    trending: true,
  },
  {
    slug: "data-science-machine-learning",
    title: "Data Science & Machine Learning",
    category: "Data & AI",
    summary:
      "From Python and statistics to deep learning — become a job-ready data scientist with hands-on projects.",
    durationMonths: 8,
    fees: 82000,
    level: "Advanced",
    rating: 4.8,
    learners: 940,
    thumbnail:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
    outcomes: ["10+ ML projects", "Kaggle competitions", "MLOps fundamentals"],
    popular: true,
  },
  {
    slug: "ui-ux-product-design",
    title: "UI/UX & Product Design",
    category: "Design",
    summary:
      "Design delightful products end-to-end — research, wireframes, Figma systems, and polished prototypes.",
    durationMonths: 5,
    fees: 48000,
    level: "Beginner",
    rating: 4.9,
    learners: 760,
    thumbnail:
      "https://images.unsplash.com/photo-1561070791-2526d30994b5?auto=format&fit=crop&w=1200&q=80",
    outcomes: ["Portfolio of 5 case studies", "Design systems", "Usability testing"],
    trending: true,
  },
  {
    slug: "digital-marketing-growth",
    title: "Digital Marketing & Growth",
    category: "Business",
    summary:
      "Performance marketing, SEO, content, and analytics — drive measurable growth for brands that scale.",
    durationMonths: 4,
    fees: 36000,
    level: "Beginner",
    rating: 4.7,
    learners: 1120,
    thumbnail:
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80",
    outcomes: ["Run live ad campaigns", "Google & Meta certified prep", "Growth analytics"],
    popular: true,
  },
  {
    slug: "cloud-devops-engineering",
    title: "Cloud & DevOps Engineering",
    category: "Technology",
    summary:
      "Containers, CI/CD, Kubernetes, and AWS — operate reliable systems the way modern teams do.",
    durationMonths: 6,
    fees: 72000,
    level: "Advanced",
    rating: 4.8,
    learners: 540,
    thumbnail:
      "https://images.unsplash.com/photo-1667372393119-3d4c48d07fc9?auto=format&fit=crop&w=1200&q=80",
    outcomes: ["AWS certification prep", "Production pipelines", "Infra as code"],
  },
  {
    slug: "financial-analytics-fintech",
    title: "Financial Analytics & Fintech",
    category: "Finance",
    summary:
      "Blend finance with data — modelling, valuation, and analytics tooling for the fintech era.",
    durationMonths: 5,
    fees: 58000,
    level: "Intermediate",
    rating: 4.7,
    learners: 410,
    thumbnail:
      "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80",
    outcomes: ["Financial modelling", "Excel & Power BI", "Fintech case studies"],
  },
];

export const courseCategories: CourseCategory[] = [
  "Technology",
  "Data & AI",
  "Design",
  "Business",
  "Finance",
  "Healthcare",
];
