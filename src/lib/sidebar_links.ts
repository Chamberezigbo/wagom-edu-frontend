import { Calendar, File, Newspaper, LayoutTemplate, GraduationCap, BookOpen, Award, type LucideIcon } from "lucide-react";
import { CiChat1 } from "react-icons/ci";
import { MdOutlineDashboard } from "react-icons/md";

export const adminMenu = [
  { label: "Dashboard", path: "/dashboard/overview", icon: MdOutlineDashboard },
  { label: "Academics", path: "/dashboard/academics", icon: GraduationCap },
  { label: "Website Content", path: "/dashboard/content", icon: LayoutTemplate },
  { label: "News", path: "/dashboard/admin-news", icon: Newspaper },
  { label: "Events", path: "/dashboard/events",icon: Calendar },
  { label: "Testimonies", path: "/dashboard/testimonies", icon: CiChat1 },
  { label: "Application", path: "/dashboard/application", icon: File },
];

export interface MenuItem {
  label: string;
  path: string;
  icon: LucideIcon;
}

export const userMenu: MenuItem[] = [
  { label: "My Courses", path: "/dashboard/my-courses", icon: BookOpen },
  { label: "My Results", path: "/dashboard/results", icon: Award },
  { label: "Course Registration", path: "/dashboard/registration", icon: GraduationCap },
  { label: "News", path: "/dashboard/news", icon: Newspaper },
  { label: "Academic Calendar", path: "/dashboard/calendar", icon: Calendar },
];

export const lecturerMenu: MenuItem[] = [
  { label: "My courses", path: "/dashboard/my-courses", icon: BookOpen },
];
