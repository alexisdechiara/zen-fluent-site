import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { circleTransition, type Point } from "./motion";

export type Theme = "light" | "dark";

const ThemeContext = createContext<{
  theme: Theme;
  toggle: (origin?: Point | null) => void;
}>({
  theme: "light",
  toggle: () => {},
});

function save(key: string, value: string) {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* private mode: the choice lasts for this page only */
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>(
    () => (document.documentElement.dataset.theme as Theme) ?? "dark",
  );
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // The new look grows from the button clicked (motion.ts).
  const toggle = useCallback(
    (origin: Point | null = null) => {
      const next = theme === "dark" ? "light" : "dark";
      save("zf-theme", next);
      circleTransition(origin, () => {
        document.documentElement.dataset.theme = next;
        setTheme(next);
      });
    },
    [theme],
  );

  return (
    <ThemeContext.Provider value={{ theme, toggle }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
