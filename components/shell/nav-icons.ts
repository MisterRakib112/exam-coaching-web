import {
  BookOpen,
  ChartColumn,
  CircleUser,
  ClipboardList,
  GraduationCap,
  House,
  Library,
  Megaphone,
  Target,
  UserCog,
  Video,
  type LucideIcon,
} from "lucide-react";
import type { NavIcon } from "./nav";

export const navIcons: Record<NavIcon, LucideIcon> = {
  home: House,
  exams: ClipboardList,
  practice: Target,
  results: ChartColumn,
  profile: CircleUser,
  questionBank: Library,
  batches: GraduationCap,
  people: UserCog,
  syllabus: BookOpen,
  classes: Video,
  announcements: Megaphone,
};
