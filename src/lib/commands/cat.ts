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
  options: {},
  examples: [
    'cat file.txt',
    'cat file1.txt file2.txt',
  ],
};

export function execute(context: CommandContext): CommandResult {
  const { fs, environment, args } = context;
  
  // Filter out options (cat options not implemented for simplicity)
  const paths: string[] = [];
  
  for (const arg of args) {
    if (!arg.startsWith('-')) {
      paths.push(arg);
    }
  }
  
  if (paths.length === 0) {
    return {
      output: 'cat: missing file operand',
      exitCode: 1,
    };
  }
  
  const outputs: string[] = [];
  const errors: string[] = [];
  
  for (const path of paths) {
    try {
      const resolvedPath = fs.resolvePath(path, environment.cwd);
      
      // Check if path exists
      if (!fs.exists(resolvedPath)) {
        errors.push(`cat: ${path}: No such file or directory`);
        continue;
      }
      
      // Check if it's a directory
      if (fs.isDirectory(resolvedPath)) {
        errors.push(`cat: ${path}: Is a directory`);
        continue;
      }
      
      // Read file content
      const content = fs.readFile(resolvedPath);
      outputs.push(content);
    } catch (error: any) {
      errors.push(`cat: ${path}: ${error.message || 'Unknown error'}`);
    }
  }
  
  // Combine outputs with newlines between files (standard cat behavior)
  let output = outputs.join('\n');
  
  // If there were errors, prepend them to the output
  if (errors.length > 0) {
    output = errors.join('\n') + (output ? '\n' + output : '');
  }
  
  return {
    output,
    exitCode: errors.length > 0 ? 1 : 0,
  };
}
