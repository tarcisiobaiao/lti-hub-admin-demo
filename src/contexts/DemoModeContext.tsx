import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  getDemoMode,
  setDemoMode as setDemoModeStore,
  initDemoMode,
} from "@/lib/demo-mode";

interface DemoModeContextValue {
  isDemoMode: boolean;
  toggleDemoMode: () => void;
}

const DemoModeContext = createContext<DemoModeContextValue | null>(null);

export function DemoModeProvider({ children }: { children: ReactNode }) {
  const [isDemoMode, setIsDemoMode] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    setIsDemoMode(initDemoMode());
  }, []);

  useEffect(() => {
    const handler = () => setIsDemoMode(getDemoMode());
    window.addEventListener("demo-mode-change", handler);
    return () => window.removeEventListener("demo-mode-change", handler);
  }, []);

  const toggleDemoMode = useCallback(() => {
    const next = !getDemoMode();
    setDemoModeStore(next);
    setIsDemoMode(next);
    queryClient.invalidateQueries();
  }, [queryClient]);

  return (
    <DemoModeContext.Provider value={{ isDemoMode, toggleDemoMode }}>
      {children}
    </DemoModeContext.Provider>
  );
}

export function useDemoMode() {
  const ctx = useContext(DemoModeContext);
  if (!ctx) {
    throw new Error("useDemoMode must be used within DemoModeProvider");
  }
  return ctx;
}
