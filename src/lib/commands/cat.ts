/**
 * cat command - Concatenate and display file contents
 * 
 * Displays the contents of one or more files.
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'cat',
  description: 'Concatenate and display file contents',
  usage: 'cat [OPTION]... [FILE]...',
  options: {
    '-n': 'Number all output lines',
  },
  examples: [
    'cat file.txt',
    'cat file1.txt file2.txt',
    'cat -n file.txt',
    'echo hello | cat',
  ],
};

function numberLines(text: string): string {
  const lines = text.split('\n');
  // Avoid numbering a trailing empty line produced by a final newline.
  const trailingBlank = lines.length > 0 && lines[lines.length - 1] === '';
  const body = trailingBlank ? lines.slice(0, -1) : lines;
  const numbered = body.map((line, i) => `${String(i + 1).padStart(6)}\t${line}`);
  return numbered.join('\n') + (trailingBlank ? '\n' : '');
}

export function execute(context: CommandContext): CommandResult {
  const { fs, environment, args, stdin } = context;

  // Parse flags. A lone "--" ends option parsing so files named "-x" work.
  const paths: string[] = [];
  let numberFlag = false;
  let optionsEnded = false;
  for (const arg of args) {
    if (!optionsEnded && arg === '--') {
      optionsEnded = true;
    } else if (!optionsEnded && arg === '-n') {
      numberFlag = true;
    } else if (!optionsEnded && arg.startsWith('-') && arg.length > 1) {
      return { output: `cat: invalid option -- '${arg.slice(1)}'`, error: true, exitCode: 1 };
    } else {
      paths.push(arg);
    }
  }

  // No file operands: read from stdin (enables `echo x | cat`, `cat` in a pipe).
  if (paths.length === 0) {
    const text = stdin ?? '';
    return { output: numberFlag ? numberLines(text) : text, exitCode: 0 };
  }

  const outputs: string[] = [];
  const errors: string[] = [];

  for (const path of paths) {
    try {
      const resolvedPath = fs.resolvePath(path, environment.cwd);
      if (!fs.exists(resolvedPath)) {
        errors.push(`cat: ${path}: No such file or directory`);
        continue;
      }
      if (fs.isDirectory(resolvedPath)) {
        errors.push(`cat: ${path}: Is a directory`);
        continue;
      }
      outputs.push(fs.readFile(resolvedPath));
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      errors.push(`cat: ${path}: ${message}`);
    }
  }

  let output = outputs.join('\n');
  if (numberFlag && output) output = numberLines(output);
  if (errors.length > 0) {
    output = errors.join('\n') + (output ? '\n' + output : '');
  }

  return {
    output,
    error: errors.length > 0 && outputs.length === 0,
    exitCode: errors.length > 0 ? 1 : 0,
  };
}
