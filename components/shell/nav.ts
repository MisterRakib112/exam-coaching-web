import type { Dictionary, Locale } from "@/i18n";
import type { Role } from "@/types";

/** Icon names are mapped to icon components inside the client components. */
export type NavIcon =
  | "home"
  | "exams"
  | "practice"
  | "results"
  | "profile"
  | "questionBank"
  | "batches"
  | "people"
  | "syllabus"
  | "classes"
  | "announcements";

export interface NavItem {
  href: string;
  label: string;
  icon: NavIcon;
  /** Active only on this exact path (used for each role's Home). */
  exact?: boolean;
}

const sections: Record<Role, NavIcon[]> = {
  student: ["home", "exams", "practice", "results", "profile"],
  teacher: ["home", "exams", "questionBank", "classes", "announcements"],
  admin: ["home", "people", "batches", "syllabus"],
};

/** URL folder for each section; Home is the role's root. */
const paths: Record<NavIcon, string> = {
  home: "",
  exams: "exams",
  practice: "practice",
  results: "results",
  profile: "profile",
  questionBank: "questions",
  batches: "batches",
  people: "people",
  syllabus: "syllabus",
  classes: "classes",
  announcements: "announcements",
};

export function navItems(role: Role, lang: Locale, t: Dictionary): NavItem[] {
  return sections[role].map((key) => ({
    href: paths[key] ? `/${lang}/${role}/${paths[key]}` : `/${lang}/${role}`,
    label: t.nav[key],
    icon: key,
    exact: key === "home",
  }));
}

export function isActive(item: NavItem, pathname: string): boolean {
  return item.exact
    ? pathname === item.href
    : pathname === item.href || pathname.startsWith(`${item.href}/`);
}
