import { useEffect } from 'react';
import { useUIStore } from '../stores';

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { branding, theme } = useUIStore();

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', branding.primaryColor);
    root.style.setProperty('--color-secondary', branding.secondaryColor);
    if (branding.fontFamily) {
      root.style.setProperty('--font-family', branding.fontFamily);
    }
  }, [branding]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  return <>{children}</>;
}
