"use client";

import { useRef } from "react";

interface AmountInputProps {
  value: string;
  onChange: (raw: string) => void;
  allowNegative?: boolean;
  className?: string;
  placeholder?: string;
  required?: boolean;
  autoFocus?: boolean;
  id?: string;
}

function formatDisplay(raw: string) {
  const isNeg = raw.startsWith("-");
  const digits = raw.replace(/\D/g, "");
  if (!digits) return isNeg ? "-" : "";
  const grouped = new Intl.NumberFormat("id-ID").format(Number(digits));
  return isNeg ? `-${grouped}` : grouped;
}

export default function AmountInput({
  value,
  onChange,
  allowNegative = false,
  className = "",
  placeholder = "0",
  required,
  autoFocus,
  id,
}: AmountInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target;
    const rawInput = input.value;
    const caretPos = input.selectionStart ?? rawInput.length;
    const digitsBeforeCaret = rawInput.slice(0, caretPos).replace(/\D/g, "").length;

    const isNeg = allowNegative && rawInput.trimStart().startsWith("-");
    const digits = rawInput.replace(/\D/g, "");
    const nextRaw = digits ? `${isNeg ? "-" : ""}${digits}` : isNeg ? "-" : "";

    onChange(nextRaw);

    // restore caret position relative to digit count, since formatting
    // inserts/removes thousand-separator dots as the user types
    requestAnimationFrame(() => {
      if (!inputRef.current) return;
      const nextDisplay = formatDisplay(nextRaw);
      let count = 0;
      let pos = nextDisplay.length;
      for (let i = 0; i < nextDisplay.length; i++) {
        if (/\d/.test(nextDisplay[i])) count++;
        if (count === digitsBeforeCaret) {
          pos = i + 1;
          break;
        }
      }
      inputRef.current.setSelectionRange(pos, pos);
    });
  }

  return (
    <input
      ref={inputRef}
      id={id}
      type="text"
      inputMode="numeric"
      autoComplete="off"
      required={required}
      autoFocus={autoFocus}
      value={formatDisplay(value)}
      onChange={handleChange}
      placeholder={placeholder}
      className={`input-field tabular ${className}`}
    />
  );
}