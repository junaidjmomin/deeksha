import type { ReactNode } from 'react';
import { useAccessibility } from '../../contexts/AccessibilityContext';

interface BionicTextProps {
  children: string | ReactNode;
  className?: string;
}

export function BionicText({ children, className = '' }: BionicTextProps) {
  const { settings } = useAccessibility();

  if (!settings.bionicReading || typeof children !== 'string') {
    return <span className={className}>{children}</span>;
  }

  // Bold first ~half of each word to anchor the eye (bionic reading technique)
  const words = children.split(/(\s+)/);
  const processed = words.map((word, i) => {
    if (!word.trim()) return word; // preserve whitespace as-is

    const splitPoint = Math.ceil(word.length / 2);
    const bold = word.slice(0, splitPoint);
    const light = word.slice(splitPoint);

    return (
      <span key={i}>
        <strong>{bold}</strong>
        <span style={{ fontWeight: 400 }}>{light}</span>
      </span>
    );
  });

  return <span className={className}>{processed}</span>;
}
