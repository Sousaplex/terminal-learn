/**
 * useTerminal Hook
 * 
 * Main terminal hook that integrates the FileSystem, commands, and terminal UI state.
 * Manages command execution, history navigation, and terminal output.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { FileSystem } from '../lib/filesystem/FileSystem';
import { commands, brew } from '../lib/commands/index';
import type { TerminalLine, CommandResult, FileSystemState } from '../types/index';

// Environment configuration
const ENV = {
  hostname: 'terminal',
  username: 'user',
  home: '/home/user',
} as const;

// List of available commands for tab completion
const COMMAND_NAMES = Object.keys(commands).sort();

/**
 * Generate a unique ID for terminal lines
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Parse a command line into arguments, handling quotes and escaping
 */
function parseCommandLine(input: string): string[] {
  const args: string[] = [];
  let current = '';
  let inQuotes = false;
  let quoteChar = '';
  let escaped = false;

  for (let i = 0; i < input.length; i++) {
    const char = input[i];

    if (escaped) {
      current += char;
      escaped = false;
      continue;
    }

    if (char === '\\') {
      escaped = true;
      continue;
    }

    if (!inQuotes && (char === '"' || char === "'")) {
      inQuotes = true;
      quoteChar = char;
      continue;
    }

    if (inQuotes && char === quoteChar) {
      inQuotes = false;
      quoteChar = '';
      continue;
    }

    if (!inQuotes && /\s/.test(char)) {
      if (current.length > 0) {
        args.push(current);
        current = '';
      }
      continue;
    }

    current += char;
  }

  if (current.length > 0) {
    args.push(current);
  }

  return args;
}

/**
 * Parse redirection operators from command arguments
 * Returns the cleaned arguments and redirection info
 */
function parseRedirection(args: string[]): {
  args: string[];
  redirect?: { type: '>' | '>>'; file: string };
} {
  const cleanArgs: string[] = [];
  let redirect: { type: '>' | '>>'; file: string } | undefined;

  for (let i = 0; i < args.length; i++) {
    const arg = args[i];

    if (arg === '>' || arg === '>>') {
      if (i + 1 < args.length) {
        redirect = { type: arg, file: args[i + 1] };
        i++; // Skip the filename
      }
    } else if (arg.endsWith('>') && arg.length > 1) {
      // Handle cases like "file.txt>" (no space)
      const match = arg.match(/^(.*)(>)$/);
      if (match) {
        if (match[1]) cleanArgs.push(match[1]);
        if (i + 1 < args.length) {
          redirect = { type: '>', file: args[i + 1] };
          i++;
        }
      }
    } else {
      cleanArgs.push(arg);
    }
  }

  return { args: cleanArgs, redirect };
}

/**
 * Split a command line into sequential segments separated by ; && ||,
 * respecting quotes. Each segment carries the operator that precedes it.
 */
type SequenceOp = ';' | '&&' | '||';
function splitSequence(input: string): { op: SequenceOp; command: string }[] {
  const parts: { op: SequenceOp; command: string }[] = [];
  let current = '';
  let op: SequenceOp = ';';
  let inQuotes = false;
  let quoteChar = '';

  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    const next = input[i + 1];

    if (inQuotes) {
      current += c;
      if (c === quoteChar) inQuotes = false;
      continue;
    }
    if (c === '"' || c === "'") {
      inQuotes = true;
      quoteChar = c;
      current += c;
      continue;
    }
    if (c === ';') {
      parts.push({ op, command: current });
      current = '';
      op = ';';
      continue;
    }
    if (c === '&' && next === '&') {
      parts.push({ op, command: current });
      current = '';
      op = '&&';
      i++;
      continue;
    }
    if (c === '|' && next === '|') {
      parts.push({ op, command: current });
      current = '';
      op = '||';
      i++;
      continue;
    }
    current += c;
  }
  parts.push({ op, command: current });

  return parts
    .map((p) => ({ op: p.op, command: p.command.trim() }))
    .filter((p) => p.command.length > 0);
}

/**
 * Split a single command segment into pipe stages (by a single |),
 * respecting quotes. A doubled || is never reached here (handled upstream).
 */
