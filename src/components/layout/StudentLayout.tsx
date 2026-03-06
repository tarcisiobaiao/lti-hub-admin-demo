import { Outlet } from "react-router-dom";
import { useTheme } from "next-themes";
import { A11yProvider, useA11y } from "@/contexts/A11yProvider";
import { Button } from "@/components/ui/button";
import { Contrast, Minus, Plus, Sun, Moon } from "lucide-react";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";

function A11yControls() {
  const { highContrast, toggleHighContrast, fontScale, increaseFontSize, decreaseFontSize } = useA11y();
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex items-center gap-1">
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            aria-label={theme === "dark" ? "Modo claro" : "Modo escuro"}
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>
        </TooltipTrigger>
        <TooltipContent>{theme === "dark" ? "Modo Claro" : "Modo Escuro"}</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleHighContrast}
            aria-label={highContrast ? "Desativar alto contraste" : "Ativar alto contraste"}
            className={highContrast ? "bg-foreground text-background" : ""}
          >
            <Contrast className="h-4 w-4" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Alto Contraste</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            onClick={decreaseFontSize}
            disabled={fontScale === 0}
            aria-label="Diminuir tamanho da fonte"
          >
            <span className="text-xs font-bold">A</span>
            <Minus className="h-3 w-3" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Diminuir fonte</TooltipContent>
      </Tooltip>

      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            onClick={increaseFontSize}
            disabled={fontScale === 2}
            aria-label="Aumentar tamanho da fonte"
          >
            <span className="text-sm font-bold">A</span>
            <Plus className="h-3 w-3" />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Aumentar fonte</TooltipContent>
      </Tooltip>
    </div>
  );
}

function StudentHeader() {
  return (
    <header className="h-12 flex items-center justify-between px-4 border-b border-border bg-card/80 backdrop-blur-sm">
      <span className="text-sm font-medium text-muted-foreground">Ambiente de Aprendizagem</span>
      <A11yControls />
    </header>
  );
}

export function StudentLayout() {
  return (
    <A11yProvider>
      <div className="min-h-screen flex flex-col bg-background">
        <StudentHeader />
        <main className="flex-1 flex flex-col">
          <Outlet />
        </main>
      </div>
    </A11yProvider>
  );
}
