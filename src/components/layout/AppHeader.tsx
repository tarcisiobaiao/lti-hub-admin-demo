import { useTheme } from "next-themes";
import { Sun, Moon, Menu, Circle, Presentation } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import { RoleSwitcher } from "./RoleSwitcher";
import { useDemoMode } from "@/contexts/DemoModeContext";
import { cn } from "@/lib/utils";
import logoWhite from "@/assets/logo-iesde-white.svg";
import logoBlack from "@/assets/logo-iesde-black.svg";

const routeNames: Record<string, string> = {
  "/": "Dashboard",
  "/institutions": "Instituições",
  "/platforms": "Plataformas",
  "/disciplines": "Disciplinas",
  "/courses": "Cursos",
  "/users": "Matrículas",
  "/partners": "Parceiros",
  "/grades": "Notas",
  "/logs": "Logs",
  "/metrics": "Métricas",
  "/students": "Alunos & Licenças",
  "/assessments": "Provas",
  "/preview": "Preview",
  "/settings": "Configurações",
};

interface AppHeaderProps {
  onMenuClick?: () => void;
}

export function AppHeader({ onMenuClick }: AppHeaderProps) {
  const { theme, resolvedTheme, setTheme } = useTheme();
  const { isDemoMode, toggleDemoMode } = useDemoMode();
  const location = useLocation();
  const currentRoute = routeNames[location.pathname] || "Página";
  const logo = resolvedTheme === "dark" ? logoWhite : logoBlack;
  const [apiStatus, setApiStatus] = useState<"online" | "offline" | "checking">("checking");

  useEffect(() => {
    const checkApi = async () => {
      try {
        const baseUrl = import.meta.env.VITE_API_BASE_URL || "http://localhost:5079";
        const res = await fetch(`${baseUrl}/health`, { signal: AbortSignal.timeout(3000) });
        setApiStatus(res.ok ? "online" : "offline");
      } catch {
        setApiStatus("offline");
      }
    };
    checkApi();
    const interval = setInterval(checkApi, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-14 border-b border-border bg-card flex items-center justify-between px-4 md:px-6">
      <div className="flex items-center gap-3">
        {onMenuClick && (
          <Button variant="ghost" size="icon" className="md:hidden h-8 w-8" onClick={onMenuClick}>
            <Menu className="h-5 w-5" />
          </Button>
        )}
        <div className="flex items-center gap-2 md:hidden">
          <img src={logo} alt="IESDE" className="h-10 max-w-[140px] object-contain drop-shadow-sm" />
        </div>
        <span className="text-muted-foreground hidden md:block">/</span>
        <span className="text-sm text-muted-foreground">{currentRoute}</span>
      </div>

      <div className="flex items-center gap-2">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground mr-2" title={`API: ${apiStatus}`}>
          <Circle
            className={cn(
              "h-2 w-2 fill-current",
              apiStatus === "online" && "text-success",
              apiStatus === "offline" && "text-destructive",
              apiStatus === "checking" && "text-warning animate-pulse"
            )}
          />
          <span className="hidden sm:inline">API</span>
        </div>

        <Button
          variant={isDemoMode ? "secondary" : "ghost"}
          size="icon"
          className="h-8 w-8"
          title={isDemoMode ? "Desativar modo demo (dados mockados)" : "Ativar modo demo (ver exemplos com dados mockados)"}
          onClick={toggleDemoMode}
        >
          <Presentation className="h-4 w-4" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>

        <RoleSwitcher />
      </div>
    </header>
  );
}
