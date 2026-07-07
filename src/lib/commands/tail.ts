/**
 * tail command - Output the last part of files
 *
 * Reads from piped stdin or from a file.
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'tail',
  description: 'Output the last lines of input',
  usage: 'tail [-n COUNT] [FILE]',
  options: {
    '-n': 'Print the last COUNT lines (default 10)',
  },
  examples: [
    'tail file.txt',
    'tail -n 5 file.txt',
    'cat log.txt | tail -n 3',
  ],
};

function parseCount(args: string[]): { count: number; operands: string[] } {
  let count = 10;
  const operands: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === '-n') {
      const n = parseInt(args[i + 1], 10);
      if (!Number.isNaN(n)) count = n;
      i++;
    } else if (/^-n?\d+$/.test(arg)) {
      const n = parseInt(arg.replace(/^-n?/, ''), 10);
      if (!Number.isNaN(n)) count = n;
    } else if (!arg.startsWith('-')) {
      operands.push(arg);
    }
  }
  return { count, operands };
}

export function execute(context: CommandContext): CommandResult {
  const { fs, environment, args, stdin } = context;
  const { count, operands } = parseCount(args);

  let text: string;
  if (operands.length > 0) {
    const path = operands[0];
    const resolved = fs.resolvePath(path, environment.cwd);
    if (!fs.exists(resolved)) {
      return { output: `tail: ${path}: No such file or directory`, error: true, exitCode: 1 };
    }
    if (fs.isDirectory(resolved)) {
      return { output: `tail: ${path}: Is a directory`, error: true, exitCode: 1 };
    }
    text = fs.readFile(resolved);
  } else {
    text = stdin ?? '';
  }

  const lines = text.length === 0 ? [] : text.split('\n');
  const n = Math.max(0, count);
  return { output: lines.slice(Math.max(0, lines.length - n)).join('\n'), exitCode: 0 };
}
