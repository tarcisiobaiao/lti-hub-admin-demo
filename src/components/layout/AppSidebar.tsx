import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { P } from "@/lib/permissions";
import { useTheme } from "next-themes";
import logoWhite from "@/assets/logo-iesde-white.svg";
import logoBlack from "@/assets/logo-iesde-black.svg";
import {
  LayoutDashboard,
  Building2,
  Handshake,
  Server,
  BookOpen,
  GraduationCap,
  ClipboardList,
  FileText,
  BarChart3,
  UserCheck,
  FileQuestion,
  Play,
  Settings,
  Shield,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

const allNavItems = [
  { label: "Dashboard", path: "/", icon: LayoutDashboard, requires: P.DASHBOARD_VIEW },
  { label: "Instituições", path: "/institutions", icon: Building2, requires: P.INSTITUTIONS_VIEW },
  { label: "Parceiros", path: "/partners", icon: Handshake, requires: P.PARTNERS_VIEW },
  { label: "Plataformas", path: "/platforms", icon: Server, requires: P.PLATFORMS_VIEW },
  { label: "Disciplinas", path: "/disciplines", icon: BookOpen, requires: P.DISCIPLINES_VIEW },
  { label: "Cursos", path: "/courses", icon: GraduationCap, requires: P.COURSES_VIEW },
  { label: "Matrículas", path: "/users", icon: UserCheck, requires: P.ENROLLMENTS_VIEW },
  { label: "Notas", path: "/grades", icon: ClipboardList, requires: P.GRADES_VIEW },
  { label: "Logs", path: "/logs", icon: FileText, requires: P.LOGS_VIEW },
  { label: "Métricas", path: "/metrics", icon: BarChart3, requires: P.METRICS_VIEW },
  { label: "Alunos", path: "/students", icon: UserCheck, requires: P.STUDENTS_VIEW },
  { label: "Provas", path: "/assessments", icon: FileQuestion, requires: P.ASSESSMENTS_VIEW },
  { label: "Preview", path: "/preview", icon: Play, requires: P.PREVIEW_VIEW },
];

const allBottomItems = [
  { label: "Roles", path: "/roles", icon: Shield, requires: P.ROLES_VIEW },
  { label: "Configurações", path: "/settings", icon: Settings, requires: P.SETTINGS_MANAGE },
];

interface AppSidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
}

export function AppSidebar({ collapsed, onToggle, onNavigate }: AppSidebarProps) {
  const location = useLocation();
  const { hasPermission } = useAuth();
  const { resolvedTheme } = useTheme();
  const logo = resolvedTheme === "dark" ? logoWhite : logoBlack;

  const navItems = allNavItems.filter((item) => hasPermission(item.requires));
  const bottomItems = allBottomItems.filter((item) => hasPermission(item.requires));

  const renderItem = (item: typeof allNavItems[0]) => {
    const isActive = location.pathname === item.path;
    return (
      <Link
        key={item.path}
        to={item.path}
        onClick={onNavigate}
        className={cn(
          "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-all duration-150",
          collapsed && "justify-center px-2",
          isActive
            ? "bg-primary/10 text-primary font-medium"
            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        )}
        title={collapsed ? item.label : undefined}
      >
        <item.icon className="h-4 w-4 shrink-0" />
        {!collapsed && <span>{item.label}</span>}
      </Link>
    );
  };

  return (
    <aside
      className={cn(
        "h-screen sticky top-0 border-r border-sidebar-border bg-sidebar flex flex-col transition-all duration-200",
        collapsed ? "w-16" : "w-56"
      )}
    >
      {/* Logo */}
      <div className={cn("flex items-center border-b border-sidebar-border px-3 py-5 gap-2", collapsed ? "justify-center" : "justify-between")}>
        {!collapsed ? (
          <img src={logo} alt="IESDE" className="h-12 max-w-[180px] object-contain object-left drop-shadow-sm" />
        ) : (
          <img src={logo} alt="IESDE" className="h-10 w-12 object-contain object-left drop-shadow-sm" />
        )}
        {!collapsed && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="h-7 w-7 text-sidebar-foreground hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
        {collapsed && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onToggle}
            className="h-7 w-7 text-sidebar-foreground hover:text-foreground absolute -right-3 top-1/2 -translate-y-1/2 bg-sidebar border border-sidebar-border rounded-full shadow-sm"
          >
            <ChevronRight className="h-3 w-3" />
          </Button>
        )}
      </div>

      <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
        {navItems.map(renderItem)}
      </nav>

      {bottomItems.length > 0 && (
        <>
          <Separator className="bg-sidebar-border" />
          <div className="p-2">
            {bottomItems.map(renderItem)}
          </div>
        </>
      )}
    </aside>
  );
}
