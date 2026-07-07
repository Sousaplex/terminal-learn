/**
 * echo command - Display text
 * 
 * Supports:
 * - -n flag: Do not output a trailing newline
 * - Output redirection with > and >>
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'echo',
  description: 'Display a line of text',
  usage: 'echo [OPTION]... [STRING]...',
  options: {
    '-n': 'do not output the trailing newline',
  },
  examples: [
    'echo Hello World',
    'echo -n "No newline"',
    'echo "Hello" > file.txt',
    'echo "Append" >> file.txt',
  ],
};

export function execute(context: CommandContext): CommandResult {
  const { environment, args } = context;

  // Leading -n flag suppresses the trailing newline. (Redirection with > / >>
  // is handled by the shell layer before echo is invoked.)
  const words = [...args];
  let noNewline = false;
  while (words[0] === '-n') {
    noNewline = true;
    words.shift();
  }

  // Expand ${VAR} and $VAR from the environment. Undefined vars become empty.
  const expand = (text: string): string =>
    text
      .replace(/\$\{([A-Za-z_][A-Za-z0-9_]*)\}/g, (_, name) => environment.variables?.[name] ?? '')
      .replace(/\$([A-Za-z_][A-Za-z0-9_]*)/g, (_, name) => environment.variables?.[name] ?? '');

  const output = expand(words.join(' '));

  // The terminal renders each result on its own line, so we return the text
  // without a trailing newline; `noNewline` is accepted for shell familiarity.
  void noNewline;

  return {
    output,
    exitCode: 0,
  };
}
