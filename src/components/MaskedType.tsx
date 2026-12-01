import { useId } from 'react';

/**
 * A solid field with the letters cut out of it, so whatever sits underneath shows through them.
 * Decorative: the real heading is regular text elsewhere in the scene.
 */
export function MaskedType({ text, className }: { text: string; className?: string }) {
  const id = `mask-${useId().replace(/[^\w-]/g, '')}`;

  return (
    <svg
      className={`masked-type ${className ?? ''}`.trim()}
      width="100%"
      height="100%"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <mask id={id}>
          <rect width="100%" height="100%" fill="white" />
          <text x="50%" y="42%" textAnchor="middle" dominantBaseline="central" fill="black">
            {text}
          </text>
        </mask>
      </defs>
      <rect className="masked-type__field" width="100%" height="100%" mask={`url(#${id})`} />
    </svg>
  );
}
