import { createContext, useContext, useEffect, useState } from 'react';

type Theme = 'peach' | 'default' | 'violet';

interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(() => {
    const stored = localStorage.getItem('yaari_theme') as Theme;
    return stored || 'peach';
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-peach', 'theme-default', 'theme-violet');
    root.classList.add(`theme-${theme}`);
    localStorage.setItem('yaari_theme', theme);
  }, [theme]);

  // Ensure theme is applied on mount
  useEffect(() => {
    const root = document.documentElement;
    root.classList.add(`theme-${theme}`);
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider');
  }
  return context;
}
