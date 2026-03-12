/** ConceptsGrid — badge grid of all concepts learned. */

interface Concept {
  id: string;
  concept: string;
  subConcept: string | null;
  headline: string;
  learnedAt: string;
}

interface Props {
  concepts: Concept[];
}

const CONCEPT_EMOJI: Record<string, string> = {
  decomposition: '🗂️',
  source_control: '🌿',
  testing: '🧪',
  code_review: '🔍',
  deployment: '🚀',
  debugging: '🐛',
  collaboration: '🤝',
  planning: '📋',
  iteration: '🔄',
  systems_thinking: '🕸️',
  architecture: '🏛️',
};

export default function ConceptsGrid({ concepts }: Props) {
  if (concepts.length === 0) {
    return (
      <p className="text-sm text-atelier-subtle text-center py-4">
        Concepts you learn during builds will appear here!
      </p>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      {concepts.map((c) => (
        <div
          key={c.id}
          className="flex items-center gap-1.5 bg-atelier-surface border border-atelier-highlight-low rounded-full px-3 py-1 text-xs"
          title={c.headline}
        >
          <span>{CONCEPT_EMOJI[c.concept] ?? '💡'}</span>
          <span className="text-atelier-text">{c.headline}</span>
        </div>
      ))}
    </div>
  );
}
