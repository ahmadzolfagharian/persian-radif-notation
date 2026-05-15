import { useId, useMemo, useRef, useState } from "react";

interface Props {
  value: string;
  suggestions: string[];
  onChange: (next: string) => void;
  placeholder?: string;
  ariaLabel?: string;
}

/** Text input that shows previously-used values as a datalist for autocomplete. */
export function AutocompleteInput({
  value,
  suggestions,
  onChange,
  placeholder,
  ariaLabel,
}: Props) {
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [internal, setInternal] = useState(value);

  if (internal !== value && document.activeElement !== inputRef.current) {
    setInternal(value);
  }

  const uniqueSuggestions = useMemo(() => {
    const set = new Set<string>();
    for (const s of suggestions) {
      const t = s.trim();
      if (t) set.add(t);
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [suggestions]);

  return (
    <>
      <input
        ref={inputRef}
        className="cell-input"
        type="text"
        list={listId}
        value={internal}
        placeholder={placeholder}
        aria-label={ariaLabel}
        onChange={(e) => setInternal(e.target.value)}
        onBlur={() => {
          if (internal !== value) onChange(internal);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            (e.currentTarget as HTMLInputElement).blur();
          }
        }}
      />
      <datalist id={listId}>
        {uniqueSuggestions.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
    </>
  );
}
