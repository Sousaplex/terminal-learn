/**
 * uniq command - Filter adjacent matching lines
 *
 * Reads from piped stdin or from a file. Like the real uniq, it only
 * collapses *adjacent* duplicate lines, so input is usually sorted first.
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'uniq',
  description: 'Filter adjacent repeated lines',
  usage: 'uniq [OPTION]... [FILE]',
  options: {
    '-c': 'Prefix lines with the number of occurrences',
  },
  examples: [
    'uniq names.txt',
    'sort names.txt | uniq',
    'sort names.txt | uniq -c',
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

  let text: string;
  if (operands.length > 0) {
    const path = operands[0];
    const resolved = fs.resolvePath(path, environment.cwd);
    if (!fs.exists(resolved)) {
      return { output: `uniq: ${path}: No such file or directory`, error: true, exitCode: 1 };
    }
    if (fs.isDirectory(resolved)) {
      return { output: `uniq: ${path}: Is a directory`, error: true, exitCode: 1 };
    }
    text = fs.readFile(resolved);
  } else {
    text = stdin ?? '';
  }

  const lines = text.length === 0 ? [] : text.split('\n');
  const result: string[] = [];
  let prev: string | null = null;
  let runCount = 0;

  const flush = () => {
    if (prev === null) return;
    result.push(flags.has('c') ? `${String(runCount).padStart(4)} ${prev}` : prev);
  };

  for (const line of lines) {
    if (line === prev) {
      runCount++;
    } else {
      flush();
      prev = line;
      runCount = 1;
    }
  }
  flush();

  return { output: result.join('\n'), exitCode: 0 };
}
