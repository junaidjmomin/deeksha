import { useAccessibility } from '../../contexts/AccessibilityContext';

export function AccessibilityToggle() {
  const { settings, cycleMode } = useAccessibility();

  const modeLabel = {
    default: '👁️',
    dyslexia: '📖',
    adhd: '🎯',
    both: '✨',
  };

  const modeTitle = {
    default: 'Default',
    dyslexia: 'Dyslexia-Friendly',
    adhd: 'ADHD Focus',
    both: 'All Accessibility',
  };

  return (
    <button
      onClick={cycleMode}
      title={`Accessibility: ${modeTitle[settings.mode]}`}
      className="px-3 py-1.5 rounded-lg text-sm font-medium cursor-pointer border border-accent-sky/30 bg-accent-sky/10 text-accent-sky hover:bg-accent-sky/20 transition-colors flex items-center gap-2"
      aria-label="Toggle accessibility mode"
    >
      <span>{modeLabel[settings.mode]}</span>
      <span className="hidden sm:inline text-xs">{modeTitle[settings.mode]}</span>
    </button>
  );
}
