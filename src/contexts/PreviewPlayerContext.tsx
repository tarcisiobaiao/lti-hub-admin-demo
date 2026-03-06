import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface PreviewPlayerContextValue {
  isPlayerMode: boolean;
  setPlayerMode: (value: boolean) => void;
}

const PreviewPlayerContext = createContext<PreviewPlayerContextValue | null>(null);

export function PreviewPlayerProvider({ children }: { children: ReactNode }) {
  const [isPlayerMode, setPlayerModeState] = useState(false);
  const setPlayerMode = useCallback((value: boolean) => {
    setPlayerModeState(value);
  }, []);

  return (
    <PreviewPlayerContext.Provider value={{ isPlayerMode, setPlayerMode }}>
      {children}
    </PreviewPlayerContext.Provider>
  );
}

export function usePreviewPlayer() {
  const ctx = useContext(PreviewPlayerContext);
  if (!ctx) return { isPlayerMode: false, setPlayerMode: () => {} };
  return ctx;
}
