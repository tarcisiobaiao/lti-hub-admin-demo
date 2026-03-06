import { useState } from "react";
import { Outlet } from "react-router-dom";
import { AppSidebar } from "./AppSidebar";
import { AppHeader } from "./AppHeader";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { useIsMobile } from "@/hooks/use-mobile";
import { usePreviewPlayer } from "@/contexts/PreviewPlayerContext";
import { cn } from "@/lib/utils";

export function AppLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const isMobile = useIsMobile();
  const { isPlayerMode } = usePreviewPlayer();

  return (
    <div className="flex min-h-screen w-full bg-background">
      {!isMobile && (
        <AppSidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed(!collapsed)}
        />
      )}

      {isMobile && (
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetContent side="left" className="p-0 w-56 border-sidebar-border">
            <AppSidebar
              collapsed={false}
              onToggle={() => setMobileOpen(false)}
              onNavigate={() => setMobileOpen(false)}
            />
          </SheetContent>
        </Sheet>
      )}

      <div className="flex-1 flex flex-col min-w-0">
        <AppHeader
          onMenuClick={isMobile ? () => setMobileOpen(true) : undefined}
        />
        <main
          className={cn(
            "flex-1 min-h-0 p-4 md:p-6",
            isPlayerMode
              ? "overflow-hidden flex flex-col"
              : "overflow-auto"
          )}
        >
          <div
            className={cn(
              isPlayerMode && "flex-1 min-h-0 -m-4 md:-m-6 flex flex-col"
            )}
          >
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
