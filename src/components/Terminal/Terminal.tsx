import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Copy, Check } from 'lucide-react';
import { TerminalLine } from './TerminalLine';
import type { TerminalLine as TerminalLineType } from './types';

interface TerminalProps {
  lines: TerminalLineType[];
  onCommand: (cmd: string) => void;
  currentPath: string;
  onHistoryUp?: () => string;
  onHistoryDown?: () => string;
  getCompletions?: (input: string) => string[];
}

export const Terminal: React.FC<TerminalProps> = ({
  lines,
  onCommand,
  currentPath,
  onHistoryUp,
  onHistoryDown,
  getCompletions,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [completions, setCompletions] = useState<string[]>([]);
  const [completionIndex, setCompletionIndex] = useState<number>(-1);
  const [copied, setCopied] = useState(false);
  const isCompletingRef = useRef(false);

  // Auto-scroll to bottom when lines change
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  // Handle clicking anywhere in the terminal to focus input
  const handleTerminalClick = useCallback(() => {
    inputRef.current?.focus();
  }, []);

  // Clear completions when input changes (but not when we're setting via completion)
  useEffect(() => {
    if (!isCompletingRef.current) {
      setCompletions([]);
      setCompletionIndex(-1);
    }
    isCompletingRef.current = false;
  }, [inputValue]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    switch (e.key) {
      case 'Enter':
        if (inputValue.trim()) {
          onCommand(inputValue.trim());
          setInputValue('');
          setCompletions([]);
          setCompletionIndex(-1);
        }
        break;
      case 'Escape':
        setInputValue('');
        setCompletions([]);
        setCompletionIndex(-1);
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (onHistoryUp) {
          const historyCmd = onHistoryUp();
          if (historyCmd) {
            setInputValue(historyCmd);
          }
        }
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (onHistoryDown) {
          const historyCmd = onHistoryDown();
          if (historyCmd) {
            setInputValue(historyCmd);
          }
        }
        break;
      case 'Tab':
        e.preventDefault();
        handleTabCompletion();
        break;
    }
  };

  const handleTabCompletion = () => {
    if (!getCompletions) return;

    // If we already have completions stored, cycle through them
    if (completions.length > 1) {
      const nextIndex = (completionIndex + 1) % completions.length;
      setCompletionIndex(nextIndex);
      isCompletingRef.current = true;
      replaceLastWord(completions[nextIndex]);
      return;
    }

    // Get new completions from the hook
    const matches = getCompletions(inputValue);
    
    if (matches.length === 0) {
      // No matches - do nothing
      return;
    }

    if (matches.length === 1) {
      // Single match - complete it immediately
      isCompletingRef.current = true;
      replaceLastWord(matches[0]);
    } else {
      // Multiple matches - store them and complete with common prefix
      setCompletions(matches);
      setCompletionIndex(0);
      
      // Find common prefix among all matches
      const commonPrefix = findCommonPrefix(matches);
      const lastWord = getLastWord(inputValue);
      
      if (commonPrefix.length > lastWord.length) {
        // Complete to the common prefix
        isCompletingRef.current = true;
        replaceLastWord(commonPrefix);
      }
      // If common prefix equals what user already typed, 
      // next TAB press will cycle through options
    }
  };

  const getLastWord = (input: string): string => {
    const trimmed = input.trimEnd();
    const lastSpace = trimmed.lastIndexOf(' ');
    return lastSpace >= 0 ? trimmed.substring(lastSpace + 1) : trimmed;
  };

  const replaceLastWord = (replacement: string) => {
    const trimmed = inputValue.trimEnd();
    const lastSpace = trimmed.lastIndexOf(' ');
    
    if (lastSpace >= 0) {
      setInputValue(trimmed.substring(0, lastSpace + 1) + replacement);
    } else {
      setInputValue(replacement);
    }
  };

  const findCommonPrefix = (strings: string[]): string => {
    if (strings.length === 0) return '';
    if (strings.length === 1) return strings[0];
    
    let prefix = '';
    const first = strings[0];
    
    for (let i = 0; i < first.length; i++) {
      const char = first[i];
      if (strings.every(s => s[i] === char)) {
        prefix += char;
      } else {
        break;
      }
    }
    
    return prefix;
  };

  // Format path for display
  const displayPath = currentPath === '/home/user' ? '~' : currentPath;

  return (
    <div 
      className="flex flex-col h-full w-full bg-gray-900 rounded-lg shadow-2xl border border-gray-800 overflow-hidden"
      onClick={handleTerminalClick}
    >
      {/* Header / Title Bar */}
      <div className="flex items-center px-4 py-3 bg-gray-800 border-b border-gray-700 flex-shrink-0">
        {/* macOS-style window buttons */}
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 transition-colors" />
          <div className="w-3 h-3 rounded-full bg-yellow-500 hover:bg-yellow-600 transition-colors" />
          <div className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-600 transition-colors" />
        </div>

        {/* Title */}
        <div className="flex-1 text-center">
          <span className="text-gray-400 text-sm font-medium">user@terminal: ~</span>
        </div>

        {/* Copy button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            const text = lines
              .filter(line => line.type !== 'system')
              .map(line => line.content)
              .join('\n');
            navigator.clipboard.writeText(text);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          }}
          className="flex items-center gap-1.5 px-2 py-1 text-gray-400 hover:text-gray-200 hover:bg-gray-700 rounded text-xs transition-colors"
          title="Copy terminal output"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>

      {/* Terminal Output Area - Scrollable */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-4 font-mono text-sm space-y-1 scrollbar-thin scrollbar-thumb-gray-700 scrollbar-track-transparent min-h-0"
      >
        {lines.map((line) => (
          <TerminalLine key={line.id} line={line} />
        ))}
        
        {/* Inline Input - appears as the last line like a real terminal */}
        <div className="flex items-center font-mono text-sm">
          {/* Prompt */}
          <span className="text-green-400 flex-shrink-0">user@terminal:</span>
          <span className="text-blue-400 flex-shrink-0">{displayPath}</span>
          <span className="text-green-400 mr-2 flex-shrink-0">$</span>

          {/* Input - inline with the prompt */}
          <input
            ref={inputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="flex-1 bg-transparent border-none outline-none text-gray-200 placeholder-gray-600 font-mono min-w-0"
            placeholder=""
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck="false"
          />
          {/* Cursor indicator when not focused */}
          {!isFocused && (
            <span className="w-2 h-5 bg-green-400 animate-pulse ml-0.5" />
          )}
        </div>
      </div>
    </div>
  );
};

export default Terminal;
