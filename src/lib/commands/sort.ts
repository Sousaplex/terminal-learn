/**
 * sort command - Sort lines of text
 *
 * Reads from piped stdin or from a file.
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'sort',
  description: 'Sort lines of text',
  usage: 'sort [OPTION]... [FILE]',
  options: {
    '-r': 'Reverse the result of comparisons',
    '-n': 'Compare according to numeric value',
    '-u': 'Output only unique lines',
  },
  examples: [
    'sort names.txt',
    'cat names.txt | sort -r',
    'ls | sort',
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
      return { output: `sort: ${path}: No such file or directory`, error: true, exitCode: 1 };
    }
    if (fs.isDirectory(resolved)) {
      return { output: `sort: ${path}: Is a directory`, error: true, exitCode: 1 };
    }
    text = fs.readFile(resolved);
  } else {
    text = stdin ?? '';
  }

  let lines = text.length === 0 ? [] : text.split('\n');

  if (flags.has('n')) {
    lines = [...lines].sort((a, b) => parseFloat(a) - parseFloat(b) || a.localeCompare(b));
  } else {
    lines = [...lines].sort((a, b) => a.localeCompare(b));
  }

  if (flags.has('r')) lines.reverse();
  if (flags.has('u')) lines = lines.filter((line, i) => i === 0 || line !== lines[i - 1]);

  return { output: lines.join('\n'), exitCode: 0 };
}
