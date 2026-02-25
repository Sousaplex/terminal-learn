/**
 * useTerminal Hook
 * 
 * Main terminal hook that integrates the FileSystem, commands, and terminal UI state.
 * Manages command execution, history navigation, and terminal output.
 */

import { useState, useCallback, useRef, useEffect } from 'react';
import { FileSystem } from '../lib/filesystem/FileSystem';
import { commands } from '../lib/commands/index';
import type { TerminalLine, CommandResult } from '../types/index';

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
  const applyLessonState = useCallback((state: { root: any; cwd?: string }) => {
    fsRef.current.applyState(state);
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
    (content: string, redirect: { type: '>' | '>>'; file: string }): boolean => {
      const fs = fsRef.current;
      const absolutePath = redirect.file.startsWith('/')
        ? redirect.file
        : `${currentPath}/${redirect.file}`;

      try {
        if (redirect.type === '>') {
          // Overwrite
          fs.writeFile(absolutePath, content + '\n');
        } else {
          // Append
          fs.appendFile(absolutePath, content + '\n');
        }
        return true;
      } catch (error) {
        return false;
      }
    },
    [currentPath]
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
    } catch (err) {
      return [];
    }
  }, [currentPath]);

  /**
   * Execute a command (supports chaining with ;)
   */
  const executeCommand = useCallback(
    async (input: string) => {
      const trimmedInput = input.trim();
      
      // Handle empty input
      if (!trimmedInput) {
        return;
      }

      // Check for command chaining with semicolons
      if (trimmedInput.includes(';')) {
        const commands = trimmedInput.split(';').map(cmd => cmd.trim()).filter(cmd => cmd.length > 0);
        for (const cmd of commands) {
          await executeCommand(cmd);
        }
        return;
      }

      // Save current filesystem state before executing command
      previousFsRef.current = fsRef.current.clone();
      
      // Add the prompt line (what the user typed)
      const prompt = buildPrompt(currentPath);
      addLine('prompt', `${prompt} ${trimmedInput}`);

      // Update command history
      setCommandHistory((prev) => {
        // Don't add duplicates at the end
        if (prev.length > 0 && prev[prev.length - 1] === trimmedInput) {
          return prev;
        }
        return [...prev, trimmedInput];
      });
      setHistoryIndex(-1);
      setLastCommand(trimmedInput);

      // Parse command line
      const allArgs = parseCommandLine(trimmedInput);
      const { args, redirect } = parseRedirection(allArgs);

      if (args.length === 0) {
        return;
      }

      const commandName = args[0].toLowerCase();
      const commandArgs = args.slice(1);

      // Handle special commands
      if (commandName === 'clear') {
        clearTerminal();
        return;
      }

      if (commandName === 'cd') {
        const targetPath = commandArgs[0] || ENV.home;
        const absolutePath = targetPath.startsWith('/')
          ? targetPath
          : fsRef.current.resolvePath(targetPath, currentPath);

        try {
          // Check if path exists and is a directory
          const node = fsRef.current.getNode(absolutePath);
          if (node.type !== 'directory') {
            addLine('error', `cd: ${targetPath}: Not a directory`);
            return;
          }
          // Track previous directory before changing
          previousPathRef.current = currentPath;
          setCurrentPath(absolutePath);
        } catch (error) {
          addLine('error', `cd: ${targetPath}: No such file or directory`);
        }
        return;
      }

      // Look up command in registry
      const command = commands[commandName];

      if (!command) {
        addLine('error', `${commandName}: command not found`);
        return;
      }

      // Execute command
      let result: CommandResult;
      try {
        const commandResult = command({
          fs: fsRef.current,
          environment: {
            cwd: currentPath,
            previousCwd: previousPathRef.current,
            variables: envVarsRef.current,
            user: ENV.username,
            hostname: ENV.hostname,
            home: ENV.home,
          },
          args: commandArgs,
          rawInput: trimmedInput,
        });
        // Handle both sync and async command results
        result = await Promise.resolve(commandResult);
      } catch (error) {
        result = {
          output: error instanceof Error ? error.message : 'Unknown error',
          exitCode: 1,
        } as CommandResult;
      }

      // Handle redirection if present
      if (redirect && result.output) {
        const success = handleRedirection(result.output, redirect);
        if (!success) {
          addLine('error', `Failed to write to ${redirect.file}`);
          return;
        }
        // Don't show output when redirecting to file
        return;
      }

      // Add output to lines
      if (result.output) {
        const outputLines = result.output.split('\n');
        const isError = result.error === true;
        outputLines.forEach((line: string) => {
          addLine(isError ? 'error' : 'output', line);
        });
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
