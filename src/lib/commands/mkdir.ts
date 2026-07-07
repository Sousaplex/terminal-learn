/**
 * mkdir command - Create directories
 * 
 * Supports:
 * - -p flag: Create parent directories as needed (no error if existing)
 */

import type { CommandContext, CommandResult, CommandMetadata } from './types';

export const metadata: CommandMetadata = {
  name: 'mkdir',
  description: 'Create directories',
  usage: 'mkdir [OPTION]... DIRECTORY...',
  options: {
    '-p': 'no error if existing, make parent directories as needed',
  },
  examples: [
    'mkdir mydir',
    'mkdir -p path/to/new/directory',
  ],
};

export function execute(context: CommandContext): CommandResult {
  const { fs, environment, args } = context;
  
  // Parse options
  let recursive = false;
  const paths: string[] = [];
  
  for (const arg of args) {
    if (arg === '-p' || arg === '--parents') {
      recursive = true;
    } else if (!arg.startsWith('-')) {
      paths.push(arg);
    }
  }
  
  if (paths.length === 0) {
    return {
      output: 'mkdir: missing operand',
      exitCode: 1,
    };
  }
  
  const errors: string[] = [];
  
  for (const path of paths) {
    try {
      const resolvedPath = fs.resolvePath(path, environment.cwd);
      
      if (recursive) {
        // Create parent directories as needed
        fs.createDirectoryRecursive(resolvedPath);
      } else {
        // Check if parent directory exists
        const parentPath = fs.getDirName(resolvedPath);
        
        if (!fs.exists(parentPath)) {
          errors.push(`mkdir: cannot create directory '${path}': No such file or directory`);
          continue;
        }
        
        if (!fs.isDirectory(parentPath)) {
          errors.push(`mkdir: cannot create directory '${path}': Not a directory`);
          continue;
        }
        
        fs.createDirectory(resolvedPath);
      }
    } catch (error) {
      if (error instanceof Error && error.message.includes('File exists')) {
        if (!recursive) {
          errors.push(`mkdir: cannot create directory '${path}': File exists`);
        }
        // With -p, existing directory is not an error
      } else if (error instanceof Error && error.message.includes('Not a directory')) {
        errors.push(`mkdir: cannot create directory '${path}': Not a directory`);
      } else {
        errors.push(`mkdir: cannot create directory '${path}': ${error instanceof Error ? error.message : 'Unknown error'}`);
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
