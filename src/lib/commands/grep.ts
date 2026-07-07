/**
 * grep command - Search text for lines matching a pattern
 *
 * Reads from piped stdin or from files, printing matching lines.
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'grep',
  description: 'Search for lines matching a pattern',
  usage: 'grep [OPTION]... PATTERN [FILE]...',
  options: {
    '-i': 'Ignore case',
    '-v': 'Invert match (show non-matching lines)',
    '-n': 'Prefix each line with its line number',
    '-c': 'Print only a count of matching lines',
  },
  examples: [
    'grep error log.txt',
    'cat notes.txt | grep -i todo',
    'ls | grep .txt',
  ],
};

export function execute(context: CommandContext): CommandResult {
  const { fs, environment, args, stdin } = context;

  const flags = new Set<string>();
  const operands: string[] = [];
  for (const arg of args) {
    if (arg.startsWith('-') && arg.length > 1 && arg !== '--') {
      for (const ch of arg.slice(1)) flags.add(ch);
    } else if (arg !== '--') {
      operands.push(arg);
    }
  }

  const pattern = operands.shift();
  if (pattern === undefined) {
    return { output: 'grep: missing pattern operand', error: true, exitCode: 2 };
  }

  // Gather input: from files if given, otherwise from stdin.
  let inputText: string;
  if (operands.length > 0) {
    const parts: string[] = [];
    const errors: string[] = [];
    for (const path of operands) {
      const resolved = fs.resolvePath(path, environment.cwd);
      if (!fs.exists(resolved)) {
        errors.push(`grep: ${path}: No such file or directory`);
        continue;
      }
      if (fs.isDirectory(resolved)) {
        errors.push(`grep: ${path}: Is a directory`);
        continue;
      }
      parts.push(fs.readFile(resolved));
    }
    if (errors.length > 0 && parts.length === 0) {
      return { output: errors.join('\n'), error: true, exitCode: 2 };
    }
    inputText = parts.join('\n');
  } else {
    inputText = stdin ?? '';
  }

  const ignoreCase = flags.has('i');
  const invert = flags.has('v');
  const needle = ignoreCase ? pattern.toLowerCase() : pattern;

  const lines = inputText.length === 0 ? [] : inputText.split('\n');
  const matched: string[] = [];
  lines.forEach((line, idx) => {
    const haystack = ignoreCase ? line.toLowerCase() : line;
    const isMatch = haystack.includes(needle);
    if (isMatch !== invert) {
      matched.push(flags.has('n') ? `${idx + 1}:${line}` : line);
    }
  });

  if (flags.has('c')) {
    return { output: String(matched.length), exitCode: matched.length > 0 ? 0 : 1 };
  }

  return {
    output: matched.join('\n'),
    exitCode: matched.length > 0 ? 0 : 1,
  };
}
