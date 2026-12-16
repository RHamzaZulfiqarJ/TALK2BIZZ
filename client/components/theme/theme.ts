/**
 * Light / dark / system theme, stored in localStorage and applied as the `dark`
 * class on <html>. THEME_SCRIPT runs before the page paints (app/layout.tsx), so
 * there is no flash of the wrong theme.
 */

export type ThemeChoice = "system" | "light" | "dark";

export const THEME_STORAGE_KEY = "theme";
const CHANGE_EVENT = "theme-change";

export const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}")||"system";var d=t==="dark"||(t==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d);document.documentElement.style.colorScheme=d?"dark":"light";}catch(e){}})();`;

const systemQuery = () => window.matchMedia("(prefers-color-scheme: dark)");

export function readTheme(): ThemeChoice {
  try {
    const value = localStorage.getItem(THEME_STORAGE_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

function apply(choice: ThemeChoice) {
  const dark = choice === "dark" || (choice === "system" && systemQuery().matches);
  const root = document.documentElement;
  // Switch every colour at once instead of animating each one.
  root.classList.add("theme-switching");
  root.classList.toggle("dark", dark);
  root.style.colorScheme = dark ? "dark" : "light";
  window.setTimeout(() => root.classList.remove("theme-switching"), 0);
}

export function setTheme(choice: ThemeChoice) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, choice);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  apply(choice);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** For useSyncExternalStore: notifies on theme changes and system changes. */
export function subscribeTheme(callback: () => void) {
  const query = systemQuery();
  const onSystemChange = () => {
    if (readTheme() === "system") apply("system");
    callback();
  };
  window.addEventListener(CHANGE_EVENT, callback);
  window.addEventListener("storage", callback);
  query.addEventListener("change", onSystemChange);
  return () => {
    window.removeEventListener(CHANGE_EVENT, callback);
    window.removeEventListener("storage", callback);
    query.removeEventListener("change", onSystemChange);
  };
}
