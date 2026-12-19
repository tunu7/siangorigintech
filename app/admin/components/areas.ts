// The admin as four areas, each made of a few parts. The sidebar and the
// overview map both read from this, so they always agree.

import {
  Briefcase,
  CheckSquare,
  FileText,
  FolderKanban,
  Globe,
  Inbox,
  Kanban,
  LineChart,
  Mail,
  Settings2,
  UserRound,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";

export type BadgeKey = "applications" | "enquiries" | "tasks";

export type AreaPart = {
  href: string;
  label: string;
  icon: LucideIcon;
  badge?: BadgeKey;
  match: (pathname: string) => boolean;
};

export type Area = {
  key: "inbox" | "sales" | "hiring" | "website";
  label: string;
  icon: LucideIcon;
  description: string;
  parts: AreaPart[];
};

export const AREAS: Area[] = [
  {
    key: "inbox",
    label: "Inbox",
    icon: Inbox,
    description: "Messages sent through the contact form.",
    parts: [
      {
        href: "/admin/enquiries",
        label: "Enquiries",
        icon: Mail,
        badge: "enquiries",
        match: (p) => p.startsWith("/admin/enquiries"),
      },
    ],
  },
  {
    key: "sales",
    label: "Sales",
    icon: LineChart,
    description: "Deals, the people behind them and what to do next.",
    parts: [
      {
        href: "/admin/crm",
        label: "Business overview",
        icon: LineChart,
        match: (p) => p === "/admin/crm",
      },
      {
        href: "/admin/crm/pipeline",
        label: "Pipeline",
        icon: Kanban,
        match: (p) =>
          p.startsWith("/admin/crm/pipeline") ||
          p.startsWith("/admin/crm/deals"),
      },
      {
        href: "/admin/crm/contacts",
        label: "Contacts",
        icon: UserRound,
        match: (p) => p.startsWith("/admin/crm/contacts"),
      },
      {
        href: "/admin/crm/tasks",
        label: "Tasks",
        icon: CheckSquare,
        badge: "tasks",
        match: (p) => p.startsWith("/admin/crm/tasks"),
      },
      {
        href: "/admin/crm/team",
        label: "Team",
        icon: UsersRound,
        match: (p) => p.startsWith("/admin/crm/team"),
      },
    ],
  },
  {
    key: "hiring",
    label: "Hiring",
    icon: Users,
    description: "Open roles and the people applying for them.",
    parts: [
      {
        href: "/admin/applications",
        label: "Applications",
        icon: Users,
        badge: "applications",
        match: (p) => p.startsWith("/admin/applications"),
      },
      {
        href: "/admin/jobs",
        label: "Jobs",
        icon: Briefcase,
        match: (p) => p.startsWith("/admin/jobs"),
      },
    ],
  },
  {
    key: "website",
    label: "Website",
    icon: Globe,
    description: "The pages, projects and settings visitors see.",
    parts: [
      {
        href: "/admin/content",
        label: "Pages",
        icon: FileText,
        match: (p) =>
          p.startsWith("/admin/content") && p !== "/admin/content/settings",
      },
      {
        href: "/admin/projects",
        label: "Projects",
        icon: FolderKanban,
        match: (p) => p.startsWith("/admin/projects"),
      },
      {
        href: "/admin/content/settings",
        label: "Settings",
        icon: Settings2,
        match: (p) => p === "/admin/content/settings",
      },
    ],
  },
];

export type AreaKey = Area["key"];

export function isAreaKey(value: unknown): value is AreaKey {
  return AREAS.some((area) => area.key === value);
}

export const areaHref = (key: AreaKey) => `/admin?area=${key}`;
