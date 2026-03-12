import { useState, useRef } from 'react';
import type { KeyboardEvent } from 'react';

interface RoomCodeInputProps {
  onSubmit: (code: string) => void;
  disabled?: boolean;
}

export function RoomCodeInput({ onSubmit, disabled }: RoomCodeInputProps) {
  const [digits, setDigits] = useState(['', '', '', '']);
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (!/^\d?$/.test(value)) return; // digits only

    const newDigits = [...digits];
    newDigits[index] = value;
    setDigits(newDigits);

    // Auto-advance to next box
    if (value && index < 3) {
      inputsRef.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  };

  const handleSubmit = () => {
    const code = digits.join('');
    if (code.length === 4) {
      onSubmit(code);
    }
  };

  const isFull = digits.every(d => d !== '');

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-3 justify-center">
        {digits.map((digit, i) => (
          <input
            key={i}
            ref={(el) => { inputsRef.current[i] = el; }}
            type="text"
            inputMode="numeric"
            maxLength={1}
            value={digit}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            disabled={disabled}
            className="w-16 h-16 text-4xl text-center font-display font-bold rounded-xl border-2 border-accent-sky/50 bg-accent-sky/5 text-atelier-text focus:outline-none focus:border-accent-sky focus:bg-accent-sky/10 disabled:opacity-50 caret-transparent"
            aria-label={`Room code digit ${i + 1}`}
          />
        ))}
      </div>
      <button
        onClick={handleSubmit}
        disabled={!isFull || disabled}
        className="px-6 py-3 rounded-xl font-semibold bg-accent-sky text-white hover:bg-accent-sky/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
      >
        Join Room
      </button>
    </div>
  );
}
