/**
 * head command - Output the first part of files
 *
 * Reads from piped stdin or from a file.
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'head',
  description: 'Output the first lines of input',
  usage: 'head [-n COUNT] [FILE]',
  options: {
    '-n': 'Print the first COUNT lines (default 10)',
  },
  examples: [
    'head file.txt',
    'head -n 5 file.txt',
    'cat log.txt | head -n 3',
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
      // Support "-5" and "-n5"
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
      return { output: `head: ${path}: No such file or directory`, error: true, exitCode: 1 };
    }
    if (fs.isDirectory(resolved)) {
      return { output: `head: ${path}: Is a directory`, error: true, exitCode: 1 };
    }
    text = fs.readFile(resolved);
  } else {
    text = stdin ?? '';
  }

  const lines = text.length === 0 ? [] : text.split('\n');
  return { output: lines.slice(0, Math.max(0, count)).join('\n'), exitCode: 0 };
}
