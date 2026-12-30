interface ChordSymbolProps {
  name: string;
  className?: string;
}

/**
 * Engravable musical chord symbol renderer.
 * Converts `#`/`b` to typographic `♯`/`♭`, refines extension hierarchy, and styles slash-bass notes clearly.
 */
export function ChordSymbol({ name, className = '' }: ChordSymbolProps) {
  const slashIdx = name.indexOf('/');
  const main = slashIdx >= 0 ? name.slice(0, slashIdx) : name;
  const bass = slashIdx >= 0 ? name.slice(slashIdx + 1) : null;

  const formatAcc = (s: string) => s.replace(/#/g, '♯').replace(/b/g, '♭');

  const match = main.match(/^([A-G])([#b♯♭]?)(.*)$/);
  if (!match) {
    return <span className={className}>{formatAcc(name)}</span>;
  }

  const [, rootLetter, acc, suffixRaw] = match;
  const formattedAcc = formatAcc(acc);
  const formattedSuffix = formatAcc(suffixRaw);

  // Separate minor 'm' prefix from numeric/extension suffix (e.g. m7b5 -> m + 7♭5)
  let qualityPrefix = '';
  let extPart = formattedSuffix;
  if (formattedSuffix.startsWith('maj')) {
    qualityPrefix = 'maj';
    extPart = formattedSuffix.slice(3);
  } else if (formattedSuffix.startsWith('m') && !formattedSuffix.startsWith('maj')) {
    qualityPrefix = 'm';
    extPart = formattedSuffix.slice(1);
  } else if (formattedSuffix.startsWith('dim') || formattedSuffix.startsWith('aug')) {
    qualityPrefix = formattedSuffix.slice(0, 3);
    extPart = formattedSuffix.slice(3);
  }

  return (
    <span className={`inline-flex items-baseline leading-none ${className}`}>
      <span>{rootLetter}</span>
      {formattedAcc && (
        <span className="ml-[0.02em] -translate-y-[0.18em] text-[0.74em] font-semibold">
          {formattedAcc}
        </span>
      )}
      {qualityPrefix && <span className="text-[0.84em] font-semibold">{qualityPrefix}</span>}
      {extPart && (
        <span className="ml-[0.04em] -translate-y-[0.2em] text-[0.68em] font-bold opacity-90">
          {extPart}
        </span>
      )}
      {bass && (
        <span className="ml-[0.08em] text-[0.78em] font-semibold opacity-75">
          /{formatAcc(bass)}
        </span>
      )}
    </span>
  );
}
