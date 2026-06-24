import type { LucideIcon } from "lucide-react";

export interface PortalNavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  ready?: boolean;
  badge?: string;
}

export interface PortalNavSection {
  label: string;
  items: PortalNavItem[];
}

export interface PortalCommand {
  label: string;
  hint: string;
  href: string;
  icon: LucideIcon;
}

export interface PortalUser {
  name: string;
  role: string;
  initials: string;
  email: string;
}
