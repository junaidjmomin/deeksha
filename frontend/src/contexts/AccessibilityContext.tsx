import { createContext, useContext, useState, useEffect } from 'react';
import type { ReactNode } from 'react';

export type AccessibilityMode = 'default' | 'dyslexia' | 'adhd' | 'both';

export interface AccessibilitySettings {
  mode: AccessibilityMode;
  bionicReading: boolean;
  colorOverlay: 'none' | 'cream' | 'blue';
  focusMode: boolean;
  fontSize: 'sm' | 'md' | 'lg';
  reducedMotion: boolean;
}

const DEFAULTS: AccessibilitySettings = {
  mode: 'default',
  bionicReading: false,
  colorOverlay: 'none',
  focusMode: false,
  fontSize: 'md',
  reducedMotion: false,
};

// What each mode preset applies (for one-click demo wow)
const MODE_PRESETS: Record<AccessibilityMode, Partial<AccessibilitySettings>> = {
  default: {
    bionicReading: false,
    colorOverlay: 'none',
    focusMode: false,
    fontSize: 'md',
    reducedMotion: false,
  },
  dyslexia: {
    bionicReading: false,
    colorOverlay: 'cream',
    focusMode: false,
    fontSize: 'lg',
    reducedMotion: false,
  },
  adhd: {
    bionicReading: false,
    colorOverlay: 'none',
    focusMode: true,
    fontSize: 'md',
    reducedMotion: true,
  },
  both: {
    bionicReading: true,
    colorOverlay: 'cream',
    focusMode: true,
    fontSize: 'lg',
    reducedMotion: true,
  },
};

interface AccessibilityContextType {
  settings: AccessibilitySettings;
  cycleMode: () => void;
  setSetting: <K extends keyof AccessibilitySettings>(key: K, value: AccessibilitySettings[K]) => void;
}

const AccessibilityContext = createContext<AccessibilityContextType | undefined>(undefined);

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AccessibilitySettings>(() => {
    try {
      const saved = localStorage.getItem('deeksha:accessibility');
      return saved ? (JSON.parse(saved) as AccessibilitySettings) : DEFAULTS;
    } catch {
      return DEFAULTS;
    }
  });

  // Persist
  useEffect(() => {
    localStorage.setItem('deeksha:accessibility', JSON.stringify(settings));
  }, [settings]);

  // Apply CSS custom properties to html element
  useEffect(() => {
    const root = document.documentElement;

    if (settings.mode === 'dyslexia' || settings.mode === 'both') {
      root.style.setProperty('--font-family-primary', '"OpenDyslexic", system-ui, sans-serif');
      root.style.setProperty('--letter-spacing', '0.08em');
      root.style.setProperty('--line-height', '2.0');
    } else if (settings.mode === 'adhd') {
      root.style.setProperty('--font-family-primary', '"Lexend", system-ui, sans-serif');
      root.style.setProperty('--letter-spacing', '0.03em');
      root.style.setProperty('--line-height', '1.7');
    } else {
      root.style.setProperty('--font-family-primary', 'var(--font-body)');
      root.style.setProperty('--letter-spacing', '0');
      root.style.setProperty('--line-height', '1.5');
    }

    const fontSizeMap: Record<typeof settings.fontSize, string> = {
      sm: '14px',
      md: '16px',
      lg: '19px',
    };
    root.style.setProperty('--font-size-base', fontSizeMap[settings.fontSize]);

    const overlayMap: Record<typeof settings.colorOverlay, string> = {
      none: 'transparent',
      cream: 'rgba(255, 250, 220, 0.45)',
      blue: 'rgba(220, 240, 255, 0.45)',
    };
    root.style.setProperty('--color-overlay', overlayMap[settings.colorOverlay]);

    root.style.setProperty('--transition-duration', settings.reducedMotion ? '0ms' : '300ms');
  }, [settings]);

  const setSetting = <K extends keyof AccessibilitySettings>(key: K, value: AccessibilitySettings[K]) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const cycleMode = () => {
    const order: AccessibilityMode[] = ['default', 'dyslexia', 'adhd', 'both'];
    const next = order[(order.indexOf(settings.mode) + 1) % order.length];
    // Apply the full preset for that mode in one setState call
    setSettings(prev => ({ ...prev, mode: next, ...MODE_PRESETS[next] }));
  };

  return (
    <AccessibilityContext.Provider value={{ settings, cycleMode, setSetting }}>
      {children}
    </AccessibilityContext.Provider>
  );
}

export function useAccessibility() {
  const ctx = useContext(AccessibilityContext);
  if (!ctx) throw new Error('useAccessibility must be used within AccessibilityProvider');
  return ctx;
}
