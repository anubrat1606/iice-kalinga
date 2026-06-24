import type { Role } from "@/config/site";

/**
 * Seed accounts so the login flow is demonstrable in Phase 1.
 * Phase 2 replaces this with the `users` collection + bcrypt password hashing
 * and JWT/session issuance. Passwords here are plaintext purely for the demo.
 */
export interface DemoUser {
  name: string;
  email: string;
  password: string;
  role: Role;
}

export const demoUsers: DemoUser[] = [
  { name: "Ishaan Rao", email: "student@iice.dev", password: "demo1234", role: "student" },
  { name: "Admin", email: "admin@iice.dev", password: "demo1234", role: "admin" },
  { name: "Dr. Meera Nair", email: "faculty@iice.dev", password: "demo1234", role: "faculty" },
];

export const roleHome: Record<Role, string> = {
  super_admin: "/admin",
  admin: "/admin",
  counselor: "/admin",
  finance: "/admin",
  faculty: "/faculty",
  student: "/student/dashboard",
};
