import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  public readonly isDarkMode = signal<boolean>(false);

  constructor() {
    if (typeof window !== 'undefined') {
      // La plataforma inicia siempre en modo claro (fondo blanco)
      this.isDarkMode.set(false);
      this.applyTheme(false);
      localStorage.setItem('theme', 'light');
    } else {
      this.isDarkMode.set(false);
    }
  }

  public toggleTheme(): void {
    const nextState = !this.isDarkMode();
    this.isDarkMode.set(nextState);
    this.applyTheme(nextState);
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', nextState ? 'dark' : 'light');
    }
  }

  private applyTheme(isDark: boolean): void {
    if (typeof document !== 'undefined') {
      if (isDark) {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }
}