function splitPipes(input: string): string[] {
  const stages: string[] = [];
  let current = '';
  let inQuotes = false;
  let quoteChar = '';

  for (let i = 0; i < input.length; i++) {
    const c = input[i];
    if (inQuotes) {
      current += c;
      if (c === quoteChar) inQuotes = false;
      continue;
    }
    if (c === '"' || c === "'") {
      inQuotes = true;
      quoteChar = c;
      current += c;
      continue;
    }
    if (c === '|') {
      stages.push(current.trim());
      current = '';
      continue;
    }
    current += c;
  }
  stages.push(current.trim());
  return stages.filter((s) => s.length > 0);
}

/**
 * Build the prompt string for the terminal
 */
function buildPrompt(path: string): string {
  // Replace home directory with ~
  const displayPath = path === ENV.home ? '~' : path.replace(ENV.home, '~');
  return `${ENV.username}@${ENV.hostname}:${displayPath}$`;
}

/**
 * Main terminal hook
 */
export function useTerminal() {
  // FileSystem instance - persisted across re-renders
  const fsRef = useRef<FileSystem>(new FileSystem());
  const previousFsRef = useRef<FileSystem>(new FileSystem());

  // Terminal state
  const [lines, setLines] = useState<TerminalLine[]>(() => [
    {
      id: generateId(),
      type: 'system',
      content: 'Welcome to Terminal Learn! Type "help" to see available commands. Try using TAB for auto-completion.',
      timestamp: new Date(),
    },
  ]);

  const [currentPath, setCurrentPath] = useState<string>(ENV.home);
  const previousPathRef = useRef<string>(ENV.home);
  const envVarsRef = useRef<Record<string, string>>({
    HOME: '/home/user',
    USER: 'user',
    PATH: '/usr/local/bin:/usr/bin:/bin',
    SHELL: '/bin/bash',
  });
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState<number>(-1);
  const [lastCommand, setLastCommand] = useState<string>('');

  // Sync filesystem cwd with currentPath
  useEffect(() => {
    fsRef.current.setCwd(currentPath);
  }, [currentPath]);

  /**
   * Add a new line to the terminal output
   */
  const addLine = useCallback((type: TerminalLine['type'], content: string) => {
    const newLine: TerminalLine = {
      id: generateId(),
      type,
      content,
      timestamp: new Date(),
    };
    setLines((prev) => [...prev, newLine]);
  }, []);

  /**
   * Clear all terminal lines except the welcome message
   */
  const clearTerminal = useCallback(() => {
    setLines([
      {
        id: generateId(),
        type: 'system',
        content: 'Welcome to Terminal Learn! Type "help" to see available commands. Try using TAB for auto-completion.',
        timestamp: new Date(),
      },
    ]);
  }, []);

  /**
   * Reset current path to home directory
   */
  const resetToHome = useCallback(() => {
    setCurrentPath(ENV.home);
  }, []);

  /**
   * Reset filesystem to initial state (for new exercises)
   */
  const resetFilesystem = useCallback(() => {
    fsRef.current = new FileSystem();
    brew.resetState();
    setCurrentPath(ENV.home);
    setCommandHistory([]);
    setHistoryIndex(-1);
    envVarsRef.current = {
      HOME: '/home/user',
      USER: 'user',
      PATH: '/usr/local/bin:/usr/bin:/bin',
      SHELL: '/bin/bash',
    };
  }, []);

  /**
   * Apply a lesson filesystem state
   */
  const applyLessonState = useCallback((state: FileSystemState) => {
    fsRef.current.applyState(state);
    brew.resetState();
    setCurrentPath(state.cwd || ENV.home);
    setCommandHistory([]);
    setHistoryIndex(-1);
    envVarsRef.current = {
      HOME: '/home/user',
      USER: 'user',
      PATH: '/usr/local/bin:/usr/bin:/bin',
      SHELL: '/bin/bash',
    };
  }, []);

  /**
   * Handle output redirection to a file
   */
  const handleRedirection = useCallback(
    (content: string, redirect: { type: '>' | '>>'; file: string }, basePath: string): boolean => {
      const fs = fsRef.current;
      const absolutePath = redirect.file.startsWith('/')
        ? redirect.file
        : fs.resolvePath(redirect.file, basePath);

      try {
        // Command output already omits a trailing newline; add one back so the
        // written file ends with a newline like a real shell redirect.
        const payload = content.endsWith('\n') ? content : content + '\n';
        if (redirect.type === '>') {
          fs.writeFile(absolutePath, payload);
        } else {
          fs.appendFile(absolutePath, payload);
        }
        return true;
      } catch {
        return false;
      }
    },
    []
  );

  /**
   * Get tab completion suggestions for the current input
   */
  const getCompletions = useCallback((input: string): string[] => {
    const fs = fsRef.current;
    const trimmedInput = input.trim();
    
    // Empty input - return all commands
    if (trimmedInput === '') {
      return COMMAND_NAMES;
    }

    const args = parseCommandLine(trimmedInput);
    
    // Determine if we're completing a command or a file path
    // We're completing a command if there's only one word and no trailing space
    const isCompletingCommand = args.length === 1 && !input.endsWith(' ');
    
    if (isCompletingCommand) {
      const partial = args[0];
      return COMMAND_NAMES.filter(cmd => cmd.startsWith(partial));
    }

    // We're completing a file/directory path
    // Get the word being typed (last argument or empty if trailing space)
    const wordToComplete = input.endsWith(' ') ? '' : args[args.length - 1] || '';
    
    // Parse the word to handle paths with directories
    const lastSlashIndex = wordToComplete.lastIndexOf('/');
    const dirPrefix = lastSlashIndex >= 0 
      ? wordToComplete.substring(0, lastSlashIndex + 1)  // e.g., "projects/"
      : '';  // No directory prefix
    const filePrefix = lastSlashIndex >= 0
      ? wordToComplete.substring(lastSlashIndex + 1)  // e.g., "we" from "projects/we"
      : wordToComplete;  // The whole word

    try {
      // Resolve the directory path
      const targetDir = dirPrefix 
        ? fs.resolvePath(dirPrefix, currentPath)
        : currentPath;
      
      // Get directory entries
      const entries = fs.listDirectory(targetDir);
      
      // Filter entries by prefix and format them
      const matches = entries
        .filter((entry: { name: string }) => entry.name.startsWith(filePrefix))
        .map((entry: { name: string; type: string }) => {
          const suffix = entry.type === 'directory' ? '/' : '';
          return dirPrefix + entry.name + suffix;
        });
      
      return matches;
    } catch {
      return [];
    }
  }, [currentPath]);

  /**
   * Execute a full command line. Supports:
   *   - sequencing:   cmd1 ; cmd2
   *   - conditionals: cmd1 && cmd2   /   cmd1 || cmd2
   *   - pipes:        cmd1 | cmd2
   *   - redirection:  cmd > file   /   cmd >> file
   * The working directory is threaded through the whole line, so
   * `cd projects && ls` and `cd projects ; ls` reflect the new directory.
   */
  const executeCommand = useCallback(
    async (input: string) => {
      const trimmedInput = input.trim();
      if (!trimmedInput) return;

      // Snapshot filesystem before the line runs (for change detection / validation)
      previousFsRef.current = fsRef.current.clone();

      // Echo the prompt line exactly as typed
      addLine('prompt', `${buildPrompt(currentPath)} ${trimmedInput}`);

      // History (skip consecutive duplicates)
      setCommandHistory((prev) =>
        prev.length > 0 && prev[prev.length - 1] === trimmedInput ? prev : [...prev, trimmedInput]
      );
      setHistoryIndex(-1);
      setLastCommand(trimmedInput);

      const buildEnv = (path: string) => ({
        cwd: path,
        previousCwd: previousPathRef.current,
        // Expose PWD/OLDPWD dynamically so `echo $PWD` reflects the live directory.
        variables: {
          ...envVarsRef.current,
          PWD: path,
          OLDPWD: previousPathRef.current,
        },
        user: ENV.username,
        hostname: ENV.hostname,
        home: ENV.home,
      });

      const printResult = (result: CommandResult) => {
        if (!result.output) return;
        const isError = result.error === true;
        result.output.split('\n').forEach((line) => addLine(isError ? 'error' : 'output', line));
      };

      // Run a single pipeline (one or more stages joined by |) against basePath.
      const runPipeline = async (
        segment: string,
        basePath: string
      ): Promise<{ exitCode: number }> => {
        const stages = splitPipes(segment);
        let stdin: string | undefined;
        let exitCode = 0;

        for (let i = 0; i < stages.length; i++) {
          const isLast = i === stages.length - 1;
          const allArgs = parseCommandLine(stages[i]);
          const { args, redirect } = parseRedirection(allArgs);
          if (args.length === 0) continue;

          const name = args[0].toLowerCase();
          const command = commands[name];
          if (!command) {
            addLine('error', `${name}: command not found`);
            return { exitCode: 127 };
          }

          let result: CommandResult;
          try {
            result = await Promise.resolve(
              command({
                fs: fsRef.current,
                environment: buildEnv(basePath),
                args: args.slice(1),
                rawInput: stages[i],
                stdin,
                pipedOutput: !isLast,
              })
            );
          } catch (error) {
            result = {
              output: error instanceof Error ? error.message : 'Unknown error',
              error: true,
              exitCode: 1,
            };
          }

          exitCode = result.exitCode;

          if (isLast) {
            if (redirect) {
              if (!handleRedirection(result.output, redirect, basePath)) {
                addLine('error', `Failed to write to ${redirect.file}`);
                return { exitCode: 1 };
              }
              return { exitCode };
            }
            printResult(result);
          } else {
            // Feed this stage's output to the next stage as stdin
            stdin = result.output;
          }
        }
        return { exitCode };
      };

      // Handle a `cd` segment, returning the resulting path (or null on error).
      const runCd = (args: string[], basePath: string): string | null => {
        const target = args[0] === '-'
          ? previousPathRef.current
          : args[0] || ENV.home;
        const absolutePath = target.startsWith('/')
          ? fsRef.current.resolvePath(target, basePath)
          : fsRef.current.resolvePath(target, basePath);
        const node = fsRef.current.getNodeOrNull(absolutePath);
        if (!node) {
          addLine('error', `cd: ${args[0] ?? ''}: No such file or directory`);
          return null;
        }
        if (node.type !== 'directory') {
          addLine('error', `cd: ${args[0]}: Not a directory`);
          return null;
        }
        if (args[0] === '-') addLine('output', absolutePath);
        return absolutePath;
      };

      // Walk the sequence, threading the working directory and honoring && / ||.
      let workingPath = currentPath;
      let lastExit = 0;
      const segments = splitSequence(trimmedInput);

      for (const seg of segments) {
        if (seg.op === '&&' && lastExit !== 0) continue;
        if (seg.op === '||' && lastExit === 0) continue;

        const stages = splitPipes(seg.command);
        const firstArgs = parseCommandLine(stages[0]);
        const name = firstArgs[0]?.toLowerCase();

        // clear and cd are shell built-ins handled outside the pipeline runner.
        if (stages.length === 1 && name === 'clear') {
          clearTerminal();
          lastExit = 0;
          continue;
        }
        if (stages.length === 1 && name === 'cd') {
          const newPath = runCd(firstArgs.slice(1), workingPath);
          if (newPath === null) {
            lastExit = 1;
          } else {
            if (newPath !== workingPath) previousPathRef.current = workingPath;
            workingPath = newPath;
            lastExit = 0;
          }
          continue;
        }

        const { exitCode } = await runPipeline(seg.command, workingPath);
        lastExit = exitCode;
      }

      if (workingPath !== currentPath) {
        setCurrentPath(workingPath);
      }
    },
    [addLine, currentPath, clearTerminal, handleRedirection]
  );

  /**
   * Navigate through command history
   */
  const navigateHistory = useCallback(
    (direction: 'up' | 'down'): string => {
      if (commandHistory.length === 0) {
        return '';
      }

      if (direction === 'up') {
        const newIndex =
          historyIndex === -1
            ? commandHistory.length - 1
            : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        return commandHistory[newIndex] || '';
      } else {
        // down
        const newIndex =
          historyIndex === -1
            ? -1
            : Math.min(commandHistory.length - 1, historyIndex + 1);
        
        if (newIndex >= commandHistory.length - 1) {
          setHistoryIndex(-1);
          return '';
        }
        
        setHistoryIndex(newIndex + 1);
        return commandHistory[newIndex + 1] || '';
      }
    },
    [commandHistory, historyIndex]
  );

  return {
    lines,
    currentPath,
    commandHistory,
    lastCommand,
    executeCommand,
    navigateHistory,
    clearTerminal,
    resetToHome,
    resetFilesystem,
    applyLessonState,
    getCompletions,
    filesystem: fsRef.current,
    previousFilesystem: previousFsRef.current,
  };
}

export default useTerminal;
