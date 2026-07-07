/**
 * rm command - Remove files or directories
 * 
 * Supports:
 * - -r flag: Remove directories and their contents recursively
 * - -f flag: Force, ignore non-existent files, never prompt
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'rm',
  description: 'Remove files or directories',
  usage: 'rm [OPTION]... [FILE]...',
  options: {
    '-f': 'ignore non-existent files and arguments, never prompt',
    '-r': 'remove directories and their contents recursively',
    '-R': 'equivalent to -r',
  },
  examples: [
    'rm file.txt',
    'rm -r directory/',
    'rm -rf directory/',
  ],
};

export function execute(context: CommandContext): CommandResult {
  const { fs, environment, args } = context;
  
  // Parse options
  let recursive = false;
  let force = false;
  const paths: string[] = [];
  
  for (const arg of args) {
    if (arg.startsWith('-') && arg.length > 1) {
      // Handle combined flags like -rf or -fr
      for (let i = 1; i < arg.length; i++) {
        switch (arg[i]) {
          case 'r':
          case 'R':
            recursive = true;
            break;
          case 'f':
            force = true;
            break;
        }
      }
    } else if (arg === '--recursive') {
      recursive = true;
    } else if (arg === '--force') {
      force = true;
    } else if (!arg.startsWith('-')) {
      paths.push(arg);
    }
  }
  
  if (paths.length === 0) {
    if (!force) {
      return {
        output: 'rm: missing operand',
        exitCode: 1,
      };
    }
    return {
      output: '',
      exitCode: 0,
    };
  }
  
  const errors: string[] = [];
  
  for (const path of paths) {
    try {
      const resolvedPath = fs.resolvePath(path, environment.cwd);
      
      // Check if path exists
      if (!fs.exists(resolvedPath)) {
        if (!force) {
          errors.push(`rm: cannot remove '${path}': No such file or directory`);
        }
        continue;
      }
      
      const node = fs.getNode(resolvedPath);
      
      // Check if it's a directory
      if (node.type === 'directory') {
        if (!recursive) {
          errors.push(`rm: cannot remove '${path}': Is a directory`);
          continue;
        }
      }
      
      // Delete the node
      fs.deleteNode(resolvedPath, recursive);
    } catch (error) {
      if (!force) {
        errors.push(`rm: cannot remove '${path}': ${error instanceof Error ? error.message : 'Unknown error'}`);
      }
    }
  }
  
  if (errors.length > 0) {
    return {
      output: errors.join('\n'),
      exitCode: 1,
    };
  }
  
  return {
    output: '',
    exitCode: 0,
  };
}
