/**
 * Demo mode store — permite que a API retorne dados mockados sem React.
 * O DemoModeContext atualiza este store quando o usuário alterna o modo.
 */

const STORAGE_KEY = "lti-admin-demo-mode";

let _isDemo = false;

export function getDemoMode(): boolean {
  if (typeof window !== "undefined") {
    return localStorage.getItem(STORAGE_KEY) === "true";
  }
  return _isDemo;
}

export function setDemoMode(value: boolean): void {
  _isDemo = value;
  if (typeof window !== "undefined") {
    localStorage.setItem(STORAGE_KEY, String(value));
    window.dispatchEvent(new CustomEvent("demo-mode-change", { detail: value }));
  }
}

export function initDemoMode(): boolean {
  if (typeof window !== "undefined") {
    const envDefault = import.meta.env.VITE_DEMO_DEFAULT === "true";
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === null && envDefault) {
      _isDemo = true;
      localStorage.setItem(STORAGE_KEY, "true");
      return true;
    }
    _isDemo = stored === "true";
    return _isDemo;
  }
  return _isDemo;
}
