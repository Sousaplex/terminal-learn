/**
 * wc command - Count lines, words, and characters
 *
 * Reads from piped stdin or from a file.
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'wc',
  description: 'Count lines, words, and characters',
  usage: 'wc [OPTION]... [FILE]...',
  options: {
    '-l': 'Print the line count',
    '-w': 'Print the word count',
    '-c': 'Print the character count',
  },
  examples: [
    'wc file.txt',
    'cat notes.txt | wc -l',
    'ls | wc -l',
  ],
};

function count(text: string) {
  const lines = text.length === 0 ? 0 : text.split('\n').length;
  const words = text.split(/\s+/).filter(Boolean).length;
  const chars = text.length;
  return { lines, words, chars };
}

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
  let label = '';
  if (operands.length > 0) {
    const path = operands[0];
    const resolved = fs.resolvePath(path, environment.cwd);
    if (!fs.exists(resolved)) {
      return { output: `wc: ${path}: No such file or directory`, error: true, exitCode: 1 };
    }
    if (fs.isDirectory(resolved)) {
      return { output: `wc: ${path}: Is a directory`, error: true, exitCode: 1 };
    }
    text = fs.readFile(resolved);
    label = ` ${path}`;
  } else {
    text = stdin ?? '';
  }

  const { lines, words, chars } = count(text);

  // Which columns to show: default is lines, words, chars.
  const showL = flags.has('l');
  const showW = flags.has('w');
  const showC = flags.has('c');
  const anyFlag = showL || showW || showC;

  const cols: number[] = [];
  if (!anyFlag || showL) cols.push(lines);
  if (!anyFlag || showW) cols.push(words);
  if (!anyFlag || showC) cols.push(chars);

  return { output: cols.join(' ') + label, exitCode: 0 };
}
