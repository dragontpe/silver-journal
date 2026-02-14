import { useState, useEffect } from 'react';
import type { Theme, TempUnit } from '../types';

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    (localStorage.getItem('sj-theme') as Theme) || 'dark'
  );

  useEffect(() => {
    document.documentElement.classList.toggle('light', theme === 'light');
    localStorage.setItem('sj-theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(t => t === 'dark' ? 'light' : 'dark');

  return { theme, setTheme, toggleTheme };
}

export function useTempUnit() {
  const [unit, setUnit] = useState<TempUnit>(() =>
    (localStorage.getItem('sj-temp-unit') as TempUnit) || 'C'
  );

  useEffect(() => {
    localStorage.setItem('sj-temp-unit', unit);
  }, [unit]);

  return { unit, setUnit };
}
