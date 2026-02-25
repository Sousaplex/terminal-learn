import React, { useRef, useEffect, useState } from 'react';

interface TerminalInputProps {
  currentPath: string;
  onSubmit: (value: string) => void;
  onHistoryUp: () => void;
  onHistoryDown: () => void;
}

export const TerminalInput: React.FC<TerminalInputProps> = ({
  currentPath,
  onSubmit,
  onHistoryUp,
  onHistoryDown,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState('');

  useEffect(() => {
    // Auto-focus on mount
    inputRef.current?.focus();
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case 'Enter':
        if (value.trim()) {
          onSubmit(value.trim());
          setValue('');
        }
        break;
      case 'Escape':
        setValue('');
        break;
      case 'ArrowUp':
        e.preventDefault();
        onHistoryUp();
        break;
      case 'ArrowDown':
        e.preventDefault();
        onHistoryDown();
        break;
    }
  };

  const handleContainerClick = () => {
    inputRef.current?.focus();
  };

  // Format path for display
  const displayPath = currentPath === '/home/user' ? '~' : currentPath;

  return (
    <div
      className="flex items-center font-mono text-sm bg-gray-800 px-4 py-3 cursor-text"
      onClick={handleContainerClick}
    >
      {/* Prompt */}
      <span className="text-green-400 flex-shrink-0">user@terminal:</span>
      <span className="text-blue-400 flex-shrink-0">{displayPath}</span>
      <span className="text-green-400 mr-2 flex-shrink-0">$</span>

      {/* Input */}
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        className="flex-1 bg-transparent border-none outline-none text-gray-200 placeholder-gray-500 font-mono min-w-0"
        placeholder="Type a command..."
        autoComplete="off"
        autoCapitalize="off"
        autoCorrect="off"
        spellCheck="false"
      />
    </div>
  );
};

export default TerminalInput;
