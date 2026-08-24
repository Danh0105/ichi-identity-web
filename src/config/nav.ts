import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  BookOpen,
  Grid2x2,
  ClipboardList,
  Trophy,
  UserCircle,
  Users,
  GraduationCap,
  BarChart3,
  School,
  UsersRound,
  LayoutGrid,
  Upload,
  ScrollText,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const studentNavItems: NavItem[] = [
  { label: "Trang chủ", href: "/student/dashboard", icon: LayoutDashboard },
  { label: "Khóa học", href: "/student/courses", icon: BookOpen },
  { label: "Ứng dụng", href: "/student/applications", icon: Grid2x2 },
  { label: "Bài tập", href: "/student/assignments", icon: ClipboardList },
  { label: "Thành tích", href: "/student/achievements", icon: Trophy },
  { label: "Tài khoản", href: "/account", icon: UserCircle },
];

export const teacherNavItems: NavItem[] = [
  { label: "Dashboard", href: "/teacher/dashboard", icon: LayoutDashboard },
  { label: "Lớp học", href: "/teacher/classes", icon: GraduationCap },
  { label: "Học sinh", href: "/teacher/students", icon: Users },
  { label: "Bài tập", href: "/teacher/assignments", icon: ClipboardList },
  { label: "Báo cáo", href: "/teacher/reports", icon: BarChart3 },
];

export const adminNavItems: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { label: "Trường học", href: "/admin/schools", icon: School },
  { label: "Lớp học", href: "/admin/classes", icon: GraduationCap },
  { label: "Học sinh", href: "/admin/students", icon: Users },
  { label: "Giáo viên", href: "/admin/teachers", icon: UsersRound },
  { label: "Khóa học", href: "/admin/courses", icon: BookOpen },
  { label: "Ứng dụng", href: "/admin/applications", icon: LayoutGrid },
  { label: "Import", href: "/admin/imports", icon: Upload },
  { label: "Audit Logs", href: "/admin/audit-logs", icon: ScrollText },
];
