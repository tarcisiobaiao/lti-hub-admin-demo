import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";

interface A11yContextType {
  highContrast: boolean;
  toggleHighContrast: () => void;
  fontScale: number; // 0 = base, 1 = lg, 2 = xl
  increaseFontSize: () => void;
  decreaseFontSize: () => void;
}

const A11yContext = createContext<A11yContextType | null>(null);

const FONT_CLASSES = ["a11y-font-base", "a11y-font-lg", "a11y-font-xl"] as const;

export function A11yProvider({ children }: { children: ReactNode }) {
  const [highContrast, setHighContrast] = useState(false);
  const [fontScale, setFontScale] = useState(0);

  const toggleHighContrast = useCallback(() => setHighContrast((v) => !v), []);
  const increaseFontSize = useCallback(() => setFontScale((v) => Math.min(v + 1, 2)), []);
  const decreaseFontSize = useCallback(() => setFontScale((v) => Math.max(v - 1, 0)), []);

  useEffect(() => {
    const body = document.body;
    body.classList.toggle("a11y-high-contrast", highContrast);
    FONT_CLASSES.forEach((c) => body.classList.remove(c));
    body.classList.add(FONT_CLASSES[fontScale]);
    return () => {
      body.classList.remove("a11y-high-contrast");
      FONT_CLASSES.forEach((c) => body.classList.remove(c));
    };
  }, [highContrast, fontScale]);

  return (
    <A11yContext.Provider value={{ highContrast, toggleHighContrast, fontScale, increaseFontSize, decreaseFontSize }}>
      {children}
    </A11yContext.Provider>
  );
}

export function useA11y() {
  const ctx = useContext(A11yContext);
  if (!ctx) throw new Error("useA11y must be used within A11yProvider");
  return ctx;
}
