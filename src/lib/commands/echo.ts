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
  const { fs, environment, args } = context;
  
  // Parse options
  let noNewline = false;
  let redirectFile: string | null = null;
  let append = false;
  const textParts: string[] = [];
  
  let i = 0;
  while (i < args.length) {
    const arg = args[i];
    
    if (arg === '-n') {
      noNewline = true;
    } else if (arg === '>' || arg === '>>') {
      // Check if next argument exists
      if (i + 1 < args.length) {
        redirectFile = args[i + 1];
        append = arg === '>>';
        i++; // Skip the filename
      }
    } else if (arg.endsWith('>') || arg.endsWith('>>')) {
      // Handle cases like "file.txt>" or "file.txt>>"
      const match = arg.match(/^(.*)(>>?)$/);
      if (match) {
        const [, filename, operator] = match;
        if (filename) {
          textParts.push(filename);
        }
        if (i + 1 < args.length) {
          redirectFile = args[i + 1];
          append = operator === '>>';
          i++;
        }
      }
    } else {
      textParts.push(arg);
    }
    
    i++;
  }
  
  // Look for redirection operators in text parts (handle "echo text > file" syntax)
  const outputParts: string[] = [];
  let j = 0;
  while (j < textParts.length) {
    const part = textParts[j];
    if (part === '>' || part === '>>') {
      if (j + 1 < textParts.length) {
        redirectFile = textParts[j + 1];
        append = part === '>>';
        j += 2;
        continue;
      }
    }
    outputParts.push(part);
    j++;
  }
  
  // Join the text parts with spaces
  let output = outputParts.join(' ');
  
  // Expand environment variables (e.g., $HOME, $USER)
  output = output.replace(/\$([A-Za-z_][A-Za-z0-9_]*)/g, (_, varName) => {
    return environment.variables?.[varName] || '';
  });
  
  // Add newline unless -n flag
  if (!noNewline) {
    output += '\n';
  }
  
  // Handle redirection
  if (redirectFile) {
    try {
      const resolvedPath = fs.resolvePath(redirectFile, environment.cwd);
      
      if (append) {
        fs.appendFile(resolvedPath, output);
      } else {
        fs.writeFile(resolvedPath, output);
      }
      
      return {
        output: '',
        exitCode: 0,
      };
    } catch (error: any) {
      return {
        output: `echo: ${error.message || 'Unknown error'}`,
        exitCode: 1,
      };
    }
  }
  
  return {
    output,
    exitCode: 0,
  };
}
